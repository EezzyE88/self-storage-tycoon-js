// Office Retail A3: the visible shop (Rev 1.3 §7). Scene objects only: no simulation writes, commands, RNG,
// storage or wall-clock game events. Everything shown is read from the shop state: fixtures where the player
// placed them, stock as it really is, the SUPPLIES sign while the shop is On, cartons on the counter until they
// are received, the delivery van for a short time after a delivery, and the people at the counter.
// Interior figure positions are presentation waypoints in the office's door-relative frame (D13); the walking
// graph, queue order, service and routing are the simulation's and are not changed here.
import * as THREE from 'three';
import { LINES, RETAIL, backroomUsed, shopOpen, shopFloor } from './retail.js';
import { checkLayout, fxCells, FX_SIZE, cellV, HALF } from './shopfloor.js';

const VAN_MIN = 25;       // minutes the delivery van stays parked after a delivery
const BROWSE_MIN = 3;     // a shop-only customer browses for the first minutes in the office
const SHOW_QUEUE = 3;     // waiting figures drawn in line; more show as "+N waiting"
const GROUND_PARKING = 5, GROUND_STREET = 3;

export class ShopPresentation {
  constructor(r) {
    this.r = r; this.g = new THREE.Group(); this.g.name = 'shop'; // joins the scene only once a shop exists, so a game without one draws exactly as before
    const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o });
    this.m = {
      boxS: std('#d9ad74'), boxM: r.mat.ohCrate, boxL: std('#a8743f'), tape: r.mat.ohTape, wrap: std('#bfe2ef', { transparent: true, opacity: .85 }),
      cover: std('#ecebe4'), lock: std('#9aa3ab', { metalness: .55, roughness: .35 }), absorb: std('#3f7fc4'),
      wood: r.mat.stair, metal: r.mat.darkMetal, pallet: std('#9b7448'), board: std('#e9e3d3'), hook: r.mat.darkMetal,
      sign: new THREE.MeshBasicMaterial({ map: r.signTex('SUPPLIES') }),
    };
    this.key = ''; this.layout = null; this.van = null; this.chip = null; this.chipN = 0;
    this.update();
  }
  get sh() { return this.r.sim.s.shop; }
  // Once a shop exists, the starting merchandise fit-out (parts tagged `merch` in openhouse.js office()) gives way
  // to the real fixtures, and the back-of-house crates show the backroom fill. Applied after the fit-out's own
  // update, which rewrites every part only when its camera-cut key changes; without a shop nothing is touched.
  syncFitout() {
    const oh = this.r.openHouse, sh = this.sh; if (!oh) return;
    const want = sh ? 'shop:' + this.backroomLevel() : 'none';
    if (oh.key === this.ohKey && want === this.want) return;
    if (this.want && this.want !== 'none' && want !== this.want) { oh.key = null; oh.update(); } // restore, then hide again
    this.ohKey = oh.key; this.want = want;
    if (!sh) return;
    const bl = this.backroomLevel(), M = new THREE.Matrix4().makeScale(0, 0, 0);
    for (const b of oh.batches.values()) {
      let touched = false;
      for (let i = 0; i < b.parts.length; i++) { const p = b.parts[i]; if (p.merch || (p.backroom != null && p.backroom >= bl)) { b.mesh.setMatrixAt(i, M); touched = true; } }
      if (touched) b.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  backroomLevel() { const sh = this.sh; return sh ? Math.min(3, Math.ceil(3 * backroomUsed(sh) / RETAIL.backroomCases)) : 3; }
  fill(f) {
    let a = 0, s = 0; for (const [id, q] of Object.entries(f.alloc || {})) { a += q; s += Math.min(q, f.stock?.[id] || 0); }
    return a ? s / a : 0;
  }
  vanVisible() {
    const sh = this.sh, t = this.r.sim.s.t; if (!sh) return null;
    for (let i = sh.hist.length - 1; i >= 0; i--) { const h = sh.hist[i]; if (h.st === 'received' && t >= h.t && t - h.t <= VAN_MIN) return h; if (t - h.t > VAN_MIN) break; }
    return null;
  }
  update() {
    const s = this.r.sim.s, sh = s.shop, F = sh ? shopFloor(s) : null;
    const van = this.vanVisible();
    const key = !sh || !F ? 'none' : [F.key, F.o.id, shopOpen(s) ? 1 : 0, sh.dock.length, van ? van.id : 0,
      sh.fx.map((f) => [f.id, f.kind, f.at ? `${f.at.r},${f.at.c},${f.at.rot}` : '-', Object.keys(f.alloc).join('+'), Math.round(this.fill(f) * 12)].join('/')).join(';')].join('|');
    if (key === this.key) return; this.key = key;
    this.setChip(0);
    while (this.g.children.length) this.g.remove(this.g.children[0]);
    this.layout = null;
    if (!sh || !F) return;
    if (!this.g.parent) this.r.add(this.g, 0, { decoration: 'shop' });
    this.F = F; const L = checkLayout(F, sh.fx); this.layout = L.ok ? L : { ok: false, path: [] };
    for (const f of sh.fx) if (f.at) this.fixture(F, f);
    if (sh.dock.length) this.cartons(F, sh);
    if (shopOpen(s)) this.sign(F, sh);
    if (van) this.parkVan(F); else if (this.van) this.van.visible = false;
  }
  // ---------------------------------------------------------------- geometry helpers (door-relative frame)
  box(F, mat, u0, u1, v0, v1, y0, h) {
    const u = (u0 + u1) / 2, v = (v0 + v1) / 2, du = u1 - u0, dv = v1 - v0, f = F.f, sd = F.sd;
    const m = new THREE.Mesh(this.r.geo.box, mat);
    m.scale.set(Math.abs(f[0]) * du + Math.abs(sd[0]) * dv, h, Math.abs(f[1]) * du + Math.abs(sd[1]) * dv);
    const w = F.world(u, v); m.position.set(w.x, y0 + h / 2, w.z); m.castShadow = false; m.receiveShadow = true;
    m.userData.shopPart = true; this.g.add(m); return m;
  }
  rect(F, f) {
    const [a, b] = FX_SIZE[f.kind] || [1, 1], rows = f.at.rot ? b : a, cols = f.at.rot ? a : b;
    return { u0: f.at.r * HALF, u1: (f.at.r + rows) * HALF, v0: -F.hl + f.at.c * HALF, v1: -F.hl + (f.at.c + cols) * HALF, rows, cols };
  }
  // Which edge of a wall fixture is against the wall: 'u0' (front wall), 'v0' or 'v1' (side walls).
  wallEdge(F, f, R) { if (f.at.rot) return 'u0'; return f.at.c === 0 ? 'v0' : 'v1'; }
  // Line materials in proportion to what is actually on the fixture, for n slots.
  slots(f, n) {
    const fill = this.fill(f), k = Math.round(fill * n), ids = Object.keys(f.alloc).filter((id) => (f.stock?.[id] || 0) > 0);
    const tot = ids.reduce((a, id) => a + f.stock[id], 0), out = [];
    for (const id of ids) { const c = Math.max(1, Math.round(k * f.stock[id] / tot)); for (let i = 0; i < c && out.length < k; i++) out.push(this.m[id] || this.m.boxM); }
    return out.slice(0, k);
  }
  fixture(F, f) {
    const R = this.rect(F, f), B = .1, ins = .04, fill = this.fill(f);
    const line = Object.keys(f.alloc)[0], boxMat = this.m[line] || this.m.boxM;
    if (f.kind === 'floor') {
      this.box(F, this.m.pallet, R.u0 + ins, R.u1 - ins, R.v0 + ins, R.v1 - ins, B, .05);
      const layers = Math.ceil(fill * 8), sz = line === 'boxS' ? .07 : line === 'boxL' ? -.02 : .03;
      for (let i = 0; i < layers; i++) this.box(F, boxMat, R.u0 + ins + sz, R.u1 - ins - sz, R.v0 + ins + sz, R.v1 - ins - sz, B + .05 + i * .055, .05);
      return;
    }
    if (f.kind === 'window') {
      this.box(F, this.m.wood, R.u0 + ins, R.u1 - ins, R.v0 + ins, R.v1 - ins, B, .06);
      const tiers = fill >= .67 ? 3 : fill >= .34 ? 2 : fill > 0 ? 1 : 0, cu = (R.u0 + R.u1) / 2, cv = (R.v0 + R.v1) / 2;
      let y = B + .06;
      for (const [k, r, h] of [[0, .37, .3], [1, .27, .25], [2, .16, .2]]) { if (k >= tiers) break; this.box(F, k === 2 && LINES[line]?.kind === 'box' ? this.m.tape : boxMat, cu - r, cu + r, cv - r, cv + r, y, h); y += h; }
      return;
    }
    const edge = this.wallEdge(F, f, R);
    // the back board / upright against the wall, then shelves or hooks out from it
    const along = (a0, a1, d0, d1, y0, h, mat) => edge === 'u0' ? this.box(F, mat, R.u0 + d0, R.u0 + d1, a0, a1, y0, h)
      : edge === 'v0' ? this.box(F, mat, a0, a1, R.v0 + d0, R.v0 + d1, y0, h) : this.box(F, mat, a0, a1, R.v1 - d1, R.v1 - d0, y0, h);
    const [A0, A1] = edge === 'u0' ? [R.v0, R.v1] : [R.u0, R.u1];
    if (f.kind === 'rack') {
      along(A0 + .03, A1 - .03, .02, .06, B, 1.3, this.m.wood);
      const mats = this.slots(f, 6), n = 2, step = (A1 - A0 - .1) / n;
      for (const [k, y] of [B + .03, B + .48, B + .93].entries()) {
        along(A0 + .03, A1 - .03, .06, .46, y - .03, .03, this.m.metal);
        for (let j = 0; j < n; j++) { const mt = mats[k * n + j]; if (mt) { const a = A0 + .07 + j * step; along(a, a + step - .06, .1, .42, y, .3, mt); } }
      }
      return;
    }
    if (f.kind === 'peg') {
      along(A0 + .03, A1 - .03, .02, .05, B + .25, .95, this.m.board);
      const mats = this.slots(f, 8);
      for (let i = 0; i < 8; i++) {
        const row = Math.floor(i / 4), col = i % 4, a = A0 + .1 + col * (A1 - A0 - .2) / 4, y = B + .95 - row * .4;
        along(a + .02, a + .04, .05, .2, y + .12, .015, this.m.hook);
        if (mats[i]) along(a, a + .16, .08, .16, y - .1, .2, mats[i]);
      }
      return;
    }
    if (f.kind === 'endcap') {
      this.box(F, this.m.wood, R.u0 + ins, R.u1 - ins, R.v0 + ins, R.v1 - ins, B, .45);
      const mats = this.slots(f, 4), long = R.rows > R.cols;
      for (let i = 0; i < 4; i++) {
        if (!mats[i]) continue; const k = i % 2, y = B + .45 + Math.floor(i / 2) * .24;
        if (long) { const a = R.u0 + .08 + k * (R.u1 - R.u0 - .16) / 2; this.box(F, mats[i], a, a + (R.u1 - R.u0 - .24) / 2, R.v0 + .1, R.v1 - .1, y, .22); }
        else { const a = R.v0 + .08 + k * (R.v1 - R.v0 - .16) / 2; this.box(F, mats[i], R.u0 + .1, R.u1 - .1, a, a + (R.v1 - R.v0 - .24) / 2, y, .22); }
      }
    }
  }
  counterEnd(F) { return Math.abs(F.c0 - F.sv) > Math.abs(F.c1 - F.sv) ? 1 : -1; } // 1: the c0 end is free
  cartons(F, sh) {
    const n = Math.min(3, sh.dock.reduce((a, d) => a + Object.keys(d.lines).length, 0)), top = .1 + .62 + .06, end = this.counterEnd(F);
    for (let i = 0; i < n; i++) {
      const v = end > 0 ? F.c0 + .2 + i * .36 : F.c1 - .2 - i * .36;
      this.box(F, this.m.boxM, F.cf + .08, F.cb - .02, v - .15, v + .15, top, .22).userData.counterCarton = true;
    }
  }
  sign(F, sh) {
    const w = sh.fx.find((f) => f.kind === 'window' && f.at);
    let v = w ? (this.rect(F, w).v0 + this.rect(F, w).v1) / 2 : (F.lat(F.shop, .2, 1.2)[0] + F.lat(F.shop, .2, 1.2)[1]) / 2;
    if (Math.abs(v - F.vd) < .9) v = F.vd + (v >= F.vd ? .9 : -.9);
    v = Math.max(-F.hl + .55, Math.min(F.hl - .55, v));
    const p = F.world(-.17, v), plane = new THREE.Mesh(this.r.geo.plane, this.m.sign);
    plane.scale.set(1.0, .26, 1); plane.position.set(p.x, 1.44, p.z); plane.rotation.y = Math.atan2(F.f[0], F.f[1]);
    plane.userData.suppliesSign = true; this.g.add(plane);
    for (const dv of [-.4, .4]) { const q = F.world(-.17, v + dv), rod = new THREE.Mesh(this.r.geo.box, this.m.metal); rod.scale.set(.02, .1, .02); rod.position.set(q.x, 1.62, q.z); this.g.add(rod); }
  }
  // The van is presentation only: it never enters the simulation's vehicles, parking or routing.
  parkVan(F) {
    const s = this.r.sim.s, o = F.o, dl = F.world(-.6, F.vd); let best = null;
    for (const want of [GROUND_PARKING, GROUND_STREET]) {
      for (let y = 0; y < s.H; y++) for (let x = 0; x < s.W; x++) {
        if (s.ground[y * s.W + x] !== want) continue;
        const d = Math.abs(x + .5 - dl.x) + Math.abs(y + .5 - dl.z); if (d > (want === GROUND_PARKING ? 10 : 6)) continue;
        if (!best || d < best.d) best = { x: x + .5, y: y + .5, d };
      }
      if (best) break;
    }
    if (!best) best = { x: dl.x + F.f[0] * 1.2, y: dl.z + F.f[1] * 1.2 };
    if (!this.van) { this.van = this.r.vehMesh({ id: -9001, type: 'van', color: 0xf2f0ea, x: best.x, y: best.y }); this.van.userData.deliveryVan = true; }
    this.van.position.set(best.x, 0, best.y); this.van.rotation.y = F.f[0] ? Math.PI / 2 : 0; this.van.visible = true;
    this.g.add(this.van); void o;
  }
  // ---------------------------------------------------------------- people inside the office
  // Map of agent id -> world position for customers in the office line and the staff at the counter.
  figures() {
    const s = this.r.sim.s, sh = s.shop, out = { pos: new Map(), extra: 0 };
    if (!sh || !this.F || !this.layout?.ok) { this.setChip(0); return out; }
    const F = this.F, path = this.layout.path; if (!path.length) return out;
    const at = (u, v) => { const w = F.world(u, v); return { x: w.x, z: w.z }; };
    const end = path[path.length - 1], serveV = (k) => Math.max(F.c0 + .25, Math.min(F.c1 - .25, end.v + k * .55 * (this.counterEnd(F) > 0 ? -1 : 1)));
    const ids = new Set(s.officeQ), q = s.agents.filter((a) => ids.has(a.id) && a.st === 'office').sort((a, b) => s.officeQ.indexOf(a.id) - s.officeQ.indexOf(b.id));
    let served = 0, waiting = 0;
    const servers = new Map();
    for (const a of q) {
      if (a.serveBy != null && a.serveT > 0) { const v = serveV(served); out.pos.set(a.id, at(F.cf - .2, v)); servers.set(a.serveBy, v); served++; continue; }
      if (a.retail && (a.exp?.office || 0) < BROWSE_MIN) { const b = this.browseSpot(F, sh, a); if (b) { out.pos.set(a.id, at(b.u, b.v)); continue; } }
      const k = path.length - 2 - waiting;
      if (waiting < SHOW_QUEUE && k >= 0) out.pos.set(a.id, at(path[k].u, path[k].v)); else out.extra++;
      waiting++;
    }
    let k = 0;
    for (const a of s.agents) {
      if (a.kind !== 'staff' || a.st !== 'office' || !a.hidden || k >= 2) continue;
      const st = s.staff.find((x) => x.id === a.sid), v = st && servers.has(st.id) ? servers.get(st.id) : serveV(k + 1);
      out.pos.set(a.id, at(F.cb + .2, v)); k++;
    }
    this.setChip(out.extra);
    return out;
  }
  browseSpot(F, sh, a) {
    const want = Object.keys(a.need || {}), fx = sh.fx.filter((f) => f.at && f.kind !== 'window');
    const pick = fx.filter((f) => want.some((id) => f.alloc[id])); const list = pick.length ? pick : fx; if (!list.length) return null;
    const f = list[a.id % list.length], R = this.rect(F, f), occ = new Set();
    for (const g of sh.fx) for (const [r, c] of fxCells(F, g)) occ.add(r * F.C + c);
    let best = null; const cu = (R.u0 + R.u1) / 2, cv = (R.v0 + R.v1) / 2;
    for (let r = 0; r < F.R; r++) for (let c = 0; c < F.C; c++) {
      if (occ.has(r * F.C + c)) continue; const u = r * HALF + HALF / 2, v = cellV(F, c), d = Math.abs(u - cu) + Math.abs(v - cv);
      if (!best || d < best.d) best = { u, v, d };
    }
    return best;
  }
  setChip(n) {
    if (n === this.chipN) return; this.chipN = n;
    if (this.chip) { this.g.remove(this.chip); this.chip.material.map?.dispose(); this.chip.material.dispose(); this.chip = null; }
    if (!n || !this.F) return;
    const c = document.createElement('canvas'); c.width = 128; c.height = 48; const g = c.getContext('2d');
    g.fillStyle = '#1f2a36'; g.fillRect(0, 0, 128, 48); g.fillStyle = '#fff'; g.font = '700 26px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`+${n} waiting`, 64, 25);
    const t = new THREE.CanvasTexture(c), sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
    const w = this.F.world(this.F.cf / 2, this.F.vd); sp.position.set(w.x, 2.1, w.z); sp.scale.set(1.1, .42, 1); sp.userData.waitingChip = n;
    this.chip = sp; this.g.add(sp);
  }
}
