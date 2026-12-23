// SST Activity Hub (MG-HUB-1): First-Person Facility Layer and MG-10 Cart Roundup, presentation side.
// The player steps down from the tycoon view to eye level inside SST's own scene and renderer: the real built layout,
// floors, halls, doors, elevators, corrals and the property's actual stray carts. Nothing here changes the simulation;
// a hands-on job is claimed, left and settled only through the callbacks (sim.dispatch in ui.js).
// Movement follows SST's own pedestrian graph (sim.pedNbr as a staff member: fences, security lines, shell doors,
// elevators, and stairs for people only, never for a cart), with soft wall sliding.
// Controls, all usable together: drag to look; a virtual stick (steer or strafe); tap the ground to walk there;
// Guide to walk the gold route to the current objective. Keyboard: WASD/arrows, Space/Enter acts, Esc pauses.
// MG-HUB-2: an activity (js/moveoutfp.js, the Immersive Move-Out Turnaround) can ride on this layer through a small set
// of hooks (objective, action, HUD, taps, drags, in-unit movement, camera); with no activity every path is unchanged.
// Mechanics ported as plain JS from the recovered Hub prototype (sst-activity-hub-review-candidate 9d63328:
// radial stick dead zone, slide-along-wall collision and bump cooldown); no framework imported.
import * as THREE from 'three';
import { FLOOR_H } from './data.js';
import { hubSettings, noteRecord } from './hubprefs.js';
export { hubSettings, saveHubSettings, hubRecords } from './hubprefs.js';

// R1: R_VIEW keeps the eye a short step back from walls (the camera never fills the screen with a wall); R_BODY is the
// body used against thin fixtures (lamp and camera poles). The pushed cart is probed at its middle and its front lip.
const EYE = 0.74, R_PLAYER = 0.24, R_BODY = 0.15, R_CART = 0.15, R_LIP = 0.1, CART_AHEAD = 0.5, CART_LIP = 0.7, R_POST = 0.05, WALK = 2.1, PUSH = 1.65, GUIDE = 2.3;
const DEADZONE = 0.16, BUMP_COOLDOWN = 0.55, PUSH_PITCH = -0.3, HOLD_BACK = 0.15, NEAR_CART = 1.25, TAP_REACH = 30;
// Run (Eddie, R1): tap Run again and again; the faster the taps, the faster you run (about 5 taps a second is a sprint).
const RUN_WINDOW = 1200, RUN_FULL = 5, RUN_WALK = 1.4, RUN_PUSH = 0.6, RUN_HOLD = 600;
const ACTOR = Object.freeze({ kind: 'staff' });
const fwd = (yaw) => ({ x: -Math.sin(yaw), z: -Math.cos(yaw) });

const CSS = `body.hubfp-on>:not(#hubfp):not(canvas){visibility:hidden!important}
#hubfp{position:fixed;inset:0;z-index:880;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,Arial,sans-serif;color:#f4f6f3;--ink:#13202a}
#hubfp *{box-sizing:border-box}#hubfp button{font:inherit;min-height:44px;min-width:44px;border-radius:12px;border:1px solid #6f7f88;background:#1c2b36e6;color:#fff;padding:0 12px;touch-action:manipulation}
#hubfp button:focus-visible{outline:3px solid #ffd36b;outline-offset:2px}#hubfp button:disabled{opacity:.45}
#hubfp .hf-top{position:absolute;left:0;right:0;top:0;display:flex;gap:6px;align-items:flex-start;padding:calc(6px + env(safe-area-inset-top)) 8px 0;pointer-events:none}
#hubfp .hf-top>*{pointer-events:auto}#hubfp .hf-card{flex:1;min-width:0;background:#13202ad9;border:1px solid #4e606b;border-radius:12px;padding:6px 10px;pointer-events:none}
#hubfp .hf-card b{display:block;font-size:14px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#hubfp .hf-card span{display:block;font-size:12px;color:#cbd6d8;line-height:1.25}
#hubfp .hf-top button{font-size:13px;padding:0 10px}
#hubfp .hf-compass{position:absolute;top:calc(64px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:6px;background:#13202ac7;border:1px solid #7a6a32;border-radius:20px;padding:3px 10px 3px 6px;font-size:12px;font-weight:700;color:#ffe08a;pointer-events:none}
#hubfp .hf-compass i{display:block;width:22px;height:22px;transition:transform .08s linear}#hubfp .hf-compass.hide{display:none}
#hubfp .hf-hint{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(150px + env(safe-area-inset-bottom));background:#13202ad0;border-radius:10px;padding:5px 10px;font-size:12px;color:#e8eeea;max-width:calc(100% - 24px);text-align:center;pointer-events:none;opacity:0;transition:opacity .2s}#hubfp .hf-hint.show{opacity:1}
#hubfp .hf-actions{position:absolute;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;align-items:stretch;width:min(52vw,210px)}
#hubfp.right .hf-actions{right:12px}#hubfp.left .hf-actions{left:12px}
#hubfp .hf-run{align-self:flex-end;width:74px;height:74px;min-height:74px;border-radius:50%;padding:0;font-size:15px;font-weight:800;letter-spacing:.02em;background:radial-gradient(circle at 50% 50%,#2a3b47 0,#2a3b47 58%,#1c2b36 59%);border:2px solid #ffffff66;position:relative;overflow:hidden;box-shadow:0 2px 8px #0006}
#hubfp .hf-run i{position:absolute;left:0;right:0;bottom:0;height:var(--run,0%);background:linear-gradient(#ffb23f,#ff7a2f);opacity:.85;transition:height .08s linear;pointer-events:none}#hubfp .hf-run span{position:relative}
#hubfp .hf-run.go{border-color:#ffd36b}#hubfp.left .hf-run{align-self:flex-start}
@media (max-height:700px){#hubfp .hf-run{width:66px;height:66px;min-height:66px}}
#hubfp .hf-act{min-height:56px;font-size:16px;font-weight:760;background:#f2c94c;color:#1b1f22;border-color:#ffe39a}#hubfp .hf-act.hide{display:none}
#hubfp .hf-alt{font-size:14px;background:#2a3b47ee}#hubfp .hf-alt.hide{display:none}#hubfp .hf-guide.on{background:#ffe08a;color:#1b1f22}
#hubfp .hf-stick{position:absolute;bottom:calc(18px + env(safe-area-inset-bottom));width:128px;height:128px;border-radius:50%;border:2px solid #ffffff55;background:#0d161d55;pointer-events:none}
#hubfp.right .hf-stick{left:16px}#hubfp.left .hf-stick{right:16px}#hubfp .hf-stick.hide{display:none}
#hubfp .hf-knob{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:#ffffffcc;box-shadow:0 2px 8px #0006}
#hubfp .hf-fade{position:absolute;inset:0;background:#0d161d;opacity:0;pointer-events:none;transition:opacity .25s}
#hubfp .hf-veil{position:absolute;inset:0;background:#101820dd;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px;text-align:center}#hubfp .hf-veil.show{display:flex;z-index:30}
#hubfp .hf-veil strong{font-size:22px}#hubfp .hf-veil p{margin:0;color:#d3dcdc;font-size:13px;max-width:320px}#hubfp .hf-veil button{min-width:180px}#hubfp .hf-veil .pri{background:#f2c94c;color:#1b1f22;font-weight:760}
#hubfp.hf-inside .hf-run,#hubfp.hf-inside .hf-guide,#hubfp.hf-inside .hf-floorbtn,#hubfp.hf-inside .hf-compass{display:none!important}
#hubfp .hf-floor{position:absolute;right:10px;top:calc(64px + env(safe-area-inset-top));background:#13202ac7;border-radius:10px;padding:4px 8px;font-size:12px;font-weight:700;pointer-events:none}
@media (max-height:700px){#hubfp .hf-stick{width:116px;height:116px}#hubfp .hf-act{min-height:52px}#hubfp .hf-hint{bottom:calc(136px + env(safe-area-inset-bottom))}}`;

const ARROW = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2l7 18-7-4-7 4z" fill="#ffd34d" stroke="#5a4510" stroke-width="1"/></svg>';

// R1-A: a recognizable storage-facility platform cart at eye level: a blue deck on four swivel casters, a low wire
// side rail and a tall handle with a yellow grip. Local +x is the way it rolls (the renderer's cart convention); the
// handle is at -x, toward the player. Geometry and materials are this walk's own and are disposed when it ends.
function cartKit() {
  const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
  const mat = {
    deck: new THREE.MeshStandardMaterial({ color: 0x2f74c0, roughness: 0.55, metalness: 0.15 }),
    dmg: new THREE.MeshStandardMaterial({ color: 0xb4493a, roughness: 0.6, metalness: 0.1 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xc3cad0, roughness: 0.4, metalness: 0.55 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x1e2124, roughness: 0.9 }),
    grip: new THREE.MeshStandardMaterial({ color: 0xf2c94c, roughness: 0.6 }),
  };
  const tread = document.createElement('canvas');
  tread.width=256; tread.height=128;
  const paint=tread.getContext('2d');
  paint.fillStyle='#dedede'; paint.fillRect(0,0,256,128);
  for(let j=0;j<8;j++) for(let i=0;i<16;i++){
    const x=i*16+8,y=j*16+8;
    paint.save(); paint.translate(x,y); paint.rotate((i+j)%2?0.78:-0.78);
    paint.fillStyle='#707070';paint.fillRect(-5,-1,11,4);
    paint.fillStyle='#ffffff';paint.fillRect(-5,-2,11,2);paint.restore();
  }
  const plate=new THREE.CanvasTexture(tread);plate.colorSpace=THREE.SRGBColorSpace;
  mat.deck.map=mat.dmg.map=plate;
  const make = () => {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const part = (geo, m, sx, sy, sz, x, y, z, parent = body) => { const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
    const deck = part(box, mat.deck, 0.48, 0.035, 0.26, 0, 0.1, 0);
    part(box, mat.metal, 0.48, 0.02, 0.02, 0, 0.083, 0.12); part(box, mat.metal, 0.48, 0.02, 0.02, 0, 0.083, -0.12); // deck frame
    const wheels = [];
    for (const [x, z] of [[0.19, 0.095], [0.19, -0.095], [-0.19, 0.095], [-0.19, -0.095]]) {
      const fork = new THREE.Group(); fork.position.set(x, 0.045, z); body.add(fork);
      part(box, mat.metal, 0.03, 0.03, 0.035, 0, 0.03, 0, fork);
      const w = new THREE.Group(); fork.add(w);
      const tyre = part(cyl, mat.rubber, 0.09, 0.03, 0.09, 0, 0, 0, w); tyre.rotation.x = Math.PI / 2;
      wheels.push({ fork, w });
    }
    for (const z of [0.115, -0.115]) { // low wire side rails on three posts
      for (const x of [0.2, 0, -0.2]) part(cyl, mat.metal, 0.016, 0.12, 0.016, x, 0.175, z);
      part(cyl, mat.metal, 0.016, 0.44, 0.016, 0, 0.235, z).rotation.z = Math.PI / 2;
    }
    for (const z of [0.11, -0.11]) part(cyl, mat.metal, 0.02, 0.36, 0.02, -0.23, 0.29, z); // handle uprights
    const grip = part(cyl, mat.grip, 0.028, 0.25, 0.028, -0.23, 0.47, 0); grip.rotation.x = Math.PI / 2;
    part(box, mat.deck, 0.02, 0.06, 0.26, 0.235, 0.13, 0); // front lip
    root.userData = { deck, wheels, body, grip, spin: 0 };
    return root;
  };
  const dispose = () => { plate.dispose(); box.dispose(); cyl.dispose(); for (const m of Object.values(mat)) m.dispose(); };
  return { make, dispose, mat };
}

// opts: { game, sim, mode: 'explore'|'cart'|'practice', task, token, cart, corral, startJob(taskId) -> {ok,token,cart,corral,msg},
//         onFinish() -> {ok,msg}, onLeave(), onClose(result) }
export function enterFirstPerson(opts) {
  const g = opts.game, sim = opts.sim, rend = g.rend, s = sim.s, W = s.W, H = s.H, WH = W * H;
  const set = hubSettings();
  if (!document.getElementById('hubfp-style')) { const st = document.createElement('style'); st.id = 'hubfp-style'; st.textContent = CSS; document.head.appendChild(st); }

  // ---------------------------------------------------------------- saved tycoon view (restored exactly on leave)
  const saved = { view: rend.view, center: rend.center.clone(), azimuth: rend.azimuth, targetAz: rend.targetAz, zoom: rend.zoom, rot: rend.rot,
    camElev: rend.camElev, sel: rend.sel, focusT: rend.focusT, ov: rend.ovPlane.visible, sel3: rend.selMesh.visible };

  // ---------------------------------------------------------------- walk graph (SST's own pedestrian rules)
  const cache = new Map();
  const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const nbr = (n, cart, vertical) => {
    const nv = sim.navNoVertical, nc = sim.navCart; sim.navNoVertical = !vertical; sim.navCart = !!cart;
    try { return sim.pedNbr(n, ACTOR); } finally { sim.navNoVertical = nv; sim.navCart = nc; }
  };
  const allowed = (f, i, cart) => {
    const k = (f * WH + i) * 2 + (cart ? 1 : 0); let a = cache.get(k);
    if (!a) { a = new Set(nbr(f * WH + i, cart, false).map((n) => n % WH)); cache.set(k, a); }
    return a;
  };
  const standable = (f, i) => !!(sim.D.walk[f] && sim.D.walk[f][i]);
  // R1-E: free-standing lamp and camera poles are solid (the same objects and positions the renderer draws as poles).
  const posts = [];
  for (const o of Object.values(s.objects)) {
    if ((o.type !== 'light' && o.type !== 'camera') || o.mount || o.cstate === 'construction') continue;
    const i = sim.idx(o.x, o.y), inside = !!sim.D.shellAt[i], unitTop = !inside && sim.D.unitAt[0] && sim.D.unitAt[0][i];
    if (inside || (o.type === 'light' && unitTop)) continue;
    posts.push({ f: o.f || 0, x: o.x + 0.5, z: o.y + 0.5 });
  }
  // A pole blocks a move that brings the body (or a cart probe) into it; moving away from one is always allowed.
  const postAt = (f, x, z, r, ox, oz) => { for (const p of posts) if (p.f === f) { const d = Math.hypot(p.x - x, p.z - z); if (d < r + R_POST && d < Math.hypot(p.x - ox, p.z - oz) - 1e-6) return p; } return null; };

  // ---------------------------------------------------------------- state
  const owner = s.staff.find((x) => x.role === 'owner'), ownerAg = owner && s.agents.find((a) => a.sid === owner.id);
  let mode = opts.mode, token = opts.token || null, taskId = opts.task || null;
  let act = opts.activity || null, actPtr = null; // MG-HUB-2 activity riding on this walk (null: MG-HUB-1 behavior)
  const P = { f: 0, x: 0, z: 0, yaw: 0, pitch: -0.05 };
  const spawn = () => {
    if (ownerAg && !ownerAg.hidden && inb(Math.floor(ownerAg.x), Math.floor(ownerAg.y)) && standable(ownerAg.f || 0, sim.idx(Math.floor(ownerAg.x), Math.floor(ownerAg.y)))) return { f: ownerAg.f || 0, x: ownerAg.x, z: ownerAg.y };
    const office = sim.objs('office').find((o) => o.cstate === 'operating') || sim.objs('office')[0];
    const near = office && sim.taskCell({ type: 'x', obj: office.id });
    if (near) return { f: near.f, x: near.x + 0.5, z: near.y + 0.5 };
    for (let i = 0; i < WH; i++) if (standable(0, i)) return { f: 0, x: (i % W) + 0.5, z: ((i / W) | 0) + 0.5 };
    return { f: 0, x: W / 2, z: H / 2 };
  };
  Object.assign(P, spawn());
  // Start a step inside the cell so the radius never begins against a wall.
  P.x = Math.floor(P.x) + 0.5; P.z = Math.floor(P.z) + 0.5;
  // R1-C: face the longest open view along SST's walk graph (an aisle, not a wall); ties go toward the property's middle.
  {
    const mid = Math.atan2(-(W / 2 - P.x), -(H / 2 - P.z)), f0 = P.f;
    let best = null;
    for (let q = 0; q < 4; q++) {
      const yaw = q * Math.PI / 2, v = fwd(yaw), sx = Math.round(v.x), sz = Math.round(v.z);
      let x = Math.floor(P.x), z = Math.floor(P.z), run = 0;
      while (run < 24) { const nx = x + sx, nz = z + sz; if (!inb(nx, nz) || !allowed(f0, sim.idx(x, z), false).has(sim.idx(nx, nz))) break; x = nx; z = nz; run++; }
      const off = Math.abs(((yaw - mid + Math.PI * 3) % (Math.PI * 2)) - Math.PI), score = Math.min(run, 10) - off * 0.4;
      if (!best || score > best.score) best = { yaw, score };
    }
    P.yaw = best ? best.yaw : Math.round(mid / (Math.PI / 2)) * (Math.PI / 2);
  }
  // Frame the nearest real row obliquely while preserving the open
  // aisle, spawn cell and guide. Never change an activity camera.
  if(mode==='explore'&&!act){
    const forward=fwd(P.yaw);
    let closest=Infinity,side=0;
    for(const u of sim.objs('unit')){
      if((u.f||0)!==P.f||u.cstate==='construction'||!u.dir)continue;
      const x=u.x+u.w/2+u.dir[0]*u.w/2-P.x,z=u.y+u.h/2+u.dir[1]*u.h/2-P.z;
      const along=x*forward.x+z*forward.z,across=z*forward.x-x*forward.z;
      if(along<.25||along>7||x*u.dir[0]+z*u.dir[1]>=0)continue;
      if(Math.abs(across)<closest){closest=Math.abs(across);side=Math.sign(across);}
    }
    if(closest<4)P.yaw-=side*.32;
  }
  if (act && act.spawn) { const sp = act.spawn(); if (sp) Object.assign(P, sp); }
  const cart = { id: null, held: false, x: 0, z: 0, f: 0, yaw: 0, phantom: false, home: null, mesh: null };
  const stats = { runTaps: 0, maxRun: 0, t0: 0, bumps: 0, lastBump: -9, steps: 0, inputs: 0, taps: 0, guideUses: 0, stuck: 0, offGraph: 0, frames: 0 };
  let path = null, pathI = 0, guide = false, lastLook = -9, time = 0, paused = false, closed = false, busy = false, result = null, ride = null;
  const hide = new Set(); if (ownerAg) hide.add(ownerAg.id);

  const loadCart = (id) => {
    const c = sim.cartById(id); if (!c) return false;
    cart.id = id; cart.phantom = false; cart.x = c.x; cart.z = c.y; cart.f = c.f || 0; cart.yaw = (Math.random() - 0.5) * 2;
    const home = s.objects[opts.corral] || s.objects[c.home]; cart.home = home && home.cstate === 'operating' ? home : sim.objs('corral').find((o) => o.cstate === 'operating') || null;
    cart.held = false; return true;
  };
  const practiceCart = () => {
    // A phantom cart a short walk away from the nearest operating corral (or from the player): nothing is saved.
    const corral = sim.objs('corral').filter((o) => o.cstate === 'operating').sort((a, b) => Math.hypot(a.x - P.x, a.y - P.z) - Math.hypot(b.x - P.x, b.y - P.z))[0] || null;
    cart.home = corral; cart.phantom = true; cart.id = 'practice'; cart.held = false;
    const from = corral ? sim.taskCell({ type: 'x', obj: corral.id }) : { f: P.f, x: Math.floor(P.x), y: Math.floor(P.z) };
    const d = sim.distField([sim.node(from.f, from.x, from.y)], (n) => nbr(n, true, false));
    let best = null; for (const [n, k] of d) if (k >= 7 && k <= 11 && (!best || Math.abs(k - 9) < Math.abs(best.k - 9))) best = { n, k };
    if (!best) for (const [n, k] of d) if (!best || k > best.k) best = { n, k };
    const c = best ? sim.unnode(best.n) : { f: from.f, x: from.x, y: from.y };
    cart.f = c.f; cart.x = c.x + 0.5; cart.z = c.y + 0.5; cart.yaw = 0.7;
  };
  if (mode === 'cart' && !loadCart(opts.cart)) mode = 'explore';
  if (mode === 'practice') practiceCart();

  // ---------------------------------------------------------------- scene additions
  const fpCam = new THREE.PerspectiveCamera(70, rend.aspect || 1, 0.05, 140); fpCam.rotation.order = 'YXZ';
  const G = new THREE.Group(); rend.scene.add(G);
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xffc83a, transparent: true, opacity: 0.55, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 10), goldMat); beam.renderOrder = 30; G.add(beam);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffc83a, transparent: true, opacity: 0.9, depthWrite: false }));
  ring.rotation.x = Math.PI / 2; ring.renderOrder = 31; G.add(ring);
  const DOTS = 48, dotGeo = new THREE.CircleGeometry(0.07, 10); dotGeo.rotateX(-Math.PI / 2);
  const dots = new THREE.InstancedMesh(dotGeo, new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.85, depthWrite: false }), DOTS);
  dots.count = 0; dots.renderOrder = 29; dots.frustumCulled = false; G.add(dots);
  const tmpM = new THREE.Matrix4();
  const kit = cartKit();
  const cartMesh = kit.make(); cartMesh.visible = false; G.add(cartMesh); cart.mesh = cartMesh;
  // Every cart on this floor is drawn with the same eye-level model (the renderer still places them: corral slots,
  // a porter's cart, a stray cart's angle); the renderer's tycoon-scale cart meshes step aside while walking.
  const loose = new Map();
  for (const c of s.carts) hide.add('cart' + c.id);

  // ---------------------------------------------------------------- DOM
  const host = document.createElement('div'); host.id = 'hubfp'; host.className = set.hand === 'left' ? 'left' : 'right';
  host.setAttribute('role', 'application'); host.setAttribute('aria-label', 'First-person facility walk');
  host.innerHTML = `<div class="hf-top"><button class="hf-pause" aria-label="Pause">Pause</button><div class="hf-card" aria-live="polite"><b class="hf-title"></b><span class="hf-detail"></span></div><button class="hf-leave">Leave</button></div>
    <div class="hf-compass hide" aria-hidden="true"><i>${ARROW}</i><span class="hf-dist"></span></div><div class="hf-floor"></div>
    <div class="hf-hint" role="status"></div>
    <div class="hf-stick${set.stick ? '' : ' hide'}" aria-hidden="true"><div class="hf-knob"></div></div>
    <div class="hf-actions"><button class="hf-run" aria-label="Run: tap again and again, faster taps run faster"><i></i><span>Run</span></button><button class="hf-alt hf-floorbtn hide"></button><button class="hf-alt hf-floorbtn hide"></button><button class="hf-alt hf-floorbtn hide"></button><button class="hf-alt hf-guide">Guide me</button><button class="hf-act hide"></button></div>
    <div class="hf-veil" role="dialog" aria-modal="true"><strong class="hf-vt">Paused</strong><p class="hf-vp"></p><button class="pri hf-resume">Resume</button><button class="hf-vleave">Leave</button></div>
    <div class="hf-fade"></div>`;
  document.body.appendChild(host);
  const $ = (c) => host.querySelector(c);
  const ui = { title: $('.hf-title'), detail: $('.hf-detail'), compass: $('.hf-compass'), arrow: $('.hf-compass i'), dist: $('.hf-dist'), floor: $('.hf-floor'), hint: $('.hf-hint'),
    stick: $('.hf-stick'), knob: $('.hf-knob'), act: $('.hf-act'), guide: $('.hf-guide'), floors: [...host.querySelectorAll('.hf-floorbtn')], veil: $('.hf-veil'), vt: $('.hf-vt'), vp: $('.hf-vp'),
    run: $('.hf-run'), resume: $('.hf-resume'), vleave: $('.hf-vleave'), fade: $('.hf-fade'), pause: $('.hf-pause'), leave: $('.hf-leave') };
  const fadeMs = set.reduce ? 60 : 250; ui.fade.style.transitionDuration = fadeMs + 'ms';
  let hintT = 0; const hint = (msg, secs = 2.6) => { ui.hint.textContent = msg; ui.hint.classList.add('show'); hintT = secs; };
  const sfx = (k) => { try { g.audio && g.audio.play(k); } catch {} };
  // VA-01: a cue at a place in the scene, panned and attenuated from where the player stands and looks
  const sfxAt = (k, x, z) => { try { const a = g.audio; if (!a) return; const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz) || 1; a.playAt(k, (dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / d, d); } catch {} };
  const thud = (hard) => { try { const a = g.audio; if (a && a.ctx && a.ctx.state === 'running' && !a.background) a.noise(hard ? 0.16 : 0.1, { gain: hard ? 0.07 : 0.035, freq: hard ? 120 : 190, q: 0.7 }); } catch {} };

  // ---------------------------------------------------------------- enter
  // The tycoon HUD and any banner it raises (everything on the page but the 3D view) step aside while walking.
  document.body.classList.add('hubfp-on');
  rend.fpCam = fpCam; rend.fpHide = hide; rend.setSelection(null); rend.setFocus(null); rend.selMesh.visible = false;
  // Enter on the player's actual floor, even before the first animation tick.
  // The lens already has the current aspect. Resizing here cleared the canvas.
  rend.applyFpView(P.f);
  fpCam.position.set(P.x,P.f * FLOOR_H + EYE,P.z);
  fpCam.rotation.set(P.pitch,P.yaw,0);
  fpCam.updateMatrixWorld(true);
  stats.t0 = performance.now();
  // The opaque veil is reserved for floor changes and leaving.

  // ---------------------------------------------------------------- geometry helpers
  const cellIdx = (x, z) => sim.idx(Math.floor(x), Math.floor(z));
  // Is the circle (x,z,r) on floor f legal when entered from cell `from`? Orthogonal steps only, along SST's edges.
  const clear = (f, x, z, r, from, cartOn) => {
    const cx = Math.floor(x), cz = Math.floor(z); if (!inb(cx, cz)) return false;
    const j = sim.idx(cx, cz);
    if (j !== from) {
      const fx = from % W, fz = (from / W) | 0, d = Math.abs(cx - fx) + Math.abs(cz - fz);
      if (d === 1) { if (!allowed(f, from, cartOn).has(j)) return false; }
      else if (d === 2 && Math.abs(cx - fx) === 1) {
        const a = sim.idx(cx, fz), b = sim.idx(fx, cz), A = allowed(f, from, cartOn);
        if (!((A.has(a) && allowed(f, a, cartOn).has(j)) || (A.has(b) && allowed(f, b, cartOn).has(j)))) return false;
      } else return false;
    }
    const A = allowed(f, j, cartOn), lx = x - cx, lz = z - cz;
    if (lx < r && !(inb(cx - 1, cz) && A.has(j - 1))) return false;
    if (lx > 1 - r && !(inb(cx + 1, cz) && A.has(j + 1))) return false;
    if (lz < r && !(inb(cx, cz - 1) && A.has(j - W))) return false;
    if (lz > 1 - r && !(inb(cx, cz + 1) && A.has(j + W))) return false;
    return true;
  };
  const cartPoint = (x, z, yaw, k = CART_AHEAD) => { const v = fwd(yaw); return { x: x + v.x * k, z: z + v.z * k }; };
  let hitPost = null;
  const legal = (x, z, yaw) => {
    const from = cellIdx(P.x, P.z); hitPost = null;
    if (!clear(P.f, x, z, R_PLAYER, from, cart.held)) return false;
    if (cart.held) {
      const q = cartPoint(x, z, yaw); if (!clear(P.f, q.x, q.z, R_CART, cellIdx(x, z), true)) return false;
      // the front lip may not poke through a wall either (soft: the lip only needs its own cell's open sides)
      const l = cartPoint(x, z, yaw, CART_LIP), qi = cellIdx(q.x, q.z), li = cellIdx(l.x, l.z);
      if (li !== qi && !clear(P.f, l.x, l.z, R_LIP, qi, true)) return false;
      const q0 = cartPoint(P.x, P.z, P.yaw), l0 = cartPoint(P.x, P.z, P.yaw, CART_LIP);
      if ((hitPost = postAt(P.f, q.x, q.z, R_CART, q0.x, q0.z) || postAt(P.f, l.x, l.z, R_LIP, l0.x, l0.z))) return false;
    }
    if ((hitPost = postAt(P.f, x, z, R_BODY, P.x, P.z))) return false;
    return true;
  };
  // Port of the prototype's slide(): whole step, then each axis alone; a pole is passed by sliding round it.
  const step = (dx, dz) => {
    const nx = P.x + dx, nz = P.z + dz;
    if (legal(nx, nz, P.yaw)) { P.x = nx; P.z = nz; return 0; }
    const post = hitPost;
    if (post) {
      const ox = P.x - post.x, oz = P.z - post.z, m = Math.hypot(ox, oz) || 1, d = Math.hypot(dx, dz);
      let tx = -oz / m, tz = ox / m; if (tx * dx + tz * dz < 0) { tx = -tx; tz = -tz; }
      if (legal(P.x + tx * d, P.z + tz * d, P.yaw)) { P.x += tx * d; P.z += tz * d; return 1; }
    }
    if (dx && legal(nx, P.z, P.yaw)) { P.x = nx; return 1; }
    if (dz && legal(P.x, nz, P.yaw)) { P.z = nz; return 1; }
    return 2;
  };
  const bump = (hard) => {
    if (!cart.held || time - stats.lastBump < BUMP_COOLDOWN) return;
    stats.lastBump = time; stats.bumps++; thud(hard); kick = hard ? 0.08 : 0.04;
    if (!set.reduce) shake = hard ? 0.16 : 0.07;
    if (set.haptics) try { navigator.vibrate && navigator.vibrate(hard ? 28 : 12); } catch {}
  };
  let kick = 0;
  let shake = 0;

  // ---------------------------------------------------------------- objectives
  const corralCell = () => cart.home ? (sim.taskCell({ type: 'x', obj: cart.home.id }) || { f: cart.home.f || 0, x: cart.home.x, y: cart.home.y }) : null;
  const objective = () => {
    if (act) return act.objective();
    if (mode === 'explore') return null;
    if (!cart.held) return { f: cart.f, x: cart.x, z: cart.z, kind: 'cart' };
    const h = cart.home; if (!h) return null;
    const b = rend.boundsOf(h) || { x: h.x, y: h.y, w: 1, h: 1 };
    return { f: h.f || 0, x: b.x + b.w / 2, z: b.y + b.h / 2, kind: 'corral' };
  };
  const atCorral = () => {
    if (!cart.held || !cart.home || (cart.home.f || 0) !== P.f) return false;
    const o = objective(), q = cartPoint(P.x, P.z, P.yaw);
    return Math.hypot(q.x - o.x, q.z - o.z) < 1.45 || Math.hypot(P.x - o.x, P.z - o.z) < 1.25;
  };
  const nearCart = () => !cart.held && cart.id != null && cart.f === P.f && Math.hypot(cart.x - P.x, cart.z - P.z) < NEAR_CART;
  // In free exploration, a genuine stray cart you are standing next to can be taken on as its real job.
  const strayHere = () => {
    if (mode !== 'explore' || !opts.jobFor) return null;
    for (const c of s.carts) if ((c.f || 0) === P.f && Math.hypot(c.x - P.x, c.y - P.z) < 1.1) { const t = opts.jobFor(c.id); if (t) return t; }
    return null;
  };
  // R1 stall fix: a loose cart beside you that has no job you can take says why, once per cart you walk up to
  const STRAY = ['stranded', 'damaged'];
  let blockedSaid = null;
  const sayBlocked = () => {
    if (mode !== 'explore' || !opts.whyNot) return;
    let c = null, best = 1.35; // the nearest stray cart, a little before arm's reach, so the reason is given as you walk up to it
    for (const k of s.carts) { const d = Math.hypot(k.x - P.x, k.y - P.z); if (STRAY.includes(k.st) && !k.corral && (k.f || 0) === P.f && d < best) { best = d; c = k; } }
    if (!c) { blockedSaid = null; return; }
    if (blockedSaid === c.id) return; blockedSaid = c.id;
    const why = opts.whyNot(c.id); if (why) hint(why, 4);
  };
  let anyJobT = -1, anyJob = false; // the explore card only promises jobs that exist (checked twice a second)
  const strayJobs = () => { if (time - anyJobT > 0.5 || time < anyJobT) { anyJobT = time; anyJob = !!opts.jobFor && s.carts.some((c) => STRAY.includes(c.st) && opts.jobFor(c.id)); } return anyJob; };

  // ---------------------------------------------------------------- routes (tap-to-move and Guide)
  const bfsTo = (goalN, vertical) => {
    const start = sim.node(P.f, Math.floor(P.x), Math.floor(P.z));
    return sim.bfs([start], (n) => n === goalN, (n) => nbr(n, cart.held, vertical));
  };
  const objectiveNode = () => {
    const o = objective(); if (!o) return null;
    if (o.cell) return sim.node(o.cell.f, o.cell.x, o.cell.y); // an activity names the exact cell to walk to
    if (o.kind === 'corral') { const c = corralCell(); return c ? sim.node(c.f, c.x, c.y) : null; }
    // the walkable cell next to the cart, chosen like a staff member would approach it
    const cx = Math.floor(o.x), cz = Math.floor(o.z);
    if (standable(o.f, sim.idx(cx, cz))) return sim.node(o.f, cx, cz);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (inb(cx + dx, cz + dz) && standable(o.f, sim.idx(cx + dx, cz + dz))) return sim.node(o.f, cx + dx, cz + dz);
    return null;
  };
  const follow = (p, why) => { if (!p || p.length < 2) { path = null; return false; } path = p; pathI = 1; guide = why === 'guide'; ui.guide.classList.toggle('on', guide); return true; };
  const stopPath = () => { path = null; guide = false; ui.guide.classList.remove('on'); };
  const guideMe = () => {
    if (guide || (mode === 'explore' && path)) { stopPath(); return; } // the free-walk Stop button ends a tap walk
    const goal = objectiveNode(); stats.guideUses++;
    if (goal == null) { hint(mode === 'explore' ? 'Guide walks you to a job. Tap the ground to walk anywhere.' : 'No route found.'); return; }
    let route = bfsTo(goal, true);
    // R1-A: stop one step short of a loose cart (the cart is then in front of you, not underfoot)
    const o = objective(); if (route && o && o.kind === 'cart' && route.length >= 2 && sim.unnode(route[route.length - 2]).f === o.f) route = route.slice(0, -1);
    if (route && route.length < 2 && o && o.kind === 'cart') { faceCart(); if (!nearCart()) hint('The cart is just ahead. Step up to it.'); return; }
    if (!follow(route, 'guide')) hint(goal === sim.node(P.f, Math.floor(P.x), Math.floor(P.z)) ? 'You are here.' : cart.held ? 'No cart route from here. Carts need halls and a working elevator.' : 'No walking route from here.');
  };
  const tapTo = (cx, cy) => {
    if (act && act.tap && act.tap(cx, cy)) return;
    const rect = rend.canvas.getBoundingClientRect(), ndc = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, fpCam);
    // tap the cart itself to take it
    if (nearCart() || (!cart.held && cart.id != null && cart.f === P.f)) {
      const v = new THREE.Vector3(cart.x, P.f * FLOOR_H + 0.25, cart.z).project(fpCam);
      if (v.z < 1 && Math.hypot((v.x - ndc.x) * rect.width / 2, (v.y - ndc.y) * rect.height / 2) < 46 && nearCart()) { doAction(); return; }
    }
    const pt = new THREE.Vector3(); if (!rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -P.f * FLOOR_H), pt)) return; // sky: nothing to walk to
    // Walk toward the tapped spot: the farthest cell you can actually reach (on foot, or with the cart) along the line
    // from you to it, up to TAP_REACH m. A spot beyond the lot, too far, or inside a building still moves you that way.
    const here = sim.node(P.f, Math.floor(P.x), Math.floor(P.z)), reach = reachable(), dx = pt.x - P.x, dz = pt.z - P.z, len = Math.hypot(dx, dz);
    const span = Math.min(len, TAP_REACH);
    let goal = null, got = 0;
    for (let d = span; d > 0.6 && goal == null; d -= 0.5) {
      const x = P.x + dx / len * d, z = P.z + dz / len * d, tx = Math.floor(x), tz = Math.floor(z);
      if (!inb(tx, tz)) continue;
      // the cell itself, or its nearest reachable neighbour, as before
      let best = null;
      for (const [ox, oz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const cx = tx + ox, cz = tz + oz; if (!inb(cx, cz)) continue; const n = sim.node(P.f, cx, cz); if (n === here || !reach.has(n)) continue; const e = Math.hypot(cx + 0.5 - x, cz + 0.5 - z) + (ox || oz ? 0.01 : 0); if (!best || e < best.e) best = { n, e }; }
      if (best) { goal = best.n; got = d; }
    }
    if (goal == null) { hint(cart.held ? 'The cart can’t go that way. Try the gold route or the stick.' : 'Can’t walk that way from here. Try another spot or the stick.'); return; }
    if (!follow(bfsTo(goal, false), 'tap')) { hint(cart.held ? 'The cart can’t get there.' : 'No way through from here.'); return; }
    stats.taps++;
    if (len - got > 3) hint(len > TAP_REACH && got > TAP_REACH - 3 ? 'Walking that way. Tap again to go farther.' : 'Walking as close as you can get.', 2.2);
  };
  // every cell you can reach from here on this floor, on foot or with the held cart (same rules as routes)
  const reachable = () => {
    const start = sim.node(P.f, Math.floor(P.x), Math.floor(P.z)), seen = new Set([start]), q = [start];
    for (let k = 0; k < q.length; k++) for (const m of nbr(q[k], cart.held, false)) if (!seen.has(m) && ((m / WH) | 0) === P.f) { seen.add(m); q.push(m); }
    return seen;
  };

  // ---------------------------------------------------------------- floors (elevators and stairs)
  const floorOptions = () => {
    const here = sim.node(P.f, Math.floor(P.x), Math.floor(P.z));
    const out = nbr(here, cart.held, true).filter((n) => ((n / WH) | 0) !== P.f).map((n) => (n / WH) | 0);
    const i = here % WH, kind = sim.D.elevAt[i] ? 'Elevator' : sim.D.stairAt[i] ? 'Stairs' : null;
    return kind ? [...new Set(out)].sort((a, b) => a - b).map((f) => ({ f, kind })) : [];
  };
  const goFloor = (f) => {
    if (ride || f === P.f) return;
    stopPath(); ride = { f, t: 0 }; ui.fade.style.opacity = '1'; sfx(sim.D.elevAt[cellIdx(P.x, P.z)] ? 'chime' : 'click');
    setTimeout(() => {
      if (closed) return;
      P.f = f; if (cart.held) cart.f = f; rend.applyFpView(f); cache.clear(); ride = null; ui.fade.style.opacity = '0';
      if (pendingPath) { const pp = pendingPath; pendingPath = null; if (pp.length > 1) { path = pp; pathI = 1; guide = true; ui.guide.classList.add('on'); } }
    }, fadeMs + 30);
  };
  let pendingPath = null;

  // ---------------------------------------------------------------- actions
  let actionKind = null;
  const doAction = () => {
    if (busy || paused || closed) return;
    stats.inputs++;
    if (actionKind === 'take') {
      cart.held = true; stopPath(); if (cart.id !== 'practice') hide.add('cart' + cart.id);
      // camera alignment: face the cart and push it from behind
      const ang = Math.atan2(-(cart.x - P.x), -(cart.z - P.z)); turnTo = ang;
      const v = fwd(ang); P.x = cart.x - v.x * CART_AHEAD; P.z = cart.z - v.z * CART_AHEAD;
      if (!legal(P.x, P.z, ang)) { P.x = Math.floor(cart.x) + 0.5 - v.x * 0.01; P.z = Math.floor(cart.z) + 0.5 - v.z * 0.01; }
      P.yaw = ang; cart.yaw = ang; P.pitch = Math.min(P.pitch, PUSH_PITCH); sfx('cart'); if (act && act.took) act.took(); else hint(set.stick ? 'Push with the stick, or tap where to go. Gold shows the way.' : 'Tap where to go. Gold shows the way.', 3.2);
    } else if (act) { if (actionKind) act.act(actionKind);
    } else if (actionKind === 'park') {
      busy = true; stopPath();
      const secs = Math.round((performance.now() - stats.t0) / 100) / 10;
      if (mode === 'practice') { const r = noteRecord('practice', secs, stats.bumps); finish({ ok: true, practice: true, msg: `Practice cart parked in ${fmtSecs(secs)} with ${stats.bumps} bump${stats.bumps === 1 ? '' : 's'}.`, best: r.practiceBest }); return; }
      const res = opts.onFinish ? opts.onFinish(token) : { ok: false, msg: 'Nothing to finish.' };
      if (res && res.ok) { noteRecord('cart', secs, stats.bumps); sfx('complete'); hide.delete('cart' + cart.id); }
      finish(res && res.ok ? { ...res, msg: `${res.msg} ${stats.bumps ? stats.bumps + ' bump' + (stats.bumps === 1 ? '' : 's') : 'Not a single bump'} · ${fmtSecs(secs)}.` } : res || { ok: false, msg: 'The job could not be completed.' });
    } else if (actionKind === 'job') {
      const t = strayHere(); if (!t || !opts.startJob) return;
      const r = opts.startJob(t.id);
      if (!r || !r.ok) { hint(r && r.msg || 'This cart job is not available right now.'); sfx('refuse'); return; }
      mode = 'cart'; token = r.token; taskId = t.id; opts.corral = r.corral; loadCart(r.cart); stats.t0 = performance.now(); stats.bumps = 0;
      actionKind = 'take'; doAction();
    } else if (actionKind === 'unitjob') { // MG-HUB-2: a unit waiting to be turned over, taken on at its door
      const u = unitHere(); if (!u || !opts.startMoveOut) return;
      const r = opts.startMoveOut(u.task);
      if (!r || !r.ok || !r.activity) { hint(r && r.msg || 'This unit is not available to turn over right now.'); sfx('refuse'); return; }
      startActivity(r.activity);
    }
  };
  // In free walk, the vacant unit whose door you are standing at, when its make-ready job can be done by hand.
  const unitHere = () => (mode === 'explore' && !act && opts.unitJobFor ? opts.unitJobFor(P) : null);
  const startActivity = (a) => { act = a; mode = 'moveout'; taskId = a.task; stopPath(); stats.t0 = performance.now(); lastHud = ''; act.init(makeCtx()); };
  let turnTo = null;
  const fmtSecs = (x) => x >= 60 ? `${Math.floor(x / 60)}:${String(Math.round(x % 60)).padStart(2, '0')}` : `${x.toFixed(1)} s`;

  // ---------------------------------------------------------------- input
  const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, look = { id: null, sx: 0, sy: 0, lx: 0, ly: 0, t0: 0, moved: false };
  const keys = new Set();
  const stickRect = () => ui.stick.getBoundingClientRect();
  const inStickZone = (e) => {
    if (!set.stick) return false; const r = stickRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    return Math.hypot(e.clientX - cx, e.clientY - cy) < r.width * (act?.painting?.()?0.50:0.75);
  };
  const onDown = (e) => {
    if (e.target.closest('button') || paused || closed) return;
    e.preventDefault(); g.lastInput = performance.now();
    if(act?.painting?.() && (actPtr!=null || stick.id!=null || look.id!=null))return;
    if (stick.id == null && inStickZone(e)) { const r = stickRect(); stick.id = e.pointerId; stick.ox = r.left + r.width / 2; stick.oy = r.top + r.height / 2; moveStick(e); stats.inputs++; }
    else if (act && actPtr == null && act.down && act.down(e)) { actPtr = e.pointerId; stats.inputs++; }
    else if(act?.painting?.())return;
    else if (look.id == null) { look.id = e.pointerId; look.sx = look.lx = e.clientX; look.sy = look.ly = e.clientY; look.t0 = performance.now(); look.moved = false; }
    try { host.setPointerCapture(e.pointerId); } catch {}
  };
  const moveStick = (e) => {
    const R = stickRect().width / 2 - 14; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const m = Math.hypot(dx, dy);
    if (m > R) { dx *= R / m; dy *= R / m; }
    ui.knob.style.transform = `translate(${dx}px,${dy}px)`;
    const k = Math.min(1, m / R), dz = k < DEADZONE ? 0 : (k - DEADZONE) / (1 - DEADZONE); // radial dead zone (prototype input.ts)
    stick.x = m ? dx / Math.max(m, 1e-6) * dz : 0; stick.y = m ? dy / Math.max(m, 1e-6) * dz : 0;
    if (dz > 0 && path) stopPath();
  };
  const onMove = (e) => {
    g.lastInput = performance.now();
    if (e.pointerId === stick.id) { moveStick(e); return; }
    if (actPtr != null && e.pointerId === actPtr) { if (act && act.move) act.move(e); return; }
    if (e.pointerId === look.id) {
      const dx = e.clientX - look.lx, dy = e.clientY - look.ly; look.lx = e.clientX; look.ly = e.clientY;
      if (Math.hypot(e.clientX - look.sx, e.clientY - look.sy) > 9) look.moved = true;
      if (look.moved) { P.yaw -= dx * 0.0065 * set.sens; P.pitch = Math.max(-0.75, Math.min(0.5, P.pitch - dy * 0.005 * set.sens)); lastLook = time; turnTo = null; }
    }
  };
  const onUp = (e) => {
    if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; ui.knob.style.transform = ''; }
    else if (actPtr != null && e.pointerId === actPtr) { actPtr = null; if (act && act.up) act.up(e); }
    else if (e.pointerId === look.id) { look.id = null; if (e.type==='pointerup' && !look.moved && performance.now() - look.t0 < 450) { stats.inputs++; tapTo(e.clientX, e.clientY); } }
  };
  host.addEventListener('pointerdown', onDown); host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerup', onUp); host.addEventListener('pointercancel', onUp); host.addEventListener('lostpointercapture',onUp);
  host.addEventListener('contextmenu', (e) => e.preventDefault());
  const onKey = (e) => {
    if (closed) return;
    e.stopImmediatePropagation(); // the tycoon shortcuts (speed keys, tools) stay quiet while walking
    const k = e.key.toLowerCase();
    if (e.type === 'keydown') {
      if (k === 'escape') { e.preventDefault(); paused ? resume() : pause('Paused'); return; }
      if (paused) return;
      if ((k === ' ' || k === 'enter') && !e.target.closest?.('button')) { e.preventDefault(); if (actionKind) doAction(); return; }
      if (k === 'g') { guideMe(); return; }
      if (k === 'shift') { keys.add(k); return; }
      if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { e.preventDefault(); keys.add(k); if (path) stopPath(); }
    } else keys.delete(k);
  };
  window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', onKey, true);
  // A completed floor pass can suppress the next touch click. Limit
  // release activation to the terminal action, which settles exactly once.
  ui.act.addEventListener('pointerup', e => {
    if(actionKind==='ready' && e.pointerType==='touch' && e.isPrimary &&
      document.elementFromPoint(e.clientX,e.clientY)===ui.act)doAction();
  });
  ui.act.addEventListener('click', doAction);
  ui.guide.addEventListener('click', () => { stats.inputs++; guideMe(); });
  ui.floors.forEach((b) => b.addEventListener('click', () => { stats.inputs++; goFloor(+b.dataset.f); }));
  // Run: each tap counts on pointer down (no click delay); taps in the last second set the pace.
  const runTaps = []; let runLevel = 0;
  const runTap = () => { if (paused || closed || ride) return; const now = performance.now(); runTaps.push(now); stats.runTaps++; stats.inputs++; g.lastInput = now; };
  ui.run.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); runTap(); });
  ui.run.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); runTap(); } });
  ui.run.addEventListener('click', (e) => { if (e.detail === 0) runTap(); }); // keyboard and switch access activate with a click
  const pause = (title, text) => {
    if (closed) return; paused = true; stopPath(); runTaps.length = 0; runLevel = 0; stick.id = look.id = null; if (actPtr != null) { actPtr = null; if (act && act.up) act.up(null); } stick.x = stick.y = 0; ui.knob.style.transform = ''; keys.clear();
    ui.vt.textContent = title; ui.vp.textContent = text || (act ? act.pauseText() : mode === 'cart' ? 'The clock is held while you are walking. Leave returns this cart job to the queue unchanged.' : 'The clock is held while you are walking the facility.');
    ui.veil.classList.add('show'); ui.resume.focus();
  };
  let confirming=false;
  const leaveLabel=ui.vleave.textContent;
  const resume = () => { confirming=false; ui.vleave.textContent=leaveLabel;paused = false; ui.veil.classList.remove('show'); };
  ui.pause.addEventListener('click', () => pause('Paused'));
  ui.resume.addEventListener('click', resume);
  const leave = () => {
    if (closed || busy) return;
    if(!confirming && act?.unsaved?.()){
      confirming=true;
      { const own = act.leaving?.(); pause(own ? own.title : 'Discard this work?', own ? own.text : 'Leaving clears your progress and returns the unfinished job to the queue. Resume to keep working.'); }
      ui.vleave.textContent=act.leaving?.()?.button||'Discard and leave';
      return;
    }
    busy = true;
    if (mode === 'cart' && token != null && opts.onLeave) opts.onLeave(token);
    else if (act && act.leave) act.leave();
    finish(null);
  };
  // A drag can suppress the following synthesized click. A touch release
  // may open the prompt only. Discard requires the separate dialog button.
  ui.leave.addEventListener('pointerup', e => {
    if(e.pointerType!=='touch'||!e.isPrimary||paused||!act?.unsaved?.())return;
    if(document.elementFromPoint(e.clientX,e.clientY)===ui.leave)leave();
  });
  ui.leave.addEventListener('click', () => { if(!paused)leave(); }); ui.vleave.addEventListener('click', leave);
  const onVis = () => { if (document.hidden && !paused && !closed) pause('Paused', 'Paused while the game was in the background.'); };
  document.addEventListener('visibilitychange', onVis);

  // ---------------------------------------------------------------- result and leave
  const finish = (res) => {
    result = res;
    if (res && (res.ok || res.practice)) {
      ui.vt.textContent = res.title || (res.practice ? 'Practice complete' : 'Cart returned'); ui.vp.textContent = res.msg + (res.practice ? ' Practice never changes your property.' : '');
      ui.resume.textContent = 'Back to the office'; ui.vleave.textContent = 'Keep walking';
      ui.resume.onclick = () => close(); ui.vleave.onclick = () => { ui.veil.classList.remove('show'); ui.resume.textContent = 'Resume'; ui.vleave.textContent = 'Leave'; ui.resume.onclick = resume; ui.vleave.onclick = leave; if (act) { act.dispose(); act = null; host.classList.remove('hf-inside'); } mode = 'explore'; cart.id = null; cart.held = false; token = null; busy = false; paused = false; stats.bumps = 0; };
      paused = true; ui.veil.classList.add('show'); ui.resume.focus();
      return;
    }
    close();
  };
  const close = () => {
    rend.fpInside = false; // VA-01
    if (closed) return; closed = true; paused = true; ui.fade.style.opacity = '1';
    setTimeout(() => {
      window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', onKey, true); document.removeEventListener('visibilitychange', onVis);
      cancelAnimationFrame(raf); rend.onFrame = prevFrame;
      if (act) { act.dispose(); act = null; }
      rend.scene.remove(G); // the walk's own guide and cart geometry and materials are disposed here
      dotGeo.dispose(); dots.material.dispose(); dots.dispose(); beam.geometry.dispose(); ring.geometry.dispose(); ring.material.dispose(); goldMat.dispose(); kit.dispose();
      rend.fpCam = null; rend.fpHide = null; rend.setFpSigns(false);
      // exact tycoon camera, floor and selection
      rend.center.copy(saved.center); rend.azimuth = saved.azimuth; rend.targetAz = saved.targetAz; rend.zoom = saved.zoom; rend.rot = saved.rot; rend.camElev = saved.camElev;
      rend.setView(saved.view); rend.updateCamera(); rend.ovPlane.visible = saved.ov;
      rend.setSelection(saved.sel); rend.setFocus(saved.focusT);
      host.remove(); document.body.classList.remove('hubfp-on');
      if (opts.onClose) opts.onClose(result, { ...stats, secs: (performance.now() - stats.t0) / 1000 });
    }, fadeMs + 20);
  };

  // ---------------------------------------------------------------- per-frame update (inside the renderer's frame)
  const prevFrame = rend.onFrame;
  const update = (dt) => {
    if (prevFrame) prevFrame(dt);
    time += dt;
    if (dt > 0) { let dy = ((P.yaw - lastYaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; yawRate += (dy / dt - yawRate) * Math.min(1, dt * 10); lastYaw = P.yaw; }
    if (hintT > 0 && (hintT -= dt) <= 0) ui.hint.classList.remove('show');
    // R1-A: walking up to the loose cart turns you to it (unless you are looking around yourself), so the cart is in
    // view above the buttons rather than behind them.
    { const near = !paused && mode !== 'explore' && nearCart() && !(act && act.inside()); if (near && !wasNear && time - lastLook > 0.8 && !path) faceCart(); wasNear = near; }
    // MG-HUB-2: inside a unit the activity moves the player itself (unit floors are not on the walk graph)
    if (!paused && !ride && act && act.inside()) { act.drive(dt, stick, keys); stats.frames++; }
    else if (!paused && !ride) {
      // ---- intended motion
      let fwdIn = 0, sideIn = 0, turnIn = 0;
      const steer = cart.held || set.turn === 'steer';
      if (stick.x || stick.y) { fwdIn = -stick.y; if (steer) turnIn = -stick.x; else sideIn = stick.x; }
      if (keys.has('w') || keys.has('arrowup')) fwdIn = 1; if (keys.has('s') || keys.has('arrowdown')) fwdIn = -1;
      if (keys.has('a') || keys.has('arrowleft')) { if (steer) turnIn = 1; else sideIn = -1; }
      if (keys.has('d') || keys.has('arrowright')) { if (steer) turnIn = -1; else sideIn = 1; }
      if (keys.has('q')) sideIn = -1; if (keys.has('e')) sideIn = 1;
      // ---- run pace from the recent Run taps (Shift on a keyboard is a steady run)
      { const now = performance.now(); while (runTaps.length && now - runTaps[0] > RUN_WINDOW) runTaps.shift();
        const last = runTaps.length ? now - runTaps[runTaps.length - 1] : 1e9;
        // pace = the tap rate over the last few taps: one tap is a jog, about 5 taps a second a full sprint
        const n = Math.min(4, runTaps.length), rate = n >= 2 ? (n - 1) * 1000 / Math.max(60, runTaps[runTaps.length - 1] - runTaps[runTaps.length - n]) : n;
        const target = keys.has('shift') ? 0.7 : last > RUN_HOLD + 400 ? 0 : Math.max(0.15, Math.min(1, (rate - 1) / (RUN_FULL - 1)));
        runLevel += (target - runLevel) * Math.min(1, dt * (target > runLevel ? 7 : 2.5)); if (runLevel < 0.01) runLevel = 0; stats.maxRun = Math.max(stats.maxRun, runLevel); }
      const runK = 1 + runLevel * (cart.held ? RUN_PUSH : RUN_WALK);
      // Run with no stick, keys or route moves you straight ahead (steer with a drag), so one thumb can run.
      if (runLevel > 0.05 && !stick.x && !stick.y && !path && !keys.size) fwdIn = 1;
      const speed = (cart.held ? PUSH : WALK) * runK;
      if (turnIn) { const ny = P.yaw + turnIn * 2.3 * dt * set.sens; if (!cart.held || legal(P.x, P.z, ny)) P.yaw = ny; else bump(false); turnTo = null; }
      let moved = 0, want = 0;
      if (fwdIn || sideIn) {
        const v = fwd(P.yaw), r = { x: -v.z, z: v.x }; let dx = (v.x * fwdIn + r.x * sideIn), dz = (v.z * fwdIn + r.z * sideIn);
        const m = Math.hypot(dx, dz); if (m > 1) { dx /= m; dz /= m; }
        if (cart.held && fwdIn < 0) { dx *= 0.6; dz *= 0.6; } // pulling a cart backwards is slower
        want = 1; const res = step(dx * speed * dt, dz * speed * dt); moved = res < 2 ? 1 : 0; if (res) bump(res === 2);
      } else if (path) {
        // ---- follow a route (tap-to-move or Guide), turning to face the way
        const n = path[pathI], c = sim.unnode(n);
        if (c.f !== P.f) { pendingPath = path.slice(pathI); path = null; goFloor(c.f); }
        else {
          const tx = c.x + 0.5, tz = c.y + 0.5, dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz);
          // Intermediate waypoints count once the player is in their cell (a pushed cart cannot always reach a cell's
          // centre at a corner or in a lift car); only the final one needs the centre.
          const last = pathI >= path.length - 1, inCell = Math.floor(P.x) === c.x && Math.floor(P.z) === c.y;
          // a waypoint on a pole's cell counts once you stand beside the pole (its centre is the pole itself)
          const poled = inCell && d < R_BODY + R_POST + 0.12 && posts.some((q) => q.f === P.f && Math.floor(q.x) === c.x && Math.floor(q.z) === c.y);
          if (d < 0.12 || poled || (!last && inCell && (d < 0.45 || sim.unnode(path[pathI + 1]).f !== P.f))) { pathI++; if (pathI >= path.length) { stopPath(); if (nearCart()) faceCart(); } }
          else {
            const ang = Math.atan2(-dx, -dz); let da = ((ang - P.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
            const turnRate = set.reduce ? 20 : 7; P.yaw += da * Math.min(1, dt * turnRate);
            if (Math.abs(da) < 1.1) {
              const sp = Math.min(d, (guide ? GUIDE : WALK) * (cart.held ? PUSH / WALK : 1) * runK * dt);
              const res = step(dx / d * sp, dz / d * sp); want = 1; moved = res < 2 ? 1 : 0;
              if (res === 2) { // a cart swinging into a wall: square up on the cell centre first
                if (cart.held && legal(P.x, P.z, ang)) { P.yaw = ang; }
                stats.stuck += dt; if (stats.stuck > 1.6) { stopPath(); stats.stuck = 0; hint('Blocked. Try another way.'); }
              } else stats.stuck = 0;
            }
          }
        }
      }
      if (lookDown > 0) { lookDown -= dt; P.pitch += (-0.42 - P.pitch) * Math.min(1, dt * (set.reduce ? 30 : 6)); lastLook = time; }
      if (turnTo != null) { let da = ((turnTo - P.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; P.yaw += da * Math.min(1, dt * (set.reduce ? 30 : 9)); if (Math.abs(da) < 0.01) turnTo = null; }
      // camera alignment: level the view while moving unless the player has just looked around
      if (want && time - lastLook > 1.2) { const target = cart.held ? PUSH_PITCH : -0.06; P.pitch += (target - P.pitch) * Math.min(1, dt * 2.5); }
      if (moved) stats.steps += dt;
      // self-check: the player (and a pushed cart) only ever stand where SST's walk graph allows
      stats.frames++; const pi = cellIdx(P.x, P.z);
      if (!standable(P.f, pi) && !sim.D.staffPassage?.has(pi)) stats.offGraph++;
      if (cart.held) { const q = cartPoint(P.x, P.z, P.yaw), qi = cellIdx(q.x, q.z); if (!standable(P.f, qi) && !sim.D.staffPassage?.has(qi)) stats.offGraph++; }
      { const before = Math.floor(walkPhase / Math.PI); walkPhase += moved ? dt * (cart.held ? 7 : 8.5) * (1 + runLevel * 0.6) : 0;
        // VA-01: a soft rubber footstep on each stride; crisper on interior slab than on exterior asphalt
        if (moved && Math.floor(walkPhase / Math.PI) !== before && g.audio) { g.audio.stepTone = rend.fpInside ? 380 : 250; sfx('step'); if (cart.held && Math.floor(walkPhase / Math.PI) % 3 === 0) sfx('clink'); } }
    }
    // ---- Eye-level camera. Never travel through the roof on entry.
    const bob = set.reduce ? 0 : Math.sin(walkPhase) * 0.012 * (1 + runLevel * 0.8);
    // a little wider view at a sprint (not with reduced motion); the Run button fills with the pace
    const fovT = 70 + (set.reduce ? 0 : runLevel * 7); if (Math.abs(fpCam.fov - fovT) > 0.05) { fpCam.fov += (fovT - fpCam.fov) * Math.min(1, dt * 6); fpCam.updateProjectionMatrix(); }
    const pct = Math.round(runLevel * 100) + '%'; if (ui.run.style.getPropertyValue('--run') !== pct) { ui.run.style.setProperty('--run', pct); ui.run.classList.toggle('go', runLevel > 0.05); }
    if (shake > 0) shake = Math.max(0, shake - dt);
    const sh = shake > 0 ? (Math.random() - 0.5) * shake * 0.08 : 0;
    // R1-A: while pushing, the eye eases a short step back behind the handle (inside the body radius, so never into a
    // wall): the handle sits low in view with the deck and the way ahead above it, on a portrait phone's narrow view.
    holdBack += ((cart.held ? HOLD_BACK : 0) - holdBack) * Math.min(1, dt * 6); const hb = fwd(P.yaw);
    fpCam.position.set(P.x - hb.x * holdBack, P.f * FLOOR_H + EYE + bob, P.z - hb.z * holdBack);
    fpCam.rotation.set(P.pitch + sh, P.yaw, 0);
    if (act && act.camera) act.camera(fpCam, 1);
    // shadows and the sun follow the player
    rend.center.set(P.x, 0, P.z);
    // VA-01: indoors (a building's interior or an upper floor) for ambience filtering; presentation only
    { const ix = Math.floor(P.x), iz = Math.floor(P.z); rend.fpInside = !!act?.inside?.() || P.f > 0 || !!(inb(ix, iz) && sim.D.shellAt[sim.idx(ix, iz)]); }
    // ---- the pushed cart lags a touch behind the turn, which reads as weight
    if (cart.id != null) {
      if (cart.held) {
        const ease2 = set.reduce ? 1 : Math.min(1, dt * 9); let da = ((P.yaw - cart.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; cart.yaw += da * ease2;
        const q = cartPoint(P.x, P.z, cart.yaw); cart.x = q.x; cart.z = q.z; cart.f = P.f;
      }
      const showOwn = cart.held || cart.phantom;
      cartMesh.visible = showOwn && cart.f === P.f;
      if (showOwn) {
        const u = cartMesh.userData, kx = fwd(cart.yaw), back = kick;
        const px = cartMesh.position.x, pz = cartMesh.position.z;
        cartMesh.position.set(cart.x - kx.x * back, cart.f * FLOOR_H, cart.z - kx.z * back); cartMesh.rotation.y = cart.yaw + Math.PI / 2;
        const c = !cart.phantom && sim.cartById(cart.id); u.deck.material = c && (c.cond < 0.2 || c.st === 'damaged') ? kit.mat.dmg : kit.mat.deck;
        rollCart(cartMesh, Math.hypot(cartMesh.position.x - px, cartMesh.position.z - pz), cart.held ? yawRate : 0, dt);
      }
    } else cartMesh.visible = false;
    if (kick > 0) kick = Math.max(0, kick - dt * 0.5);
    drawLoose(dt);
    if (act) act.frame(dt, paused);
    // ---- gold guide: beam and ring on the objective, dots along the route on this floor
    const o = objective();
    beam.visible = ring.visible = !!o && o.f === P.f;
    if (o && beam.visible) { const near = Math.hypot(o.x - P.x, o.z - P.z); beam.visible = near > 1.6; goldMat.opacity = Math.min(0.55, (near - 1.6) * 0.3); } // the beam marks the way, not your face
    if (o) {
      const y = o.f * FLOOR_H; beam.position.set(o.x, y + 0.8 + Math.sin(time * 2.4) * 0.05, o.z); ring.position.set(o.x, y + 0.04, o.z);
      ring.scale.setScalar(o.kind === 'corral' || o.kind === 'dumpster' ? 1.6 + Math.sin(time * 3) * 0.06 : 1 + Math.sin(time * 3) * 0.06);
    }
    routeT -= dt; if (routeT <= 0) { routeT = 0.4; drawRoute(); }
    // ---- HUD
    hud(o);
  };
  let walkPhase = 0, routeT = 0, lastHud = '', lookDown = 0, yawRate = 0, lastYaw = P.yaw, wasNear = false, holdBack = 0;
  // Casters spin with the distance rolled and swivel into a turn; the cart leans a touch on a sharp turn (weight).
  const rollCart = (m, dist, rate, dt) => {
    const u = m.userData; u.spin += dist / 0.045;
    const sw = Math.max(-0.9, Math.min(0.9, rate * 0.35));
    for (const w of u.wheels) { w.w.rotation.z = -u.spin; w.fork.rotation.y += (sw - w.fork.rotation.y) * Math.min(1, dt * 8); }
    if (!set.reduce) u.body.rotation.x += (Math.max(-0.06, Math.min(0.06, -rate * 0.025)) - u.body.rotation.x) * Math.min(1, dt * 6);
  };
  const drawLoose = (dt) => {
    const seen = new Set(), nest = new Map();
    for (const c of s.carts) {
      if (c.id === cart.id && cart.held) continue;
      if ((c.f || 0) !== P.f) continue;
      const pm = rend.pool.cart && rend.pool.cart.get(c.id); let x = pm ? pm.position.x : c.x, z = pm ? pm.position.z : c.y, ry = pm ? pm.rotation.y : 0;
      // corral carts stand nested in one neat row along the corral (the tycoon view's slots overlap at eye level)
      const co = c.st === 'corral' && s.objects[c.corral], cb = co && rend.boundsOf(co);
      if (cb) { const k = nest.get(c.corral) || 0; nest.set(c.corral, k + 1); const along = cb.w >= cb.h, span = Math.max(cb.w, cb.h), step = Math.min(0.13, (span - 0.5) / 8);
        if (along) { x = cb.x + 0.3 + k * step; z = cb.y + cb.h / 2; ry = 0; } else { x = cb.x + cb.w / 2; z = cb.y + 0.3 + k * step; ry = -Math.PI / 2; } }
      if (Math.hypot(x - P.x, z - P.z) > 16) continue;
      let m = loose.get(c.id); if (!m) { m = kit.make(); loose.set(c.id, m); G.add(m); }
      const px = m.position.x, pz = m.position.z, moving = m.visible;
      m.position.set(x, pm ? pm.position.y : (c.f || 0) * FLOOR_H, z); m.rotation.y = ry; m.visible = true;
      m.userData.deck.material = c.cond < 0.2 || c.st === 'damaged' ? kit.mat.dmg : kit.mat.deck;
      if (moving) rollCart(m, Math.hypot(x - px, z - pz), 0, dt);
      seen.add(c.id); hide.add('cart' + c.id);
    }
    for (const [id, m] of loose) if (!seen.has(id)) m.visible = false;
  };
  const faceCart = () => { turnTo = Math.atan2(-(cart.x - P.x), -(cart.z - P.z)); lookDown = 0.5; }; // look at the cart you walked up to
  const drawRoute = () => {
    let p = null;
    if (mode !== 'explore') { const goal = objectiveNode(); if (goal != null) p = bfsTo(goal, true); }
    else if (path) p = path.slice(pathI - 1);
    let n = 0;
    if (p) for (let i = 1; i < p.length && n < DOTS; i++) {
      const c = sim.unnode(p[i]); if (c.f !== P.f) break;
      tmpM.makeTranslation(c.x + 0.5, c.f * FLOOR_H + 0.03, c.y + 0.5); dots.setMatrixAt(n++, tmpM);
    }
    dots.count = n; dots.instanceMatrix.needsUpdate = true; routeLen = p ? p.length - 1 : null; routeFloor = p ? p.some((x) => ((x / WH) | 0) !== P.f) : false;
  };
  let routeLen = null, routeFloor = false;
  const hud = (o) => {
    const fl = `Floor ${P.f + 1}`;
    let title, detail;
    if (act) ({ title, detail } = act.hud());
    else if (mode === 'explore') { title = 'Walking the facility'; detail = strayJobs() ? 'Stray carts are real jobs: walk up to one to return it.' : 'Tap the ground to walk there, or use the stick.'; }
    else if (!cart.held) { title = mode === 'practice' ? 'Practice: fetch the cart' : 'Cart Roundup: find the cart'; detail = 'Follow the gold to the loose cart.'; }
    else { title = mode === 'practice' ? 'Practice: push it home' : 'Cart Roundup: push it home'; detail = `Take it to ${cart.home ? (sim.objName(cart.home) || 'the corral') : 'the corral'}${cart.home && (cart.home.f || 0) !== P.f ? ` on Floor ${(cart.home.f || 0) + 1}` : ''}.${stats.bumps ? ` ${stats.bumps} bump${stats.bumps === 1 ? '' : 's'}.` : ''}`; }
    // action
    let kind = null, label = '';
    if (act) { const a = act.action(); if (a) { kind = a.kind; label = a.label; } }
    else if (mode !== 'explore' && nearCart()) { kind = 'take'; label = 'Take the cart'; }
    else if (mode !== 'explore' && atCorral()) { kind = 'park'; label = 'Park in corral'; }
    else if (mode === 'explore') { const t = strayHere(); if (t) { kind = 'job'; label = `Return this cart · ${sim.taskHours(t)}h`; blockedSaid = null; } else { const u = unitHere(); if (u) { kind = 'unitjob'; label = u.label; } else sayBlocked(); } }
    actionKind = kind;
    const fo = floorOptions();
    const inside = !!(act && act.inside());
    const key = [title, detail, kind, label, fl, fo.map((x) => x.kind + x.f).join(), set.stick, guide, !!path, inside].join('|');
    if (key !== lastHud) {
      lastHud = key; host.classList.toggle('hf-inside', inside); ui.title.textContent = title; ui.detail.textContent = detail; ui.floor.textContent = fl;
      ui.act.textContent = label; ui.act.classList.toggle('hide', !kind);
      ui.floors.forEach((b, i) => { const x = fo[i]; b.classList.toggle('hide', !x); if (x) { b.dataset.f = x.f; b.textContent = `${x.kind} to Floor ${x.f + 1}`; } });
      ui.guide.classList.toggle('hide', (mode === 'explore' && !path) || !!(act && !objective()));
      ui.guide.textContent = mode === 'explore' ? 'Stop' : guide ? 'Stop guide' : 'Guide me';
    }
    // compass toward the objective
    if (o) {
      const ang = Math.atan2(-(o.x - P.x), -(o.z - P.z)); const rel = ((ang - P.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      ui.compass.classList.remove('hide'); ui.arrow.style.transform = `rotate(${(-rel * 180 / Math.PI).toFixed(1)}deg)`;
      const d = routeLen != null ? routeLen : Math.round(Math.hypot(o.x - P.x, o.z - P.z));
      const txt = o.f !== P.f ? `Floor ${o.f + 1} · ${d} steps` : `${d} step${d === 1 ? '' : 's'}`;
      if (ui.dist.textContent !== txt) ui.dist.textContent = txt;
    } else ui.compass.classList.add('hide');
  };
  rend.onFrame = update;
  // keep the main loop drawing every frame while walking (it otherwise idles at 4 fps when the clock is held)
  let raf = 0; const keepAwake = () => { if (closed) return; rend.camV = (rend.camV || 0) + 1; raf = requestAnimationFrame(keepAwake); }; raf = requestAnimationFrame(keepAwake);
  hint(mode === 'explore' ? 'Drag to look around. Tap the ground to walk there. Tap Run fast to run.' : set.stick ? 'Drag to look. Use the stick or tap the ground to walk. Gold shows the way.' : 'Drag to look. Tap the ground to walk. Gold shows the way.', 4);

  // MG-HUB-2: what an activity may use (the same scene, cart, inputs and HUD this walk already owns).
  function makeCtx() {
    return { THREE, sim, s, rend, g, G, fpCam, P, cart, cartMesh, kit, host, ui, set, hint, sfx, sfxAt, thud, FLOOR_H, EYE,
      nearCart, faceTo: (yaw) => { turnTo = yaw; }, stopPath, standable, nbr, allowed, pause,
      cartFace: () => faceCart(), lookAt: (x, z) => { turnTo = Math.atan2(-(x - P.x), -(z - P.z)); },
      end: (res) => { if (closed) return; busy = true; result = res; close(); },
      finish: (res) => { busy = true; finish(res); }, isBusy: () => busy, release: () => { busy = false; },
      ray: (cx, cy) => { const rect = rend.canvas.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1), fpCam); return rc; },
      stats };
  }
  if (act) act.init(makeCtx());
  // Test and diagnostics surface (read-only apart from the same inputs a player has).
  const api = {
    get mode() { return mode; }, get closed() { return closed; }, get paused() { return paused; }, get held() { return cart.held; }, get action() { return actionKind; },
    get token() { return token; }, get time() { return time; }, get fpCam() { return fpCam; }, get task() { return taskId; }, stats, player: P, cart, floors: floorOptions, objective, guide: guideMe, act: doAction, leave, pause, resume, close, tapTo,
    route: () => { const goal = objectiveNode(); return goal == null ? null : bfsTo(goal, true); }, goFloor, legal,
    setStick: (x, y) => { stick.x = x; stick.y = y; if ((x || y) && path) stopPath(); },
    get following() { return !!path; }, get runLevel() { return runLevel; }, run: runTap, get activity() { return act; },
  };
  return api;
}
