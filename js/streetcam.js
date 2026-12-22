// Street level: walk beside someone on the property and watch their real visit from human height.
// Presentation only. It borrows the existing eye-level view (full walls, real ceilings, near turf) with a tracking
// camera that keeps a clear line of sight, swings round to show what the person is doing, and hands the overhead view
// back exactly as it was. Time controls keep working; nothing about the visit is changed.
import * as THREE from 'three';
import { FLOOR_H } from './data.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

export class StreetCam {
  constructor(game) { this.g = game; this.on = false; this.cam = new THREE.PerspectiveCamera(50, 1, 0.04, 260); this.look = new THREE.Vector3(); this.orbit = { yaw: 0, rise: 0, dist: 1, hold: 0 }; this.trail = []; }
  start() {
    const R = this.g.rend; if (this.on || R.fpCam || !R.premium) return false;
    this.saved = { view: R.view, center: R.center.clone(), zoom: R.zoom, rot: R.rot, azimuth: R.azimuth, targetAz: R.targetAz, camElev: R.camElev };
    this.on = true; this.fresh = true; this.floor = 0; this.trail.length = 0; this.spot = this.angle = this.dist = this.px = null; this.pace = 0; this.orbit = { yaw: 0, rise: 0, dist: 1, hold: 0 }; this.side = 1; this.cam.aspect = R.aspect || 1; this.cam.updateProjectionMatrix(); this.cam.position.set(R.center.x, 1, R.center.z);
    R.streetCam = true; R.fpCam = this.cam; R.applyFpView(0); document.body.classList.add('streetview'); return true;
  }
  stop() {
    if (!this.on) return; const R = this.g.rend, s = this.saved; this.on = false; R.streetCam = false; if (R.fpCam === this.cam) { R.fpCam = null; R.setFpSigns(false); }
    R.zoom = s.zoom; R.rot = s.rot; R.azimuth = s.azimuth; R.targetAz = s.targetAz; R.camElev = s.camElev; R.setView(s.view); R.updateCamera(); document.body.classList.remove('streetview');
  }
  drag(dx, dy) { this.orbit.yaw -= dx * 0.0085; this.orbit.rise = clamp(this.orbit.rise + dy * 0.004, -0.55, 1.5); this.orbit.hold = 5; }
  pinch(k) { this.orbit.dist = clamp(this.orbit.dist / k, 0.55, 2.2); this.orbit.hold = 5; }
  // Free line of sight from the person outward, measured on the property's own walls.
  clear(f, x, z, a, want) {
    const sim = this.g.sim, s = sim.s, D = sim.D, dx = Math.cos(a), dz = Math.sin(a), at = (px, pz) => { const i = Math.floor(px), j = Math.floor(pz); return i < 0 || j < 0 || i >= s.W || j >= s.H ? -1 : j * s.W + i; }, shell0 = at(x, z) >= 0 ? D.shellAt[at(x, z)] : 0; let d = 0; const V = !shell0 && f === 0 ? this.blocks || [] : [];
    for (; d < want; d += 0.12) { for (const b of V) { const rx = x + dx * (d + 0.2) - b.x, rz = z + dz * (d + 0.2) - b.z; if (Math.abs(rx * b.c + rz * b.s) < b.l && Math.abs(rz * b.c - rx * b.s) < b.w) return Math.max(0.2, d - 0.06); } for (const q of [-0.09, 0.09]) { const i = at(x + dx * (d + 0.14) - dz * q, z + dz * (d + 0.14) + dx * q); if (i < 0) continue; if (D.unitAt[f]?.[i] || (f === 0 && D.solid[i] && !D.shellAt[i]) || !!D.shellAt[i] !== !!shell0 || (shell0 && !D.walk[f]?.[i])) return Math.max(0.2, d - 0.06); } }
    return want;
  }
  // Indoors a corridor is one step wide, so the camera only ever stands where a person could: on the ground just walked,
  // or in a corridor cell with a clear view. It holds a good spot until the person leaves its sight.
  indoorSpot(f, x, z, walking, want) {
    const s = this.g.sim.s, D = this.g.sim.D, shell = D.shellAt[Math.floor(z) * s.W + Math.floor(x)], sees = (px, pz) => { const d = Math.hypot(px - x, pz - z); return d < 0.05 || this.clear(f, x, z, Math.atan2(pz - z, px - x), d) >= d - 0.02; }, gap = (q) => Math.hypot(q[0] - x, q[1] - z);
    const T = this.trail, last = T[T.length - 1]; if (!last || gap(last) > 0.12) T.push([x, z]); if (T.length > 40) T.shift();
    if (walking) for (let i = 0, far = null; i < T.length; i++) { if (!far && gap(T[i]) <= want && sees(...T[i])) far = T[i]; if (far) { if (gap(far) >= 1.15) return far; break; } }
    const held = this.spot; if (held && gap(held) >= 0.95 && gap(held) <= 3.6 && sees(...held)) return held;
    let best = null, score = -1e9; const cx = Math.floor(x), cz = Math.floor(z);
    for (let j = cz - 3; j <= cz + 3; j++) for (let i = cx - 3; i <= cx + 3; i++) { if (i < 0 || j < 0 || i >= s.W || j >= s.H) continue; const c = j * s.W + i, q = [i + 0.5, j + 0.5], d = gap(q); if (d < 0.6 || !D.walk[f]?.[c] || D.shellAt[c] !== shell || !sees(...q)) continue; const face = Math.cos(Math.atan2(q[1] - z, q[0] - x) - this.head), v = -Math.abs(d - want * 0.8) + (walking ? -face : 0.6 * face) * 0.35 - (held ? Math.hypot(held[0] - q[0], held[1] - q[1]) * 0.12 : 0); if (v > score) { score = v; best = q; } }
    return best;
  }
  update(dt, p, ag) {
    const R = this.g.rend, sim = this.g.sim, s = sim.s, C = this.cam, O = this.orbit, a = ag != null && s.agents.find((q) => q.id === ag), f = clamp(Math.round((p.y || 0) / FLOOR_H), 0, 9), x = p.x, z = p.z, ease = (r) => 1 - Math.exp(-dt * r);
    if (f !== this.floor || R.view !== f) { if (f !== this.floor) { this.fresh = true; this.spot = null; this.trail.length = 0; } this.floor = f; R.applyFpView(f); }
    const rig = a && R.premium.vehicles?.yard?.live.get('person' + a.id), m = p.inCar ? R.pool.veh.get(a?.veh) : rig?.root || (a && R.pool.ppl.get(a.id)), head = m ? -m.rotation.y : this.head ?? 0; this.head = this.fresh ? head : (this.head ?? head) + wrap(head - (this.head ?? head)) * ease(3.2);
    const cell = x >= 0 && z >= 0 && x < s.W && z < s.H ? Math.floor(z) * s.W + Math.floor(x) : -1, inUnit = cell >= 0 && sim.D.unitAt[f]?.[cell], inside = cell >= 0 && !p.inCar && !!sim.D.shellAt[cell], still = a && !p.inCar && ['atunit', 'office', 'work', 'waitCart'].includes(a.st), hidden = a && a.hidden && !p.inCar, D = (p.inCar ? 4.6 : 2.75) * O.dist, moved = this.px == null ? 0 : Math.hypot(x - this.px, z - this.pz) / Math.max(dt, 1e-3); this.px = x; this.pz = z; this.pace = (this.pace || 0) + (moved - (this.pace || 0)) * ease(4);
    // Parked and passing vehicles block the view too; the one being followed, or stood right beside, does not.
    this.blocks = []; if (!inside && f === 0) for (const v of R.pool.veh.values()) { if (!v.visible || (p.inCar && v === m)) continue; const h = -v.rotation.y, b = { x: v.position.x, z: v.position.z, c: Math.cos(h), s: Math.sin(h), l: 1.0, w: 0.5 }, rx = x - b.x, rz = z - b.z; if (Math.abs(rx) + Math.abs(rz) < 9 && !(Math.abs(rx * b.c + rz * b.s) < b.l + 0.1 && Math.abs(rz * b.c - rx * b.s) < b.w + 0.1)) this.blocks.push(b); }
    if (!inside && f === 0) for (const A of R.anim) if (A.k === 'gate' && A.travel) { const e = A.mesh.matrixWorld.elements, half = A.travel / 2 + 0.1; for (const gx of [A.x0 - half, A.x0 + half]) if (Math.hypot(gx - x, e[14] - z) > 0.7) this.blocks.push({ x: gx, z: e[14], c: 1, s: 0, l: 0.3, w: 0.3 }); }
    let goal = null;
    if (!hidden && !inUnit) {
      if (inside) { const q = this.indoorSpot(f, x, z, !still && this.pace > 0.12, 2.5 * O.dist); this.spot = q || this.spot; if (q) { this.angle = Math.atan2(q[1] - z, q[0] - x); goal = q; if (O.yaw) { const an = this.angle + O.yaw, d = this.clear(f, x, z, an, D); if (d > 0.6) goal = [x + Math.cos(an) * d, z + Math.sin(an) * d]; } } }
      else {
        // Behind the shoulder while walking; a three-quarter view of the face and hands once they stop.
        this.trail.length = 0; this.spot = null; const U = still && a.st === 'atunit' && s.objects[a.unit], face = U?.dir ? Math.atan2(U.dir[1], U.dir[0]) : null, base = still ? 0.95 : 2.55; let best = null; if (face != null) this.blocks = []; // at a unit: stand out on the drive facing its doorway, over the parked car
        for (const [k, off] of (face != null ? [0.42, -0.42, 0.75, -0.75, 0.05] : [base, -base, base * 0.55 + 0.7, -base * 0.55 - 0.7, 1.57, -1.57, 0.35, Math.PI]).entries()) { const an = (face ?? this.head) + off + O.yaw, d = this.clear(f, x, z, an, D), score = Math.min(d, D) - k * 0.05 - (this.angle == null ? 0 : Math.abs(wrap(an - this.angle)) * 0.22) + (Math.sign(off) === this.side ? 0.18 : 0); if (!best || score > best.score) best = { an, d, score, off }; }
        this.side = Math.sign(best.off) || this.side; this.angle = this.fresh || this.angle == null ? best.an : this.angle + wrap(best.an - this.angle) * ease(O.hold > 0 ? 9 : 1.7);
        let free = this.clear(f, x, z, this.angle, D); if (free < 1.1 && best.d > free + 0.6) { this.angle = best.an; free = best.d; this.cut = true; } // never swing through a building: step round it
        this.dist = this.fresh || this.cut || this.dist == null ? free : this.dist + (free - this.dist) * ease(free < this.dist ? 12 : 2.2); goal = [x + Math.cos(this.angle) * this.dist, z + Math.sin(this.angle) * this.dist];
      }
    }
    O.hold = Math.max(0, O.hold - dt); if (!O.hold && !still) { O.yaw *= Math.exp(-dt * 0.8); O.rise *= Math.exp(-dt * 0.6); if (Math.abs(O.yaw) < 0.02) O.yaw = 0; }
    if (this.fresh && !goal) goal = [x + 1.6, z + 1.6];
    const base = f * FLOOR_H, jump = this.fresh || this.cut, k = jump ? 1 : ease(inside ? 3.4 : 6.5);
    if (goal) {
      C.position.x += (goal[0] - C.position.x) * k; C.position.z += (goal[1] - C.position.z) * k;
      // Whatever the easing did, the finished position must still see the person.
      const dx = C.position.x - x, dz = C.position.z - z, d = Math.hypot(dx, dz), free = this.clear(f, x, z, Math.atan2(dz, dx), d); if (free < d - 0.05) { const q = Math.hypot(goal[0] - x, goal[1] - z) > 0.9 && free < 0.9 ? goal : [x + dx / d * free, z + dz / d * free]; C.position.x = q[0]; C.position.z = q[1]; }
    }
    // Someone can walk right under a camera that is waiting in a corridor. Step back rather than stare at the floor.
    if (Math.hypot(C.position.x - x, C.position.z - z) < 0.7) {
      let q = goal && Math.hypot(goal[0] - x, goal[1] - z) >= 0.9 ? goal : null, far = 0.9;
      if (!q) for (let i = 0; i < 12; i++) { const an = this.head + Math.PI + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI / 6, d = this.clear(f, x, z, an, 1.8); if (d > far + 0.1) { far = d; q = [x + Math.cos(an) * d, z + Math.sin(an) * d]; } }
      if (q) { C.position.x = q[0]; C.position.z = q[1]; this.spot = inside ? q : null; }
    }
    const near = Math.hypot(C.position.x - x, C.position.z - z), rise = clamp((p.inCar ? 1.55 : still && !inside ? 1.22 : 0.98) + O.rise, 0.34, 1.62 + (inside ? 0 : 0.8)), aim = p.inCar ? 0.42 : 0.6 + clamp(1.5 - near, 0, 0.7) * 0.25; C.position.y += (base + rise - C.position.y) * (jump ? 1 : ease(6.5));
    const kl = jump ? 1 : ease(9); const at = !p.inCar && m && Math.hypot(m.position.x - x, m.position.z - z) < 1.5 ? m.position : p; /* where they are drawn, which at a door is a step to one side */ this.look.x += (at.x - this.look.x) * kl; this.look.y += (base + aim - this.look.y) * kl; this.look.z += (at.z - this.look.z) * kl; C.lookAt(this.look);
    const fov = 50 + clamp(1.9 - near, 0, 1) * 18; C.aspect = R.aspect || 1; C.fov += (fov - C.fov) * (jump ? 1 : ease(3)); C.updateProjectionMatrix(); C.updateMatrixWorld(true);
    R.center.set(x, 0, z); R.camV = (R.camV || 0) + 1; this.fresh = this.cut = false;
  }
}

// Joins the existing follow camera. The choice is remembered while this session lasts; every other camera control keeps
// its meaning: drag looks around, pinch steps closer, and choosing a floor, the walk or another property ends it.
export function installStreet(game) {
  const sc = game.showcase, rend = game.rend, ui = game.ui; if (!sc || !rend?.premium) return null; const street = sc.street = new StreetCam(game), zoom = rend.zoomBy.bind(rend), twice = rend.doubleTapZoom.bind(rend), view = rend.setView.bind(rend), hub = ui.openHub.bind(ui);
  sc.toggleStreet = (on) => { if (sc.mode !== 'follow') return; if (on) street.start(); else street.stop(); sc.streetPref = street.on; sc.renderFollow(true); };
  rend.zoomBy = (k) => { if (street.on) street.pinch(k); else zoom(k); };
  rend.doubleTapZoom = (...a) => { if (!street.on) twice(...a); };
  rend.setView = (v) => { if (street.on) { street.saved.view = v; sc.stopFollow(true); return; } view(v); };
  ui.openHub = (...a) => { if (street.on) sc.stopFollow(true); return hub(...a); };
  return street;
}
