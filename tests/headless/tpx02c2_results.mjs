// PX-02C2 scenario results, scoring and objective states. Production functions on real sims through the
// production newGame / saveJSON / prepareLoad / applyLoad paths (main.js game object under vm, as tcedar_creek_save
// loads it) and the production UI methods with the DOM stubbed. No rendered or physical-device claim.
// Fixture disclosed: group 2 moves one Turnaround deadline to Day 1 so the deadline-loss route ends within a day.
import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
import './mg0789_maint_shim.mjs'; // MG-HUB-4: this comparison predates MG-07/08/09 maintenance; only those changes are switched off (proof: tmghub4_shim; feature: tmghub4_maint)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const memory = new Map();
const store = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k) };
globalThis.window = { localStorage: store }; globalThis.localStorage = store;
const { cataloguePurchase, catalogueScenario, catalogueMaple, catalogueStarter } = await import('../../js/fo1catalogue.js');
const { validSecurity } = await import('../../js/security.js');
const { Sim, fmtTime } = await import('../../js/sim.js');
const { makeScenario, makeComeback, makeSandbox, SCENARIOS, modeLabel, sandboxName } = await import('../../js/scenarios.js');
const { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H } = await import('../../js/data.js');
const { localsave } = await import('../../js/localsave.js');
const { savearchive } = await import('../../js/savearchive.js');
const R = await import('../../js/scenarioresults.js');
const { scenarioEndHtml, noResultHtml, classicMenuRecord } = await import('../../js/scenarioresultsui.js');
const { UI } = await import('../../js/ui.js');
const { makeKitScenario } = await import('../../js/kitscenarios.js');
const { CEDAR_TARGETS } = await import('../../js/cedarcreek.js');

const main = readFileSync('js/main.js', 'utf8');
const ctx = vm.createContext({ cataloguePurchase, catalogueScenario, catalogueMaple, catalogueStarter, validSecurity, Sim, makeScenario, SCENARIOS, Audio: class {}, fmtTime, modeLabel, sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, BUILD: { name: 'px02c2-test' }, localsave, savearchive, cloud: { ok: false }, CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, setTimeout, console: { warn() {} } });
vm.runInContext('const freshScenarioSeed = () => 4242;' + main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', ctx);
const g = ctx.game; g.ui = { title: false, scMin: true }; g.rend = { view: 'ext' }; g.attach = function (sim) { this.sim = sim; };

let n = 0; async function test(name, fn) { await fn(); n++; console.log('PASS ' + name); }
const CLASSIC = ['turnaround', 'vertical', 'climate', 'freightlift', 'campus'];
async function reload() { const prep = await g.prepareLoad(g.rawSaveCode(g.saveJSON())); assert.equal(prep.ok, true, prep.msg); assert.equal(g.applyLoad(prep), true); return g.sim; }
async function reloadCompressed() { const prep = await g.prepareLoad(await g.saveCode()); assert.equal(prep.ok, true, prep.msg); assert.equal(g.applyLoad(prep), true); return g.sim; }
// Player-action strategy (the PX-02C2 assessment's Campus "one porter, keep" line).
function upkeep(sim) {
  const s = sim.s;
  for (const t of s.tasks.filter((t) => !t.assigned && !t.vendor).sort((a, b) => (b.pri || 0) - (a.pri || 0))) {
    if (t.type === 'repair' || t.type === 'pm') { if (ROLES.owner.can.includes(t.need)) sim.dispatch({ type: 'ownerTask', task: t.id }); else if (sim.financialPosition({ spend: 650 }).available >= 0) sim.dispatch({ type: 'callVendor', task: t.id }); }
    else if (!s.staff.some((x) => x.role === 'porter')) sim.dispatch({ type: 'ownerTask', task: t.id });
  }
  for (const c of [...s.convos]) if (c.actions && c.actions.length) sim.dispatch({ type: 'convo', id: c.id, i: 0 });
  if (sim.objs('unit').some((u) => u.cstate === 'ready')) sim.dispatch({ type: 'commission', all: true });
}
function campusPlay(sim) { const sc = sim.s.scenario; if (sim.day === 1) sim.dispatch({ type: 'hire', role: 'porter' }); upkeep(sim);
  if (sim.day === sc.rush - 2) for (const k of Object.keys(sim.s.market.ask)) { const [size, env] = k.split('|'); sim.dispatch({ type: 'setRent', key: k, v: Math.round(sim.marketRent({ size, env }) / 5) * 5 }); } }
function runToEnd(sim, op, days = 120) { const sc = sim.s.scenario; const ends = [];
  for (let i = 0; i < days * 1440 && sc.status === 'active'; i++) { if (op && sim.mod === 9 * 60) op(sim); sim.step(); for (const e of sim.events) if (e.type === 'scenario_end') ends.push(e); sim.events.length = 0; }
  return ends; }
function stepDays(sim, d) { for (let i = 0; i < d * 1440; i++) { sim.step(); sim.events.length = 0; } }
// UI with stubbed DOM: production showScenarioEnd / closeModal / renderScenario.
function uiFor(sim) {
  const u = Object.create(UI.prototype), modal = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [] };
  u.g = { sim, company: { props: [{ sim }] }, rend: { setFocus() {}, setPreview() {} } }; u.title = false; u.toasts = []; u.sfx = () => {}; u.toast = () => {}; u.renderTut = () => {}; u.syncPopupProperty = () => {};
  u.$ = (id) => id === 'modal' ? modal : { innerHTML: '', classList: { toggle() {}, add() {}, remove() {} }, querySelector: () => null, setAttribute() {} };
  u.do = (a) => sim.dispatch(a);
  Object.defineProperty(u, 'sim', { get: () => sim });
  return { u, modal };
}

await test('1 start stamp: every classic scenario and Cedar record their honest starting cash and a run id through newGame; kit and sandbox do not', async () => {
  for (const id of [...CLASSIC, 'comeback']) {
    g.newGame('sc:' + id); const sc = g.sim.s.scenario;
    assert.equal(g.sim.s.speed, 0, id + ' starts paused');
    assert.ok(sc.start && sc.start.cash === Math.round(g.sim.s.cash) && sc.start.day === g.sim.day, id + ' start stamp');
    assert.ok(Number.isFinite(sc.run), id + ' run id'); assert.equal(sc.result, undefined);
  }
  const a = catalogueScenario('turnaround'), b = catalogueScenario('turnaround'); assert.notEqual(a.s.scenario.run, b.s.scenario.run, 'same fixed seed, distinct runs');
  const kit = makeKitScenario('grandopening', 7); R.stampScenarioStart(kit); assert.equal(kit.s.scenario.start, undefined, 'kit untouched');
  const sb = makeSandbox({ start: 'starter', cash: 60000 }); R.stampScenarioStart(sb); assert.equal(sb.s.scenario?.start, undefined);
});

await test('2 deadline loss: captured once at the ending batch with the existing day, reason, goals and zero stars', async () => {
  g.newGame('sc:turnaround'); const sim = g.sim, sc = sim.s.scenario; sc.deadline = sim.day; // fixture: end within one day
  const ends = runToEnd(sim, null, 3); assert.equal(ends.length, 1); assert.equal(sc.status, 'lost');
  const r = sc.result; assert.ok(R.validScenarioResult(r));
  assert.equal(r.day, sc.endDay); assert.equal(r.day, sc.deadline + 1, 'existing classic rule: deadline loss resolves the day after');
  assert.equal(r.why, sc.why); assert.equal(r.won, false); assert.equal(r.stars, 0); assert.equal(r.of, 2, 'Turnaround: win + 1 criterion');
  assert.equal(r.startCash, sc.start.cash); assert.equal(r.goals.length, sc.goals.length); assert.ok(r.goals.some((x) => !x.met));
  const html = scenarioEndHtml(sim, store);
  assert.match(html, /kit-why st-fail/); assert.match(html, /Ended Day \d+ · deadline Day \d+/); assert.match(html, /What to try/);
  assert.match(html, /not reached/); assert.doesNotMatch(html, /next challenge|Next challenge|Try next/i, 'next challenge deferred to PX-02C3');
  assert.match(html, /kit-end-btns/); assert.match(html, /data-a="new" data-v="sc:turnaround"/); assert.match(html, /data-a="scnKeep"/); assert.match(html, /data-a="scenarios"/);
});

let campusWin;
await test('3 win routes: Campus three-star and two-star runs earn exactly the printed criteria', async () => {
  for (const [seed, want] of [[11, 3], [15, 2]]) {
    const sim = catalogueScenario('campus', seed), sc = sim.s.scenario; const ends = runToEnd(sim, campusPlay, sc.deadline + 2);
    assert.equal(ends.length, 1); assert.equal(sc.status, 'won', 'seed ' + seed);
    const r = sc.result; assert.ok(R.validScenarioResult(r)); assert.equal(r.of, 3); assert.equal(r.stars, want, 'seed ' + seed + ' stars');
    assert.equal(r.notes.length, 2); assert.equal(r.day, sc.endDay); assert.ok(r.goals.every((x) => x.met));
    const html = scenarioEndHtml(sim, store); assert.match(html, new RegExp(`aria-label="${want} of 3 stars"`)); assert.doesNotMatch(html, /st-fail/);
    if (seed === 11) campusWin = sim;
  }
});

await test('4 immutable snapshot: unchanged by three more days of play, raw and compressed save/load, and Keep playing', async () => {
  g.newGame('sc:turnaround'); const sc = g.sim.s.scenario; sc.deadline = g.sim.day; runToEnd(g.sim, null, 3);
  const frozen = JSON.stringify(sc.result);
  stepDays(g.sim, 3); assert.equal(JSON.stringify(g.sim.s.scenario.result), frozen, 'after +3 days');
  assert.ok(g.sim.day >= sc.endDay + 3);
  let sim = await reload(); assert.equal(JSON.stringify(sim.s.scenario.result), frozen, 'raw save'); assert.ok(R.validScenarioResult(sim.s.scenario.result));
  sim = await reloadCompressed(); assert.equal(JSON.stringify(sim.s.scenario.result), frozen, 'compressed save');
  assert.equal(sim.s.speed, 0, 'manual Pause after load');
  assert.equal(R.ensureScenarioResult(sim, 'active'), null, 'never recaptured'); stepDays(sim, 1); assert.equal(JSON.stringify(sim.s.scenario.result), frozen);
  // Tampered snapshot is refused for records and the screen says so.
  const bad = structuredClone(sim.s.scenario.result); bad.stars = 2; assert.equal(R.validScenarioResult(bad), false); assert.equal(R.recordScenarioResult(bad, store), false);
});

await test('5 older ended saves are never reconstructed: no snapshot, honest "not recorded" screen', async () => {
  g.newGame('sc:turnaround'); const sim = g.sim, sc = sim.s.scenario; sc.deadline = sim.day; runToEnd(sim, null, 3);
  delete sc.result; for (let i = 0; i < 60; i++) { sim.step(); sim.events.length = 0; } assert.equal(sim.day, sc.endDay); assert.equal(sc.result, undefined, 'same day, later minute: no capture'); stepDays(sim, 1); assert.equal(R.ensureScenarioResult(sim, 'active'), null, 'later day'); assert.equal(sc.result, undefined);
  const { u, modal } = uiFor(sim); u.showScenarioEnd(); assert.match(modal.innerHTML, /Results were not recorded for this run/);
  assert.match(noResultHtml(sim), /data-a="scnKeep"/);
});

await test('6 personal records: reopen and reload count once, a second run of the same fixed seed counts again, the kit key is untouched', async () => {
  memory.clear(); store.setItem('sst.scenarioRecords.v1', '{"storm":{"plays":1,"wins":1,"best":2,"last":"7:1000"}}'); const kitBefore = store.getItem('sst.scenarioRecords.v1');
  g.newGame('sc:turnaround'); let sc = g.sim.s.scenario; sc.deadline = g.sim.day; runToEnd(g.sim, null, 3);
  const { u } = uiFor(g.sim); u.showScenarioEnd(); u.closeModal(); u.showScenarioEnd(); u.closeModal();
  let rec = R.readClassicRecords(store).turnaround; assert.equal(rec.plays, 1); assert.equal(rec.wins, 0);
  await reload(); const again = uiFor(g.sim); again.u.showScenarioEnd(); again.u.closeModal();
  assert.equal(R.readClassicRecords(store).turnaround.plays, 1, 'reload + reopen counts once');
  g.newGame('sc:turnaround'); sc = g.sim.s.scenario; sc.deadline = g.sim.day; runToEnd(g.sim, null, 3);
  assert.ok(R.recordScenarioResult(sc.result, store)); rec = R.readClassicRecords(store).turnaround; assert.equal(rec.plays, 2, 'second run of the fixed seed');
  assert.ok(R.recordScenarioResult(campusWin.s.scenario.result, store)); assert.equal(R.recordScenarioResult(campusWin.s.scenario.result, store), false);
  const cr = R.readClassicRecords(store).campus; assert.deepEqual([cr.plays, cr.wins, cr.best], [1, 1, 3]);
  assert.match(classicMenuRecord('campus', SCENARIOS.campus) + '', /Best 3 of 3 stars · 1 win in 1 run/);
  assert.equal(store.getItem('sst.scenarioRecords.v1'), kitBefore, 'kit records key unchanged');
});

await test('7 Cedar Creek: unscored acknowledgment, acknowledgment action unchanged, record line names the rescue', async () => {
  const sm = makeComeback(4401); R.stampScenarioStart(sm);
  for (const t of sm.s.scenario.targets) { const tk = sm.s.tasks.find((x) => x.obj === t.id); sm.finishTask(tk, sm.s.agents.find((a) => a.role === 'owner')); sm.poll(); }
  const c = sm.s.scenario; assert.equal(c.status, 'won'); const r = c.result; assert.ok(R.validScenarioResult(r));
  assert.equal(r.family, 'cedar'); assert.equal(r.of, 0); assert.equal(r.stars, 0); assert.equal(r.day, c.endDay);
  const html = scenarioEndHtml(sm, store); assert.match(html, /Rescued/); assert.doesNotMatch(html, /kit-stars/); assert.match(html, />Close</);
  const before = JSON.stringify(r); sm.dispatch({ type: 'comebackAck' }); assert.equal(JSON.stringify(sm.s.scenario.result), before, 'ack leaves the snapshot');
  assert.ok(R.recordScenarioResult(r, store)); assert.equal(R.recordLine(R.readClassicRecords(store).comeback, 0, true), 'Rescued · 1 run');
});

await test('7b Cedar Creek live record v2: the win captured at the poll where it happens keeps the existing end day and net-liquid end cash (SYNTHETIC cash, as tcedar_creek)', async () => {
  const sim = catalogueScenario('comeback'), s = sim.s, c = s.scenario; assert.equal(c.v, 2); assert.ok(c.start);
  const apronArgs = (t) => { const xs = t.apron.map((a) => a[0]); return { type: 'build', tool: 'aisle', a: { x: Math.min(...xs), y: t.apron[0][1] }, b: { x: Math.max(...xs), y: t.apron[0][1] }, f: 0 }; };
  for (const t of CEDAR_TARGETS.filter((t) => t.apron)) { const r = sim.dispatch(apronArgs(t)); sim.completeOrder(s.orders.find((o) => o.id === r.order)); sim.ensure(); }
  for (const t of [...s.tasks].filter((t) => t.type === 'makeready')) sim.finishTask(t, null);
  sim.ensure(); for (const u of c.targets.map((t) => s.objects[t.id]).slice(0, 3)) sim.signLease(u, { size: '10x10' }); sim.ensure(); sim.events.length = 0;
  const P = sim.financialPosition(); s.cash = Math.round((c.liquidGoal + P.committed + s.loan.bal) * 100) / 100; sim.poll();
  assert.equal(c.status, 'won'); const r = c.result; assert.ok(R.validScenarioResult(r));
  assert.deepEqual([r.family, r.of, r.stars, r.day, r.netLiquid, r.restored, r.startCash], ['cedar', 0, 0, c.endDay, Math.round(c.endCash), 6, c.start.cash]);
  const html = scenarioEndHtml(sim, store); assert.match(html, /Rescued/); assert.match(html, /Cash after bills and debt/); assert.match(html, /Restored units/);
  const frozen = JSON.stringify(r); for (let i = 0; i < 1440; i++) { sim.step(); sim.poll(); } assert.equal(JSON.stringify(c.result), frozen);
});

await test('8 star boundaries: each approved threshold earns at exactly its value and not one below', async () => {
  const fake = (o) => ({ s: { scenario: { hold: 7, upper0: 3000, endDay: o.endDay ?? 40 } }, rentRoll: () => o.roll ?? 0, metric: (k) => o[k] ?? 0, financialPosition: () => ({ netLiquid: o.nl ?? 0 }) });
  const ok = (id, o) => R.SCORE[id](fake(o)).map((c) => c.ok);
  assert.deepEqual(ok('turnaround', { nl: 7000 }), [true]); assert.deepEqual(ok('turnaround', { nl: 6999 }), [false]);
  assert.deepEqual(ok('vertical', { roll: 11000, contrib30: 9500 }), [true, true]); assert.deepEqual(ok('vertical', { roll: 10999, contrib30: 9499 }), [false, false]);
  assert.deepEqual(ok('climate', { roll: 6200, contrib30: 4750 }), [true, true]); assert.deepEqual(ok('climate', { roll: 6199, contrib30: 4749 }), [false, false]);
  assert.deepEqual(ok('freightlift', { upperRoll: 5500, op30: 8500 }), [true, true]); assert.deepEqual(ok('freightlift', { upperRoll: 5499, op30: 8499 }), [false, false]);
  assert.deepEqual(ok('campus', { endDay: 48, op30: 3300 }), [true, true]); assert.deepEqual(ok('campus', { endDay: 49, op30: 3299 }), [false, false]);
  // Every note, earned or not, states the achieved value and the qualifying threshold.
  const THR = { turnaround: [/\$7,000/], vertical: [/\$11,000/, /\$9,500/], climate: [/\$6,200/, /\$4,750/], freightlift: [/\$2,500/, /\$8,500/], campus: [/Day 48/, /\$3,300/] };
  const FAKE = { turnaround: [{ nl: 7400 }, { nl: 6800 }], vertical: [{ roll: 11200, contrib30: 9600 }, { roll: 10800, contrib30: 9400 }], climate: [{ roll: 6300, contrib30: 4800 }, { roll: 6100, contrib30: 4700 }],
    freightlift: [{ upperRoll: 5600, op30: 8600 }, { upperRoll: 5400, op30: 8400 }], campus: [{ endDay: 37, op30: 3400 }, { endDay: 52, op30: 3200 }] };
  const VAL = { turnaround: ['$7,400', '$6,800'], vertical: ['$11,200|$9,600', '$10,800|$9,400'], climate: ['$6,300|$4,800', '$6,100|$4,700'], freightlift: ['$2,600|$8,600', '$2,400|$8,400'], campus: ['Day 37|$3,400', 'Day 52|$3,200'] };
  for (const id of Object.keys(THR)) [0, 1].forEach((k) => { const crit = R.SCORE[id](fake(FAKE[id][k])), vals = VAL[id][k].split('|');
    crit.forEach((c, i) => { assert.equal(c.ok, k === 0, id + ' earned state'); assert.ok(c.note.includes(vals[i]), `${id} ${k ? 'unearned' : 'earned'} note value: ${c.note}`); assert.match(c.note, THR[id][i], `${id} ${k ? 'unearned' : 'earned'} note threshold: ${c.note}`); }); });
  assert.equal(R.scoreCount('turnaround'), 1); assert.equal(R.scoreCount('comeback'), 0); assert.equal(R.scoreCount('vertical', { hold: 7 }), 2);
  assert.equal(R.scoreCount('vertical', { hold: 0 }), 0, 'old SCENARIOS definitions are not the live path and are unscored');
  for (const id of CLASSIC) { g.newGame('sc:' + id); assert.equal(1 + R.scoreCount(id, g.sim.s.scenario), id === 'turnaround' ? 2 : 3, id + ' live path scored'); }
});

await test('9 Pause: the results screen pauses a running game and closing restores the speed before it; a paused game stays paused', async () => {
  const sim = campusWin; sim.s.speed = 2; const { u } = uiFor(sim);
  u.showScenarioEnd(); assert.equal(sim.s.speed, 0); u.closeModal(); assert.equal(sim.s.speed, 2);
  sim.s.speed = 0; u.showScenarioEnd(); u.closeModal(); assert.equal(sim.s.speed, 0, 'manual Pause preserved');
});

await test('10 objective states: the five classes are emitted and the cascade leaves no red on selection cards or unmet results', async () => {
  const css = readFileSync('css/game.css', 'utf8');
  const last = (sel) => { const re = new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\{([^}]*)\\}', 'g'); let m, v = null; while ((m = re.exec(css))) { const c = /color:\s*([^;]+)/.exec(m[1]); if (c) v = c[1].trim(); } return v; };
  assert.equal(last('.scen-card li.f'), 'var(--ink2)'); assert.notEqual(last('.modal.kit-end .kit-goals li.met .ck'), null);
  assert.ok(!/#8e2716|--red/.test(last('.modal.kit-end .kit-goals li, .modal.kit-end .kit-goals li.st-out')), 'unmet result goals are neutral');
  assert.equal(last('.tut .fail.on, .tut .note.fail.on'), '#f0b37a'); assert.equal(last('.tut .fail.on.crit, .tut .note.fail.on.crit'), '#ff8a75');
  assert.equal(last('.tut .note.st-done'), '#7fd3a1'); assert.match(css, /\.modal\.kit-end \.kit-end-btns \{ position: sticky/);
  // Active classic panel: met and not-yet-met goals, amber warning before the last morning, red on it.
  const sim = catalogueScenario('turnaround'), sc = sim.s.scenario; const { u } = uiFor(sim);
  let box = { innerHTML: '', querySelector: () => null, classList: { toggle() {}, add() {}, remove() {} } }; u.$ = (id) => id === 'tut' ? box : { innerHTML: '', classList: { toggle() {}, add() {}, remove() {} }, querySelector: () => null, setAttribute() {} };
  delete u.renderTut; u.scMin = false;
  sc.badDays = 1; u.renderScenario?.(true); assert.match(box.innerHTML, /st-out/); assert.match(box.innerHTML, /class="fail on "/); assert.doesNotMatch(box.innerHTML, /fail on crit/);
  sc.badDays = sc.fail.cashDays - 1; u.renderScenario?.(true); assert.match(box.innerHTML, /fail on crit/);
});

await test('11 kit victory notes: the existing Grand Opening plan wins with stars and every note states its value and threshold; kit scoring unchanged', async () => {
  const sim = makeScenario('grandopening', 1), s = sim.s, k = s.scenario.kit, policy = { finance: 1, opening: 0, movers: 0, rival: 1, bulk: 1 };
  const f = () => { for (const t of s.tasks.filter((t) => !t.assigned && !t.vendor && t.type === 'repair')) if (ROLES.owner.can.includes(t.need)) sim.dispatch({ type: 'ownerTask', task: t.id });
    for (const c of [...s.convos]) if (c.actions?.length) sim.dispatch({ type: 'convo', id: c.id, i: 0 });
    if (k.pending) { let i = policy[k.pending.id]; if (i == null) for (const [p, v] of Object.entries(policy)) if (k.pending.id.startsWith(p)) i = v; if (i != null) { const r = sim.dispatch({ type: 'scnChoice', ev: k.pending.id, i }); if (!r.ok) sim.dispatch({ type: 'scnChoice', ev: k.pending.id, i: k.pending.def }); } }
    if (!s.mkt.ad) sim.dispatch({ type: 'ad', kind: 'local' }); if (sim.financialPosition().netLiquid < -3000 && s.loan.bal < sim.creditLimit() - 2000) sim.dispatch({ type: 'loan', amt: 2000 }); };
  while (s.scenario.status === 'active') { if (sim.mod === 540) f(); sim.step(); sim.events.length = 0; }
  const r = k.result; assert.equal(s.scenario.status, 'won'); assert.equal(r.stars, 3, 'tscenario_kit plan, seed 1');
  assert.match(r.notes[0], /\d\.\d\d times/); assert.match(r.notes[0], /1\.4 or more/); assert.match(r.notes[1], /Day \d+/); assert.match(r.notes[1], /by Day 160/);
});

console.log(`${n} PX-02C2 results test groups passed`);
