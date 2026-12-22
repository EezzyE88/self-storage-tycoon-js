// Shared kit for the Atelier presentation: palette, wall frames, lettering quads and shader noise. Presentation only.
import * as THREE from 'three';

export const hash = (n) => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Linear-space tints. One restrained family: limewash, deep teal metal, bronze, oiled timber, fired brick.
export const T = {
  lime: [0.86, 0.81, 0.71], limeLow: [0.62, 0.56, 0.47], stone: [0.66, 0.62, 0.55], bronze: [0.055, 0.062, 0.062],
  teal: [0.038, 0.128, 0.138], tealLit: [0.060, 0.185, 0.195], timber: [0.78, 0.55, 0.36], cream: [0.90, 0.84, 0.72],
  brick: [0.47, 0.20, 0.125], galv: [0.62, 0.65, 0.66], lamp: [1.0, 0.83, 0.56], dark: [0.02, 0.024, 0.026],
};

// A local frame on a wall: u runs along it, v points out of it, y up. Directions are always axis aligned.
export class Frame {
  constructor(cx, cz, d, base = 0) { Object.assign(this, { cx, cz, dx: d[0], dz: d[1], sx: -d[1], sz: d[0], base }); }
  pt(u, v, y) { return [this.cx + this.sx * u + this.dx * v, this.base + y, this.cz + this.sz * u + this.dz * v]; }
  n(u, v, y) { const l = Math.hypot(u, v, y) || 1; return [(this.sx * u + this.dx * v) / l, y / l, (this.sz * u + this.dz * v) / l]; }
  box(b, u, v, y, lu, h, lv, ch = 0, bottom = false) {
    if (lu <= 0.001 || h <= 0.001 || lv <= 0.001) return b;
    const p = this.pt(u, v, y), ax = this.sx !== 0; return b.box(p[0], p[1], p[2], ax ? lu : lv, h, ax ? lv : lu, ch, bottom);
  }
  quad(b, a, c, e, f, n) { return b.quad(this.pt(...a), this.pt(...c), this.pt(...e), this.pt(...f), this.n(...n)); }
  tri(b, a, c, e, n) { return b.tri(this.pt(...a), this.pt(...c), this.pt(...e), this.n(...n)); }
}
// Textured quads from the lettering atlas.
export class Quads {
  constructor() { this.p = []; this.u = []; this.c = []; this.n = []; this.i = []; }
  add(pts, uv, tint, n) {
    const k = this.p.length / 3; for (const q of pts) { this.p.push(...q); this.n.push(...n); this.c.push(...tint); }
    this.u.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  geometry() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}
export const GLYPHS = '0123456789ABCDEFGHJKLMN';

export const NOISE = `
float atH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float atN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(atH(i), atH(i + vec2(1, 0)), f.x), mix(atH(i + vec2(0, 1)), atH(i + vec2(1, 1)), f.x), f.y); }
float atK(float f){ return 1.0 - smoothstep(0.25, 0.9, f); }
// Turf and meadow share one colour logic, so the lawn belongs to the land around it.
vec3 atTurf(vec2 q, vec3 tint, float mown, float px){
  float broad = atN(q * 0.11) * 0.6 + atN(q * 0.43 + 7.0) * 0.4, patchy = atN(q * 1.9 + 3.0);
  vec2 r = vec2(q.x * 0.8 + q.y * 0.6, q.y * 0.8 - q.x * 0.6);
  float blade = mix(0.5, atN(vec2(r.x * 34.0, r.y * 9.0)), atK(px * 34.0)) * 0.55 + mix(0.5, atN(vec2(q.x * 15.0, q.y * 52.0)), atK(px * 52.0)) * 0.45;
  vec3 c = tint * mix(vec3(0.38, 0.49, 0.22), vec3(0.53, 0.62, 0.31), broad);
  c *= 0.80 + 0.42 * blade + 0.12 * patchy;
  c = mix(c, c * vec3(1.16, 1.05, 0.78), smoothstep(0.62, 0.9, patchy) * 0.35);
  c *= 1.0 + mown * 0.055 * sin(q.x * 2.1);
  return c; }
`;

