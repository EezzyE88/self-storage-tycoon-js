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
      this.parts.set('coat',new THREE.LatheGeometry([[0,-.5],[.41,-.49],[.5,-.35],[.49,.28],[.39,.46],[0,.5]].map(([x,y])=>new THREE.Vector2(x,y)),10));
      this.parts.set('crown',new THREE.SphereGeometry(.5,8,5));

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
    mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
  }
  rig(kind,a,s) {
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
      // The record owns the silhouette. Never draw from simulation RNG.
      const staff=s.staff.find(w=>w.id===a.sid), tenant=s.tenants[a.tenant];
      let seed=17;
      for(const letter of String(tenant?.accountId||tenant?.name||staff?.name||a.look||a.id))
        seed=(Math.imul(seed,31)+letter.charCodeAt(0))>>>0;
      const cut=seed%12, v=cut%3, dark=0x252338;
      const skin=[0xeeb07a,0x9c5539,0xffcf9a,0xbf774b][cut%4];
      const hair=[0x382322,0x201920,0xb05a29,0x604034,0x252028,0x797577][cut%6];
      const joint=(parent,x,y,z)=>{
        const node=new THREE.Group();parent.add(node);node.position.set(x,y,z);return node;
      };
      const accent=(parent,color,x,y,z,w,h,d)=>this.attire(parent,'tool'+color,[['detail',color,x,y,z,w,h,d]]);
      const uniform={owner:0x20467a,porter:0x207453,tech:0xcf5125,clerk:0x70429a,manager:0x465869}[a.role];
      const wardrobe=(seed>>>12)%6;
      const hue=uniform||[0xeb922f,0x397daa,0xb63638,0x277675,0x753e80,0xd45027][wardrobe];
      rig.chest=joint(root,0,.398,0);
      rig.head=joint(rig.chest,0,.322,0);
      const ball=(...args)=>['crown',...args],box=(...args)=>['detail',...args];
      const cream=0xffeacc;
      const face=[ball(skin,.006,0,0,.212,.231,.224),ball(skin,.109,-.014,0,.035,.036,.035),
        ball(hair,-.049,.039,0,.149,.202,.237),box(0x783a32,.103,-.048,0,.008,.008,.044)];
      for(const sign of [-1,1]){
        face.push(ball(skin,-.013,-.012,sign*.107,.05,.065,.043),
          ball(dark,.103,.006,sign*.042,.016,.038,.023),
          box(0xffffff,.111,.013,sign*.04,.005,.008,.007),
          box(hair,.097,.036,sign*.041,.013,.012,.045));
        if(cut%4===1)face.push(ball(hair,-.056,.075,sign*.077,.125,.112,.105));
      }
      if(uniform)face.push(ball(hue,-.007,.085,0,.239,.124,.246),box(hue,.098,.067,0,.107,.016,.193),box(cream,.103,.099,0,.018,.033,.04));
      else {
        face.push(ball(hair,.011,.091,0,.228,.117,.247));
        if(v===0)face.push(ball(hair,-.126,.095,0,.12,.126,.119));
        if(v===1)face.push(ball(hair,-.082,-.014,0,.129,.211,.257));
        if(v===2)face.push(ball(hair,.063,.076,.049,.141,.103,.166));
      }
      // Spectacles join the portrait batch. No per-frame draw or texture.
      if(cut===2||cut===7||cut===10){
        for(const z of [-.043,.043]){
          face.push(box(dark,.116,.029,z,.009,.008,.071),box(dark,.116,-.015,z,.009,.006,.071));
          for(const edge of [-.034,.034])face.push(box(dark,.116,.007,z+edge,.008,.045,.006));
          face.push(box(dark,.049,.018,z*2,.139,.008,.008));
        }
        face.push(box(dark,.116,.012,0,.009,.008,.022));
      }
      this.attire(rig.head,'portrait'+cut+'-'+(uniform||0),face);
      const coat=[['coat',hue,0,.111,0,.185,.252,.227],ball(cream,0,.215,0,.19,.059,.21),
        box(cream,.092,.121,0,.012,.162,.012),box(dark,0,.024,0,.166,.033,.196),
        box(0xffc065,.092,.161,.05,.018,.041,.048)];
      if(!uniform && cut%2)coat.push(box(dark,-.1,.127,0,.097,.175,.17),box(0xa45c36,-.154,.107,0,.029,.086,.15));
      if(uniform)coat.push(box(cream,-.09,.16,0,.012,.026,.173));
      this.attire(rig.chest,'jacket'+hue+'-'+cut%2,coat);
      for(const side of [-1,1]){
        const arm=joint(root,0,.603,side*.108),fore=joint(arm,0,-.15,0);
        this.attire(arm,'arm'+hue,[ball(hue,0,-.055,0,.098,.185,.087),box(cream,0,-.112,0,.065,.017,.067)]);
        this.attire(fore,'hand'+skin,[ball(skin,0,-.069,0,.064,.183,.064),ball(skin,0,-.166,0,.079,.076,.066)]);
        const leg=joint(root,0,.405,side*.048),shin=joint(leg,0,-.195,0);
        this.attire(leg,'denim',[['coat',0x30415b,0,-.09,0,.104,.23,.096]]);
        this.attire(shin,'denimShin',[['coat',0x30415b,0,-.085,0,.09,.182,.084]]);
        const ankle=joint(shin,0,-.17,0);
        this.attire(ankle,'shoe',[ball(0x542e23,.021,0,0,.149,.077,.09),box(0xd49c65,.022,-.023,0,.134,.02,.083)]);
        limbs.push({side,arm,leg,fore,shin,ankle});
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
  // Borrow the shared geometry and materials. Only the scene owns this
  // group. A service pose is never registered in the live agent pool.
  serviceGuest(s,id){
    const l=s.leases[id],t=l&&s.tenants[l.tenant];
    if(!this.ready||!t||s.objects[l.unit]?.lease!==l.id)return null;
    const actor={id:t.id,tenant:t.id,kind:'cust',st:'office'};
    const rig=this.rig('person',actor,s);
    const animate=(dt,time)=>this.pose(rig,actor,false,time,false,dt,1);
    animate(0,0);
    return {root:rig.root,animate};
  }
  pose(r,a,work,time,repair,dt,speed) {
    const load = r.box.visible = !!((a.carry&&!a.cart)||a.bought);
    const stride = r.travel*2*Math.PI/.58, swing = this.reduced?.matches?0:r.blend*Math.sin(stride);
    // Lower the hips at double support so the leading heel can reach.
    const gait=this.reduced?.matches?0:r.blend;
    const bob = -gait*(.009+.025*Math.sin(stride)**2), push = !!a.cart;
    const active=!!speed && speed<=2 && !this.reduced?.matches;
    const breath=active && !load && !work && !repair && !push ?
      .005*(1-r.blend)*Math.sin(time*2.2+a.id):0;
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
    r.chest.position.y = .398+bob+breath-.095*crouch;
    const pitch=repair?-.32-.05*beat:work?-.11-.124*pressure:push?-.09:load ? .04:-.032*r.blend;
    r.pitch=(r.pitch??pitch)+(pitch-(r.pitch??pitch))*settle;
    r.chest.rotation.z=r.pitch;
    if(work)r.head.rotation.z=-.14-.09*pressure;
    if (r.brush) {
      r.brush.visible = work;
      r.brush.rotation.z = .17+sweep;
      // Keep the low edge of the angled bristles on the slab.
      const angle=r.brush.rotation.z;
      r.brush.position.y=.5055*Math.cos(angle)+.0225*Math.sin(angle);
      r.brush.position.x = .18+.8*sweep;
    }
    // Lower a real parcel when reaching the unit. Both wrists follow
    // the same easing curve. Leave immediately on authoritative release.
    // Carry continues for the authoritative visit. Set down only in the
    // final second, so long visits do not freeze someone in a squat.
    const target=load && a.st==='atunit' ? 1-THREE.MathUtils.smoothstep(a.wait||0,1,7):0;
    r.place=active && load ? (r.place||0)+(target-(r.place||0))*(1-Math.exp(-5*dt)):target;
    const lift=r.place*r.place*(3-2*r.place);
    r.box.position.y=.493+bob-.214*lift;
    r.box.position.x=.195+.059*lift;
    r.chest.rotation.z-=.19*r.place;
    r.chest.rotation.y=work?.17*stroke:load||push||repair?0:swing*.105;
    if(talking && active)r.head.rotation.z+=.073*Math.sin(time*2.75+a.id);
    const lean=r.place*.102+.03*pressure;
    if(a.st==='atunit'&&!push){
      r.head.rotation.z-=.21*lift+.11;
      if(r.returning && active)r.head.rotation.y+=.24*Math.sin(r.elapsed*3)*Math.max(0,1-r.elapsed/1.3);
    }
    // Bare hand to the rising bottom rail. No extra door event or
    // inventory state. The hand drops away beyond shoulder reach.
    const rail=a.st==='atunit' && !push && !load && active && r.elapsed<.64;
    const reach=rail?Math.sin(Math.PI*r.elapsed/.64):0;
    r.chest.position.y-=lean;
    for (const {side,arm,leg,fore,shin,ankle} of r.limbs) {
      // The stance foot travels backwards exactly as far as the root
      // advances. Return the unloaded foot above ground on the other half.
      const phase=(r.travel/.58+(side>0?.75:.25))%1;
      const u=2*phase-1;
      const swingFoot=u>0;
      const x=.145*gait*(swingFoot ? -Math.cos(Math.PI*u) : -1-2*u);
      const clearance=swingFoot?.045*gait*Math.sin(Math.PI*u)**2:0;
      leg.position.y=r.chest.position.y;
      const y=leg.position.y-.033-clearance;
      const knee=Math.acos(THREE.MathUtils.clamp((x*x+y*y-.195**2-.17**2)/(.39*.17),-1,1));
      leg.rotation.z=Math.atan2(x,y)+Math.atan2(.17*Math.sin(knee),.195+.17*Math.cos(knee));
      shin.rotation.z=-knee;
      ankle.rotation.z=knee-leg.rotation.z;
      arm.position.y = .597+bob+breath-.095*crouch-lean;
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
      if(rail && side>0){
        arm.position.x=.042*reach;
        arm.rotation.z+=reach*(.47+1.52*r.elapsed);
        fore.rotation.z+=.66*reach;
        r.chest.rotation.z-=.16*reach;
      }
      if (load||push||work) {
        // Two-link planar reach. Lock the palm centers to the grip during turns.
        const y = work?(side>0?.566:.408):push?.468:r.box.position.y-.009;
        const x = work?r.brush.position.x-(y-r.brush.position.y)*Math.tan(r.brush.rotation.z):push?.205:r.box.position.x-.028;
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
      const {x,z}=m.position, i=Math.floor(x/1.28), j=Math.floor(z/1.28);
      const cell=(u,v)=>((a.f||0)*1024+u)*1024+v;
      for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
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
      if (!m?.visible || m.userData.lensHidden || (m.userData.umb?.visible && !this.umbrellas) || (m.userData.inspection && !this.castAll)) return;
      const key = kind+a.id;
      let r = this.live.get(key);
      if (r && r.entity!==a) { r.root.removeFromParent(); r=null; }
      if (!r) {
        r = this.rig(kind,a,s); r.entity=a;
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
      h.position.copy(m.position);
      // Resolve the task, vehicle and unit heading first. Smooth only the
      // final rotation, or arrival snaps back to the walking heading.
      const ease=kind==='person' && r.oriented && s.speed===1 && !a.cart &&
        !this.reduced?.matches && delta<.5;
      if(ease)(r.from ||= new THREE.Quaternion()).copy(h.quaternion);
      if(s.speed || !r.oriented || kind!=='person')h.quaternion.copy(m.quaternion);
      r.oriented=true;
      if (s.speed && delta<2.5) {
        r.travel += delta;
        r.blend += ((delta>.0005?1:0)-r.blend)*(1-Math.exp(-dt*(delta>.0005?12:8)));
      }
      let sound;
      if (kind==='person') {
        if (!r.travel && (a.hx||a.hy)) h.rotation.set(0,Math.atan2(-a.hy,a.hx),0);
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
            if (door) h.rotation.set(0,Math.atan2(door[1],-door[0]),0);
          }
        }
        const job=r.brush && a.st==='work' && !a.cart && !a.carry && s.tasks.find(t=>t.id===a.task);
        const sweep=!!job && ['makeready','clean'].includes(job.type);
        const repair=!!job && ['pm','repair','lockout'].includes(job.type);
        const site=job&&s.objects[job.obj];
        if(site && (sweep||repair))h.rotation.set(0,Math.atan2(a.y-site.y-(site.h||1)/2,site.x+(site.w||1)/2-a.x),0);
        const bay=a.st==='atunit' && s.objects[a.unit];
        if(bay?.dir && !a.cart)h.rotation.set(0,Math.atan2(bay.dir[1],-bay.dir[0]),0);
        if(ease){
          const angle=r.from.angleTo(h.quaternion);
          const rate=bay||sweep||repair?4.6:10;
          h.quaternion.slerp(r.from,Math.max(0,1-rate*dt/Math.max(.001,angle)));
        }
        if(a.st!==r.lastState)r.elapsed=0;
        else if(s.speed)r.elapsed=(r.elapsed||0)+dt;
        const history=bay && s.leases[bay.lease]?.connection?.last;
        r.returning=history && history.visit!==a.id && s.leases[bay.lease].tenant===a.tenant;
        if(s.speed || !r.posed || r.minute!==s.t){
          this.pose(r,a,sweep,R.lifeTime||0,repair,dt,s.speed);
          r.posed=true;r.minute=s.t;
        }
        const pulse=Math.floor((R.lifeTime||0)*(repair?1.5:1.1));
        if(r.loaded&&!r.box.visible&&!a.cart&&r.lastState==='atunit'&&!a.failed)sound='setdown';
        else if(r.lastState==='walk' && a.st==='atunit' && a.carry)sound=r.returning?'return':'arrival';
        else if ((sweep||repair)&&pulse!==r.pulse) sound=job.type==='lockout'?'key':repair?'tool':'brush';
        else if (r.cast ? false : Math.floor(old/.29)!==Math.floor(r.travel/.29)) sound=a.cart?'caster':a.f||R.sim.D.shellAt[Math.floor(a.y)*s.W+Math.floor(a.x)]?'slab':'sole';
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
      const near=this.castAll?([14,26,48][R.quality]||26):R.quality===0?(R.fpCam?5:R.zoom>2?6:3.8):R.quality===1?10:18;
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
