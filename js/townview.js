// The town you can see. What is said to be coming shows across the street before it changes who calls: a notice board,
// then a plot with a digger if the plan is real, then a frame, then people living there. Nothing here is simulated;
// it only draws what townlife.js already says about the day.
import { crews, townSites } from './townlife.js';
export { townKey, townSites } from './townlife.js';
import { Frame, T, hash } from './atelierkit.js';

const board = (B, x, z, tint) => { const F = new Frame(x, z, [0, -1]); for (const u of [-0.8, 0.8]) F.box(B('paint').set({ tint: [0.55, 0.42, 0.28] }), u, 0, 0.6, 0.09, 1.2, 0.09, 0); F.box(B('paint').set({ tint: [0.86, 0.84, 0.76], aoMin: 1 }), 0, 0.05, 0.98, 2.0, 0.78, 0.05, 0.01); F.box(B('paint').set({ tint, aoMin: 1 }), 0, 0.085, 1.22, 1.8, 0.16, 0.02); for (let i = 0; i < 3; i++) F.box(B('paint').set({ tint: [0.35, 0.40, 0.42], aoMin: 1 }), -0.2 - i * 0.05, 0.085, 1.0 - i * 0.12, 1.3 - i * 0.16, 0.035, 0.02); };
const dirt = (B, x, z, w, d) => B('slab').set({ tint: [0.36, 0.27, 0.19], aoMin: 1 }).box(x, 0.014, z, w, 0.028, d, 0);
const hoarding = (B, x, z, w, d) => { for (let i = 0, n = Math.round(w / 1.2); i < n; i++) B('paint').set({ tint: i % 2 ? [0.80, 0.78, 0.72] : [0.72, 0.52, 0.22], aoMin: 0.8 }).box(x - w / 2 + (i + 0.5) * w / n, 0.30, z - d / 2, w / n - 0.05, 0.60, 0.05, 0); };
const digger = (B, x, z, r = 1) => { const y = B('paint').set({ tint: [0.82, 0.50, 0.08], aoMin: 0.8 }), k = B('iron').set({ tint: [0.09, 0.09, 0.10] }); for (const s of [-1, 1]) k.box(x, 0.13, z + s * 0.34, 1.15, 0.24, 0.22, 0.05); y.box(x - 0.08 * r, 0.52, z, 0.92, 0.40, 0.66, 0.04); B('lit').set({ tint: [0.26, 0.34, 0.38], aoMin: 1 }).box(x + 0.14 * r, 0.90, z - 0.12, 0.44, 0.42, 0.40, 0.02); y.box(x + 0.72 * r, 0.96, z, 0.72, 0.14, 0.16, 0); y.box(x + 1.10 * r, 0.62, z, 0.13, 0.66, 0.14, 0); k.box(x + 1.16 * r, 0.24, z, 0.26, 0.24, 0.42, 0.03); };
const cone = (B, x, z) => { B('paint').set({ tint: [0.86, 0.30, 0.07], aoMin: 1 }).cyl(x, z, 0.02, 0.36, 0.10, 0.02, 7, false); B('paint').set({ tint: [0.88, 0.86, 0.82], aoMin: 1 }).cyl(x, z, 0.15, 0.22, 0.075, 0.056, 7, false); };

function block(B, x, z, w, d, floors, tint, trim, shop) { // a small modern building facing the street
  const F = new Frame(x, z - d / 2, [0, -1]), H = floors * 1.16 + 0.24, bays = Math.max(2, Math.round(w / 1.5));
  F.box(B('house').set({ tint, base: 0, aoH: 0.8, aoMin: 0.62 }), 0, -d / 2, H / 2, w, H, d, 0); F.box(B('house').set({ tint: trim, aoMin: 1 }), 0, -d / 2, H + 0.08, w + 0.18, 0.16, d + 0.18, 0);
  for (let f = 0; f < floors; f++) for (let i = 0; i < bays; i++) { const u = -w / 2 + (i + 0.5) * w / bays, y = 0.30 + f * 1.16 + 0.46, lit = hash(i * 7 + f * 13) > 0.45, big = shop && f === 0;
    F.box(B('paint').set({ tint: trim, aoMin: 1 }), u, 0.02, y, big ? 1.22 : 0.74, 0.92, 0.05, 0); F.box(B('lit').set({ tint: lit ? [0.44, 0.44, 0.38] : [0.16, 0.22, 0.26], aoMin: 1 }), u, 0.045, y, big ? 1.10 : 0.62, 0.80, 0.03, 0);
    if (!shop && f > 0 && i % 2 === 0) { F.box(B('slab').set({ tint: [0.62, 0.60, 0.56] }), u, 0.26, y - 0.52, 1.0, 0.07, 0.50, 0); for (const e of [0, 1, 2, 3, 4]) F.box(B('iron').set({ tint: T.bronze }), u - 0.46 + e * 0.23, 0.49, y - 0.30, 0.025, 0.40, 0.025, 0); } }
  // The back faces the overhead camera, so it is a real elevation too: windows, a service door and roof plant.
  const K = new Frame(x, z + d / 2, [0, 1]); for (let f = 0; f < floors; f++) for (let i = 0; i < bays; i++) { const u = -w / 2 + (i + 0.5) * w / bays, y = 0.30 + f * 1.16 + 0.46; K.box(B('paint').set({ tint: trim, aoMin: 1 }), u, 0.02, y, 0.70, 0.84, 0.05, 0); K.box(B('lit').set({ tint: hash(i * 5 + f * 11 + 2) > 0.5 ? [0.44, 0.44, 0.38] : [0.16, 0.22, 0.26], aoMin: 1 }), u, 0.045, y, 0.58, 0.72, 0.03, 0); }
  for (const u of [-w * 0.28, w * 0.18]) B('paint').set({ tint: [0.62, 0.64, 0.63], aoMin: 0.8 }).box(x + u, H + 0.40, z + 0.3, 0.9, 0.50, 0.8, 0.03); for (const e of [-1, 1]) B('house').set({ tint: trim, aoMin: 1 }).box(x + e * (w / 2 + 0.02), H + 0.26, z, 0.12, 0.30, d + 0.18, 0); for (const e of [-1, 1]) B('house').set({ tint: trim, aoMin: 1 }).box(x, H + 0.26, z + e * (d / 2 + 0.02), w + 0.18, 0.30, 0.12, 0);
  if (shop) for (let i = 0; i < bays; i++) F.box(B('paint').set({ tint: [[0.55, 0.16, 0.12], [0.13, 0.36, 0.35], [0.70, 0.48, 0.12]][i % 3], aoMin: 1 }), -w / 2 + (i + 0.5) * w / bays, 0.30, 1.36, w / bays - 0.14, 0.08, 0.62, 0);
}
const frame = (B, x, z, w, d, floors) => { const I = B('paint').set({ tint: [0.66, 0.47, 0.27], aoMin: 0.8 }); for (let f = 0; f < floors; f++) { const y = f * 1.16; for (let i = 0; i <= 6; i++) for (const e of [-1, 1]) I.box(x - w / 2 + i * w / 6, y + 0.58, z + e * d / 2, 0.08, 1.16, 0.08, 0); for (const e of [-1, 1]) I.box(x, y + 1.14, z + e * d / 2, w, 0.09, 0.09, 0); for (const e of [-1, 1]) I.box(x + e * w / 2, y + 1.14, z, 0.09, 0.09, d, 0); if (f < floors - 1) B('slab').set({ tint: [0.58, 0.46, 0.31] }).box(x, y + 1.20, z, w, 0.05, d, 0); } B('slab').set({ tint: [0.55, 0.54, 0.51] }).box(x, 0.06, z, w + 0.2, 0.12, d + 0.2, 0); };

// Returns the stretches of street the houses must leave free, and draws the plots themselves.
export function drawTown(P, B, south, house) {
  const sim = P.r.sim, p = sim.s.parcel, plots = townSites(sim), free = [], mid = (p.x0 + p.x1) / 2, W = 11.5;
  plots.forEach((c, i) => { if (!c) return; const x = mid + [-6.5, 9.5, -22.5, 25.5][i], z = south + 7.9, d = 5.2; if (c.st !== 'board' && c.st !== 'empty') free.push([x - W / 2 - 2.4, x + W / 2 + 2.4]); // homes stay until ground is broken
    if (c.st === 'board') { board(B, x, south + 1.5, [0.13, 0.36, 0.35]); return; }
    if (c.st === 'empty') { board(B, x, south + 1.5, [0.52, 0.20, 0.13]); return; }
    if (c.st === 'dig') { dirt(B, x, z, W, d + 1.6); hoarding(B, x, z, W + 0.4, d + 2.4); digger(B, x - 1.6, z + 0.3); digger(B, x + 3.1, z - 0.6, -1); return; }
    const homes = c.kind === 'homes', floors = c.kind === 'apartments' ? 3 : c.kind === 'downsizers' ? 2 : 1, tint = { apartments: [0.60, 0.42, 0.31], downsizers: [0.68, 0.63, 0.52], shops: [0.55, 0.34, 0.27] }[c.kind], trim = [0.84, 0.81, 0.74];
    if (c.st === 'frame') { dirt(B, x, z, W + 0.6, d + 1.6); if (homes) for (const e of [-1, 0, 1]) frame(B, x + e * 3.9, z, 3.0, 3.2, 1); else frame(B, x, z, W - 1.2, d - 0.6, floors); hoarding(B, x, z, W + 0.4, d + 2.4); digger(B, x + W / 2 + 1.2, south + 2.0, -1); return; }
    if (homes) for (const e of [-1, 0, 1]) house(B, x + e * 3.9, z, 3.3, 3.4, 1.55, { n: [0, -1], wall: [[0.72, 0.70, 0.62], [0.42, 0.50, 0.50], [0.70, 0.58, 0.44]][e + 1], roof: [0.12, 0.12, 0.13], key: 3 + e, rise: 1.3 }, P);
    else block(B, x, z, W - 1.2, d - 0.6, floors, tint, trim, c.kind === 'shops');
    B('slab').set({ tint: [0.56, 0.53, 0.47], aoMin: 1 }).box(x, 0.012, south + 1.9, homes ? 0.6 : 2.2, 0.024, 4.2, 0);
  });
  const c = crews(sim); if (c) { const z = p.y1 + 4.36, x0 = mid - 7; for (let i = 0; i < 9; i++) cone(B, x0 + i * 1.7, z); if (c.kind === 'roadworks') { digger(B, x0 + 15.6, z + 0.55); dirt(B, x0 + 7, z + 0.42, 13, 0.7); } else digger(B, x0 + 15.6, z + 0.55, -1); }
  return free;
}
