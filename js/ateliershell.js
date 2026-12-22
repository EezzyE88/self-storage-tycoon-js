// The Atelier, larger buildings: climate halls and multi-storey lofts. A structural bay runs from pavement to parapet,
// glazing sits deep between brick piers, and corridors get a real ceiling with light that leads you along them.
// Presentation only. Real portals, keypads, floors and cutaways stay with the renderer and are never covered.
import * as THREE from 'three';
import { FLOOR_H } from './data.js';
import { HIDDEN_LAYER } from './premium.js';
import { T, Frame, hash } from './atelierkit.js';

export function buildShells(P) {
  const R = P.r, g = new THREE.Group(); g.userData.f = 0; g.userData.roofs = true; const B = P.bin(g), doors = R.sim.objs('door').filter((d) => d.dir);
  for (const o of R.sim.objs('shell')) {
    if (o.cstate === 'construction') continue; const n = o.floors, top = n * FLOOR_H, cx = o.x + o.w / 2, cz = o.y + o.h / 2, tint = P.palette(0);
    for (const d of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const L = d[0] ? o.h : o.w, F = new Frame(cx + d[0] * o.w / 2, cz + d[1] * o.h / 2, d), k = Math.max(1, Math.round(L / 2)), step = L / k, at = (c) => (c.x + 0.5 - F.cx) * F.sx + (c.y + 0.5 - F.cz) * F.sz;
      const ports = doors.filter((c) => c.dir[0] === d[0] && c.dir[1] === d[1] && c.x >= o.x && c.x < o.x + o.w && c.y >= o.y && c.y < o.y + o.h).map((c) => ({ u: at(c), w: c.kind === 'std' ? 0.80 : 1.46, y0: 0, y1: c.kind === 'std' ? 1.52 : 1.70, door: true, c }));
      const open = [...ports], bays = [];
      for (let i = 0; i < k; i++) { const u = -L / 2 + (i + 0.5) * step, w = step - 0.44; for (let f = 0; f < n; f++) { const y0 = f * FLOOR_H + (f ? 0.42 : 0.62), y1 = f * FLOOR_H + 1.52, clash = f === 0 && ports.some((q) => Math.abs(q.u - u) < (q.w + w) / 2 + 0.10); if (!clash && w > 0.4) { const q = { u, w, y0, y1, f, i }; bays.push(q); open.push(q); } } }
      // One wall skin with true openings; everything else is depth in front of or behind it.
      for (let f = 0; f < n; f++) { const lo = f * FLOOR_H, hi = lo + FLOOR_H; P.wall(B('brick'), F, -L / 2 - 0.03, L / 2 + 0.03, hi, open.filter((q) => q.door ? f === 0 : q.f === f), 0.022, 0.06, T.lime, lo); }
      for (const q of bays) { const lit = hash(q.i * 13 + q.f * 7 + o.id * 47 + d[0] * 3 + d[1] * 5) > 0.62; P.window(B, F, q, 0.004, Math.max(1, Math.round(q.w / 0.46) - 1), lit ? 'winlit' : 'sky', lit ? [0.36, 0.42, 0.42] : [0.13, 0.21, 0.25]); F.box(B('iron').set({ tint: T.bronze, aoMin: 1 }), q.u, 0.004, (q.y0 + q.y1) / 2, q.w, 0.02, 0.045); if (q.f) F.box(B('paint').set({ tint, aoMin: 1 }), q.u, 0.058, q.y0 - 0.20, q.w + 0.02, 0.26, 0.018); }
      for (let i = 0; i <= k; i++) { const u = Math.max(-L / 2 + 0.10, Math.min(L / 2 - 0.10, -L / 2 + i * step)); if (ports.some((q) => Math.abs(q.u - u) < q.w / 2 + 0.16)) { if (n > 1) F.box(B('brick').set({ tint: T.brick, base: -9 }), u, 0.085, (FLOOR_H + top) / 2, 0.26, top - FLOOR_H, 0.10); continue; } F.box(B('brick').set({ tint: n > 1 ? T.brick : T.lime }), u, 0.085, top / 2, 0.26, top, 0.10); F.box(B('stucco').set({ tint: T.stone }), u, 0.09, 0.16, 0.32, 0.32, 0.13, 0.008); }
      const spans = []; let a = -L / 2 - 0.05; for (const q of [...ports].sort((x, y) => x.u - y.u)) { spans.push([a, q.u - q.w / 2 - 0.05]); a = q.u + q.w / 2 + 0.05; } spans.push([a, L / 2 + 0.05]); for (const [s, e] of spans) if (e - s > 0.05) F.box(B('stucco').set({ tint: T.stone, aoH: 0.2, aoMin: 0.72 }), (s + e) / 2, 0.055, 0.10, e - s, 0.20, 0.075, 0.008);
      for (let f = 1; f < n; f++) { F.box(B('stucco').set({ tint: T.stone, base: -9 }), 0, 0.075, f * FLOOR_H + 0.03, L + 0.14, 0.07, 0.11); F.box(B('iron').set({ tint: T.bronze, aoMin: 1 }), 0, 0.085, f * FLOOR_H - 0.02, L + 0.14, 0.03, 0.10); }
      // Parapet, corbel and folded coping close the roofline.
      F.box(B('brick').set({ tint: T.lime, base: -9 }), 0, -0.01, top + 0.23, L + 0.10, 0.46, 0.14); F.box(B('stucco').set({ tint: T.stone, base: -9 }), 0, 0.085, top - 0.02, L + 0.24, 0.08, 0.15); F.box(B('iron').set({ tint: T.bronze, aoMin: 1 }), 0, 0.0, top + 0.475, L + 0.20, 0.04, 0.22);
      for (const q of ports) if (q.c.kind !== 'std' && q.c.cstate !== 'construction') { // portal: canopy, timber soffit, side lamps
        const u = q.u; F.box(B('iron').set({ tint: T.bronze, aoMin: 1 }), u, 0.40, 1.735, 1.84, 0.06, 0.74); F.box(B('paint').set({ tint, aoMin: 1 }), u, 0.775, 1.735, 1.86, 0.10, 0.02); F.quad(B('wood').set({ tint: T.timber, aoMin: 1 }), [u - 0.9, 0.06, 1.702], [u + 0.9, 0.06, 1.702], [u + 0.9, 0.76, 1.702], [u - 0.9, 0.76, 1.702], [0, 0, -1]); for (const s of [-0.5, 0.5]) F.box(B('glow').set({ tint: T.lamp, aoMin: 1 }), u + s, 0.42, 1.697, 0.12, 0.008, 0.12, 0, true); for (const s of [-1, 1]) { F.box(B('iron').set({ tint: T.bronze, aoMin: 1 }), u + s * 0.88, 0.115, 1.22, 0.06, 0.20, 0.05); F.box(B('glow').set({ tint: T.lamp, aoMin: 1 }), u + s * 0.88, 0.143, 1.22, 0.036, 0.14, 0.008); }
      }
    }
    // Roof: glazed lanterns and tidy plant behind the parapet.
    const F = new Frame(cx, cz, [0, 1]), m = Math.max(1, Math.floor(o.w / 4.5)); for (let i = 0; i < m; i++) { const u = -o.w / 2 + (i + 0.5) * o.w / m, y = top + 0.14, d = Math.min(2.2, o.h * 0.34); F.box(B('iron').set({ tint: T.bronze, aoMin: 1 }), u, 0.4, y + 0.07, 1.10, 0.14, d + 0.08); for (const s of [-1, 1]) F.quad(B('sky').set({ tint: [0.20, 0.32, 0.38], aoMin: 1 }), [u + s * 0.52, 0.4 - d / 2, y + 0.14], [u + s * 0.52, 0.4 + d / 2, y + 0.14], [u, 0.4 + d / 2, y + 0.36], [u, 0.4 - d / 2, y + 0.36], [s * 0.4, 0, 1]); for (const e of [-1, 1]) F.tri(B('iron'), [u - 0.52, 0.4 + e * d / 2, y + 0.14], [u + 0.52, 0.4 + e * d / 2, y + 0.14], [u, 0.4 + e * d / 2, y + 0.36], [0, e, 0]); }
    const plant = Math.max(1, Math.min(3, Math.floor(o.w * o.h / 60))); for (let i = 0; i < plant; i++) { const x = o.x + o.w * (0.2 + 0.6 * (i + 0.5) / plant) + 0.9, z = o.y + o.h * 0.20, y = top + 0.14, G = B('paint').set({ tint: [0.50, 0.51, 0.49], base: y, aoH: 0.15, aoMin: 0.7 }); G.box(x, y + 0.26, z, 1.0, 0.40, 0.66, 0.02).box(x, y + 0.04, z, 1.08, 0.08, 0.74, 0); for (const s of [-1, 1]) B('iron').set({ tint: T.bronze, aoMin: 1 }).cyl(x + s * 0.24, z, y + 0.46, y + 0.49, 0.18, 0.18, 16); }
  }
  // The painted building sign moves forward onto its new fascia.
  for (const m of R.staticG.children) if (m.userData.roof && m.geometry === R.geo.plane && m.material.isMeshBasicMaterial && !m.userData.atSign) { m.userData.atSign = true; m.position.z += 0.15; }
  // The classic trim band is a full-footprint slab: outside it sits inside the new wall, on foot it was a dark lid.
  for (const m of R.staticG.children) if (m.userData.roof && m.material === R.mat.roofTrim && Math.abs(m.scale.y - 0.12) < 1e-6) m.layers.set(HIDDEN_LAYER);
  B.close(); P.group.add(g); P.extra.push(g); corridors(P);
}

// Ceilings exist only on foot. Light strips follow the walkable halls, so the way ahead is always the brightest line.
function corridors(P) {
  const R = P.r, s = R.sim.s; for (const o of R.sim.objs('shell')) {
    if (o.cstate === 'construction') continue; const g = new THREE.Group(); g.userData.fpOnly = true; g.visible = false; const B = P.bin(g);
    for (let f = 0; f < o.floors; f++) { const y = (f + 1) * FLOOR_H - 0.045, hall = s.hall?.[f]; if (!hall) continue; B('liner').set({ tint: [0.80, 0.81, 0.80], aoMin: 1 }).quad([o.x, y, o.y], [o.x + o.w, y, o.y], [o.x + o.w, y, o.y + o.h], [o.x, y, o.y + o.h], [0, -1, 0]);
      for (let x = o.x + 1; x < o.x + o.w; x += 2) B('iron').set({ tint: [0.42, 0.43, 0.42], aoMin: 1 }).box(x, y - 0.055, o.y + o.h / 2, 0.05, 0.11, o.h, 0, true);
      for (let j = o.y; j < o.y + o.h; j++) for (let i = o.x; i < o.x + o.w; i++) { if (!hall[j * s.W + i]) continue; const v = (a, b) => b >= o.y && a >= o.x && a < o.x + o.w && b < o.y + o.h && !!hall[b * s.W + a], ns = v(i, j - 1) || v(i, j + 1), ew = v(i - 1, j) || v(i + 1, j); if (ns && ew ? false : (ns ? j : i) % 2) continue; const w = ns ? 0.07 : 0.92, d = ns ? 0.92 : 0.07; B('iron').set({ tint: T.bronze, aoMin: 1 }).box(i + 0.5, y - 0.24, j + 0.5, w + 0.02, 0.05, d + 0.02, 0, true); B('hallglow').set({ tint: [1, 0.95, 0.86], aoMin: 1 }).box(i + 0.5, y - 0.270, j + 0.5, w, 0.014, d, 0, true); for (const q of [-0.36, 0.36]) B('iron').set({ tint: T.bronze, aoMin: 1 }).box(i + 0.5 + (ns ? 0 : q), y - 0.12, j + 0.5 + (ns ? q : 0), 0.010, 0.20, 0.010, 0); } }
    B.close(); P.group.add(g); P.extra.push(g);
  }
}
