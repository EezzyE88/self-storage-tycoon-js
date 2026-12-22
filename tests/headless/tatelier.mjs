// The Atelier: people, street-level camera, moving-part sound and presentation isolation.
// CPU only, on the real modules with a small stand-in renderer. This is not rendered-browser, Safari, audio-hardware,
// performance or gameplay evidence.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { makeCedarCreek, makeScenario } from '../../js/scenarios.js';
import { FLOOR_H } from '../../js/data.js';
import { Foley } from '../../js/foley.js';

const url = (f) => JSON.stringify(pathToFileURL(process.cwd() + '/' + f).href), read = (f) => fs.readFileSync(f, 'utf8');
const data = (code) => 'data:text/javascript;base64,' + Buffer.from(code).toString('base64');
const fix = (code) => code.replace(/'three'/g, url('vendor/three.module.min.js')).replace(/'\.\/data\.js'/g, url('js/data.js'));
const kit = data(fix(read('js/atelierkit.js'))), load = (f) => import(data(fix(read(f)).replace(/'\.\/atelierkit\.js'/g, JSON.stringify(kit))));
const THREE = await import(pathToFileURL(process.cwd() + '/vendor/three.module.min.js').href);
const { Cast } = await load('js/cast.js'), { StreetCam, installStreet } = await load('js/streetcam.js');
let n = 0; const pass = (name) => { n++; console.log('PASS ' + name); };
const NEW = ['js/atelier.js', 'js/atelierkit.js', 'js/ateliershell.js', 'js/cast.js', 'js/foley.js', 'js/landscape.js', 'js/streetcam.js'];

// ---- 1. isolation: none of the new modules can reach money, saves, the simulation's dice or the save system
{
  for (const f of NEW) {
    const src = read(f), imports = [...src.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
    for (const i of imports) assert.ok(['three', './data.js', './premium.js', './premiumtex.js', ...NEW.map((q) => './' + q.slice(3)), './townview.js'].includes(i), f + ' imports ' + i);
    for (const bad of ['Math.random', 'localStorage', 'sessionStorage', 'indexedDB', '.cash', 'sim.rnd', '.step()', 'saveJSON', 'fetch(', 'speed =']) if (!(f === 'js/foley.js' && bad === 'speed =')) assert.ok(!src.includes(bad), f + ' must not use ' + bad);
  }
  const main = read('js/main.js'); assert.ok(/^import .*'\.\/atelier\.js';$/m.test(main), 'one import line turns the layer on');
  pass('new presentation modules import only presentation code and never touch money, saves, randomness or time');
}

// ---- 2. the property keeps its original black fence, and the lift is heard where one exists
{
  const r = read('js/render.js'), at = read('js/atelier.js') + read('js/landscape.js') + read('js/ateliershell.js');
  assert.ok(r.includes('buildFence() {')); assert.ok(!/buildFence|fenceBlack|m\.chain\b/.test(at), 'the new layer neither replaces nor recolours the fence');
  const lofts = makeScenario('freightlift'); assert.equal(lofts.objs('elev').length, 0); assert.ok(lofts.objs('elevator').length > 0);
  assert.ok(!read('js/main.js').includes("objs('elev')"), 'the lift cue looks up a type that exists');
  pass('original black fence untouched; lift sound looks up the real lift');
}

// ---- 3. people: finite sculpted bodies, and planted feet and carrying hands that hold their place
{
  const sim = makeCedarCreek(), s = sim.s, before = JSON.stringify(s), box = new THREE.BoxGeometry(1, 1, 1), mat = new THREE.MeshStandardMaterial();
  const yard = { parts: new Map([['Parcel', box], ['Brush', box]]), cloth: mat, live: new Map(), rig() { throw Error('person expected'); }, pose() {} };
  const r = { sim, geo: { disc: box, box, cyl: box }, mat: { contactShadow: mat, darkMetal: mat, metal: mat }, fpCam: null, rainK: 0 }, cast = new Cast({ vehicles: { yard }, r });
  const looks = new Set(); let worst = 0, strikes = 0;
  for (let id = 1; id <= 24; id++) {
    const a = { id: id * 37, kind: id % 6 ? 'cust' : 'staff', role: id % 6 ? null : 'porter', st: 'walk', x: 4, y: 4, f: 0, wait: 0 }, g = yard.rig('person', a, s); looks.add(g.L.key);
    for (const k of ['position', 'normal', 'color']) for (const v of g.mesh.geometry.attributes[k].array) assert.ok(Number.isFinite(v), 'finite ' + k);
    const W = g.mesh.geometry.attributes.skinWeight; for (let i = 0; i < W.count; i++) assert.ok(Math.abs(W.getX(i) + W.getY(i) + W.getZ(i) + W.getW(i) - 1) < 1e-3, 'skin weights sum to one');
    // walk a straight line at an even pace and follow the lower foot in world space
    const foot = [g.bones.find((b) => /footL/i.test(b.name)), g.bones.find((b) => /footR/i.test(b.name))]; assert.ok(foot[0] && foot[1]); const p = new THREE.Vector3(), was = [null, null]; g.blend = 1; g.elapsed = 0;
    const dt = 1 / 60, v = 1.2; for (let i = 0; i < 240; i++) {
      g.travel += v * dt; g.root.position.x = g.travel; cast.yard.pose(g, a, false, i * dt, false, dt, 1); g.root.updateMatrixWorld(true); if (g.step) strikes++;
      foot.forEach((b, k) => { b.getWorldPosition(p); assert.ok(Number.isFinite(p.x + p.y + p.z)); const ph = (g.phase + k * 0.5) % 1, planted = ph > 0.02 && ph < 0.30; if (i > 90 && planted && was[k]) worst = Math.max(worst, Math.abs(p.x - was[k]) / (v * dt)); was[k] = planted ? p.x : null; });
    }
  }
  assert.ok(looks.size >= 12, 'varied people: ' + looks.size); assert.ok(strikes > 200, 'heel strikes ' + strikes); assert.ok(worst < 0.15, 'a planted foot keeps still at an even pace: ' + worst.toFixed(3));
  const a = { id: 5, kind: 'cust', st: 'walk', carry: true, x: 4, y: 4, f: 0, wait: 0 }, g = yard.rig('person', a, s), h = new THREE.Vector3(); g.blend = 1; g.elapsed = 0; for (let i = 0; i < 180; i++) { g.travel += 0.02; cast.yard.pose(g, a, false, i / 60, false, 1 / 60, 1); }
  g.root.updateMatrixWorld(true); assert.ok(g.box.visible); for (const b of g.bones.filter((q) => /hand/i.test(q.name))) { b.getWorldPosition(h); assert.ok(h.distanceTo(g.box.getWorldPosition(new THREE.Vector3())) < 0.16, 'hands stay on the parcel: ' + h.distanceTo(g.box.getWorldPosition(new THREE.Vector3())).toFixed(3)); }
  assert.equal(JSON.stringify(s), before, 'posing people changes nothing in the simulation'); pass(`people: ${looks.size} looks, finite skinned bodies, planted feet and hands on the load; simulation unchanged`);
}

// ---- 4. street-level camera: always in sight of the person, never inside a wall, hands the old view back
{
  const sim = makeScenario('freightlift'), s = sim.s, D = sim.D; globalThis.document = { body: { classList: { add() {}, remove() {} } } };
  const veh = new Map(), rend = { premium: { vehicles: { yard: { live: new Map() } } }, pool: { veh, ppl: new Map() }, anim: [], aspect: 0.6, view: 'ext', center: new THREE.Vector3(5, 0, 6), zoom: 1.7, rot: 2, azimuth: 0.4, targetAz: 0.4, camElev: 0.9, fpCam: null, setFpSigns() {}, applyFpView(f) { this.view = f; }, setView(v) { this.view = v; }, updateCamera() {}, zoomBy() {}, doubleTapZoom() {} };
  const game = { sim, rend, ui: { openHub() {} }, showcase: { mode: 'follow', renderFollow() {}, stopFollow() { street.stop(); this.mode = null; } } }, street = installStreet(game); assert.ok(street instanceof StreetCam);
  const saved = JSON.stringify([rend.view, rend.zoom, rend.rot, rend.azimuth, rend.camElev]), ag = { id: 991, st: 'walk', hidden: false, kind: 'cust', f: 1 }; const agents = s.agents; s.agents = [ag]; const before = JSON.stringify(s);
  // walk every corridor cell of the upper floor in one connected route
  const cells = []; for (let i = 0; i < s.W * s.H; i++) if (D.walk[1]?.[i] && D.shellAt[i]) cells.push(i); assert.ok(cells.length > 8); const seen = new Set([cells[0]]), route = [cells[0]], go = (c) => { for (const q of [c + 1, c - 1, c + s.W, c - s.W]) if (cells.includes(q) && !seen.has(q)) { seen.add(q); route.push(q); go(q); route.push(c); } }; go(cells[0]);
  assert.ok(street.start()); let frames = 0, close = 0; const at = (i) => [i % s.W + 0.5, Math.floor(i / s.W) + 0.5];
  for (let k = 1; k < Math.min(route.length, 90); k++) { const [x0, z0] = at(route[k - 1]), [x1, z1] = at(route[k]); for (let t = 0; t < 20; t++) { const x = x0 + (x1 - x0) * t / 20, z = z0 + (z1 - z0) * t / 20; street.update(1 / 24, { x, z, y: FLOOR_H }, 991); const C = street.cam.position, i = Math.floor(C.z) * s.W + Math.floor(C.x), d = Math.hypot(C.x - x, C.z - z); frames++; assert.ok(Number.isFinite(C.x + C.y + C.z)); assert.ok(!D.unitAt[1][i] && D.shellAt[i], `camera inside a unit or outside the building at ${C.x.toFixed(2)},${C.z.toFixed(2)}`); assert.ok(street.clear(1, x, z, Math.atan2(C.z - z, C.x - x), d) > d - 0.1, 'line of sight'); if (d < 0.5) close++; } }
  assert.ok(close / frames < 0.06, `rarely crowded: ${close}/${frames}`);
  street.drag(40, 10); street.pinch(1.4); street.stop(); assert.equal(rend.fpCam, null); assert.equal(JSON.stringify([rend.view, rend.zoom, rend.rot, rend.azimuth, rend.camElev]), saved, 'the overhead view returns exactly as it was');
  game.showcase.mode = 'follow'; street.start(); rend.setView('ext'); assert.equal(street.on, false, 'choosing a floor ends it'); assert.equal(JSON.stringify(s), before, 'following someone changes nothing in the simulation'); s.agents = agents;
  pass(`street camera: ${frames} corridor frames in sight and out of the walls; overhead view restored; simulation unchanged`);
}

// ---- 5. sound follows motion: starts when a curtain moves, lands when it stops, silent when muted, still or away
{
  class P { constructor() { this.value = 0; } setTargetAtTime(v) { this.value = v; } setValueAtTime(v) { this.value = v; } }
  class N { constructor() { this.gain = new P(); this.frequency = new P(); this.Q = new P(); this.pan = new P(); } connect() {} disconnect() {} start() {} stop() {} }
  const ctx = { state: 'running', currentTime: 0, createBufferSource: () => new N(), createBiquadFilter: () => new N(), createGain: () => new N(), createStereoPanner: () => new N(), createOscillator: () => new N() };
  const played = [], audio = { ctx, sources: new Set(), sfx: new N(), out: new N(), noiseBuf: {}, noise: (...a) => played.push(a), tone: (...a) => played.push(a) }, o = { id: 7, x: 5, y: 5, w: 1, h: 1, f: 0, dir: [0, 1] }, door = { o, f: 0, hd: 1, n: 8, A: { mesh: { scale: { y: 1 } } } };
  const sim = makeCedarCreek(), rend = { premium: { refined: true, doors: [door], cues: [] }, pool: { veh: new Map() }, anim: [], center: new THREE.Vector3(5.5, 0, 6), frustum: 6, zoom: 1, azimuth: 0, floorVisible: () => true }, F = new Foley(audio, rend, () => sim); F.log = [];
  for (const k of ['rollup', 'gate', 'vehArrive', 'elev']) assert.ok(F.covers(k)); for (const k of ['rent', 'click', 'thunder', 'door']) assert.ok(!F.covers(k)); rend.premium.refined = false; assert.ok(!F.covers('rollup')); rend.premium.refined = true;
  const run = (n, fn, opt) => { for (let i = 0; i < n; i++) { fn?.(i); ctx.currentTime += 1 / 60; F.update(1 / 60, opt); } }, gain = () => F.voices.get('door')?.g.gain.value || 0, realTimer = globalThis.setTimeout; globalThis.setTimeout = () => 0;
  run(10); assert.equal(F.log.length, 0); assert.equal(gain(), 0, 'nothing moving, nothing heard'); run(30, () => { door.A.mesh.scale.y -= 0.03; }); assert.equal(F.log.filter((e) => e.kind === 'door-start').length, 1); assert.ok(gain() > 0.01, 'the rumble follows the curtain'); run(2); assert.equal(F.log.filter((e) => e.kind === 'door-stop').length, 1); assert.equal(gain(), 0, 'and ends with it');
  const count = played.length; run(20, () => { door.A.mesh.scale.y = Math.min(1, door.A.mesh.scale.y + 0.03); }, { live: false }); assert.equal(gain(), 0, 'paused or hidden: silent'); assert.equal(played.length, count); ctx.state = 'suspended'; run(10, () => { door.A.mesh.scale.y -= 0.03; }); assert.equal(played.length, count, 'suspended audio: silent'); globalThis.setTimeout = realTimer;
  assert.ok(read('js/audio.js').includes('foley?.covers(k)')); pass('sound: tied to drawn door motion, one start and one stop, silent when still, paused or suspended');
}
assert.equal(n, 5); console.log('ALL 5 ATELIER CHECKS PASSED');
