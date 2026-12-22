// The Atelier landscape: the country a property sits in. Rolling land with a real horizon, the public road carrying on
// past the lot, neighbours with roofs and windows, planted beds and near turf. Presentation only: nothing here is a
// simulation object, and the parcel, its routes and the original black fence are never covered.
import { drawTown } from './townview.js';
import * as THREE from 'three';
import { G } from './data.js';
import { Builder } from './premium.js';
import { T, Frame, NOISE, hash, clamp, smooth } from './atelierkit.js';

const M4 = () => new THREE.Matrix4();
const HIDDEN = 1;

// ---------------------------------------------------------------- planted beds
// Low, layered planting that lets the masonry show: clipped evergreens, drifts of grass and one accent per bed.
export function plantBeds(P, beds, g, at, h) {
  if (!beds.length) return; P.ensureFoliage(); const S = P.r.sim.s, soil = new Builder(true), blades = new Builder(true), leaf = [];
  const accents = [[0.93, 0.36, 0.62], [0.11, 0.62, 0.56], [0.78, 0.30, 0.55], [0.13, 0.10, 0.80]], theme = accents[Math.floor(hash(S.W * 7 + S.H) * 4)];
  // A bed against a customer's door would hide it, so the door side stays paved in gravel.
  const doors = new Set(); for (const u of P.r.sim.objs('unit')) if (u.dir && !(u.f > 0)) for (let k = 0; k < (u.dir[0] ? u.h : u.w); k++) doors.add(u.dir[0] ? (u.dir[0] > 0 ? u.x + u.w : u.x - 1) + ',' + (u.y + k) : (u.x + k) + ',' + (u.dir[1] > 0 ? u.y + u.h : u.y - 1));
  for (const [x, y] of beds) {
    const front = doors.has(x + ',' + y); soil.set({ tint: front ? [0.50, 0.46, 0.40] : [0.15, 0.105, 0.075], aoMin: 0.9 }).box(x + 0.5, 0.014, y + 0.5, 1, 0.028, 1, 0);
    for (const [dx, dz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (!beds.some(([a, b]) => a === x + dx && b === y + dz)) soil.set({ tint: [0.42, 0.39, 0.34], aoMin: 0.9 }).box(x + 0.5 + dx * 0.485, 0.022, y + 0.5 + dz * 0.485, dx ? 0.03 : 1, 0.05, dz ? 0.03 : 1, 0);
    if (front) continue;
    const r = h(x, y, 9), n = 2 + Math.floor(h(x, y, 4) * 2);
    for (let i = 0; i < n; i++) { const k = 0.20 + 0.14 * h(x, y, i + 20), px = x + 0.18 + 0.64 * (i + 0.5) / n, pz = y + 0.30 + 0.40 * h(x, y, i + 31); leaf.push([px, k * 0.50, pz, k, k * 0.92, k, [0.285 + 0.03 * h(x, y, i), 0.36, 0.38 + 0.13 * h(x, y, i + 3)]]); }
    if (r > 0.72) leaf.push([x + 0.5, 0.12, y + 0.72, 0.17, 0.15, 0.17, theme]);
    if (r < 0.45) for (let c = 0; c < 2; c++) { // fountain grass: many fine arching blades from one crown
      const cx = x + 0.25 + 0.5 * h(x, y, c + 50), cz = y + 0.62 + 0.22 * h(x, y, c + 60); for (let i = 0; i < 26; i++) { const a = i * 2.4, out = 0.05 + 0.11 * h(x, y, i + 70), t = 0.13 + 0.11 * h(x, y, i + 90), w = 0.0045, ca = Math.cos(a), sa = Math.sin(a), mid = [cx + ca * out * 0.45, t * 0.80, cz + sa * out * 0.45], tip = [cx + ca * out, t, cz + sa * out]; blades.set({ tint: [0.40, 0.43, 0.17], base: 0, aoH: t, aoMin: 0.45 }).quad([cx - sa * w, 0.02, cz + ca * w], [cx + sa * w, 0.02, cz - ca * w], [mid[0] + sa * w, mid[1], mid[2] - ca * w], [mid[0] - sa * w, mid[1], mid[2] + ca * w], [0, 1, 0]); blades.tri([mid[0] + sa * w, mid[1], mid[2] - ca * w], [mid[0] - sa * w, mid[1], mid[2] + ca * w], tip, [0, 1, 0]); } }
  }
  const m = new THREE.Mesh(soil.geometry(), P.m.fabric); m.receiveShadow = true; g.add(m);
  if (!blades.empty()) { P.bladeMat ||= P.sway(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.05, 'turf'); g.add(new THREE.Mesh(blades.geometry(), P.bladeMat)); }
  if (leaf.length) g.add(P.leafBatch(leaf, 'bush'));
}

// ---------------------------------------------------------------- trees
// A trunk that forks into its crown, then three to five overlapping leaf masses.
function tree(trunk, crowns, x, z, k, key, tone = 0.262) {
  const h = (0.95 + 0.35 * hash(key + 3)) * k, b = trunk.set({ tint: [0.20, 0.145, 0.10], base: 0, aoH: 0.5, aoMin: 0.6 }); b.cyl(x, z, 0, 0.10 * k, 0.17 * k, 0.11 * k, 8, false); b.cyl(x, z, 0.10 * k, h, 0.105 * k, 0.065 * k, 8, false);
  const n = 4 + Math.floor(hash(key) * 2);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + hash(key + i) * 1.4, r = i === 0 ? 0 : (0.40 + 0.16 * hash(key + i * 5)) * k, y = h + (i === 0 ? 0.70 : 0.16 + 0.34 * hash(key + i * 9)) * k, s = (i === 0 ? 0.62 : 0.46 + 0.12 * hash(key + i * 3)) * k, t = hash(key + i * 11 + 2); crowns.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r, s, s * 0.88, s, [tone + (t - 0.5) * 0.035, 0.36 + 0.10 * t, 0.40 + 0.15 * t + (i === 0 ? 0.05 : 0)]]); }
}
function conifer(b, x, z, k, key) {
  b.set({ tint: [0.17, 0.115, 0.08], base: 0, aoH: 0.4, aoMin: 0.6 }).cyl(x, z, 0, 0.5 * k, 0.085 * k, 0.06 * k, 7, false); const g = 0.8 + 0.4 * hash(key), n = 6;
  for (let i = 0; i < n; i++) { const t = i / n, y0 = (0.34 + t * 2.0) * k, r = (0.66 * (1 - t) + 0.10) * k, seg = 11, h = 0.56 * k, tw = hash(key + i) * 6.28; b.set({ tint: [0.055 * g + 0.02 * t, 0.115 * g + 0.045 * t, 0.060 * g + 0.012 * t], base: y0, aoH: h, aoMin: 0.62 });
    for (let j = 0; j < seg; j++) { const a = tw + j / seg * 6.2832, c = tw + (j + 1) / seg * 6.2832, m = (a + c) / 2, ra = r * (0.84 + 0.22 * hash(key + i * 17 + j)), rc = r * (0.84 + 0.22 * hash(key + i * 17 + ((j + 1) % seg))), d = 0.08 * k * hash(key + j * 3 + i); b.tri([x, y0 + h, z], [x + Math.cos(a) * ra, y0 - d, z + Math.sin(a) * ra], [x + Math.cos(c) * rc, y0 - d, z + Math.sin(c) * rc], [Math.cos(m) * 0.75, 0.66, Math.sin(m) * 0.75]); } }
}

// ---------------------------------------------------------------- houses
export function house(B, x, z, w, d, h, { n = [0, -1], roof = [0.12, 0.13, 0.15], wall = [0.74, 0.70, 0.62], rise = null, porch = true, hip = false, key = 1, windows = true } = {}, P) {
  const F = new Frame(x + n[0] * d / 2, z + n[1] * d / 2, n), H = h, r = rise ?? d * 0.30, W = B('house'), I = B('iron'), tr = [0.82, 0.79, 0.72];
  W.set({ tint: wall, base: 0, aoH: 0.7, aoMin: 0.62 }); F.box(W, 0, -d / 2, H / 2, w, H, d, 0); F.box(B('stucco').set({ tint: [0.42, 0.39, 0.35] }), 0, -d / 2, 0.08, w + 0.08, 0.16, d + 0.08, 0);
  for (const s of [-1, 1]) for (const v of [0, -d]) F.box(B('paint').set({ tint: tr }), s * w / 2, v, H / 2, 0.09, H, 0.09, 0);
  const S = B('house').set({ tint: roof, aoMin: 1 }), ev = 0.26, eu = 0.24, k = r / (d / 2), y = H + 0.02, up = (v) => y + 0.07 + k * -v;
  if (hip) { const q = Math.min(w, d) / 2 * 0.86, a = w / 2 + eu, t = y + 0.05 - k * ev, top = y + 0.07 + r; const c = [[-a, ev], [a, ev], [a, -d - ev], [-a, -d - ev]].map(([u, v]) => [u, v, t]), e = [[-w / 2 + q, -d / 2, top], [w / 2 - q, -d / 2, top]]; F.quad(S, c[0], c[1], e[1], e[0], [0, k, 1]); F.quad(S, c[2], c[3], e[0], e[1], [0, -k, 1]); F.tri(S, c[1], c[2], e[1], [k, 0, 1]); F.tri(S, c[3], c[0], e[0], [-k, 0, 1]); F.box(I.set({ tint: T.bronze, aoMin: 1 }), 0, -d / 2, t - 0.02, 2 * a - 0.02, 0.06, d + 2 * ev - 0.02); }
  else for (const s of [1, -1]) { const V = (v) => s > 0 ? v : -d - v; F.quad(S, [-w / 2 - eu, V(ev), up(ev)], [w / 2 + eu, V(ev), up(ev)], [w / 2 + eu, V(-d / 2), up(-d / 2)], [-w / 2 - eu, V(-d / 2), up(-d / 2)], [0, s * k, 1]); F.box(B('paint').set({ tint: tr, aoMin: 1 }), 0, V(ev), up(ev) - 0.07, w + 2 * eu, 0.12, 0.03);
    for (const e of [-1, 1]) { const u = e * (w / 2 + eu); F.quad(B('paint'), [u, V(ev), up(ev)], [u, V(-d / 2), up(-d / 2)], [u, V(-d / 2), up(-d / 2) - 0.14], [u, V(ev), up(ev) - 0.14], [e, 0, 0]); if (s > 0) F.tri(W.set({ tint: wall, base: -9 }), [e * w / 2, 0, H], [e * w / 2, -d, H], [e * w / 2, -d / 2, H + r + 0.04], [e, 0, 0]); } S.set({ tint: roof, aoMin: 1 }); }
  if (windows) { const wn = Math.max(2, Math.floor(w / 1.5)), rows = H > 2.3 ? [0.55, 1.70] : [0.55], doorAt = Math.floor(wn / 2); for (const y0 of rows) for (let i = 0; i < wn; i++) { const u = -w / 2 + (i + 0.5) * w / wn; if (y0 === rows[0] && i === doorAt && porch) { F.box(B('paint').set({ tint: [0.32, 0.13, 0.09] }), u, 0.02, 0.56, 0.46, 1.10, 0.05); F.box(B('paint').set({ tint: tr }), u, 0.03, 1.14, 0.62, 0.07, 0.07); F.box(B('stucco').set({ tint: T.stone }), u, 0.34, 0.05, 1.3, 0.10, 0.62); for (const s of [-1, 1]) F.box(B('paint').set({ tint: tr }), u + s * 0.56, 0.58, 0.64, 0.07, 1.16, 0.07); F.box(B('house').set({ tint: roof, aoMin: 1 }), u, 0.36, 1.25, 1.4, 0.07, 0.78); continue; } pane(B, F, u, y0, 0.56, 0.62, tr); } }
  if (key % 3 !== 0) { const p = F.pt(w * 0.27, -d * 0.62, 0); B('brick').set({ tint: T.brick, base: -5 }).box(p[0], H + r * 0.55 + 0.35, p[2], 0.34, r * 0.9 + 0.7, 0.34, 0); }
}
function pane(B, F, u, y0, w, h, trim) {
  F.box(B('paint').set({ tint: trim, base: -5 }), u, 0.018, y0 + h / 2, w + 0.13, h + 0.13, 0.04); F.box(B('paint').set({ tint: trim, base: -5 }), u, 0.045, y0 - 0.075, w + 0.18, 0.04, 0.08);
  F.quad(B('lit').set({ tint: [0.12, 0.17, 0.21], aoMin: 1 }), [u - w / 2, 0.041, y0], [u + w / 2, 0.041, y0], [u + w / 2, 0.041, y0 + h], [u - w / 2, 0.041, y0 + h], [0, 1, 0]); F.box(B('paint').set({ tint: trim, base: -5 }), u, 0.046, y0 + h / 2, 0.022, h, 0.012); F.box(B('paint'), u, 0.046, y0 + h * 0.52, w, 0.022, 0.012);
}
function binFor(P, target) {
  P.windowGlow ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.2, envMapIntensity: 1.2, emissive: 0xffb765, emissiveIntensity: 0 }); P.m.lit ||= P.windowGlow; return P.bin(target);
}

// ---------------------------------------------------------------- the surround
export function buildSurround(P) {
  const R = P.r, s = R.sim.s, p = s.parcel, id = s.scenario?.id, harbor = id === 'ratereset', g = new THREE.Group(); g.userData.surround = true;
  const B = binFor(P, g), crowns = [], wood = B('paint'), zs = p.y1 + 1, zr = p.y1 + 2, X0 = -96, X1 = s.W + 96;
  // The public road, kerbs and footway carry on beyond the plan in both directions.
  { const road = new Builder(true), walk = new Builder(true), line = new Builder(true);
    for (const [a, c] of [[X0, 0], [s.W, X1]]) { road.set({ tint: [0.098, 0.098, 0.102], aoMin: 1 }).quad([a, -0.004, zr + 2], [c, -0.004, zr + 2], [c, -0.004, zr], [a, -0.004, zr], [0, 1, 0]); walk.set({ tint: [0.60, 0.57, 0.50], aoMin: 1 }); for (const z of [zs + 0.5, zr + 2.5]) walk.box((a + c) / 2, 0.010, z, c - a, 0.035, 1, 0); for (const z of [zr + 0.03, zr + 1.97]) walk.set({ tint: [0.52, 0.50, 0.46], aoMin: 1 }).box((a + c) / 2, 0.022, z, c - a, 0.05, 0.07, 0); for (let x = Math.ceil(a / 2) * 2; x < c; x += 2) line.set({ tint: [0.72, 0.50, 0.07], aoMin: 1 }).box(x + 0.5, 0.001, zr + 1, 0.75, 0.006, 0.055, 0); }
    P.roadMat ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, normalMap: P.S.asphalt.normal, normalScale: new THREE.Vector2(0.16, 0.16) }); for (const [b, m] of [[road, P.roadMat], [walk, P.m.slab], [line, P.m.paint]]) { const q = new THREE.Mesh(b.geometry(), m); q.receiveShadow = true; g.add(q); } }
  // Street lamps on the footways, clear of driveways.
  const ap = new Set((R.sim.apronCells?.() || []).map((a) => a.x)); for (const gt of R.sim.objs('gate')) for (let x = gt.x - 1; x <= gt.x + (gt.w || 1) + 1; x++) ap.add(x);
  const drive = (x) => { const i = Math.round(x); if (ap.has(i) || ap.has(i - 1) || ap.has(i + 1)) return true; const v = s.ground[Math.min(s.H - 1, p.y1 + 1) * s.W + clamp(i, 0, s.W - 1)]; return v === G.ASPHALT || v === G.PARKING || v === G.LOADING; };
  const lamp = (x, z, dir, glow) => { const I = B('iron').set({ tint: T.bronze, base: 0, aoH: 0.4, aoMin: 0.7 }); I.cyl(x, z, 0, 0.22, 0.085, 0.060, 8, false).cyl(x, z, 0.22, 2.42, 0.038, 0.026, 8, false); I.box(x, 2.40, z + dir * 0.19, 0.032, 0.032, 0.42, 0).cyl(x, z + dir * 0.40, 2.33, 2.42, 0.13, 0.035, 10); B('glow').set({ tint: T.lamp, aoMin: 1 }).cyl(x, z + dir * 0.40, 2.30, 2.332, 0.085, 0.10, 10);
    if (!glow) return; const gl = new THREE.Mesh(R.geo.plane, new THREE.MeshBasicMaterial({ map: R.tx.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); gl.rotation.x = -Math.PI / 2; gl.scale.set(4.4, 4.4, 1); gl.position.set(x, 0.045, z + dir * 0.5); gl.renderOrder = 4; g.add(gl); P.nightGlows.push(gl); };
  for (let x = p.x0 + 2; x <= p.x1 - 1; x += 9) { if (!drive(x)) lamp(x + 0.5, p.y1 + 1.12, 1, true); lamp(x + 4.6, p.y1 + 4.40, -1, true); }
  for (const x of [-26, -14, s.W + 10, s.W + 22]) lamp(x, p.y1 + 4.40, -1, false);
  // The property's own monument sign and gate reader, off the driveway.
  const gate = R.sim.objs('gate')[0];
  if (gate && !P.starterFront) {
    let mx = null; for (let x = Math.floor(gate.x) - 1; x >= p.x0 + 2; x--) if (!drive(x) && !drive(x - 1) && !drive(x - 2)) { mx = x - 0.9; break; }
    if (mx != null && mx > p.x0 + 1.4) { const F = new Frame(mx, p.y1 + 1.06, [0, 1]); F.box(B('brick').set({ tint: T.brick }), 0, 0, 0.17, 2.35, 0.34, 0.34); F.box(B('stucco').set({ tint: T.stone, base: -2 }), 0, 0, 0.36, 2.45, 0.05, 0.42); F.box(B('iron').set({ tint: T.bronze, base: -2 }), 0, -0.01, 0.63, 2.18, 0.48, 0.10); const q = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 2.08 * 0.1953), P.brandMaterial()); q.position.set(mx, 0.63, p.y1 + 1.06 + 0.045); g.add(q);
      for (const u of [-0.92, 0.92]) F.box(B('glow').set({ tint: T.lamp, aoMin: 1 }), u, 0.20, 0.39, 0.10, 0.02, 0.05); for (let i = 0; i < 6; i++) crowns.push([mx - 1.05 + i * 0.42, 0.10, p.y1 + 1.40 + 0.05 * (i % 2), 0.19, 0.17, 0.19, [0.28, 0.36, 0.38 + 0.05 * (i % 3)]]); }
    const kx = gate.x + (gate.w || 2) + 0.42, kz = gate.y + 0.65; if (kx < p.x1 + 0.4 && !gate.axis) { B('iron').set({ tint: T.bronze }).cyl(kx, kz, 0, 0.78, 0.04, 0.034, 8, false).box(kx, 0.84, kz, 0.15, 0.22, 0.09, 0.012); B('glow').set({ tint: [0.35, 1.0, 0.55], aoMin: 1 }).box(kx, 0.89, kz + 0.048, 0.08, 0.04, 0.012, 0); }
  }
  // Across the street: a lived-in row of houses set back behind front gardens.
  const south = p.y1 + 5.0, walls = [[0.70, 0.66, 0.58], [0.40, 0.46, 0.49], [0.72, 0.58, 0.42], [0.55, 0.59, 0.50], [0.62, 0.36, 0.27]], roofs = [[0.105, 0.11, 0.125], [0.17, 0.105, 0.08], [0.09, 0.115, 0.13]], lots = [], plots = drawTown(P, B, south, house);
  // One tree out front for every season plan kept.
  for (let i = 0, x = p.x0 + 3.2, n = s.lg?.trees || 0; n > 0 && x < p.x1 - 1; i++, x += 3.7) if (!drive(x) && !drive(x + 1) && !drive(x - 1)) { tree(wood, crowns, x, p.y1 + 1.16, 0.46, i * 29 + 5); n--; }
  for (let i = 0, x = p.x0 - 21; x < p.x1 + 24; i++, x += 8.6) {
    if (plots.some(([a, b]) => x > a && x < b)) continue;
    const k = hash(i * 31 + 7), w = 4.4 + k * 1.3, d = 3.6 + hash(i * 17) * 0.8, z = south + 6.4 + d / 2 + hash(i * 5 + 1) * 0.9, hx = x + (hash(i * 13) - 0.5) * 1.2, h = k > 0.52 ? 2.55 : 1.55; lots.push([hx, z, w, d]);
    house(B, hx, z, w, d, h, { n: [0, -1], wall: walls[i % 5], roof: roofs[i % 3], key: i + 1, hip: i % 3 === 1, rise: h > 2 ? d * 0.28 : d * 0.34 }, P); const door = hx - w / 2 + w - (Math.floor(Math.max(2, Math.floor(w / 1.5)) / 2) + 0.5) * w / Math.max(2, Math.floor(w / 1.5));
    B('slab').set({ tint: [0.56, 0.53, 0.47], aoMin: 1 }).box(door, 0.012, (south + z - d / 2) / 2 - 0.5, 0.56, 0.024, z - d / 2 - south + 1, 0); B('slab').set({ tint: [0.30, 0.29, 0.28], aoMin: 1 }).box(hx + (hash(i) > 0.5 ? 1 : -1) * (w / 2 + 0.95), 0.010, (south + z) / 2 - 0.2, 1.25, 0.02, z - south + 0.8, 0);
    for (let j = 0; j < 8; j++) { const u = hx - w / 2 + (j + 0.5) * w / 8; if (Math.abs(u - door) < 0.62) continue; crowns.push([u, 0.14, z - d / 2 - 0.30, 0.25, 0.23, 0.25, [0.29, 0.32, 0.36 + 0.09 * hash(i * 9 + j)]]); }
    // low hedge with a gap for the path and drive
    for (let u = x - 4.1; u < x + 4.1; u += 0.42) if (Math.abs(u - door) > 0.55 && Math.abs(u - hx) < w / 2 + 0.1) crowns.push([u, 0.13, south + 0.55, 0.27, 0.24, 0.23, [0.275, 0.38, 0.38 + 0.06 * hash(Math.round(u * 10))]]);
    if (i % 2 === 0) tree(wood, crowns, x + 4.3, south + 1.7 + hash(i * 3) * 0.9, 1.05 + 0.25 * hash(i * 7), i * 40 + 11); if (i % 3 === 1) tree(wood, crowns, x - 3.9, z + d / 2 + 2.2, 1.35, i * 40 + 23, 0.245); if (i % 2) conifer(wood, x + 3.6, z + d / 2 + 2.6 + hash(i) * 2, 1.35 + 0.4 * hash(i * 21), i * 7 + 5);
  }
  // Boundary planting outside the fence: kept low beside the lot so the property always reads first.
  for (let z = p.y0 + 1; z <= p.y1 - 2; z += 5.2) { const k = hash(Math.round(z * 19)); if (!harbor || z > p.y0 + 4) { if (id == null || k > 0.35) tree(wood, crowns, p.x0 - 2.6 - k * 0.6, z, 0.74 + k * 0.22, Math.round(z * 7) + 3); conifer(wood, p.x1 + 3.4 + k * 0.5, z + 1.6, 0.80 + k * 0.3, Math.round(z * 11) + 9); } }
  if (!harbor) for (let i = 0; i < 26; i++) { const x = p.x0 - 14 + i * (p.x1 - p.x0 + 28) / 26 + hash(i * 3) * 1.4, z = p.y0 - 16 - hash(i * 7) * 5; if (hash(i * 13) > 0.44) tree(wood, crowns, x, z, 1.2 + 0.5 * hash(i), i * 53 + 301, 0.25); else conifer(wood, x, z, 1.35 + 0.6 * hash(i * 5), i * 17 + 71); }
  B.close(); for (const m of g.children) if (m.userData.premiumKind === 'lit') m.castShadow = false; if (crowns.length) { g.add(P.leafBatch(crowns.filter((c) => c[3] > 0.32), 'crown')); const low = crowns.filter((c) => c[3] <= 0.32); if (low.length) g.add(P.leafBatch(low, 'bush')); }
  terrain(P, g, harbor); P.group.add(g); P.extra.push(g); P.surround = g;
}
// Rolling land beyond the neighbours. Fields, hedgerows and woods fall back to a soft ridge line.
function terrain(P, g, harbor) {
  const R = P.r, s = R.sim.s, cx = s.W / 2, cz = s.H / 2, rings = [44, 52, 62, 76, 94, 118, 150, 196], seg = 84, pos = [], col = [], idx = [], C = new THREE.Color();
  const hill = (a, r) => { const t = smooth(46, 150, r), n = 0.55 + 0.45 * Math.sin(a * 3 + 1.1) * Math.cos(a * 2 - 0.7) + 0.28 * Math.sin(a * 7 + 2.2); return t * t * (4.5 + 11 * Math.max(0.12, n)); };
  for (let i = 0; i < rings.length; i++) for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, r = rings[i], x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, sea = harbor && Math.sin(a) < -0.12; pos.push(x, i === 0 ? -0.35 : sea ? -0.3 : hill(a, r) - 0.25, z);
    const f = hash(Math.floor(a * 6.5) * 13 + i * 7), wheat = f > 0.66 ? 1 : 0; C.setRGB(1, 1, 1).multiplyScalar(0.90 + 0.12 * hash(j * 3 + i * 91)); if (wheat) C.lerp(new THREE.Color(1.42, 1.08, 0.62), 0.62); else if (f < 0.25) C.multiplyScalar(0.80); if (sea) C.setRGB(0.05, 0.11, 0.15); col.push(C.r, C.g, C.b); }
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); q.setIndex(idx); q.computeVertexNormals(); const N = q.attributes.normal; if (N.getY(20) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } q.setIndex(idx); q.computeVertexNormals(); }
  P.hillMat ||= P.fieldMaterial(); const m = new THREE.Mesh(q, P.hillMat); m.renderOrder = 100; g.add(m);
  // Woods: small rounded masses, one draw.
  const wood = []; for (let i = 0; i < 175; i++) { const a = hash(i * 3 + 1) * 6.283, r = 42 + Math.pow(hash(i * 7 + 2), 1.4) * 96, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (harbor && z < cz - 12) continue; if (Math.abs(z - (s.parcel.y1 + 3)) < 5) continue; if (hash(Math.floor(a * 9) * 5 + Math.floor(r / 14) * 11) < 0.40) continue;
    for (let j = 0; j < 4; j++) { const t = hash(i * 17 + j * 5), q = j * 1.57 + t * 2, o = j ? 1.25 + 0.5 * t : 0, k = 0.95 + 0.75 * hash(i * 11 + j) + r * 0.009, px = x + Math.cos(q) * o * k, pz = z + Math.sin(q) * o * k; wood.push([px, r < 46 ? 0 : hill(a, r) - 0.25, pz, k, t]); } }
  const w = new THREE.InstancedMesh(P.bushGeo, P.leafMaterial('leaf'), wood.length), mm = M4(), qq = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(); wood.forEach(([x, y, z, k, t], i) => { const r = Math.hypot(x - cx, z - cz); w.setMatrixAt(i, mm.compose(v.set(x, y + k * 0.62, z), qq.setFromEuler(new THREE.Euler(0, t * 6.283, 0)), sc.set(k * 1.5, k * (1.25 + 0.5 * t), k * 1.5))); C.setHSL(0.262 + 0.03 * t, 0.34, 0.34 + 0.10 * t).lerp(new THREE.Color(0.36, 0.46, 0.54), smooth(80, 160, r) * 0.6); w.setColorAt(i, C); }); w.userData.keepGeo = true; g.add(w);
}

// ---------------------------------------------------------------- existing neighbours, properly built
// Each setting keeps its accepted buildings, positions and colours. Plain slab roofs become pitched or parapet roofs,
// and flat windows gain frames and sills. Tree balls become the same trees as everywhere else.
export function dressScenery(P) {
  const R = P.r; if (P.sceneryFor === R.environmentKey && P.scenery?.parent) return; if (P.scenery) { P.group.remove(P.scenery); P.scenery.traverse((c) => { if (c.isInstancedMesh) c.dispose(); if (c.geometry && !c.userData.keepGeo) c.geometry.dispose(); }); }
  P.sceneryFor = R.environmentKey; const g = P.scenery = new THREE.Group(), B = binFor(P, g), crowns = [], wood = B('paint'), m = M4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), E = R.environment; P.ensureFoliage();
  const parts = []; R.envG.traverse((c) => { if (!c.isInstancedMesh) return; const shape = c.geometry === R.geo.box ? 'box' : c.geometry === R.geo.cone ? 'cone' : c.geometry === R.geo.sph ? 'sph' : c.geometry === R.geo.cyl ? 'cyl' : ''; if (!shape) return; for (let i = 0; i < c.count; i++) { c.getMatrixAt(i, m); m.decompose(v, q, s); parts.push({ c, i, shape, color: c.material.color, x: v.x, y: v.y, z: v.z, w: s.x, h: s.y, d: s.z }); } });
  const zero = M4().makeScale(0, 0, 0), hide = (a) => { a.c.setMatrixAt(a.i, zero); a.c.instanceMatrix.needsUpdate = true; };
  if (E) {
    const roofC = new THREE.Color(E.roof), leafC = new THREE.Color(E.leaf), same = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 0.004, cones = parts.filter((a) => a.shape === 'cone'), mat = R.foliageMats?.find((f) => f.roof)?.base || roofC, isLeaf = (a) => same(a.color, leafC) || R.foliageMats?.some((f) => !f.roof && !f.grass && f.m === a.c.material);
    const isRoof = (a) => a.c.material && (same(a.color, mat) || R.foliageMats?.some((f) => f.roof && f.m === a.c.material));
    for (const a of parts) {
      if (a.shape === 'box' && Math.abs(a.h - 0.18) < 1e-3 && isRoof(a)) {
        const w = a.w - 0.2, d = a.d - 0.2, h = a.y - 0.09, cone = cones.find((c) => Math.abs(c.x - a.x) < 0.01 && Math.abs(c.z - a.z) < 0.01), saw = parts.some((c) => c.shape === 'box' && isRoof(c) && Math.abs(c.h - 0.8) < 0.01 && Math.abs(c.z - a.z) < 0.01 && Math.abs(c.x - a.x) < w / 2);
        hide(a); if (cone) hide(cone); const tint = [roofC.r, roofC.g, roofC.b].map((k) => k * 0.62); roofFor(B, a.x, a.z, w, d, h, tint, { hip: !!cone && hash(Math.round(a.x * 7)) > 0.5, flat: saw || (!cone && h >= 3.3), rise: cone ? Math.max(0.7, cone.h * 0.95) : null, P });
      } else if (a.shape === 'sph' && isLeaf(a)) { hide(a); if (a.y > 0.7) { const k = a.w / 1.6, key = Math.round(a.x * 31 + a.z * 17); for (let i = 0; i < 4; i++) { const t = hash(key + i * 3), an = i / 4 * 6.283 + t, r = i ? 0.36 * k : 0, sz = (i ? 0.50 : 0.64) * k; crowns.push([a.x + Math.cos(an) * r, a.y + (i ? -0.12 + 0.3 * t : 0.28) * k, a.z + Math.sin(an) * r, sz, sz * 0.9, sz, leafTone(leafC, t)]); } } else for (let i = 0; i < 2; i++) crowns.push([a.x + (i - 0.5) * a.w * 0.4, a.h * 0.42, a.z, a.w * 0.42, a.h * 0.55, a.d * 0.42, leafTone(leafC, 0.3 + i * 0.3)]); }
      else if (a.shape === 'box' && isLeaf(a)) { hide(a); const alongX = a.w >= a.d, L = Math.max(a.w, a.d), n = Math.max(2, Math.round(L / 0.42)); for (let i = 0; i < n; i++) { const u = -L / 2 + (i + 0.5) * L / n; crowns.push([a.x + (alongX ? u : 0), a.h * 0.42, a.z + (alongX ? 0 : u), 0.30, a.h * 0.62, Math.min(0.5, Math.min(a.w, a.d) * 0.55), leafTone(leafC, hash(i + Math.round(a.x * 5)))]); } }
      else if (a.shape === 'box' && R.nightMats?.includes(a.c.material)) { // framed, mullioned windows round the existing lit pane
        const facesZ = a.d < 0.1, F = new Frame(a.x, a.z, facesZ ? [0, 1] : [a.x < R.sim.s.W / 2 ? 1 : -1, 0]), w = facesZ ? a.w : a.d, tr = E.trim === E.wall ? '#e8e2d4' : '#d9d2c3', c = new THREE.Color(tr), tint = [c.r, c.g, c.b]; for (const k of [-1, 1]) { F.box(B('paint').set({ tint, base: -5 }), k * (w / 2 + 0.03), 0.02, a.y, 0.06, a.h + 0.12, 0.07); F.box(B('paint'), 0, 0.02, a.y + k * (a.h / 2 + 0.03), w + 0.12, 0.06, 0.07); } F.box(B('paint'), 0, 0.045, a.y - a.h / 2 - 0.05, w + 0.18, 0.035, 0.12); const n = Math.min(8, Math.max(1, Math.round(w / 0.55) - 1)); for (let i = 1; i <= n; i++) F.box(B('paint'), -w / 2 + w * i / (n + 1), 0.03, a.y, 0.025, a.h, 0.03);
      }
    }
    for (const c of new Set(parts.map((a) => a.c))) { const mt = c.material; if (mt && !mt.userData.atSiding && !R.nightMats?.includes(mt) && c.geometry === R.geo.box && mt.isMeshStandardMaterial) { mt.userData.atSiding = true; P.weather(mt, `{ float vert = 1.0 - smoothstep(0.3, 0.6, abs(vAtN.y)); float along = abs(vAtN.x) > abs(vAtN.z) ? vAtP.z : vAtP.x; float f = max(fwidth(along), fwidth(vAtP.y)); float rib = 0.5 + 0.5 * sin(along * 31.4);
        diffuseColor.rgb *= 1.0 - vert * (0.10 * rib * atK(f * 5.0) + 0.07 * atN(vec2(along * 1.3, vAtP.y * 2.0)) + 0.18 * (1.0 - smoothstep(0.0, 0.5, vAtP.y))); }`); mt.needsUpdate = true; } }
  } else {
    // Existing groves and avenue keep their places, species and seasonal colours, as whole trees.
    const L = R.envLeaves; if (L) { const at = P.grove = { L, cr: [], src: [] }, tmp = []; for (let i = 0; i < L.count; i++) { L.getMatrixAt(i, m); m.decompose(v, q, s); const k = s.x / 1.1, key = i * 29 + 5; if (R.envEvergreen) conifer(wood, v.x, v.z, k * 0.95, key); else { const n = tmp.length; tree(wood, tmp, v.x, v.z, k * 0.82, key); for (let j = n; j < tmp.length; j++) at.src.push(i); } } L.layers.set(HIDDEN); R.envG.traverse((c) => { if (c.isInstancedMesh && c.material === R.mat.trunk) c.layers.set(HIDDEN); }); if (tmp.length) { P.grove.mesh = P.leafBatch(tmp, 'crown'); P.grove.tone = tmp.map((t) => t[6][2]); g.add(P.grove.mesh); } }
    // Default setting: the rear neighbours are flat boxes with a printed facade.
    R.envG.traverse((c) => { if (c.isMesh && !c.isInstancedMesh && c.geometry === R.geo.box && c.material.map === R.tx.facade) { const col = c.material.color; c.layers.set(HIDDEN); house(B, c.position.x, c.position.z, c.scale.x, c.scale.z, Math.max(1.6, c.scale.y), { n: [0, 1], wall: [col.r * 0.92, col.g * 0.9, col.b * 0.86], roof: [0.12, 0.13, 0.15], key: Math.round(c.position.x * 3), porch: true, hip: Math.round(c.position.x) % 2 === 0 }, P); } else if (c.isMesh && !c.isInstancedMesh && c.geometry === R.geo.box && c.material === R.mat.roof) c.layers.set(HIDDEN); else if (c.isInstancedMesh && c.material === R.mat.winGlow) c.layers.set(HIDDEN); });
  }
  B.close(); if (crowns.length) g.add(P.leafBatch(crowns, 'crown', false)); g.traverse((c) => { if (c.isMesh && c.userData.premiumKind === 'lit') c.castShadow = false; }); P.group.add(g);
}
function leafTone(c, t) { const h = {}; c.getHSL(h); return [h.h * 0.55 + 0.27 * 0.45, Math.min(0.42, h.s * 0.9 + 0.10), clamp(h.l * 1.05, 0.30, 0.46) + 0.12 * t]; }
function roofFor(B, x, z, w, d, h, tint, { hip, flat, rise, P }) {
  const F = new Frame(x, z + d / 2, [0, 1]), I = B('iron').set({ tint: T.bronze, aoMin: 1 });
  if (flat) { const S = B('house').set({ tint: tint.map((k) => k * 0.8), aoMin: 1 }); F.box(S, 0, -d / 2, h + 0.03, w, 0.06, d); for (const s of [-1, 1]) { F.box(B('stucco').set({ tint: [0.50, 0.47, 0.42], aoMin: 1 }), 0, s > 0 ? 0.03 : -d - 0.03, h + 0.14, w + 0.18, 0.30, 0.13); F.box(B('stucco'), s * (w / 2 + 0.03), -d / 2, h + 0.14, 0.13, 0.30, d + 0.10); F.box(I, 0, s > 0 ? 0.05 : -d - 0.05, h + 0.30, w + 0.24, 0.035, 0.18); F.box(I, s * (w / 2 + 0.05), -d / 2, h + 0.30, 0.18, 0.035, d + 0.2); }
    if (w > 4) { F.box(B('galv').set({ tint: T.galv, aoMin: 0.8 }), w * 0.22, -d * 0.55, h + 0.36, 0.9, 0.44, 0.7, 0.02); F.box(I, w * 0.22, -d * 0.55, h + 0.60, 0.7, 0.03, 0.5); } return; }
  const r = rise ?? Math.min(1.3, d * 0.22), S = B('house').set({ tint, aoMin: 1 }), ev = 0.34, eu = 0.30, k = r / (d / 2), y = h + 0.02, up = (v) => y + 0.07 + k * -v;
  if (hip) { const q = Math.min(w, d) / 2 * 0.85, a = w / 2 + eu, t = y + 0.05 - k * ev, top = y + 0.07 + r, c = [[-a, ev], [a, ev], [a, -d - ev], [-a, -d - ev]].map(([u, v]) => [u, v, t]), e = [[-w / 2 + q, -d / 2, top], [w / 2 - q, -d / 2, top]]; F.quad(S, c[0], c[1], e[1], e[0], [0, k, 1]); F.quad(S, c[2], c[3], e[0], e[1], [0, -k, 1]); F.tri(S, c[1], c[2], e[1], [k, 0, 1]); F.tri(S, c[3], c[0], e[0], [-k, 0, 1]); F.box(I, 0, -d / 2, t - 0.03, 2 * a - 0.02, 0.07, d + 2 * ev - 0.02); return; }
  for (const s of [1, -1]) { const V = (v) => s > 0 ? v : -d - v, N = [0, s * k, 1]; S.set({ tint, aoMin: 1 }); F.quad(S, [-w / 2 - eu, V(ev), up(ev)], [w / 2 + eu, V(ev), up(ev)], [w / 2 + eu, V(-d / 2), up(-d / 2)], [-w / 2 - eu, V(-d / 2), up(-d / 2)], N); F.box(I.set({ tint: T.bronze, aoMin: 1 }), 0, V(ev), up(ev) - 0.06, w + 2 * eu, 0.13, 0.035);
    const n = Math.round((w + 2 * eu) / 0.62); for (let i = 0; i <= n; i++) { const u = -w / 2 - eu + (w + 2 * eu) * i / n; S.set({ tint: tint.map((q) => q * 1.35), aoMin: 1 }); F.quad(S, [u - 0.022, V(ev), up(ev) + 0.03], [u + 0.022, V(ev), up(ev) + 0.03], [u + 0.022, V(-d / 2), up(-d / 2) + 0.03], [u - 0.022, V(-d / 2), up(-d / 2) + 0.03], N); }
    for (const e of [-1, 1]) { const u = e * (w / 2 + eu); F.quad(I, [u, V(ev), up(ev) + 0.02], [u, V(-d / 2), up(-d / 2) + 0.02], [u, V(-d / 2), up(-d / 2) - 0.13], [u, V(ev), up(ev) - 0.13], [e, 0, 0]); if (s > 0) F.tri(B('batten').set({ tint: [0.56, 0.51, 0.43], base: -9 }), [e * w / 2, 0, h], [e * w / 2, -d, h], [e * w / 2, -d / 2, h + r + 0.05], [e, 0, 0]); } }
  F.box(I, 0, -d / 2, y + 0.09 + r, w + 2 * eu, 0.05, 0.2);
}

// ---------------------------------------------------------------- near turf on foot
// Real blades around the walker, scattered from world cells so they never swim, on lawn only.
export function frameLand(P, dt) {
  season(P);
  const R = P.r, cam = R.fpCam, on = !!cam && (R.quality ?? 2) > 0 && cam.position.y < 2.2; if (!on) { if (P.turf) P.turf.visible = false; return; }
  if (!P.turf) { const b = new Builder(true); for (let i = 0; i < 5; i++) { const a = i * 2.4, x = 0.030 * Math.cos(a) * (i ? 1 : 0), z = 0.030 * Math.sin(a) * (i ? 1 : 0), h = 0.034 + 0.024 * hash(i + 3), w = 0.0062, ca = Math.cos(a + 1) * w, sa = Math.sin(a + 1) * w; b.set({ tint: [1, 1, 1], base: 0, aoH: h, aoMin: 0.42 }).tri([x - ca, 0, z - sa], [x + ca, 0, z + sa], [x + 0.018 * Math.cos(a), h, z + 0.018 * Math.sin(a)], [0, 1, 0]); } const g = b.geometry(); g.deleteAttribute('uv');
    P.turf = new THREE.InstancedMesh(g, P.sway(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0.12, 'turf'), 9000); P.turf.frustumCulled = false; P.turf.receiveShadow = true; P.group.add(P.turf); }
  P.turf.visible = true; const cx = Math.floor(cam.position.x), cz = Math.floor(cam.position.z), key = cx + ',' + cz + ',' + R.sim.s.structV + ',' + R.seasonKey; if (key === P.turfKey) return; P.turfKey = key; void dt;
  const s = R.sim.s, D = R.sim.D, m = M4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color(), base = R.seasonGrass ? new THREE.Color(R.seasonGrass) : new THREE.Color('#9fcb6a'); let n = 0;
  for (let r = 0; r <= 6 && n < 9000; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue; const x = cx + dx, z = cz + dz, i = z * s.W + x, inP = x >= 0 && z >= 0 && x < s.W && z < s.H; if (!inP || s.ground[i] !== G.GRASS || D.solid[i] || D.shellAt[i]) continue;
    const per = r < 2 ? 190 : r < 4 ? 95 : 34; for (let k = 0; k < per && n < 9000; k++) { const h = i * 97 + k * 13, px = x + hash(h), pz = z + hash(h + 1), t = hash(h + 2), S = 0.75 + 0.6 * hash(h + 3); P.turf.setMatrixAt(n, m.compose(v.set(px, 0, pz), q.setFromEuler(e.set(0, t * 6.283, 0)), sc.set(S, S * (0.7 + 0.5 * t), S))); c.setRGB(0.25, 0.37, 0.145).multiplyScalar(0.72 + 0.62 * t); if (R.snowK) c.lerp(base, R.snowK); P.turf.setColorAt(n++, c); } }
  P.turf.count = n; P.turf.instanceMatrix.needsUpdate = true; if (P.turf.instanceColor) P.turf.instanceColor.needsUpdate = true;
}
// Leaves follow the renderer's own seasonal palette: autumn, bare winter and spring freshness arrive together.
function season(P) {
  const R = P.r; if (R.seasonKey === P.seasonSeen && P.seasonFor === P.scenery) return; P.seasonSeen = R.seasonKey; P.seasonFor = P.scenery; const f = (R.foliageMats || []).find((q) => !q.roof && !q.grass), pair = [[f ? f.m.color : R.mat.leaf.color, f ? f.base : R._leafBase?.leaf, 'leaf'], [R.mat.leaf2.color, R._leafBase?.leaf2, 'bush']];
  for (const [now, base, key] of pair) if (base) { const m = P.leafMaterial(key), k = (a, b) => Math.pow(clamp(a / Math.max(0.02, b), 0.35, 1.7), 0.72) * (now.r > base.r * 1.15 ? 0.78 : 1); m.color.setRGB(k(now.r, base.r), k(now.g, base.g), k(now.b, base.b)); }
  const g = P.grove; if (g?.mesh?.parent && g.L === R.envLeaves) { const c = new THREE.Color(), q = {}; g.src.forEach((i, j) => { g.L.getColorAt(i, c); c.getHSL(q); g.mesh.setColorAt(j, c.setHSL(q.h, Math.min(0.62, q.s * 1.15), clamp(q.l * 0.62 + g.tone[j] * 0.36, 0.2, 0.62))); }); g.mesh.instanceColor.needsUpdate = true; P.leafMaterial('leaf').color.setRGB(1, 1, 1); }
}
export function quality(P, q) { for (const root of [P.surround, P.scenery]) root?.traverse((c) => { if (c.userData.foliage) c.castShadow = q >= 2; }); }
export const LAND_NOISE = NOISE;
