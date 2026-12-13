import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
import './mg0789_maint_shim.mjs'; // MG-HUB-4: this comparison predates MG-07/08/09 maintenance; only those changes are switched off (proof: tmghub4_shim; feature: tmghub4_maint)
import {useHistoricalDemand} from './gp01_legacy_demand.mjs';
import { behaviorJSON } from './fo1-behavior.mjs';
// Office Retail A3 (Rev 1.3 §5, §7, D13, D17; Q-8): the visible shop. Sales-floor placement with only physical
// rules (door landing, one-cell aisle, staff route, footprint, walls), shelf/stack fill, window stack, SUPPLIES
// sign, counter cartons, delivery van, people at the counter, checkout feedback and the Shop screen. Presentation
// must not change the simulation: with no shop the game is identical to A2 13e7030, and with a shop drawing it every
// minute changes nothing (A4 re-based this check, since A4 changes retail on purpose). Native Node: simulation, production save code and the production renderer's scene graph
// (GPU/Canvas stubbed). Rendered phone checks are separate; physical Safari is not tested.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Sim, fmtTime } from '../../js/sim.js';
import { withoutLeaseStart } from './mg01_lease_start_shim.mjs'; withoutLeaseStart(Sim); // MG-HUB-2T: parent comparisons predate the lease start day recorded on move-out closes (tested in tmghub2t_lease)
import { withoutAdminRecords } from './ocs07a_legacy_shim.mjs'; // OCS-07A: automatic 0-minute records are the only delta here
import { instantDetection } from './ocs07b_legacy_shim.mjs'; // OCS-07B: these oracles predate walk detection
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H } from '../../js/data.js';
import { makeScenario, makeSandbox, SCENARIOS, modeLabel, sandboxName } from '../../js/scenarios.js';
import { makeMaple, makeEmptyLot } from '../../js/maple.js';
import * as R from '../../js/retail.js';
import * as V from '../../js/retailvisits.js';
import { officeFrame, checkLayout, autoPlace, fixedCells, fxCells } from '../../js/shopfloor.js';
import { shopModalHtml, shopClick } from '../../js/shopui.js';
import { slLayout, emptyLot, build, idle } from './sl1_fixtures.mjs';
import { withoutDailyOps } from './gp08_legacy_shim.mjs';
import { withoutGp11 } from './gp11_legacy_shim.mjs'; // GP-11: parent comparisons predate floor-sensitive pricing and the monthly money review

const PARENT = process.argv[2];
assert.ok(PARENT, 'usage: node tests/headless/tretail_a3.mjs <export of A2 13e7030>');
let n = 0; const test = async (name, f) => { await f(); console.log('PASS ' + name); n++; };
const warnings = []; const warn0 = console.warn; console.warn = (...a) => warnings.push(a.join(' '));
const { loadRenderer } = await import('../performance/renderer-fixture.mjs');
const Renderer = await loadRenderer();
console.warn = warn0;

function harnessFor(root, mods) {
  const main = readFileSync(root + '/js/main.js', 'utf8');
  const context = vm.createContext({ Sim: mods.Sim, SCENARIOS: mods.SCENARIOS, Audio: class {}, fmtTime: mods.fmtTime, modeLabel: mods.modeLabel, sandboxName: mods.sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, BUILD: { name: 'test' }, localsave: { ok: false }, savearchive: {}, cloud: { ok: false },
    CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, console: { warn() {} } });
  vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', context);
  return (sim) => { const g = context.game; g.sim = sim; g.company = { props: [{ name: 'Lot', sim }], active: 0, feed: [] }; return g; };
}
const here = harnessFor('.', { Sim, SCENARIOS, fmtTime, modeLabel, sandboxName });
const reload = async (sim) => { const g = here(sim); const p = await g.prepareLoad(await g.saveCode()); assert.equal(p.ok, true, p.reason); return p.company.props[p.company.active].sim; };
const J = (x) => JSON.stringify(x).replace(/’/g, "'");
const step = (sim) => { sim.step(); sim.events.length = 0; };
const run = (sim, mins, each) => { for (let i = 0; i < mins; i++) { step(sim); each?.(sim); } };
const scene = (sim) => { const r = new Renderer({ clientWidth: 390, clientHeight: 844 }, sim); r.rebuildStatic(); return r; };
function fill(sim) { // test-only stocking at wholesale cost (inventory accounting stays consistent)
  const sh = sim.s.shop;
  for (const f of sh.fx) for (const id of Object.keys(f.alloc)) { const add = f.alloc[id] - (f.stock[id] || 0); if (add > 0) { f.stock[id] = f.alloc[id]; const v = Math.round(add * R.wholesaleC(sim, id)); sh.valC[id] += v; sh.tot.buyC += v; } }
}
function setupShop(sim) {
  assert.equal(sim.dispatch({ type: 'shop', op: 'setup' }).ok, true); const sh = sim.s.shop; sim.s.cash += 30000;
  for (const line of ['boxS', 'boxL']) { const r = sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line }); assert.equal(r.ok, true, r.msg); }
  return sh;
}
// A plain office with its door facing each way, built through ordinary build actions on an empty lot.
function dirLot(rot) {
  const sim = emptyLot(); build(sim, 'walk', { x: 15, y: 11 }, { x: 26, y: 22 }); idle(sim);
  build(sim, 'office', { x: 18, y: 14 }, undefined, { rotation: rot }); idle(sim);
  return sim;
}
// Every legal door of a 5x4 footprint (both rotations), each cell along each side (as in toffice_fitout).
const CONFIGS = [];
for (const [w, h] of [[5, 4], [4, 5]]) for (const dir of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
  const ox = 10, oy = 10, len = dir[0] ? h : w;
  for (let k = 0; k < len; k++) CONFIGS.push({ type: 'office', x: ox, y: oy, w, h, f: 0, door: { dir, x: dir[0] ? (dir[0] > 0 ? ox + w : ox - 1) : ox + k, y: dir[1] ? (dir[1] > 0 ? oy + h : oy - 1) : oy + k } });
}
const startFx = () => [{ id: 1, kind: 'window', name: 'Window display' }, { id: 2, kind: 'rack', name: 'Supply wall' }, { id: 3, kind: 'endcap', name: 'Endcap' }, { id: 4, kind: 'peg', name: 'Lock peg bar' }];

await test('isolation: no shop set up, every mode (and the tutorial) runs 10 days byte-identical to A2 13e7030', async () => {
  const P = { ...(await import(PARENT + '/js/scenarios.js')), ...(await import(PARENT + '/js/maple.js')) };
  const LOCAL = { makeScenario, makeSandbox, makeMaple, makeEmptyLot };
  const careerM = (M) => { const s = M.makeMaple(); s.dispatch({ type: 'tutSkip' }); return s; };
  const MODES = [['Tutorial', (M) => M.makeMaple()], ['Career', careerM], ['Sandbox business', (M) => M.makeSandbox({ start: 'starter', cash: 100000 })],
    ['Free Build', (M) => M.makeSandbox({ kind: 'free', start: 'starter' })], ['Creative lot', (M) => M.makeEmptyLot({ creative: true })],
    ...Object.keys(SCENARIOS).map((id) => ['Scenario ' + id, (M) => M.makeScenario(id, 11)])];
  const restoreAdmin = withoutAdminRecords(Sim), restoreWalk = instantDetection(Sim), restoreOps = withoutDailyOps(Sim), restoreGp11 = withoutGp11(Sim); /* GP-08: only the parent comparisons below predate daily operations */
  try { for (const [name, mk] of MODES) {
    const a = useHistoricalDemand(mk(LOCAL)), b = mk(P); a.s.speed = 1; b.s.speed = 1;
    for (let i = 0; i < 10 * MIN_PER_DAY; i++) { a.step(); a.events.length = 0; b.step(); b.events.length = 0; }
    assert.equal(a.s.shop, undefined); assert.equal(behaviorJSON(a.s), behaviorJSON(b.s), name);
  } } finally { restoreAdmin(); restoreWalk(); restoreOps(); restoreGp11(); }
});

// A4 changed the retail simulation on purpose (staffing, supplier-call time), so this group no longer compares with
// A2. It keeps the A3 property it guarded: drawing the shop never changes the game. The same run with the shop
// presentation updated every game minute (fixtures, stock, figures, fit-out) matches the run without it.
await test('presentation only: with a shop, 8 days at a public and a frontage office are identical with and without the shop drawn every minute', async () => {
  const lotOf = () => { const x = makeSandbox({ kind: 'business' }); x.s.tut = { on: false, done: true }; x.ensure(); return x; };
  for (const [name, mk] of [['public office', () => slLayout({ L: 22, gx: 22, gates: 1, staff: 'backed', sim: lotOf() })], ['frontage office', () => makeScenario('ratereset', 12)]]) {
    const a = mk(), b = mk();
    for (const x of [a, b]) { if (name === 'public office') assert.ok(x.dispatch({ type: 'open' }).ok); run(x, 2 * MIN_PER_DAY); setupShop(x); }
    const r = scene(a); let drawn = 0;
    for (let i = 0; i < 8 * MIN_PER_DAY; i++) {
      step(a); step(b); if (a.mod === 7 * 60) { fill(a); fill(b); }
      r.shopView.update(); const fig = r.shopView.figures(); r.shopView.syncFitout(); drawn += fig.pos.size;
    }
    assert.ok(a.s.shop.tot.revC > 0, `${name}: there were sales`); assert.ok(drawn > 0, `${name}: people were drawn`);
    assert.ok(a.s.shop.fx.every((f) => f.at), `${name}: every fixture is on the floor`);
    assert.equal(J(a.s), J(b.s), name);
    assert.deepEqual(R.audit(a), []);
  }
});

await test('placement rules: every door configuration places the starting layout; only door landing, aisle, staff route, bench, footprint and walls refuse', async () => {
  for (const o of [...CONFIGS, ...CONFIGS.slice(0, 9).map((c) => ({ ...c, staffDoor: { x: c.x + 1, y: c.y, dir: [0, -1] } }))]) {
    const F = officeFrame(o), fx = startFx();
    for (const f of fx) { f.at = autoPlace(F, fx, f); assert.ok(f.at, `${JSON.stringify(o.door)} ${f.kind}`); }
    const L = checkLayout(F, fx); assert.ok(L.ok, L.msg); assert.ok(L.path.length >= 2);
    const fix = fixedCells(F), K = (j) => [Math.floor(j / F.C), j % F.C];
    const tryAt = (kind, r, c, rot = 0) => checkLayout(F, [...fx, { id: 99, kind, name: 'Test', at: { r, c, rot } }]);
    const door = [...fix.keep].find((j) => !fix.staff.includes(j)); if (door != null) assert.match(tryAt('floor', ...K(door)).msg, /door landing/);
    assert.match(tryAt('floor', ...K([...fix.furniture][0])).msg, /bench/);
    assert.match(tryAt('floor', ...K(fix.staff[fix.staff.length - 1])).msg, /staff route/);
    assert.match(tryAt('floor', F.R, 0).msg, /sales floor/);
    assert.match(tryAt('floor', fx[0].at.r, fx[0].at.c).msg, /overlaps/);
    let rack = null; for (let r = 1; r < F.R - 1 && !rack; r++) for (let c = 2; c < F.C - 2 && !rack; c++) { const x = tryAt('rack', r, c); if (x.msg && /against a wall/.test(x.msg)) rack = x; }
    assert.ok(rack, 'a wall rack away from the walls is refused');
    // crowded but compliant: keep adding box stacks until no compliant square is left; the layout stays valid
    let added = 0; for (; added < 60; added++) { const f = { id: 100 + added, kind: 'floor', name: 'Stack' }; f.at = autoPlace(F, fx, f); if (!f.at) break; fx.push(f); }
    assert.ok(added >= 4, `room for several stacks (${added})`); assert.ok(checkLayout(F, fx).ok);
    // any free square that would cut the aisle is refused with the aisle message
    const cut = L.path.map((p) => [Math.round(p.u / 0.5) - 1, Math.round((p.v + F.hl) / 0.5) - 1]).some(([r, c]) => [[0, 0], [1, 0], [0, 1], [1, 1]].some(([dr, dc]) => { const x = tryAt('floor', r + dr, c + dc); return x.msg && /aisle|door landing|staff/.test(x.msg); }));
    assert.ok(cut);
  }
});

await test('player placement: move, turn, add until full and remove through shop actions; no game time; stock and money conserved', async () => {
  const sim = slLayout({ L: 22, gx: 22, gates: 1, staff: 'backed' }); assert.ok(sim.dispatch({ type: 'open' }).ok); const s = sim.s;
  const sh = setupShop(sim); fill(sim); const t0 = s.t, cash0 = s.cash, inv0 = R.inventoryC(sh), F = R.shopFloor(s);
  const stack = sh.fx.find((f) => f.kind === 'floor'), before = { ...stack.at };
  let moved = null;
  for (let r = 0; r < F.R && !moved; r++) for (let c = 0; c < F.C && !moved; c++) { const x = sim.dispatch({ type: 'shop', op: 'place', fx: stack.id, r, c, rot: 0 }); if (x.ok && (r !== before.r || c !== before.c)) moved = { r, c }; }
  const cur = (f) => sh.fx.find((x) => x.id === f.id); // layout actions replace the fixture list (all-or-nothing)
  assert.ok(moved, 'the stack moved to another compliant square'); assert.deepEqual(cur(stack).at, { ...moved, rot: 0 });
  const bad = sim.dispatch({ type: 'shop', op: 'place', fx: stack.id, r: 0, c: fixedCells(F).door[0], rot: 0 });
  assert.equal(bad.ok, false); assert.match(bad.msg, /door landing|aisle/); assert.deepEqual(cur(stack).at, { ...moved, rot: 0 }, 'refused move leaves the layout');
  const endcap = sh.fx.find((f) => f.kind === 'endcap'), e0 = { ...endcap.at };
  const turn = sim.dispatch({ type: 'shop', op: 'place', fx: endcap.id, r: e0.r, c: e0.c, rot: e0.rot ? 0 : 1 });
  if (turn.ok) assert.equal(cur(endcap).at.rot, e0.rot ? 0 : 1); else assert.ok(turn.msg);
  let k = 0; for (; k < 80; k++) { const r = sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxM' }); if (!r.ok) { assert.match(r.msg, /No room on the sales floor/); break; } }
  assert.ok(k >= 1 && k < 80, `added ${k} stacks until the floor was full`);
  assert.ok(checkLayout(F, sh.fx).ok);
  const rm = sim.dispatch({ type: 'shop', op: 'removeFixture', fx: stack.id }); assert.equal(rm.ok, true, rm.msg);
  assert.equal(s.t, t0, 'no game time'); assert.equal(s.cash, cash0); assert.equal(R.inventoryC(sh), inv0); assert.deepEqual(R.audit(sim), []);
});

await test('save/load: positions reload exactly; an A2-era shop without positions and a rebuilt office are placed again validly', async () => {
  const sim = slLayout({ L: 22, gx: 22, gates: 1, staff: 'backed' }); assert.ok(sim.dispatch({ type: 'open' }).ok);
  const sh = setupShop(sim); run(sim, MIN_PER_DAY);
  const b = await reload(sim); assert.equal(J(b.s.shop.fx), J(sh.fx)); assert.equal(b.s.shop.floorKey, sh.floorKey);
  const old = JSON.parse(JSON.stringify(sim.s)); delete old.shop.floorKey; for (const f of old.shop.fx) delete f.at;
  const legacy = new Sim(old); legacy.ensure(); R.normalizeShop(legacy.s);
  assert.ok(legacy.s.shop.fx.every((f) => f.at), 'A2-era fixtures get positions'); assert.ok(checkLayout(R.shopFloor(legacy.s), legacy.s.shop.fx).ok);
  assert.equal(J(legacy.s.shop.fx.map((f) => f.at)), J(sh.fx.map((f) => f.at)), 'placement is deterministic');
  sh.floorKey = 'office-rebuilt'; sh.fx[0].at = { r: 99, c: 99, rot: 0 }; assert.equal(R.syncFloor(sim.s), true);
  assert.ok(checkLayout(R.shopFloor(sim.s), sh.fx).ok); assert.deepEqual(R.audit(sim), []);
});

// ---------------------------------------------------------------- renderer (production scene graph, GPU stubbed)
const partsOf = (r) => r.shopView.g.children.filter((m) => m.userData.shopPart);
const local = (F, p) => { const dx = p.x - F.cx, dz = p.z - F.cz; return { u: F.D / 2 - (dx * F.f[0] + dz * F.f[1]), v: dx * F.sd[0] + dz * F.sd[1] }; };

await test('Q-8 scene, four door directions: fixtures sit on the sales floor below the walls; stock, window, sign, cartons and van follow the shop', async () => {
  for (let rot = 0; rot < 4; rot++) {
    const sim = dirLot(rot), s = sim.s; s.speed = 0;
    const r0 = scene(sim), merch0 = [...r0.openHouse.batches.values()].flatMap((b) => b.parts).filter((p) => p.merch);
    assert.ok(merch0.length > 10, 'the decorative fit-out exists without a shop'); assert.equal(partsOf(r0).length, 0, 'nothing drawn without a shop');
    const sh = setupShop(sim), state = J(s), r = scene(sim), F = R.shopFloor(s);
    const dirs = new Set(); dirs.add(F.f.join(','));
    const empty = partsOf(r).length;
    for (const m of partsOf(r).filter((m) => !m.userData.counterCarton)) {
      const p = local(F, m.position), half = Math.max(m.scale.x, m.scale.z) / 2;
      assert.ok(p.u > -1e-6 && p.u < F.cf + 1e-6, `rot ${rot}: on the sales floor (u ${p.u.toFixed(2)})`);
      assert.ok(Math.abs(p.v) <= F.hl + 1e-6, `rot ${rot}: inside the footprint`);
      assert.ok(m.position.y + m.scale.y / 2 <= 1.7, `rot ${rot}: below the wall`); void half;
    }
    const hidden = [...r.openHouse.batches.values()].every((b) => b.parts.every((p, i) => { if (!p.merch) return true; b.mesh.getMatrixAt(i, r.openHouse.matrix); return r.openHouse.matrix.elements[0] === 0; }));
    assert.ok(hidden, 'the decorative merchandise gives way to the real fixtures');
    fill(sim); r.shopView.update(); const full = partsOf(r).length; assert.ok(full > empty + 10, `stock shows (${empty} -> ${full})`);
    const win = sh.fx.find((f) => f.kind === 'window'), keep = { ...win.stock }; win.stock = { boxM: Math.round(win.alloc.boxM / 2) }; r.shopView.update(); const half = partsOf(r).length; win.stock = keep;
    assert.ok(half < full, 'the window stack shrinks with its stock');
    const signs = () => r.shopView.g.children.filter((m) => m.userData.suppliesSign).length;
    r.shopView.update(); assert.equal(signs(), 1, 'SUPPLIES sign while the shop is On');
    sim.dispatch({ type: 'shop', op: 'on', v: false }); r.shopView.update(); assert.equal(signs(), 0, 'no sign while Off'); sim.dispatch({ type: 'shop', op: 'on', v: true });
    // a real delivery: cartons on the counter until received, the van for 25 minutes
    for (const f of sh.fx) f.stock = {}; sh.valC = Object.fromEntries(R.LINE_IDS.map((id) => [id, 0])); sh.tot.buyC = sh.tot.cogsC; for (const id of R.LINE_IDS) sh.back[id] = 0;
    s.cash += 5000; const o = sim.dispatch({ type: 'shop', op: 'order', lines: { tape: 1 } }); assert.equal(o.ok, true, o.msg);
    let k = 0; for (; k < 3 * MIN_PER_DAY && !sh.dock.length; k++) step(sim);
    assert.ok(sh.dock.length, 'delivered'); r.shopView.update();
    assert.ok(partsOf(r).some((m) => m.userData.counterCarton), 'cartons on the counter');
    assert.ok(r.shopView.van?.visible, 'van parked'); const vl = r.shopView.van.position;
    assert.ok(Math.hypot(vl.x - F.cx, vl.z - F.cz) < 16, 'van near the office');
    run(sim, 30); r.shopView.update(); assert.ok(!r.shopView.van.visible, 'van gone after 25 minutes');
    let j = 0; for (; j < MIN_PER_DAY && sh.dock.length; j++) step(sim);
    r.shopView.update(); assert.ok(!partsOf(r).some((m) => m.userData.counterCarton), 'cartons gone once received');
    void state;
  }
});

await test('Q-8 people, four door directions: line inside the office along the aisle, the served customer at the counter, staff behind it, "+N waiting" beyond 3', async () => {
  for (let rot = 0; rot < 4; rot++) {
    const sim = dirLot(rot), s = sim.s; s.speed = 0; const sh = setupShop(sim); fill(sim);
    const r = scene(sim), F = R.shopFloor(s), occ = new Set(); for (const f of sh.fx) for (const [a, b] of fxCells(F, f)) occ.add(a * F.C + b);
    const owner = s.staff.find((x) => x.role === 'owner'), oa = s.agents.find((a) => a.kind === 'staff' && a.sid === owner.id); oa.st = 'office'; oa.hidden = true;
    const mk = (extra) => { const ag = { id: sim.id(), kind: 'cust', vt: 'shop', retail: true, ev: 'walkin', need: { tape: 1 }, stops: [{ k: 'office' }], stop: 0, st: 'office', hidden: true, f: 0, x: 1, y: 1, serveT: 0, exp: { office: 10 }, recorded: true, ...extra }; s.agents.push(ag); s.officeQ.push(ag.id); return ag; };
    const served = mk({ serveT: 4, serveBy: owner.id }), waiting = [1, 2, 3, 4, 5].map(() => mk({})), browsing = mk({ exp: { office: 0 } });
    const state = J(s), fig = r.shopView.figures(); assert.equal(J(s), state, 'reading figures writes no state');
    const at = (a) => local(F, fig.pos.get(a.id));
    const sv = at(served); assert.ok(sv.u > F.cf - .5 && sv.u < F.cf + 1e-6 && sv.v >= F.c0 - 1e-6 && sv.v <= F.c1 + 1e-6, 'served customer at the counter front');
    const st = at(oa); assert.ok(st.u > F.cf && st.u < F.D, 'server behind the counter');
    const shown = waiting.filter((a) => fig.pos.has(a.id)); assert.equal(shown.length, 3); assert.equal(fig.extra, 2);
    assert.equal(r.shopView.chip?.userData.waitingChip, 2, '"+2 waiting" chip');
    for (const a of [...shown, browsing]) {
      const p = at(a); assert.ok(p.u > 0 && p.u < F.cf && Math.abs(p.v) < F.hl, 'inside the sales floor');
      const cell = Math.floor(p.u / .5) * F.C + Math.floor((p.v + F.hl) / .5); assert.ok(!occ.has(cell), 'standing on free floor, not in a fixture');
    }
    const b = at(browsing), rack = sh.fx.filter((f) => f.alloc.tape).map((f) => fxCells(F, f)).flat();
    assert.ok(rack.some(([rr, cc]) => Math.abs(rr * .5 + .25 - b.u) + Math.abs(cc * .5 - F.hl + .25 - b.v) <= 1.01), 'browsing beside a fixture with tape');
    // the renderer draws them (hidden agents in the office get a figure) and the chip clears when the line is short
    r.updateDynamic(0.016); for (const a of [served, ...shown, browsing, oa]) assert.ok(r.pool.ppl.has(a.id), 'figure drawn');
    for (const a of waiting.slice(2)) { s.officeQ = s.officeQ.filter((x) => x !== a.id); s.agents = s.agents.filter((x) => x !== a); }
    const fig2 = r.shopView.figures(); assert.equal(fig2.extra, 0); assert.equal(r.shopView.chip, null);
  }
});

await test('checkout feedback: a real checkout sets the carried box and one till event; no sale, no event; stock-out, price and wait thoughts', async () => {
  const sim = slLayout({ L: 22, gx: 22, gates: 1, staff: 'backed' }); assert.ok(sim.dispatch({ type: 'open' }).ok); const s = sim.s;
  const sh = setupShop(sim); fill(sim); for (const id of R.LINE_IDS) sh.price[id] = Math.round(R.refC(sim, id) * 0.5);
  let sales = 0, bought = 0, revC = 0; const seen = new Set();
  for (let i = 0; i < 6 * MIN_PER_DAY; i++) { const r0 = sh.tot.revC; sim.step(); for (const e of sim.events) if (e.type === 'sale') { sales++; revC += e.revC; } sim.events.length = 0; if (sim.mod === 7 * 60) fill(sim); for (const a of s.agents) if (a.bought && !seen.has(a.id)) { seen.add(a.id); bought++; } void r0; }
  assert.ok(sales > 0, 'sales happened'); assert.equal(revC, sh.tot.revC, 'one till event per committed sale, matching revenue');
  assert.ok(bought > 0 && bought <= sales, 'buyers carry their purchase out');
  const ag = { id: 1, need: {}, exp: {} }; const em0 = sim.events.length; const r = V.commitCheckout(sim, ag); assert.equal(r, null); assert.equal(sim.events.length, em0, 'no plan, no event');
  const ui = readFileSync('js/ui.js', 'utf8'), au = readFileSync('js/audio.js', 'utf8');
  assert.match(ui, /case 'sale': this\.sfx\('kaching'\)/); assert.match(au, /case 'kaching':/);
  const vis = readFileSync('js/retailvisits.js', 'utf8'); for (const t of ["Line's too long.", "I'll try the hardware store.", 'No ${']) assert.ok(vis.includes(t), t);
});

await test('Shop screen on a phone: one-line summary, one row of tabs, a tappable floor plan that moves fixtures; Pause holds', async () => {
  const sim = dirLot(2), s = sim.s; s.speed = 0; const sh = setupShop(sim), F = R.shopFloor(s), t0 = s.t;
  const ui = { sim, shopTab: 'displays', shopSel: null, showShop() {}, sfx() {}, do: (a) => sim.dispatch(a), $: () => ({ querySelector: () => null }), renderSheet() {} };
  const html = shopModalHtml(ui, sim, 'x');
  assert.match(html, /class="shop-head"/); assert.match(html, /<details class="shop-more"><summary>All shop figures<\/summary>/);
  assert.match(html, /<nav class="shop-tabs row" aria-label="Shop sections">/, 'tabs on one scrolling row');
  const cells = html.match(/data-a="shopCell"/g) || []; assert.equal(cells.length, F.R * F.C);
  assert.match(html, /shop-plan-edge">Counter<\/div>/); assert.match(html, /shop-plan-edge">Door<\/div>/);
  assert.match(html, /aria-label="Door landing: keep clear"/); assert.match(html, /aria-label="Staff route: keep clear"/);
  const stack = sh.fx.find((f) => f.kind === 'floor'), [r0, c0] = fxCells(F, stack)[0];
  shopClick(ui, 'shopCell', { dataset: { r: String(r0), c: String(c0) } }); assert.equal(ui.shopSel, stack.id, 'tap selects');
  let dest = null; const occ = new Set(sh.fx.flatMap((f) => fxCells(F, f).map(([a, b]) => a * F.C + b)));
  for (let r = 0; r < F.R && !dest; r++) for (let c = 0; c < F.C && !dest; c++) if (!occ.has(r * F.C + c) && checkLayout(F, sh.fx.map((f) => f === stack ? { ...f, at: { r, c, rot: 0 } } : f)).ok && (r !== r0 || c !== c0)) dest = [r, c];
  shopClick(ui, 'shopCell', { dataset: { r: String(dest[0]), c: String(dest[1]) } });
  const moved = sh.fx.find((f) => f.id === stack.id); assert.deepEqual([moved.at.r, moved.at.c], dest, 'tap moves the selected fixture'); assert.equal(ui.shopSel, null);
  for (const tab of ['stock', 'order', 'auto', 'displays', 'deals', 'customers', 'log']) shopModalHtml({ ...ui, shopTab: tab }, sim, 'x');
  assert.equal(s.t, t0, 'no game time'); assert.equal(s.speed, 0);
  const css = readFileSync('css/game.css', 'utf8'); assert.match(css, /\.shop-tabs \{[^}]*overflow-x:auto/); assert.match(css, /\.shop-plan-wrap \{ overflow-x:auto/);
});

assert.equal(warnings.filter((w) => !/render obj/.test(w)).length, 0, warnings.join('\n'));
console.log(`ALL PASS: ${n} retail A3 groups; native headless only (scene graph with GPU stubbed), rendered checks separate, physical Safari NOT TESTED`);
