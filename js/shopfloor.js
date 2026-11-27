// Office sales floor (Office Retail Rev 1.3 §5, D17; Stage A3). Pure geometry: no THREE, RNG, clock or writes.
// The office's sales floor is a door-relative half-cell grid (2.5 ft cells): row r is depth from the door wall
// (u = r/2 .. r/2+0.5), column c is lateral (v = -L/2 + c/2 ..). The frame matches openhouse.js office(), so the
// same plan fits every door side and position. Only physical rules apply (FCPR):
//   Cat 1 access      - the door landing stays clear and a one-cell-wide customer aisle reaches the counter;
//   Cat 1 staff route - the staff passage to the counter gate stays clear and reachable;
//   Cat 5 technical   - fixtures stay on the sales floor inside the footprint (the counter, staff area and the
//                       built-in waiting bench are not floor), wall fixtures stand against a wall.
// Everything else (which fixtures, where, how much space per line) is the player's choice (Cat 4).
export const HALF = 0.5;
// Footprint in half-cells at rot 0: [rows (depth), cols (lateral)]. rot 1 swaps them.
export const FX_SIZE = Object.freeze({ floor: [1, 1], endcap: [2, 1], rack: [2, 1], peg: [2, 1], window: [2, 2] });
export const WALL_KINDS = new Set(['rack', 'peg']);

export function officeFrame(o) {
  const cx = o.x + o.w / 2, cz = o.y + o.h / 2, f = o.door.dir, sd = [-f[1], f[0]];
  const D = f[0] ? o.w : o.h, L = f[0] ? o.h : o.w, hl = L / 2;
  const vd = (o.door.x + .5 - cx) * sd[0] + (o.door.y + .5 - cz) * sd[1], da = vd - .5, db = vd + .5;
  const ws = hl - db >= da + hl ? 1 : -1, shop = -ws;
  const lat = (side, a, b) => side > 0 ? [hl - b, hl - a] : [-hl + a, -hl + b];
  const cf = D - 1.5, cb = D - 1.05;
  const counterInset = o.staffDoor ? hl - shop * vd + .55 : 1;
  const [c0, c1] = lat(shop, counterInset, L - .12);
  const sv = Math.min(c1 - .35, Math.max(c0 + .35, vd));
  const R = Math.max(0, Math.floor(cf / HALF + 1e-9)), C = Math.round(L / HALF);
  const world = (u, v) => ({ x: cx + f[0] * (D / 2 - u) + sd[0] * v, z: cz + f[1] * (D / 2 - u) + sd[1] * v });
  const colOf = (v) => Math.floor((v + hl) / HALF + 1e-9);
  // column next to a side wall: k = 0 is against the wall
  const wallCol = (side, k) => side > 0 ? C - 1 - k : k;
  return { o, cx, cz, f, sd, D, L, hl, vd, da, db, ws, shop, lat, cf, cb, c0, c1, sv, R, C, world, colOf, wallCol,
    key: [D, L, vd, o.staffDoor ? 1 : 0, f[0], f[1]].join(':') };
}
export const cellU = (r) => r * HALF + HALF / 2;
export function cellV(F, c) { return -F.hl + c * HALF + HALF / 2; }

// Fixed cells of the sales floor. `furniture` cannot be walked or built on (the built-in bench and leaflet stand);
// `keep` can be walked but never built on (door landing, staff route).
export function fixedCells(F) {
  const furniture = new Set(), keep = new Set(), k = (r, c) => r * F.C + c;
  const d0 = F.colOf(F.da + 1e-6), d1 = F.colOf(F.db - 1e-6);
  for (let r = 0; r < Math.min(2, F.R); r++) for (let c = d0; c <= d1; c++) keep.add(k(r, c));
  for (let r = 0; r < Math.min(4, F.R); r++) furniture.add(k(r, F.wallCol(F.ws, 0))); // waiting bench (u .2-1.6)
  if (F.R > 2) furniture.add(k(2, F.wallCol(F.ws, 1)));                                // leaflet stand (u 1.1-1.3)
  const staff = [];
  if (F.o.staffDoor) for (let r = 0; r < F.R; r++) for (let c = d0; c <= d1; c++) { keep.add(k(r, c)); staff.push(k(r, c)); }
  else for (let r = Math.max(0, F.R - 2); r < F.R; r++) { const c = F.wallCol(F.shop, 1); keep.add(k(r, c)); staff.push(k(r, c)); }
  for (const x of furniture) keep.delete(x);
  return { furniture, keep, staff, door: [d0, d1] };
}

export function fxCells(F, f) {
  if (!f.at) return [];
  const [a, b] = FX_SIZE[f.kind] || [1, 1], rows = f.at.rot ? b : a, cols = f.at.rot ? a : b, out = [];
  for (let r = f.at.r; r < f.at.r + rows; r++) for (let c = f.at.c; c < f.at.c + cols; c++) out.push([r, c]);
  return out;
}

// Validate a whole layout. Returns { ok, msg, path } where path is the customer aisle (half-cell centres, door to counter).
export function checkLayout(F, fx) {
  const fix = fixedCells(F), occ = new Map(), K = (r, c) => r * F.C + c;
  if (F.R < 2 || F.C < 2) return { ok: !fx.some((f) => f.at), msg: 'This office has no sales floor', path: [] };
  for (const f of fx) {
    if (!f.at) continue;
    const cells = fxCells(F, f), [a, b] = FX_SIZE[f.kind] || [1, 1];
    for (const [r, c] of cells) {
      if (r < 0 || c < 0 || r >= F.R || c >= F.C) return { ok: false, msg: `${f.name} must stay on the sales floor` };
      const j = K(r, c);
      if (fix.furniture.has(j)) return { ok: false, msg: `${f.name} would block the waiting bench` };
      if (fix.keep.has(j)) return { ok: false, msg: fix.staff.includes(j) ? `${f.name} would block the staff route to the counter` : `${f.name} would block the door landing` };
      if (occ.has(j)) return { ok: false, msg: `${f.name} overlaps ${occ.get(j).name}` };
      occ.set(j, f);
    }
    if (WALL_KINDS.has(f.kind)) {
      const rot = !!f.at.rot, ok = rot ? f.at.r === 0 : (f.at.c === 0 || f.at.c + (rot ? a : b) - 1 === F.C - 1);
      if (!ok) return { ok: false, msg: `${f.name} must stand against a wall` };
    }
    if (f.kind === 'window' && f.at.r !== 0) return { ok: false, msg: 'The window display stands at the front window' };
  }
  const blocked = (r, c) => r < 0 || c < 0 || r >= F.R || c >= F.C || occ.has(K(r, c)) || fix.furniture.has(K(r, c));
  // Cat 1 aisle: a one-cell (2x2 half-cell) clear path from the door landing to the counter front.
  const win = (r, c) => !blocked(r, c) && !blocked(r + 1, c) && !blocked(r, c + 1) && !blocked(r + 1, c + 1);
  const start = [0, fix.door[0]], seen = new Map(), q = [start];
  const atCounter = (r, c) => r + 1 === F.R - 1 && cellV(F, c) - HALF / 2 >= F.c0 - 1e-6 && cellV(F, c + 1) + HALF / 2 <= F.c1 + 1e-6;
  let goal = null;
  if (win(...start)) seen.set(K(...start), null);
  else return { ok: false, msg: 'Keep the door landing clear' };
  while (q.length) {
    const [r, c] = q.shift();
    if (atCounter(r, c) && (!goal || Math.abs(cellV(F, c) + HALF / 2 - F.sv) < Math.abs(cellV(F, goal[1]) + HALF / 2 - F.sv))) goal = [r, c];
    for (const [dr, dc] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
      const n = [r + dr, c + dc], j = K(...n);
      if (seen.has(j) || !win(...n)) continue;
      seen.set(j, [r, c]); q.push(n);
    }
  }
  if (!goal) return { ok: false, msg: 'Keep a one-cell aisle clear from the door to the counter' };
  // Cat 1 staff route: the staff passage cells are clear and reachable from the door landing.
  const reach = new Set(), q2 = [[0, fix.door[0]]]; reach.add(K(0, fix.door[0]));
  while (q2.length) { const [r, c] = q2.shift(); for (const [dr, dc] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) { const r2 = r + dr, c2 = c + dc, j = K(r2, c2); if (!reach.has(j) && !blocked(r2, c2)) { reach.add(j); q2.push([r2, c2]); } } }
  if (fix.staff.some((j) => !reach.has(j))) return { ok: false, msg: 'Keep the staff route to the counter clear' };
  const path = []; for (let p = goal; p; p = seen.get(K(...p))) path.push({ u: (p[0] + 1) * HALF, v: cellV(F, p[1]) + HALF / 2 });
  return { ok: true, path: path.reverse() };
}

// Deterministic first valid spot for one fixture, keeping the rest of the layout as it is.
// Preference: wall fixtures on the shop-side wall, the window at the front corner, floor fixtures near the
// shop-side wall towards the counter. Returns { r, c, rot } or null.
export function autoPlace(F, fx, f) {
  const [a, b] = FX_SIZE[f.kind] || [1, 1], cands = [];
  for (const rot of a === b ? [0] : [0, 1]) {
    const rows = rot ? b : a, cols = rot ? a : b;
    for (let r = 0; r + rows <= F.R; r++) for (let c = 0; c + cols <= F.C; c++) {
      const vc = cellV(F, c) + (cols - 1) * HALF / 2, side = Math.sign(vc) === F.shop ? 0 : 1, wallDist = F.hl - Math.abs(vc);
      let score;
      if (f.kind === 'window') score = side * 10 + wallDist;
      else if (WALL_KINDS.has(f.kind)) score = side * 10 + (rot ? 5 : 0) + Math.abs(r * HALF - F.cf / 2);
      else score = side * 5 + wallDist + (F.R - r) * 0.3 + (r + rows >= F.R ? 3 : 0); // keep the counter front open
      cands.push({ r, c, rot, score: score + r * 1e-3 + c * 1e-6 });
    }
  }
  cands.sort((x, y) => x.score - y.score);
  const rest = fx.filter((x) => x !== f);
  for (const k of cands) {
    const at = { r: k.r, c: k.c, rot: k.rot };
    if (checkLayout(F, [...rest, { ...f, at }]).ok) return at;
  }
  return null;
}
