// Foley: property sound made by what is actually moving. A roll-up door is heard as fast as its curtain travels, one
// tick per slat, with the stop landing on the frame it stops; footsteps land with the heel; engines follow the wheels.
// Presentation only: it reads the drawn motion after each frame and plays through the existing Effects bus, so master,
// effects and mute settings, background suspension and captions all apply unchanged.
import { G } from './data.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const COVERS = new Set(['rollup', 'gate', 'vehArrive', 'elev']);

export class Foley {
  constructor(audio, rend, simOf) { this.a = audio; this.r = rend; this.simOf = simOf; this.voices = new Map(); this.prev = new Map(); this.log = null; this.t = 0; this.last = {}; audio.foley = this; }
  // The matching one-shot cue is replaced by the moving sound; its caption still shows.
  covers(k) { return COVERS.has(k) && !!this.r.premium?.refined; }
  note(kind, data) { if (this.log) this.log.push({ t: this.t, kind, ...data }); }
  // Listener: the eye on foot, otherwise the point the player is looking down on from the current height.
  ear(x, z, y = 0) {
    const R = this.r, c = R.fpCam; let dx, dz, dy, h; if (c) { const e = c.matrixWorld.elements; dx = x - c.position.x; dz = z - c.position.z; dy = y - c.position.y; h = 0; const pan = (dx * e[0] + dz * e[2]) / (Math.hypot(dx, dz) || 1), d = Math.hypot(dx, dy, dz); return { d, pan: clamp(pan * 0.75 * Math.min(1, d), -0.75, 0.75) }; }
    dx = x - R.center.x; dz = z - R.center.z; h = clamp(R.frustum / (R.zoom || 1) * 0.17, 1.2, 14); const s = dx * Math.cos(R.azimuth) - dz * Math.sin(R.azimuth); return { d: Math.hypot(dx, dz, h), pan: clamp(s / Math.max(6, h * 3), -0.7, 0.7) };
  }
  gain(d) { return 2.1 * clamp(1.5 / (0.6 + d * 0.62), 0, 1.15); }
  // A sustained voice: looped noise through one filter plus an optional tone, both following motion.
  voice(name, { type = 'bandpass', q = 0.5, tone = null } = {}) {
    const a = this.a, c = a.ctx; let v = this.voices.get(name); if (v && !v.dead) return v; const src = c.createBufferSource(); src.buffer = a.noiseBuf; src.loop = true; const f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.value = 300; const g = c.createGain(); g.gain.value = 0; const p = c.createStereoPanner ? c.createStereoPanner() : null; src.connect(f); f.connect(g); (p ? (g.connect(p), p) : g).connect(a.sfx); src.start(c.currentTime);
    v = { src, f, g, p, dead: false, idle: 0 }; if (tone) { v.o = c.createOscillator(); v.o.type = tone; v.og = c.createGain(); v.og.gain.value = 0; v.o.connect(v.og); v.og.connect(p || a.sfx); v.o.start(c.currentTime); a.sources.add(v.o); }
    a.sources.add(src); src.onended = () => { v.dead = true; for (const n of [src, f, g, p, v.o, v.og]) try { n?.disconnect(); } catch (_) { /* already released */ } }; this.voices.set(name, v); return v;
  }
  drive(name, opts, level, freq, pan, tone = 0, hz = 0) {
    if (level < 1e-4 && !this.voices.has(name)) return; const v = this.voice(name, opts), t = this.a.ctx.currentTime; v.g.gain.setTargetAtTime(level, t, 0.010); v.f.frequency.setTargetAtTime(clamp(freq, 40, 5000), t, 0.015); if (v.p) v.p.pan.setTargetAtTime(pan, t, 0.05); if (v.og) { v.og.gain.setTargetAtTime(tone, t, 0.012); v.o.frequency.setTargetAtTime(clamp(hz, 20, 900), t, 0.05); }
    v.idle = level < 1e-4 ? v.idle + 1 : 0; if (v.idle > 240) { this.a.sources.delete(v.src); this.a.sources.delete(v.o); try { v.src.stop(t); v.o?.stop(t); } catch (_) { /* ended */ } this.voices.delete(name); }
  }
  hit(e, fn) { const a = this.a, c = a.ctx, g = c.createGain(); g.gain.value = this.gain(e.d); let node = g; if (c.createStereoPanner) { node = c.createStereoPanner(); node.pan.value = e.pan; node.connect(g); } g.connect(a.sfx); const old = a.out; a.out = node; try { fn(a); } finally { a.out = old; } setTimeout(() => { try { node.disconnect(); g.disconnect(); } catch (_) { /* gone */ } }, 1500); }
  every(k, s) { if (this.t - (this.last[k] ?? -9) < s) return false; this.last[k] = this.t; return true; }
  delta(key, v) { const p = this.prev.get(key); this.prev.set(key, v); return p == null ? 0 : v - p; }

  update(dt, { speed = 1, inside = false, live = true } = {}) {
    this.t += dt; const a = this.a, c = a.ctx, R = this.r, P = R.premium; if (!(dt > 0) || !P?.refined) return; const sim = this.simOf(); if (sim !== this.sim) { this.sim = sim; this.prev.clear(); } const heard = c && c.state === 'running' && !a.background && live, wet = R.rainK ? 1 : 0;
    // ---- roll-up doors: nearest moving curtain carries the rumble; slats and stops are individual
    let door = null; for (const D of P.doors || []) { const o = D.o, raw = clamp(D.A.mesh.scale.y / D.hd, 0, 1), key = 'd' + o.id, was = this.prev.get(key), dv = this.delta(key, raw); if (was == null) continue; const v = Math.abs(dv) / dt; if (v < 0.02) { if (D.moving) { D.moving = false; if (heard && R.floorVisible(D.f)) this.stopDoor(D, raw, o); } continue; }
      const start = !D.moving; D.moving = true; const e = this.ear(o.x + o.w / 2 + o.dir[0] * o.w / 2, o.y + o.h / 2 + o.dir[1] * o.h / 2, (o.f || 0) * 1.9 + 0.5); if (start) this.note('door-start', { id: o.id }); if (!door || e.d < door.e.d) door = { e, v, dv, D, raw, start, tick: Math.floor(raw * D.n) !== Math.floor(was * D.n) }; }
    if (heard) { const k = door ? this.gain(door.e.d) * clamp(door.v / 1.1, 0, 1.2) : 0; this.drive('door', { q: 0.7, tone: 'triangle' }, 0.062 * k, 260 + 330 * (door ? door.v : 0), door?.e.pan || 0, 0.012 * k, 62 + 34 * (door ? door.v : 0)); if (door?.start) this.hit(door.e, (A) => { A.noise(0.045, { gain: 0.075, freq: 1300, q: 0.6 }); A.tone(690, 0.05, { gain: 0.020, attack: 0.003 }); }); if (door?.tick && this.every('slat', 0.045)) { this.note('slat', { id: door.D.o.id, raw: door.raw }); this.hit(door.e, (A) => A.noise(0.034, { gain: 0.020, freq: 940 + 240 * door.raw, q: 0.8 })); } }
    // ---- sliding gates and the lift
    let gate = 0, ge = null, lift = 0, le = null; for (const A of R.anim || []) {
      if (A.k === 'gate' || A.k === 'secureGate') { const q = A.k === 'gate' ? A.mesh.position.x : A.mesh.position[A.position], key = 'g' + A.o.id + ':' + (A.panel ?? 0), v = Math.abs(this.delta(key, q)) / dt; if (v > 0.03 && v < 30) { const e = this.ear(A.mesh.position.x, A.mesh.position.z, 0.5); if (!ge || e.d < ge.d) { ge = e; gate = v; } A.rolling = true; } else if (A.rolling) { A.rolling = false; this.note('gate-stop', { id: A.o.id }); if (heard) this.hit(this.ear(A.mesh.position.x, A.mesh.position.z, 0.5), (S) => { S.tone(118, 0.20, { gain: 0.050, attack: 0.004, slide: -46 }); S.noise(0.07, { gain: 0.032, freq: 620, q: 0.6 }); S.tone(410, 0.16, { gain: 0.007, attack: 0.003, delay: 0.012 }); }); } }
      else if (A.k === 'elev') { const y = A.mesh.position.y, v = Math.abs(this.delta('e' + A.o.id, y)) / dt; if (v > 0.03 && v < 30) { const e = this.ear(A.mesh.position.x, A.mesh.position.z, y); if (!le || e.d < le.d) { le = e; lift = v; } A.riding = true; } else if (A.riding) { A.riding = false; this.note('lift-arrive', { id: A.o.id }); if (heard && this.every('lift', 1.2)) this.hit(this.ear(A.mesh.position.x, A.mesh.position.z, y), (S) => { S.tone(784, 0.55, { gain: 0.030, attack: 0.004 }); S.tone(1175, 0.40, { gain: 0.010, attack: 0.004, delay: 0.004 }); S.noise(0.10, { gain: 0.020, freq: 300, q: 0.6, delay: 0.03 }); }); } }
    }
    if (heard) { const g = ge ? this.gain(ge.d) * clamp(gate / 1.4, 0.15, 1) : 0; this.drive('gate', { q: 0.55, tone: 'sawtooth' }, 0.044 * g, 240 + gate * 70, ge?.pan || 0, 0.0060 * g, 88 + gate * 16); const l = le ? this.gain(le.d) * clamp(lift / 1.6, 0.2, 1) : 0; this.drive('lift', { type: 'lowpass', q: 0.5, tone: 'sine' }, 0.022 * l, 240, le?.pan || 0, 0.022 * l, 104 + lift * 9); }
    // ---- vehicles: tyre hiss and engine note from road speed
    let car = null; for (const [id, m] of R.pool.veh) { const x = m.position.x, z = m.position.z, p = this.prev.get('v' + id); this.prev.set('v' + id, [x, z]); if (!p || !m.visible) continue; const v = Math.hypot(x - p[0], z - p[1]) / dt / Math.max(1, speed); if (v > 14) continue; const e = this.ear(x, z, 0.3), w = e.d - Math.min(v, 2); if (v > 0.04 && (!car || w < car.w)) car = { e, v, w }; }
    if (heard) { const g = car ? this.gain(car.e.d) : 0, v = car?.v || 0; this.drive('tyre', { q: 0.4 }, g * clamp(v / 5, 0, 1) * (0.040 + 0.040 * wet), 330 + v * 55 + wet * 900, car?.e.pan || 0); this.drive('engine', { type: 'lowpass', q: 0.8, tone: 'triangle' }, g * 0.030 * (car ? 0.5 + clamp(v / 6, 0, 0.5) : 0), 130 + v * 14, car?.e.pan || 0, g * 0.024 * (car ? 0.55 + clamp(v / 5, 0, 0.45) : 0), 46 + v * 7.5); }
    // ---- people: heel strikes on the surface under them, and cart wheels
    let cart = null, near = null; for (const r of P.vehicles?.yard?.live.values() || []) { if (!r.cast) { if (r.wheels.length && r.root.visible) { const q = this.delta('w' + r.root.id, r.travel || 0) / dt; if (q > 0.05 && r.wheels.length && r.wheels[0].scale.x < 0.5) { const e = this.ear(r.root.position.x, r.root.position.z, r.root.position.y); if (!cart || e.d < cart.e.d) cart = { e, v: q / Math.max(1, speed) }; } } continue; } if (!r.step) continue; const e = this.ear(r.root.position.x, r.root.position.z, r.root.position.y); if (!near || e.d < near.e.d) near = { e, r }; }
    if (near && speed <= 2) { const { e, r } = near, s = sim.s, i = Math.floor(r.root.position.z) * s.W + Math.floor(r.root.position.x), slab = r.root.position.y > 0.5 || !!sim.D.shellAt[i], g = s.ground[i], turf = !slab && g === G.GRASS; this.note('step', { foot: r.step, person: r.entity?.id }); if (heard && e.d < 9 && this.every('step', 0.07)) this.hit(e, (A) => { if (turf) A.noise(0.09, { gain: 0.016, freq: 880, q: 0.35 }); else { A.noise(0.045, { gain: 0.030, freq: slab ? 460 : 330, q: 0.5, type: 'lowpass' }); A.tone(slab ? 158 : 104, 0.06, { gain: 0.012, attack: 0.003, slide: -34 }); A.noise(0.05, { gain: wet ? 0.018 : 0.008, freq: wet ? 1700 : 1150, q: 0.5, delay: 0.055 }); } }); }
    if (heard) { const g = cart ? this.gain(cart.e.d) : 0; this.drive('cart', { q: 0.9 }, g * 0.026 * clamp((cart?.v || 0) / 1.2, 0, 1), 520 + 120 * (cart?.v || 0), cart?.e.pan || 0); }
    // ---- named presentation cues
    for (const q of P.cues || []) if (q.kind === 'leaf') { this.note('leaf', {}); if (heard && this.every('leaf', 0.5)) this.hit(this.ear(q.x, q.z, 0.8), (A) => { A.noise(0.42, { gain: 0.020, freq: 420, q: 0.5, sweep: 180 }); A.tone(1318, 0.50, { gain: 0.012, attack: 0.004, delay: 0.10 }); A.tone(1760, 0.42, { gain: 0.007, attack: 0.004, delay: 0.17 }); }); } if (P.cues) P.cues.length = 0; void inside;
  }
  stopDoor(D, raw, o) { const up = raw < 0.4; this.note('door-stop', { id: o.id, up }); this.hit(this.ear(o.x + o.w / 2 + o.dir[0] * o.w / 2, o.y + o.h / 2 + o.dir[1] * o.h / 2, (o.f || 0) * 1.9 + (up ? 0.9 : 0)), (A) => { if (up) { A.noise(0.06, { gain: 0.046, freq: 720, q: 0.6 }); A.tone(236, 0.13, { gain: 0.022, attack: 0.003, slide: -60 }); } else { A.noise(0.11, { gain: 0.070, freq: 210, q: 0.5, type: 'lowpass' }); A.tone(92, 0.19, { gain: 0.050, attack: 0.003, slide: -34 }); A.noise(0.05, { gain: 0.020, freq: 1250, q: 0.7, delay: 0.035 }); } }); }
}
