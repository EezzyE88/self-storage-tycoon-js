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
  constructor(hiddenLayer) { this.hidden = hiddenLayer; this.protos = new Map(); this.failed = false; this.ready = this.load(); }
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
