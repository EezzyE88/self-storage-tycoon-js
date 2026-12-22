// VA-01R1 Premium Miniature presentation. A modelled, image-lit facility drawn on top of the accepted scene.
//
// Architecture (presentation only; reads simulation and renderer state, never writes simulation state):
//  * The accepted renderer still builds its classic scene exactly as before (every native test exercises that
//    path unchanged). When this presentation is installed, the classic meshes it replaces move to a hidden render
//    layer, so they keep their transforms, visibility rules, animation state and picking role, but the camera draws
//    the premium models instead. Uninstalling restores the classic look in one step.
//  * Layout and state come from the authoritative sources the classic scene already derives: the Open House room
//    parts (walls, cutaway sills, slabs, contents, toolboxes, comeback finishes) are read from its instance buffers,
//    unit doors from the renderer's roll-up animation entries, fence runs from the classic fence pieces. Nothing is
//    re-derived from the simulation a second time, so cutaways, floor views and state colors cannot drift apart.
//  * Lighting is image based: a procedural sky is rendered into a prefiltered environment map that lights and
//    reflects every material, under a time-of-day grade (dawn, day, golden hour, dusk, night, overcast).
//  * Every model is built from chamfered solids with baked contact occlusion, using procedural albedo + normal maps
//    (premiumtex.js). Local CC0 grain, see vendor/surfaces; $0.
import * as THREE from 'three';
import { FLOOR_H, G, TIERS, OFFICE_HOURS } from './data.js';
import { makeSurfaces, fbm } from './premiumtex.js';
import { PremiumVehicles } from './premiumassets.js';

export const HIDDEN_LAYER = 1;
// A presentation built on this one may register here before install (js/atelier.js). Unregistered, this file is the look.
export const STYLE = { Presentation: null };
const hideMesh = (o) => o.traverse((c) => c.layers.set(HIDDEN_LAYER));
const hash = (n) => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; };
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ geometry builder
// Accumulates flat-shaded triangles with world-space UVs and baked vertex color (tint x contact occlusion).
export class Builder {
  constructor(indexed=false) { this.indices=indexed?[]:null; this.p = []; this.n = []; this.c = []; this.ctx = { tint: [1, 1, 1], base: 0, aoH: 0.35, aoMin: 0.62 }; }
  set(ctx) { this.ctx = { tint: [1, 1, 1], base: 0, aoH: 0.35, aoMin: 0.62, ...ctx }; return this; }
  vert(v, n) {
    const { tint, base, aoH, aoMin } = this.ctx; const ao = aoMin + (1 - aoMin) * sm(0, aoH, v[1] - base) * (n[1] < -0.5 ? 0.75 : 1);
    this.p.push(v[0], v[1], v[2]); this.n.push(n[0], n[1], n[2]); this.c.push(tint[0] * ao, tint[1] * ao, tint[2] * ao);
  }
  tri(a, b, c, n) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    if ((uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] < 0) { const t = b; b = c; c = t; }
    const i=this.p.length/3;
    if(this.indices)this.indices.push(i,i+1,i+2);
    this.vert(a, n); this.vert(b, n); this.vert(c, n);
    return b;
  }
  quad(a, b, c, d, n) {
    // Share only the diagonal of a planar face. Hard edges retain split normals.
    const i=this.p.length/3, forward=this.tri(a,b,c,n)===b;
    if(!this.indices){ this.tri(a,c,d,n); return; }
    this.vert(d,n);
    if(forward)this.indices.push(i,i+2,i+3);
    else this.indices.push(i,i+3,i+1);
  }
  // Axis-aligned box centered at (x,y,z), size (w,h,d), every edge chamfered by ch. bottom=false skips the base.
  box(x, y, z, w, h, d, ch = 0.01, bottom = false) {
    const H = [w / 2, h / 2, d / 2], C = [x, y, z]; ch = ch === 0 || (ch <= 0.006 && Math.min(w,h,d)<0.055) ? 0 : Math.max(0.0005, Math.min(ch, H[0] * 0.45, H[1] * 0.45, H[2] * 0.45));
    const P = (v) => [C[0] + v[0], C[1] + v[1], C[2] + v[2]];
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      if (a === 1 && s < 0 && !bottom) continue;
      const u = (a + 1) % 3, v = (a + 2) % 3, pt = (su, sv) => { const q = [0, 0, 0]; q[a] = s * H[a]; q[u] = su * (H[u] - ch); q[v] = sv * (H[v] - ch); return P(q); };
      const n = [0, 0, 0]; n[a] = s; this.quad(pt(-1, -1), pt(1, -1), pt(1, 1), pt(-1, 1), n);
    }
    if (ch === 0) return this;
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
      const w3 = 3 - a - b; if (!bottom && ((a === 1 && sa < 0) || (b === 1 && sb < 0))) { /* keep side chamfers at the base */ }
      const q = (fa, fb, sw) => { const r = [0, 0, 0]; r[a] = sa * fa; r[b] = sb * fb; r[w3] = sw * (H[w3] - ch); return P(r); };
      const n = [0, 0, 0]; n[a] = sa * Math.SQRT1_2; n[b] = sb * Math.SQRT1_2;
      this.quad(q(H[a], H[b] - ch, -1), q(H[a], H[b] - ch, 1), q(H[a] - ch, H[b], 1), q(H[a] - ch, H[b], -1), n);
    }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      if (sy < 0 && !bottom) continue; const k = 1 / Math.sqrt(3);
      this.tri(P([sx * H[0], sy * (H[1] - ch), sz * (H[2] - ch)]), P([sx * (H[0] - ch), sy * H[1], sz * (H[2] - ch)]), P([sx * (H[0] - ch), sy * (H[1] - ch), sz * H[2]]), [sx * k, sy * k, sz * k]);
    }
    return this;
  }
  // Vertical prism (seg sides) from y0 to y1, radius r0 at the base and r1 at the top.
  cyl(x, z, y0, y1, r0, r1 = r0, seg = 8, cap = true) {
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2, am = (a0 + a1) / 2, n = [Math.cos(am), (r0 - r1) / Math.max(0.01, y1 - y0), Math.sin(am)];
      const l = Math.hypot(...n); n[0] /= l; n[1] /= l; n[2] /= l;
      this.quad([x + Math.cos(a0) * r0, y0, z + Math.sin(a0) * r0], [x + Math.cos(a1) * r0, y0, z + Math.sin(a1) * r0], [x + Math.cos(a1) * r1, y1, z + Math.sin(a1) * r1], [x + Math.cos(a0) * r1, y1, z + Math.sin(a0) * r1], n);
      if (cap) this.tri([x, y1, z], [x + Math.cos(a0) * r1, y1, z + Math.sin(a0) * r1], [x + Math.cos(a1) * r1, y1, z + Math.sin(a1) * r1], [0, 1, 0]);
    }
    return this;
  }
  // Horizontal round bar between two points at height y (axis-aligned runs).
  bar(x0, z0, x1, z1, y, r, seg = 6) {
    const along = Math.abs(x1 - x0) > Math.abs(z1 - z0) ? 0 : 2;
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2, am = (a0 + a1) / 2;
      const off = (a) => along === 0 ? [0, Math.cos(a) * r, Math.sin(a) * r] : [Math.sin(a) * r, Math.cos(a) * r, 0];
      const o0 = off(a0), o1 = off(a1), om = off(am), n = [om[0] / r, om[1] / r, om[2] / r];
      this.quad([x0 + o0[0], y + o0[1], z0 + o0[2]], [x1 + o0[0], y + o0[1], z1 + o0[2]], [x1 + o1[0], y + o1[1], z1 + o1[2]], [x0 + o1[0], y + o1[1], z0 + o1[2]], n);
    }
    return this;
  }
  empty() { return this.p.length === 0; }
  geometry() {
    const g = new THREE.BufferGeometry(), n = this.p.length / 3, uv = new Float32Array(n * 2), P = this.p, N = this.n;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], ax = Math.abs(N[i * 3]), ay = Math.abs(N[i * 3 + 1]), az = Math.abs(N[i * 3 + 2]);
      if (ay >= ax && ay >= az) { uv[i * 2] = x; uv[i * 2 + 1] = z; } else if (ax >= az) { uv[i * 2] = z; uv[i * 2 + 1] = y; } else { uv[i * 2] = x; uv[i * 2 + 1] = y; }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if(this.indices)g.setIndex(this.indices);
    g.computeBoundingSphere(); return g;
  }
}

// One roll-up slat (unit width along x, 0.085 tall, centered): a curled corrugated profile with a hemmed edge.
function slatGeometry() {
  // Profile (y fraction, z depth): a shallow flat face, a crisp interlock groove at the top and a hemmed lip below.
  const b = new Builder(true), H = 0.085, prof = [[-0.5, 0.0], [-0.42, 0.007], [-0.3, 0.008], [0.28, 0.008], [0.36, 0.005], [0.4, -0.002], [0.46, -0.002], [0.5, 0.003]];
  for (let i = 0; i < prof.length - 1; i++) {
    const [y0, z0] = prof[i], [y1, z1] = prof[i + 1], ny = -(z1 - z0), nz = (y1 - y0) * H, l = Math.hypot(ny, nz);
    const light=[0.58,0.87,1,0.79,0.42,0.29,0.82][i];
    b.set({tint:[light,light,light],aoMin:1});
    b.quad([-0.5, y0 * H, z0], [0.5, y0 * H, z0], [0.5, y1 * H, z1], [-0.5, y1 * H, z1], [0, ny / l, nz / l]);
  }
  return b.geometry();
}

// ------------------------------------------------------------------ time of day
const C = (h) => new THREE.Color(h);
const PAL = {
  day: { zen: C(0x4f86c4), hor: C(0xcfe1ee), sun: C(0xfff2df), hemiS: C(0xd7e7f6), hemiG: C(0x6b6a55) },
  gold: { zen: C(0x5a78b0), hor: C(0xf6c99a), sun: C(0xffc285), hemiS: C(0xf1d6be), hemiG: C(0x6e5a44) },
  dusk: { zen: C(0x1e2c55), hor: C(0xe39a7c), sun: C(0xff9a6a), hemiS: C(0x8c8fb4), hemiG: C(0x3a3440) },
  night: { zen: C(0x0f1a31), hor: C(0x2a3b5c), sun: C(0xa8bde6), hemiS: C(0x5a6d97), hemiG: C(0x23272f) },
  grey: { zen: C(0x8a96a2), hor: C(0xc8ced2), sun: C(0xe8ecef), hemiS: C(0xc9d0d6), hemiG: C(0x5f625a) },
};

class Look {
  constructor(P) {
    this.P = P; const R = P.r;
    this.u = { zen: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, gnd: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) },
      sunCol: { value: new THREE.Color() }, sunK: { value: 0 }, cloud: { value: 0.35 }, night: { value: 0 }, t: { value: 0 } };
    const frag = `uniform vec3 zen, hor, gnd, sunDir, sunCol; uniform float sunK, cloud, night, t; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fb(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += n(p) * a; p *= 2.03; a *= 0.5; } return v; }
      void main(){ vec3 d = normalize(vD); float y = d.y;
        vec3 c = y > 0.0 ? mix(hor, zen, pow(smoothstep(0.0, 0.85, y), 0.55)) : mix(hor * 0.92, gnd, smoothstep(0.0, 0.18, -y));
        float s = max(0.0, dot(d, normalize(sunDir)));
        c += sunCol * sunK * (pow(s, 5.0) * 0.28 + pow(s, 64.0) * 0.5 + smoothstep(0.9993, 0.9997, s) * 4.0);
        if (y > 0.0) { vec2 q = d.xz / (y + 0.18) * 1.6 + vec2(t * 0.004, 0.0); float cl = smoothstep(0.52 - cloud * 0.28, 0.85, fb(q));
          vec3 cc = mix(hor * 1.06 + sunCol * sunK * 0.18, vec3(0.92, 0.94, 0.97), 0.35) * (1.0 - night * 0.82);
          c = mix(c, cc, cl * smoothstep(0.0, 0.25, y) * (0.55 + cloud * 0.4)); }
        if (night > 0.5 && y > 0.05) { vec2 g = floor(d.xz / (y + 0.4) * 180.0); c += vec3(smoothstep(0.996, 1.0, h(g))) * (night - 0.5) * 1.4; }
        gl_FragColor = vec4(c, 1.0);`;
    const vert = `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`;
    // Eye-level sky dome (drawn only in first person / photo views; the overhead camera never sees the horizon).
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: vert, fragmentShader: frag + '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    this.dome.frustumCulled = false; this.dome.renderOrder = 103; this.dome.visible = false; R.scene.add(this.dome);
    // The same sky, without tone mapping, rendered into a prefiltered environment map for image-based lighting.
    this.envScene = new THREE.Scene();
    this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.BackSide, depthWrite: false,
      vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: frag + '}' })));
    this.pmrem = new THREE.PMREMGenerator(R.r); this.envRT = null; this.envKey = ''; this.envAt = -1e9;
    this.tmp = new THREE.Color(); this.fogC = new THREE.Color(); this.sunDir = new THREE.Vector3();
  }
  grade(dt) {
    const R = this.P.r, hour = R.todOverride ?? (R.sim.s.t % 1440) / 60;
    // The first and last light of the day expose for the ground, with a warm key
    // even when the regional sky is still blue. Keep the weather attenuation.
    const rim = Math.max(0, 1 - Math.min(Math.abs(hour-7),Math.abs(hour-18))/2.5);
    const night = (R.nightK || 0)*(1-0.88*rim), golden = Math.min(1, (R.goldenK || 0)+rim), over = R.overcastK || 0, rain = R.rainK || 0, U = this.u;
    const day = 1 - night, tw = Math.min(1, 4 * night * day); // twilight peak at dawn/dusk
    const mix5 = (k, out) => {
      out.copy(PAL.day[k]).lerp(PAL.gold[k], golden * 0.85).lerp(PAL.dusk[k], tw * 0.75 * (1 - golden * 0.4)).lerp(PAL.night[k], sm(0.45, 1, night)).lerp(PAL.grey[k], over * 0.8 * (1 - night * 0.6));
      return out;
    };
    mix5('zen', U.zen.value); mix5('hor', U.hor.value); mix5('sun', U.sunCol.value);
    U.gnd.value.copy(R.outer.material.color).lerp(this.tmp.setRGB(0.42, 0.41, 0.38), 0.6).multiplyScalar(0.5 * (1 - night * 0.7));
    U.night.value = night; U.cloud.value = 0.3 + over * 0.7; U.t.value += dt;
    this.sunDir.subVectors(R.sun.position, R.sun.target.position).normalize();
    if (night > 0.6) this.sunDir.set(-0.35, 0.8, 0.45).normalize(); // moonlight keeps a readable key light after dark
    U.sunDir.value.copy(this.sunDir); U.sunK.value = Math.max(0, 1 - night * 1.5) * (1 - over * 0.85);
    // Key light: sun by day (warm at the golden hours), a cool moon after dark. Shadows stay on for depth.
    R.sun.color.copy(U.sunCol.value);
    R.sun.intensity = (0.5 + day * 2.95 + golden * 2.19) * (1 - over * 0.55) * (1 - rain * 0.1);
    if (night > 0.6) R.sun.position.copy(R.sun.target.position).addScaledVector(this.sunDir, 60);
    else { // Maintain a consistent key direction through the walk-in transition.
      const raw = this.tmpV ||= new THREE.Vector3(); raw.subVectors(R.sun.position, R.sun.target.position);
      const day01 = Math.max(-1, Math.min(1, raw.x / 40)), a = R.azBase ?? Math.PI / 4;
      const lx = Math.cos(a), lz = -Math.sin(a), bx = Math.sin(a), bz = Math.cos(a); // viewer's left, toward the viewer
      const sw = this.P.starterFront ? 0.54 + day01 * 0.24 : 0.83 + day01 * 0.22;
      const hx = lx * Math.cos(sw) + bx * Math.sin(sw) * 0.6, hz = lz * Math.cos(sw) + bz * Math.sin(sw) * 0.6;
      const el = 0.56 + (1 - Math.abs(day01)) * 0.2 - golden * 0.32; // about 29° to 39° above the horizon
      const hl = Math.hypot(hx, hz) || 1; this.sunDir.set(hx / hl * Math.cos(el), Math.sin(el), hz / hl * Math.cos(el)).normalize();
      R.sun.position.copy(R.sun.target.position).addScaledVector(this.sunDir, 60); U.sunDir.value.copy(this.sunDir);
    }
    if (!this.P.indoor) {
      // Low amber light rakes the east-facing door reveals. Keep the fill cool.
      R.sun.color.lerp(this.tmp.setRGB(1,0.73,0.49),golden*0.72*(1-over));
    }
    // One shared exposure envelope for practicals instead of per-bay lights.
    if (this.P.m?.lamp) this.P.m.lamp.emissiveIntensity=0.46+night*1.35+over*0.21;
    if (this.P.windowMat) this.P.windowMat.emissiveIntensity=0.32+0.64*night+0.14*golden;
    if (this.P.spill) this.P.spill.opacity=0.036+night*0.33+golden*0.096;
    // Sky fill: environment light does most of the ambient work, so the hemisphere is a modest tint.
    R.hemi.color.copy(mix5('hemiS', this.tmp)); R.hemi.groundColor.copy(mix5('hemiG', this.fogC));
    // VA-01R2: blue hour and night stay legible (benchmark: no aggressively dark exposure); indoors the sky fill is cut.
    // Lift the shaded side of the miniature; preserve the directional key.
    R.hemi.intensity = 0.91 + night * 0.72 - golden*0.18;
    if(this.P.m){
      this.P.m.slat.roughness=.42-rain*.12;
      this.P.m.roofTop.roughness=.89-rain*.20;
      this.P.m.slab.roughness=.96-rain*.24;
    } R.ambient.intensity = 0.12 + night * 0.38;
    R.scene.environmentIntensity = (0.85 - night * 0.32 - over * 0.12) * (this.P.indoor ? 0.35 : this.P.starterFront ? 0.79 : 1);
    R.r.toneMappingExposure = 1.08 + night * 0.55 + over * 0.1;
    // Overhead background and distance haze: the land fades into the sky horizon tone.
    const bg = (R._premBg ||= new THREE.Color()); bg.copy(U.hor.value).lerp(R.outer.material.color, 0.12).multiplyScalar(1 - night * 0.3);
    R.scene.background = bg; R.scene.fog.color.copy(bg);
    if (!R.fpCam && R.camera.isPerspectiveCamera) { // premium lens: haze starts past the property, scaled to the lens distance
      const d = R.camera.position.distanceTo(R.center); R.scene.fog.near = d * 1.35; R.scene.fog.far = d * 3.2;
    }
    this.dome.visible = !!R.fpCam; if (R.fpCam) this.dome.position.copy(R.fpCam.position);
    if (R.skyDome) R.skyDome.mesh.visible = false;
    // Environment map: regenerated only when the sky has changed perceptibly (or at most every 2 s).
    const mobile = R.quality === 0 || (R.mobile && R.quality === 1);
    const key = mobile ? 'diffuse-' + Math.round(night*2) + '-' + Math.round(over) : [Math.round(night * 12), Math.round(golden * 6), Math.round(tw * 6), Math.round(over * 5)].join(':');
    const now = performance.now();
    if (key !== this.envKey && now - this.envAt > ((this.P.r.quality ?? 2) === 0 ? 8000 : 2000)) { // Low quality: sky relight at most every 8 s
      this.envKey = key; this.envAt = now;
      // A soft horizon probe for low quality. Avoid the fixed 256px
      // cube capture and specular convolution on every small sky change.
      let rt;
      if (mobile) {
        const data = new Uint8Array(128*64*4), col = new THREE.Color();
        for (let row=0;row<64;row++) {
          const h = row/63*2-1;
          col.copy(U.hor.value).lerp(h<0 ? R.hemi.groundColor : U.zen.value, Math.sqrt(Math.abs(h)));
          for (let i=row*512;i<(row+1)*512;i+=4) {
            data[i]=Math.min(255,255*col.r); data[i+1]=Math.min(255,255*col.g);
            data[i+2]=Math.min(255,255*col.b); data[i+3]=255;
          }
        }
        const probe = new THREE.DataTexture(data,128,64);
        probe.needsUpdate = true;
        rt = this.pmrem.fromEquirectangular(probe);
        probe.dispose();
      } else rt = this.pmrem.fromScene(this.envScene, 0, 0.1, 100);
      if (this.envRT) this.envRT.dispose(); this.envRT = rt; R.scene.environment = rt.texture;
    }
  }
  dispose() { this.P.r.scene.remove(this.dome); if (this.envRT) this.envRT.dispose(); this.pmrem.dispose(); this.P.r.scene.environment = null; }
}

// ------------------------------------------------------------------ the presentation
export class PremiumPresentation {
  constructor(renderer) {
    const R = this.r = renderer; this.S = makeSurfaces();
    this.group = new THREE.Group(); this.group.name = 'premium'; R.scene.add(this.group);
    this.floors = new Map(); this.doors = []; this.ohKey = null;
    this.makeMaterials(); this.look = new Look(this);
    // VA-01R2 premium lens: the overhead view renders through a narrow perspective camera (foreshortened like a
    // photographed diorama) framed to the same ground footprint as the classic orthographic view, so pan, zoom,
    // picking (ray casts) and label projection keep working unchanged.
    this.ortho = R.camera; this.persp = new THREE.PerspectiveCamera(LENS_FOV, R.aspect || 1, 1, 2000);
    this.persp.layers.mask = this.ortho.layers.mask; this.persp.position.copy(this.ortho.position); this.persp.quaternion.copy(this.ortho.quaternion);
    R.camera = this.persp; this.lens();
    this.vehicles = new PremiumVehicles(HIDDEN_LAYER); // VA-01R2 hybrid assets: CC0 street cars (loaded asynchronously)
    this.prev = { toneMapping: R.r.toneMapping, exposure: R.r.toneMappingExposure };
    R.r.toneMapping = THREE.NeutralToneMapping; // keeps the art-direction palette's hues (ACES shifts oranges to yellow)
    // Ground: painted plan keeps every gameplay marking; aggregate relief, contact occlusion and roughness come on top.
    const gm = R.ground.material; this.groundPrev = { normalMap: gm.normalMap, roughnessMap: gm.roughnessMap, aoMap: gm.aoMap };
    gm.normalMap = this.S.asphalt.normal.clone(); gm.normalMap.repeat.set(R.sim.s.W / 2.5, R.sim.s.H / 2.5); gm.normalScale = new THREE.Vector2(0.55, 0.55);
    gm.roughnessMap = this.S.asphalt.rough.clone(); gm.roughnessMap.repeat.copy(gm.normalMap.repeat); gm.needsUpdate = true;
    const om = R.outer.material, gmap = this.S.grass.map.clone(), gnor = this.S.grass.normal.clone(); gmap.repeat.setScalar(400 / 3); gnor.repeat.setScalar(400 / 3); om.map = gmap; om.normalMap = gnor; om.normalScale = new THREE.Vector2(0.8, 0.8);
    // a deeper, less lime field green than the plan color (seasonal tint still drives om.color)
    om.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= vec3(0.6, 0.74, 0.46);'); };
    om.customProgramCacheKey = () => 'premium-outer'; om.needsUpdate = true;
    // Opaque foreground first. The sky writes far depth coordinates and
    // passes only through uncovered samples. Blends remain in the transparent pass.
    this.planOrder=[R.ground.renderOrder,R.outer.renderOrder];
    R.ground.renderOrder=101;R.outer.renderOrder=102;
    this.restyleShared(); this.patchGround();
    { // VA-01R2: benchmark teal standing-seam roofs for the default palette (scenario palettes keep their own roofs)
      const M = R.mat, teal = new THREE.Color(0x3a7480), lb = (R._leafBase ||= { leaf: M.leaf.color.clone(), leaf2: M.leaf2.color.clone(), roof: M.roof.color.clone(), shellRoof: M.shellRoof.color.clone() });
      for (const k of ['roof', 'shellRoof']) if (M[k].color.getHexString() === new THREE.Color(k === 'roof' ? '#2f8a8f' : '#3d6f9a').getHexString()) { lb[k].copy(teal); M[k].color.copy(teal); }
    }
    try { document.body.classList.add('premium-ui'); } catch (e) { /* no document in CPU harness */ }
    this.installed = true; this.rebuild();
  }
  makeMaterials() {
    const S = this.S, std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
    this.m = {
      block: std({ color: 0xffffff, map: S.block.map, normalMap: S.block.normal, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.9, vertexColors: true }),
      stucco: std({ color: 0xffffff, map: S.concrete.map, normalMap: S.concrete.normal, normalScale: new THREE.Vector2(0.4, 0.4), roughness: 0.92, vertexColors: true }),
      liner: std({ color: 0xffffff, map: S.liner.map, normalMap: S.liner.normal, normalScale: new THREE.Vector2(0.42, 0.42), roughness: 0.61, metalness: 0.12, vertexColors: true }),
      slab: std({ color: 0xffffff, map: S.concrete.map, normalMap: S.concrete.normal, roughnessMap: S.concrete.rough, roughness: 1, vertexColors: true }),
      coping: std({ color: 0xffffff, roughness: 0.38, metalness: 0.45, vertexColors: true }),
      steel: std({ color: 0x4b545b, roughness: 0.45, metalness: 0.5, vertexColors: true }),
      galv: std({ color: 0xb9c1c6, roughness: 0.34, metalness: 0.7, vertexColors: true }),
      paint: new THREE.MeshLambertMaterial({vertexColors:true}),
      kraft: std({ color: 0xffffff, roughness: 0.92, vertexColors: true }),
      fabric: new THREE.MeshLambertMaterial({vertexColors:true}),
      wood: std({ color: 0xffffff, map: S.plank.map, normalMap: S.plank.normal, roughness: 0.62, vertexColors: true }),
      gloss: std({ color: 0xffffff, roughness: 0.22, metalness: 0.15, vertexColors: true }),
      screen: std({ color: 0x0d1418, roughness: 0.12, metalness: 0.4, emissive: 0x2f7fb8, emissiveIntensity: 0.55, vertexColors: true }),
      rubber: std({ color: 0x1b1d20, roughness: 0.95, vertexColors: true }),
      slat: std({ vertexColors:true, color: 0xffead9, roughness: 0.39, metalness: 0.19 }),
      roofTop: std({ color: 0xffffff, map: S.roof.map, normalMap: S.roof.normal, normalScale: new THREE.Vector2(1.1, 1.1), roughnessMap: S.roof.rough, roughness: 1, metalness: 0.45, vertexColors: true }),
      lamp: std({ color: 0xfff6e0, emissive: 0xffe2a8, emissiveIntensity: 0.9, roughness: 0.3, vertexColors: true }),
      chain: new THREE.MeshStandardMaterial({ map: S.mesh.map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.3, color: 0x20272a }),
      fenceBlack: std({ color: 0x20272a, roughness: 0.55, metalness: 0.35, vertexColors: true }), // VA-01R2: original black powder-coated fence
    };
    this.m.slat.map = null;
    this.slatGeo = slatGeometry();
  }
  // Materials the classic scene keeps drawing (climate building shells, roofs, office trim, glass, gates, fence
  // hardware) get the premium surfaces in place: same geometry and state colors, real relief and light response.
  restyleShared() {
    const R = this.r, M = R.mat, S = this.S, keep = (this.prevMats ||= new Map());
    const upd = (m, o) => { if (!m) return; if (!keep.has(m)) keep.set(m, { map: m.map, normalMap: m.normalMap, roughness: m.roughness, metalness: m.metalness, normalScale: m.normalScale.clone(), roughnessMap: m.roughnessMap }); Object.assign(m, o); m.needsUpdate = true; };
    const wall = S.panel.map.clone(), wallN = S.panel.normal.clone(); wall.repeat.set(1, 1 / 0.95); wallN.repeat.copy(wall.repeat);
    upd(M.shellWall, { map: wall, normalMap: wallN, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.6, metalness: 0.15 });
    const roofM = S.roof.map.clone(), roofN = S.roof.normal.clone(); roofM.repeat.set(1.2, 0.6); roofN.repeat.copy(roofM.repeat);
    for (const k of ['roof', 'shellRoof', 'rescueRoofTurn']) upd(M[k], { map: roofM, normalMap: roofN, normalScale: new THREE.Vector2(1.2, 1.2), roughness: 0.42, metalness: 0.45 });
    upd(M.officeTrim, { roughness: 0.4, metalness: 0.35 }); upd(M.roofTrim, { roughness: 0.4, metalness: 0.4 });
    upd(M.darkMetal, { roughness: 0.45, metalness: 0.6 }); upd(M.fence, { roughness: 0.35, metalness: 0.75 });
    upd(M.glass, { roughness: 0.04, metalness: 0.25 }); upd(M.office, { map: S.concrete.map, normalMap: S.concrete.normal, normalScale: new THREE.Vector2(0.4, 0.4) });
    upd(M.foundation, { map: S.concrete.map, normalMap: S.concrete.normal });
  }

  // ---------------------------------------------------------------- rebuild from the classic scene's layout
  // The authored Business Starter frontage only. Test live geometry again on rebuild.
  get starterFront() {
    const s=this.r.sim.s, u=s.objects?.[s.unitRoles?.mapleTurnover];
    return s.mode==='sandbox' && !s.scenario?.id && s.sb?.kind==='business' &&
      s.sb.start==='starter' && u?.num===1007 && u.x===8 && u.y===16 &&
      u.w===2 && u.h===1 && u.dir?.[0]===1;
  }
  rebuild() {
    const R = this.r; if (!R.openHouse) return;
    for (const f of this.floors.values()) { this.group.remove(f.mesh); for (const m of f.meshes) { m.geometry.dispose(); } }
    this.dials=[];
    this.floors.clear(); this.doors = []; this.ohKey = R.openHouse.key; this.qApplied = undefined;
    if (this.slats) { this.group.remove(this.slats); this.slats.dispose(); this.slats = null; }
    if (this.bars) { this.group.remove(this.bars); this.bars.dispose(); this.bars.geometry.dispose(); this.bars.material.dispose(); this.bars = null; }
    // Dispose per-site GPU instance buffers separately from reusable meshes.
    this.statusLamps?.material.dispose();
    this.statusLamps=null;
    this.lampAt=[];
    for (const g of this.extra || []) {
      this.group.remove(g);
      g.traverse(c=>{
        if(c.isInstancedMesh)c.dispose();
        if(c.geometry && ![this.bollardGeo,this.treeGeo,this.shrubGeo].includes(c.geometry))c.geometry.dispose();
      });
    }
    this.extra = [];
    if (this.extRows) { this.group.remove(this.extRows); this.extRows.traverse((c) => c.geometry && c.geometry.dispose()); this.extRows = null; }
    // Hide the classic pieces the premium models replace (they keep updating on the hidden layer).
    for (const ch of R.staticG.children) {
      const u = ch.userData;
      if (u.decoration === 'openHouse' || u.decoration === 'foundation' || u.decoration === 'pier' || u.decoration === 'frame') hideMesh(ch);
      else if (ch.material === R.mat.mesh || (ch.material === R.mat.fence && ch.geometry === R.geo.box)) hideMesh(ch);
      else if (ch.material === R.mat.doorDark && u.f != null && !u.obj) hideMesh(ch);
    }
    if (R.miniG) hideMesh(R.miniG);
    this.nightGlows = []; this.buildRooms(); this.landings(); this.buildCorridorCraft(); this.buildDoorFrames(); this.finishFloors(); this.buildDoorSlats(); this.buildFpRoofs(); this.buildExtRows(); this.buildOfficeEntryCraft(); this.buildStatusLamps(); this.buildFence(); this.buildCurbs(); this.buildRooftops(); this.buildSpill(); this.restyleEnvironment(); this.verge(); this.buildDioramaSurround(); this.buildPlanting(); this.buildContents(true); this.buildGroundAO();
  }
  // Open metal landing frame around the shaft. Cab motion and fault
  // indication stay with the original elevator, including during a ride.
  landings() {
    for(const o of this.r.sim.objs('elevator')){
      if(o.cstate==='construction')continue;
      const levels=o.servedFloors?.length||2;
      for(let f=0;f<levels;f++){
        const B=this.floorBuilders(f), base=f*FLOOR_H;
        const trim=B('paint').set({base,tint:[[.08,.29,.27],[.18,.32,.54],[.52,.23,.12]][f%3]});
        const rail=B('galv').set({base,tint:[.78,.78,.74]});
        for(const a of [-1,1]){
          const x=o.x+.5+.437*a,z=o.y+.5+.437*a;
          for(const b of [-1,1]){
            const corner=o.y+.5+.437*b;
            rail.box(x,base+FLOOR_H/2,corner,.057,FLOOR_H,.057,0);
            trim.box(x,base+.145,corner,.09,.29,.09,0);
          }
          trim.box(x,base+FLOOR_H-.106,o.y+.5,.094,.16,.94,0);
          trim.box(o.x+.5,base+FLOOR_H-.106,z,.94,.16,.094,0);
          // One, two, three … inset stripes correspond to the actual level.
          for(let i=0;i<=f;i++){
            rail.box(o.x+.5+(i-f/2)*.078,base+FLOOR_H-.106,z,.042,.093,.101,0);
            rail.box(x,base+FLOOR_H-.106,o.y+.5+(i-f/2)*.078,.101,.093,.042,0);
          }
        }
        // Elevator lobby floor mat & brass call-button panel with glowing status LED
        const matB = B('fabric').set({ base, tint: [0.16, 0.19, 0.22], aoMin: 0.85 });
        const s = this.r.sim.s, hallF = s.hall?.[f];
        for (const [dx, dz] of [[0,1],[0,-1],[1,0],[-1,0]]) {
          const hx = o.x + dx, hy = o.y + dz;
          if (hx >= 0 && hy >= 0 && hx < s.W && hy < s.H && hallF?.[hy * s.W + hx]) {
            matB.box(hx + 0.5, base + 0.014, hy + 0.5, dx ? 0.58 : 0.78, 0.018, dz ? 0.58 : 0.78, 0.004);
            B('paint').set({ base, tint: [0.78, 0.62, 0.28] }).box(o.x + 0.5 + dx * 0.48 + dz * 0.34, base + 0.72, o.y + 0.5 + dz * 0.48 + dx * 0.34, dx ? 0.035 : 0.09, 0.20, dz ? 0.035 : 0.09, 0.005);
            B('lamp').set({ base, tint: [0.35, 0.95, 0.55], aoMin: 1 }).box(o.x + 0.5 + dx * 0.50 + dz * 0.34, base + 0.76, o.y + 0.5 + dz * 0.50 + dx * 0.34, 0.035, 0.035, 0.035, 0);
            break;
          }
        }
      }
    }
  }
  // Indoor corridor architectural craft: wall-mounted crimson fire extinguisher cabinets & illuminated green EXIT signs.
  buildCorridorCraft() {
    const R = this.r, s = R.sim.s;
    for (const sh of R.sim.objs('shell')) {
      if (sh.cstate === 'construction') continue;
      for (let f = 0; f < (sh.floors || 1); f++) {
        const hallF = s.hall?.[f]; if (!hallF) continue;
        const B = this.floorBuilders(f), base = f * FLOOR_H;
        const isHall = (x, y) => x >= sh.x && y >= sh.y && x < sh.x + sh.w && y < sh.y + sh.h && !!hallF[y * s.W + x];
        let placed = 0;
        for (let y = sh.y; y < sh.y + sh.h && placed < 8; y++) {
          for (let x = sh.x; x < sh.x + sh.w && placed < 8; x++) {
            if (!isHall(x, y)) continue;
            const nL = isHall(x - 1, y), nR = isHall(x + 1, y), nU = isHall(x, y - 1), nD = isHall(x, y + 1);
            const deg = (nL?1:0) + (nR?1:0) + (nU?1:0) + (nD?1:0);
            if (deg === 1) {
              // Corridor end: mount illuminated green EXIT sign + crimson fire extinguisher cabinet on end wall
              const dx = nL ? 1 : nR ? -1 : 0, dz = nU ? 1 : nD ? -1 : 0;
              const wx = x + 0.5 + dx * 0.44, wz = y + 0.5 + dz * 0.44;
              B('paint').set({ base, tint: [0.12, 0.15, 0.17] }).box(wx, base + 0.96, wz, dx ? 0.05 : 0.34, 0.13, dz ? 0.05 : 0.34, 0.004);
              B('lamp').set({ base, tint: [0.22, 0.96, 0.46], aoMin: 1 }).box(wx - dx * 0.02, base + 0.96, wz - dz * 0.02, dx ? 0.02 : 0.28, 0.085, dz ? 0.02 : 0.28, 0);
              // Fire extinguisher cabinet beside end wall
              const fx = x + 0.5 + dx * 0.43 + dz * 0.24, fz = y + 0.5 + dz * 0.43 + dx * 0.24;
              B('paint').set({ base, tint: [0.85, 0.86, 0.87] }).box(fx, base + 0.54, fz, dx ? 0.07 : 0.17, 0.34, dz ? 0.07 : 0.17, 0.005);
              B('paint').set({ base, tint: [0.82, 0.13, 0.11] }).cyl(fx - dx * 0.015, fz - dz * 0.015, base + 0.40, base + 0.64, 0.042, 0.042, 7);
              placed++;
            }
          }
        }
      }
    }
  }
  floorBuilders(f) {
    if (!this.floors.has(f)) this.floors.set(f, { f, b: {}, meshes: [], mesh: new THREE.Group() });
    const F = this.floors.get(f); return (k) => (F.b[k] ||= new Builder(true));
  }
  finishFloors() {
    for (const F of this.floors.values()) {
      for (const [k, b] of Object.entries(F.b)) {
        if (b.empty()) continue; const mesh = new THREE.Mesh(b.geometry(), this.m[k]);
        mesh.castShadow = !['slab', 'liner'].includes(k); mesh.receiveShadow = true; mesh.userData.premiumKind = k;
        F.meshes.push(mesh); F.mesh.add(mesh);
      }
      F.b = {}; F.mesh.userData.f = F.f; this.group.add(F.mesh);
    }
  }
  // The classic renderer masks work markers in the open bay by zeroing
  // instance matrices. Its batch key does not change when the door lifts.
  starterWorkHidden() {
    const R=this.r;
    return !!(R.fpCam && this.starterFront && R.fpOpen?.has(R.sim.s.unitRoles.mapleTurnover));
  }
  buildRooms() {
    this.workHidden=this.starterWorkHidden();
    const R = this.r, oh = R.openHouse, mtx = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), col = new THREE.Color();
    for (const b of oh.batches.values()) {
      const B = this.floorBuilders(b.f), base = b.f * FLOOR_H;
      for (let i = 0; i < b.parts.length; i++) {
        b.mesh.getMatrixAt(i, mtx); mtx.decompose(pos, q, sc); if (sc.x === 0 || sc.y === 0) continue;
        const p = b.parts[i], o = p.o, x = pos.x, y = pos.y, z = pos.z, w = sc.x, h = sc.y, d = sc.z;
        if (b.mesh.instanceColor && p.wall) b.mesh.getColorAt(i, col); else col.copy(R.mat[b.kind]?.color || col.set(0xffffff));
        const tint = [col.r, col.g, col.b], office = o.type === 'office';
        switch (b.kind) {
          case 'ohWall': {
            const nx = p.nx, nz = p.nz, sill = h < 0.3;
            B(office ? 'stucco' : 'block').set({ tint, base, aoH: 0.45, aoMin: 0.58 }).box(x, y, z, w, h, d, 0.012);
            // A darker split-face base course on the outside face, where rain splash and wheels mark the wall.
            const t = nx ? w : d, ox = x + nx * (t / 2 + 0.004), oz = z + nz * (t / 2 + 0.004);
            B('block').set({ tint: tint.map((c) => c * 0.82), base, aoH: 0.12, aoMin: 0.7 }).box(ox, base + 0.065, oz, nx ? 0.012 : w, 0.13, nz ? 0.012 : d, 0.004);
            const skinned=!!this.refined && o.access!=='interior';
            if(!sill && h>.69 && (nx||nz)){
              const span=nx?d:w;
              const rail=(at,dy,l,b,out,depth,tint,mat='paint')=>{
                B(mat).set({tint,base}).box(ox+nx*out+nz*at,base+dy,oz+nz*out+nx*at,nx?depth:l,b,nz?depth:l,0);
              };
              const trim=this.palette(o.f||0);
              if(!skinned){rail(0,.23,span,.28,.007,.016,trim);
              rail(0,.39,span,.041,.018,.03,[.86,.47,.14]);
              rail(0,h-.112,span,.087,.025,.055,trim);}
              if(office && span>.4){
                // Inset panelling and framed abstract landscape inside the lobby.
                const inside=-t-.012;
                rail(0,.197,span,.37,inside,.018,trim);
                rail(0,.388,span,.042,inside-.012,.032,[.71,.36,.16],'wood');
                if(span>1 && h>1){
                  rail(0,.744,.876,.53,inside,.025,[.33,.146,.058],'wood');
                  rail(0,.744,.812,.466,inside-.018,.016,[.99,.81,.55]);
                  rail(0,.744,.753,.409,inside-.031,.015,[.29,.64,.71]);
                  rail(0,.653,.753,.216,inside-.043,.014,trim);
                  rail(.195,.832,.133,.136,inside-.047,.014,[1,.467,.09]);
                  for(let j=0;j<6;j++)rail(.052*j-.32,.664,.043,.164+.078*Math.sin(j),inside-.055,.012,[.105,.29,.22]);
                }
              }
              // Timber rainscreen pilasters, blue-grey transoms and raised sills.
              if(!skinned && span>.76 && h>.94 && !office && (o.dir?.[0]!==nx||o.dir?.[1]!==nz)){
                const count=Math.ceil(span/1.45);
                for(let j=0;j<count;j++){
                  const width=span/count, u=(j+.5)*width-span/2;
                  rail(u,h-.282,width-.085,.242,.012,.029,[.042,.086,.092]);
                  rail(u,h-.271,width-.15,.171,.032,.019,[.26,.51,.63],'gloss');
                  rail(u,h-.218,width-.15,.052,.044,.008,[.68,.84,.91]);
                  rail(u-width/2+.036,h/2,.063,h,.042,.061,[.95,.65,.42],'wood');
                  rail(u,h-.41,width,.038,.031,.088,[.81,.74,.52]);
                }
              }
            }
            if (!sill && !office) { // corrugated steel liner on the inside face
              const ix = x - nx * (t / 2 + 0.003), iz = z - nz * (t / 2 + 0.003), top = base + h - 0.02, bot = base + 0.1;
              B('liner').set({ tint: [0.94, 0.95, 0.95], base: base + 0.1, aoH: 0.3, aoMin: 0.7 }).box(ix, (top + bot) / 2, iz, nx ? 0.006 : w - 0.02, top - bot, nz ? 0.006 : d - 0.02, 0.002);
            }
            break;
          }
          case 'ohTrim': // folded metal coping with a drip edge on both faces
            B('coping').set({ tint: [0.16, 0.42, 0.46], base: y - 0.1, aoH: 0.08, aoMin: 0.8 }).box(x, y + 0.005, z, w + 0.02, h + 0.01, d + 0.02, 0.012);
            break;
          case 'ohFloor':
            if(office && w>1.6 && d>1.6){
              const rug=(dx,dz,l,b,Y,tint)=>B('fabric').set({tint,base}).box(x+dx,y+h/2+Y,z+dz,l,.004,b,0);
              rug(0,0,w*.72,d*.67,.004,this.palette());
              rug(0,0,w*.68,d*.63,.009,[.87,.57,.24]);
              rug(0,0,w*.66,d*.61,.014,[.49,.13,.057]);
              for(let j=-2;j<=2;j++)rug(j*w*.115,0,.027,d*.55,.019,[.91,.65,.36]);
            }
            B('slab').set({ tint: [0.95, 0.94, 0.9], base, aoH: 0.06, aoMin: 0.85 }).box(x, y, z, w, h, d, 0.01);
            break;
          case 'ohCrate': { // corrugated carton with taped seam and a printed handling mark
            const k = 0.85 + hash(Math.round(x * 97 + z * 13)) * 0.18;
            B('kraft').set({ tint: [0.74 * k, 0.55 * k, 0.36 * k], base: y - h / 2, aoH: h * 0.6, aoMin: 0.55 }).box(x, y, z, w, h, d, Math.min(0.02, h * 0.08));
            const along = w > d; B('gloss').set({ tint: [0.86, 0.75, 0.55], base: y }).box(x, y + h / 2 + 0.002, z, along ? w * 1.002 : w * 0.18, 0.006, along ? d * 0.18 : d * 1.002, 0.001);
            B('paint').set({ tint: [0.25, 0.2, 0.15], base: y - h }).box(x + (along ? 0 : w / 2 + 0.001), y + h * 0.12, z + (along ? d / 2 + 0.001 : 0), along ? w * 0.22 : 0.003, h * 0.16, along ? 0.003 : d * 0.22, 0.001);
            break;
          }
          case 'ohTape':
            B('gloss').set({ tint: [0.84, 0.72, 0.5], base: y - h / 2 }).box(x, y, z, w, h, d, Math.min(0.01, h * 0.2));
            break;
          case 'ohSofa': { // upholstered sofa: plinth, two seat cushions, back and rolled arms
            const along = w >= d, L = along ? w : d, D = along ? d : w, by = y - h / 2, c = [0.2, 0.34, 0.62];
            const sx = (a, bb) => along ? [x + a, z + bb] : [x + bb, z + a];
            B('fabric').set({ tint: c.map((v) => v * 0.8), base: by, aoH: 0.1, aoMin: 0.5 }).box(x, by + h * 0.28, z, along ? L : D, h * 0.56, along ? D : L, 0.03);
            for (const s of [-1, 1]) { const [px, pz] = sx(s * L * 0.22, D * 0.06); B('fabric').set({ tint: c, base: by }).box(px, by + h * 0.68, pz, along ? L * 0.4 : D * 0.82, h * 0.26, along ? D * 0.82 : L * 0.4, 0.035); }
            { const [px, pz] = sx(0, -D * 0.38); B('fabric').set({ tint: c.map((v) => v * 0.92), base: by }).box(px, by + h * 0.95, pz, along ? L * 0.92 : D * 0.26, h * 0.85, along ? D * 0.26 : L * 0.92, 0.04); }
            for (const s of [-1, 1]) { const [px, pz] = sx(s * L * 0.46, 0); B('fabric').set({ tint: c.map((v) => v * 0.88), base: by }).box(px, by + h * 0.6, pz, along ? L * 0.09 : D, h * 0.75, along ? D : L * 0.09, 0.03); }
            break;
          }
          case 'ohTool': { // red steel toolbox with a lid seam, carry handle and latches
            if (this.workHidden && p.work && o.id===R.sim.s.unitRoles.mapleTurnover) break;
            B('paint').set({ tint: [0.5, 0.09, 0.07], base: y - h / 2, aoH: 0.08, aoMin: 0.6 }).box(x, y, z, w, h, d, 0.012);
            B('steel').set({ tint: [1, 1, 1], base: y }).box(x, y + h * 0.18, z, w * 1.01, h * 0.06, d * 1.01, 0.002);
            B('galv').set({ base: y }).bar(x - (w >= d ? w * 0.28 : 0), z - (w >= d ? 0 : d * 0.28), x + (w >= d ? w * 0.28 : 0), z + (w >= d ? 0 : d * 0.28), y + h / 2 + 0.035, 0.008, 6);
            break;
          }
          case 'ohCounter': { // laminate counter: dark plinth, wood-grain body, solid top with overhang
            // Fluted oak counter, brass edging and inset shadow gap.
            const count=Math.floor(Math.max(w,d)/.093);
            for(let i=0;i<count;i++){
              const a=(i+.5-count/2)*.093;
              B('wood').set({tint:[.73,.54,.36]}).box(x+(w>d?a:0),y,z+(w>d?0:a),w>d?.043:w+.017,h*.79,w>d?d+.017:.043,0);
            }
            B('paint').set({tint:[.92,.58,.13]}).box(x,y+h*.37,z,w+.028,.027,d+.028,0);
            const by = y - h / 2; B('steel').set({ base: by }).box(x, by + 0.03, z, w * 0.96, 0.06, d * 0.96, 0.005);
            B('wood').set({ tint: [0.95, 0.9, 0.85], base: by, aoH: 0.2, aoMin: 0.65 }).box(x, by + h * 0.5, z, w * 0.98, h * 0.9, d * 0.98, 0.01);
            B('gloss').set({ tint: [0.9, 0.9, 0.88], base: by }).box(x, by + h - 0.012, z, w + 0.04, 0.024, d + 0.04, 0.006);
            break;
          }
          case 'ohScreen': { // monitor on a stand: glass display, bezel, foot
            const by = y - h / 2; B('steel').set({ base: by }).box(x, by + 0.006, z, Math.min(w, d) * 1.6 + 0.04, 0.012, Math.min(w, d) * 1.6, 0.003);
            B('steel').set({ base: by }).box(x, by + h * 0.25, z, 0.025, h * 0.5, 0.025, 0.004);
            B('screen').set({ base: by }).box(x, by + h * 0.68, z, w, h * 0.62, d, 0.006);
            break;
          }
          case 'stair': B('galv').set({ tint: [0.85, 0.87, 0.88], base: y - h / 2, aoH: 0.2, aoMin: 0.7 }).box(x, y, z, w, h, d, 0.006); break; // rack frames
          case 'darkMetal': B('steel').set({ tint: [1.2, 1.2, 1.2], base: y }).box(x, y, z, w, h, d, 0.004); break; // shelf decks
          case 'officeTrim': B('coping').set({ tint: [0.16, 0.42, 0.46], base: y }).box(x, y, z, w, h, d, 0.008); break;
          default: B('paint').set({ tint, base: y - h / 2 }).box(x, y, z, w, h, d, 0.01);
        }
      }
    }
  }
  // Roll-up doors: one instanced draw for every slat on the property, following the classic door's opening, and one
  // for the bottom bars; door frames, guide channels and drum hoods are static models in the floor batches.
  doorList() {
    const list = []; let total = 0;
    for (const A of this.r.anim.filter((a) => a.k === 'rollup')) {
      const o = A.o, hd = A.H * 0.74, along = o.dir[0] !== 0 ? o.h : o.w, n = Math.max(6, Math.round(hd / 0.085));
      list.push({ A, o, hd, w: along * 0.78, along, n, s: hd / n, start: total, open: -1, f: o.f || 0 }); total += n;
    }
    return { list, total };
  }
  palette(f=0) {
    const s=this.r.sim.s;
    let seed=s.W*7+s.H*3;
    for(const c of String(this.r.siteName||''))seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
    return [[.034,.21,.23],[.066,.15,.34],[.38,.095,.038],[.11,.24,.12]][(seed+f)%4];
  }
  // The gallery follows each real door, including rotated and upper-floor bays.
  // Each element is built once into the existing floor/material batches.
  gallery(bx,o,hd,w,along) {
    const port=this.palette(o.f||0), sand=[.93,.72,.39], bronze=[.44,.16,.05];
    const glass=[.15,.42,.46], iron=[.018,.045,.052];
    const outside=o.access==='drive', y=hd+.245, reach=outside?.36:.165;
    const beam=(u,t,h,l,b,d,c)=>bx(u,t,h,l,b,d,'paint',c,0);
    // Recessed glazing, post and beam frame and overhanging sun hood.
    beam(0,.021,y,along,.19,.062,iron);
    for(let i=-1;i<=1;i++)beam(i*along*.304,.057,y,along*.278,.115,.022,i===0?glass:[.28,.58,.61]);
    beam(0,reach/2,y+.106,along,.055,reach,port);
    beam(0,reach,y+.083,along,.065,.029,sand);
    beam(0,reach-.035,y+.035,along,.039,.018,iron);
    for(const side of [-1,1]){
      const x=side*(along/2-.039);
      beam(x,.068,y*.5,.072,y,.102,port);
      beam(x,.076,.102,.084,.204,.122,bronze);
      beam(x,.085,y-.03,.079,.058,.143,sand);
    }
    // Recessed arcade. Warm timber soffits and slim metal brackets
    // outside, floor-coded ceramic piers and ribbon lights inside.
    if(outside){
      bx(0,.22,y+.064,along-.025,.025,.255,'wood',[.76,.51,.31],0);
      for(const sign of [-1,1]){
        beam(sign*(along/2-.055),.18,y-.028,.043,.063,.29,iron);
        beam(sign*(along/2-.055),.292,y+.018,.043,.055,.05,bronze);
      }
    }else{
      beam(0,.127,y+.051,along*.72,.023,.074,[1,.85,.5]);
      beam(0,.34,.012,along,.01,.058,port);
    }
    // Inlaid floor lanes make the aisle legible from eye level and above.
    beam(0,.139,.009,along,.012,.267,iron);
    beam(0,.257,.018,along-.04,.007,.045,port);
    for(const side of [-1,1])beam(side*(along*.5-.11),.202,.023,.078,.006,.123,sand);
  }
  // Sawtooth northlights sit on the ridge, rather than raising the wall
  // collision envelope. Alternate runs keep uninterrupted service access.
  lightwell(B,o,mx,mz,y,d){
    const span=d[0]?o.h:o.w, across=d[0]?o.w:o.h;
    if(across<1.4 || (o.num%4===0 && span===1))return;
    const width=Math.min(.94,across*.46), h=y+.414;
    const pos=(u,t,v)=>[mx+d[0]*v+d[1]*u,h+t,mz+d[1]*v-d[0]*u];
    const form=(u,t,v,l,b,w,tint)=>B.set({tint}).box(...pos(u,t,v),d[0]?w:l,b,d[0]?l:w,0);
    const r=width/2;
    form(0,.016,0,span,.255,width,[.027,.10,.111]);
    form(0,.204,r,span-.082,.322,.046,[.055,.18,.21]);
    form(0,.213,r+.028,span-.143,.206,.012,[.51,.76,.74]);
    form(0,.19,r+.04,.039,.245,.023,[.044,.076,.069]);
    form(0,.363,r,span,.045,.124,[.88,.48,.155]);
    const t=span/2;
    B.set({tint:this.palette(o.f||0)}).quad(pos(-t,.377,r),pos(t,.377,r),pos(t,.137,-r),pos(-t,.137,-r),[-.245*d[0],.97,-.245*d[1]]);
    for(const k of [-1,1])B.tri(pos(k*t,.37,r),pos(k*t,.13,-r),pos(k*t,.13,r),[k*d[1],0,-k*d[0]]);
  }
  buildDoorFrames() {
    for (const { A, o, hd, w, along } of this.doorList().list) {
      hideMesh(A.mesh);
      const B = this.floorBuilders(o.f || 0), base = (o.f || 0) * FLOOR_H, d = o.dir, side = [-d[1], d[0]];
      const cx = o.x + o.w / 2 + d[0] * (o.w / 2), cz = o.y + o.h / 2 + d[1] * (o.h / 2);
      const P = (a, out) => [cx + side[0] * a + d[0] * out, cz + side[1] * a + d[1] * out];
      const bx = (a, out, y, la, ho, de, mat, tint, ch = 0.006) => { const [px, pz] = P(a, out); const wx = Math.abs(side[0]) * la + Math.abs(d[0]) * de, wz = Math.abs(side[1]) * la + Math.abs(d[1]) * de; B(mat).set({ tint, base, aoH: 0.3, aoMin: 0.62 }).box(px, base + y, pz, wx, ho, wz, ch); };
      this.gallery(bx,o,hd,w,along);
      // Projecting enamel address blade. The digits are flat ink quads
      // in the existing paint batch, readable from either approach.
      const color=this.palette(o.f||0), letters=String(o.num);
      if(/^\d+$/.test(letters)){
        const face=B('paint'), height=hd+.155, half=.048*letters.length;
        bx(0,.153,height,2*half+.077,.168,.068,'paint',color,0);
        bx(0,.19,height-.078,2*half+.077,.013,.015,'paint',[1,.48,.075],0);
        face.set({tint:[1.35,1.26,.89],aoMin:1});
        const ink=(x,y,w,h)=>{
          const pt=(u,v)=>{const [a,b]=P(-u,.189);return [a,base+v,b]};
          face.quad(pt(x,y),pt(x+w,y),pt(x+w,y+h),pt(x,y+h),[d[0],0,d[1]]);
        };
        for(let i=0;i<letters.length;i++){
          const mask=[63,6,91,79,102,109,125,7,127,111][+letters[i]], x=i*.096-half+.014;
          for(const [bit,dx,dy] of [[1,0,.046],[2,.052,0],[4,.052,-.047],[8,0,-.06],[16,0,-.047],[32,0,0],[64,0,-.007]]){
            const flat=bit===1||bit===8||bit===64;
            if(mask&bit)ink(x+dx,height+dy,flat?.067:.015,flat?.014:.047);
          }
        }
      }
      // Steel jambs (guide channels) and header, set into the opening
      for (const s of [-1, 1]) bx(s * (w / 2 + 0.022), 0.018, hd / 2, 0.04, hd, 0.05, 'steel', [1, 1, 1]);
      bx(0, 0.02, hd + 0.03, w + 0.09, 0.06, 0.06, 'steel', [1, 1, 1]);
      // Drum hood above the header in the wall's trim color
      bx(0, 0.03, hd + 0.09, w + 0.07, 0.06, 0.07, 'coping', [0.16, 0.42, 0.46], 0.012);
      // Concrete threshold
      bx(0, 0.06, 0.012, w + 0.16, 0.024, 0.13, 'slab', [0.92, 0.91, 0.87]);
      // Recessed jambs, plinths and hood-mounted task lights.
      if(o.access==='drive'){
        for(const sign of [-1,1]){
          const j=sign*(w/2+0.054);
          bx(j,0.027,hd/2,0.085,hd,0.095,'block',[0.96,0.82,0.63],0);
          bx(j,0.07,0.115,0.10,0.23,0.056,'coping',[0.22,0.21,0.18],0);
          bx(j,0.058,hd-0.025,0.11,0.055,0.11,'coping',[0.08,0.17,0.18],0);
        }
        bx(0,0.082,hd+0.065,w+0.12,0.028,0.14,'steel',[0.32,0.32,0.32],0);
        bx(0,0.153,hd+0.058,Math.min(0.39,w/2),0.027,0.044,'lamp',[1,0.85,0.58],0);
      }
      if(o.access==='drive') {
        for(const side of [-1,1]){
          const j=side*(w/2+0.014);
          bx(j,0.06,hd/2,0.022,hd,0.048,'coping',[0.05,0.085,0.09],0);
          for(const h of [0.12,0.58,0.88]) bx(j,0.089,h,0.015,0.015,0.012,'galv',[1,1,1],0);
        }
        bx(0,0.104,0.026,w,0.006,0.036,'galv',[0.39,0.36,0.32],0);
      }
      // Folded jamb shoes, gasket and aisle bump rails. All offsets are
      // relative to the actual opening, so rotated runs share a profile.
      const band = color;
      // Painted apron edge and paired threshold ticks leave the aisle clear.
      bx(0,.218,.017,w+.13,.008,.046,'paint',band,0);
      for(const side of [-1,1]){
        bx(side*w*.5,.285,.017,.061,.008,.162,'paint',[.98,.58,.11],0);
        bx(side*(w*.5-.087),.124,hd+.114,.032,.096,.09,'paint',band,0);
      }
      bx(0,.085,hd+.134,w+.105,.045,.085,'paint',band,0);
      for(const sign of [-1,1]){
        const u=sign*(w/2+.016);
        bx(u,.086,.15,.047,.30,.044,'steel',[.66,.69,.74],0);
        bx(u,.112,.25,.05,.042,.012,'paint',[.96,.56,.16],0);
        if(o.access==='interior'){
          const len=(along-w)/2-.052;
          if(len>.02)bx(sign*(along/2-len/2),.04,.39,len,.083,.069,'coping',band,0);
        }
      }
      // Safety-yellow corner guards on drive-up doors
      if (o.access === 'drive') for (const s of [-1, 1]) { const [px, pz] = P(s * (along / 2 - 0.05), 0.05); B('paint').set({ tint: [0.92, 0.72, 0.18], base, aoH: 0.15, aoMin: 0.6 }).cyl(px, pz, base, base + 0.24, 0.026, 0.026, 8); B('paint').set({ tint: [0.12, 0.12, 0.12], base }).cyl(px, pz, base + 0.2, base + 0.215, 0.027, 0.027, 8); }
    }
  }
  // Roll-up doors: one instanced draw for every slat on the property, following the classic door's opening, and one
  // for the bottom bars.
  slatColor(c,enamel,j,D,t,band) {
    c.copy(enamel).multiplyScalar(.68+.36*Math.sin(t*Math.PI));
    if(j===3 || j===D.n-2)c.fromArray(this.palette(D.f));
    if(j===1)c.setHex(0x294455);
    if(j===2)c.setHex(band);
  }
  barGeometry() {
    return new Builder(true).box(0, 0, 0, 1, 0.035, 0.03, 0.006)
      .box(-0.075,0.06,0.036,0.025,0.1,0.06,0)
      .box(0.075,0.06,0.036,0.025,0.1,0.06,0)
      .box(0,0.105,0.064,0.182,0.021,0.025,0.004)
      .box(0.365,0.32,0.04,0.19,0.081,0.016,0)
      .box(0.405,0.32,0.065,0.15,0.032,0.047,0.006).geometry();
  }
  buildDoorSlats() {
    const { list, total } = this.doorList(); if (!total) return;
    this.slats = new THREE.InstancedMesh(this.slatGeo, this.m.slat, total); this.slats.castShadow = true; this.slats.receiveShadow = true; this.slats.frustumCulled = false;
    this.slats.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const barGeo = this.barGeometry(); barGeo.deleteAttribute('color');
    this.bars = new THREE.InstancedMesh(barGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.6 }), list.length); this.bars.frustumCulled = false; this.bars.castShadow = true;
    this.group.add(this.slats, this.bars); this.doors = list; this.syncDoors(true);
  }
  // Large static world-space batches keep one draw per material. Bucket
  // triangles once by their centre and test the full bounds (including
  // long faces that span cells). Only rewrite indices when visibility changes.
  clipBatch(geo, frustum) {
    const index=geo.index;
    if(!index || index.count<1800)return;
    if(!geo.cells){
      if(!frustum)return;
      const positions=geo.attributes.position.array, a=index.array;
      const cells=new Map(), point=new THREE.Vector3();
      for(let i=0;i<a.length;i+=3){
        const u=3*a[i],v=3*a[i+1],w=3*a[i+2];
        const x=Math.floor((positions[u]+positions[v]+positions[w])/6);
        const z=Math.floor((positions[u+2]+positions[v+2]+positions[w+2])/6);
        const key=x+z*1024;
        let cell=cells.get(key);
        if(!cell)cells.set(key,cell={box:new THREE.Box3(),list:[]});
        for(let k=i;k<i+3;k++){
          cell.list.push(a[k]);
          cell.box.expandByPoint(point.fromArray(positions,3*a[k]));
        }
      }
      geo.cells=Array.from(cells.values());
      for(const cell of geo.cells)cell.list=new a.constructor(cell.list);
      index.setUsage(THREE.DynamicDrawUsage);
    }
    // A fixed viewpoint reuses the previous visibility list, even
    // while doors or staff animate. Each batch tracks its own last lens.
    if(geo.clipEpoch===this.clipEpoch)return;
    geo.clipEpoch=this.clipEpoch;
    let changed=false;
    for(const cell of geo.cells){
      const on=!frustum || frustum.intersectsBox(cell.box);
      if(cell.on!==on){cell.on=on;changed=true;}
    }
    if(!changed)return;
    let n=0;
    for(const cell of geo.cells)if(cell.on){
      index.array.set(cell.list,n);
      n+=cell.list.length;
    }
    geo.setDrawRange(0,n);
    index.needsUpdate=true;
  }
  syncDoors(force) {
    const R=this.r;
    const {m,q,p,s,e,c}=this.doorMath ||= {m:new THREE.Matrix4(),q:new THREE.Quaternion(),
      p:new THREE.Vector3(),s:new THREE.Vector3(),e:new THREE.Euler(),c:new THREE.Color()};
    let dirtyM = false, dirtyC = false, slot = 0, start = 0;
    // Keep all casters for shadow maps. With no shadows use the active lens.
    const camera = R.fpCam || R.camera, clip = !R.sun.castShadow && camera?.isCamera;
    if (clip) {
      camera.updateMatrixWorld();
      m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      if(!this.lastClip?.equals(m)){
        (this.lastClip ||= new THREE.Matrix4()).copy(m);
        (this.doorClip ||= new THREE.Frustum()).setFromProjectionMatrix(m);
        this.clipEpoch=(this.clipEpoch||0)+1;
      }
    }else if(this.lastClip){
      this.lastClip=null;
      this.clipEpoch++;
    }
    const volume=clip?this.doorClip:null;
    for(const floor of this.floors.values())if(floor.mesh.visible){
      for(const mesh of floor.meshes)this.clipBatch(mesh.geometry,volume);
    }
    for(const group of this.extra)if(group.visible && (group.userData.fpOnly || group.userData.roofs || group.userData.garden)){
      for(const mesh of group.children)if(mesh.geometry && !mesh.isInstancedMesh && mesh.position.lengthSq()===0)
        this.clipBatch(mesh.geometry,volume);
    }
    if(!this.slats)return;
    for (let k = 0; k < this.doors.length; k++) {
      const D = this.doors[k], A = D.A, o = D.o, raw = Math.max(0, Math.min(1, A.mesh.scale.y / D.hd)), open = raw < 0.16 ? 0 : raw, mat = A.mesh.material; // a raised door rolls fully into its drum hood
      if (!A.mesh.visible || !this.floorVisible(D.f) || !open) { D.vis=false; continue; }
      if (clip) {
        D.bounds ||= new THREE.Sphere(new THREE.Vector3(
          o.x+o.w/2+o.dir[0]*o.w/2,D.f*FLOOR_H+D.hd/2,o.y+o.h/2+o.dir[1]*o.h/2),
          Math.hypot(D.w,D.hd)/2+.18);
        if (!this.doorClip.intersectsSphere(D.bounds)) { D.vis=false; continue; }
      }
      const index=slot++, moved=!D.vis || D.start!==start || index!==D.index;
      D.start=start; start+=D.n; D.index=index;
      const band=o.commercial==='ready'?0x62d4a1:R.sim.s.leases[o.lease]?.connection?.last?.note?0x8fd8ff:0xffd59a;
      if (force || moved || D.mat !== mat || D.band!==band) { D.band=band;D.mat = mat; c.copy(mat.color); if (mat.map && /turn/i.test(Object.keys(R.mat).find((key) => R.mat[key] === mat) || '')) c.multiplyScalar(0.85); const enamel=c.clone();
        for (let j = 0; j < D.n; j++) {
          // Edge occlusion below the hood and a double enamel racing stripe.
          const t=j/D.n;
          this.slatColor(c,enamel,j,D,t,band);
          this.slats.setColorAt(D.start+j,c);
        } this.bars.setColorAt(index, this.starterFront && o.id===R.sim.s.unitRoles.mapleTurnover ?
        new THREE.Color(0xc4cbd0) : c.clone().multiplyScalar(0.7)); dirtyC = true; }
      const vis = true;
      if (!force && !moved && Math.abs(open - D.open) < 1e-4 && vis === D.vis) continue;
      D.open = open; D.vis = vis; dirtyM = true;
      const d = o.dir, base = (o.f || 0) * FLOOR_H, top = base + D.hd, bottom = top - open * D.hd;
      const fx = o.x + o.w / 2 + d[0] * (o.w / 2 + 0.012), fz = o.y + o.h / 2 + d[1] * (o.h / 2 + 0.012);
      q.setFromEuler(e.set(0, Math.atan2(d[0], d[1]), 0));
      for (let j = 0; j < D.n; j++) {
        const y = bottom + (j + 0.5) * D.s, show = vis && y < top - D.s * 0.15;
        p.set(fx, y, fz); s.set(show ? D.w : 0, show ? D.s / 0.085 : 0, show ? 1 : 0); m.compose(p, q, s); this.slats.setMatrixAt(D.start + j, m);
      }
      p.set(fx + d[0] * 0.012, bottom + 0.017, fz + d[1] * 0.012); s.set(vis && open > 0.02 ? D.w * 1.02 : 0,
        this.starterFront && o.id===R.sim.s.unitRoles.mapleTurnover ? Math.min(1,open*D.hd/0.43) : 1, 1); m.compose(p, q, s); this.bars.setMatrixAt(index, m);
    }
    this.slats.count=start;
    this.bars.count=slot;
    if (dirtyM) { this.slats.instanceMatrix.needsUpdate = true; this.bars.instanceMatrix.needsUpdate = true; }
    if (dirtyC) { if (this.slats.instanceColor) this.slats.instanceColor.needsUpdate = true; if (this.bars.instanceColor) this.bars.instanceColor.needsUpdate = true; }
  }
  // The painted plan's cool blue-grey asphalt and street become neutral charcoal (other plan colors untouched).
  patchGround() {
    const gm = this.r.ground.material, prev = gm.onBeforeCompile, prevKey = gm.customProgramCacheKey?.bind(gm);
    const grass = this.S.grass.map;
    gm.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      sh.uniforms.pgGrass = { value: grass };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D pgGrass;').replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
          float cool = smoothstep(0.015, 0.06, c.b - c.r) * (1.0 - smoothstep(0.2, 0.42, l));
          c = mix(c, vec3(l * 1.11, l * 1.02, l) * 1.32 + vec3(0.025), cool * 0.92);
          // Lawn: blade texture, broad color drift and mowing stripes on the plan's grass.
          float g = smoothstep(0.015, 0.06, c.g - max(c.r, c.b));
          vec3 blade = texture2D(pgGrass, vMiniP.xz / 3.0).rgb;
          float stripe = sin(vMiniP.x * 2.5);
          float drift = texture2D(pgGrass,vMiniP.xz/22.).g;
          // Fine aggregate gives way to broad, sun-bleached repairs in the distance.
          float wear = texture2D(pgGrass,vMiniP.zx * vec2(0.18,0.075)).r;
          c *= 0.91 + 0.15*drift + cool*(wear - 0.7)*0.53;
          c = mix(c, mix(c,vec3(l),0.48) * blade * vec3(0.52,0.75,0.54) * (0.48 + 0.078 * stripe + 0.46*drift + 0.28*wear), g);
          diffuseColor.rgb = c; }`);
    };
    gm.customProgramCacheKey = () => (prevKey ? prevKey() : '') + '|premium-ground'; gm.needsUpdate = true;
  }
  // First person only: the unit rows are real buildings with standing-seam roofs, eaves, fascia, gutters and a
  // ceiling fixture in each unit. The overhead view keeps the accepted open-topped rooms.
  buildFpRoofs() {
    const R = this.r, s = R.sim.s, D = R.sim.D, B = new Builder(true), L = new Builder(true), Gt = new Builder(true), Rf = new Builder(true), So = new Builder(true);
    for (const o of Object.values(s.objects)) {
      if (o.type !== 'unit' || o.cstate === 'construction' || D.shellAt[o.y * s.W + o.x]) continue;
      const f = o.f || 0, base = f * FLOOR_H, H = o.access === 'drive' ? 1.25 : 1.05, y = base + H + 0.075, d = o.dir;
      const ov = (k) => (d[0] === k[0] && d[1] === k[1] ? 0.2 : 0.035);
      const x0 = o.x - ov([-1, 0]), x1 = o.x + o.w + ov([1, 0]), z0 = o.y - ov([0, -1]), z1 = o.y + o.h + ov([0, 1]);
      Rf.set({ tint: [0.2, 0.47, 0.5], base: y - 1, aoH: 0.1, aoMin: 1 }).box((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, 0.05, z1 - z0, 0.006);
      So.set({ tint: [1.15, 1.15, 1.12], base: y - 1, aoMin: 1 }).quad([x0, y - 0.026, z0], [x1, y - 0.026, z0], [x1, y - 0.026, z1], [x0, y - 0.026, z1], [0, -1, 0]);
      // fascia + half-round gutter along the door eave
      const fx = o.x + o.w / 2 + d[0] * (o.w / 2 + 0.2), fz = o.y + o.h / 2 + d[1] * (o.h / 2 + 0.2), al = d[0] ? o.h + 0.07 : o.w + 0.07;
      B.set({ tint: [0.14, 0.38, 0.42], base: y - 1, aoMin: 1 }).box(fx, y - 0.02, fz, d[0] ? 0.03 : al, 0.11, d[0] ? al : 0.03, 0.006);
      Gt.set({ tint: [0.86, 0.88, 0.89], base: y - 1, aoMin: 1 }).bar(fx + d[0] * 0.035 - (d[1] ? al / 2 : 0), fz + d[1] * 0.035 - (d[0] ? al / 2 : 0), fx + d[0] * 0.035 + (d[1] ? al / 2 : 0), fz + d[1] * 0.035 + (d[0] ? al / 2 : 0), y - 0.05, 0.03, 6);
      if (o.num % 2 && al > 1.5) { const side = [-d[1], d[0]], px = fx + d[0] * 0.03 + side[0] * (al / 2 - 0.05), pz = fz + d[1] * 0.03 + side[1] * (al / 2 - 0.05); Gt.cyl(px, pz, base + 0.05, y - 0.05, 0.022, 0.022, 6); Gt.box(px + d[0] * 0.04, base + 0.06, pz + d[1] * 0.04, d[0] ? 0.1 : 0.05, 0.03, d[0] ? 0.05 : 0.1, 0.006); }
      // Rafters, wall ties and a protective kick rail follow the real unit bounds.
      for(const t of [0.16,0.76,1.19]) {
        const w=o.w-0.18, h=o.h-0.18, cx=o.x+o.w/2, cz=o.y+o.h/2;
        B.set({tint:t>1?[0.33,0.18,0.10]:[0.41,0.43,0.42]});
        for(const sign of [-1,1]){
          if(d[0]!==sign) B.box(cx+sign*w/2,base+t,cz,0.028,0.035,h,0);
          if(d[1]!==sign) B.box(cx,base+t,cz+sign*h/2,w,0.035,0.028,0);
        }
        if(t>1) B.box(cx,base+t+0.03,cz,d[0]?0.06:w,0.08,d[0]?h:0.06,0,true);
      }
      // Ribbed vertical steel corner angles and continuous anchor channels.
      if (o.access==='drive') {
        const cx=o.x+o.w/2, cz=o.y+o.h/2;
        const depth=(d[0]?o.w:o.h)/2-0.144, half=(d[0]?o.h:o.w)/2-0.144;
        const steel=(lateral,forward,height,w,h,thick,color)=>{
          B.set({tint:color,base,aoH:0.32}).box(cx+forward*d[0]-lateral*d[1],base+height,
            cz+forward*d[1]+lateral*d[0],d[0]?thick:w,h,d[0]?w:thick,0);
        };
        for(const side of [-1,1]) {
          steel(side*half,-depth,0.64,0.046,1.24,0.052,[0.32,0.37,0.38]);
          steel(side*half,0,0.134,0.024,0.11,depth*2,[0.28,0.26,0.24]);
          steel(side*half,0,1.11,0.038,0.057,depth*2,[0.48,0.32,0.19]);
        }
        for(const h of [0.126,0.71,1.13]) {
          steel(0,-depth,h,half*2,0.056,0.02,[0.27,0.30,0.31]);
          steel(0,-depth+0.011,h+0.031,half*2,0.008,0.032,[0.78,0.79,0.76]);
        }
      }
      // Recessed threshold guides sit along the inner reveals. No change to
      // door clearance, crossing logic or the area eligible for cleaning.
      if(o.access==='drive'){
        const half=(d[0]?o.h:o.w)/2-0.14, length=(d[0]?o.w:o.h)-0.31;
        const cx=o.x+o.w/2, cz=o.y+o.h/2;
        for(const side of [-1,1]){
          const x=cx-side*d[1]*half,z=cz+side*d[0]*half;
          Gt.set({tint:[0.63,0.68,0.72]}).box(x,base+1.004,z,d[0]?length:0.035,0.026,d[0]?0.035:length,0);
          for(const t of [-0.32,0.32]) Gt.box(x+t*length*d[0],base+1.14,z+t*length*d[1],0.021,0.27,0.021,0);
        }
      }
      if(this.starterFront && o.id===s.unitRoles.mapleTurnover) {
        // A folded steel liner on slotted angle, with a surface conduit and sealed fixture.
        // All parts share the existing first-person batches. Keep the floor pick plane clear.
        const part=(batch,color,x,y,z,w,h,d)=>batch.set({tint:color,aoMin:1})
          .box(o.x+x,y,o.y+z,w,h,d,0,true);
        const ink=[0.09,0.12,0.12], steel=[0.49,0.52,0.50], teal=[0.075,0.22,0.23];
        for(const z of [0.092,0.908]) {
          for(const x of [0.105,0.96,1.86]) {
            part(B,teal,x,0.61,z,0.045,1.14,0.03);
            for(const h of [0.17,0.75,1.09]) part(Gt,steel,x,h,z,0.023,0.023,0.048);
          }
          part(B,ink,1,0.075,z,1.84,0.114,0.039);
          part(Gt,steel,1,0.139,z,1.84,0.014,0.048);
        }
        for(const x of [0.16,0.57,1.06,1.51,1.83]) {
          part(B,teal,x,1.23,0.5,0.042,0.08,0.88);
          part(Gt,steel,x,1.19,0.5,0.07,0.012,0.89);
        }
        for(const z of [0.15,0.50,0.85]){
          part(B,ink,0.098,0.62,z,0.027,1.11,0.038);
          for(const h of [0.2,0.72,1.1]) part(Gt,steel,0.118,h,z,0.019,0.02,0.019);
        }
        part(B,ink,0.111,0.09,0.50,0.062,0.135,0.83);
        part(B,teal,0.105,0.765,0.5,0.05,0.059,0.83);
        part(Gt,steel,0.113,0.96,0.26,0.026,0.54,0.018);
        part(B,ink,0.122,0.91,0.26,0.06,0.108,0.09);
        part(Gt,steel,0.156,0.91,0.26,0.012,0.089,0.071);
        part(Gt,steel,0.54,1.165,0.26,0.85,0.018,0.018);
        part(B,ink,0.89,1.15,0.5,0.15,0.065,0.61);
        part(L,[0.54,0.56,0.54],0.89,1.11,0.50,0.098,0.032,0.55);
        for(const z of [0.235,0.765]) {
          part(B,ink,.89,1.11,z,.122,.047,.031);
          part(Gt,steel,.953,1.11,z,.009,.02,.013);
        }
        for(const z of [.354,.646]) part(B,ink,.89,1.104,z,.109,.036,.008);
        for(const side of [-1,1]) {
          // Staggered folded panel reveals, with a darker kick strip on the dirty side.
          for(let i=0;i<5;i++) {
            const x=.27+i*.32, k=.22+.036*((i*3+(side+1))%5);
            part(B,[k,k+.022,k+.03],x,.45,.5+side*.413,.009,.55,.012);
            part(Gt,steel,x,.18,.5+side*.401,.02,.02,.014);
          }
        }
        continue; // replace the universal second ceiling light in this bay
      }
      // ceiling fixture: a vapor-proof batten near the back wall
      const back = (d[0] ? o.w : o.h) / 2 - 0.3, lx = o.x + o.w / 2 - d[0] * back, lz = o.y + o.h / 2 - d[1] * back;
      L.set({ tint: [1, 1, 1], base: y - 1, aoMin: 1 }).box(lx, y - 0.05, lz, d[0] ? 0.06 : 0.36, 0.035, d[0] ? 0.36 : 0.06, 0.008, true);
    }
    for (const o of R.sim.objs('office')) { if (o.cstate === 'construction') continue; const y = 1.95; Rf.set({ tint: [0.9, 0.88, 0.84], base: y - 1, aoMin: 1 }).box(o.x + o.w / 2, y, o.y + o.h / 2, o.w + 0.1, 0.08, o.h + 0.1, 0.01); So.set({ tint: [0.95, 0.95, 0.93], base: y - 1, aoMin: 1 }).quad([o.x, y - 0.045, o.y], [o.x + o.w, y - 0.045, o.y], [o.x + o.w, y - 0.045, o.y + o.h], [o.x, y - 0.045, o.y + o.h], [0, -1, 0]); }
    const g = new THREE.Group(); g.userData.fpOnly = true; g.visible = false;
    for (const [b, m] of [[Rf, 'roofTop'], [So, 'liner'], [B, 'coping'], [Gt, 'galv'], [L, 'lamp']]) if (!b.empty()) { const mesh = new THREE.Mesh(b.geometry(), this.m[m]); mesh.castShadow = m !== 'lamp'; mesh.receiveShadow = true; g.add(mesh); }
    this.group.add(g); this.extra.push(g); this.fpRoofs = g;
  }
  // VA-01R2: in the exterior overhead view the storage rows are whole buildings: full-height cream block shells under
  // teal standing-seam roofs with eaves and gutters (plate 01). The row holding the selected unit opens as a cutaway,
  // and the F1/floor views keep the accepted open-topped rooms. Presentation only; selection is plane-based.
  // An exterior skin in the existing selection group. The open office, its real
  // entrance, counter, staff and opening-hours sign remain the interactive model.
  // Folded metal pans with a raised lock, a dark return and a sunlit lip.
  standingSeam(b, a, end, ridge, tip) {
    const count = Math.max(1, Math.round(Math.hypot(end[0]-a[0],end[2]-a[2])/0.31));
    const across = [(end[0]-a[0]),0,(end[2]-a[2])];
    const len = Math.hypot(...across), n = across.map(v=>v/len);
    const edge = (p,q,t,h) => p.map((v,k)=>v+(q[k]-v)*t+(k===1?h:0));
    for (let i=0;i<count;i++) {
      const t=i/count, u=(i+0.095)/count;
      const A=edge(a,end,t,0.036), B=edge(tip,ridge,t,0.036);
      b.set({tint:[0.055,0.13,0.14],aoMin:1})
        .quad(edge(a,end,t,0),A,B,edge(tip,ridge,t,0),n.map(x=>-x));
      b.set({tint:[0.44,0.68,0.65],aoMin:1})
        .quad(A,edge(a,end,u,0.036),edge(tip,ridge,u,0.036),B,[0,1,0]);
    }
  }

  // Shared storefront glazing. A recessed warmly lit sales counter and shelves
  // behind the reflection layer, clipped to the existing shop window opening.
  shopWindow(front,w) {
    if (!this.windowMat) {
      const c=document.createElement('canvas'); c.width=768; c.height=256;
      const p=c.getContext('2d');
      const rect=(color,...args)=>{p.fillStyle=color;p.fillRect(...args);};
      const sky=p.createLinearGradient(0,0,0,256);
      ['#101d25','#5a6b70','#1b2c34','#151918'].forEach((color,i)=>sky.addColorStop(i/3,color));
      rect(sky,0,0,768,256);
      for (const x of [72,381,691]) {
        const glow=p.createRadialGradient(x,64,0,x,85,144);
        glow.addColorStop(0,'#ffdf90');glow.addColorStop(1,'rgba(255,134,42,0)');
        rect(glow,x-150,0,300,220);
        rect('#231d18',x,0,3,55); rect('#382b20',x-22,51,44,11);rect('#fff7c7',x-16,62,32,6);
      }
      for (let i=0;i<3;i++) {
        for(let k=0;k<6;k++){
          const x=26+k*34,y=110+i*38;
          rect(k%2?'#835034':'#c78d4c',x,y,30,33);rect('#f0cb8c',x+12,y,5,12);
          rect('#e9d6b9',x+3,y+18,10,6);
        }
        rect('#191f22',13,143+i*38,225,5);
      }
      rect('#6c4933',314,160,376,90); rect('#dbb075',302,154,404,8);
      rect('#10202a',490,104,79,44); rect('#151e22',523,143,9,12);
      for(let x=0;x<768;x+=5) {
        const h=15+11*Math.sin(x/37)+7*Math.cos(x/11)+6*Math.sin(x*2);
        rect('rgba(10,29,34,.48)',x,140-h,5,h+24);
      }
      p.transform(1,0,-0.52,1,0,0);
      for(const x of [125,158,515,774]) rect('rgba(208,240,255,.15)',x,0,24,256);
      const map=new THREE.CanvasTexture(c); map.colorSpace=THREE.SRGBColorSpace;
      this.windowMat=new THREE.MeshStandardMaterial({map,roughness:0.23,metalness:0.19,
        emissiveMap:map,emissive:0xffc58a,emissiveIntensity:0.47});
    }
    const pane=new THREE.Mesh(new THREE.PlaneGeometry(w,1.31),this.windowMat);
    pane.position.set(0,0.67,0.036); pane.receiveShadow=true; front.add(pane);
  }

  storefront(o, rg, direction, display = false) {
    const [dx,dz] = direction, w = dx ? o.h : o.w, depth = dx ? o.w : o.h;
    const front = new THREE.Group();
    front.position.set(o.x + o.w/2 + dx*depth/2, 0, o.y + o.h/2 + dz*depth/2);
    front.rotation.y = Math.atan2(dx,dz);
    const b = new Builder(true);
    const cream = [0.91,0.79,0.59], ink = [0.035,0.066,0.073], brick = [0.42,0.29,0.19];
    const block = (color,x,y,z,a,h,d) => b.set({tint:color}).box(x,y,z,a,h,d,0);
    const span = Math.min(w-0.35,3.25);
    // Striped fabric arcade, clear of the sign and entrance.
    const cloth=this.palette();
    for(let i=0;i<11;i++){
      const x=(i-5)*(w-.62)/11, width=(w-.62)/11;
      const color=i%2?cream:cloth;
      block(color,x,1.399,.337,width,.056,.55);
      block(color,x,1.336,.597,width,.103,.033);
    }
    // Full-span gable with a dark recessed vent and cream verge.
    if (dz===1) {
      const cap=w/2+0.16, apex=3.16, spring=1.98;
      b.set({tint:cream}).tri([-cap,spring,0.13],[cap,spring,0.13],[0,apex,0.13],[0,0,1]);
      for (const side of [-1,1]) {
        b.set({tint:ink}).quad([side*cap,spring,0.31],[0,apex,0.31],
          [0,apex-0.12,0.31],[side*cap,spring-0.12,0.31],[0,0,1]);
      }
      for(let i=0;i<4;i++) block(ink,0,2.52+i*0.074,0.174,0.83-i*0.14,0.044,0.092);
    }
    this.shopWindow(front,w-0.84);
    if(this.starterFront && o.x===4 && o.y===23){
      // A polished outer sheet and warmer display layer sit at different depths.
      this.streetGlass ||= new THREE.MeshStandardMaterial({color:0x91babc,metalness:.44,
        roughness:.13,transparent:true,opacity:.24,depthWrite:false});
      const sheet=new THREE.Mesh(new THREE.PlaneGeometry(w-.84,1.03),this.streetGlass);
      sheet.position.set(0,.55,.088); front.add(sheet);
    }
    // Deep lintel, weather cap, fluted side pilasters and brick plinths.
    block(cream,0,1.63,0,w,0.66,0.22);
    block(ink,0,1.944,0.094,w+0.12,0.05,0.17);
    block(cream,0,1.88,0.12,span,0.92,0.25);
    block(ink,0,2.30,0.12,span+0.14,0.055,0.34);
    block([0.81,0.28,0.06],0,2.295,0.249,span,0.04,0.025);
    for (const side of [-1,1]) {
      const x=side*(w/2-0.21);
      block(cream,x,0.96,0,0.42,1.92,0.34);
      for(let j=0;j<6;j++) block([0.68,0.58,0.44],x,0.63+j*0.126,0.181,0.39,0.116,0.044);
      block(ink,x,1.52,0.12,0.53,0.08,0.32);
      for(let j=0;j<5;j++) block(brick,x,0.05+j*0.1,0,0.46,0.093,0.41);
      block(cream,x,0.52,0,0.5,0.055,0.45);
      block(ink,x,1.23,0.2,0.17,0.34,0.12);
      block([2.8,1.65,0.68],x,1.23,0.27,0.12,0.22,0.04);
    }
    const bay=(w-0.84)/5;
    const starterOffice=this.starterFront && o.x===4 && o.y===23;
    const entry=starterOffice && dx===1 && !display ? Math.round((o.y+o.h/2-o.door.y-0.5)/bay) : 0;
    for (let i=-2;i<=2;i++) {
      block([1.9,1.14,0.44],i*bay,1.22,0.028,bay-0.08,0.24,0.024);
      block(ink,i*bay,1.18,0.05,0.024,0.3,0.04);
    }
    for(let i=-2;i<=2;i++) {
      const x=i*bay;
      block(ink,x,0.55,0.058,0.023,1,0.05);
      block(ink,x-bay/2,0.66,0.05,0.058,1.32,0.06);
      block(ink,x,1.04,0.05,bay,0.045,0.06);
      block(ink,x,0.07,0.05,bay,0.1,0.06);
    }
    if(starterOffice) {
      // Cut stone, deep shop bays, zinc drip edge and warm under-awning downlights.
      for(let i=-2;i<=2;i++) {
        const x=i*bay;
        block(ink,x,1.065,0.132,bay,0.038,0.20);
        if(display || i!==entry) block(cream,x,0.114,0.126,bay,0.047,0.17);
        for(const a of [-1,1]) block([0.078,0.115,0.116],x+a*(bay/2-0.024),0.594,0.115,0.041,0.968,0.174);
        block([4,2.7,1.5],x,1.298,0.421,0.145,0.032,0.10);
      }
      for(const side of [-1,1]) {
        const x=side*(w/2-0.21);
        for(let j=0;j<5;j++) for(let k=0;k<2;k++){
          const a=j%2?0.16:0.28, len=k?0.44-a:a;
          block([0.44+j*0.035,0.33+k*0.11,0.24+k*0.08],x-0.22+(k?a:0)+len/2,0.05+0.1*j,0.218,len-0.012,0.085,0.052);
        }
        block(ink,x,1.80,0.191,0.12,0.55,0.14);
        block(cream,x,2.07,0.194,0.24,0.072,0.21);
      }
      if(display) {
        block([0.71,0.59,0.43],0,0.367,0.172,w-0.58,0.052,0.19);
        for(let i=0;i<13;i++) block(i%3?brick:[0.53,0.42,0.33],(i-6)*(w-0.74)/13,0.17,0.19,(w-0.74)/13-0.015,0.3,0.074);
      }
    }
    if(display) block(brick,0,0.18,0.085,w-0.6,0.36,0.16);
    else if(starterOffice){
      const x=entry*bay;
      for(const side of [-1,1]) block([0.74,0.54,0.29],x+side*0.27,0.56,0.221,0.035,1.05,0.042);
      block(ink,x,0.087,0.208,0.54,0.145,0.03);
      block([0.93,0.77,0.43],x,0.58,0.214,0.5,0.036,0.038);
      block(cream,x-0.16,0.56,0.25,0.025,0.31,0.038);
    }
    else for(const s of [-1,1]) block(cream,0.11*s,0.58,0.11,0.028,0.27,0.04);
    // Cantilevered bronze awning. The lower light rail sits below the fascia.
    const aw=w/2-0.32;
    b.set({tint:[0.092,0.105,0.097]}).quad([-aw,1.43,0.1],[aw,1.43,0.1],
      [aw,1.30,0.59],[-aw,1.30,0.59],[0,0.967,0.256]);
    block(ink,0,1.27,0.59,aw*2,0.077,0.048);
    block([1.55,0.81,0.26],0,1.234,0.577,aw*2,0.016,0.032);
    for(let i=-2;i<=2;i++) {
      const x=i*aw/2;
      b.set({tint:ink}).quad([x-0.024,1.45,0.1],[x+0.024,1.45,0.1],
        [x+0.024,1.319,0.59],[x-0.024,1.319,0.59],[0,0.967,0.256]);
      if(i!==0) block(ink,x,1.267,0.32,0.036,0.055,0.57);
    }

    const surround=new THREE.Mesh(b.geometry(),this.m.paint);
    surround.castShadow=true; surround.receiveShadow=true; front.add(surround);
    if(!this.brand) {
      const c=document.createElement('canvas'); c.width=1024;c.height=256;
      const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
      this.brand=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false});
    }
    this.refreshBrand();
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(span*0.98,0.78),this.brand);
    sign.position.set(0,1.86,0.255); front.add(sign); rg.add(front);
  }

  // Both signs share one atlas. Do not upload a texture per frame or
  // award tiers based on occupancy. Use the same hours as the office sign.
  refreshBrand(){
    if(!this.brand)return;
    const R=this.r, sim=R.sim, tier=sim.s.coTier||1;
    const on=sim.s.open!==false&&sim.hour>=OFFICE_HOURS[0]&&sim.hour<OFFICE_HOURS[1];
    if(R.siteName===this.signSite && this.signTier===tier && this.signOn===on)return;
    this.signSite=R.siteName;this.signTier=tier;this.signOn=on;
    const c=this.brand.map.image,p=c.getContext('2d');
    p.clearRect(0,0,c.width,c.height);
    const label=String(R.siteName||'Self Storage').trim().toUpperCase();
    const title=label.length>23?label.slice(0,22)+'…':label;
    p.fillStyle='#19373a'; p.font='900 117px sans-serif';
    p.fillText(title,226,111,772);
    p.fillStyle=on?'#145446':'#843712';p.fillRect(229,136,280,89);
    p.fillStyle='#fffbe4';p.font='900 60px sans-serif';p.fillText(on?'OPEN':'CLOSED',246,203,246);
    p.fillStyle='#19373a';p.font='bold 55px sans-serif';
    p.fillText(((!sim.s.scenario&&!sim.s.creative&&sim.s.sb?.kind==='business'&&TIERS.find(t=>t.n===tier)?.name)||'Rental office').toUpperCase(),530,201,472);
    p.fillStyle=tier>2?'#916014':'#b84f1f';
    p.beginPath();p.moveTo(18,94);p.lineTo(112,29);p.lineTo(206,94);p.lineTo(206,220);p.lineTo(18,220);p.fill();
    p.fillStyle='#fff5dc';for(let i=0;i<5;i++)p.fillRect(52,102+i*24,120,12);
    this.brand.map.needsUpdate=true;
  }

  // A seeded leaf painting wrapped over asymmetric crown lobes. Closed volumes
  // prevent crossed-card seams when the viewer rotates or walks under a tree.
  foliage(size) {
    if (!this.leaves) {
      const c=document.createElement('canvas'); c.width=c.height=256;
      const p=c.getContext('2d');
      p.fillStyle='#464936';p.beginPath();p.arc(128,128,91,0,Math.PI*2);p.fill();
      let seed=321;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      for(let i=0;i<125;i++){
        const a=rand()*6.283, r=Math.sqrt(rand())*94, x=128+r*Math.cos(a), y=128+r*Math.sin(a);
        for(let j=0;j<70;j++){
          const b=rand()*6.283, d=rand()*24, u=d*Math.cos(b), v=d*Math.sin(b);
          const l=Math.floor(50+rand()*94-v*3.5-u-0.56*(y-128)+j*1.46);
          p.fillStyle='rgb('+l+','+l+','+(l*0.83)+')';
          p.beginPath();p.ellipse(x+u,y+v,3+rand()*4,2+rand()*2,b,0,6.29);p.fill();
        }
      }
      this.leaves=new THREE.CanvasTexture(c); this.leaves.colorSpace=THREE.SRGBColorSpace;
    }
    const g = new THREE.BufferGeometry(), xyz = [], uv = [], normals = [];
    const ico = new THREE.IcosahedronGeometry(1,0), points = ico.attributes.position;
    const lobes = size > 2 ? [[0,.19,0,.29],[.236,-.018,.081,.237],[-.19,.069,.157,.24],[-.068,-.04,-.201,.267]] : [[0,0,0,0.5]];
    for (const [x,y,z,r] of lobes) {
      for (let i=0;i<points.count;i++) {
        const p = new THREE.Vector3().fromBufferAttribute(points,i);
        const radius = r * (1 + 0.12*Math.sin(p.x*18 + p.z*11 + x*20));
        xyz.push(size*(x+p.x*radius),size*(y+p.y*radius)*(size>2?1.23:.84),size*(z+p.z*radius));
        normals.push(...p.clone().add(new THREE.Vector3(x,0.34,z)).normalize().toArray());
        // Avoid squeezing the leaf pattern into stripes on edge-on facets.
        const angle = (i % 3) * Math.PI * 2 / 3 + Math.floor(i/3)*0.77;
        uv.push(0.5+0.34*Math.cos(angle),0.5+0.34*Math.sin(angle));
      }
    }
    // Tangent sprays around the closed core. Buffered as part of the same instance.
    const sprays=size>2?10:4;
    for(let j=0;j<sprays;j++){
      const a=j*2.39996, y=(j+0.5)/sprays*1.73-0.73, r=Math.sqrt(1-y*y);
      const n=new THREE.Vector3(r*Math.cos(a),y,r*Math.sin(a));
      const u=new THREE.Vector3(-Math.sin(a),0,Math.cos(a));
      const v=new THREE.Vector3().crossVectors(n,u);
      const scale=size*(size>2?0.245:0.32)*(1+0.25*Math.sin(71*j));
      const center=n.clone().multiplyScalar(size*(size>2?0.35:0.39));
      for (const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]) {
        const pt=center.clone().addScaledVector(u,x*scale).addScaledVector(v,z*scale);
        xyz.push(...pt.toArray());
        normals.push(...pt.normalize().add(new THREE.Vector3(0,0.62,0)).normalize().toArray());
        uv.push(0.5+0.5*x,0.5+0.5*z);
      }
    }
    ico.dispose();
    for(const [key,arr,n] of [['position',xyz,3],['normal',normals,3],['uv',uv,2]]) g.setAttribute(key,new THREE.Float32BufferAttribute(arr,n));
    return g;
  }

  buildExtRows() {
    const R = this.r, s = R.sim.s, D = R.sim.D, rows = new Map();
    for (const o of Object.values(s.objects)) {
      if (o.type !== 'unit' || o.cstate === 'construction' || D.shellAt[o.y * s.W + o.x] || !o.dir) continue;
      const d = o.dir, key = [o.f || 0, d[0], d[1], d[0] ? o.x + ':' + o.w : o.y + ':' + o.h].join('|');
      if (!rows.has(key)) rows.set(key, []); rows.get(key).push(o);
    }
    const g = new THREE.Group(); g.userData.extRows = true; g.visible = false; this.rowMeshes = [];
    for (const units of rows.values()) {
      const Sh = new Builder(true), Rf = new Builder(true), Tr = new Builder(true), Gt = new Builder(true), Lm = new Builder(true);
      const starts=new Set(), ends=new Set();
      for(const u of units) {
        starts.add(u.dir[0]?u.y:u.x);
        ends.add(u.dir[0]?u.y+u.h:u.x+u.w);
      }
      for (const o of units) {
        const f = o.f || 0, base = f * FLOOR_H, H = o.access === 'drive' ? 1.25 : 1.05, d = o.dir, y = base + H + 0.075;
        Sh.set({ tint: [0.92, 0.88, 0.8], base, aoH: 0.4, aoMin: 0.62 }).box(o.x + o.w / 2, base + H / 2, o.y + o.h / 2, o.w + 0.02, H, o.h + 0.02, 0.01);
        Sh.set({ tint: [0.74, 0.71, 0.65], base, aoH: 0.1, aoMin: 0.75 }).box(o.x + o.w / 2, base + 0.06, o.y + o.h / 2, o.w + 0.035, 0.12, o.h + 0.035, 0.004);
        const ov = (k) => (d[0] === k[0] && d[1] === k[1] ? 0.09 : 0.035);
        const x0 = o.x - ov([-1, 0]), x1 = o.x + o.w + ov([1, 0]), z0 = o.y - ov([0, -1]), z1 = o.y + o.h + ov([0, 1]);
        // VA-01R2: pitched standing-seam roof, ridge along the row (benchmark plate 01), gable ends closed
        Rf.set({ tint: [0.08, 0.28, 0.29], base: y - 1, aoH: 0.1, aoMin: 1 }).box((x0 + x1) / 2, y - 0.01, (z0 + z1) / 2, x1 - x0, 0.04, z1 - z0, 0.006);
        { const rise = 0.39, alongX = d[0] === 0, yt = y + 0.01;
          const slope = (p, q, r, t) => { const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (n[1] < 0) n = n.map((k) => -k); const l = Math.hypot(...n) || 1; Rf.quad(p, q, r, t, n.map((k) => k / l));
            this.standingSeam(Tr,p,q,r,t);
          };
          if (alongX) { const zm = (z0 + z1) / 2, R0 = [x0, yt + rise, zm], R1 = [x1, yt + rise, zm];
            slope([x0, yt, z0], [x1, yt, z0], R1, R0); slope([x1, yt, z1], [x0, yt, z1], R0, R1);
            Rf.tri([x0, yt, z0], [x0, yt, z1], R0, [-1, 0, 0]); Rf.tri([x1, yt, z1], [x1, yt, z0], R1, [1, 0, 0]); }
          else { const xm = (x0 + x1) / 2, R0 = [xm, yt + rise, z0], R1 = [xm, yt + rise, z1];
            slope([x0, yt, z1], [x0, yt, z0], R0, R1); slope([x1, yt, z0], [x1, yt, z1], R1, R0);
            Rf.tri([x1, yt, z0], [x0, yt, z0], R0, [0, 0, -1]); Rf.tri([x0, yt, z1], [x1, yt, z1], R1, [0, 0, 1]); } }
        const mx=(x0+x1)/2, mz=(z0+z1)/2;
        Tr.set({tint:[0.29,0.46,0.45]}).box(mx,y+0.412,mz,d[0]?0.16:o.w,0.072,d[0]?o.h:0.16,0);
        // Folded eaves, a copper drip edge and a deep fascia create a
        // continuous shadow line along the service face of each run.
        const run=d[0]?o.h:o.w, depth=d[0]?o.w:o.h;
        const edge=(out,h,w,b,tint)=>Tr.set({tint}).box(mx+d[0]*(depth/2+out),y+h,
          mz+d[1]*(depth/2+out),d[0]?w:run,b,d[0]?run:w,0);
        edge(.113,-.01,.26,.057,[.024,.118,.13]);
        edge(.239,.017,.025,.05,[.85,.44,.175]);
        edge(.235,-.048,.033,.075,[.08,.25,.23]);
        this.lightwell(Tr,o,mx,mz,y,d);
        // A raised lantern on the first bay of a run. Stepped ridge
        // flashing and a recessed ribbon of glass break up long rooflines.
        if(!ends.has(d[0]?o.y:o.x)){
          const length=(d[0]?o.h:o.w)*.77;
          const cap=(h,l,w,b,tint)=>Tr.set({tint}).box(mx,y+h,mz,d[0]?w:l,b,d[0]?l:w,0);
          cap(.466,length,.38,.236,[.054,.105,.099]);
          cap(.51,length-.09,.392,.112,[.45,.74,.81]);
          cap(.602,length+.09,.51,.064,this.palette(f));
          cap(.636,length+.04,.43,.026,[.76,.51,.22]);
        }
        // End-wall masonry returns, projecting coping and recessed louvres.
        for(const sign of [-1,1]){
          const tx=d[0]?0:sign, tz=d[0]?sign:0;
          const ux=mx+tx*(o.w/2+0.058), uz=mz+tz*(o.h/2+0.058);
          const start=d[0]?o.y:o.x;
          if (sign<0 ? ends.has(start) : starts.has(start+(d[0]?o.h:o.w))) continue;
          const span=d[0]?o.w:o.h;
          const end=(a,h,w,b,depth,tint)=>Tr.set({tint}).box(ux+a*Math.abs(tz),base+h,uz+a*Math.abs(tx),
            tx?depth:w,b,tx?w:depth,0);
          end(0,0.105,span,0.21,0.13,[0.25,0.17,0.11]);
          for(const side of [-1,1]) end(side*(span/2-0.09),0.69,0.13,1.18,0.135,[0.91,0.76,0.52]);
          for(let n=0;n<5;n++) end(0,0.85+n*0.064,0.46,0.041,0.12,[0.026,0.042,0.043]);
        }
        const fx = o.x + o.w / 2 + d[0] * (o.w / 2 + 0.09), fz = o.y + o.h / 2 + d[1] * (o.h / 2 + 0.09), al = d[0] ? o.h + 0.1 : o.w + 0.1;
        Tr.set({ tint: [0.13, 0.3, 0.35], base: y - 1, aoMin: 1 }).box(fx, y - 0.02, fz, d[0] ? 0.035 : al, 0.12, d[0] ? al : 0.035, 0.006);
        Gt.set({ tint: [0.86, 0.88, 0.89], base: y - 1, aoMin: 1 }).bar(fx + d[0] * 0.04 - (d[1] ? al / 2 : 0), fz + d[1] * 0.04 - (d[0] ? al / 2 : 0), fx + d[0] * 0.04 + (d[1] ? al / 2 : 0), fz + d[1] * 0.04 + (d[0] ? al / 2 : 0), y - 0.05, 0.032, 6);
        // Gooseneck architectural wall sconce every 2nd drive-up unit for warm dusk/night readability
        if (o.access === 'drive' && (o.num % 2 === 0)) {
          const sx = o.x + o.w / 2 + d[0] * (o.w / 2 + 0.14), sz = o.y + o.h / 2 + d[1] * (o.h / 2 + 0.14);
          Tr.set({ tint: [0.06, 0.09, 0.10], base }).box(sx - d[0] * 0.05, base + H - 0.04, sz - d[1] * 0.05, d[0] ? 0.12 : 0.04, 0.04, d[0] ? 0.04 : 0.12, 0);
          Tr.set({ tint: [0.09, 0.14, 0.15], base }).cyl(sx, sz, base + H - 0.09, base + H - 0.03, 0.085, 0.045, 7);
          Lm.set({ tint: [1.0, 0.86, 0.58], base, aoMin: 1 }).cyl(sx, sz, base + H - 0.13, base + H - 0.085, 0.045, 0.052, 6);
        }
        // Low-profile galvanized rooftop turbine vent on alternate bays
        if ((o.num % 3 === 1)) {
          Gt.set({ tint: [0.76, 0.79, 0.81], base: y, aoMin: 0.85 }).cyl(mx, mz, y + 0.41, y + 0.54, 0.085, 0.095, 8);
          Tr.set({ tint: [0.16, 0.22, 0.24], base: y, aoMin: 0.9 }).cyl(mx, mz, y + 0.54, y + 0.59, 0.105, 0.05, 8);
        }
        // Protective safety-yellow corner bollards at row ends on the drive face
        for (const sign of [-1, 1]) {
          const start = d[0] ? o.y : o.x;
          if (sign < 0 ? ends.has(start) : starts.has(start + (d[0] ? o.h : o.w))) continue;
          const tx = d[0] ? 0 : sign, tz = d[0] ? sign : 0;
          const bx = o.x + o.w / 2 + d[0] * (o.w / 2 + 0.16) + tx * (o.w / 2 + 0.08);
          const bz = o.y + o.h / 2 + d[1] * (o.h / 2 + 0.16) + tz * (o.h / 2 + 0.08);
          Tr.set({ tint: [0.92, 0.70, 0.12], base, aoH: 0.2, aoMin: 0.65 }).cyl(bx, bz, base, base + 0.48, 0.048, 0.046, 8);
          Tr.set({ tint: [0.12, 0.14, 0.16], base, aoMin: 0.85 }).cyl(bx, bz, base + 0.48, base + 0.53, 0.05, 0.036, 8);
        }
      }
      const rg = new THREE.Group(); rg.userData.units = new Set(units.map((u) => u.id));
      for (const [b, m] of [[Sh, 'block'], [Rf, 'roofTop'], [Tr, 'coping'], [Gt, 'galv'], [Lm, 'lamp']]) if (!b.empty()) { const mesh = new THREE.Mesh(b.geometry(), this.m[m]); mesh.castShadow = m !== 'lamp'; mesh.receiveShadow = true; rg.add(mesh); }
      g.add(rg); this.rowMeshes.push(rg);
    }
    // VA-01R2: the office gets a teal hip roof in the exterior view (benchmark plate 01); selecting it cuts the roof
    // away like a storage row, so the shop floor stays inspectable. The front overhang stays short to keep the sign clear.
    for (const o of R.sim.objs('office')) {
      if (o.cstate === 'construction') continue;
      const Rf=new Builder(true), Tr=new Builder(true), x=o.x+o.w/2, span=o.w/2+0.16;
      const back=o.y-0.16, street=o.y+o.h+0.31;
      for(const side of [-1,1]){
        const end=x+side*span, len=Math.hypot(span,1.18);
        const roof=[[end,1.98,street],[end,1.98,back],[x,3.16,back],[x,3.16,street]];
        Rf.set({tint:[0.095,0.27,0.26],aoMin:1}).quad(...roof,[side*1.18/len,span/len,0]);
        this.standingSeam(Tr,...roof);
        Tr.set({tint:[0.055,0.14,0.15]}).box(end,1.93,(street+back)/2,0.09,0.16,street-back,0.009);
      }
      let clockFace;
      if(street-back>2.4){
        // Raised ridge monitor. Copper flashings, recessed louvers and
        // overhanging hip cap share the office roof batch and cutaway.
        const z=(street+back)/2, copper=[.67,.33,.14], iron=[.035,.091,.085];
        const course=(y,w,h,d,tint)=>Tr.set({tint}).box(x,y,z,w,h,d,0);
        course(3.07,1.18,.31,1.05,iron);
        course(3.24,1.25,.08,1.13,copper);
        // A station clock is the office landmark. Its dial follows site
        // time, even on a held minute, without extra lights or timers.
        const face=new THREE.Group();
        const dial=new Builder(true);
        const brick=[.46,.152,.073], ivory=[1,.86,.55];
        course(3.87,1.13,1.29,1.11,brick);
        for(const a of [-1,1])for(const b of [-1,1])
          Tr.set({tint:ivory}).box(x+.563*a,3.86,z+.536*b,.107,1.32,.103,0);
        course(4.49,1.37,.12,1.36,iron);
        course(4.589,1.46,.08,1.46,copper);
        for(const a of [-1,1]){
          Tr.set({tint:this.palette()}).tri([x,5.22,z],[x-.73,4.62,z+a*.73],[x+.73,4.62,z+a*.73],[0,.77,a*.636]);
          Tr.tri([x,5.22,z],[x+a*.73,4.62,z-.73],[x+a*.73,4.62,z+.73],[a*.636,.77,0]);
        }
        course(5.22,.105,.31,.105,copper);
        const point=(i,r)=>[r*Math.sin(i*Math.PI/6),r*Math.cos(i*Math.PI/6),.01];
        for(let i=0;i<12;i++){
          dial.set({tint:ivory}).tri([0,0,.01],point(i,.467),point(i+1,.467),[0,0,1]);
          const [a,b]=point(i,.379);dial.set({tint:iron}).box(a,b,.02,.057,.057,.013,0);
        }
        face.add(new THREE.Mesh(dial.geometry(),this.m.paint));
        const hand=(length,depth)=>{
          const geo=new Builder(true).set({tint:iron}).box(0,length*.41,depth,.049,length,.023,0).geometry();
          const m=new THREE.Mesh(geo,this.m.paint);face.add(m);return m;
        };
        this.dials.push([hand(.264,.046),hand(.393,.072)]);
        face.position.set(x,3.87,z+.565);
        face.rotation.y=.0;
        clockFace=face;
        for(const side of [-1,1]){
          const edge=x+side*span;
          Tr.set({tint:copper}).box(edge,1.97,z,.096,.046,street-back,.005);
          for(let i=0;i<5;i++)
            Tr.set({tint:iron}).box(edge,1.84,back+.26+(street-back-.52)*i/4,.125,.18,.062,0);
        }
      }
      Tr.set({tint:[0.23,0.42,0.43]}).box(x,3.18,(street+back)/2,0.19,0.095,street-back,0.027);
      Tr.set({tint:[0.79,0.65,0.48]}).tri([x-span,1.98,back],[x+span,1.98,back],[x,3.16,back],[0,0,-1]);
      const rg = new THREE.Group(); rg.userData.units = new Set([o.id]); rg.userData.officeRow = true; if(clockFace)rg.add(clockFace); this.storefront(o, rg, o.door.dir);
      if (o.door.dir[1] !== 1) this.storefront(o, rg, [0,1], true);
      for (const [b, m] of [[Rf, 'roofTop'], [Tr, 'coping']]) { const mesh = new THREE.Mesh(b.geometry(), this.m[m]); mesh.castShadow = true; mesh.receiveShadow = true; rg.add(mesh); }
      g.add(rg); this.rowMeshes.push(rg);
    }
    this.group.add(g); this.extRows = g;
  }
  // First person only: a small status lamp on each door hood (same color as the overhead status band, which would
  // float above the roofline at eye level).
  buildStatusLamps() {
    const R = this.r, list = R.anim.filter((a) => a.k === 'unitStatus'); this.statusList = list; if (!list.length) return;
    const geo = new Builder(true).box(0, 0, 0, 0.06, 0.035, 0.02, 0.006).geometry(); geo.deleteAttribute('color');
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), list.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    list.forEach((A, i) => {
      const o = A.o, d = o.dir, side = [-d[1], d[0]], H = o.access === 'drive' ? 1.25 : 1.05, hd = H * 0.74, along = d[0] ? o.h : o.w;
      const x = o.x + o.w / 2 + d[0] * (o.w / 2 + 0.08) + side[0] * (along * 0.39 - 0.06), z = o.y + o.h / 2 + d[1] * (o.h / 2 + 0.08) + side[1] * (along * 0.39 - 0.06);
      q.setFromEuler(e.set(0, Math.atan2(d[0], d[1]), 0)); const pos = new THREE.Vector3(x, (o.f || 0) * FLOOR_H + hd + 0.115, z); m.compose(pos, q, new THREE.Vector3(1, 1, 1)); mesh.setMatrixAt(i, m); (this.lampAt ||= [])[i] = { m: m.clone(), pos, hid: false };
    });
    mesh.userData.fpOnly = true; mesh.visible = false; mesh.frustumCulled = false; this.group.add(mesh); this.extra.push(mesh); this.statusLamps = mesh; this.syncStatus(true);
  }
  syncStatus(force) {
    const R = this.r, fp = !!R.fpCam; if (!this.statusList) return;
    if (force || fp !== this.fpState) { this.fpState = fp; for (const A of this.statusList) A.mesh.layers.set(fp ? HIDDEN_LAYER : 0); }
    if (!this.statusLamps) return; let dirty = false; const c = this._c ||= new THREE.Color();
    this.statusList.forEach((A, i) => { const mat = A.mesh.material; if (force || A._pm !== mat) { A._pm = mat; c.copy(mat.color).multiplyScalar(1.6); this.statusLamps.setColorAt(i, c); dirty = true; } });
    if (dirty && this.statusLamps.instanceColor) this.statusLamps.instanceColor.needsUpdate = true;
    // a lamp right at the lens (standing in that doorway) is not drawn, so it never fills the view
    if (fp && this.lampAt) {
      const cp = R.fpCam.getWorldPosition(this.tmpV3 || (this.tmpV3 = new THREE.Vector3())); let moved = false;
      for (let i = 0; i < this.lampAt.length; i++) { const L = this.lampAt[i]; if (!L) continue; const hid = L.pos.distanceToSquared(cp) < 0.6 * 0.6; if (hid === L.hid) continue; L.hid = hid; this.statusLamps.setMatrixAt(i, hid ? (this._zero ||= new THREE.Matrix4().makeScale(0, 0, 0)) : L.m); moved = true; }
      if (moved) this.statusLamps.instanceMatrix.needsUpdate = true;
    }
  }
  // VA-01R2: planted beds where lawn meets a building (mulch, shrubs and a few flowering plants), and painted stall
  // lines in parking. Lawn is never a walking or driving surface (data.js PED/VEH ground), so beds block no route;
  // paint is flat. Deterministic per cell, so a rebuild never reshuffles the planting.
  buildPlanting() {
    const R = this.r, s = R.sim.s, W = s.W, H = s.H, gr = s.ground; if (!gr || !this.shrubGeo) return;
    const occ = new Uint8Array(W * H), bld = new Uint8Array(W * H);
    for (const o of Object.values(s.objects)) { if (o.x == null || o.y == null) continue; for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) if (x >= 0 && y >= 0 && x < W && y < H) { occ[y * W + x] = 1; if (o.type === 'unit' || o.type === 'office' || o.type === 'shell') bld[y * W + x] = 1; } }
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : gr[y * W + x]);
    const hash = (x, y, k) => { let h = Math.imul(x * 73856093 ^ y * 19349663 ^ k * 83492791, 0x27d4eb2d); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
    const entrance = R.sim.objs('gate').find(o=>o.axis==='h' && o.out?.[1]===1 && o.cstate==='operating');
    const lane = entrance && R.sim.D.security.gateLanes.get(entrance.id)?.[0]?.row;
    const beds = [], M = new Builder(true), Pt = new Builder(true);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (at(x, y) !== G.GRASS || occ[y * W + x]) continue;
      let near = false; for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && bld[yy * W + xx]) { near = true; break; } }
      // Return the planting along the drive only on clear turf.
      if (!near && (at(x+1,y)===G.PARKING||at(x-1,y)===G.PARKING) && hash(x,y,4)<.55) near=true;
      if (this.starterFront && y===29 && x>=3 && x<=8) near=true;
      // Repeat small drifts on the far side of the entrance planting,
      // skipping every occupied or paved square, even after expansion.
      if(!near && lane?.length && x===lane[0].x+lane.length+1 && y>lane[0].y &&
          y<=lane[0].y+5 && hash(x,y,6)>.24)near=true;
      if (!near && !(lane?.length && x===lane[0].x+lane.length && y>lane[0].y && y<=lane[0].y+5)) continue;
      beds.push([x, y]); if (!this.refined) M.set({ tint: [0.36, 0.26, 0.19], base: 0, aoMin: 0.9 }).box(x + 0.5, 0.012, y + 0.5, 1, 0.024, 1, 0);
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (at(x, y) !== G.PARKING) continue;
      const vert = at(x, y - 1) === G.ASPHALT || at(x, y + 1) === G.ASPHALT || at(x, y - 1) === G.STREET || at(x, y + 1) === G.STREET;
      Pt.set({ tint: [0.95, 0.95, 0.92], base: 0, aoMin: 1 });
      if (vert) { Pt.box(x + 0.02, 0.008, y + 0.5, 0.04, 0.006, 0.86, 0); if (at(x + 1, y) !== G.PARKING) Pt.box(x + 0.98, 0.008, y + 0.5, 0.04, 0.006, 0.86, 0); }
      else { Pt.box(x + 0.5, 0.008, y + 0.02, 0.86, 0.006, 0.04, 0); if (at(x, y + 1) !== G.PARKING) Pt.box(x + 0.5, 0.008, y + 0.98, 0.86, 0.006, 0.04, 0); }
    }
    // Gold safety bollards at the ends of building rows that face a drive aisle, and dashed lane lines down long aisles.
    const drive = (v) => v === G.ASPHALT || v === G.LOADING, isB = (x, y) => x >= 0 && y >= 0 && x < W && y < H && bld[y * W + x] === 1, bol = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!isB(x, y)) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!drive(at(x + dx, y + dy)) || occ[(y + dy) * W + x + dx]) continue;
        for (const s2 of [1, -1]) { const px = dy ? s2 : 0, py = dx ? s2 : 0; if (!isB(x + px, y + py)) bol.push([x + 0.5 + dx * 0.62 + px * 0.42, y + 0.5 + dy * 0.62 + py * 0.42]); }
      }
    }
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (at(x, y) !== G.ASPHALT || occ[y * W + x]) continue;
      const hz = at(x - 1, y) === G.ASPHALT && at(x + 1, y) === G.ASPHALT && at(x, y - 1) !== G.ASPHALT && at(x, y + 1) !== G.ASPHALT;
      const vt = at(x, y - 1) === G.ASPHALT && at(x, y + 1) === G.ASPHALT && at(x - 1, y) !== G.ASPHALT && at(x + 1, y) !== G.ASPHALT;
      Pt.set({ tint: [0.93, 0.92, 0.86], base: 0, aoMin: 1 });
      if (hz) Pt.box(x + 0.5, 0.008, y + 0.5, 0.42, 0.006, 0.035, 0); else if (vt) Pt.box(x + 0.5, 0.008, y + 0.5, 0.035, 0.006, 0.42, 0);
    }
    // Flush drain grates break up wide drive lanes without occupying a cell.
    for(let y=2;y<H-2;y+=5) for(let x=1;x<W-1;x++){
      if (at(x,y)!==G.ASPHALT || at(x-1,y)!==G.GRASS || at(x+1,y)!==G.ASPHALT || occ[y*W+x]) continue;
      Pt.set({tint:[0.044,0.047,0.05]}).box(x+0.32,0.01,y+0.5,0.38,0.008,0.48,0);
      Pt.set({tint:[0.25,0.25,0.23]});
      for(let k=0;k<9;k++) Pt.box(x+0.32,0.017,y+0.3+k*0.05,0.36,0.007,0.018,0);
    }
    const g = new THREE.Group();
    if (bol.length) {
      const bg = (this.bollardGeo ||= new THREE.CylinderGeometry(0.035, 0.035, 0.3, 8).translate(0, 0.15, 0)), bm = (this.bollardMat ||= new THREE.MeshStandardMaterial({ color: 0xd6ab4b, roughness: 0.45, metalness: 0.2 }));
      const mesh = new THREE.InstancedMesh(bg, bm, bol.length), m4 = new THREE.Matrix4();
      bol.forEach(([bx, bz], i) => mesh.setMatrixAt(i, m4.makeTranslation(bx, 0, bz))); mesh.castShadow = true; g.add(mesh);
    }
    if (this.refined) { this.plantBeds(beds, g, at, hash); beds.length = 0; }
    // Edged beds on unused lawn only. Low keeps a small evergreen mass
    // and the parking/entrance details without alpha-tested leaf sprays.
    for(const [x,y] of beds){
      for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
        if(at(x+dx,y+dz)===G.GRASS)continue;
        M.set({tint:[.68,.61,.48]}).box(x+.5+dx*.46,.057,y+.5+dz*.46,dx?.08:1,.114,dz?.08:1,0);
      }
      const u=hash(x,y,9);
      // Ornamental grasses and paired lavender spikes on the sunny edge.
      if(u<.67){
        for(let i=0;i<3;i++){
          const a=x+.16+i*.16,b=y+.73+hash(x,y,i)*.12,h=.16+.23*hash(x,y,i+22);
          M.set({tint:[.29,.49,.125]}).cyl(a,b,.02,h,.099,.025,5,false);
          M.set({tint:i===1?[.99,.55,.16]:[.65,.34,.77]}).cyl(a,b,h-.04,h+.106,.058,.015,5);
        }
      }
      // Small upright garden trees in clear beds. No footprint on paths.
      if(u>.62 && !occ[y*W+x] && (y!==29 || !this.starterFront)){
        const h=.78+.49*hash(x,y,11);
        M.set({tint:[.28,.135,.08]}).cyl(x+.5,y+.5,.02,h,.059,.035,6);
        for(let k=0;k<3;k++){
          const a=x+.32+k*.18,z=y+.41+k%2*.17,t=h-.26+.16*(k%2);
          M.set({tint:k===1?[.54,.64,.106]:[.14,.38,.083]}).cyl(a,z,t,t+.28,.155,.27,6,false).cyl(a,z,t+.28,t+.56,.27,.095,6);
        }
      }
      const px=x+.31+.38*u,pz=y+.34+.32*hash(x,y,8);
      M.set({tint:[.05+.08*u,.19+.15*u,.085],aoMin:.48})
        .cyl(px,pz,.025,.18+.19*u,.26,.14,7);
      M.set({tint:[.18,.35,.105]}).cyl(px,pz,.18+.19*u,.26+.19*u,.146,.055,7);
      for(let j=0;j<3;j++){
        const tint=j===1?[.98,.54,.18]:[.97,.83,.54];
        M.set({tint,aoMin:1}).box(px-.13+.1*j,.226+.19*u,pz+.09,.057,.065,.057,0);
      }
    }
    if (!M.empty()) { const m = new THREE.Mesh(M.geometry(), this.m.fabric); m.receiveShadow = true; g.add(m); }
    // Stone caps flank the actual sliding leaf, clear of the reader.
    if (lane?.length) {
      const left=lane[0].x, right=left+lane.length, z=lane[0].y+1;
      for (const x of [left,right]) {
        if(this.starterFront) {
          Pt.set({tint:[0.18,0.13,0.09]}).box(x,0.16,z,0.39,0.32,0.39,0);
          Pt.set({tint:[0.89,0.75,0.54]}).box(x,0.34,z,0.43,0.06,0.43,0);
          for(const a of [-1,1]) for(const b of [-1,1])
            Pt.set({tint:[0.018,0.023,0.025]}).box(x+a*0.093,1.53,z+b*0.093,0.027,0.22,0.027,0);
        }
        for (let n=0;n<9;n++) Pt.set({tint:[0.64,0.48,0.31]}).box(x,0.075+n*0.15,z,0.29,0.142,0.29,0);
        Pt.set({tint:[0.035,0.053,0.062]}).box(x,1.39,z,0.36,0.09,0.36,0.014)
          .box(x,1.66,z,0.23,0.05,0.23,0.009);
        Pt.set({tint:[2.4,1.48,0.48]}).box(x,1.53,z,0.175,0.22,0.175,0.015);
      }
      for (let x=left;x<right;x++) if (drive(at(x,z+1))) {
        Pt.set({tint:[0.86,0.63,0.23]}).box(x+0.5,0.009,z+1.2,0.96,0.007,0.108,0);
      }
    }
    if(this.starterFront && this.brand && R.sim.objs('office').some(o=>o.x===4&&o.y===23&&o.cstate==='operating') && entrance?.x===10 &&
        [5,6,7,8].every(x=>at(x,29)===G.GRASS && !occ[29*W+x])) {
      // Low freestanding sign in the planted strip. Its face reuses the office logotype.
      const course=(color,y,w,h,d)=>Pt.set({tint:color}).box(6.72,y,29.57,w,h,d,0);
      course([0.22,0.15,0.10],0.15,2.95,0.30,0.55);
      course([0.9,0.74,0.53],0.71,2.75,0.84,0.33);
      course([0.054,0.14,0.14],1.15,2.92,0.09,0.44);
      const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.39,0.62),this.brand);
      sign.position.set(6.72,0.72,29.745); g.add(sign);
    }
    // Layered evergreens restricted to existing planted beds.
    for(const [x,z] of beds)if(hash(x,z,83)<.24){
      const h=.9+hash(x,z,122)*.72;
      Pt.set({tint:[.18,.079,.036]}).cyl(x+.5,z+.5,0,h*.51,.058,.048,6);
      for(let i=0;i<3;i++)Pt.set({tint:[[.017,.105,.066],[.038,.195,.109],[.098,.302,.127]][i]})
        .cyl(x+.5,z+.5,h*(.21+i*.21),h*(.69+i*.21),.314-i*.063,.011,7);
    }
    if (!Pt.empty()) { const m = new THREE.Mesh(Pt.geometry(), this.m.paint); m.receiveShadow = true; g.add(m); }
    if (beds.length) {
      const n = beds.length * 3, mesh = new THREE.InstancedMesh(this.shrubGeo, this.plantMat ||= new THREE.MeshLambertMaterial({alphaTest:0.49,map:this.leaves}), n);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); let i = 0;
      const greens = [0x83a851, 0xb9bf63, 0x518759], blooms = [0xd8607a, 0xe59a3a, 0xc94f8a, 0xf0c64a];
      for (const [x, y] of beds) for (let k = 0; k < 3; k++) {
        const r = hash(x, y, k), bloom = hash(x, y, k + 13) < 0.3;
        const sc = this.starterFront ? (bloom ? 0.23 : 0.42) + 0.26*r : 0.32 + hash(x,y,k+7)*0.29;
        m.compose(new THREE.Vector3(x + 0.2 + hash(x, y, k + 3) * 0.6, sc * 0.45, y + 0.2 + hash(x, y, k + 5) * 0.6), q.setFromEuler(e.set(0, r * 6.28, 0)), new THREE.Vector3(sc, sc * (this.starterFront ? (bloom?.67:.77)+.68*hash(x,y,k+16) : bloom ? 0.7 : 0.9), sc));
        mesh.setMatrixAt(i, m); c.setHex(bloom ? blooms[Math.floor(r * 4)] : greens[Math.floor(r * 3)]); mesh.setColorAt(i++, c);
      }
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.userData.foliage=true; g.add(mesh);
    }
    g.userData.garden=true; this.group.add(g); this.extra.push(g);
  }
  // Rebuild floor batches on tenancy or placement changes, never for a visit alone.
  buildContents(force) {
    const R = this.r, s = R.sim.s, units = Object.values(s.objects).filter((o) => o.type === 'unit' && o.cstate !== 'construction' && o.commercial === 'occupied' && o.dir);
    const key = units.map(o => {
      const l=s.leases?.[o.lease];
      return [o.id,o.x,o.y,o.f||0,o.w,o.h,o.dir,o.size,o.lease,l?.tenant,
        s.tenants?.[l?.tenant]?.accountId,JSON.stringify(l?.connection?.room)].join(':');
    }).join(',');
    if (!force && key === this.contentsKey) return; this.contentsKey = key;
    if (this.contents) { for (const g of this.contents) { this.group.remove(g); g.traverse((c) => c.geometry && c.geometry.dispose()); this.extra = this.extra.filter((x) => x !== g); } }
    this.contents = [];
    const byFloor = new Map();
    for (const o of units) {
      const f = o.f || 0; if (!byFloor.has(f)) byFloor.set(f, new Builder(true)); const B = byFloor.get(f), base = f * FLOOR_H + 0.02, d = o.dir;
      // local frame: u runs along the door wall, v runs from the back wall (0) toward the door (depth)
      const along = d[0] ? o.h : o.w, depth = d[0] ? o.w : o.h, cx = o.x + o.w / 2, cz = o.y + o.h / 2;
      const at = (u, v) => { const lu = u - along / 2, lv = -depth / 2 + v; return d[0] ? [cx + lv * d[0], cz + lu * -d[0]] : [cx + lu * d[1], cz + lv * d[1]]; };
      const box = (u, v, y, su, sv, sy, tint) => { const [x, z] = at(u, v); B.set({ tint, base, aoH: 0.5, aoMin: 0.55 }).box(x, base + y + sy / 2, z, d[0] ? sv : su, sy, d[0] ? su : sv, 0.012); };
      const load=R.sim.tenantBelongings?.(o);
      if(!load) continue;
      const {box:layout,plan,p}=load, cw=along/layout.cols, ch=depth*.84/layout.rows;
      const kit={'Blue kit':[.14,.34,.72],'Key kit':[.66,.32,.11],'Art kit':[.5,.26,.53],'Day kit':[.18,.48,.35]};
      const colors=[[.47,.31,.2],[.52,.69,.71],kit[p.kit],[.69,.5,.32]];
      layout.items.forEach((item,i)=>{
        const {at:cell,turn}=plan[i], w=turn?1:item.w, h=turn?item.w:1;
        const x=(cell%layout.cols+w/2)*cw, z=(Math.floor(cell/layout.cols)+h/2)*ch;
        const width=Math.min(.46,cw*.78)*w, length=Math.min(.42,ch*.8)*h;
        if(item.name==='Desk') {
          box(x,z,.36,width,length,.05,colors[i]);
          for(const side of [-1,1]) box(x+side*width*.4,z,0,width*.1,length,.36,colors[i]);
        } else {
          const height=[.39,.48,.22,.31][i];
          // Wooden pallet slat base under primary box stack so open unit bays read with authentic interior craft
          if (i === 0) {
            box(x, z, 0, width * 1.08, length * 1.08, 0.045, [0.58, 0.43, 0.26]);
            box(x, z, 0.045, width, length, height * 0.72, [0.74, 0.56, 0.36]);
            box(x, z, 0.045 + height * 0.72, width * 0.84, length * 0.84, height * 0.52, colors[i]);
            box(x, z, 0.045 + height * 1.24, width * 0.85, length * 0.16, 0.014, [0.88, 0.78, 0.58]);
          } else {
            box(x,z,0,width,length,height,colors[i]);
            box(x,z,height,width*.99,length*.99,.025,[.82,.75,.62]);
            if(i===1) box(x,z,height+.025,width*.72,length*.72,.18,[.74,.56,.36]);
            if(i===3) box(x,z,height+.025,width*.12,length,.014,[.25,.27,.29]);
          }
        }
      });
    }
    for (const [f, B] of byFloor) { if (B.empty()) continue; const mesh = new THREE.Mesh(B.geometry(), this.m.fabric); mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.f = f; this.group.add(mesh); this.extra.push(mesh); this.contents.push(mesh); }
  }
  // Concrete curbs wherever a drive surface meets a walk or planted edge (street to sidewalk, lot to grass),
  // and a granite-gray kerb at the street. Purely visual edges along the existing plan; no new collision.
  buildCurbs() {
    const R = this.r, s = R.sim.s, W = s.W, H = s.H, gr = s.ground, B = new Builder(true), drive = new Set([G.ASPHALT, G.STREET, G.LOADING, G.PARKING]);
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : gr[y * W + x]);
    const bevel=this.starterFront ? 0 : 0.012;
    const curb = (x0, z0, x1, z1, street) => { const h = street ? 0.05 : 0.04, t = 0.07; B.set({ tint: street ? [0.78, 0.78, 0.76] : [0.88, 0.86, 0.82], base: 0, aoH: 0.05, aoMin: 0.7 }).box((x0 + x1) / 2, h / 2, (z0 + z1) / 2, Math.max(t, Math.abs(x1 - x0)), h, Math.max(t, Math.abs(z1 - z0)), bevel); };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const a = at(x, y); if (!drive.has(a)) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const b = at(x + dx, y + dy); if (b < 0 || drive.has(b) || b === G.CONCRETE && a !== G.STREET) continue;
        const street = a === G.STREET; const ex = x + 0.5 + dx * 0.5, ez = y + 0.5 + dy * 0.5;
        if (dx) curb(ex + dx * 0.035, ez - 0.5, ex + dx * 0.035, ez + 0.5, street); else curb(ex - 0.5, ez + dy * 0.035, ex + 0.5, ez + dy * 0.035, street);
      }
    }
    if (this.starterFront) {
      // Flush road paint, saw cuts and channel drain. Never paint over a rebuilt cell.
      const stripe=(x,z,w,d,tint,y=0.013)=>B.set({tint,aoMin:1}).quad(
        [x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],[0,1,0]);
      const chalk=[0.93,0.86,0.66], tar=[0.055,0.052,0.044];
      const gate=R.sim.objs('gate').find(o=>o.x===10&&o.y===23&&o.w===3&&o.cstate==='operating');
      if(gate) {
        for(let z=18;z<30;z++) {
          if(at(11,z)!==G.ASPHALT || gate.lanes!=='two-way') continue;
          if(z!==23 && z!==25) stripe(11.5,z+0.5,0.045,0.6,chalk);
          for(const x of [10,12]) if(at(x,z)===G.ASPHALT) {
            stripe(x===10?10.12:12.88,z+0.5,0.046,1,chalk);
            if(z===26) {
              stripe(x+0.5,z+0.5,0.62,0.32,tar);
              for(let i=-5;i<=5;i++) stripe(x+0.5+i*0.054,z+0.5,0.024,0.28,[0.27,0.25,0.23],0.016);
            }
          }
        }
        for(const z of [19,28]) if(at(12,z)===G.ASPHALT && gate.inSide==='right' && gate.lanes==='two-way') {
          stripe(12.2,z+0.62,0.105,0.52,chalk);
          B.set({tint:chalk,aoMin:1}).tri([11.94,0.013,z+0.39],[12.46,0.013,z+0.39],[12.2,0.013,z+0.1],[0,1,0]);
        }
      }
      for(let x=3;x<=8;x++) for(let z=27;z<=28;z++) if(at(x,z)===G.CONCRETE) {
        stripe(x+0.02,z+0.5,0.018,1,[0.29,0.26,0.21]);
        stripe(x+0.5,z+0.02,1,0.018,[0.29,0.26,0.21]);
      }
      for(const o of R.sim.objs('unit')) if(o.x===8 && o.w===2 && o.dir?.[0]===1 && !o.f && at(10,o.y)===G.ASPHALT) {
        stripe(10.19,o.y+0.5,0.34,0.983,[0.52,0.44,0.34],0.006);
        stripe(10.36,o.y+0.5,0.022,0.99,tar,0.008);
      }
    }
    if (B.empty()) return; const mesh = new THREE.Mesh(B.geometry(), this.m.slab); mesh.receiveShadow = true; mesh.castShadow = false; mesh.userData.f = 0; this.group.add(mesh); this.extra.push(mesh);
  }
  // Climate buildings: parapet coping, rooftop units with fan grilles, skylights and a roof hatch (exterior view).
  // Ground-only pools from actual wall fixtures. A single blended batch, no
  // extra shadow maps. Leave management floors and the Low tier clear.
  buildSpill(){
    const R=this.r, coords=[], uv=[];
    const pool=(x,z,dx,dz,width,depth)=>{
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        const a=(u-0.5)*width;
        coords.push(x+dx*v*depth-dz*a,0.019,z+dz*v*depth+dx*a);
        uv.push(u,v);
      }
    };
    for(const o of Object.values(R.sim.s.objects)){
      if(o.cstate==='construction'||o.f>0) continue;
      if(o.type==='office'){
        pool(o.x+o.w/2,o.y+o.h,0,1,o.w,1.67);
        const [x,z]=o.door.dir;
        if(z!==1)pool(o.x+o.w/2+x*o.w/2,o.y+o.h/2+z*o.h/2,x,z,2.1,1.35);
      } else if(o.type==='unit' && o.access==='drive' && o.dir){
        const [x,z]=o.dir;
        pool(o.x+o.w/2+x*o.w/2,o.y+o.h/2+z*o.h/2,x,z,Math.min(2,x?o.h:o.w),1.15);
      } else if(o.type==='door' && o.kind!=='std' && o.dir){
        const [x,z]=o.dir;
        pool(o.x+0.5+x/2,o.y+0.5+z/2,x,z,1.85,1.45);
      }
    }
    if(!coords.length)return;
    if(!this.spill){
      const c=document.createElement('canvas');c.width=c.height=64;
      const ctx=c.getContext('2d'), glow=ctx.createRadialGradient(32,59,0,32,59,32);
      glow.addColorStop(0,'#ffb454');glow.addColorStop(0.46,'rgba(255,162,58,0.54)');glow.addColorStop(1,'rgba(255,166,75,0)');
      ctx.scale(1,1.8);ctx.translate(0,-26);ctx.fillStyle=glow;ctx.fillRect(0,0,64,80);
      const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
      this.spill=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false});
      this.spill.forceSinglePass=true;
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const mesh=new THREE.Mesh(geo,this.spill);mesh.userData.roofs=true;mesh.userData.lowDrop=true;
    this.group.add(mesh);this.extra.push(mesh);
  }
  buildRooftops() {
    const R = this.r, B = new Builder(true), C2 = new Builder(true), K = new Builder(true);
    for (const o of R.sim.objs('shell')) {
      if (o.cstate === 'construction') continue; const H = o.floors * FLOOR_H + 0.14, cx = o.x + o.w / 2, cz = o.y + o.h / 2;
      for (const [w, d, x, z] of [[o.w + 0.24, 0.1, cx, o.y - 0.07], [o.w + 0.24, 0.1, cx, o.y + o.h + 0.07], [0.1, o.h + 0.24, o.x - 0.07, cz], [0.1, o.h + 0.24, o.x + o.w + 0.07, cz]])
        C2.set({ tint: [0.17, 0.33, 0.38], base: H - 0.2, aoMin: 1 }).box(x, H + 0.08, z, w, 0.16, d, 0.015);
      // Recessed ribbon windows follow solid ground-floor shell panels.
      // Exclude every portal including doors still under construction.
      const openings=R.sim.objs('door').filter(d=>d.dir);
      for(const sign of [-1,1])for(const across of [false,true]){
        const span=across?o.w:o.h;
        for(let i=0;i<span;i++){
          const x=across?o.x+i+.5:cx+sign*o.w/2;
          const z=across?cz+sign*o.h/2:o.y+i+.5;
          if(openings.some(d=>Math.hypot(d.x+.5+d.dir[0]*.5-x,d.y+.5+d.dir[1]*.5-z)<1.35))continue;
          const panel=(b,off,y,w,h,d,tint,u=0)=>b.set({tint}).box(
            x+(across?u:off*sign),y,z+(across?off*sign:u),across?w:d,h,across?d:w,0);
          panel(B,.018,.27,1,.54,.044,this.palette());
          panel(B,.048,.56,1,.047,.071,[.84,.41,.11]);
          panel(C2,.041,1.18,.965,.74,.056,[.04,.085,.098]);
          panel(K,.081,1.18,.879,.641,.024,[.099,.28,.36]);
          panel(K,.095,1.35,.879,.253,.009,[.37,.56,.64]);
          panel(C2,.113,1.18,.04,.72,.038,[.79,.71,.56]);
          panel(B,.105,1.59,1,.073,.28,this.palette());
          panel(B,.061,.99,.075,1.68,.118,[.84,.61,.33],-.46);
        }
      }
      // Glazed bands on upper storeys only. The ground-floor door and
      // loading clearances always come from the actual property.
      const bronze=[0.055,0.091,0.103], rim=[0.59,0.53,0.39];
      for(let floor=1;floor<o.floors;floor++){
        const sill=floor*FLOOR_H+0.46;
        // Cantilevered sun decks frame each storey at the slab edge.
        for(const sign of [-1,1]){
          const z=cz+sign*(o.h/2+.155);
          B.set({tint:this.palette(floor)}).box(cx,sill-.395,z,o.w+.34,.181,.366,0);
          C2.set({tint:[.92,.54,.26]}).box(cx,sill-.458,z+.179*sign,o.w+.34,.042,.039,0);
          for(let j=0;j<o.w;j+=2)B.set({tint:[.68,.37,.163]}).box(o.x+j+.15,sill+.553,z,.158,1.71,.27,0);
        }
        for(const side of [-1,1]) for(const horizontal of [true,false]){
          const span=horizontal?o.w:o.h, count=Math.max(1,Math.floor(span/2));
          const strip=(a,h,off,w,height,depth,tint)=>{
            const x=horizontal?cx+a:cx+side*(o.w/2+off);
            const z=horizontal?cz+side*(o.h/2+off):cz+a;
            C2.set({tint,aoMin:1}).box(x,sill+h,z,horizontal?w:depth,height,horizontal?depth:w,0);
          };
          strip(0,-0.14,0.052,span,0.095,0.134,bronze);
          strip(0,-0.073,0.089,span,0.032,0.125,rim);
          for(let j=0;j<count;j++){
            const w=span/count, a=-span/2+(j+0.5)*w;
            strip(a,0.34,0.067,w-0.24,0.76,0.072,bronze);
            const lit=hash(j+floor*13+o.id*47)>0.68;
            strip(a,0.34,0.112,w-0.34,0.63,0.022,lit?[1.26,0.76,0.29]:[0.12,0.26,0.32]);
            strip(a,0.52,0.133,w-0.34,0.18,0.012,lit?[1.7,1.16,0.56]:[0.24,0.41,0.48]);
            strip(a,0.34,0.149,0.048,0.72,0.048,bronze);
            strip(a,0.755,0.124,w-0.19,0.065,0.245,bronze);
          }
        }
      }
      // Deep vertical fins, copper shadow lines and a raised roof monitor.
      if(o.w>=3 && o.h>=3){
        for(const sign of [-1,1]){
          for(let i=0;i<=o.w;i+=2) B.set({tint:this.palette(0)}).box(o.x+i,H/2+.64,cz+sign*(o.h/2+.174),.092,H-1.2,.192,0);
          C2.set({tint:[.84,.45,.16]}).box(cx,H+.16,cz+sign*(o.h/2+.101),o.w+.2,.056,.12,0);
        }
        K.set({tint:[.14,.39,.51]}).box(cx,H+.19,cz,o.w*.61,.35,.92,0);
        B.set({tint:this.palette(0)}).box(cx,H+.39,cz,o.w*.61+.18,.095,1.09,0);
      }
      // Standing seams and contrasting clerestory trim, drawn in the existing batches.
      C2.set({tint:[0.095,0.19,0.23],base:H-1});
      for(let x=o.x+0.19;x<o.x+o.w;x+=0.38) C2.box(x,H+0.024,cz,0.044,0.055,o.h,0);
      for(const side of [-1,1]) {
        const z=cz+side*(o.h/2+0.04);
        C2.box(cx,H-0.21,z,o.w,0.2,0.09,0);
        B.set({tint:[0.88,0.76,0.6],base:H-2});
        for(let j=0;j<=o.w;j+=2) B.box(o.x+j,H-0.94,z,0.135,1.46,0.12,0);
      }
      const n = Math.max(1, Math.min(4, Math.floor(o.w * o.h / 40)));
      for (let k = 0; k < n; k++) {
        const ux = o.x + o.w * (0.25 + 0.5 * hash(o.id * 7 + k)), uz = o.y + o.h * (0.25 + 0.5 * hash(o.id * 13 + k * 3));
        B.set({ tint: [0.86, 0.87, 0.86], base: H, aoH: 0.15, aoMin: 0.55 }).box(ux, H + 0.03, uz, 1.0, 0.06, 0.7, 0.01).box(ux, H + 0.24, uz, 0.9, 0.36, 0.62, 0.03);
        // Roof package: louvred intake and fan guards, within the existing curb.
        for(let i=0;i<5;i++) C2.set({tint:[0.12,0.18,0.17]}).box(ux,H+0.137+i*0.051,uz+0.32,0.76,0.026,0.025,0);
        for(const side of [-1,1]) {
          const x=ux+side*0.2;
          B.set({tint:[0.62,0.64,0.58]}).cyl(x,uz,H+0.445,H+0.467,0.052,0.052,8);
          for(let i=-2;i<=2;i++) B.box(x+i*0.052,H+0.454,uz,0.012,0.012,0.32-0.035*Math.abs(i),0);
        }
        K.set({ tint: [0.25, 0.27, 0.29], base: H }).cyl(ux - 0.2, uz, H + 0.42, H + 0.445, 0.17, 0.17, 12).cyl(ux + 0.2, uz, H + 0.42, H + 0.445, 0.17, 0.17, 12);
      }
      for (let k = 0; k < Math.floor(o.w / 4); k++) { const sx = o.x + 2 + k * 4, sz = cz + (k % 2 ? 1.2 : -1.2); K.set({ tint: [0.55, 0.7, 0.8], base: H }).box(sx, H + 0.06, sz, 0.8, 0.08, 1.2, 0.03); }
      B.set({ tint: [0.6, 0.62, 0.6], base: H }).box(o.x + o.w - 1.2, H + 0.08, o.y + 1.0, 0.6, 0.12, 0.6, 0.02);
    }
    // Coordinate wide entry portals with the rental office. Keep the
    // sliding panel, sensors, passage and keypad unobstructed.
    for(const o of R.sim.objs('door')){
      if(o.kind==='std' || !o.dir || o.cstate==='construction') continue;
      const [dx,dz]=o.dir;
      const part=(a,h,out,w,height,depth,tint)=>{
        const x=o.x+0.5+dx*(0.5+out)-dz*a,z=o.y+0.5+dz*(0.5+out)+dx*a;
        B.set({tint}).box(x,h,z,dx?depth:w,height,dx?w:depth,0);
      };
      const teal=[0.034,0.12,0.14];
      part(0,1.633,0.34,1.76,0.12,0.68,teal);
      part(0,1.58,0.689,1.77,0.052,0.035,[0.92,0.39,0.084]);
      for(const side of [-1,1]){
        part(0.63*side,1.24,0.196,0.135,0.26,0.066,teal);
        part(0.63*side,1.24,0.235,0.087,0.18,0.024,[2.5,1.6,0.68]);
        part(0.63*side,0.155,0.173,0.215,0.31,0.052,[0.29,0.23,0.19]);
      }
    }
    const g = new THREE.Group(); g.userData.f = 0; g.userData.roofs = true;
    for (const [b, m] of [[B, 'paint'], [C2, 'coping'], [K, 'gloss']]) if (!b.empty()) { const mesh = new THREE.Mesh(b.geometry(), this.m[m]); mesh.castShadow = true; mesh.receiveShadow = true; g.add(mesh); }
    this.group.add(g); this.extra.push(g);
  }
  // People: a shaped torso (shoulders, waist, hips) and an oval head replace the cylinder and ball, keeping every
  // part, pose, role color and pooled identity; legs and arms keep their animated pivots.
  // Retain wheels, headlights and wheel-phase animation on real utility traffic.
  trucks() {
    const R=this.r;
    for(const v of R.sim.s.vehicles || []) {
      if(v.type!=='box' && v.type!=='pickup') continue;
      const g=R.pool?.veh?.get(v.id); if(!g || g.userData.coach) continue;
      const body=g.children[0], L=body.scale.x, W=body.scale.z, H=body.scale.y/0.55;
      const box=v.type==='box', x=box?0.35:0.1, y=0.12+H*(box?0.83:0.99);
      // Keep the chassis, moving wheels, lights and load. Replace the glasshouse.
      const cab=g.children[box?2:1];
      hideMesh(cab);
      // Remove the old floating vertical pane in front of the raked glass.
      for(const m of g.children) if(m.isMesh && Math.abs(m.scale.x-0.025)<1e-5 &&
        Math.abs(m.scale.z-W*0.76)<1e-5) hideMesh(m);
      for(const m of g.children) if(m.material===body.material && Math.abs(m.scale.x-0.055)<1e-5) hideMesh(m);
      this.coaches ||= new Map();
      if(!this.coaches.has(v.type)){
        const b=new Builder(true), dark=[0.025,0.041,0.05], steel=[0.51,0.55,0.56];
        const belt=0.12+H*0.55, rear=(box?0.19:-0.085)*L, nose=(box?0.488:0.331)*L;
        const A=rear+0.024, B=nose-L*(box?0.062:0.116), h=y-belt, rake=Math.hypot(h,nose-B);
        const glass=[0.045,0.105,0.144];
        b.set({tint:steel}).box((A+B)/2,y,0,B-A+0.045,0.045,W*0.89,0.018);
        b.set({tint:glass}).quad([nose,belt,-W*0.48],[nose,belt,W*0.48],[B,y,W*0.43],[B,y,-W*0.43],
          [h/rake,(nose-B)/rake,0]);
        b.set({tint:dark}).quad([rear,belt,-W*0.48],[rear,belt,W*0.48],[A,y,W*0.43],[A,y,-W*0.43],[-1,0,0]);
        for(const side of [-1,1]){
          const z=W*side;
          b.set({tint:glass}).quad([rear,belt,z*0.48],[nose,belt,z*0.48],[B,y,z*0.43],[A,y,z*0.43],[0,0,side]);
          for(const [start,end] of [[rear,A],[nose-0.033,B-0.033]]) {
            b.set({tint:steel}).quad([start,belt,z*0.482],[start+0.034,belt,z*0.482],
              [end+0.034,y,z*0.432],[end,y,z*0.432],[0,0,side]);
          }
          b.set({tint:dark}).box(A+0.05,belt-0.042,z*0.502,0.075,0.019,0.013,0)
            .box(B,belt+0.055,z*0.519,0.033,0.03,0.16,0)
            .box(B,belt+0.09,z*0.59,0.065,0.089,0.067,0.014);
        }
        // Stamped grille, rain seals, split lamps and cargo sill.
        const front=L/2;
        b.set({tint:dark}).box(front+0.027,0.33,0,0.013,0.127,W*0.5,0);
        for(let i=0;i<4;i++) b.set({tint:steel}).box(front+0.037,0.286+i*0.027,0,0.013,0.009,W*0.45,0);
        for(const side of [-1,1]){
          const z=side*W;
          // Wheel-well edging follows the existing axle positions.
          for(const axle of [-0.31,0.31]) {
            const point=(t,r)=>[axle*L+Math.cos(t)*r,0.14+Math.sin(t)*r,z*0.534];
            for(let i=0;i<8;i++){
              const a=i*Math.PI/8,c=a+Math.PI/8;
              b.set({tint:dark}).quad(point(a,0.143),point(a,0.183),point(c,0.183),point(c,0.143),[0,0,side]);
            }
          }
          b.set({tint:steel}).box(front+0.027,0.325,z*0.366,0.028,0.117,W*0.195,0.009);
          b.set({tint:[2.1,1.94,1.52]}).box(front+0.047,0.33,z*0.35,0.02,0.075,W*0.134,0);
          b.set({tint:[0.98,0.32,0.025]}).box(front+0.046,0.33,z*0.441,0.021,0.075,W*0.04,0);
          b.set({tint:dark}).box((rear+nose)/2,belt,z*0.49,nose-rear,0.017,0.033,0);
          if(box){
            for(let j=0;j<7;j++) b.set({tint:steel}).box(L*(-0.487+j*0.105),0.17+H*0.5,z*0.522,0.013,H,0.014,0);
            b.set({tint:dark}).box(-front-0.019,0.18,z*0.39,0.13,0.043,0.047,0);
          }
        }
        if(box) b.set({tint:steel}).box(-front-0.056,0.21,0,0.124,0.037,W*0.85,0);
        if(!box) b.set({tint:dark}).box(-0.29*L,0.134+H*0.55,0,0.38*L,0.026,W*0.82,0);
        for(const side of [-1,1]){
          b.set({tint:steel}).box(x*L,0.16,side*W*0.52,0.26*L,0.045,0.065,0);
          if(!box)continue;
          b.set({tint:[0.78,0.2,0.04]}).box(-0.17*L,0.17+H*0.48,side*W*0.516,L*0.66,H*0.18,0.02,0);
          for(const t of [0,1]) b.set({tint:steel}).box(-0.17*L,0.17+t*H,side*W*0.515,L*0.66,0.044,0.04,0);
        }
        if(box) for(let i=0;i<9;i++) b.set({tint:steel}).box(-0.503*L,0.24+i*H/10,0,0.023,0.012,W*0.93,0);
        this.coaches.set(v.type,b.geometry());
      }
      g.add(new THREE.Mesh(this.coaches.get(v.type),this.m.paint));g.userData.coach=true;
    }
  }
  dressPeople() {
    const R = this.r; if (!R.pool?.ppl) return;
    if (!this.torsoGeo) {
      const pts = [[0, -0.5], [0.4, -0.5], [0.44, -0.38], [0.4, -0.1], [0.42, 0.15], [0.5, 0.36], [0.47, 0.46], [0.3, 0.5], [0, 0.5]].map(([x, y]) => new THREE.Vector2(x, y));
      this.torsoGeo = new THREE.LatheGeometry(pts, 14); this.headGeo = new THREE.SphereGeometry(0.5, 16, 12); this.headGeo.scale(0.92, 1.06, 0.96);
      this.limbGeo = new THREE.LatheGeometry([[0,-0.5],[0.42,-0.5],[0.39,-0.4],[0.46,-0.22],[0.43,-0.08],[0.5,0.21],[0.53,0.49],[0,0.5]].map(p=>new THREE.Vector2(...p)),10);
      this.sleeveGeo = new THREE.LatheGeometry([[0,-0.05],[0.52,-0.05],[0.57,0.32],[0.48,0.45],[0.25,0.51],[0,0.52]].map(p=>new THREE.Vector2(...p)),10);
      this.bootGeo = new Builder(true).box(0,0,0,1,1,1,0.19,true).geometry();
      this.forearmGeo = new Builder(true).cyl(0,0,-0.46,-0.048,0.36,0.48,9)
        .box(0.05,-0.52,0,0.89,0.224,0.8,0.1,true).geometry();
    }
    for (const m of R.pool.ppl.values()) {
      const u = m.userData; if (!u || u.premium || !u.body) continue; u.premium = true;
      u.body.geometry = this.torsoGeo; u.head.geometry = this.headGeo;
      // VA-01R2 slice: adult proportions (about 6.3 heads tall instead of 4.3). Same 0.85 height, longer legs,
      // a smaller head and slimmer torso; staff caps, stripes and hair follow the head and chest.
      u.head.scale.setScalar(0.128); u.body.scale.set(0.185, 0.26, 0.25);
      if (u.hair) u.hair.scale.set(0.138, 0.085, 0.138);
      for (const a of u.arms || []) { a.scale.set(0.065, 0.3, 0.065); a.position.z = Math.sign(a.position.z) * 0.152; }
      for (const c of m.children) {
        if (c === u.body || c === u.head || c === u.hair || c === u.box || c === u.legs || (u.arms || []).includes(c) || !c.isMesh) continue;
        if (Math.abs(c.scale.y - 0.06) < 1e-3) { c.scale.set(0.135, 0.045, 0.135); c.userData.cap = true; } // staff cap
        else if (Math.abs(c.scale.y - 0.04) < 1e-3) { c.scale.set(0.18, 0.035, 0.25); c.userData.stripe = true; } // hi-vis stripe
      }
      // Hand and sleeve share the animated arm transform. Keep the sanctioned
      // role colors, carry pose and interactive silhouette.
      for (const a of u.arms || []) {
        a.geometry = this.sleeveGeo;
        const hand=new THREE.Mesh(this.forearmGeo,u.head.material);
        hand.rotation.z=0.16;
        a.add(hand);
      }
      // Tailored seams, collar, pockets and belt follow the animated torso.
      if(!this.workwear) {
        const b=new Builder(true);
        b.set({tint:[0.036,0.043,0.056]}).cyl(0,0,-0.47,-0.38,0.456,0.46,12)
          .cyl(0,0,0.44,0.52,0.34,0.265,10);
        b.set({tint:[0.49,0.48,0.41]}).box(0.46,-0.425,0,0.04,0.075,0.17,0);
        b.set({tint:[0.08,0.09,0.11]}).box(0.449,0.227,0.15,0.034,0.155,0.15,0);
        b.set({tint:[0.91,0.85,0.66]}).box(0.49,0.3,0.15,0.023,0.052,0.14,0);
        this.workwear=b.geometry();
      }
      u.body.add(new THREE.Mesh(this.workwear,this.m.paint));
      const detail = new Builder(true);
      detail.set({tint:u.head.material.color.toArray()}).cyl(0,0,-1.02,-0.28,0.32,0.27,8)
        .box(0.445,-0.035,0,0.12,0.16,0.13,0.025);
      for(const side of [-1,1]) detail.box(-0.04,0,0.45*side,0.164,0.203,0.12,0.047);
      for(const side of [-1,1]) detail.set({tint:[0.029,0.021,0.018]}).box(0.428,0.075,side*0.17,0.055,0.045,0.073,0);
      detail.set({tint:[0.18,0.055,0.042]}).box(0.428,-0.16,0,0.045,0.025,0.15,0);
      if (!u.hair) detail.set({tint:u.body.material.color.toArray()}).box(0.42,0.41,0,0.72,0.065,0.93,0.022,true);
      this.faces ||= new Map();
      const key = u.head.material.uuid + (u.hair ? '' : u.body.material.color.getHex());
      if (!this.faces.has(key)) this.faces.set(key, detail.geometry());
      u.head.add(new THREE.Mesh(this.faces.get(key),this.m.paint));
      // Expressive customer headwear/hairstyle variety & recognizable staff lanyard/clipboard props
      const roleHex = u.body.material?.color?.getHex();
      const isStaff = !u.hair && ROLE_VESTS.has(roleHex);
      if (isStaff) {
        if (!this.staffLanyardGeo) {
          const lb = new Builder(true);
          lb.set({ tint: [0.95, 0.96, 0.98], aoMin: 0.95 }).box(0.465, 0.12, -0.14, 0.035, 0.22, 0.16, 0.004);
          lb.set({ tint: [0.16, 0.48, 0.78], aoMin: 0.95 }).box(0.48, 0.20, -0.14, 0.02, 0.06, 0.16, 0);
          this.staffLanyardGeo = lb.geometry();
        }
        u.body.add(new THREE.Mesh(this.staffLanyardGeo, this.m.paint));
        if (roleHex === 0x1f3a5f || roleHex === 0x6a4fa0) {
          // Owner / Clerk clipboard held at side
          if (!this.clipboardGeo) {
            const cb = new Builder(true);
            cb.set({ tint: [0.55, 0.36, 0.19], aoMin: 0.85 }).box(0.08, -0.44, 0.05, 0.34, 0.42, 0.06, 0.008);
            cb.set({ tint: [0.96, 0.95, 0.90], aoMin: 0.95 }).box(0.11, -0.45, 0.05, 0.26, 0.34, 0.04, 0);
            cb.set({ tint: [0.75, 0.77, 0.80], aoMin: 0.9 }).box(0.11, -0.26, 0.05, 0.12, 0.06, 0.06, 0);
            this.clipboardGeo = cb.geometry();
          }
          if (u.arms?.[1]) u.arms[1].add(new THREE.Mesh(this.clipboardGeo, this.m.paint));
        }
      } else if (u.hair) {
        const style = Math.floor(hash((u.body.id || 1) * 17 + Math.round((u.body.material.color.r + u.body.material.color.g) * 997)) * 4);
        if (style === 1) {
          // Ponytail / bun silhouette
          if (!this.bunGeo) this.bunGeo = new Builder(true).set({ tint: [1, 1, 1], aoMin: 0.75 }).box(-0.56, 0.22, 0, 0.34, 0.34, 0.34, 0.11, true).geometry();
          const bun = new THREE.Mesh(this.bunGeo, u.hair.material); u.head.add(bun);
        } else if (style === 2) {
          // Casual baseball cap with forward visor
          if (!this.capGeo) {
            const cb = new Builder(true);
            cb.set({ tint: [0.22, 0.36, 0.56], aoMin: 0.8 }).cyl(0, 0, 0.22, 0.52, 0.54, 0.44, 10).box(0.46, 0.24, 0, 0.42, 0.06, 0.74, 0.02, true);
            this.capGeo = cb.geometry();
          }
          u.hair.visible = false;
          u.head.add(new THREE.Mesh(this.capGeo, this.m.paint));
        } else if (style === 3) {
          // Warm knit beanie
          if (!this.beanieGeo) {
            const bb = new Builder(true);
            bb.set({ tint: [0.72, 0.34, 0.22], aoMin: 0.8 }).cyl(0, 0, 0.20, 0.56, 0.54, 0.38, 10).box(0, 0.60, 0, 0.22, 0.16, 0.22, 0.07, true);
            this.beanieGeo = bb.geometry();
          }
          u.hair.visible = false;
          u.head.add(new THREE.Mesh(this.beanieGeo, this.m.paint));
        }
      }
      if (u.box) {
        if (!this.carryBoxGeo) {
          const kb = new Builder(true);
          kb.set({ tint: [0.76, 0.58, 0.38], aoMin: 0.7 }).box(0, 0, 0, 1, 1, 1, 0.05, true);
          kb.set({ tint: [0.88, 0.78, 0.58], aoMin: 0.9 }).box(0, 0.505, 0, 1.01, 0.04, 0.22, 0);
          this.carryBoxGeo = kb.geometry();
        }
        u.box.geometry = this.carryBoxGeo;
        u.box.material = this.m.kraft;
      }
      if (u.strides) for (const l of u.strides) for (const c of l.children) {
        if (c.geometry === R.geo.cyl) c.geometry = this.limbGeo;
        else if (c.geometry === R.geo.box) {
          c.geometry=this.bootGeo; c.position.y=-0.93;
        }
      }
      // VA-01R2: staff read by role from the overhead view too: a ground ring in the role's vest colour (customers have none).
      const hex = u.body.material?.color?.getHex(), role = !u.hair && ROLE_VESTS.has(hex);
      if (role) {
        const ring = new THREE.Mesh(this.ringGeo ||= new THREE.RingGeometry(0.2, 0.27, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.85, depthWrite: false }));
        ring.position.y = 0.012; ring.renderOrder = 2; ring.castShadow = false; ring.userData.roleRing = true; m.add(ring);
      }
    }
  }
  // Re-seat the adult proportions after the classic pose each frame (classic sets absolute heights; offsets only
  // apply once per classic update, so a frame without a classic pose never stacks them).
  poseAdults() {
    const R = this.r; if (!R.pool?.ppl) return;
    for (const m of R.pool.ppl.values()) {
      const u = m.userData; if (!u?.premium || !u.body || u.body.position.y === u.adjY) continue;
      const bob = u.body.position.y - 0.46;
      u.body.position.y = 0.535 + bob; u.head.position.y = 0.778 + bob; u.adjY = u.body.position.y;
      if (u.hair) u.hair.position.y = 0.812 + bob;
      const stride=u.strides?.[0]?.rotation.z || 0;
      u.body.rotation.y=stride*(u.box.visible?0.045:0.22);
      const idleLook = Math.abs(stride) < 0.03 ? Math.sin(R.time * 1.4 + (m.id || 0) * 1.7) * 0.24 : 0; u.head.rotation.y = -stride * 0.085 + idleLook;
      u.legs.scale.y *= 1.25; u.legs.position.y = 0.4;
      for (const a of u.arms || []) {
        // Swing from the shoulder instead of rotating around the elbow.
        const angle = u.box.visible ? 0.94 : -a.rotation.z;
        // Turn the wrists inward around an actual carried load.
        a.rotation.y = u.box.visible ? Math.sign(a.position.z)*0.24 : 0;
        a.rotation.z = angle;
        a.position.set(0.15*Math.sin(angle),0.65+bob-0.15*Math.cos(angle),a.position.z);
      }
      for (const c of m.children) { if (c.userData.cap) c.position.y = 0.845 + bob; else if (c.userData.stripe) c.position.y = 0.58 + bob; }
    }
  }
  // Chain-link fence: galvanized line posts with caps, top rail, and a real diamond mesh that casts a lattice shadow.
  buildFence() {
    const R = this.r, B = new Builder(true), runs = [];
    for (const ch of R.staticG.children) if (ch.material === R.mat.mesh) runs.push(ch);
    if (!runs.length) return;
    const chain = new THREE.Group();
    for (const m of runs) {
      const len = m.scale.x, H = m.scale.y, vert = Math.abs(Math.sin(m.rotation.y)) > 0.5, cx = m.position.x, cz = m.position.z;
      const x0 = vert ? cx : cx - len / 2, x1 = vert ? cx : cx + len / 2, z0 = vert ? cz - len / 2 : cz, z1 = vert ? cz + len / 2 : cz;
      B.set({ tint: [1, 1, 1], base: 0, aoH: 0.2, aoMin: 0.7 }).bar(x0, z0, x1, z1, H, 0.022, 6).bar(x0, z0, x1, z1, 0.06, 0.012, 5);
      const n = Math.max(1, Math.round(len / 1.5));
      for (let k = 0; k <= n; k++) { const t = k / n, px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t, end = k === 0 || k === n; B.cyl(px, pz, 0, H + 0.05, end ? 0.036 : 0.028, end ? 0.036 : 0.028, 8); B.box(px, H + 0.07, pz, end ? 0.085 : 0.07, 0.04, end ? 0.085 : 0.07, this.starterFront ? 0 : 0.012); }
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(len, H - 0.06), this.m.chain); mesh.position.set(cx, H / 2 + 0.03, cz); mesh.rotation.y = m.rotation.y;
      const map = this.m.chain.map; const uv = mesh.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len, uv.getY(i) * (H - 0.06)); void map;
      mesh.castShadow = true; mesh.receiveShadow = false; chain.add(mesh);
    }
    const posts = new THREE.Mesh(B.geometry(), this.m.fenceBlack); posts.castShadow = true; posts.receiveShadow = true; chain.add(posts);
    chain.userData.f = 0; this.group.add(chain); this.extra.push(chain);
  }
  // Trees and shrubs keep their placement, species and seasonal tint, with modelled forms in place of single spheres.
  restyleEnvironment() {
    const R = this.r;
    if (!this.treeGeo) {
      this.treeGeo = this.foliage(2.35);
      const tr = new Builder(true).set({ tint: [1, 1, 1], base: -0.5, aoH: 0.25, aoMin: 0.55 }); tr.cyl(0, 0, -0.5, 0.5, 0.15, 0.07, 7, false); tr.cyl(0, 0, -0.5, -0.38, 0.22, 0.15, 7, false);
      this.trunkGeo = tr.geometry(); this.trunkGeo.deleteAttribute('uv');
      this.shrubGeo = this.foliage(1.35);
    }
    this.syncMats ||= [];
    const swap = (mesh, geo) => {
      if (!mesh || mesh.userData.premiumGeo) return;
      mesh.userData.premiumGeo = mesh.geometry; mesh.geometry = geo;
      if (geo === this.trunkGeo) return;
      const src = mesh.material;
      let pair = this.syncMats.find(([, original]) => original === src);
      if (!pair) {
        pair = [new THREE.MeshLambertMaterial({alphaTest:0.49,map:this.leaves,emissive:0x535b29,emissiveMap:this.leaves}),src];
        this.syncMats.push(pair);
      }
      mesh.material = pair[0];
    };
    if (R.envLeaves && !R.envEvergreen && R.envLeaves.geometry.type === 'IcosahedronGeometry') { swap(R.envLeaves, this.treeGeo); this.leafMesh = R.envLeaves; }
    for (const ch of R.envG.children) if (ch.isInstancedMesh && ch.geometry.type === 'CylinderGeometry' && ch.material === R.mat.trunk) swap(ch, this.trunkGeo);
    for (const ch of R.staticG.children) if (ch.userData.decoration === 'shrubs') swap(ch, this.shrubGeo);
  }
  // Off-lot windbreak along the public street. Follow the generated avenue
  // rather than inferring land ownership from the ground texture.
  verge() {
    const R=this.r, leaves=R.envLeaves;
    if (!leaves || R.envEvergreen || R.sim.s.scenario?.id || !leaves.count) return;
    const m=new THREE.Matrix4(), pos=new THREE.Vector3(), q=new THREE.Quaternion(), sc=new THREE.Vector3();
    leaves.getMatrixAt(leaves.count-1,m);
    const edge=m.elements[14]+3.8, count=Math.ceil(R.sim.s.W/2.6);
    const g=new THREE.Group(), b=new Builder(true);
    const crowns=new THREE.InstancedMesh(this.treeGeo,leaves.material,count*3);
    for(let i=0;i<count;i++){
      const x=i*2.6+0.5, z=edge+Math.sin(i*24)*0.8, h=1.9+Math.sin(i*19.7)*0.56;
      b.set({tint:[0.24,0.15,0.08]}).cyl(x,z,0,h,0.12,0.07,6);
      for(let j=0;j<3;j++){
        const a=i*13+j*2.09, k=h*(j===0?0.81:0.59);
        pos.set(x+0.63*Math.cos(a),h+0.28*j,z+0.63*Math.sin(a));
        q.setFromEuler(new THREE.Euler(0.3,a,0.4*j));
        crowns.setMatrixAt(i*3+j,m.compose(pos,q,sc.set(k,k,k)));
      }
    }
    crowns.castShadow=true; g.add(crowns,new THREE.Mesh(b.geometry(),this.m.paint));
    g.userData.lowDrop=true; this.group.add(g);this.extra.push(g);
  }
  // Sculpted office entry craft: terracotta/slate planters with topiary shrubs, welcome mat & warm entry sconces.
  buildOfficeEntryCraft() {
    const R = this.r, s = R.sim.s;
    const g = new THREE.Group(); g.userData.surround = true;
    const P = new Builder(true), L = new Builder(true), F = new Builder(true);
    const bushSpots = [];
    for (const o of R.sim.objs('office')) {
      if (o.cstate === 'construction' || !o.door?.dir) continue;
      const d = o.door.dir, side = [-d[1], d[0]];
      const dxw = o.door.x + 0.5 - d[0] * 0.5, dzw = o.door.y + 0.5 - d[1] * 0.5;
      // Welcome mat right outside threshold
      F.set({ tint: [0.16, 0.20, 0.22], base: 0, aoMin: 0.85 }).box(dxw + d[0] * 0.36, 0.016, dzw + d[1] * 0.36, d[0] ? 0.44 : 0.74, 0.018, d[0] ? 0.74 : 0.44, 0.004);
      // Flanking terracotta planters + topiary spheres + warm brass/iron wall sconces
      for (const sgn of [-1, 1]) {
        const px = dxw + d[0] * 0.28 + side[0] * sgn * 0.66;
        const pz = dzw + d[1] * 0.28 + side[1] * sgn * 0.66;
        P.set({ tint: [0.64, 0.33, 0.21], base: 0, aoH: 0.25, aoMin: 0.65 }).cyl(px, pz, 0.0, 0.30, 0.14, 0.17, 8);
        P.set({ tint: [0.74, 0.42, 0.28], base: 0, aoMin: 0.85 }).cyl(px, pz, 0.27, 0.33, 0.185, 0.185, 8);
        bushSpots.push([px, 0.44, pz, 0.24]);
        // Warm wall sconce beside doorway
        const sx = dxw + d[0] * 0.07 + side[0] * sgn * 0.58;
        const sz = dzw + d[1] * 0.07 + side[1] * sgn * 0.58;
        P.set({ tint: [0.12, 0.15, 0.17], base: 0, aoMin: 0.8 }).box(sx, 1.02, sz, 0.09, 0.18, 0.09, 0.01);
        L.set({ tint: [1.0, 0.86, 0.56], base: 0, aoMin: 1 }).box(sx + d[0] * 0.03, 1.02, sz + d[1] * 0.03, 0.06, 0.11, 0.06, 0.005);
      }
      // Subtle warm evening glow pool outside office entrance
      const gl = new THREE.Mesh(R.geo.plane, new THREE.MeshBasicMaterial({ map: R.tx.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      gl.rotation.x = -Math.PI / 2; gl.scale.set(3.2, 3.2, 1); gl.position.set(dxw + d[0] * 0.8, 0.06, dzw + d[1] * 0.8); gl.renderOrder = 4;
      g.add(gl); this.nightGlows.push(gl);
    }
    if (!P.empty()) { const m = new THREE.Mesh(P.geometry(), this.m.paint); m.castShadow = true; m.receiveShadow = true; g.add(m); }
    if (!F.empty()) { const m = new THREE.Mesh(F.geometry(), this.m.fabric); m.receiveShadow = true; g.add(m); }
    if (!L.empty()) { const m = new THREE.Mesh(L.geometry(), this.m.lamp); g.add(m); }
    if (bushSpots.length && this.shrubGeo) {
      const m = new THREE.InstancedMesh(this.shrubGeo, this.topiaryMat ||= new THREE.MeshLambertMaterial({ alphaTest: 0.49, map: this.leaves }), bushSpots.length);
      const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      const c = new THREE.Color(0x3f7a44);
      bushSpots.forEach(([x, y, z, k], i) => { m.setMatrixAt(i, mtx.compose(v.set(x, y, z), q, sc.set(k, k * 1.15, k))); m.setColorAt(i, c); });
      m.castShadow = true; g.add(m);
    }
    if (g.children.length) { this.group.add(g); this.extra.push(g); }
  }
  // Premium Miniature environmental depth: architectural streetlamps, sculpted monument entry sign & keypad pedestal,
  // multi-tiered diorama trees, evergreens, hedgerows and foreground neighborhood context south of the street.
  // Parcel interior, fence line (buildFence), road lanes and driveway aprons remain 100% unobstructed.
  buildDioramaSurround() {
    const R = this.r, s = R.sim.s, p = s.parcel;
    const g = new THREE.Group(); g.userData.surround = true;
    const B = new Builder(true), L = new Builder(true), EV = new Builder(true);
    const treeCrowns = [];

    // Helper: check whether x along frontage is clear of driveway aprons & gates
    const aprons = new Set((R.sim.apronCells?.() || []).map(a => a.x));
    for (const gt of R.sim.objs('gate')) for (let gx = gt.x - 1; gx <= gt.x + (gt.w || 1) + 1; gx++) aprons.add(gx);
    const nearDrive = (x) => {
      const ix = Math.round(x);
      if (aprons.has(ix) || aprons.has(ix - 1) || aprons.has(ix + 1)) return true;
      const idx = Math.min(s.H - 1, p.y1 + 1) * s.W + Math.max(0, Math.min(s.W - 1, ix));
      const gv = s.ground[idx];
      return gv === G.ASPHALT || gv === G.PARKING || gv === G.LOADING;
    };

    // 1. Warm architectural streetlamps along north sidewalk & south roadside verge
    const addLamp = (x, z, armDir) => {
      B.set({ tint: [0.11, 0.14, 0.16], base: 0, aoH: 0.4, aoMin: 0.65 })
        .cyl(x, z, 0, 0.24, 0.11, 0.08, 8)
        .cyl(x, z, 0.24, 2.55, 0.055, 0.04, 7)
        .box(x, 2.52, z + armDir * 0.22, 0.05, 0.05, 0.46, 0.008)
        .cyl(x, z + armDir * 0.42, 2.48, 2.56, 0.14, 0.06, 8);
      L.set({ tint: [1.0, 0.88, 0.60], base: 0, aoMin: 1 }).cyl(x, z + armDir * 0.42, 2.30, 2.48, 0.075, 0.09, 7);
      const gl = new THREE.Mesh(R.geo.plane, new THREE.MeshBasicMaterial({ map: R.tx.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      gl.rotation.x = -Math.PI / 2; gl.scale.set(4.6, 4.6, 1); gl.position.set(x, 0.05, z + armDir * 0.55); gl.renderOrder = 4;
      g.add(gl); this.nightGlows.push(gl);
    };
    for (let x = p.x0 + 2; x <= p.x1 - 1; x += 7) {
      if (!nearDrive(x)) addLamp(x + 0.5, p.y1 + 1.08, 1);
      addLamp(x + 3.2, p.y1 + 4.38, -1);
    }

    // 2. Sculpted 3D monument entry sign & gate access keypad pedestal flanking the main gate apron (strictly off-driveway)
    const mainGate = R.sim.objs('gate')[0];
    if (mainGate) {
      // Scan left of gate for the first clear grass/sidewalk frontage cell outside the driveway apron
      let mx = null;
      for (let tx = Math.floor(mainGate.x) - 1; tx >= p.x0 + 1; tx--) {
        if (!nearDrive(tx) && !nearDrive(tx - 1)) { mx = tx - 0.35; break; }
      }
      const mz = p.y1 + 1.06;
      if (mx != null && mx > p.x0 + 0.5) {
        // Chamfered masonry plinth + dark architectural frame + copper cap + warm sign face
        B.set({ tint: [0.56, 0.45, 0.36], base: 0, aoH: 0.3, aoMin: 0.6 }).box(mx, 0.18, mz, 1.48, 0.36, 0.42, 0.02);
        B.set({ tint: [0.12, 0.30, 0.32], base: 0, aoMin: 0.78 }).box(mx, 0.68, mz, 1.36, 0.66, 0.28, 0.015);
        B.set({ tint: [0.76, 0.46, 0.22], base: 0, aoMin: 0.85 }).box(mx, 1.04, mz, 1.46, 0.07, 0.36, 0.01);
        L.set({ tint: [1.0, 0.90, 0.68], base: 0, aoMin: 1 }).box(mx, 0.70, mz + 0.145, 1.12, 0.26, 0.02, 0);
        // Low mulched planter bed around monument base
        B.set({ tint: [0.32, 0.23, 0.16], base: 0, aoMin: 0.75 }).box(mx, 0.03, mz, 1.95, 0.06, 0.76, 0.01);
      }
      // Sleek gooseneck gate keypad access pedestal just outside gate pillar
      const kx = mainGate.x + (mainGate.w || 2) + 0.42, kz = mainGate.y + 0.65;
      if (kx < p.x1 + 0.4) {
        B.set({ tint: [0.13, 0.16, 0.18], base: 0, aoMin: 0.7 }).cyl(kx, kz, 0, 0.78, 0.045, 0.04, 7).box(kx, 0.84, kz, 0.16, 0.22, 0.10, 0.012);
        L.set({ tint: [0.22, 0.96, 0.48], base: 0, aoMin: 1 }).box(kx, 0.88, kz + 0.055, 0.08, 0.045, 0.015, 0);
      }
    }

    // 3. Rich multi-tiered diorama landscape: foreground across the street (south) + perimeter framing
    const addDeciduous = (x, z, k) => {
      const h = 1.45 * k;
      B.set({ tint: [0.30, 0.20, 0.12], base: 0, aoH: 0.4, aoMin: 0.6 }).cyl(x, z, 0, h, 0.13 * k, 0.065 * k, 7);
      for (let j = 0; j < 3; j++) {
        const a = hash(Math.round(x * 13 + z * 29) + j * 7) * Math.PI * 2;
        const r = j === 0 ? 0.08 * k : 0.42 * k;
        treeCrowns.push([x + Math.cos(a) * r, h + (j === 0 ? 0.45 : 0.12 + j * 0.14) * k, z + Math.sin(a) * r, (j === 0 ? 0.86 : 0.62) * k, hash(Math.round(x * 17 + z * 11 + j))]);
      }
    };
    const addEvergreen = (x, z, k) => {
      B.set({ tint: [0.28, 0.18, 0.11], base: 0, aoH: 0.3, aoMin: 0.6 }).cyl(x, z, 0, 0.55 * k, 0.11 * k, 0.07 * k, 6);
      const col = [0.16 + hash(Math.round(x * 19 + z)) * 0.06, 0.34 + hash(Math.round(z * 23 + x)) * 0.08, 0.20];
      EV.set({ tint: col, base: 0, aoH: 0.8, aoMin: 0.62 })
        .cyl(x, z, 0.45 * k, 1.35 * k, 0.68 * k, 0.22 * k, 8)
        .cyl(x, z, 1.15 * k, 2.05 * k, 0.52 * k, 0.14 * k, 8)
        .cyl(x, z, 1.85 * k, 2.65 * k, 0.34 * k, 0.03 * k, 8);
    };

    // Foreground diorama band south of the road (fills the previously blank green lower viewport!)
    const southZ = p.y1 + 5.2;
    // Low stone/hedge garden border running along the south roadside
    B.set({ tint: [0.68, 0.64, 0.56], base: 0, aoH: 0.2, aoMin: 0.72 }).box((p.x0 + p.x1) / 2, 0.16, southZ - 0.35, (p.x1 - p.x0) + 14, 0.32, 0.28, 0.02);
    for (let x = p.x0 - 6; x <= p.x1 + 7; x += 2.6) {
      const h1 = hash(Math.round(x * 11 + 31));
      const zTree = southZ + 1.1 + h1 * 4.4;
      if (h1 > 0.48) addDeciduous(x + (h1 - 0.5) * 1.1, zTree, 0.82 + h1 * 0.45);
      else addEvergreen(x + (h1 - 0.5) * 1.1, zTree, 0.78 + h1 * 0.42);
      // Secondary deeper row for lush horizon depth
      if (Math.round(x) % 2 === 0) {
        const zDeep = southZ + 6.2 + hash(Math.round(x * 7 + 9)) * 4.5;
        if (hash(Math.round(x * 3 + 5)) > 0.42) addEvergreen(x + 1.1, zDeep, 0.95 + h1 * 0.4);
        else addDeciduous(x + 1.1, zDeep, 0.92 + h1 * 0.38);
      }
    }
    // Tasteful miniature residential roofs/hedges tucked across the far south street for world context
    for (let k = 0; k < 4; k++) {
      const hx = p.x0 + 2 + k * 7.8, hz = southZ + 4.8 + (k % 2) * 1.2;
      const wallCol = k % 2 ? [0.84, 0.78, 0.68] : [0.76, 0.70, 0.62];
      const roofCol = k % 2 ? [0.34, 0.39, 0.43] : [0.46, 0.35, 0.29];
      B.set({ tint: wallCol, base: 0, aoH: 0.4, aoMin: 0.65 }).box(hx, 0.85, hz, 4.2, 1.7, 3.2, 0.02);
      B.set({ tint: roofCol, base: 1.7, aoMin: 0.8 }).box(hx, 1.88, hz, 4.5, 0.38, 3.5, 0.03);
      B.set({ tint: [0.32, 0.46, 0.28], base: 0, aoMin: 0.7 }).box(hx, 0.26, hz - 2.1, 3.6, 0.52, 0.55, 0.06);
    }

    // Lush rear & side perimeter framing trees behind the fence (kept clear of scenario buildings)
    for (let x = p.x0 - 6; x <= p.x1 + 7; x += 3.8) {
      const h2 = hash(Math.round(x * 23 + 17));
      const rz = p.y0 - 11.8 - h2 * 4.2;
      if (h2 > 0.45) addEvergreen(x, rz, 0.95 + h2 * 0.45);
      else addDeciduous(x, rz, 0.95 + h2 * 0.45);
    }
    // Side boulevard trees flanking west & east of the parcel
    for (let z = p.y0 + 1; z <= p.y1 - 1; z += 4.6) {
      const h3 = hash(Math.round(z * 19 + 7));
      addDeciduous(p.x0 - 2.4, z, 0.78 + h3 * 0.32);
      addEvergreen(p.x1 + 3.2, z + 1.2, 0.82 + h3 * 0.32);
    }

    if (!B.empty()) { const m = new THREE.Mesh(B.geometry(), this.m.paint); m.castShadow = true; m.receiveShadow = true; g.add(m); }
    if (!EV.empty()) { const m = new THREE.Mesh(EV.geometry(), this.m.paint); m.castShadow = true; m.receiveShadow = true; g.add(m); }
    if (!L.empty()) { const m = new THREE.Mesh(L.geometry(), this.m.lamp); g.add(m); }
    if (treeCrowns.length && this.treeGeo) {
      const mat = new THREE.MeshLambertMaterial({ alphaTest: 0.49, map: this.leaves, emissive: 0x3b4822, emissiveMap: this.leaves });
      const crowns = new THREE.InstancedMesh(this.treeGeo, mat, treeCrowns.length);
      const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
      treeCrowns.forEach(([x, y, z, k, h], i) => {
        q.setFromEuler(new THREE.Euler(0.25 * h, h * 6.28, 0.2));
        crowns.setMatrixAt(i, mtx.compose(v.set(x, y, z), q, sc.set(k, k * 0.92, k)));
        // Rich varied foliage palette: deep sage, sunlit olive, and warm autumnal hints
        col.setHSL(0.24 + (h - 0.5) * 0.08, 0.36 + h * 0.14, 0.36 + h * 0.14);
        crowns.setColorAt(i, col);
      });
      crowns.castShadow = true; g.add(crowns);
    }
    this.group.add(g); this.extra.push(g);
  }
  // Soft contact occlusion painted under every building, wall run and planter (an ambient-occlusion map on the plan).
  buildGroundAO() {
    const R = this.r, s = R.sim.s, K = 8, c = (this.aoCanvas ||= document.createElement('canvas'));
    if (c.width !== s.W * K || c.height !== s.H * K) { c.width = s.W * K; c.height = s.H * K; this.aoTex?.dispose(); } // a resized canvas needs a new GPU texture, or the last property's shadows stay
    const g = c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    const blot = (x, y, w, h, blur, a) => { g.save(); g.shadowColor = `rgba(0,0,0,${a})`; g.shadowBlur = blur; g.shadowOffsetX = 10000; g.fillStyle = '#000'; g.fillRect(x * K - 10000, y * K, w * K, h * K); g.restore(); };
    for (const o of Object.values(s.objects)) {
      if (o.cstate === 'construction' || (o.f || 0) > 0) continue;
      if(o.type==='unit'&&o.dir&&o.access==='drive'){
        const [dx,dz]=o.dir;
        blot(o.x+dx*.42,o.y+dz*.42,o.w,o.h,3,.37);
      }
      if (o.type === 'unit' || o.type === 'office') blot(o.x-0.1,o.y-0.1,o.w+0.2,o.h+0.2,4,0.72);
      if (o.type === 'unit' || o.type === 'office') blot(o.x - 0.02, o.y - 0.02, o.w + 0.04, o.h + 0.04, 15, 0.77);
      else if (o.type === 'shell') blot(o.x - 0.05, o.y - 0.05, o.w + 0.1, o.h + 0.1, 19, 0.78);
      else if (['hvac', 'power', 'restroom'].includes(o.type)) blot(o.x + 0.05, o.y + 0.05, 0.9, 0.9, 8, 0.5);
    }
    // A soft apron below the gate and office remains visible on phones
    // without shadow maps. Reuse the ground texture and its lifecycle.
    for(const o of R.sim.objs('gate'))if(!o.f && o.cstate==='operating'){
      blot(o.x-.24,o.y+.61,(o.w||1)+.48,.54,7,.46);
    }
    const t = (this.aoTex ||= new THREE.CanvasTexture(c)); t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true;
    const gm = R.ground.material; if (gm.aoMap !== t) { gm.aoMap = t; gm.aoMapIntensity = 1; gm.needsUpdate = true; }
  }

  // ---------------------------------------------------------------- per frame
  floorVisible(f) {
    const R = this.r, v = R.view; if (R.fpCam) return f <= v; if (v === 'ext') return true; return Number.isInteger(v) && f === v;
  }
  lens() {
    const R = this.r, c = R.camera; if (!c || !c.isPerspectiveCamera) return;
    const f = R.frustum / (R.zoom || 1), el = R.camElev ?? 0.72, d = (f / 2) / Math.tan(THREE.MathUtils.degToRad(LENS_FOV) / 2);
    c.fov = LENS_FOV; c.aspect = R.aspect || 1; c.near = Math.max(0.5, d * 0.08); c.far = d * 3 + 300;
    // At street scale let the viewer look down the aisle. Keep wide
    // overviews, plan views and the corner lens at their saved elevation.
    const close = this.angle==='street' && R.view==='ext' && c.aspect<.8
      ? sm(5,11,f*c.aspect)*(1-sm(15,23,f*c.aspect)) : 0;
    const pitch = el-Math.min(.318,Math.max(0,el-.36))*close;
    c.position.set(R.center.x + Math.sin(R.azimuth) * Math.cos(pitch) * d, Math.sin(pitch) * d, R.center.z + Math.cos(R.azimuth) * Math.cos(pitch) * d);
    c.lookAt(R.center);
    // A shifted lens keeps frontage horizontal and reveals the side elevations.
    // Derive shift from saved quantities. Overview and corner remain symmetric.
    const width = f * c.aspect;
    const starter = R.sim?.s?.unitRoles?.mapleTurnover && R.sim.s.mode === 'sandbox' && !R.sim.s.scenario?.id;
    const shift = starter && this.angle === 'street' && c.aspect < 0.8
      ? (this.starterFront ? 0.42 : 0.39) * d * (1 - sm(15,21,width)) * sm(6,11,width) * Math.pow(Math.max(0,Math.cos(R.azimuth)),4) : 0;
    if (shift > 0) {
      c.translateX(shift);
      c.setViewOffset(width, f, -shift, 0, width, f);
    } else if (c.view?.enabled) c.clearViewOffset();
    c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
  }
  // VA-01R2 Low quality: shadows are already off in the classic renderer; the premium layer also drops the
  // planted beds (many instanced shrubs) and relights the sky less often. The black fence stays at every tier.
  // Contact occlusion stays, so buildings still sit on the ground without shadow maps.
  applyQuality(q) {
    this.qApplied = q; const low = q === 0;
    for (const g of this.extra || []) {
      if(g.userData.lowDrop)g.visible=!low;
      if(g.userData.garden)for(const c of g.children)if(c.userData.foliage)c.visible=!low;
    }
  }
  afterAnim(dt) {
    this.refreshBrand();
    for(const [hours,minutes] of this.dials||[]){
      const t=this.r.sim.s.t;
      hours.rotation.z=-Math.PI*(t%720)/360;
      minutes.rotation.z=-Math.PI*(t%60)/30;
    }
    if ((this.r.quality ?? 2) !== this.qApplied) this.applyQuality(this.r.quality ?? 2);
    if ((this.contentsT = (this.contentsT || 0) + dt) > 1) { this.contentsT = 0; this.buildContents(false); }
    const R = this.r;
    if (R.openHouse && (R.openHouse.key !== this.ohKey || this.workHidden!==this.starterWorkHidden())) { this.ohKey = R.openHouse.key; this.rebuildRoomsOnly(); }
    // Room and fence layers follow the classic floor rules exactly (the classic batches keep their visibility flags).
    const vis = new Map(); for (const ch of R.staticG.children) if (ch.userData.decoration === 'openHouse') vis.set(ch.userData.f, (vis.get(ch.userData.f) || false) || ch.visible);
    for (const F of this.floors.values()) F.mesh.visible = vis.has(F.f) ? vis.get(F.f) : this.floorVisible(F.f);
    const lowQ = (R.quality ?? 2) === 0;
    for (const g of this.extra) g.visible = g.userData.lowDrop && lowQ ? false : g.userData.fpOnly ? !!R.fpCam : g.userData.surround ? true : g.userData.roofs ? (R.view === 'ext' || !!R.fpCam) : this.floorVisible(g.userData.f || 0) && !(Number.isInteger(R.view) && R.view > 0 && !R.fpCam);
    if (this.extRows) {
      const extOn = R.view === 'ext' && !R.fpCam, floorOn = Number.isInteger(R.view) && R.view > 0 && !R.fpCam;
      this.extRows.visible = extOn || floorOn;
      if (this.extRows.visible) {
        const sel = R.sel && R.sel.id;
        for (const rg of this.rowMeshes) rg.visible = extOn ? !(sel != null && rg.userData.units.has(sel)) : !!rg.userData.officeRow;
      }
    }
    if (this.nightGlows?.length) {
      const h = (R.sim.s.t % 1440) / 60;
      const dusk = h >= 17.2 ? Math.min(1, (h - 17.2) / 1.8) : h < 6.4 ? Math.min(1, (6.4 - h) / 1.6) : 0;
      const rainBoost = (R.sim.s.weather === 'rain' || R.sim.s.weather === 'storm') ? 0.22 : 0;
      const op = Math.min(0.68, (dusk * 0.62 + rainBoost) * (R.view === 'ext' || R.fpCam ? 1 : 0.45));
      for (const gl of this.nightGlows) { gl.material.opacity = op; gl.visible = op > 0.02; }
    }
    this.trucks(); this.vehicles.dress(R.pool?.veh, R.sim.s.vehicles); this.syncDoors(false); this.syncStatus(false); this.dressPeople(); this.poseAdults(); this.unitLight();
    for (const [dst, src] of this.syncMats || []) dst.color.copy(src.color).lerp(this.leafTint ||= new THREE.Color(0xb5be7f),0.45);
  }
  // First person: a figure standing inside the lens (closer than an arm's length) is drawn on the hidden layer,
  // so the camera never looks through a giant torso. Their simulation and picking are untouched.
  clearLens() {
    const R = this.r, cam = R.fpCam || null; if (!R.pool?.ppl) return;
    for (const m of R.pool.ppl.values()) {
      let near = false;
      const cp = cam ? cam.getWorldPosition(this.tmpV || (this.tmpV = new THREE.Vector3())) : null;
      if (cam && m.visible) { const dx = m.position.x - cp.x, dz = m.position.z - cp.z; const d2 = dx * dx + dz * dz, above = cp.y - m.position.y; near = d2 < 0.3 || (d2 < 1.8 && above > 1.1); }
      if (!!m.userData.lensHidden === near) continue; m.userData.lensHidden = near;
      m.traverse((c) => c.layers.set(near ? HIDDEN_LAYER : 0));
    }
  }
  // First person inside a unit: its ceiling fixture really lights the room (one shadowless warm light that is
  // always in the scene, so toggling it never recompiles shaders).
  unitLight() {
    const R = this.r;
    if (!this.lamp) { this.lamp = new THREE.PointLight(0xffe2b8, 0, 3.6, 2); this.lamp.castShadow = false; this.group.add(this.lamp); }
    let on = null; const cam = R.fpCam;
    if (cam) {
      const cp = cam.getWorldPosition(this.tmpV2 || (this.tmpV2 = new THREE.Vector3()));
      for (const o of Object.values(R.sim.s.objects)) {
        if (o.type !== 'unit' || o.cstate === 'construction') continue;
        const f = o.f || 0; if (cp.y < f * FLOOR_H || cp.y > f * FLOOR_H + FLOOR_H) continue;
        if (cp.x > o.x && cp.x < o.x + o.w && cp.z > o.y && cp.z < o.y + o.h) { on = o; break; }
      }
    }
    this.indoor = !!on;
    const bay = on && this.starterFront && on.id===R.sim.s.unitRoles.mapleTurnover;
    this.workLight = !!bay;
    this.lamp.color.setHex(bay ? 0xfff1d9 : 0xffe2b8);
    const tgt = on ? (bay ? .43 : 1.85) : 0;
    // Avoid the first few frames of dimness when entering a different room.
    this.lamp.intensity = tgt;
    if (on) { const H = on.access === 'drive' ? 1.25 : 1.05; this.lamp.position.set(bay ? on.x+1.04 : on.x + on.w / 2 - (on.dir?.[0]||0)*on.w*0.17, (on.f || 0) * FLOOR_H + H - (bay ? 0.41 : 0.15), on.y + on.h / 2 - (on.dir?.[1]||0)*on.h*0.17); }
  }
  // VA-01R2 (Eddie, Dec 17 6:08 PM PT): the default overhead view faces the street, so a portrait phone sees the
  // frontage head-on (plate 01); the original 45° corner view stays available. Rotation keeps its 90° steps from
  // whichever base is chosen, and saved cameras store only the quarter turn, so both angles restore correctly.
  setAngle(mode) {
    const R = this.r; this.angle = mode === 'corner' ? 'corner' : 'street';
    R.azBase = this.angle === 'corner' ? Math.PI / 4 : 0;
    R.camElev = R.baseElev = this.angle === 'corner' ? 0.72 : 0.66;
    R.azimuth = R.targetAz = R.azBase + (R.rot || 0) * Math.PI / 2; R.updateCamera();
  }
  rebuildRoomsOnly() {
    for (const F of this.floors.values()) { this.group.remove(F.mesh); for (const m of F.meshes) m.geometry.dispose(); }
    this.floors.clear(); this.buildRooms(); this.landings(); this.buildDoorFrames(); this.finishFloors();
  }
  dispose() {
    this.vehicles.yard.dispose(); this.streetGlass?.dispose();
    this.spill?.map.dispose(); this.spill?.dispose();
    const R = this.r; this.look.dispose(); R.scene.remove(this.group); try { document.body.classList.remove('premium-ui'); } catch (e) { /* none */ } R.r.toneMapping = this.prev.toneMapping; R.r.toneMappingExposure = this.prev.exposure;
    R.scene.traverse((c) => { if (c.layers.mask === 1 << HIDDEN_LAYER) c.layers.set(0); });
    [R.ground.renderOrder,R.outer.renderOrder]=this.planOrder;
    const gm = R.ground.material; Object.assign(gm, this.groundPrev); gm.needsUpdate = true;
    for (const [m, o] of this.prevMats || []) { Object.assign(m, o); m.needsUpdate = true; }
  }
}

// Install on a live renderer: wraps its rebuild, sky, animation and view steps (the classic methods run unchanged first).
const LENS_FOV = 30; // degrees: a long lens keeps the plan readable while buildings gain real foreshortening
const ROLE_VESTS = new Set([0x1f3a5f, 0x2f8f5b, 0xd9772b, 0x6a4fa0]); // owner, porter, tech, clerk (render.js person vests)
export function installPremium(R) {
  if (R.premium) return R.premium;
  const P = new (STYLE.Presentation || PremiumPresentation)(R); R.premium = P;
  const wrap = (name, after) => { const orig = R[name]; R[name] = function (...a) { const out = orig.apply(this, a); if (this.premium) after.call(this, out, ...a); return out; }; R['_classic_' + name] = orig; };
  wrap('rebuildStatic', function () { this.premium.rebuild(); });
  wrap('updateSky', function (out, dt) { this.premium.look.grade(dt || 0); });
  wrap('updateAnim', function (out, dt) { this.premium.afterAnim(dt || 0); });
  wrap('updateDynamic',function(out,dt){ this.premium.clearLens(); this.premium.vehicles.yard.update(this,!!this.sim.s.tenantExperience||this.premium.starterFront||!!this.premium.fullCast,dt); });
  wrap('updateCamera', function () { this.premium.lens(); });
  // The lens foreshortens the near edge, so one linear fit can overshoot it: refine twice (same rules, same rect).
  const fit = R.fitProperty; R.fitProperty = function (...a) {
    const out = fit.apply(this, a); if (!this.premium || !this.camera.isPerspectiveCamera) return out;
    const s = this.sim.s, w = this.canvas.clientWidth, h = this.canvas.clientHeight, rect = a[0] || { top: 60, bottom: h - 80, left: 8, right: w - 8 };
    const pts = a[1] ? a[1].slice() : []; // same footprint points the classic fit uses
    if (!a[1]) for (const o of Object.values(s.objects)) { if (o.x == null || o.y == null) continue; const ht = Math.max(2.5, (o.floors || 1) * FLOOR_H + 0.5) + (o.f || 0) * FLOOR_H; for (const x of [o.x - 1, o.x + (o.w || 1) + 1]) for (const y of [o.y - 1, o.y + (o.h || 1) + 1]) for (const z of [0, ht]) pts.push([x, y, z]); }
    if (!pts.length) return out;
    for (let i = 0; i < 4; i++) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y, z] of pts) { const p = this.project(x, y, z); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
      const k = Math.min(1, Math.min((rect.right - rect.left) / (x1 - x0), (rect.bottom - rect.top) / (y1 - y0)) * 0.985);
      if (k < 1) { this.zoom = Math.max(0.25, this.zoom * k); this.updateCamera(); }
      this.pan((rect.left + rect.right) / 2 - (x0 + x1) / 2, (rect.top + rect.bottom) / 2 - (y0 + y1) / 2);
    }
    if (this.tapZoom) this.tapZoom.base = this.zoom;
    return out;
  };
  // Business Starter opens on the operating frontage. Keep Fit independent.
  const opening = R.fitOpening;
  R.fitOpening = function (rect) {
    if (opening.call(this, rect)) return true;
    const s = this.sim.s, yard = s.objects[s.unitRoles?.mapleTurnover];
    if (!this.premium || !yard || !rect || s.mode !== 'sandbox' || s.scenario?.id ||
        this.premium.angle !== 'street' || this.rot || this.aspect >= 0.8 ||
        this.sim.objs('unit').length !== 23 || yard.dir?.[0] !== 1) return false;
    const office = this.sim.objs('office')[0], gate = this.sim.objs('gate')[0];
    if (!office || !gate || office.x !== 4 || office.y !== 23 || gate.x !== 10 ||
        yard.x !== 8 || yard.y !== 16 || rect.bottom - rect.top < 240) return false;
    const width = this.premium.starterFront ? Math.max(13.85,14.1*this.canvas.clientWidth/(rect.bottom-rect.top)) : Math.max(14.35,14.8*this.canvas.clientWidth/(rect.bottom-rect.top));
    this.center.set(gate.x-4.15,0,office.y-(this.premium.starterFront ? 4.7 : 6.4));
    this.zoom = this.frustum*this.aspect/width;
    this.updateCamera();
    this.tapZoom = {sim:this.sim,step:0,base:this.zoom,rect:{...rect}};
    return true;
  };
  wrap('resizeWorld', function () { this.premium.restyleEnvironment(); this.premium.buildGroundAO(); });
  return P;
}
