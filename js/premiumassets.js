// VA-01R2 premium vehicles: verified CC0 street-car models (Kayque Rotondo, "Rally Cars Low Poly 3D Models",
// CC0 1.0, see vendor/models/ASSET_LICENSES.md) replace the classic box cars at draw time only. Every vehicle keeps its
// simulation position, heading, footprint and pick behaviour; the classic meshes move to the hidden layer and stay
// updated, so removing this module restores the classic look. Box trucks and pickups keep the classic models.
// Presentation only: never reads or writes simulation, economy or save state.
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
    this.cloth?.dispose(); this.enamel?.dispose();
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
      part('Head'+v,0,.31,0,rig.chest);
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
      if (a.role==='porter') rig.brush = part('Brush',.22,.507);
    }
    return rig;
  }
  pose(r,a,work,time) {
    const load = r.box.visible = !!((a.carry&&!a.cart)||a.bought);
    const stride = r.travel*2*Math.PI/.58, swing = r.blend*Math.sin(stride);
    const bob = .011*r.blend*Math.cos(stride*2), push = !!a.cart;
    const sweep = work ? .098*Math.sin(time*5):0;
    r.chest.position.y = .398+bob;
    r.chest.rotation.z = work?-.17:push?-.09:load ? .04:-.032*r.blend;
    if (r.brush) {
      r.brush.visible = work;
      r.brush.rotation.z = .17+sweep;
      r.brush.position.x = .19+sweep;
    }
    r.box.position.y = .493+bob;
    for (const {side,arm,leg,fore,shin} of r.limbs) {
      const bend = Math.max(0,side*Math.cos(stride))*.55*r.blend;
      leg.position.y = .398+bob; leg.rotation.z = .39*side*swing+.48*bend;
      shin.rotation.z = -bend;
      arm.position.y = .597+bob;
      arm.rotation.z = -.29*side*swing;
      fore.rotation.z = .26;
      arm.rotation.x = 0;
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
    if (!this.ready) {
      if (enabled && modelBase() && typeof document!=='undefined') this.pending ||= this.load();
      return;
    }
    const s = R.sim.s, seen = new Set();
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
      if (kind==='person' && a.role==='porter' && !r.ring) {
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
        const job = r.brush && a.st==='work' && s.tasks.find(t=>t.id===a.task&&t.type==='makeready');
        const unit = job && s.objects[job.obj];
        if (unit) h.rotation.y=Math.atan2(a.y-unit.y-unit.h/2,unit.x+unit.w/2-a.x);
        this.pose(r,a,!!unit,R.lifeTime||0);
        if (unit && Math.cos(R.lifeTime*5)>.72) sound='brush';
        else if (Math.floor(old/.29)!==Math.floor(r.travel/.29)) sound=a.cart?'caster':'sole';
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
      for (const a of s.agents) {
        if (a.kind==='cust'||a.role==='porter') show('person',a,R.pool.ppl.get(a.id));
        if (a.cart) {
          const cart=s.carts.find(c=>c.id===a.cart);
          if (cart && cart.cond>=.2 && cart.st!=='damaged') show('cart',cart,R.pool.cart.get(a.cart),a);
        }
      }
      for (const v of s.vehicles) if (v.type==='pickup') show('pickup',v,R.pool.veh.get(v.id));
    }
    for (const [key,r] of this.live) if (!seen.has(key)) { r.root.removeFromParent(); this.live.delete(key); }
  }
}
