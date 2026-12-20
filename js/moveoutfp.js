import { unitFace } from './unitface.js';
// SST Activity Hub (MG-HUB-2): Immersive Move-Out Turnaround, MG-01 in first person. Presentation only.
// The Owner turns over one genuine vacant unit inside the real facility: roll up the door, step in and inspect, toss
// what the tenant left behind onto a cart, push it to the dumpster (MG-HUB-1 cart handling), sweep and mop the floor,
// patch scuffed walls, pass a final rental-readiness inspection and mark the unit rent-ready.
// Nothing here changes the simulation. The job was claimed by mg01Start before this opened; it is left (mg01Leave),
// handed to staff (mg01Handoff) or settled exactly once (mg01Finish, through finishTask) only through the callbacks.
// Everything the unit holds comes from moveOutPlan() (js/moveout.js): the real unit, its move-out and the property's
// state. Leftovers exist only when the lease was closed by a genuine move-out (the disposal authority). The dumpster is
// set dressing for this job only; it is not a facility object and is never saved. No timers or countdowns.
import { noteRecord } from './hubprefs.js';

const RES = 14; // floor coverage cells per world cell
const CSS = `#hubfp:has(.hm-map) .hf-hint{display:none}
#hubfp .hm-panel.compact.hm-map{width:178px;max-width:54vw;max-height:44vh;overflow:auto;pointer-events:auto}
#hubfp .hm-map canvas{display:block;width:100%;height:88px;image-rendering:pixelated;touch-action:none;border:2px solid white;border-bottom:4px solid #85e9de}
#hubfp .hm-map small{display:block;font-size:12px;line-height:1.35;color:white}
#hubfp .hm-map button{width:100%;min-height:44px;padding:4px;font-size:14px}
#hubfp .hm-panel{position:absolute;left:8px;right:8px;top:calc(62px + env(safe-area-inset-top));background:#13202aeb;border:1px solid #4e606b;border-radius:12px;padding:8px 11px;font-size:14px;line-height:1.32;max-height:48vh;overflow:auto;pointer-events:auto;color:#eef2ee}
#hubfp .hm-panel.hide{display:none}#hubfp .hm-panel h4{margin:0 0 3px;font-size:15px}#hubfp .hm-panel p{margin:3px 0}#hubfp .hm-panel ul{margin:4px 0;padding-left:18px}#hubfp .hm-panel li{margin:2px 0}
#hubfp .hm-basis{font-size:13px;color:#c8d6cf;border-left:3px solid #7fb59a;padding-left:7px}#hubfp .hm-note{font-size:13px;color:#b9c6c9}
#hubfp .hm-row{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}#hubfp .hm-row button{flex:1 1 auto}#hubfp .hm-panel button.pri{background:#f2c94c;color:#1b1f22;border-color:#ffe39a;font-weight:760}
#hubfp .hm-panel.compact{padding:6px 10px;right:auto;width:min(240px,calc(100% - 16px))}#hubfp .hm-meter{height:8px;border-radius:6px;background:#3a4a55;overflow:hidden;margin-top:4px}#hubfp .hm-meter i{display:block;height:100%;width:0;background:linear-gradient(90deg,#9fd3b0,#d9f2c4);transition:width .1s linear}
#hubfp .hm-check li{list-style:none;margin-left:-16px}#hubfp .hm-check li::before{content:'\\2713';color:#8fe0a5;font-weight:800;margin-right:7px}
#hubfp .hm-cue{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);background:#112029e8;border:1px solid #9dc2a1;border-radius:14px;padding:10px 16px;font-size:18px;font-weight:800;letter-spacing:.04em;opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}#hubfp .hm-cue.show{opacity:1}
#hubfp .hm-handoff.hide{display:none}`;
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cellNoise = (x, y, k) => { let z = Math.imul(x + 1699 + k * 31, 374761393) ^ Math.imul(y + 101 + k * 17, 668265263); z = Math.imul(z ^ (z >>> 13), 1274126177); return ((z ^ (z >>> 16)) >>> 0) / 4294967295; };

// o: { sim, task, token, plan, hours, onFinish() -> {ok,msg}, onLeave(), onHandoff() -> {ok,msg,delegated}, handoffStatus() -> {status,role,message}|null }
export function moveOutActivity(o) {
  const sim = o.sim, s = sim.s, plan = o.plan, u = s.objects[plan.unit], f = u.f || 0;
  const { dx, dz, L, D, inward, side, face } = unitFace(u);
  const WALL_H = u.access === 'drive' ? 1.25 : 1.05;
  const local = (a, d) => ({ x: face.x + side.x * (a - 0.5) * L + inward.x * d * D, z: face.z + side.z * (a - 0.5) * L + inward.z * d * D });
  const toLocal = (x, z) => { const rx = x - face.x, rz = z - face.z; return { a: (rx * side.x + rz * side.z) / L + 0.5, d: (rx * inward.x + rz * inward.z) / D }; };
  const yawOf = (v) => Math.atan2(-v.x, -v.z);
  const walkable = (x, y) => x >= 0 && y >= 0 && x < s.W && y < s.H && !!(sim.D.walk[f] && sim.D.walk[f][sim.idx(x, y)]);
  const fronts = sim.unitFront(u).filter((c) => walkable(c.x, c.y)).sort((a, b) => Math.hypot(a.x + 0.5 - face.x, a.y + 0.5 - face.z) - Math.hypot(b.x + 0.5 - face.x, b.y + 0.5 - face.z));
  const front = fronts[0] || { x: Math.floor(face.x + dx * 0.5), y: Math.floor(face.z + dz * 0.5) };
  const frontC = { f, x: front.x, y: front.y };
  const starterBay = s.sb?.kind==='business' && s.sb.start==='starter' && !s.scenario?.id &&
    s.unitRoles?.mapleTurnover===u.id && u.num===1007 && u.x===8 && u.y===16 &&
    u.dir?.[0]===1 && u.w===2 && u.h===1;
  let reveal=0, rollTimer;
  const debrisN = plan.debris.length, scuffN = plan.scuffs.length;

  let ctx = null, THREE = null, phase = 'arrive', insideFlag = false, settled = false, panelKey = '';
  let grp = null, panel = null, cue = null, hoBtn = null, cueT = 0;
  const geos = [], mats = [], texs = [];
  const items = [], scuffs = [], tosses = [], puffs = [], onCart = [];
  let tool = null, toolOn = false, stroke = null, lastSound = 0, target = null, dump = null, dumpMesh = null, t0 = 0, hauled = 0;
  // floor coverage (sweep, then mop), as MG-01 Revision 3: the whole floor, walls and doorway included
  const NX = Math.max(4, Math.round(L * RES)), ND = Math.max(4, Math.round(D * RES)), N = NX * ND;
  const swept = new Uint8Array(N), mopped = new Uint8Array(N), wetAt = new Float32Array(N).fill(-9);
  let sweptN = 0, moppedN = 0, dirty = true, clock = 0;
  let canvas = null, c2 = null, tex = null, big = null, cb = null, grain = null;

  const pct = (n) => Math.floor(n / N * 100);
  const sizeLabel = String(plan.size || '').replace('x', '×');
  const g = () => ctx && ctx.g;
  const noise = (dur, opt) => { try { const a = g() && g().audio; if (a && a.ctx && a.ctx.state === 'running' && !a.background) a.noise(dur, opt); } catch {} };

  // ---------------------------------------------------------------- meshes (this job's own; disposed on leave)
  const M = (color, extra = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra }); mats.push(m); return m; };
  function buildItem(kind) {
    const root = new THREE.Group(), box = geos.box, cyl = geos.cyl, sph = geos.sph;
    const part = (geo, mat, sx, sy, sz, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; root.add(m); return m; };
    const K = geos.mat;
    if (kind === 'boxes') { for (let i = 0; i < 3; i++) part(box, i % 2 ? K.card2 : K.card, 0.34, 0.035, 0.24, (i - 1) * 0.02, 0.02 + i * 0.036, (i % 2) * 0.02, 0, i * 0.2, 0); }
    else if (kind === 'bag') { part(sph, K.bag, 0.17, 0.15, 0.16, 0, 0.12, 0); part(sph, K.bag, 0.05, 0.06, 0.05, 0.02, 0.27, 0); }
    else if (kind === 'chair') { part(box, K.wood, 0.22, 0.03, 0.22, 0, 0.2, 0, 0.12, 0, 0.08); for (const [x, z] of [[0.09, 0.09], [-0.09, 0.09], [0.09, -0.09]]) part(cyl, K.wood, 0.018, 0.2, 0.018, x, 0.1, z); part(box, K.wood, 0.22, 0.2, 0.025, 0, 0.32, -0.12, -0.35, 0, 0.1); part(cyl, K.wood, 0.018, 0.2, 0.018, 0.15, 0.02, 0.12, 0, 0, Math.PI / 2); }
    else if (kind === 'rug') { part(cyl, K.rug, 0.075, 0.56, 0.075, 0, 0.075, 0, 0, 0, Math.PI / 2); part(cyl, K.rug2, 0.077, 0.08, 0.077, 0.24, 0.075, 0, 0, 0, Math.PI / 2); }
    else if (kind === 'lamp') { part(cyl, K.metal, 0.015, 0.6, 0.015, 0, 0.03, 0, 0, 0, Math.PI / 2 - 0.08); part(cyl, K.shade, 0.09, 0.12, 0.09, 0.3, 0.07, 0.02, 0, 0, Math.PI / 2 + 0.3); part(cyl, K.metal, 0.07, 0.02, 0.07, -0.3, 0.01, 0); }
    else if (kind === 'paint') { for (let i = 0; i < 3; i++) { part(cyl, K.can, 0.05, 0.08, 0.05, (i - 1) * 0.11, 0.04, (i % 2) * 0.05); part(cyl, i ? K.drip : K.drip2, 0.051, 0.02, 0.051, (i - 1) * 0.11, 0.07, (i % 2) * 0.05); } }
    else if (kind === 'mattress') { part(box, K.matt, 0.5, 0.08, 0.34, 0, 0.05, 0, 0, 0, 0.05); part(box, K.stain, 0.12, 0.005, 0.1, 0.08, 0.093, 0.04, 0, 0.4, 0.05); }
    else if (kind === 'tv') { part(box, K.dark, 0.3, 0.22, 0.2, 0, 0.11, 0); part(box, K.screen, 0.26, 0.17, 0.005, 0, 0.12, 0.101); }
    else part(box, K.card, 0.2, 0.15, 0.2, 0, 0.075, 0);
    return root;
  }
  function makeKit() {
    geos.box = new THREE.BoxGeometry(1, 1, 1); geos.cyl = new THREE.CylinderGeometry(1, 1, 1, 12); geos.sph = new THREE.SphereGeometry(1, 12, 9); geos.plane = new THREE.PlaneGeometry(1, 1);
    geos.mat = { card: M(0xb8905a), card2: M(0xa47d4c), bag: M(0x1d2024, { roughness: 0.35 }), wood: M(0x8a6240), rug: M(0x7d2f35), rug2: M(0xc9a35b), metal: M(0x9aa3a8, { metalness: 0.5, roughness: 0.4 }),
      shade: M(0xe8dcc0), can: M(0xa9b0b5, { metalness: 0.4, roughness: 0.5 }), drip: M(0x3f78b5), drip2: M(0xc0473a), matt: M(0xc9d1d6), stain: M(0x9c8a5e), dark: M(0x24272b), screen: M(0x101418, { roughness: 0.2 }),
      green: M(0x2f6b3f, { roughness: 0.6 }), lid: M(0x24533a, { roughness: 0.6 }), handle: M(0xa57b4f), bristle: M(0x5c4630), mop: M(0xd9dcd2), patch: new THREE.MeshBasicMaterial({ color: 0xece6d8, transparent: true }) };
    mats.push(geos.mat.patch);
  }
  const scuffTex = () => { const c = document.createElement('canvas'); c.width = 64; c.height = 40; const x = c.getContext('2d'); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(40,36,34,${0.18 + Math.random() * 0.3})`; const w = 6 + Math.random() * 22; x.fillRect(4 + Math.random() * (56 - w), 6 + Math.random() * 26, w, 2 + Math.random() * 4); } const t = new THREE.CanvasTexture(c); texs.push(t); return t; };
  const puffTex = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); texs.push(t); return t; };

  function build() {
    THREE = ctx.THREE; makeKit(); grp = new THREE.Group(); ctx.G.add(grp);
    const y0 = f * ctx.FLOOR_H + 0.1;
    for (const d of plan.debris) {
      const m = buildItem(d.kind), p = local(d.a, d.d); m.position.set(p.x, y0, p.z); m.rotation.y = d.rot; grp.add(m);
      items.push({ d, mesh: m, gone: false });
    }
    // scuffs on the inside faces of the three solid walls
    const tx = scuffN ? scuffTex() : null, T = 0.075 + 0.006;
    for (const sc of plan.scuffs) {
      const mat = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }); mats.push(mat);
      const m = new THREE.Mesh(geos.plane, mat); m.scale.set(0.2, 0.12, 1);
      let p, n;
      if (sc.wall === 'back') { p = local(sc.at, 1); p.x -= inward.x * T; p.z -= inward.z * T; n = { x: -inward.x, z: -inward.z }; }
      else { const a = sc.wall === 'left' ? 0 : 1, sgn = sc.wall === 'left' ? 1 : -1; p = local(a, sc.at); p.x += side.x * T * sgn; p.z += side.z * T * sgn; n = { x: side.x * sgn, z: side.z * sgn }; }
      m.position.set(p.x, y0 + sc.y * (WALL_H - 0.1), p.z); m.lookAt(p.x + n.x, m.position.y, p.z + n.z); m.renderOrder = 6; grp.add(m);
      scuffs.push({ sc, mesh: m, patched: false, fade: -1 });
    }
    // the floor's dirt, as a texture over the real unit floor (uv = door-relative a, d)
    canvas = document.createElement('canvas'); canvas.width = NX * 2; canvas.height = ND * 2; c2 = canvas.getContext('2d');
    // VA-01R1: the cell-level dirt state is drawn small, then softened and broken up by a fixed grain mask on a
    // larger canvas, so dust and grime read as organic film and specks rather than squares (state is unchanged).
    big = document.createElement('canvas'); big.width = NX * 8; big.height = ND * 8; cb = big.getContext('2d');
    grain = document.createElement('canvas'); grain.width = big.width; grain.height = big.height; { const g = grain.getContext('2d'), im = g.createImageData(grain.width, grain.height);
      for (let i = 0; i < grain.width * grain.height; i++) { const x = i % grain.width, y = (i / grain.width) | 0, n = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1, m = 0.5 + 0.5 * Math.sin(x * 0.21 + Math.sin(y * 0.17) * 2.3) * Math.cos(y * 0.13 + Math.sin(x * 0.11) * 1.7);
        im.data[i * 4 + 3] = Math.max(0, Math.min(255, (0.55 + 0.35 * m + 0.25 * (Math.abs(n) - 0.5)) * 255)); }
      g.putImageData(im, 0, 0); }
    tex = new THREE.CanvasTexture(big); tex.flipY = false; tex.magFilter = THREE.LinearFilter; tex.colorSpace = THREE.SRGBColorSpace; texs.push(tex);
    const fg = new THREE.BufferGeometry(), c00 = local(0, 0), c10 = local(1, 0), c01 = local(0, 1), c11 = local(1, 1), yy = y0 + 0.004;
    fg.setAttribute('position', new THREE.Float32BufferAttribute([c00.x, yy, c00.z, c10.x, yy, c10.z, c01.x, yy, c01.z, c11.x, yy, c11.z], 3));
    fg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); fg.setIndex([0, 2, 1, 1, 2, 3]); fg.computeVertexNormals(); geos.floor = fg;
    const fm = new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 }); mats.push(fm);
    const floor = new THREE.Mesh(fg, fm); floor.renderOrder = 5; grp.add(floor);
    // broom / mop
    tool = new THREE.Group(); const K = geos.mat;
    const handle = new THREE.Mesh(geos.cyl, K.handle); handle.scale.set(0.012, 0.62, 0.012); handle.position.set(0, 0.31, 0); tool.add(handle);
    // VA-01R2: a real push broom: lacquered hardwood block, steel brace and a dense fan of dark fibers.
    const broom = new THREE.Group();
    if (!K.block) { K.block = M(0x2b2f2c, { roughness: 0.45 }); K.brace = M(0x9aa1a6, { roughness: 0.3, metalness: 0.8 });
      const fc = document.createElement('canvas'); fc.width = 128; fc.height = 32; const fx = fc.getContext('2d'); fx.fillStyle = '#1d1a17'; fx.fillRect(0, 0, 128, 32);
      for (let i = 0; i < 160; i++) { const x = (i * 37) % 128 + ((i * 13) % 7) / 7; fx.strokeStyle = `rgba(${90 + (i * 29) % 60},${70 + (i * 17) % 40},${50 + (i * 11) % 30},0.85)`; fx.lineWidth = 0.8; fx.beginPath(); fx.moveTo(x, 0); fx.lineTo(x + ((i % 5) - 2) * 0.6, 32); fx.stroke(); }
      const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; texs.push(ft); K.fiber = M(0xffffff, { map: ft, roughness: 0.95 }); }
    const head = new THREE.Mesh(geos.box, K.block); head.scale.set(0.24, 0.026, 0.052); head.position.y = 0.05; broom.add(head);
    const brace = new THREE.Mesh(geos.box, K.brace); brace.scale.set(0.05, 0.03, 0.02); brace.position.set(0, 0.07, 0); broom.add(brace);
    const br = new THREE.Mesh(geos.box, K.fiber); br.scale.set(0.235, 0.04, 0.044); br.position.y = 0.018; broom.add(br); tool.add(broom);
    const mop = new THREE.Group(); for (let i = 0; i < 9; i++) { const st = new THREE.Mesh(geos.cyl, K.mop); st.scale.set(0.012, 0.06, 0.012); st.position.set((i - 4) * 0.02, 0.025, (i % 3 - 1) * 0.015); st.rotation.z = (i - 4) * 0.08; mop.add(st); } tool.add(mop);
    tool.userData = { broom, mop, handle }; tool.visible = false; grp.add(tool);
    // dust puffs and droplets
    const pt = puffTex();
    for (let i = 0; i < 18; i++) { const sm = new THREE.SpriteMaterial({ map: pt, transparent: true, depthWrite: false, color: 0xb9a888, opacity: 0 }); mats.push(sm); const sp = new THREE.Sprite(sm); sp.scale.set(0.12, 0.12, 1); sp.visible = false; grp.add(sp); puffs.push({ sp, life: 0 }); }
    if (debrisN) placeHaul();
    drawFloor();
  }

  // ---------------------------------------------------------------- haul: the cart by the door and the dumpster
  function placeHaul() {
    const cart = ctx.cart, nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let cell = null;
    for (const [ox, oy] of [[side.x, side.z], [-side.x, -side.z], ...nb]) { const x = front.x + Math.round(ox), y = front.y + Math.round(oy); if (walkable(x, y) && !(x === front.x && y === front.y)) { cell = { x, y }; break; } }
    if (!cell) cell = { x: front.x, y: front.y };
    cart.id = 'haul'; cart.phantom = true; cart.held = false; cart.f = f; cart.x = cell.x + 0.5; cart.z = cell.y + 0.5; cart.yaw = yawOf(side); cart.home = null;
    // a dumpster against a wall or fence some way off, preferring the office side of the lot (cart-walkable route)
    const start = sim.node(f, front.x, front.y), dist = sim.distField([start], (n) => ctx.nbr(n, true, false));
    const office = sim.objs('office').find((x) => x.cstate === 'operating') || sim.objs('office')[0];
    const ox = office ? office.x + (office.w || 1) / 2 : s.W / 2, oz = office ? office.y + (office.h || 1) / 2 : s.H / 2;
    const unitDoor = new Set(); for (const w of sim.objs('unit')) for (const c of sim.unitFront(w)) unitDoor.add(c.x + ',' + c.y);
    let best = null;
    for (const [n, k] of dist) {
      const c = sim.unnode(n); if (c.f !== f || k < 5 || k > 16 || unitDoor.has(c.x + ',' + c.y)) continue;
      const wall = nb.find(([ax, ay]) => { const x = c.x + ax, y = c.y + ay; return x >= 0 && y >= 0 && x < s.W && y < s.H && !walkable(x, y); });
      if (!wall) continue;
      const appr = nb.map(([ax, ay]) => ({ x: c.x + ax, y: c.y + ay })).find((q) => walkable(q.x, q.y) && dist.get(sim.node(f, q.x, q.y)) === k - 1);
      if (!appr) continue;
      const score = Math.hypot(c.x + 0.5 - ox, c.y + 0.5 - oz) + Math.abs(k - 9) * 0.3;
      if (!best || score < best.score) best = { score, c, wall, appr };
    }
    if (!best) { let far = null; for (const [n, k] of dist) { const c = sim.unnode(n); if (c.f === f && (!far || k > far.k)) far = { k, c }; } if (far) best = { c: far.c, wall: [0, 0], appr: far.c }; }
    if (!best) return;
    dump = { f, x: best.c.x + 0.5 + best.wall[0] * 0.28, z: best.c.y + 0.5 + best.wall[1] * 0.28, cell: { f, x: best.appr.x, y: best.appr.y } };
    const K = geos.mat; dumpMesh = new THREE.Group();
    const body = new THREE.Mesh(geos.box, K.green); body.scale.set(0.7, 0.42, 0.44); body.position.y = 0.21; body.castShadow = true; dumpMesh.add(body);
    const lid = new THREE.Mesh(geos.box, K.lid); lid.scale.set(0.72, 0.03, 0.24); lid.position.set(0, 0.45, -0.12); lid.rotation.x = -0.5; dumpMesh.add(lid);
    for (const sx of [-0.3, 0.3]) for (const sz of [-0.18, 0.18]) { const w = new THREE.Mesh(geos.cyl, K.dark); w.scale.set(0.035, 0.03, 0.035); w.position.set(sx, 0.02, sz); w.rotation.x = Math.PI / 2; dumpMesh.add(w); }
    dumpMesh.position.set(dump.x, f * ctx.FLOOR_H, dump.z); dumpMesh.rotation.y = best.wall[0] ? Math.PI / 2 : 0; grp.add(dumpMesh);
  }

  // ---------------------------------------------------------------- floor texture
  const stainAt = (x, y) => { const cx = x / 9, cy = y / 9, ix = Math.floor(cx), iy = Math.floor(cy), fx = cx - ix, fy = cy - iy, n = (a, b) => cellNoise(a, b, 7 + plan.unit);
    const v = n(ix, iy) * (1 - fx) * (1 - fy) + n(ix + 1, iy) * fx * (1 - fy) + n(ix, iy + 1) * (1 - fx) * fy + n(ix + 1, iy + 1) * fx * fy; return v * v; };
  const stain = new Float32Array(N), speck = new Float32Array(N);
  for (let y = 0; y < ND; y++) for (let x = 0; x < NX; x++) { stain[y * NX + x] = stainAt(x, y); speck[y * NX + x] = cellNoise(x, y, plan.unit); }
  function drawFloor() {
    if (!c2) return; dirty = false;
    c2.clearRect(0, 0, canvas.width, canvas.height);
    const gr = plan.grime, du = plan.dust, outdoor = plan.access === 'drive';
    for (let y = 0; y < ND; y++) for (let x = 0; x < NX; x++) {
      const i = y * NX + x, px = x * 2, py = y * 2;
      if (!mopped[i]) { const a = (0.14 + 0.62 * stain[i]) * gr * (swept[i] ? 0.9 : 1); c2.fillStyle = `rgba(70,56,40,${a.toFixed(3)})`; c2.fillRect(px, py, 2, 2); }
      if (!swept[i]) { const a = (0.22 + 0.36 * speck[i]) * du; c2.fillStyle = `rgba(124,108,82,${a.toFixed(3)})`; c2.fillRect(px, py, 2, 2);
        if (speck[i] > 0.93) { c2.fillStyle = outdoor ? 'rgba(92,74,40,0.85)' : 'rgba(60,56,52,0.8)'; c2.fillRect(px, py, 2, 2); } }
      const w = clock - wetAt[i]; if (mopped[i] && w < 1.2) { c2.fillStyle = `rgba(200,232,242,${(0.42 * (1 - w / 1.2)).toFixed(3)})`; c2.fillRect(px, py, 2, 2); dirty = true; }
    }
    cb.globalCompositeOperation = 'copy'; cb.imageSmoothingEnabled = true; cb.drawImage(canvas, 0, 0, big.width, big.height);
    cb.globalCompositeOperation = 'destination-in'; cb.drawImage(grain, 0, 0); cb.globalCompositeOperation = 'source-over';
    if(starterBay) {
      // Broken wheel tracks and perimeter dust only over genuinely dirty cells.
      cb.globalCompositeOperation='source-atop';
      for(let y=0;y<ND;y++) for(let x=0;x<NX;x++){
        const i=y*NX+x;
        if(mopped[i]) continue;
        const edge=Math.min(x,NX-1-x,y,ND-1-y);
        cb.fillStyle=edge<2?'rgba(52,39,29,0.39)':'rgba(97,63,34,0.16)';
        cb.fillRect(x*8,y*8,8,8);
        if(!swept[i]){
          cb.fillStyle='rgba(236,210,163,0.54)';
          for(let j=0;j<4;j++) cb.fillRect(x*8+cellNoise(x,y,j)*7,y*8+cellNoise(y,x,j)*7,1.3,1);
        }
      }
      cb.globalCompositeOperation='source-over';
    }
    tex.needsUpdate = true;
  }
  // brush in door-relative world units, clamped to the floor (so the walls and doorway edge are reachable, as MG-01)
  function brush(a, d) {
    const mop = phase === 'mop', arr = mop ? mopped : swept, r = mop ? 0.24 : 0.2, ax = clamp(a, 0, 1) * L, ad = clamp(d, 0, 1) * D;
    let fresh = 0;
    const x0 = Math.max(0, Math.floor((ax - r) / L * NX)), x1 = Math.min(NX - 1, Math.ceil((ax + r) / L * NX)), y0 = Math.max(0, Math.floor((ad - r) / D * ND)), y1 = Math.min(ND - 1, Math.ceil((ad + r) / D * ND));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const cx = (x + 0.5) / NX * L, cy = (y + 0.5) / ND * D; if ((cx - ax) ** 2 + (cy - ad) ** 2 > r * r) continue;
      const i = y * NX + x; if (arr[i] || (mop && !swept[i])) continue; arr[i] = 1; fresh++; if (mop) wetAt[i] = clock;
    }
    if (mop) moppedN += fresh; else sweptN += fresh;
    if (fresh) dirty = true; return fresh;
  }
  const floorHit = (cx, cy) => { const rc = ctx.ray(cx, cy), pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(f * ctx.FLOOR_H + 0.1)), p = new THREE.Vector3(); return rc.ray.intersectPlane(pl, p) ? p : null; };
  function paintTo(p) {
    const q = toLocal(p.x, p.z); if (q.a < -0.15 || q.a > 1.15 || q.d < -0.12 || q.d > 1.12) return; // only on (or right at the edge of) this floor
    const pts = stroke && stroke.last ? Math.max(1, Math.ceil(Math.hypot((q.a - stroke.last.a) * L, (q.d - stroke.last.d) * D) / 0.05)) : 1;
    let fresh = 0;
    for (let k = 1; k <= pts; k++) { const t = k / pts, a = stroke && stroke.last ? stroke.last.a + (q.a - stroke.last.a) * t : q.a, d = stroke && stroke.last ? stroke.last.d + (q.d - stroke.last.d) * t : q.d; fresh += brush(a, d); }
    if (stroke) stroke.last = q;
    toolAt = local(clamp(q.a, 0.02, 0.98), clamp(q.d, 0.02, 0.98));
    if (fresh && clock - lastSound > 0.085) { lastSound = clock;
      if (starterBay) {
        // Broadband bristles give way to a short, low rubber squeak on wet concrete.
        const mop=phase==='mop', variance=cellNoise(fresh, sweptN, moppedN);
        noise(mop?0.16:0.13,{gain:0.024,freq:(mop?370:1680)+variance*310,q:mop?1.1:0.55,sweep:mop?180:-640});
        noise(0.065,{gain:0.008,freq:mop?810:3150,q:0.68,delay:0.047});
      } else noise(0.1, phase === 'mop' ? { gain: 0.03, freq: 420, q: 0.9 } : { gain: 0.03, freq: 1900, q: 0.5 }); }
    if (fresh && Math.random() < 0.45) puff(toolAt, phase === 'mop');
    progress();
    if(stroke && panel)drawPlan();else toolOn=false;
  }
  let toolAt = null, lastP = null;
  // People standing in this unit (or right where you stand) are not drawn while you work in it: presentation only.
  const hid = new Set();
  function hideCrowd() {
    const H = ctx.rend.fpHide; if (!H) return;
    for (const a of s.agents) {
      if ((a.f || 0) !== f || !Number.isFinite(a.x)) continue;
      const inUnit = a.x >= u.x && a.x <= u.x + u.w && a.y >= u.y && a.y <= u.y + u.h, near = Math.hypot(a.x - ctx.P.x, a.y - ctx.P.z) < 0.55;
      if ((insideFlag && inUnit) || near) { if (!H.has(a.id)) { H.add(a.id); hid.add(a.id); } }
      else if (hid.has(a.id)) { H.delete(a.id); hid.delete(a.id); }
    }
  }
  function puff(p, wet) { const q = puffs.find((x) => x.life <= 0); if (!q) return; q.life = 0.6; q.wet = wet; q.sp.material.color.setHex(wet ? 0xd6eef5 : 0xb9a888); q.sp.position.set(p.x + (Math.random() - 0.5) * 0.12, f * ctx.FLOOR_H + 0.14, p.z + (Math.random() - 0.5) * 0.12); q.sp.visible = true; }
  // First person cannot see straight down (the strip under and behind you, often at the doorway), so the last tenth is
  // finished with the final pass instead of hunting for specks: rendered 375x667 runs stalled at 91-95% with 0.97.
  // MG-01 Classic keeps 100%.
  const DONE = Math.ceil(N * 0.9);
  function finishPass(arr) { let k = 0; for (let i = 0; i < N; i++) if (!arr[i]) { arr[i] = 1; k++; if (arr === mopped) wetAt[i] = clock; } dirty = true; return k; }
  function progress() {
    if (phase === 'sweep' && sweptN >= DONE && sweptN < N) sweptN += finishPass(swept);
    if (phase === 'mop' && moppedN >= DONE && moppedN < N) moppedN += finishPass(mopped);
    if (phase === 'sweep' && sweptN >= N) { stroke = null; showCue('SWEPT · 100%'); ctx.sfx('confirm'); setPhase('mop'); ctx.hint('Now mop: drag to wash the grime away.', 3); }
    else if (phase === 'mop' && moppedN >= N) { stroke = null; showCue('MOPPED · 100%'); ctx.sfx('confirm'); ctx.ui.hint.classList.remove('show'); setPhase(scuffN ? 'restore' : 'final'); if (scuffN) ctx.hint('Tap each scuff on the walls to patch and paint it.', 3.4); }
  }

  // ---------------------------------------------------------------- phases
  const remaining = () => items.filter((x) => !x.gone);
  const live = () => scuffs.filter((x) => !x.patched);
  function setPhase(p) { phase = p; panelKey = ''; renderPanel(); }
  function showCue(t) { if (!cue) return; cue.textContent = t; cue.classList.add('show'); cueT = 1.3; }
  function stepInside(d = 0.2) { const p = local(0.5, d); const P = ctx.P; P.f = f; P.x = p.x; P.z = p.z; P.yaw = yawOf(inward); P.pitch = phase === 'sweep' || phase === 'mop' ? -0.62 : starterBay ? 0.015 : -0.22; insideFlag = true; ctx.stopPath(); target = null; }
  function stepOut(faceDoor) { const P = ctx.P; P.f = f; P.x = front.x + 0.5; P.z = front.y + 0.5; P.yaw = faceDoor ? yawOf(inward) : yawOf({ x: -inward.x, z: -inward.z }); P.pitch = -0.1; insideFlag = false; target = null; }
  // VA-01 arrival viewpoint: the first standable spot a few steps along the row (either side), with clear cells between.
  let viewPt;
  const view = () => {
    if (viewPt !== undefined) return viewPt;
    viewPt = null; const c0 = { x: front.x + 0.5, z: front.y + 0.5 };
    const clear = (x, z) => { for (let t = 0.25; t <= 1.001; t += 0.25) { const px = c0.x + (x - c0.x) * t, pz = c0.z + (z - c0.z) * t; if (!walkable(Math.floor(px), Math.floor(pz))) return false; } return true; };
    for (const along of (starterBay ? [1.05,1.35,1.7] : [1.7, 1.35, 1.0])) for (const sgn of [1, -1]) for (const back of (starterBay ? [1.14,0.78,0.45,0.2] : [0.45, 0.2])) {
      const x = c0.x + side.x * along * sgn - inward.x * back, z = c0.z + side.z * along * sgn - inward.z * back;
      if (!clear(x, z)) continue;
      const tx = face.x + inward.x * 0.05 - x, tz = face.z + inward.z * 0.05 - z; // look at the middle of the doorway
      viewPt = { f, x, z, yaw: Math.atan2(-tx, -tz), pitch: -0.04 }; return viewPt;
    }
    return viewPt;
  };
  const nearDoor = () => ctx.P.f === f && (Math.hypot(ctx.P.x - (front.x + 0.5), ctx.P.z - (front.y + 0.5)) < 0.85 || (!!viewPt && Math.hypot(ctx.P.x - viewPt.x, ctx.P.z - viewPt.z) < 0.4));
  function open() { if (!ctx.rend.fpOpen) ctx.rend.fpOpen = new Set(); ctx.rend.fpOpen.add(u.id); const at = (k) => ctx.sfxAt ? ctx.sfxAt(k, face.x, face.z) : ctx.sfx(k); at('latch');
    if(starterBay && !ctx.set.reduce && !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) reveal=0.9;
    rollTimer=setTimeout(() => { if (!settled) at('rollup'); }, starterBay ? 55 : 120); } // VA-01: latch, then the door coils up, heard from the doorway
  function shut() { if (ctx && ctx.rend.fpOpen) ctx.rend.fpOpen.delete(u.id); }
  function toss(it) {
    if (!it || it.gone) return; it.gone = true; hauled++;
    const body = ctx.cartMesh.userData.body, k = onCart.length, slot = new THREE.Vector3(((k % 3) - 1) * 0.13, 0.15 + Math.floor(k / 3) * 0.07, ((k % 2) ? 0.04 : -0.04));
    const bb = new THREE.Box3().setFromObject(it.mesh), sz = bb.getSize(new THREE.Vector3()), fit = Math.min(1, 0.22 / Math.max(sz.x, sz.z, 0.01));
    tosses.push({ mesh: it.mesh, from: it.mesh.position.clone(), slot, body, fit, t: 0, kind: 'cart' }); onCart.push(it.mesh);
    noise(0.12, { gain: 0.05, freq: 260, q: 0.7 });
    if (!remaining().length) { showCue('ALL CLEAR'); ctx.hint('Everything left behind is on the cart. Haul it to the dumpster.', 3.4); }
    panelKey = ''; renderPanel();
  }
  function patch(sc) { if (!sc || sc.patched) return; sc.patched = true; sc.fade = 0; sc.mesh.material = geos.mat.patch.clone(); mats.push(sc.mesh.material); noise(0.18, { gain: 0.035, freq: 900, q: 1.2 }); if (!live().length) { showCue('WALLS PATCHED'); setPhase('final'); } else { panelKey = ''; renderPanel(); } }
  function settle() {
    if (settled || ctx.isBusy()) return;
    const res = o.onFinish(); settled = true;
    if (res && res.ok) {
      const secs = Math.round((performance.now() - t0) / 100) / 10;
      try { noteRecord('moveout', secs, 0); } catch {}
      shut(); stepOut(true); ctx.sfx('complete'); showCue('RENT-READY');
      ctx.finish({ ok: true, title: 'Rent-ready', msg: `${res.msg} ${hauled ? `${hauled} item${hauled === 1 ? '' : 's'} hauled away · ` : ''}${fmt(secs)}.` });
    } else ctx.end(res || { ok: false, msg: 'The job could not be completed.' });
  }
  const fmt = (x) => x >= 60 ? `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, '0')}` : `${x.toFixed(1)} s`;
  function handoff() {
    if (settled || ctx.isBusy()) return;
    const res = o.onHandoff ? o.onHandoff() : null; settled = true;
    ctx.end({ handoff: true, ok: false, ...(res || { msg: 'Unit preparation returned to the work queue.' }) });
  }
  function begin() { if (debrisN) { setPhase('clear'); ctx.hint('Tap an item to toss it onto the cart outside.', 3); } else { setPhase('sweep'); ctx.P.pitch = -0.62; ctx.hint('Nothing was left behind. Drag across the floor to sweep. The stick moves you.', 3.6); } }

  // ---------------------------------------------------------------- panel (inspection, progress, final check)
  function hoInfo() { const st = o.handoffStatus ? o.handoffStatus() : null; return st && st.status === 'available' ? { ok: true, label: `Hand to ${st.role === 'porter' ? 'Porter' : 'staff'}` } : { ok: false, msg: st ? st.message : '' }; }
  // This is a second input surface for the same brush, not a second
  // progress meter. Door edge at the bottom, back wall at the top.
  function drawPlan(){
    const map=panel.querySelector('canvas');
    if(!map)return;
    const data=phase==='sweep'?swept:mopped;
    const g=map.getContext('2d');
    g.fillStyle='#14545b';g.fillRect(0,0,NX,ND);
    g.fillStyle='#ffcc62';
    for(let i=0;i<N;i++)if(!data[i])g.fillRect(i%NX,ND-1-Math.floor(i/NX),1,1);
    const count=phase==='sweep'?sweptN:moppedN;
    panel.querySelector('b').textContent=(phase==='sweep'?'Sweep':'Mop')+' · '+pct(count)+'%';
  }
  function installPlan(){
    const map=panel.querySelector('canvas');
    let id=null;
    const pass=e=>{
      if(e.pointerId!==id||!stroke||!map.isConnected||ctx.ui.veil.classList.contains('show'))return;
      const b=map.getBoundingClientRect();
      paintTo(local(clamp((e.clientX-b.left)/b.width,0,1),clamp((b.bottom-e.clientY)/b.height,0,1)));
      if(map.isConnected)drawPlan();
    };
    map.onpointerdown=e=>{
      if(stroke||id!==null||e.isPrimary===false||ctx.ui.veil.classList.contains('show'))return;
      map.setPointerCapture(e.pointerId);id=e.pointerId;
      stroke={last:null};toolOn=true;ctx.stats.inputs++;pass(e);
    };
    map.onpointermove=pass;
    map.onpointerup=map.onpointercancel=map.onlostpointercapture=e=>{
      if(id===e.pointerId){stroke=null;id=null;toolOn=false;}
    };
    panel.querySelector('.hm-patch').onclick=()=>{
      if(stroke||settled||ctx.ui.veil.classList.contains('show'))return;
      const i=(phase==='sweep'?swept:mopped).indexOf(0);
      if(i<0)return;
      ctx.stats.inputs++;
      paintTo(local((i%NX+.5)/NX,(Math.floor(i/NX)+.5)/ND));
      if(map.isConnected)drawPlan();
    };
    drawPlan();
  }
  function renderPanel() {
    if (!panel) return;
    const cleaning=phase==='sweep'||phase==='mop';
    if(cleaning && panel.dataset.pass===phase){if(dirty)drawPlan();return;}
    panel.dataset.pass=phase;
    panel.classList.toggle('hm-map',cleaning);
    const key = [phase, remaining().length, live().length, phase === 'sweep' ? pct(sweptN) : phase === 'mop' ? pct(moppedN) : 0, settled].join('|'); if (key === panelKey) return; panelKey = key;
    let h = '', compact = false;
    if (phase === 'inspect') {
      const ho = hoInfo(), left = plan.debris.map((d) => d.label);
      const condition = `<h4>${esc(plan.name)} · ${esc(sizeLabel)} · ${plan.access === 'drive' ? 'Drive-up' : 'Interior'}${plan.climate ? ' · Climate' : ''}</h4>
        <p>Condition: <b>${plan.condition}</b>${plan.months ? ` · tenant for ${plan.months} month${plan.months === 1 ? '' : 's'}` : ''} · vacant ${plan.days} day${plan.days === 1 ? '' : 's'}</p>
        <ul><li>${left.length ? `Left behind: ${esc(left.join(', '))}` : 'Nothing left behind'}</li><li>Floor: ${plan.dust > 0.6 ? 'very dusty' : 'dusty'}, ${plan.grime > 0.66 ? 'heavy grime' : plan.grime > 0.42 ? 'grimy' : 'light grime'}</li><li>Walls: ${scuffN ? `${scuffN} scuff${scuffN === 1 ? '' : 's'} to patch` : 'clean'}</li></ul>
        <p class="hm-basis">${esc(plan.basis)}</p>
        `;
      const actions = `<div class="hm-row"><button class="pri hm-go">Start the turnaround</button>${ho.ok ? `<button class="hm-ho">${esc(ho.label)}</button>` : ''}</div>
        `;
      const note = `<p class="hm-note">Owner time: ${o.hours}h, booked like Send Owner. ${ho.ok ? 'Handing it off returns those hours.' : esc(ho.msg || '')} No timer: the clock is held.</p>`;
      h = starterBay && !debrisN && !scuffN
        ? `<details><summary>${esc(sizeLabel)} · ${esc(plan.condition)} · Owner time: ${o.hours}h · Details</summary>${condition}${note}</details>${actions}`
        : condition + actions + note;
    } else if (phase === 'sweep' || phase === 'mop') {
      compact = true; const n = phase === 'sweep' ? sweptN : moppedN;
      h = `<b></b><small>Drag over gold · aim for 90%</small>
        <canvas width="${NX}" height="${ND}" aria-label="Remaining floor, door at bottom"></canvas>
        <small>Door edge ↓</small><button class="hm-patch">Clean next patch</button>`;
    } else if (phase === 'final') {
      h = `<h4>Rental-readiness inspection</h4><ul class="hm-check">${debrisN ? `<li>${debrisN} leftover item${debrisN === 1 ? '' : 's'} hauled to the dumpster</li>` : '<li>Nothing left behind</li>'}<li>Floor swept edge to edge</li><li>Floor mopped</li>${scuffN ? `<li>${scuffN} wall scuff${scuffN === 1 ? '' : 's'} patched</li>` : '<li>Walls clean</li>'}<li>Door rolls up and down freely</li></ul><p class="hm-note">Mark it rent-ready to put ${esc(plan.name)} back on the market.</p>`;
    } else h = '';
    panel.innerHTML = h; panel.classList.toggle('hide', !h); panel.classList.toggle('compact', compact);
    if(cleaning)installPlan();
    const go = panel.querySelector('.hm-go'); if (go) go.onclick = () => { ctx.stats.inputs++; begin(); };
    const hb = panel.querySelector('.hm-ho'); if (hb) hb.onclick = () => { ctx.stats.inputs++; handoff(); };
    if (hoBtn) { const ho = hoInfo(); hoBtn.classList.toggle('hide', settled || !ho.ok); if (ho.ok) hoBtn.textContent = ho.label; }
  }

  // ---------------------------------------------------------------- the activity contract (js/hubplay.js)
  const A = {
    task: o.task,
    // VA-01: arrive a few steps along the aisle, looking at the door in three-quarter view, so its frame, number
    // plate, latch and the neighboring doors read as a real doorway rather than a texture filling a portrait screen.
    // The door can be rolled up from that spot (nearDoor), so this adds no walking and no step to the activity.
    spawn: () => {
      const v = view(); if (v) return v;
      return { f, x: front.x + 0.5, z: front.y + 0.5, yaw: yawOf(inward), pitch: -0.08 };
    },
    init(c) {
      ctx = c; t0 = performance.now(); build(); ctx.rend.fpFullWalls = true;
      if (!document.getElementById('hubmo-style')) { const st = document.createElement('style'); st.id = 'hubmo-style'; st.textContent = CSS; document.head.appendChild(st); }
      panel = document.createElement('div'); panel.className = 'hm-panel hide'; if(starterBay) panel.dataset.bay='1007'; panel.setAttribute('aria-live', 'polite'); ctx.host.appendChild(panel);
      panel.addEventListener('pointerdown', (e) => e.stopPropagation());
      cue = document.createElement('div'); cue.className = 'hm-cue'; cue.setAttribute('role', 'status'); ctx.host.appendChild(cue);
      hoBtn = document.createElement('button'); hoBtn.className = 'hm-handoff hide'; ctx.ui.veil.insertBefore(hoBtn, ctx.ui.vleave); hoBtn.onclick = () => handoff();
      if(!starterBay || !nearDoor()) ctx.hint(nearDoor() ? 'Roll up the door to look inside.' : 'Follow the gold to the unit.', 3.4);
      renderPanel();
    },
    objective() {
      if (phase === 'arrive' && nearDoor()) return null; // VA-01: at the door already; no beam or ring over the doorway
      if (phase === 'arrive' || phase === 'return') { const p = local(0.5, 0); return { kind: 'unit', f, x: p.x, z: p.z, cell: frontC }; }
      if (phase === 'haul') { const c = ctx.cart; if (!c.held) return { kind: 'cart', f, x: c.x, z: c.z }; return dump ? { kind: 'dumpster', f: dump.f, x: dump.x, z: dump.z, cell: dump.cell } : null; }
      return null;
    },
    action() {
      if (settled) return null;
      if (phase === 'arrive') return nearDoor() ? { kind: 'open', label: 'Roll up the door' } : null;
      if (phase === 'return') return nearDoor() && !ctx.cart.held ? { kind: 'enter', label: 'Back inside: sweep' } : null;
      if (phase === 'clear') { const r = remaining(); if (!r.length) return { kind: 'out', label: 'Haul it to the dumpster' }; const P = ctx.P; const n = r.map((x) => ({ x, d: Math.hypot(x.mesh.position.x - P.x, x.mesh.position.z - P.z) })).sort((a, b) => a.d - b.d)[0].x; return { kind: 'toss', label: `Toss: ${n.d.label}` }; }
      if (phase === 'haul') { const c = ctx.cart; if (!c.held && ctx.nearCart()) return { kind: 'take', label: 'Take the cart' }; if (c.held && dump && ctx.P.f === dump.f && Math.hypot(ctx.P.x - dump.x, ctx.P.z - dump.z) < 1.45) return { kind: 'dump', label: 'Empty into the dumpster' }; return null; }
      if (phase === 'restore') { const l = live(); return l.length ? { kind: 'patch', label: `Patch a scuff (${l.length} left)` } : null; }
      if (phase === 'final') return { kind: 'ready', label: 'Mark rent-ready' };
      return null;
    },
    act(kind) {
      if (settled) return;
      if (kind === 'open' && phase === 'arrive') { open(); phase = 'inspect'; stepInside(starterBay ? 0.09 : 0.22); panelKey = ''; renderPanel(); if(starterBay) ctx.hint('Drag to look · Stick to walk',1.8); else ctx.hint('Look around: drag to look, the stick walks you around the unit.', 3.6); }
      else if (kind === 'toss') { const P = ctx.P, r = remaining().sort((a, b) => Math.hypot(a.mesh.position.x - P.x, a.mesh.position.z - P.z) - Math.hypot(b.mesh.position.x - P.x, b.mesh.position.z - P.z)); toss(r[0]); }
      else if (kind === 'out') { stepOut(false); setPhase('haul'); ctx.cartFace(); ctx.hint('Take the cart and push it to the dumpster. Gold shows the way.', 3.6); }
      else if (kind === 'dump') dumpAll();
      else if (kind === 'enter') { setPhase('sweep'); stepInside(0.2); ctx.hint('Drag across the floor to sweep. The stick moves you.', 3.4); }
      else if (kind === 'patch') { const P = ctx.P, l = live().sort((a, b) => Math.hypot(a.mesh.position.x - P.x, a.mesh.position.z - P.z) - Math.hypot(b.mesh.position.x - P.x, b.mesh.position.z - P.z)); ctx.lookAt(l[0].mesh.position.x, l[0].mesh.position.z); patch(l[0]); }
      else if (kind === 'ready') settle();
    },
    took() { ctx.hint('Push it to the dumpster. Gold shows the way.', 3); },
    hud() {
      const nm = plan.name;
      switch (phase) {
        case 'arrive': return { title: `Move-Out: ${nm}`, detail: `${sizeLabel} · ${plan.condition.toLowerCase()} turnover. Roll up the door to inspect.` };
        case 'inspect': if(starterBay && !debrisN && !scuffN) return { title:'Inspect '+nm, detail:'Empty · Sweep and mop · Clock held' }; return { title: `Inspect ${nm}`, detail: 'Look around, then start when ready.' };
        case 'clear': return { title: `Clear the leftovers ${debrisN - remaining().length}/${debrisN}`, detail: 'Tap an item to toss it onto the cart outside.' };
        case 'haul': return ctx.cart.held ? { title: 'Haul to the dumpster', detail: `${onCart.length} item${onCart.length === 1 ? '' : 's'} aboard. Gold shows the way.` } : { title: 'Haul: take the cart', detail: 'The loaded cart is by the door.' };
        case 'return': return { title: `Back to ${nm}`, detail: 'Walk back to the door to clean the floor.' };
        case 'sweep': return { title: `Sweep ${nm}`, detail: 'Sweep the floor or drag over gold on the map.' };
        case 'mop': return { title: `Mop ${nm}`, detail: 'Wash the floor. Gold marks what’s left.' };
        case 'restore': return { title: `Patch the walls ${scuffN - live().length}/${scuffN}`, detail: 'Tap a scuff to patch and paint it.' };
        case 'final': return { title: 'Final inspection', detail: `${nm} is ready to rent.` };
        default: return { title: nm, detail: '' };
      }
    },
    inside: () => insideFlag,
    drive(dt, stick, keys) {
      const P = ctx.P, set = ctx.set, painting = phase === 'sweep' || phase === 'mop';
      let fw = -stick.y, tn = -stick.x;
      if (keys.has('w') || keys.has('arrowup')) fw = 1; if (keys.has('s') || keys.has('arrowdown')) fw = -1;
      if (keys.has('a') || keys.has('arrowleft')) tn = 1; if (keys.has('d') || keys.has('arrowright')) tn = -1;
      if (tn) P.yaw += tn * 2.0 * dt * set.sens;
      let mx = 0, mz = 0;
      if (fw) { mx = -Math.sin(P.yaw) * fw; mz = -Math.cos(P.yaw) * fw; target = null; }
      else if (target) { const ddx = target.x - P.x, ddz = target.z - P.z, d = Math.hypot(ddx, ddz); if (d < 0.05) target = null; else { mx = ddx / d; mz = ddz / d; const ang = Math.atan2(-ddx, -ddz); let da = ((ang - P.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; P.yaw += da * Math.min(1, dt * 6); } }
      if (mx || mz) { const sp = 1.05 * dt; const q = toLocal(P.x + mx * sp, P.z + mz * sp), r = 0.14; const a = clamp(q.a, r / L, 1 - r / L), d = clamp(q.d, (painting ? -0.32 : 0.08) / D, 1 - r / D); /* while cleaning you may step back onto the apron to reach the doorway lip */ const p = local(a, d); P.x = p.x; P.z = p.z; }
      if (painting) P.pitch += (-0.62 - P.pitch) * Math.min(1, dt * 3);
    },
    tap(cx, cy) {
      if (!insideFlag) return false;
      const rc = ctx.ray(cx, cy);
      if (phase === 'clear') { const hit = rc.intersectObjects(remaining().map((x) => x.mesh), true)[0]; if (hit) { const it = remaining().find((x) => { let m = hit.object; while (m) { if (m === x.mesh) return true; m = m.parent; } return false; }); if (it) { ctx.stats.inputs++; toss(it); return true; } } }
      if (phase === 'restore') { const hit = rc.intersectObjects(live().map((x) => x.mesh), false)[0]; if (hit) { ctx.stats.inputs++; patch(live().find((x) => x.mesh === hit.object)); return true; } }
      if (phase === 'sweep' || phase === 'mop') return true; // a drag (down/move/up) does the cleaning
      const p = floorHit(cx, cy); if (p) { const q = toLocal(p.x, p.z); if (q.a > -0.2 && q.a < 1.2 && q.d > -0.2 && q.d < 1.2) target = local(clamp(q.a, 0.14 / L, 1 - 0.14 / L), clamp(q.d, 0.08 / D, 1 - 0.14 / D)); }
      return true;
    },
    painting:()=>phase==='sweep'||phase==='mop',
    unsaved:()=>!settled&&(sweptN>0||moppedN>0||hauled>0||items.some(x=>x.gone)||tosses.length>0),
    down(e) {
      if(stroke||e.isPrimary===false)return false;
      if (!insideFlag || (phase !== 'sweep' && phase !== 'mop') || settled) return false;
      const p = floorHit(e.clientX, e.clientY); if (!p) return false;
      const q = toLocal(p.x, p.z); if (q.a < -0.15 || q.a > 1.15 || q.d < -0.12 || q.d > 1.12) return false;
      stroke = { last: null }; toolOn = true; paintTo(p); return true;
    },
    move(e) { if (!stroke) return; const p = floorHit(e.clientX, e.clientY); if (p) paintTo(p); },
    up() { stroke = null; toolOn = false; },
    frame(dt, paused) {
      if(paused){stroke=null;toolOn=false;return;}
      clock += dt; hideCrowd();
      if(reveal && !paused) reveal=phase==='inspect' ? Math.max(0,reveal-dt) : 0;
      if (cueT > 0 && (cueT -= dt) <= 0 && cue) cue.classList.remove('show');
      // tosses: an arc out of the doorway onto the cart (or from the cart into the dumpster)
      for (let i = tosses.length - 1; i >= 0; i--) {
        const q = tosses[i]; q.t += dt / (q.kind === 'cart' ? 0.5 : 0.55); const k = Math.min(1, q.t);
        const to = q.kind === 'cart' ? q.body.localToWorld(q.slot.clone()) : q.to;
        q.mesh.position.lerpVectors(q.from, to, k); q.mesh.position.y += Math.sin(k * Math.PI) * 0.35; q.mesh.rotation.x += dt * 4;
        if (q.kind === 'dump') q.mesh.scale.setScalar(q.s0 * (1 - k * 0.6));
        if (k >= 1) {
          tosses.splice(i, 1);
          if (q.kind === 'cart') { q.body.attach(q.mesh); q.mesh.position.copy(q.slot); q.mesh.rotation.set(0, Math.random() * 3, 0); q.mesh.scale.multiplyScalar(q.fit / Math.max(0.001, q.body.getWorldScale(new THREE.Vector3()).x)); try { ctx.thud(false); } catch {} }
          else { q.mesh.parent && q.mesh.parent.remove(q.mesh); noise(0.16, { gain: 0.06, freq: 150, q: 0.7 }); if (ctx.sfxAt && dump) ctx.sfxAt('dumpster', dump.x, dump.z); /* VA-01 steel bin */ if (!tosses.length && phase === 'dumping') { onCart.length = 0; showCue('DUMPED'); setPhase('return'); ctx.hint('Now head back to the unit and clean the floor.', 3.2); } }
        }
      }
      for (const q of puffs) if (q.life > 0) { q.life -= dt; q.sp.position.y += dt * (q.wet ? 0.05 : 0.22); q.sp.material.opacity = Math.max(0, q.life / 0.6) * (q.wet ? 0.5 : 0.55); q.sp.scale.setScalar(0.1 + (0.6 - q.life) * 0.25); if (q.life <= 0) q.sp.visible = false; }
      for (const sc of scuffs) if (sc.fade >= 0 && sc.fade < 1) { sc.fade = Math.min(1, sc.fade + dt / 1.1); sc.mesh.material.opacity = 1 - sc.fade; if (sc.fade >= 1) sc.mesh.visible = false; }
      // the broom or mop in your hands: under your finger while cleaning, otherwise resting just ahead
      const painting = insideFlag && (phase === 'sweep' || phase === 'mop') && !settled;
      tool.visible = painting; tool.userData.broom.visible = phase === 'sweep'; tool.userData.mop.visible = phase === 'mop';
      if (painting) {
        const P = ctx.P; let at = toolOn && toolAt ? toolAt : { x: P.x - Math.sin(P.yaw) * 0.42, z: P.z - Math.cos(P.yaw) * 0.42 };
        // push broom: walking with the stick sweeps (or mops) the strip just ahead of you
        if (!toolOn && lastP && Math.hypot(P.x - lastP.x, P.z - lastP.z) > 0.004) { const q = toLocal(at.x, at.z); if (q.a > -0.1 && q.a < 1.1 && q.d > -0.1 && q.d < 1.1 && brush(q.a, q.d)) progress(); }
        lastP = { x: P.x, z: P.z };
        tool.position.set(at.x, f * ctx.FLOOR_H + (starterBay ? 0.012 : 0.1), at.z);
        tool.rotation.set(0, P.yaw, 0);
        const rake=0.95 + (toolOn ? Math.sin(clock * 18) * 0.06 : 0);
        if(starterBay) {
          // The head stays planted. Only the shaft rocks with the stroke.
          tool.userData.handle.rotation.x=rake;
          tool.userData.handle.position.set(0,0.053+Math.cos(rake)*0.31,Math.sin(rake)*0.31);
        } else tool.rotateX(rake); // VA-01R1: the handle leans back toward your hands and out of frame instead of pointing at the lens
      }
      if (dirty && (!paused || stroke)) drawFloor();
      renderPanel();
    },
    camera(cam) {
      // The existing stepInside still runs immediately. Only the lens watches the
      // last slats retract. A straight line through the doorway stays in the aisle.
      if(!starterBay || !cam) return;
      const fov=phase==='inspect' ? 84 : 70;
      if(cam.fov!==fov) { cam.fov=fov; cam.updateProjectionMatrix(); }
      if(!reveal || phase!=='inspect') return;
      const t=clamp((reveal-0.48)/0.42,0,1), k=t*t*(3-2*t);
      const outside=local(0.5,-0.57);
      cam.position.x+=(outside.x-cam.position.x)*k;
      cam.position.z+=(outside.z-cam.position.z)*k;
      cam.rotation.x-=0.24*k;
    },
    pauseText: () => 'The clock is held while you turn over this unit. Leave returns the job to the work queue unchanged.',
    leave() { if (!settled && o.onLeave) { settled = true; o.onLeave(); } },
    dispose() {
      if(starterBay) clearTimeout(rollTimer);
      shut(); if (ctx) { ctx.rend.fpFullWalls = false; if (ctx.rend.fpHide) for (const id of hid) ctx.rend.fpHide.delete(id); hid.clear(); } if (panel) panel.remove(); if (cue) cue.remove(); if (hoBtn) hoBtn.remove();
      if (ctx && ctx.cart && ctx.cart.id === 'haul') { for (const m of onCart) m.parent && m.parent.remove(m); ctx.cart.id = null; ctx.cart.held = false; ctx.cart.phantom = false; }
      if (grp && grp.parent) grp.parent.remove(grp);
      for (const k of ['box', 'cyl', 'sph', 'plane', 'floor']) if (geos[k]) geos[k].dispose(); for (const m of mats) m.dispose(); for (const t of texs) t.dispose();
      panel = cue = hoBtn = null;
    },
    // read-only test and diagnostics view
    get phase() { return phase; }, get settled() { return settled; },
    spots(k = 30) { const arr = phase === 'mop' ? mopped : swept, out = []; for (let i = 0; i < N && out.length < k * 8; i++) if (!arr[i]) { const x = i % NX, y = (i / NX) | 0; out.push(local((x + 0.5) / NX, (y + 0.5) / ND)); } const P = ctx.P; return out.sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).slice(0, k).map((q) => ({ x: +q.x.toFixed(3), z: +q.z.toFixed(3) })); },
    inspect: () => Object.freeze({ phase, inside: insideFlag, items: debrisN, left: remaining().length, onCart: onCart.length, scuffs: scuffN, patched: scuffN - live().length, N, swept: sweptN, mopped: moppedN, sweptPct: pct(sweptN), moppedPct: pct(moppedN), dump: dump ? { ...dump } : null, front: { ...frontC }, unit: plan.unit, settled }),
  };
  function dumpAll() {
    if (phase !== 'haul') return;
    const cart = ctx.cart; cart.held = false; phase = 'dumping'; panelKey = '';
    const top = new THREE.Vector3(dump.x, f * ctx.FLOOR_H + 0.5, dump.z);
    onCart.forEach((m, i) => { const w = m.getWorldPosition(new THREE.Vector3()), s0 = m.getWorldScale(new THREE.Vector3()).x; grp.attach(m); tosses.push({ mesh: m, from: w, to: top.clone(), kind: 'dump', t: -i * 0.18, s0 }); });
    if (!onCart.length) { setPhase('return'); }
    ctx.hint('Into the dumpster it goes.', 2);
  }
  return A;
}
