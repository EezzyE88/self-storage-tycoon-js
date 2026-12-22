// The cast: sculpted, articulated people. Every visible customer and staff member is one skinned mesh with a real
// skeleton, a face that blinks, smiles and worries, their own build and wardrobe, and motion solved from what they are
// actually doing. Feet are planted by distance travelled, hands are solved onto the load, cart or tool they hold.
//
// Presentation only. It plugs into the existing near-people layer (js/premiumassets.js), which still owns placement,
// headings, passing lanes and carried kits. It reads live agents and writes nothing back; identity comes from the
// customer's own record, never from simulation randomness.
import * as THREE from 'three';
import { hash, clamp, smooth } from './atelierkit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];
const B = Object.fromEntries(BONES.map((n, i) => [n, i])), PARENT = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15];
const HIP = 0.405, THIGH = 0.185, SHIN = 0.172, ANKLE = 0.048, UPPER = 0.128, FORE = 0.118, SHY = 0.642, SHZ = 0.098, HIPZ = 0.043;
const REST = [[0, HIP, 0], [0, 0.485, 0], [0, 0.565, 0], [0, 0.668, 0], [0, 0.700, 0], [0, SHY, -SHZ], [0, SHY - UPPER, -SHZ], [0, SHY - UPPER - FORE, -SHZ], [0, SHY, SHZ], [0, SHY - UPPER, SHZ], [0, SHY - UPPER - FORE, SHZ],
  [0, HIP, -HIPZ], [0, HIP - THIGH, -HIPZ], [0, ANKLE, -HIPZ], [0, HIP, HIPZ], [0, HIP - THIGH, HIPZ], [0, ANKLE, HIPZ]].map((p) => V(...p));
const MORPHS = ['blink', 'smile', 'worry', 'talk'];

const SKIN = [0xf0bf98, 0xdc9f74, 0xb9794f, 0x8a5636, 0x5d3a26, 0xf5cdb0], HAIR = [0x1c1614, 0x35241b, 0x5a3a22, 0x8c5a2c, 0xc99a5b, 0x8b8783, 0x6b2f1c, 0x15151a];
const TOPS = [0x2f6d8a, 0xb5472f, 0xd9a13b, 0x4f7a4a, 0x7a4668, 0xe7dfd0, 0x3b4a66, 0xc96f4a, 0x5c8f8a, 0x9a3f4a], PANTS = [0x2b3a55, 0x3d3a37, 0x6f6350, 0x1f2329, 0x56616e, 0x8a7a60], SHOES = [0x2a211c, 0xe9e4da, 0x7a3e26, 0x23303d];
const ROLE = { owner: 0x234a78, porter: 0x2a7d53, tech: 0xcc6424, clerk: 0x664a96, manager: 0x465869 };
const pick = (list, k) => list[Math.floor(k * 9973) % list.length];

// ------------------------------------------------------------------ sculpting
// Builds one indexed mesh out of lofted rings and shaped ellipsoids, with skin weights, color and face morphs.
class Clay {
  constructor() { this.p = []; this.c = []; this.si = []; this.sw = []; this.i = []; this.m = MORPHS.map(() => []); this.col = new THREE.Color(); }
  get n() { return this.p.length / 3; }
  vert(x, y, z, w, morph) {
    this.p.push(x, y, z); this.c.push(this.col.r, this.col.g, this.col.b); const a = [...w, [0, 0], [0, 0]]; const t = (a[0][1] + a[1][1]) || 1;
    this.si.push(a[0][0], a[1][0], 0, 0); this.sw.push(a[0][1] / t, a[1][1] / t, 0, 0); for (let k = 0; k < 4; k++) this.m[k].push(...(morph?.[k] || [0, 0, 0]));
  }
  tint(hex, k = 1) { this.col.set(hex).multiplyScalar(k); return this; }
  // rings: [{x,y,z, rx, rz, w:[[bone,weight],...], sq}] ; horizontal ellipses, sq > 1 squares the section.
  loft(rings, seg = 12, cap = true) {
    const s0 = this.n;
    rings.forEach((r) => { for (let j = 0; j < seg; j++) { const a = j / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = r.sq || 1, k = q === 1 ? 1 : 1 / Math.pow(Math.pow(Math.abs(c), 2 * q) + Math.pow(Math.abs(s), 2 * q), 1 / (2 * q)); this.vert((r.x || 0) + c * k * r.rx * (c > 0 ? r.fx || 1 : 1), r.y, (r.z || 0) + s * k * r.rz, r.w); } });
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) { const a = s0 + i * seg + j, b = s0 + i * seg + (j + 1) % seg, up = rings[i + 1].y > rings[i].y; const t = [a, a + seg, b, b, a + seg, b + seg]; this.i.push(...(up ? t : [t[0], t[2], t[1], t[3], t[5], t[4]])); }
    if (cap) for (const e of [0, rings.length - 1]) { const r = rings[e], k = this.n, up = (e === 0) === (rings[1].y < rings[0].y); this.vert(r.x || 0, r.y, r.z || 0, r.w); for (let j = 0; j < seg; j++) { const a = s0 + e * seg + j, b = s0 + e * seg + (j + 1) % seg; this.i.push(...(up ? [k, b, a] : [k, a, b])); } }
    return this;
  }
  // Ellipsoid with an optional sculpt(n, p) => p and morph(p) => [[dx,dy,dz] x4].
  ball(x, y, z, rx, ry, rz, bone, { u = 10, v = 7, sculpt, morph, from = 0, to = 1 } = {}) {
    const s0 = this.n;
    for (let i = 0; i <= v; i++) { const f = (from + (to - from) * i / v) * Math.PI; for (let j = 0; j < u; j++) { const a = j / u * Math.PI * 2, n = [Math.sin(f) * Math.cos(a), Math.cos(f), Math.sin(f) * Math.sin(a)]; let p = [x + n[0] * rx, y + n[1] * ry, z + n[2] * rz]; if (sculpt) p = sculpt(n, p); this.vert(...p, [[bone, 1]], morph?.(p)); } }
    for (let i = 0; i < v; i++) for (let j = 0; j < u; j++) { const a = s0 + i * u + j, b = s0 + i * u + (j + 1) % u; this.i.push(a, b, a + u, b, b + u, a + u); } return this;
  }
  // A cord through points; closed for rims. rw widens it across the path for webbing.
  tube(pts, r, bone, { closed = false, seg = 6, wide = 1 } = {}) {
    const s0 = this.n, n = pts.length, P = pts.map((p) => V(...p)), up = V(0, 1, 0), T = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0);
    for (let i = 0; i < n; i++) { T.subVectors(P[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], P[closed ? (i + n - 1) % n : Math.max(0, i - 1)]).normalize(); a.set(0, 0, 1).addScaledVector(T, -T.z); if (a.lengthSq() < 0.01) a.copy(up).addScaledVector(T, -T.y); a.normalize(); b.crossVectors(T, a); for (let j = 0; j < seg; j++) { const q = j / seg * Math.PI * 2, c = Math.cos(q) * r * wide, d = Math.sin(q) * r; this.vert(P[i].x + a.x * c + b.x * d, P[i].y + a.y * c + b.y * d, P[i].z + a.z * c + b.z * d, [[bone, 1]]); } }
    for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j < seg; j++) { const p = s0 + i * seg + j, q = s0 + i * seg + (j + 1) % seg, e = s0 + ((i + 1) % n) * seg + j, f = s0 + ((i + 1) % n) * seg + (j + 1) % seg; this.i.push(p, q, e, q, f, e); } return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeVertexNormals();
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.morphTargetsRelative = true; g.morphAttributes.position = this.m.map((m) => new THREE.Float32BufferAttribute(m, 3)); g.boundingSphere = new THREE.Sphere(V(0, 0.45, 0), 1.0); return g;
  }
}
const mix = (a, b, t) => [[a, 1 - t], [b, t]];

function sculptPerson(L) {
  const k = new Clay(), wide = L.build, sh = 1 + wide * 0.10, skin = L.skin, H = B.head;
  // ---- head: a cranium that narrows to the jaw, with cheeks, brow and chin
  const hy = 0.775, hx = 0.008, HR = [0.071, 0.083, 0.063];
  k.tint(skin).ball(hx, hy, 0, ...HR, H, { u: 18, v: 14, sculpt: (n, p) => { const low = smooth(-0.05, -0.95, n[1]); p[2] *= 1 - 0.30 * low * (1 - L.jaw * 0.5); p[0] = hx + (p[0] - hx) * (1 - 0.16 * low * (n[0] < 0 ? 1.7 : 0.35)); if (n[0] > 0.3) { p[0] += 0.0045 * Math.exp(-((n[1] + 0.95) ** 2) * 9) + 0.0035 * Math.exp(-((n[1] - 0.30) ** 2) * 30); p[0] -= 0.0045 * Math.exp(-((n[1] - 0.06) ** 2) * 40 - ((Math.abs(n[2]) - 0.40) ** 2) * 30); p[0] += 0.003 * Math.exp(-((n[1] + 0.28) ** 2) * 26 - ((Math.abs(n[2]) - 0.52) ** 2) * 18); } return p; } });
  k.tint(skin).loft([{ x: 0, y: 0.640, rx: 0.034, rz: 0.038, w: [[B.chest, 1]] }, { x: 0.001, y: 0.672, rx: 0.029, rz: 0.030, w: mix(B.chest, B.neck, 0.7) }, { x: 0.003, y: 0.718, rx: 0.030, rz: 0.030, w: mix(B.neck, H, 0.7) }], 10, false);
  const fx = hx + 0.066, ey = hy + 0.008, ez = 0.0265;
  k.tint(skin, 0.97).ball(fx + 0.004, hy - 0.012, 0, 0.0125, 0.0165, 0.0095, H, { u: 8, v: 6, sculpt: (n, p) => { p[0] += n[1] < 0 ? 0.004 : -0.004 * n[1]; return p; } }); // nose
  for (const s of [-1, 1]) {
    k.tint(skin, 0.93).ball(hx - 0.004, hy - 0.004, s * 0.063, 0.013, 0.019, 0.007, H, { u: 8, v: 5 });
    const lid = (p) => [[0, (ey - 0.004 - p[1]) * 0.93, 0], [0, (p[1] < ey ? 0.0022 : 0), 0], [0, 0, 0], [0, 0, 0]];
    k.tint(0xf4f1ea).ball(fx - 0.0075, ey, s * ez, 0.0085, 0.0098, 0.0122, H, { u: 10, v: 7, morph: lid }); k.tint(L.iris).ball(fx - 0.0006, ey, s * (ez - 0.001), 0.0038, 0.0066, 0.0066, H, { u: 8, v: 5, morph: lid }); k.tint(0x0c0a0a).ball(fx + 0.0022, ey, s * (ez - 0.001), 0.0020, 0.0036, 0.0036, H, { u: 6, v: 4, morph: lid });
    const brow = (p) => { const inner = 1 - clamp((Math.abs(p[2]) - 0.012) / 0.03, 0, 1); return [[0, -0.001, 0], [0, 0.003, 0], [0, 0.007 * inner - 0.002, 0], [0, 0.001, 0]]; };
    k.tint(L.hair, 0.85).ball(fx - 0.0015, ey + 0.0195, s * ez, 0.0045, 0.0028, 0.0150, H, { u: 8, v: 4, sculpt: (n, p) => { p[1] += 0.004 * (1 - ((Math.abs(p[2]) - ez) / 0.014) ** 2); p[0] -= Math.max(0, Math.abs(p[2]) - 0.02) * 0.32; return p; }, morph: brow });
  }
  { // mouth: one soft lip form; corners carry the expression
    const my = hy - 0.041, lip = (p) => { const e = Math.min(1, Math.abs(p[2]) / 0.019), o = p[1] - my; return [[0, 0, 0], [-0.002 * e, 0.0085 * e * e - 0.0025 * (1 - e), p[2] * 0.24], [0, -0.006 * e * e + 0.0012 * (1 - e), -p[2] * 0.10], [0.001, o * 2.6 - 0.002, -p[2] * 0.16]]; };
    k.tint(new THREE.Color(skin).lerp(new THREE.Color(0x9a3a34), 0.55)).ball(fx - 0.0052, my, 0, 0.0048, 0.0036, 0.0190, H, { u: 12, v: 6, sculpt: (n, p) => { p[0] -= (Math.abs(p[2]) / 0.019) ** 2 * 0.0065; return p; }, morph: lip });
  }
  if (L.beard) k.tint(new THREE.Color(L.hair).lerp(new THREE.Color(L.skin), 0.24).getHex(), 1).ball(hx + 0.004, hy - 0.010, 0, 0.0715, 0.081, 0.0625, H, { u: 24, v: 7, from: 0.60, to: 0.97, sculpt: (n, p) => { const low = smooth(-0.05, -0.95, n[1]), back = smooth(0.38, -0.12, n[0]); p[1] -= 0.019 * smooth(0.62, 0.90, n[0] / (Math.hypot(n[0], n[2]) || 1)) * (1 - smooth(-0.31, -0.80, n[1])); p[2] *= 1 - 0.27 * low; p[0] = hx + (p[0] - hx) * (1 - 0.15 * low * (n[0] < 0 ? 1.9 : 0.25)) + (n[0] > 0.2 ? 0.003 : -0.004); for (const [j, c] of [[0, hx], [1, hy], [2, 0]]) p[j] = c + (p[j] - c) * (1 - 0.16 * back); /* the beard follows the jaw and ends at the ear */ return p; } });
  if (L.glasses) { k.tint(0x22242a); for (const s of [-1, 1]) { k.tube(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.2832; return [fx + 0.0085 - 0.004 * Math.max(0, s * Math.cos(a)), ey + Math.sin(a) * 0.0150, s * (ez + 0.001) + Math.cos(a) * 0.0172]; }), 0.0021, H, { closed: true, seg: 5 }); k.ball(fx - 0.032, ey + 0.004, s * 0.058, 0.036, 0.0018, 0.0020, H, { u: 6, v: 3 }); } k.ball(fx + 0.010, ey + 0.003, 0, 0.002, 0.002, 0.010, H, { u: 6, v: 3 }); }
  hairdo(k, L, hx, hy, HR);
  // ---- torso and clothes
  const C = B.chest, S = B.spine, P = B.hips, chestW = 0.090 * sh, w = 1 + wide * 0.20;
  const torso = [{ y: 0.395, rx: 0.064 * w, rz: 0.081 * w, w: [[P, 1]], sq: 1.25 }, { y: 0.435, rx: 0.065 * w, rz: 0.082 * w, w: mix(P, S, 0.25), sq: 1.2 }, { y: 0.490, rx: 0.060 * w, rz: 0.074 * w, w: mix(P, S, 0.8), fx: 1 + 0.10 * Math.max(0, wide), sq: 1.15 }, { y: 0.545, rx: 0.063 * w, rz: 0.081 * (sh + wide * 0.05), w: mix(S, C, 0.6), sq: 1.2 }, { x: 0.002, y: 0.600, rx: 0.066 * sh, rz: 0.094 * sh, w: [[C, 1]], sq: 1.25 }, { x: 0, y: 0.638, rx: 0.058 * sh, rz: 0.099 * sh, w: [[C, 1]], sq: 1.15 }, { x: -0.002, y: 0.660, rx: 0.046, rz: 0.070, w: [[C, 1]] }, { x: 0, y: 0.672, rx: 0.036, rz: 0.040, w: mix(C, B.neck, 0.35) }]; void chestW;
  const top = L.top, hem = L.outfit === 'long' ? 0.300 : L.outfit === 'coat' ? 0.330 : 0.392;
  k.tint(top); const rings = torso.map((r) => ({ ...r })); if (hem < 0.39) rings.unshift({ y: hem, rx: 0.076 * w, rz: 0.094 * w, w: [[P, 1]], sq: 1.1 }); rings[0].rx *= 1.04; rings[0].rz *= 1.03; k.loft(rings, 16);
  k.tint(top, 0.72).loft([{ y: hem - 0.002, rx: rings[0].rx * 1.02, rz: rings[0].rz * 1.02, w: [[P, 1]], sq: 1.15 }, { y: hem + 0.012, rx: rings[0].rx * 1.02, rz: rings[0].rz * 1.02, w: [[P, 1]], sq: 1.15 }], 16, false); // hem band
  if (L.outfit === 'hoodie') { k.tint(top, 0.88).ball(-0.040, 0.668, 0, 0.034, 0.030, 0.056, C, { u: 12, v: 6 }); k.tint(top, 0.80).ball(0.062 * w, 0.478, 0, 0.012, 0.030, 0.050, S, { u: 10, v: 5 }); }
  if (L.outfit === 'jacket' || L.outfit === 'coat') { k.tint(L.under); k.ball(0.036, 0.618, 0, 0.036, 0.058, 0.026, C, { u: 10, v: 7 }); k.tint(top, 0.80); for (const s of [-1, 1]) k.ball(0.044, 0.640, s * 0.030, 0.024, 0.036, 0.013, C, { u: 8, v: 5, sculpt: (n, p) => { p[2] += (p[1] - 0.640) * s * 0.35; return p; } }); k.tint(top, 0.62).ball(0.068 * w, 0.52, 0, 0.004, 0.105, 0.0035, S, { u: 6, v: 5 }); }
  else k.tint(L.outfit === 'tee' ? L.under : top, 0.92).loft([{ y: 0.664, rx: 0.041, rz: 0.044, w: [[C, 1]] }, { x: 0.001, y: 0.680, rx: 0.036, rz: 0.038, w: mix(C, B.neck, 0.4) }], 12, false);
  if (L.role) { // staff read by silhouette as well as color: cap, lanyard badge, radio, belt pouch
    k.tint(0xf4efe2).ball(0.066, 0.585, 0.030, 0.004, 0.017, 0.013, C, { u: 8, v: 5 }); k.tint(0xf0c14a).ball(0.067, 0.594, 0.030, 0.0045, 0.004, 0.011, C, { u: 6, v: 3 }); k.tint(0x16181b).ball(-0.014, 0.425, 0.088 * w, 0.020, 0.026, 0.012, P, { u: 8, v: 5 }); if (L.role === 'tech') k.tint(0x6a4a2c).ball(-0.010, 0.418, -0.092 * w, 0.034, 0.030, 0.016, P, { u: 8, v: 5 });
    k.tint(0xf3e7c8, 0.95).loft([{ y: 0.553, rx: 0.0655 * w, rz: 0.0855 * sh, w: mix(S, C, 0.6), sq: 1.2 }, { y: 0.566, rx: 0.0665 * w, rz: 0.0880 * sh, w: mix(S, C, 0.7), sq: 1.2 }], 16, false);
  } else if (L.bag) { k.tint(L.bagTint).ball(-0.088, 0.568, 0, 0.038, 0.074, 0.062, C, { u: 12, v: 8, sculpt: (n, p) => { p[0] = Math.min(p[0], -0.054); return p; } }); k.tint(L.bagTint, 0.7).ball(-0.120, 0.545, 0, 0.012, 0.034, 0.044, C, { u: 10, v: 5 }); for (const s of [-1, 1]) k.tube([[-0.066, 0.640, s * 0.046], [-0.030, 0.6720, s * 0.054], [0.018, 0.6690, s * 0.057], [0.052, 0.640, s * 0.060], [0.0715, 0.600, s * 0.063], [0.0700, 0.560, s * 0.070], [0.040, 0.520, s * 0.0870], [-0.030, 0.500, s * 0.080]].map(([x, y, z]) => [x * (x > 0 ? sh : 1), y, z]), 0.0045, C, { wide: 2.5 }); }
  // ---- limbs with weighted elbows and knees
  for (const s of [-1, 1]) {
    const A = s < 0 ? B.armL : B.armR, F = A + 1, N = A + 2, z = s * SHZ, long = L.outfit !== 'tee', fat = 1 + wide * 0.16;
    k.tint(top); const e = SHY - UPPER, cuff = long ? e - FORE + 0.012 : SHY - 0.082; const sleeve = [{ y: SHY + 0.018, z: z * 0.80, rx: 0.020, rz: 0.012, w: [[C, 0.8], [A, 0.2]] }, { y: SHY + 0.013, z: z * 0.90, rx: 0.028 * fat, rz: 0.021 * fat, w: [[C, 0.5], [A, 0.5]] }, { y: SHY - 0.004, z: z * 0.99, rx: 0.032 * fat, rz: 0.027 * fat, w: [[C, 0.2], [A, 0.8]] }, { y: SHY - 0.036, z: z * 1.02, rx: 0.031 * fat, rz: 0.028 * fat, w: [[A, 1]] }, { y: SHY - 0.075, z: z * 1.03, rx: 0.029 * fat, rz: 0.027 * fat, w: [[A, 1]] }];
    if (long) sleeve.push({ y: e + 0.018, z: z * 1.02, rx: 0.027 * fat, rz: 0.025 * fat, w: mix(A, F, 0.25) }, { y: e - 0.012, z: z * 1.01, rx: 0.026 * fat, rz: 0.024 * fat, w: mix(A, F, 0.75) }, { y: e - 0.055, z, rx: 0.024 * fat, rz: 0.022 * fat, w: [[F, 1]] }, { y: cuff, z, rx: 0.0205, rz: 0.0195, w: [[F, 1]] }); else sleeve[4].y = cuff; k.loft(sleeve, 10);
    k.tint(skin); if (!long) k.loft([{ y: cuff + 0.01, z: z * 1.03, rx: 0.022 * fat, rz: 0.021 * fat, w: [[A, 1]] }, { y: e + 0.016, z: z * 1.02, rx: 0.0205 * fat, rz: 0.0195 * fat, w: mix(A, F, 0.25) }, { y: e - 0.012, z: z * 1.01, rx: 0.0205 * fat, rz: 0.0195 * fat, w: mix(A, F, 0.75) }, { y: e - 0.050, z, rx: 0.0195 * fat, rz: 0.018 * fat, w: [[F, 1]] }, { y: e - FORE, z, rx: 0.0145, rz: 0.0125, w: mix(F, N, 0.5) }], 9);
    const hy2 = e - FORE - 0.026; k.ball(0.002, hy2, z, 0.0185, 0.031, 0.0125, N, { u: 9, v: 7, sculpt: (n, p) => { if (n[1] < -0.2) p[0] += 0.006 * -n[1]; return p; } }); k.ball(0.016, hy2 + 0.008, z - s * 0.004, 0.008, 0.017, 0.007, N, { u: 6, v: 4 });
    const T = s < 0 ? B.legL : B.legR, K = T + 1, Ft = T + 2, lz = s * HIPZ, kn = HIP - THIGH, short = L.shorts; k.tint(L.pants);
    const leg = [{ y: HIP + 0.022, z: lz * 0.93, rx: 0.053 * fat, rz: 0.041 * fat, w: [[P, 0.7], [T, 0.3]] }, { y: HIP - 0.030, z: lz, rx: 0.050 * fat, rz: 0.0405 * fat, w: [[P, 0.15], [T, 0.85]] }, { y: HIP - 0.095, z: lz, rx: 0.044 * fat, rz: 0.038 * fat, w: [[T, 1]] }, { y: kn + 0.028, z: lz, x: 0.002, rx: 0.037, rz: 0.034, w: mix(T, K, 0.25) }];
    if (!short) leg.push({ y: kn - 0.008, z: lz, x: 0.003, rx: 0.035, rz: 0.032, w: mix(T, K, 0.7) }, { y: kn - 0.055, z: lz, x: -0.003, rx: 0.034, rz: 0.031, w: [[K, 1]] }, { y: ANKLE + 0.052, z: lz, rx: 0.029, rz: 0.027, w: [[K, 1]] }, { y: ANKLE - 0.004, z: lz, rx: 0.031, rz: 0.028, w: mix(K, Ft, 0.35) }); k.loft(leg, 11);
    if (short) { k.tint(skin).loft([{ y: kn + 0.034, z: lz, rx: 0.029, rz: 0.027, w: mix(T, K, 0.2) }, { y: kn - 0.004, z: lz, x: 0.003, rx: 0.028, rz: 0.026, w: mix(T, K, 0.7) }, { y: kn - 0.050, z: lz, x: -0.005, rx: 0.029, rz: 0.025, w: [[K, 1]] }, { y: ANKLE + 0.045, z: lz, rx: 0.019, rz: 0.018, w: [[K, 1]] }, { y: ANKLE + 0.018, z: lz, rx: 0.019, rz: 0.018, w: mix(K, Ft, 0.5) }], 10); k.tint(0xf0ebe0).loft([{ y: ANKLE + 0.044, z: lz, rx: 0.022, rz: 0.021, w: [[K, 1]] }, { y: ANKLE - 0.004, z: lz, rx: 0.023, rz: 0.022, w: mix(K, Ft, 0.5) }], 9, false); }
    k.tint(L.shoes).ball(0.024, 0.030, lz, 0.066, 0.034, 0.031, Ft, { u: 14, v: 8, sculpt: (n, p) => { p[1] = Math.max(0.010, p[1]); if (n[0] > 0) p[1] = 0.010 + (p[1] - 0.010) * (1 - 0.34 * n[0]); p[2] = lz + (p[2] - lz) * (1 + 0.10 * n[0]); return p; } }); k.tint(L.shoes === 0xe9e4da ? 0xc9b9a0 : 0xd8d2c6, 0.9).loft([{ x: 0.024, y: 0.000, z: lz, rx: 0.066, rz: 0.031, w: [[Ft, 1]], sq: 1.1 }, { x: 0.024, y: 0.012, z: lz, rx: 0.068, rz: 0.0325, w: [[Ft, 1]], sq: 1.1 }], 14);
  }
  return k.geometry();
}
function hairdo(k, L, hx, hy, R) {
  const H = B.head, cap = (g, from, to, back, side = 1, lift = 0) => k.ball(hx - 0.004, hy + 0.004 + lift, 0, R[0] + g, R[1] + g, R[2] + g * side, H, { u: 18, v: 9, from, to, sculpt: (n, p) => { const face = smooth(0.15, 0.62, n[0]); if (n[1] < 0.42) { p[0] -= face * 0.030; p[1] += face * 0.028 * (1 - Math.abs(n[2]) * 0.6); } if (n[0] < 0 && n[1] < 0.2) p[0] -= back; return p; } });
  if (L.role) { k.tint(L.hair); cap(0.006, 0, 0.56, 0.002); k.tint(L.top, 0.92).ball(hx - 0.004, hy + 0.030, 0, R[0] + 0.012, 0.068, R[2] + 0.012, H, { u: 18, v: 7, to: 0.52 }); k.tint(L.top, 0.72).ball(hx + 0.074, hy + 0.034, 0, 0.040, 0.006, 0.050, H, { u: 14, v: 5, sculpt: (n, p) => { p[1] -= Math.abs(p[2]) * 0.22 + Math.max(0, n[0]) * 0.006; return p; } }); k.tint(0xf4ead0).ball(hx + 0.069, hy + 0.058, 0, 0.006, 0.013, 0.017, H, { u: 8, v: 5 }); return; }
  k.tint(L.hair);
  if (L.style === 0) { cap(0.008, 0, 0.55, 0.002); k.ball(hx + 0.026, hy + 0.074, 0.006, 0.048, 0.020, 0.048, H, { u: 12, v: 6 }); } // swept crop
  else if (L.style === 1) { cap(0.010, 0, 0.60, 0.004); k.ball(hx - 0.088, hy + 0.040, 0, 0.030, 0.030, 0.030, H, { u: 10, v: 7 }); } // bun
  else if (L.style === 2) { cap(0.012, 0, 0.60, 0.012); for (const s of [-1, 1]) k.ball(hx - 0.012, hy - 0.044, s * 0.060, 0.040, 0.066, 0.018, H, { u: 9, v: 7 }); k.ball(hx - 0.054, hy - 0.050, 0, 0.026, 0.070, 0.058, H, { u: 12, v: 7 }); } // bob
  else if (L.style === 3) { for (let i = 0; i < 34; i++) { const y = 1 - (i + 0.5) / 34 * 1.15, r = Math.sqrt(1 - y * y), a = i * 2.4, n = [r * Math.cos(a), y, r * Math.sin(a)]; if (n[0] > 0.45 && y < 0.55) continue; k.ball(hx - 0.004 + n[0] * 0.076, hy + 0.010 + y * 0.088, n[2] * 0.071, 0.027, 0.026, 0.027, H, { u: 7, v: 5 }); } } // curls
  else if (L.style === 4) { k.tint(L.hatTint).ball(hx - 0.002, hy + 0.026, 0, R[0] + 0.012, 0.076, R[2] + 0.012, H, { u: 18, v: 8, to: 0.54 }); k.tint(L.hatTint, 0.76).loft([{ x: hx - 0.002, y: hy + 0.012, rx: R[0] + 0.015, rz: R[2] + 0.015, w: [[H, 1]] }, { x: hx - 0.002, y: hy + 0.036, rx: R[0] + 0.014, rz: R[2] + 0.014, w: [[H, 1]] }], 18, false); k.tint(L.hair).ball(hx - 0.030, hy - 0.012, 0, 0.046, 0.040, 0.062, H, { u: 12, v: 6 }); } // knit hat
  else if (L.style === 5) { cap(0.009, 0, 0.58, 0.004); for (let i = 0; i < 6; i++) k.ball(hx - 0.082 - 0.010 * Math.sin(i * 0.7), hy + 0.030 - i * 0.026, 0, 0.022 - i * 0.0018, 0.022, 0.020 - i * 0.0018, H, { u: 8, v: 5 }); } // ponytail
  else { cap(0.005, 0.10, 0.52, 0.001, 1); } // close crop
}

// ------------------------------------------------------------------ solving
const X = V(1, 0, 0), t1 = V(0, 0, 0), t2 = V(0, 0, 0), t3 = V(0, 0, 0), t4 = V(0, 0, 0), M = new THREE.Matrix4();
// Rotation taking the rest pose (bone pointing down, front +X) onto direction `dir`, front turned toward `front`.
function aim(out, dir, front) { t1.copy(dir).negate().normalize(); t2.copy(front).addScaledVector(t1, -front.dot(t1)); if (t2.lengthSq() < 1e-8) t2.copy(X); t2.normalize(); t3.crossVectors(t2, t1); M.makeBasis(t2, t1, t3); return out.setFromRotationMatrix(M); }
// Two-link solve from a to b; `pole` says which way the joint bends. Writes the two segment directions.
function reach(a, b, l1, l2, pole, d1, d2) {
  t4.subVectors(b, a); let d = t4.length(); const max = (l1 + l2) * 0.999; if (d > max) { t4.multiplyScalar(max / d); d = max; } if (d < 1e-4) { t4.set(0, -1e-3, 0); d = 1e-3; }
  const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), h = l1 * Math.sqrt(1 - c * c); t4.multiplyScalar(1 / d); const p = t1.copy(pole).addScaledVector(t4, -pole.dot(t4)); if (p.lengthSq() < 1e-8) p.set(0, 0, 1); p.normalize();
  d1.copy(t4).multiplyScalar(l1 * c).addScaledVector(p, h).normalize(); d2.copy(t4).multiplyScalar(d).addScaledVector(d1, -l1).normalize();
}

export class Cast {
  constructor(P) {
    this.P = P; this.geos = new Map(); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, envMapIntensity: 0.9 });
    // A soft wrap keeps faces and cloth readable on the shaded side without another light.
    this.mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float rim = pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 3.0); outgoingLight += diffuseColor.rgb * (0.05 + 0.16 * rim);\n#include <opaque_fragment>'); }; this.mat.customProgramCacheKey = () => 'cast';
    const Y = this.yard = P.vehicles.yard; Y.umbrellas = true; Y.castAll = true; const rig = Y.rig.bind(Y), pose = Y.pose.bind(Y); Y.rig = (kind, a, s) => kind === 'person' ? this.rig(a, s) : rig(kind, a, s); Y.pose = (r, ...args) => r.cast ? this.pose(r, ...args) : pose(r, ...args); this.still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  }
  look(a, s) {
    const staff = s.staff.find((w) => w.id === a.sid), tenant = s.tenants[a.tenant]; let seed = 17; for (const ch of String(tenant?.accountId || tenant?.name || staff?.name || a.look || a.id)) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
    const v = seed % 60, h = (k) => hash(v * 97 + k * 13 + 5), role = a.role && ROLE[a.role] ? a.role : null, outfit = role ? 'polo' : ['tee', 'hoodie', 'jacket', 'long', 'coat', 'tee', 'shirt'][Math.floor(h(1) * 7)];
    return { key: v + ':' + (role || ''), role, build: h(2) * 1.5 - 0.55, tall: 0.94 + 0.12 * h(3), jaw: h(4), skin: pick(SKIN, h(5)), hair: pick(HAIR, h(6)), iris: pick([0x4a2f1c, 0x2f5a44, 0x3a6280, 0x5b3b20], h(7)), top: role ? ROLE[role] : pick(TOPS, h(8)), under: h(9) > 0.5 ? 0xeee7d8 : 0x3a4350, pants: role ? 0x2c3138 : pick(PANTS, h(10)), shoes: pick(SHOES, h(11)), outfit: outfit === 'polo' ? 'shirt' : outfit, style: Math.floor(h(12) * 7), beard: h(13) > 0.76, glasses: h(14) > 0.72, shorts: !role && outfit === 'tee' && h(15) > 0.45, bag: !role && h(16) > 0.68, bagTint: pick([0x3a5a4a, 0x7a4a2a, 0x334a70, 0x8c3a34], h(17)), hatTint: pick([0xb5472f, 0x34506a, 0xd9a13b, 0x5a6b4a], h(18)), pace: 0.94 + 0.12 * h(19) };
  }
  rig(a, s) {
    const L = this.look(a, s); if (!this.geos.has(L.key)) this.geos.set(L.key, sculptPerson(L)); const root = new THREE.Group(), bones = BONES.map((n) => { const b = new THREE.Bone(); b.name = n; return b; });
    bones.forEach((b, i) => { if (PARENT[i] >= 0) { bones[PARENT[i]].add(b); b.position.copy(REST[i]).sub(REST[PARENT[i]]); } else b.position.copy(REST[i]); }); const body = new THREE.Group(); body.scale.set(1, L.tall, 1); body.add(bones[0]); root.add(body);
    const mesh = new THREE.SkinnedMesh(this.geos.get(L.key), this.mat); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = true; body.add(mesh); body.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones)); mesh.morphTargetInfluences = [0, 0, 0, 0];
    const shadow = new THREE.Mesh(this.P.r.geo.disc, this.P.r.mat.contactShadow); shadow.rotation.x = -Math.PI / 2; shadow.scale.set(0.34, 0.27, 1); shadow.position.y = 0.016; shadow.renderOrder = 2; root.add(shadow);
    const part = (name) => { const m = new THREE.Mesh(this.yard.parts.get(name), this.yard.cloth); m.castShadow = true; m.receiveShadow = true; root.add(m); return m; };
    const r = { cast: true, root, body, bones, mesh, L, wheels: [], limbs: [], travel: 0, blend: 0, seen: 0, phase: hash(a.id) * 1, speed: 0, seed: hash((a.id | 0) * 7 + 3), mood: s.tenants[a.tenant]?.sat, q: BONES.map(() => new THREE.Quaternion()), box: part('Parcel'), swingL: 0, swingR: 0, look: { yaw: 0, pitch: 0 } };
    if (a.kind === 'staff') { r.brush = part('Brush'); r.tool = new THREE.Group(); const t = new THREE.Mesh(this.P.r.geo.box, this.P.r.mat.darkMetal); t.scale.set(0.024, 0.13, 0.024); const e = new THREE.Mesh(this.P.r.geo.box, this.P.r.mat.metal); e.scale.set(0.02, 0.05, 0.045); e.position.y = -0.08; r.tool.add(t, e); r.tool.position.set(0.01, -0.03, 0); bones[B.handR].add(r.tool); }
    return r;
  }
  umbrella(r, on, a) {
    if (!on) { if (r.umb) r.umb.visible = false; return; }
    if (!r.umb) { const g = r.umb = new THREE.Group(), n = 8; if (!this.umbGeo) { const p = [], c = [], i = []; for (let j = 0; j < n; j++) { const a0 = j / n * 6.2832, a1 = (j + 1) / n * 6.2832, m = (a0 + a1) / 2, k = p.length / 3, sh = j % 2 ? 1 : 0.86; p.push(0, 0.16, 0, Math.cos(a0) * 0.20, 0.115, Math.sin(a0) * 0.20, Math.cos(a1) * 0.20, 0.115, Math.sin(a1) * 0.20, Math.cos(a0) * 0.33, 0.01, Math.sin(a0) * 0.33, Math.cos(m) * 0.300, 0.030, Math.sin(m) * 0.300, Math.cos(a1) * 0.33, 0.01, Math.sin(a1) * 0.33); for (let q = 0; q < 6; q++) c.push(sh, sh, sh); i.push(k, k + 2, k + 1, k + 1, k + 2, k + 4, k + 1, k + 4, k + 3, k + 2, k + 5, k + 4); } const q = this.umbGeo = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); q.setIndex(i); q.computeVertexNormals(); this.umbMats = [0x24507a, 0xb03c2c, 0x2c7a58, 0xd39a2e].map((h) => new THREE.MeshStandardMaterial({ color: h, vertexColors: true, roughness: 0.55, side: THREE.DoubleSide })); }
      const top = new THREE.Mesh(this.umbGeo, this.umbMats[Math.floor(r.seed * 4) % 4]); top.castShadow = true; top.position.y = 0.40; const st = new THREE.Mesh(this.P.r.geo.cyl, this.P.r.mat.darkMetal); st.scale.set(0.012, 0.56, 0.012); st.position.y = 0.28; g.add(top, st); r.root.add(g); } r.umb.visible = true;
  }
  // ---------------------------------------------------------------- one frame of one person
  pose(r, a, work, time, repair, dt, speed) {
    const R = this.P.r, quiet = !!this.still?.matches, live = !!speed && speed <= 2 && !quiet, L = r.L, bn = r.bones, load = r.box.visible = !!((a.carry && !a.cart) || a.bought), push = !!a.cart, id = (a.id | 0) + r.seed * 7;
    // ---- gait: phase advances by distance, so planted feet never slide
    const d = Math.max(0, r.travel - (r.seenTravel ?? r.travel)); r.seenTravel = r.travel; const v = dt > 0 ? d / dt : 0; r.speed += (Math.min(v, 6) - r.speed) * (dt > 0 ? 1 - Math.exp(-dt * 9) : 0);
    const S = clamp(0.50 + r.speed * 0.17, 0.50, 0.86) * (load || push ? 0.90 : 1) * L.pace, before = r.phase; r.phase += d / S; const g = quiet ? 0 : r.blend, gait = g, amp = S / 4, foot = [r.phase % 1, (r.phase + 0.5) % 1];
    r.step = 0; if (gait > 0.35) for (let k = 0; k < 2; k++) { const p0 = (before + k * 0.5) % 1, p1 = foot[k]; if (d > 0 && p1 < p0) r.step = k ? 1 : -1; } // the heel lands where its phase wraps
    const w1 = Math.PI * 2 * r.phase, sway = Math.sin(w1), idle = 1 - gait, bt = live ? time : 0, breath = Math.sin(bt * 1.7 + id) * 0.5 + 0.5, shift = Math.sin(bt * 0.55 + id * 2.1), ease = (k) => (live ? 1 - Math.exp(-dt * k) : 1);
    const damp = (key, to, k = 9) => (r[key] = (r[key] ?? to) + (to - (r[key] ?? to)) * ease(k));
    const talk = !load && !push && !work && !repair && gait < 0.3 && ['office', 'waitCart', 'atunit', 'wait'].includes(a.st), office = a.st === 'office', crouch = damp('crouch', repair ? 1 : 0, 6), stoop = damp('stoop', load && a.st === 'atunit' ? 1 - smooth(1, 7, a.wait || 0) : 0, 5), sweepK = damp('sweepK', work ? 1 : 0, 8), stroke = work && live ? Math.sin(time * 4.4 + id) : 0;
    const mood = r.mood == null ? 0.72 : r.mood, low = clamp((0.62 - mood) * 2, 0, 1);
    // ---- pelvis
    const hips = bn[B.hips], q = r.q, dip = gait * (0.010 + 0.020 * (0.5 + 0.5 * Math.cos(w1 * 2))) + breath * 0.0015, hy = HIP - dip - crouch * 0.155 - stoop * 0.085 - sweepK * 0.018 * (1 + stroke * 0.4) - idle * 0.004;
    hips.position.set(crouch * -0.045 - stoop * 0.055, hy, gait * 0.010 * -sway + idle * shift * 0.011 * (1 - crouch)); const E = this.E ||= new THREE.Euler(), set = (i, x, y, z) => q[i].setFromEuler(E.set(x, y, z, 'YZX'));
    set(B.hips, gait * 0.045 * sway + idle * shift * 0.045 * (1 - crouch), gait * 0.10 * sway * (push || load ? 0.4 : 1), 0);
    const lean = damp('lean', repair ? -0.30 : work ? -0.17 - 0.06 * stroke : push ? -0.15 : load ? 0.085 - stoop * 0.42 : -0.035 * gait - low * 0.05 - r.speed * 0.012 * gait, 8), turn = work ? 0.18 * stroke : repair ? 0.04 * Math.sin(time * 5) : load || push ? 0 : -gait * 0.17 * sway + idle * shift * 0.03;
    const spineQ = this.qa ||= new THREE.Quaternion(); q[B.spine].copy(q[B.hips]).multiply(spineQ.setFromEuler(E.set(-gait * 0.030 * sway - idle * shift * 0.03, turn * 0.5, lean * 0.5, 'YZX'))); q[B.chest].copy(q[B.spine]).multiply(spineQ.setFromEuler(E.set(-gait * 0.030 * sway - idle * shift * 0.03, turn * 0.5, lean * 0.5 - breath * 0.012, 'YZX')));
    // ---- head: balances the body and looks at someone real
    const look = this.attention(r, a, talk, work, repair, load, time, live); r.look.yaw += (look.yaw - r.look.yaw) * ease(look.fast ? 7 : 3.4); r.look.pitch += (look.pitch - r.look.pitch) * ease(4);
    set(B.head, talk && office ? 0.05 * Math.sin(bt * 1.3 + id) : idle * shift * -0.03, r.look.yaw * 0.72, r.look.pitch * 0.72 - gait * 0.010 * Math.cos(w1 * 2) + (talk ? 0.045 * Math.max(0, Math.sin(bt * 2.6 + id * 3)) * -1 : 0)); set(B.neck, 0, r.look.yaw * 0.30, r.look.pitch * 0.35 + lean * 0.35);
    // ---- commit the trunk, in root space
    const pos = this.pos ||= REST.map((p) => p.clone()); const put = (i, parent, o) => pos[i].copy(o).applyQuaternion(q[parent]).add(pos[parent]); pos[B.hips].copy(hips.position); for (const i of [B.spine, B.chest]) put(i, PARENT[i], bn[i].position); for (const i of [B.armL, B.armR]) put(i, B.chest, bn[i].position); for (const i of [B.legL, B.legR]) put(i, B.hips, bn[i].position); const inv = this.inv ||= new THREE.Quaternion(), local = (i, p) => bn[i].quaternion.copy(inv.copy(q[p]).invert()).multiply(q[i]);
    hips.quaternion.copy(q[B.hips]); local(B.spine, B.hips); local(B.chest, B.spine); bn[B.neck].quaternion.copy(q[B.neck]); bn[B.head].quaternion.copy(q[B.head]);
    // ---- legs
    const d1 = this.d1 ||= V(0, 0, 0), d2 = this.d2 ||= V(0, 0, 0), tg = this.tg ||= V(0, 0, 0), pole = this.pole ||= V(1, 0, 0), front = this.front ||= V(1, 0, 0);
    for (let k = 0; k < 2; k++) {
      const s = k ? 1 : -1, T = k ? B.legR : B.legL, p = foot[k]; let fx, fy = ANKLE, roll = 0;
      if (p < 0.5) { const u = p * 2; fx = amp * (1 - 2 * u); roll = u < 0.18 ? 0.34 * (1 - u / 0.18) : u > 0.62 ? -0.62 * smooth(0.62, 1, u) : 0; fy += u > 0.62 ? 0.040 * smooth(0.62, 1, u) : u < 0.18 ? 0.008 * (1 - u / 0.18) : 0; } else { const u = (p - 0.5) * 2, e = u * u * (3 - 2 * u); fx = amp * (-1 + 2 * e); fy += 0.040 * (1 - u) * (1 - u) + 0.052 * Math.sin(Math.PI * Math.min(1, u * 1.06)); roll = -0.62 * (1 - smooth(0, 0.45, u)) + 0.34 * smooth(0.55, 1, u); }
      const stand = (k ? 0.012 : -0.010) + (work ? s * 0.055 : 0) + crouch * (k ? 0.085 : -0.105) + stoop * s * 0.03; tg.set(fx * gait + stand * idle, ANKLE + (fy - ANKLE) * gait + crouch * (k ? 0 : 0.045), s * (HIPZ + 0.004 + 0.006 * idle + crouch * 0.022) - gait * s * 0.012); roll = roll * gait + crouch * (k ? 0 : -0.95);
      pole.set(1, 0.05, s * (0.06 + crouch * 0.12)); reach(pos[T], tg, THIGH, SHIN, pole, d1, d2); front.set(1, 0, s * 0.06); aim(q[T], d1, front); aim(q[T + 1], d2, front); q[T + 2].setFromEuler(E.set(0, -s * 0.10, roll, 'YZX')); local(T, B.hips); local(T + 1, T); local(T + 2, T + 1);
    }
    // ---- load, broom and arms
    const by = 0.470 - dip * 0.8 - stoop * 0.245 + gait * 0.006 * Math.cos(w1 * 2 + 0.6); r.box.position.set(0.178 + stoop * 0.075, by, 0); r.box.rotation.set(0, 0, stoop * -0.10); if (r.brush) { r.brush.visible = !!work; const sw = 0.10 * stroke; r.brush.rotation.z = 0.17 + sw; r.brush.position.set(0.18 + 0.8 * sw, 0.5055 * Math.cos(r.brush.rotation.z) + 0.0225 * Math.sin(r.brush.rotation.z), 0); } if (r.tool) r.tool.visible = !!repair;
    const raining = !!R.rainK && !load && !push && !work && !repair && !(a.f > 0) && !R.sim.D.shellAt[Math.floor(a.y) * R.sim.s.W + Math.floor(a.x)] && a.kind === 'cust' && a.st !== 'office'; this.umbrella(r, raining, a);
    const hello = this.greet(r, a, dt, live), door = a.st === 'atunit' && !load && !push && live && r.elapsed < 0.95 ? Math.sin(Math.PI * clamp(r.elapsed / 0.95, 0, 1)) : 0, gest = talk && live ? smooth(0.1, 0.9, Math.sin(bt * 0.9 + id * 1.3)) : 0;
    for (let k = 0; k < 2; k++) {
      const s = k ? 1 : -1, A = k ? B.armR : B.armL, key = k ? 'swingR' : 'swingL', want = gait * (0.55 + r.speed * 0.10) * -s * sway * (load || push ? 0 : 1); r[key] += (want - r[key]) * (dt > 0 ? 1 - Math.exp(-dt * 13) : 1); const sw = r[key]; let hold = true;
      pole.set(-0.75, -0.55, s * 0.55); front.set(0.2, 0.2, -s);
      if (load) tg.set(r.box.position.x - 0.020 + 0.012 * s, by - 0.050, s * 0.070); else if (push) tg.set(0.196, 0.462, s * 0.066); else if (work) { const y = k ? 0.560 : 0.415; tg.set(r.brush.position.x - (y - r.brush.position.y) * Math.tan(r.brush.rotation.z), y, s * 0.012); }
      else if (repair) { const tap = Math.max(0, Math.sin(time * 5.2 + id)); if (k) tg.set(0.215, 0.385 + 0.030 * tap, 0.030); else tg.set(0.190, 0.330, -0.050); }
      else if (raining && k) tg.set(0.075, 0.520, 0.075);
      else if (hello > 0 && k) { tg.set(0.075, 0.520 + 0.285 * hello, SHZ + 0.075 + 0.045 * Math.sin(time * 9.5) * hello); pole.set(-0.2, -0.8, 0.9); }
      else if (door > 0.02 && k) tg.set(0.150 + 0.030 * door, 0.38 + 0.40 * r.elapsed * door, 0.070);
      else if (gest > 0.05 && (k || r.seed > 0.6)) tg.set(0.130 + 0.018 * Math.sin(bt * 5.1 + id + k), 0.485 + 0.070 * gest + 0.020 * Math.sin(bt * 3.7 + k * 2), s * (0.095 + 0.030 * gest));
      else hold = false;
      const m = damp(k ? 'holdR' : 'holdL', hold ? 1 : 0, 9), free = this.free ||= V(0, 0, 0); // loose arm: shoulder swing, elbow trails
      const el = 0.20 + 0.34 * Math.max(0, sw) + 0.16 * gait, f1 = sw * 0.95 + 0.04, f2 = f1 + el; free.set(Math.sin(f1) * UPPER + Math.sin(f2) * FORE, -Math.cos(f1) * UPPER - Math.cos(f2) * FORE, s * (0.026 + 0.012 * (L.build + 0.5))).add(pos[A]); if (idle > 0.5 && !hold && L.style % 2 === 0 && k && !talk && a.kind === 'staff') free.set(pos[A].x + 0.02, 0.405, s * (SHZ + 0.012));
      const last = r[k ? 'handR' : 'handL'] ||= tg.clone(); if (hold) last.copy(tg); tg.copy(free).lerp(last, m); if (m < 0.5) pole.set(-1, -0.2, s * 0.15); reach(pos[A], tg, UPPER, FORE, pole, d1, d2); aim(q[A], d1, front); aim(q[A + 1], d2, front); local(A, B.chest); local(A + 1, A); bn[A + 2].rotation.set(0, 0, hello > 0 && k ? -0.15 : load ? 0.35 : -0.05 - 0.10 * sw);
      if (raining && k && r.umb) { r.umb.position.set(tg.x, tg.y + 0.02, tg.z - 0.02); r.umb.rotation.set(-0.06, 0, -0.07 + 0.02 * sway); }
    }
    // ---- face
    const m = r.mesh.morphTargetInfluences, bl = (time * 0.27 + r.seed * 5) % 1; m[0] = live && (bl < 0.035 || (r.seed > 0.5 && bl > 0.05 && bl < 0.08)) ? 1 : 0; const glad = hello > 0 ? 1 : talk && mood > 0.6 ? 0.6 : r.returning ? 0.7 : clamp((mood - 0.58) * 1.6, 0, 0.5); m[1] += (glad - m[1]) * ease(5); m[2] += (Math.max(low, repair ? 0.25 : 0) - m[2]) * ease(4); m[3] = talk && office && live ? clamp(Math.sin(time * 11 + id) * Math.sin(time * 3.1 + id * 2) * 1.2, 0, 1) : 0;
  }
  // Who or what this person is looking at: the walker, a companion, the work in hand, or the way ahead.
  attention(r, a, talk, work, repair, load, time, live) {
    const o = r.want ||= { yaw: 0, pitch: 0, fast: false }; o.fast = false; o.yaw = live ? 0.30 * Math.sin(time * 0.43 + r.seed * 9) * (r.blend > 0.4 ? 0.35 : 1) : 0; o.pitch = -0.02; if (work) { o.yaw = 0; o.pitch = -0.42; return o; } if (repair) { o.yaw = 0.06; o.pitch = -0.30; return o; } if (load && a.st === 'atunit') { o.yaw = 0; o.pitch = -0.30; return o; }
    const to = (x, z, y) => { const h = r.root.rotation.y, dx = x - r.root.position.x, dz = z - r.root.position.z, d = Math.hypot(dx, dz) || 1, f = dx * Math.cos(h) - dz * Math.sin(h), l = dx * Math.sin(h) + dz * Math.cos(h), yaw = -Math.atan2(l, f); if (Math.abs(yaw) > 1.45) return false; o.yaw = clamp(yaw, -1.15, 1.15); o.pitch = clamp(Math.atan2(y - 0.77, d), -0.5, 0.45); o.fast = true; return true; };
    const cam = this.P.r.fpCam; if (cam && !this.P.r.streetCam) { const dx = cam.position.x - r.root.position.x, dz = cam.position.z - r.root.position.z; if (dx * dx + dz * dz < 7.5 && to(cam.position.x, cam.position.z, cam.position.y - r.root.position.y)) return o; }
    if (talk || r.blend < 0.3) { let best = null, bd = 2.6; for (const q of this.yard.live.values()) { if (!q.cast || q === r) continue; const d = Math.hypot(q.root.position.x - r.root.position.x, q.root.position.z - r.root.position.z); if (d < bd) { bd = d; best = q; } } if (best && Math.sin(time * 0.6 + r.seed * 4) > -0.45) to(best.root.position.x, best.root.position.z, 0.77); }
    return o;
  }
  // A short wave the first time the player walks up to someone whose hands are free.
  greet(r, a, dt, live) {
    const cam = this.P.r.fpCam; if (cam && !this.P.r.streetCam && !r.met) { const d = Math.hypot(cam.position.x - r.root.position.x, cam.position.z - r.root.position.z); if (d < 2.3 && d > 0.5 && !a.carry && !a.cart && Math.abs(r.look.yaw) < 1.0) { r.met = true; r.wave = 1.7; } }
    if (!(r.wave > 0) || !live) return 0; r.wave -= dt; return smooth(0, 0.3, r.wave) * smooth(1.7, 1.35, r.wave);
  }
  dispose() { for (const g of this.geos.values()) g.dispose(); this.geos.clear(); this.mat.dispose(); this.umbGeo?.dispose(); for (const m of this.umbMats || []) m.dispose(); }
}
