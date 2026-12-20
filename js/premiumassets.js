// VA-01R2 premium vehicles: verified CC0 street-car models (Kayque Rotondo, "Rally Cars Low Poly 3D Models",
// CC0 1.0, see vendor/models/ASSET_LICENSES.md) replace the classic box cars at draw time only. Every vehicle keeps its
// simulation position, heading, footprint and pick behaviour; the classic meshes move to the hidden layer and stay
// updated, so removing this module restores the classic look. Box trucks and pickups keep the classic models.
// Presentation only. Reads live agents without writing to simulation, economy or saves.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { vehicleDimensions } from './vehiclegeometry.js';

const modelBase = () => { try { return new URL('../vendor/models/cars/', import.meta.url).href; } catch { return null; } };
const MODELS = { sedan: ['street_hatchback_cocada', 'street_hatchback_brigadeiro', 'street_wagon_rapadura'], suv: ['street_wagon_rapadura', 'street_minivan_pudim'], van: ['street_minivan_pudim'] };

export class PremiumVehicles {
  constructor(hiddenLayer) { this.yard = new Yard(); this.hidden = hiddenLayer; this.protos = new Map(); this.failed = false; this.ready = this.load(); }
  async load() {
    const BASE = modelBase(); if (!BASE || typeof document === 'undefined') { this.failed = true; return; }
    const names = [...new Set(Object.values(MODELS).flat())], loader = new GLTFLoader();
    // Embedded textures load through <img> (CSP img-src allows blob:), not fetch (connect-src 'self' blocks blob:).
    // This is the path iOS Safari takes anyway.
    loader.register((parser) => { parser.textureLoader = new THREE.TextureLoader(parser.options.manager); return { name: 'sst_img_textures' }; });
    await Promise.all(names.map(async (n) => {
      try {
        const g = await loader.loadAsync(BASE + n + '.glb'), root = g.scene;
        root.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = false; if (c.material) { c.material.roughness = Math.min(c.material.roughness ?? 0.6, 0.55); c.material.envMapIntensity = 0.9; } } });
        const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
        this.protos.set(n, { root, size, minY: box.min.y, cz: (box.min.z + box.max.z) / 2, cx: (box.min.x + box.max.x) / 2 });
      } catch (e) { console.warn('premium vehicle model unavailable', n, e); }
    }));
    if (!this.protos.size) this.failed = true;
  }
  // Attach a model to each classic vehicle group once its model is loaded (idempotent per group).
  dress(pool, vehicles) {
    if (!this.protos.size || !pool) return; const byId = new Map((vehicles || []).map((v) => [v.id, v]));
    for (const [id, g] of pool) {
      const u = g.userData; if (!u || u.premiumCar !== undefined) continue;
      const v = byId.get(id), type = v && v.type; if (!type || !MODELS[type]) { u.premiumCar = null; continue; }
      const list = MODELS[type].filter((n) => this.protos.has(n)); if (!list.length) { u.premiumCar = null; continue; }
      const P = this.protos.get(list[Math.abs(hashId(id)) % list.length]), [L, W] = vehicleDimensions(type);
      const s = L / P.size.z, car = P.root.clone(true);
      car.position.set(0, -P.minY * s, 0); car.scale.setScalar(s); car.rotation.y = Math.PI / 2; // model front +Z -> classic front +X
      car.children.forEach((c) => { c.position.x -= P.cx; c.position.z -= P.cz; });
      for (const c of [...g.children]) c.traverse((k) => k.layers.set(this.hidden));
      car.userData.premiumCar = true; g.add(car); u.premiumCar = car; void W;
    }
  }
}
function hashId(id) { const s = String(id); let h = 0; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x5bd1e995); return h; }

// R8. Read the interpolated pools only after the classic renderer has applied floor,
// shell and first-person exclusions. Keep shared GLB resources out of its free list.
class Yard {
  constructor() {
    this.live = new Map();
    this.parts = new Map();
  }
  async load() {
    try {
      const {scene} = await new GLTFLoader().loadAsync(new URL('../vendor/models/yard.glb',import.meta.url).href);
      const required = ['Brush','Boot','Thigh','Truck','Trolley','Parcel','Wheel',
        ...['Chest','Head','Hand','Sleeve'].flatMap(n=>[0,1,2].map(i=>n+i))];
      for (const name of required) {
        const mesh = scene.getObjectByName(name);
        if (!mesh?.geometry?.attributes.color || this.dead) return;
        this.parts.set(name,mesh.geometry);
      }
      this.cloth = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.84});
      this.enamel = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.23});
      this.parts.set('detail',new THREE.BoxGeometry());
      this.parts.set('crown',new THREE.SphereGeometry(.5,9,6));
      this.trims=new Map();
      this.reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
      this.ready = true;
    } catch { /* optional art, keep native models */ }
  }
  dispose() {
    this.dead = true;
    for (const r of this.live.values()) r.root.removeFromParent();
    this.live.clear();
    for (const g of this.parts.values()) g.dispose();
    for(const mat of this.kits?.values()||[])mat.dispose();
    for(const mat of this.fabricTones||[])mat.dispose();
    for(const mat of this.trims?.values()||[])mat.dispose();
    this.cloth?.dispose(); this.enamel?.dispose();
  }
  // Bake rigid wardrobe pieces once per style into one coloured draw.
  attire(parent,key,items) {
    if(!this.parts.has(key)){
      const positions=[],normals=[],colors=[];
      for(const [shape,tint,x,y,z,w,h,d] of items){
        const g=this.parts.get(shape).toNonIndexed();
        g.scale(w,h,d);g.translate(x,y,z);
        positions.push(...g.attributes.position.array);
        normals.push(...g.attributes.normal.array);
        const c=new THREE.Color(tint);
        for(let i=0;i<g.attributes.position.count;i++)colors.push(c.r,c.g,c.b);
        g.dispose();
      }
      const geo=new THREE.BufferGeometry();
      for(const [name,data] of [['position',positions],['normal',normals],['color',colors]])
        geo.setAttribute(name,new THREE.Float32BufferAttribute(data,3));
      this.parts.set(key,geo);
    }
    const mesh=new THREE.Mesh(this.parts.get(key),this.cloth);
    parent.add(mesh);
  }
  rig(kind,a) {
    const root = new THREE.Group(), wheels = [], limbs = [];
    const part = (name,x=0,y=0,z=0,parent=root) => {
      const node = new THREE.Mesh(this.parts.get(name),['Truck','Trolley','Wheel'].includes(name)?this.enamel:this.cloth);
      node.position.set(x,y,z); node.castShadow = true; node.receiveShadow = true;
      parent.add(node); return node;
    };
    const rig = {root,wheels,limbs,travel:0,blend:0};
    if (kind==='pickup' || kind==='cart') {
      const cart = kind==='cart';
      part(cart?'Trolley':'Truck');
      if (cart) rig.box = part('Parcel',.005,.226);
      for (const side of [-1,1]) for (const x of (cart?[-.16,.16]:[-.518,.512])) {
        const wheel = part('Wheel',x,cart ? .037:.148,side*(cart ? .115:.302));
        if (cart) wheel.scale.setScalar(.25);
        wheels.push(wheel);
      }
    } else {
      const v = a.kind==='staff'?1:(a.look||a.id)%4<2?0:2;
      rig.chest = part('Chest'+v,0,.405);
      rig.head=part('Head'+v,0,.31,0,rig.chest);
      // Reuse two shapes and a closed palette across every rig. Role
      // identifiers remain readable when a uniform is seen from behind.
      const accent=(parent,tint,x,y,z,w,h,d,round=false)=>{
        if(!this.trims.has(tint))this.trims.set(tint,new THREE.MeshStandardMaterial({color:tint,roughness:.72}));
        const m=new THREE.Mesh(this.parts.get(round?'crown':'detail'),this.trims.get(tint));
        parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m;
      };
      const uniform={owner:0x1f3a5f,porter:0x2f8f5b,tech:0xd9772b,clerk:0x6a4fa0,manager:0x465869}[a.role];
      if(uniform){
        accent(rig.head,uniform,0,.077,0,.177,.087,.17,true);
        accent(rig.head,uniform,.081,.067,0,.098,.015,.145);
        accent(rig.chest,uniform,0,.125,0,.178,.152,.214,true);
        accent(rig.chest,0xffdda0,.084,.142,-.048,.016,.034,.055);
        if(a.role==='tech'||a.role==='owner')accent(rig.chest,0x664633,-.02,.01,.096,.108,.086,.055);
      }else{
        const look=a.look||a.id, hue=[0x493327,0x201e22,0x996441,0x766558][(look>>>3)%4];
        if((look&3)===0)accent(rig.head,hue,-.078,.034,0,.096,.101,.095,true);
        if((look&3)===1)accent(rig.head,hue,-.025,.079,0,.163,.062,.156,true);
      }
      const cut=((a.look||a.id)>>>2)%6, dark=0x29313c;
      const hue=[0xf9ae39,0x6c9eb7,0xc24945,0x3c8176,0x734b84,0xdd7143][cut];
      const face=[];
      for(const side of [-1,1]){
        face.push(['detail',dark,.083,.004,side*.034,.012,.017,.011]);
        if(cut%3===1)face.push(['detail',0x343947,.084,.009,side*.04,.013,.035,.066]);
      }
      if(cut%3===1)face.push(['detail',dark,.091,.012,0,.009,.007,.033]);
      if(!uniform){
        if(cut%2)face.push(['crown',hue,-.009,.071,0,.197,.11,.189],['detail',hue,0,.049,0,.184,.028,.184]);
        else face.push(['crown',0x422b26,-.074,.064,0,.114,.129,.18],['crown',0x422b26,-.121,.038,0,.087,.108,.077]);
        const bag=cut%2?dark:hue;
        this.attire(rig.chest,'vest'+cut,[
          ['crown',hue,0,.115,0,.19,.22,.235],
          ['detail',0xffeed1,.092,.112,0,.014,.172,.023],
          ['detail',bag,-.101,.135,0,.082,.174,.171],
          ['detail',0x97532f,-.145,.102,0,.03,.072,.145],
          ...[-1,1].map(sign=>['detail',bag,0,.212,.07*sign,.17,.035,.026]),
          ['detail',0xf0d9a3,-.164,.126,0,.012,.036,.045]]);
      }
      // Brow, ear covers and cap tab share the existing face batch.
      if(uniform)face.push(['detail',0xffcf79,.082,.086,0,.022,.032,.037]);
      for(const side of [-1,1])face.push(['detail',dark,.08,.028,.034*side,.011,.007,.024]);
      this.attire(rig.head,'features'+cut+'-'+!!uniform,face);
      for (const side of [-1,1]) {
        const arm = part('Sleeve'+v,0,.603,side*.108);
        const leg = part('Thigh',0,.405,side*.048);
        limbs.push({side,arm,leg,fore:part('Hand'+v,0,-.15,0,arm),shin:part('Boot',0,-.195,0,leg)});
      }
      if(a.parcel && a.kind==='cust'){
        this.fabricTones ||= [0xffffff,0xcad9ed,0xe9c5a4,0xb4dac2].map(color=>{
          const m=this.cloth.clone();m.color.set(color);return m;
        });
        const top=this.fabricTones[(a.look>>>6)%4];
        rig.chest.material=top;
        for(const limb of limbs)limb.arm.material=top;
      }
      rig.box = part('Parcel',.195,.49);
      if(a.kind==='staff'){
        rig.brush=part('Brush',.22,.507);
        const wrist=limbs[1].fore;
        rig.tool=new THREE.Group();wrist.add(rig.tool);
        rig.tool.position.set(0,-.166,0);
        accent(rig.tool,0x372e26,0,0,0,.023,.021,.185);
        accent(rig.tool,0xd0cbb9,0,0,-.096,.067,.025,.037);
      }
    }
    return rig;
  }
  pose(r,a,work,time,repair,dt,speed) {
    const load = r.box.visible = !!((a.carry&&!a.cart)||a.bought);
    const stride = r.travel*2*Math.PI/.58, swing = r.blend*Math.sin(stride);
    const bob = .011*r.blend*Math.cos(stride*2), push = !!a.cart;
    const active=!!speed && speed<=2 && !this.reduced?.matches;
    const beat=active?Math.sin(time*4.3+a.id):0;
    const stroke=work&&active?Math.sin(time*4.7+a.id):0;
    const settle=active?1-Math.exp(-11*dt):1;
    const working=r.working??0;
    // Shift weight toward the working hand. Keep both hands locked
    // to the brush and vary pressure on the return stroke.
    r.working=working+(Number(work)-working)*settle;
    const pressure=r.working*(.52+.48*stroke);
    if(speed)r.bend=((r.bend||0)+(+repair-(r.bend||0))*Math.min(1,dt*9));
    const crouch=r.bend||0;
    const talking=!load&&!push&&!work&&!repair && ['office','waitCart','atunit'].includes(a.st);
    r.head.rotation.y=talking&&active?.26*Math.sin(time*1.7+a.id):0;
    r.head.rotation.z=repair?-.26:talking?-.08+.06*beat:0;
    if(r.tool)r.tool.visible=!!repair;
    const sweep = .096*stroke;
    r.chest.position.y = .398+bob-.095*crouch;
    const pitch=repair?-.32-.05*beat:work?-.11-.124*pressure:push?-.09:load ? .04:-.032*r.blend;
    r.pitch=(r.pitch??pitch)+(pitch-(r.pitch??pitch))*settle;
    r.chest.rotation.z=r.pitch;
    if(work)r.head.rotation.z=-.14-.09*pressure;
    if (r.brush) {
      r.brush.visible = work;
      r.brush.rotation.z = .17+sweep;
      r.brush.position.x = .19+sweep;
    }
    // Lower a real parcel when reaching the unit. Both wrists follow
    // the same easing curve. Leave immediately on authoritative release.
    const target=load && a.st==='atunit' ? 1:0;
    r.place=active && load ? (r.place||0)+(target-(r.place||0))*(1-Math.exp(-5*dt)):target;
    r.box.position.y=.493+bob-.135*r.place;
    r.chest.rotation.z-=.19*r.place;
    r.chest.rotation.y=work?.17*stroke:load||push||repair?0:swing*.105;
    if(talking && active)r.head.rotation.z+=.073*Math.sin(time*2.75+a.id);
    const lean=r.place*.062+.03*pressure;
    r.chest.position.y-=lean;
    for (const {side,arm,leg,fore,shin} of r.limbs) {
      const bend = Math.max(0,side*Math.cos(stride))*.55*r.blend;
      leg.position.y = r.chest.position.y; leg.rotation.z = .39*side*swing+.48*bend+.72*crouch;
      shin.rotation.z = -bend-1.44*crouch-1.02*r.place;
      leg.rotation.z+=.51*r.place+pressure*(.16+.135*side);
      shin.rotation.z-=.31*pressure;
      arm.position.y = .597+bob-.095*crouch-lean;
      arm.rotation.z = -.29*side*swing;
      fore.rotation.z = .26;
      arm.rotation.x = 0;
      if(repair){
        arm.position.x=.061;
        arm.rotation.z=side>0?.63+.13*beat:.39;
        fore.rotation.z=side>0?1.04:.83;
      }else if(talking){
        arm.position.x=0;
        arm.rotation.z=.11;
        fore.rotation.z=side>0 && a.st==='office'?1.28+.23*beat:.48;
      }else arm.position.x=0;
      if (load||push||work) {
        // Two-link planar reach. Lock the palm centers to the grip during turns.
        const y = work?(side>0?.566:.408):push?.468:r.box.position.y-.009;
        const x = work?r.brush.position.x-(y-.507)*Math.tan(r.brush.rotation.z):push?.205:.167;
        const z = work?-side*.108:load?side*.046:0;
        const dy = arm.position.y-y, d = Math.hypot(dy,z);
        arm.rotation.x = -Math.atan2(z,dy);
        const elbow = Math.acos(THREE.MathUtils.clamp((x*x+d*d-.15**2-.175**2)/(.3*.175),-1,1));
        arm.rotation.z = Math.atan2(x,d)-Math.atan2(.175*Math.sin(elbow),.15+.175*Math.cos(elbow));
        fore.rotation.z = elbow;
      }
    }
  }
  update(R,enabled,dt) {
    this.sound = null;
    if(this.lastSite!==R.sim){
      for(const r of this.live.values())r.root.removeFromParent();
      this.live.clear();
      this.lastSite=R.sim;
    }
    if (!this.ready) {
      if (enabled && modelBase() && typeof document!=='undefined') this.pending ||= this.load();
      return;
    }
    const s = R.sim.s, seen = new Set();
    // Nearest neighbours only, bucketed by floor and cell. Both rigs
    // choose the same passing axis, even as one reaches its destination.
    const lanes=new Map(), nearPeople=new Map();
    if(enabled)for(const a of s.agents){
      const m=R.pool.ppl.get(a.id);
      if(!m?.visible || a.hidden || !['cust','staff'].includes(a.kind))continue;
      if(m.position.distanceToSquared(R.fpCam?.position||R.center)>22**2)continue;
      const {x,z}=m.position, i=Math.floor(x), j=Math.floor(z);
      const cell=(u,v)=>((a.f||0)*1024+u)*1024+v;
      for(let u=i-2;u<=i+2;u++)for(let v=j-2;v<=j+2;v++){
        for(const b of nearPeople.get(cell(u,v))||[]){
          const other=R.pool.ppl.get(b.id).position, dx=x-other.x,dz=z-other.z;
          const distance=Math.hypot(dx,dz);
          if(distance>=1.28)continue;
          const axis=Math.abs(dx)>Math.abs(dz)?'z':'x';
          const weight=THREE.MathUtils.smoothstep(1.28-distance,0,.85);
          const shift=(a.id<b.id?-1:1)*.211*weight;
          for(const [id,offset] of [[a.id,shift],[b.id,-shift]])
            if(!lanes.has(id)||lanes.get(id).distance>distance)lanes.set(id,{axis,offset,distance});
        }
      }
      const key=cell(i,j);
      if(!nearPeople.has(key))nearPeople.set(key,[]);
      nearPeople.get(key).push(a);
    }
    const show = (kind,a,m,owner) => {
      if (!m?.visible || m.userData.lensHidden || m.userData.umb?.visible || m.userData.inspection) return;
      const key = kind+a.id;
      let r = this.live.get(key);
      if (r && r.entity!==a) { r.root.removeFromParent(); r=null; }
      if (!r) {
        r = this.rig(kind,a); r.entity=a;
        R.scene.add(r.root); this.live.set(key,r);
        r.root.position.copy(m.position);
      }
      seen.add(key);
      // Preserve native role identification and time-of-day lamp materials.
      if (kind==='person' && a.role && !r.ring) {
        const ring=m.children.find(c=>c.userData.roleRing);
        if (ring) r.root.add(r.ring=ring.clone());
      }
      if (kind==='pickup' && !r.lights) {
        r.lights=true;
        for (const side of [-1,1]) for (const end of [-1,1]) {
          const light = new THREE.Mesh(R.geo.box,end===1?R.mat.head:R.mat.tail);
          light.scale.set(.016,.052,.102);
          light.position.set(end===1?.777:-.797,.315,side*.238);
          r.root.add(light);
        }
      }
      // Reuse the parcel and hand grips only on a real carry. Mark the
      // customer's load by kit family without inventing a deposit.
      if(r.box){
        const kit=(owner||a).parcel;
        if(kit){
          this.kits ||= new Map();
          if(!this.kits.has(kit)){
            const mat=this.cloth.clone();
            mat.color.set({'Blue kit':0x79bfff,'Key kit':0xffbc74,'Art kit':0xe6acff,'Day kit':0x82e8b8}[kit]||0xffffff);
            this.kits.set(kit,mat);
          }
          r.box.material=this.kits.get(kit);
        } else r.box.material=this.cloth;
      }
      const h = r.root, old = r.travel;
      // Travel is measured on the simulation path. Never count a visual sidestep as a footfall.
      const delta = r.previous ? r.previous.distanceTo(m.position) : 0;
      (r.previous ||= new THREE.Vector3()).copy(m.position);
      m.visible = false;
      h.position.copy(m.position); h.quaternion.copy(m.quaternion);
      if (s.speed && delta<2.5) {
        r.travel += delta;
        r.blend += ((delta>.0005?1:0)-r.blend)*Math.min(1,dt*16);
      }
      let sound;
      if (kind==='person') {
        if (!r.travel && (a.hx||a.hy)) h.rotation.y=Math.atan2(-a.hy,a.hx);
        const lane=lanes.get(a.id);
        if(lane){
          const at=h.position[lane.axis], cell=Math.floor(at);
          h.position[lane.axis]=at+THREE.MathUtils.clamp(lane.offset,Math.min(0,cell+.21-at),Math.max(0,cell+.79-at));
        }
        // Drive-up service and disembarking can share a cell with the vehicle.
        // Stand beside the parked body, never draw a head through the cabin.
        if (a.veh && !a.f && !a.cart && !a.hidden) {
          for (const v of s.vehicles) {
            const car=R.pool.veh.get(v.id);
            if (!car || car.position.distanceTo(m.position)>1.3 || (v.id!==a.veh && !s.agents.some(b=>b.veh===v.id && !b.hidden))) continue;
            const [l,w]=vehicleDimensions(v.type), alongX=!!v.hx;
            const axis=alongX?'z':'x', along=alongX?'x':'z';
            const lateral=h.position[axis]-car.position[axis];
            if (Math.abs(h.position[along]-car.position[along])>l/2+.09 || Math.abs(lateral)>w/2+.15) continue;
            const unit=s.objects[a.unit], door=a.st==='atunit' && unit?.dir;
            const side=door && door[alongX?1:0] ? -Math.sign(door[alongX?1:0]) : (lateral>0?1:-1);
            h.position[axis]=car.position[axis]+side*(w/2+.145);
            if (door) h.rotation.y=Math.atan2(door[1],-door[0]);
          }
        }
        const job=r.brush && a.st==='work' && !a.cart && !a.carry && s.tasks.find(t=>t.id===a.task);
        const sweep=!!job && ['makeready','clean'].includes(job.type);
        const repair=!!job && ['pm','repair','lockout'].includes(job.type);
        const site=job&&s.objects[job.obj];
        if(site && (sweep||repair))h.rotation.y=Math.atan2(a.y-site.y-(site.h||1)/2,site.x+(site.w||1)/2-a.x);
        if(s.speed || !r.posed || r.minute!==s.t){
          this.pose(r,a,sweep,R.lifeTime||0,repair,dt,s.speed);
          r.posed=true;r.minute=s.t;
        }
        const pulse=Math.floor((R.lifeTime||0)*(repair?1.5:1.1));
        if(r.loaded&&!r.box.visible&&!a.cart&&a.st==='atunit')sound='setdown';
        else if(r.lastState==='walk' && a.st==='atunit' && a.carry)sound='arrival';
        else if ((sweep||repair)&&pulse!==r.pulse) sound=repair?'tool':'brush';
        else if (Math.floor(old/.29)!==Math.floor(r.travel/.29)) sound=a.cart?'caster':a.f||R.sim.D.shellAt[Math.floor(a.y)*s.W+Math.floor(a.x)]?'slab':'sole';
        r.lastState=a.st;r.loaded=r.box.visible;r.pulse=pulse;
      } else {
        if (owner) {
          const p=(seen.has("person"+owner.id) && this.live.get("person"+owner.id)?.root) || R.pool.ppl.get(owner.id);
          if (p) { h.quaternion.copy(p.quaternion); h.position.set(.42,0,0).applyQuaternion(p.quaternion).add(p.position); }
          r.box.visible=!!owner.carry;
        }
        for (const w of r.wheels) w.rotation.z=-r.travel/(owner ? .037:.148);
        if (!owner && r.travel>old+.002) sound='engine';
      }
      if (sound && s.speed>0) {
        const distance=h.position.distanceTo(R.fpCam?.position||R.center);
        if (distance<6 && (!this.sound||distance<this.sound.distance)) this.sound={sound,distance};
      }
    };
    if (enabled) {
      // Enlarge the near zone only while viewing at working distance.
      // Hysteresis avoids repeatedly rebuilding a rig at the boundary.
      const near=R.quality===0?(R.fpCam?5:R.zoom>2?6:3.8):R.quality===1?10:18;
      for (const a of s.agents) {
        const m=R.pool.ppl.get(a.id);
        // Far agents keep the native lightweight model and role cues.
        if(m?.visible && (a.kind==='cust'||a.kind==='staff') &&
          m.position.distanceToSquared(R.fpCam?.position||R.center)<(near+(this.live.has('person'+a.id)?1:0))**2)
          show('person',a,m);
        if (a.cart && seen.has('person'+a.id)) {
          const cart=s.carts.find(c=>c.id===a.cart);
          if (cart && cart.cond>=.2 && cart.st!=='damaged') show('cart',cart,R.pool.cart.get(a.cart),a);
        }
      }
      for (const v of s.vehicles) if (v.type==='pickup') show('pickup',v,R.pool.veh.get(v.id));
    }
    for (const [key,r] of this.live) if (!seen.has(key)) { r.root.removeFromParent(); this.live.delete(key); }
  }
}
