// OPS-01 operational reliability: tenant departures that deadlocked at the Custom "Starter facility" gate, and
// property walks that could never start at a property without its designated walker. Production game object
// (main.js) in a VM with browser/audio/storage stubbed; time advances only through production stepTicks.
// The recorded fixture was played on released c99f79d (public Custom start, $120k, minimal upkeep player) to the
// first Day 8 hour with a departure waiting more than a day; it is loaded unchanged.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as fo1cat from '../../js/fo1catalogue.js';
import {foDemo} from '../../js/fo1demos.js';
import {validSecurity} from '../../js/security.js';
import {settlePropertySale} from '../../js/propertysales.js';
import {companyGoals, companyGoalLevelOffer} from '../../js/companygoals.js';
import {portfolioCareer} from '../../js/career.js';
import {FINANCIAL_MINUTE} from '../../js/finance.js';
import {Sim, fmtTime} from '../../js/sim.js';
import {TICKS_PER_SEC_1X, TIERS, MARKETS, MIN_PER_DAY, ROLES} from '../../js/data.js';
import {makeEmptyLot} from '../../js/maple.js';
import {makeSandbox, SCENARIOS, modeLabel, sandboxName} from '../../js/scenarios.js';
import {installTutorial} from '../../js/tutorial.js';
import {localsave} from '../../js/localsave.js';
import {savearchive} from '../../js/savearchive.js';
import {UI} from '../../js/ui.js';
import {walkAdvice, walkWho} from '../../js/walks.js';
import {attentionItems} from '../../js/mgmtviews.js';

function load() {
  const main = readFileSync('js/main.js', 'utf8'), cut = (a, b) => main.slice(main.indexOf(a), main.indexOf(b));
  const ctx = vm.createContext({...fo1cat, foDemo, validSecurity, settlePropertySale, companyGoals, companyGoalLevelOffer, portfolioCareer, FINANCIAL_MINUTE, Sim, fmtTime, TICKS_PER_SEC_1X, TIERS, MARKETS, MIN_PER_DAY, ROLES, makeEmptyLot, makeSandbox, SCENARIOS, modeLabel, sandboxName, installTutorial, localsave, savearchive, crypto, Audio: class {}, performance, console, BUILD: {name: 'ops01-test'}, cloud: {ok: false}, CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent});
  const fs = main.indexOf('const freshScenarioSeed');
  vm.runInContext(main.slice(fs, main.indexOf('\n', fs)) + '\n' + cut('const game = {', '// initial world') + cut('const WORKING_FLOAT', '// Save codes') + cut('function validState(', 'function makeMapleSeedPrice') + 'function makeMapleSeedPrice(day) { return 95000 + (day % 7) * 1500; }\ngame.refreshCompanyGoals = () => companyGoals(game.company);\ngame.goalOffer = () => companyGoalLevelOffer(game.company);\nglobalThis.game=game;', ctx);
  const g = ctx.game;
  g.attach = function (sim) { this.sim = sim; installTutorial(sim); };
  g.drain = function () { this.sim.events.length = 0; }; g.autosavePaused = () => {}; g.autosave = () => {};
  const ui = Object.create(UI.prototype);
  Object.assign(ui, {g, title: false, toasts: [], reserveWait: null, $: () => ({}), sfx() {}, toast() {}, renderSheet() {}, renderTut() {}, setMeta() {}, renderFeed() {}, holdNotice() {}, pauseForPopup() {}, resumePopup() {}, closeModal() {}, renderActionBar() {}, select() {}, setTab() {}, jumpSection() {}});
  Object.defineProperty(ui, 'sim', {get: () => g.sim});
  g.ui = ui;
  vm.runInContext(cut('const BG_EVENTS', 'let last = performance.now') + 'globalThis.stepTicks=stepTicks;', ctx);
  return {g, ui, ctx, step: n => { g.sim.s.speed ||= 1; ctx.stepTicks(n); }};
}
const D = MIN_PER_DAY;
let n = 0; async function test(name, fn) { if (process.env.ONLY && !name.includes(process.env.ONLY)) return; const t0 = Date.now(); await fn(); n++; console.log('PASS ' + name + (process.env.OPS01_TIMING ? ` (${Date.now() - t0} ms)` : '')); }
async function restore(json) {
  const R = load(); vm.runInContext('sanitizeSave = v => v;', R.ctx);
  const prep = await R.g.prepareLoad(json); assert.ok(prep.ok, 'fixture restore: ' + prep.msg); assert.ok(R.g.applyLoad(prep));
  const o = JSON.parse(json); R.g.company.props.forEach((p, i) => { p.sim.s.speed = o.props[i].s.speed || 1; });
  return R;
}
// The minimal upkeep player used for the recording: answer conversations, assign open jobs.
function upkeep(S) {
  const s = S.s;
  for (const c of [...s.convos]) { const i = c.actions.findIndex(a => !S.requestActionDisabled(a) && !a.action); if (i >= 0) S.dispatch({type: 'convo', id: c.id, i}); }
  for (const t of s.tasks.filter(t => !t.assigned && !t.vendor)) { const r = S.dispatch({type: 'ownerTask', task: t.id}); if (!r || r.ok === false) S.dispatch({type: 'delegateTask', task: t.id}); }
}
const listen = (sim, kinds) => { const seen = []; const e = sim.emit.bind(sim); sim.emit = (t, d) => { if (kinds.includes(t)) seen.push({t, at: sim.s.t, d}); return e(t, d); }; return seen; };
const waiting = s => s.agents.filter(a => a.st === 'waitForExit');
const STUCK = readFileSync('tests/headless/fixtures/ops01_c99f79d_starter120k_day8_stuck.json', 'utf8');

await test('c99f79d deadlock recording: departures resume by driving out, continuously, after the 30-minute stall rule', async () => {
  const H = await restore(STUCK), sim = H.g.sim, s = sim.s;
  const held = waiting(s).map(a => a.id);
  assert.ok(held.length >= 2, 'the recording holds waiting departures');
  assert.ok(waiting(s).some(a => s.t - a.t0 > D), 'a departure has waited more than a day on c99f79d');
  assert.ok(s.vehicles.every(v => v.stall == null), 'the c99f79d save carries no stall marks');
  const seen = listen(sim, ['exit_unstall', 'moveout']);
  // Every vehicle moves continuously: never more than one driving step (0.34 cells) per minute, never removed while parked.
  let maxJump = 0;
  const t0 = s.t;
  for (let m = 0; m < D; m++) {
    const before = new Map(s.vehicles.map(v => [v.id, [v.x, v.y, v.parked]]));
    H.step(1); if (m % 60 === 0) upkeep(sim);
    for (const v of s.vehicles) { const b = before.get(v.id); if (b) maxJump = Math.max(maxJump, Math.hypot(v.x - b[0], v.y - b[1])); }
    for (const [id, b] of before) if (!s.vehicles.some(v => v.id === id)) assert.equal(b[2], null, `vehicle ${id} left the site from a driving state, not from its bay`);
    if (s.t - t0 < 30) assert.equal(seen.filter(e => e.t === 'exit_unstall').length, 0, 'no departure stops waiting before its holders have been stalled 30 minutes');
  }
  assert.equal(s.t - t0, D, 'one full day played');
  assert.ok(maxJump <= 0.34 + 1e-6, `no vehicle jumps (largest step ${maxJump.toFixed(3)} cells per minute)`);
  assert.ok(seen.some(e => e.t === 'exit_unstall'), 'the stall rule released a departure');
  for (const id of held) assert.ok(!s.agents.some(a => a.id === id && a.st === 'waitForExit'), `departure ${id} is no longer waiting`);
  assert.ok(!waiting(s).some(a => s.t - a.t0 > D), 'no departure waits more than a day');
});

// Second form, found during matched qualification once departures were released: at Day 211 of the D2 company the
// Starter Facility's four leaving vehicles stood still for days. The pickup merging toward the two-way gate held the
// lane claim it made on its approach but could not turn past the SUV beside it; the SUV needed that claim.
const STANDOFF = readFileSync('tests/headless/fixtures/ops01_wip_company_day211_lane_standoff.json', 'utf8');
await test('lane-claim standoff recording: the stalled claimant short of the gate row lets the queue through, by driving', async () => {
  const H = await restore(STANDOFF), C = H.g.company, sim = C.props[0].sim, s = sim.s;
  const ids = s.vehicles.map(v => v.id), at = new Map(s.vehicles.map(v => [v.id, [v.x, v.y]]));
  assert.equal(ids.length, 4, 'four leaving vehicles in the recording');
  assert.ok(s.agents.filter(a => a.veh != null).every(a => a.st === 'leave'), 'all four are leaving');
  assert.equal(s.vehicles.filter(v => v.laneLocks && Object.keys(v.laneLocks).length).length, 1, 'one of them holds the gate-lane claim');
  const seen = listen(sim, ['moveout', 'arrive', 'lease']);
  let maxJump = 0; const t0 = s.t, gone = new Map();
  for (let m = 0; m < D; m++) {
    const before = new Map(s.vehicles.map(v => [v.id, [v.x, v.y, v.parked, v.path?.at(-1)]]));
    H.step(1);
    for (const v of s.vehicles) { const b = before.get(v.id); if (b) maxJump = Math.max(maxJump, Math.hypot(v.x - b[0], v.y - b[1])); }
    for (const [id, b] of before) if (!s.vehicles.some(v => v.id === id) && !gone.has(id)) gone.set(id, {t: s.t - t0, b});
    if (s.t - t0 < 30) assert.ok(ids.every(id => { const v = s.vehicles.find(x => x.id === id); return v && Math.hypot(v.x - at.get(id)[0], v.y - at.get(id)[1]) < 1e-9; }), 'nothing moves before the 30-minute stall');
  }
  assert.ok(maxJump <= 0.34 + 1e-6, `no vehicle jumps (largest step ${maxJump.toFixed(3)} cells per minute)`);
  for (const id of ids) assert.ok(gone.has(id), `leaving vehicle ${id} drove off the site within the day`);
  for (const [id, g] of gone) { assert.equal(g.b[2], null, `vehicle ${id} left from a driving state`); assert.ok(g.t >= 30, `vehicle ${id} left after the stall rule, not at once`); }
  assert.ok(seen.filter(e => e.t === 'arrive').length >= 5, 'customers reach the site again');
  assert.ok(s.vehicles.every(v => v.stall == null || s.t - v.stall < 60), 'nothing is left stalled');
});

await test('fresh Custom starter ($120k) to Day 40: no departure waits a day, no vehicle stalls a day, visits keep flowing', async () => {
  const H = load(); H.g.newGame('custom', {kind: 'business', start: 'starter', cash: 120000}); H.g.sim.s.speed = 1;
  const sim = H.g.sim, s = sim.s, seen = listen(sim, ['arrive', 'moveout', 'lease', 'exit_unstall']);
  let worstWait = 0, worstStall = 0;
  while (sim.day < 41) {
    H.step(60); upkeep(sim);
    for (const a of waiting(s)) worstWait = Math.max(worstWait, s.t - a.t0);
    for (const v of s.vehicles) if (v.stall != null) worstStall = Math.max(worstStall, s.t - v.stall);
  }
  assert.equal(sim.day, 41, "played to Day 41");
  if (process.env.OPS01_TIMING) console.log("  unstall", seen.filter(e => e.t === "exit_unstall").length, "moveouts", seen.filter(e => e.t === "moveout").length, "leases", seen.filter(e => e.t === "lease").length, "worstWait", worstWait, "worstStall", worstStall);
  assert.ok(worstWait < D, `longest departure wait ${worstWait} min`);
  assert.ok(worstStall < D, `longest vehicle stall ${worstStall} min`);
  const late = seen.filter(e => e.t === 'arrive' && e.at > 30 * D).length;
  assert.ok(late > 10, `customers still arrive in the last ten days (${late})`);
});

await test('stall marks: set only while a vehicle cannot move, never saved, and counted again after a load', async () => {
  const H = await restore(STUCK), sim = H.g.sim, s = sim.s;
  H.step(20);
  const marked = s.vehicles.filter(v => v.stall != null);
  assert.ok(marked.length >= 1, 'a blocked vehicle is marked');
  const json = H.g.saveJSON();
  assert.ok(!/"stall"/.test(json), 'stall marks are not written to the save');
  assert.equal(json, JSON.stringify(JSON.parse(json)), 'save stays plain JSON');
  const R = await restore(json), rs = R.g.sim.s;
  assert.ok(rs.vehicles.every(v => v.stall == null), 'a restored game starts with no stall marks');
  const seen = listen(R.g.sim, ['exit_unstall']), t0 = rs.t;
  R.step(5);
  assert.ok(rs.vehicles.some(v => v.stall != null), 'a vehicle still blocked after the load is marked again');
  R.step(D);
  const first = seen.find(e => e.t === 'exit_unstall');
  assert.ok(first && first.at - t0 >= 30, 'the restored game waits the full 30 minutes again before releasing a departure');
  assert.ok(rs.vehicles.every(v => v.stall == null || rs.t - v.stall < D), 'no vehicle stays stalled a day after the load');
  assert.ok(rs.vehicles.filter(v => v.parked != null).every(v => v.stall == null), 'parked vehicles carry no stall mark');
});

// Company fixture: public Custom starter ($250k), 35 days, Oak Ridge bought through the real acquisition path,
// a Manager hired at each property, one more day. The Owner stays at the Starter Facility.
const base = load(); base.g.newGame('custom', {kind: 'business', start: 'starter', cash: 250000}); base.step(35 * D);
assert.equal(base.g.acquire('facility', 'maple').ok, true);
for (const p of base.g.company.props) assert.equal(p.sim.dispatch({type: 'hire', role: 'manager'}).ok !== false, true);
base.step(D);
const TWO = base.g.saveJSON();

await test('bought property without its walker: reason, choices that exist there, Needs-you item; nothing changes until chosen', async () => {
  const H = await restore(TWO), C = H.g.company, oak = C.props[1].sim, home = C.props[0].sim;
  assert.equal(walkWho(oak.s), 'owner', 'default walker is the Owner');
  assert.equal(walkAdvice(home), null, 'the Owner walks at the Starter Facility');
  const adv = walkAdvice(oak);
  assert.equal(adv.why, 'no Owner on site');
  assert.equal(JSON.stringify(adv.options), JSON.stringify(['manager']), 'only walkers this property employs are offered');
  assert.match(adv.next, /This property has a Manager/);
  H.g.switchProperty(1);
  const item = attentionItems(H.ui, 'operate').find(it => it.key === 'walks:owner');
  assert.ok(item, 'Operate Needs-you item'); assert.equal(item.a, 'section'); assert.equal(item.v, 'Policies'); assert.equal(item.kind, 'waiting'); assert.equal(item.dismissible, true);
  const html = H.ui.walkPolicyItem();
  assert.match(html, /Property walks are not happening: no Owner on site/); assert.match(html, /"type":"policy","key":"walker","v":"manager"/); assert.match(html, />Manager walks</);
  // Two days later: the reason is logged, and the walker setting is still the player's.
  const until = oak.s.t + 2 * D; while (oak.s.t < until) H.step(60);
  assert.equal(walkWho(oak.s), 'owner', 'no automatic change of walker');
  assert.equal(oak.s.walkLog.at(-1).why, 'no Owner on site', 'the walk log names the reason instead of "not started today"');
  assert.equal(oak.dispatch({type: 'policy', key: 'walker', v: 'manager'}).ok, true);
  assert.equal(walkAdvice(oak), null, 'advice ends once a present walker is chosen');
  assert.ok(!attentionItems(H.ui, 'operate').some(it => it.group === 'walks'));
  const later = oak.s.t + 2 * D; while (oak.s.t < later) H.step(60);
  assert.ok(oak.s.walkLog.slice(-2).some(w => w.state === 'done' || w.checked > 0), 'the Manager walks: ' + JSON.stringify(oak.s.walkLog.slice(-2).map(w => [w.state, w.why])));
});

await test('walker missing at a single property: Manager or Porter chosen but not employed; walks off ends the advice', async () => {
  const H = load(); H.g.newGame('custom', {kind: 'business', start: 'starter', cash: 120000}); const sim = H.g.sim;
  assert.equal(walkAdvice(sim), null);
  sim.dispatch({type: 'policy', key: 'walker', v: 'manager'});
  let adv = walkAdvice(sim); assert.equal(adv.why, 'no Manager employed'); assert.equal(JSON.stringify(adv.options), JSON.stringify(['owner']));
  H.step(D); assert.equal(sim.s.walkLog.at(-1).why, 'no Manager employed');
  sim.dispatch({type: 'policy', key: 'walker', v: 'porter'}); adv = walkAdvice(sim); assert.equal(adv.why, 'no Porter employed');
  sim.dispatch({type: 'policy', key: 'walk', v: 'off'}); assert.equal(walkAdvice(sim), null, 'walks off: nothing to advise');
  assert.equal(sim.dispatch({type: 'policy', key: 'walker', v: 'tech'}).ok, false, 'invalid walker refused');
});

console.log(`${n} OPS-01 reliability test groups passed`);
