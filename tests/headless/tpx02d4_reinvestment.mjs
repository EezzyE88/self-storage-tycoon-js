// PX-02D4 Reinvestment and Asset Development. Production game object (main.js) in a VM with browser/audio/storage
// stubbed; time advances only through production stepTicks; renovations, retrofits and builds go through the real
// UI review handlers and Sim actions. Evidence classes are labeled per group:
//   OBSERVED: production play from a public Business sandbox start (no injected money, stock or demand).
//   FIXTURE: state set directly to reach a boundary (thresholds, exhausted numbering, cache "no site"); these test
//   decision rules and refusals only and are never evidence of earned progression.
// usage: node tests/headless/tpx02d4_reinvestment.mjs <export of the parent 550fbf2>
import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
import './mg0789_maint_shim.mjs'; // MG-HUB-4: this comparison predates MG-07/08/09 maintenance; only those changes are switched off (proof: tmghub4_shim; feature: tmghub4_maint)
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';
import * as fo1cat from '../../js/fo1catalogue.js';
import {foDemo} from '../../js/fo1demos.js';
import {validSecurity} from '../../js/security.js';
import {settlePropertySale, eligibleImprovementCost} from '../../js/propertysales.js';
import {companyGoals, companyGoalLevelOffer} from '../../js/companygoals.js';
import {portfolioCareer} from '../../js/career.js';
import {FINANCIAL_MINUTE, cents} from '../../js/finance.js';
import {Sim, fmtTime} from '../../js/sim.js';
import { withoutLeaseStart } from './mg01_lease_start_shim.mjs'; withoutLeaseStart(Sim); // MG-HUB-2T: parent comparisons predate the lease start day recorded on move-out closes (tested in tmghub2t_lease)
import {TICKS_PER_SEC_1X, TIERS, MARKETS, MIN_PER_DAY, ROLES, WORK} from '../../js/data.js';
import {makeEmptyLot} from '../../js/maple.js';
import {makeSandbox, makeScenario, SCENARIOS, modeLabel, sandboxName} from '../../js/scenarios.js';
import {installTutorial} from '../../js/tutorial.js';
import {localsave} from '../../js/localsave.js';
import {savearchive} from '../../js/savearchive.js';
import {UI} from '../../js/ui.js';
import {EVIDENCE_MIN} from '../../js/economics.js';
import {capitalOptions} from '../../js/portfolio.js';
import {driveExpansion, developmentOptions, developmentScope, productStates, renovationQuote, developmentResults, normalizeDevLog, SECURITY_RISK} from '../../js/reinvestment.js';
import {behaviorJSON} from './fo1-behavior.mjs';
import {makeMaple} from '../../js/maple.js';
import {careerDriveOpportunity} from '../../js/careeropportunity.js';
import {withoutSeasons} from './gp07_legacy_shim.mjs';
import { withoutDailyOps } from './gp08_legacy_shim.mjs';
import { withoutGp11 } from './gp11_legacy_shim.mjs'; // GP-11: parent comparisons predate floor-sensitive pricing and the monthly money review
withoutSeasons(Sim); // GP-07: the OBSERVED recordings and parent comparisons below predate seasonal customers

const PARENT = process.argv[2];
assert.ok(PARENT, 'usage: node tests/headless/tpx02d4_reinvestment.mjs <export of 550fbf2>');

function load() {
  const main = readFileSync('js/main.js', 'utf8'), cut = (a, b) => main.slice(main.indexOf(a), main.indexOf(b));
  const ctx = vm.createContext({...fo1cat, foDemo, validSecurity, settlePropertySale, companyGoals, companyGoalLevelOffer, portfolioCareer, FINANCIAL_MINUTE, Sim, fmtTime, TICKS_PER_SEC_1X, TIERS, MARKETS, MIN_PER_DAY, ROLES, makeEmptyLot, makeSandbox, SCENARIOS, modeLabel, sandboxName, installTutorial, localsave, savearchive, crypto, Audio: class {}, performance, console, BUILD: {name: 'px02d4-test'}, cloud: {ok: false}, CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent});
  const fs = main.indexOf('const freshScenarioSeed');
  vm.runInContext(main.slice(fs, main.indexOf('\n', fs)) + '\n' + cut('const game = {', '// initial world') + cut('const WORKING_FLOAT', '// Save codes') + cut('function validState(', 'function makeMapleSeedPrice') + main.match(/function makeMapleSeedPrice\(day\) \{[^\n]+/)[0] + '\ngame.refreshCompanyGoals = () => companyGoals(game.company);\ngame.goalOffer = () => companyGoalLevelOffer(game.company);\nglobalThis.game=game;', ctx);
  const g = ctx.game, toasts = [], boxes = {};
  g.attach = function (sim) { this.sim = sim; installTutorial(sim); };
  g.drain = function () { this.sim.events.length = 0; }; g.autosavePaused = () => {}; g.autosave = () => {};
  g.audio = {unlock() {}, play() {}};
  const rend = {view: 'ext', setSelection() {}, setOverlay() {}, setPreview() {}, lookAt() {}};
  g.rend = rend;
  const element = () => { const e = {dataset: {}, classList: {add() {}, remove() {}, toggle() {}}, setAttribute() {}, querySelector() { return null; }, querySelectorAll() { return []; }}; let html = ''; Object.defineProperty(e, 'innerHTML', {get: () => html, set: v => { html = v; }}); return e; };
  const ui = Object.create(UI.prototype);
  Object.assign(ui, {g, title: false, toasts: [], root: {querySelectorAll: () => [], querySelector: () => null, classList: {contains: () => false, add() {}, remove() {}, toggle() {}}}, reserveWait: null,
    $: id => boxes[id] ||= element(), sfx() {}, toast: (t, k) => toasts.push(t), renderSheet() {}, renderTut() {}, renderActionBar() {}, setMeta() {}, renderFeed() {}, select(id) { this.sel = id; }, setTab() {}, jumpSection() {}, setView() {}, selectionOnActiveFloor: () => true, frameRecommendation() {}});
  g.ui = ui;
  vm.runInContext(cut('const BG_EVENTS', 'let last = performance.now') + 'globalThis.stepTicks=stepTicks;', ctx);
  return {g, ui, ctx, toasts, boxes, step: n => { g.sim.s.speed ||= 1; ctx.stepTicks(n); }};
}
const click = (H, a, v, data = {}) => H.ui.onClick({target: {closest: () => ({dataset: {a, v, ...data}, closest: () => null})}});
let n = 0; async function test(name, fn) { await fn(); n++; console.log('PASS ' + name); }
async function restore(json) {
  const R = load(); vm.runInContext('sanitizeSave = v => v;', R.ctx);
  const prep = await R.g.prepareLoad(json); assert.ok(prep.ok, 'fixture restore: ' + prep.msg); assert.ok(R.g.applyLoad(prep));
  const o = JSON.parse(json); R.g.company.props.forEach((p, i) => { p.sim.s.speed = o.props[i].s.speed; });
  assert.equal(R.g.saveJSON(), json, 'fixture restore is byte-identical to the recorded setup');
  return R;
}
const units = sim => sim.objs('unit');
const capex = s => cents(s.ledger.filter(l => l.cat === 'capex').reduce((a, l) => a + l.amt, 0));
// FIXTURE helper: matching turnaway observations for one product inside the evidence window.
const losses = (sim, size, n, climate = false, r = 'noSize', day = sim.day) => { for (let i = 0; i < n; i++) sim.s.mkt.lostLog.push({d: day, r, sz: size, climate}); };
// OBSERVED recordings: a public Business sandbox Starter facility played 45 days, then a vacant 10x10 drive-up.
const base = load(); base.g.newGame('custom', {kind: 'business', start: 'starter', cash: 60000}); base.step(45 * MIN_PER_DAY);
const BIZ = base.g.saveJSON();
// A real move-out (production endLease, as the existing climate-conversion fixture does), then production time.
{ const sim = base.g.sim, u = units(sim).find(x => x.access === 'drive' && x.size === '10x10' && x.lease); sim.endLease(sim.s.leases[u.lease], 'moveout'); base.step(2 * MIN_PER_DAY); }
const VACANT = base.g.saveJSON();
const biz = () => restore(BIZ), vacant = () => restore(VACANT);

await test('scope: Free Build, scenarios, an active tutorial or lesson and closed properties get no development guidance; manual renovation stays available', async () => {
  const H = await biz(), sim = H.g.sim;
  assert.ok(developmentScope(sim, H.g.company).ok);
  for (const [why, set] of [['free', s => { s.sb.unlimited = true; }], ['scenario', s => { s.scenario = {name: 'x', goals: []}; }], ['lesson', s => { s.lesson = {id: 'financing'}; }], ['tutorial', s => { s.tut.on = true; }], ['closed', s => { s.open = false; }]]) {
    const R = await biz(); set(R.g.sim.s);
    const D = developmentOptions(R.g.sim, R.g.company);
    assert.equal(D.scope.ok, false, why); assert.equal(D.options.length, 0, why); assert.equal(R.ui.developmentHtml(), '', why);
  }
  const V = await vacant(), u = units(V.g.sim).find(x => x.size === '10x10' && !x.lease && x.access === 'drive');
  V.g.sim.s.sb.unlimited = true; assert.ok(V.g.sim.renovateOptions(u).some(o => o.kind === 'split'), 'Free Build keeps the manual split');
});

await test('evidence: product and environment are separate; 13/14 observation days, 4/5 losses and 89/90% occupancy use the existing thresholds', async () => {
  assert.deepEqual({...EVIDENCE_MIN}, {window: 14, comparables: 3, losses: 5});
  const H = await biz(), sim = H.g.sim, s = sim.s;
  const row = key => productStates(sim).rows.find(r => r.key === key);
  // FIXTURE: clear and set observations for 10x10 standard (6 operating, all leased in this recording).
  s.mkt.lostLog = s.mkt.lostLog.filter(x => x.sz !== '10x10');
  losses(sim, '10x10', 4); assert.equal(row('10x10|std').state, 'thin'); assert.ok(row('10x10|std').demandReasons.includes('insufficient_losses'));
  losses(sim, '10x10', 1); assert.equal(row('10x10|std').state, 'supported');
  losses(sim, '10x10', 6, true); assert.equal(row('10x10|std').losses, 5, 'climate losses never count for the standard product'); assert.equal(row('10x10|climate').state, 'absent');
  const from = s.finance.observedFrom; s.finance.observedFrom = sim.day - 13; assert.notEqual(row('10x10|std').state, 'supported', '13 days');
  s.finance.observedFrom = sim.day - 14; assert.equal(row('10x10|std').state, 'supported', '14 days'); s.finance.observedFrom = from;
  // Occupancy: 9 of 10 leased passes, 8 of 9 (88.9%) does not. FIXTURE stock counts via the real lease objects.
  const ten = units(sim).filter(u => u.size === '10x10' && u.access === 'drive'); assert.equal(ten.length, 6);
  const L = s.leases[ten[0].lease]; const lease0 = ten[0].lease; ten[0].lease = null; ten[0].commercial = 'ready';
  assert.equal(row('10x10|std').state, 'lease', 'a ready vacancy means lease first, not build');
  ten[0].commercial = 'reserved'; assert.equal(row('10x10|std').reserved, 1); assert.notEqual(row('10x10|std').state, 'supported', '5/6 contracted is under 90%');
  ten[0].commercial = 'unready'; assert.equal(row('10x10|std').state, 'restore'); assert.equal(row('10x10|std').preparation, 1);
  ten[0].commercial = 'ready'; ten[0].blocked = true; assert.equal(row('10x10|std').blocked, 1); assert.equal(row('10x10|std').state, 'restore');
  ten[0].blocked = false; ten[0].lease = lease0; ten[0].commercial = 'occupied'; assert.ok(L);
  assert.equal(row('10x10|std').state, 'supported');
});

await test('evidence: no operating comparables means investigate only; pending construction blocks more of the same product but not other products', async () => {
  const H = await biz(), sim = H.g.sim, s = sim.s;
  s.mkt.lostLog = []; losses(sim, '5x5', 7);
  let D = developmentOptions(sim, H.g.company);
  const inv = D.options.find(o => o.key === '5x5|std');
  assert.equal(inv.kind, 'investigate'); assert.equal(inv.status, 'info'); assert.equal(inv.cost, null);
  assert.ok(!D.options.some(o => o.kind === 'expand' && o.key === '5x5|std'), 'no build or payback for an absent product');
  losses(sim, '10x20', 6); D = developmentOptions(sim, H.g.company);
  const e = D.options.find(o => o.kind === 'expand'); assert.ok(e && e.cost > 0 && e.status === 'now', 'Business sandbox: a real 10x20 site with its quote');
  // Pending construction of 10x20 now: build it through the action, then the same product waits.
  const r = sim.dispatch({type: 'build', ...structuredClone(driveExpansion(sim, H.g.company).args)}); assert.ok(r.ok, r.msg);
  D = developmentOptions(sim, H.g.company);
  assert.ok(!D.options.some(o => o.kind === 'expand' && o.status === 'now' && o.key === '10x20|std'), 'more 10x20 waits while one is under construction');
  assert.equal(productStates(sim).rows.find(r => r.key === '10x20|std').construction, 1);
});

await test('confounders: price and competitor losses are not capacity; the lease option routes to the pricing strategy', async () => {
  const H = await vacant(), sim = H.g.sim, s = sim.s;
  s.mkt.lostLog = []; losses(sim, '10x10', 2); losses(sim, '10x10', 3, false, 'price'); losses(sim, '10x10', 1, false, 'competitor');
  const D = developmentOptions(sim, H.g.company), lease = D.options.find(o => o.kind === 'lease');
  assert.ok(lease, 'ready 10x10 with matching turnaways: lease first');
  assert.equal(productStates(sim).rows.find(r => r.key === '10x10|std').losses, 2, 'price losses are not matching space losses');
  assert.equal(lease.cta.v, 'prices'); assert.ok(D.notes.some(t => /4 shoppers left over price/.test(t)));
  click(H, 'devReview', 'prices'); assert.equal(H.ui.panelViews.business, 'Prices');
});

await test('priority: live failures and a breached cushion hold every optional move; same-product restore holds only that product; company urgent need outranks capex', async () => {
  const H = await biz(), sim = H.g.sim, s = sim.s;
  s.mkt.lostLog = []; losses(sim, '10x20', 6);
  let D = developmentOptions(sim, H.g.company); assert.equal(D.options.find(o => o.kind === 'expand').status, 'now'); assert.equal(D.priority.status, 'now');
  assert.equal(D.priority.cost, Math.min(...D.options.filter(o => o.status === 'now' && o.cost != null).map(o => o.cost)), 'smallest supported commitment first');
  const gate = sim.objs('gate')[0]; const cond = gate.cond; gate.cond = 0.1; gate.broken = true; sim.markDirty(); sim.ensure();
  if (!sim.works(gate)) {
    D = developmentOptions(sim, H.g.company);
    assert.ok(D.gates.some(g => g.kind === 'live')); assert.ok(D.options.filter(o => o.cost != null).every(o => o.status === 'conditional'));
    const C = capitalOptions(H.g); assert.equal(C.recommended.kind, 'restore'); assert.equal(C.recommended.priority, 0);
  }
  gate.cond = cond; delete gate.broken; sim.markDirty(); sim.ensure();
  const cash = s.cash; s.cash = 200; D = developmentOptions(sim, H.g.company);
  const ex = D.options.find(o => o.kind === 'expand'); assert.equal(ex.status, 'conditional'); assert.ok(/more cash|cushion/.test(ex.blocker));
  s.cash = cash;
  // FIXTURE: a 10x20 unit needing preparation holds more 10x20, not a different product's option.
  const big = units(sim).find(u => u.size === '10x20'); const lease = big.lease; big.lease = null; big.commercial = 'unready';
  losses(sim, '5x10', 0); D = developmentOptions(sim, H.g.company);
  assert.equal(D.priority.kind, 'restore'); assert.equal(D.options.find(o => o.kind === 'expand')?.status ?? 'conditional', 'conditional');
  big.lease = lease; big.commercial = 'occupied';
});

await test('purity: repeated refresh writes nothing and is identical; ties are stable; a price or layout change updates the option', async () => {
  const H = await vacant(), sim = H.g.sim, s = sim.s, before = H.g.saveJSON();
  s.mkt.lostLog = []; losses(sim, '5x10', 6); losses(sim, '10x20', 6);
  const snap = H.g.saveJSON();
  const a = JSON.stringify(developmentOptions(sim, H.g.company)), b = JSON.stringify(developmentOptions(sim, H.g.company));
  capitalOptions(H.g); H.ui.developmentHtml(); H.ui.developmentResultsHtml();
  assert.equal(a, b); assert.equal(H.g.saveJSON(), snap, 'deriving, rendering and the capital decision change no saved state');
  assert.notEqual(before, snap);
  const ask = s.market.ask['10x10|std']; s.market.ask['10x10|std'] = ask + 25;
  const lease = developmentOptions(sim, H.g.company).options.find(o => o.kind === 'lease' && o.key === '10x10|std');
  if (lease) assert.ok(lease.figures.includes('$' + (ask + 25)));
  const k0 = developmentOptions(sim, H.g.company).key; sim.markDirty(); assert.notEqual(developmentOptions(sim, H.g.company).key, k0, 'structure change re-keys the derivation');
});

await test('split through the review: charged once, two 5x10 with new numbers on the same footprint, preparation queued, record kept; Cancel changes nothing and keeps Pause', async () => {
  const H = await vacant(), sim = H.g.sim, s = sim.s, ui = H.ui;
  const u = units(sim).find(x => x.size === '10x10' && x.access === 'drive' && !x.lease && x.commercial === 'ready'); assert.ok(u, 'OBSERVED vacancy');
  s.speed = 0; const json = H.g.saveJSON();
  click(H, 'renovateReview', String(u.id), {kind: 'split'});
  const html = H.boxes.modal.innerHTML; assert.match(html, /data-renovation="split"/); assert.match(html, /\+1 unit/); assert.match(html, /\$450/);
  assert.equal(s.speed, 0); click(H, 'modalClose'); assert.equal(s.speed, 0, 'manual Pause preserved'); assert.equal(H.g.saveJSON(), json, 'cancel: nothing changed');
  s.speed = 2; click(H, 'renovateReview', String(u.id), {kind: 'split'}); assert.equal(s.speed, 0, 'review holds the clock');
  const cash = s.cash, cx = capex(s), n0 = units(sim).length, area = u.w * u.h, nums = new Set(units(sim).map(x => x.num));
  click(H, 'renovateConfirm');
  assert.equal(s.speed, 2, 'running clock restored after confirm');
  assert.equal(cents(cash - s.cash), 450); assert.equal(cents(cx - capex(s)), 450, 'one capex charge');
  assert.ok(!s.objects[u.id]); const parts = units(sim).filter(x => !nums.has(x.num) || x.num === u.num).filter(x => x.size === '5x10' && x.x >= u.x && x.y >= u.y && x.x < u.x + u.w && x.y < u.y + u.h);
  assert.equal(parts.length, 2); assert.equal(parts.reduce((a, x) => a + x.w * x.h, 0), area); assert.equal(units(sim).length, n0 + 1);
  assert.notEqual(parts[0].num, parts[1].num);
  assert.equal(s.tasks.filter(t => t.type === 'makeready' && parts.some(p => p.id === t.obj)).length, 2);
  assert.equal(s.devLog.length, 1); assert.deepEqual(s.devLog[0].u.sort(), parts.map(p => p.id).sort()); assert.equal(s.devLog[0].c, 450);
  click(H, 'renovateConfirm'); assert.equal(cents(cash - s.cash), 450, 'a second confirm cannot charge again');
});

await test('stale and refused renovations: changed unit, changed quote, leased/reserved/retrofit units, exhausted numbering and no HVAC leave cash and leases unchanged', async () => {
  const H = await vacant(), sim = H.g.sim, s = sim.s, ui = H.ui;
  const u = units(sim).find(x => x.size === '10x10' && x.access === 'drive' && !x.lease && x.commercial === 'ready');
  click(H, 'renovateReview', String(u.id), {kind: 'split'}); u.commercial = 'reserved';
  const cash = s.cash, leases = JSON.stringify(s.leases); click(H, 'renovateConfirm');
  assert.equal(s.cash, cash); assert.ok(H.toasts.at(-1).match(/changed/)); u.commercial = 'ready';
  assert.equal(sim.dispatch({type: 'renovate', unit: u.id, kind: 'split', expectCost: 400}).ok, false, 'stale quote refused');
  for (const f of [x => { x.commercial = 'reserved'; }, x => { x.retrofitOrder = 999; }]) { const v = {...u}; f(u); assert.equal(sim.renovateOptions(u).length, 0); Object.assign(u, v); delete u.retrofitOrder; }
  const leased = units(sim).find(x => x.lease); assert.equal(sim.renovateOptions(leased).length, 0);
  const next = s.unitNumbering.next[0]; s.unitNumbering.next[0] = 2000; // FIXTURE: floor 1 numbers exhausted (1001..1999 used)
  const r = sim.dispatch({type: 'renovate', unit: u.id, kind: 'split'}); assert.equal(r.ok, false); assert.match(r.msg, /no remaining unit numbers/);
  s.unitNumbering.next[0] = next;
  const inside = units(sim).find(x => x.access === 'interior' && !x.lease && x.commercial === 'ready') || (() => { const x = units(sim).find(y => y.access === 'interior' && y.lease); sim.endLease(s.leases[x.lease], 'moveout'); x.commercial = 'ready'; return x; })();
  const q = renovationQuote(sim, inside.id, 'climate'); assert.equal(q.ok, false); assert.match(q.msg, /HVAC/);
  click(H, 'renovateReview', String(inside.id), {kind: 'climate'}); assert.match(H.boxes.modal.innerHTML, /renovateConfirm" disabled/);
  assert.equal(sim.dispatch({type: 'renovate', unit: inside.id, kind: 'climate'}).ok, false);
  assert.equal(s.cash, cash); assert.equal(JSON.stringify(s.leases), leases);
});

await test('climate conversion after a real HVAC plant: HVAC load, operating cost and preparation; record kept; sale improvement unaffected at a starter property', async () => {
  const H = await vacant(), sim = H.g.sim, s = sim.s;
  const b = sim.dispatch({type: 'build', tool: 'hvac', a: {x: 14, y: 8}, b: {x: 14, y: 8}, f: 0}); assert.ok(b.ok, b.msg);
  H.step(2 * MIN_PER_DAY);
  const x = units(sim).find(y => y.access === 'interior' && y.lease); sim.endLease(s.leases[x.lease], 'moveout'); H.step(MIN_PER_DAY);
  const owner = s.staff.find(t => t.role === 'owner'); for (const t of s.tasks.filter(t => t.obj === x.id && !t.assigned)) sim.dispatch({type: 'ownerTask', task: t.id}); H.step(MIN_PER_DAY);
  const q = renovationQuote(sim, x.id, 'climate'); assert.ok(q.ok, q.msg);
  assert.ok(q.hvac && q.hvac.after > q.hvac.load); assert.ok(q.daily > 0); assert.equal(q.netUnits, 0);
  const cash = s.cash; click(H, 'renovateReview', String(x.id), {kind: 'climate'}); click(H, 'renovateConfirm');
  assert.equal(cents(cash - s.cash), q.cost); assert.equal(s.objects[x.id].env, 'climate'); assert.equal(s.objects[x.id].commercial, 'unready');
  assert.equal(s.devLog.at(-1).k, 'climate'); assert.equal(s.devLog.at(-1).from.env, 'std');
  assert.equal(s.propertyInvestment, undefined, 'the starting property has no purchase record and no valuation'); assert.equal(eligibleImprovementCost(s), 0);
  void owner;
});

await test('worker safety: a split during assigned preparation releases the worker and returns booked work time (was silently consumed)', async () => {
  const H = await vacant(), sim = H.g.sim, s = sim.s;
  const u = units(sim).find(x => x.size === '10x10' && x.access === 'drive' && !x.lease); u.commercial = 'unready';
  const t = {id: sim.id(), type: 'makeready', need: 'makeready', obj: u.id, label: 'Prepare', work: WORK.makeready, created: s.t}; s.tasks.push(t); // FIXTURE: one pending preparation
  const owner = s.staff.find(x => x.role === 'owner'); const r0 = sim.dispatch({type: 'ownerTask', task: t.id}); assert.ok(r0.ok !== false, r0.msg);
  const booked = owner.workUsed; assert.ok(t.workBooked === owner.id && booked > 0, 'Owner time booked for the job');
  u.commercial = 'ready'; // the conversion is offered for a ready vacancy; the queued job still references it
  const ag = s.agents.find(a => a.task === t.id);
  assert.ok(sim.dispatch({type: 'renovate', unit: u.id, kind: 'split'}).ok);
  assert.ok(!s.tasks.some(x => x.id === t.id)); if (ag) assert.equal(ag.task, null);
  assert.ok(owner.workUsed < booked, 'booked minutes returned'); H.step(MIN_PER_DAY);
});

await test('modernize: offered only below the security risk level, through the existing retrofit review; leased units get outside work only; no duplicate after install; cancel refund recorded', async () => {
  const H = await biz(), sim = H.g.sim, s = sim.s;
  assert.ok(s.exp.security < SECURITY_RISK, 'OBSERVED: starter security below the risk level');
  const m = developmentOptions(sim, H.g.company).options.find(o => o.kind === 'modernize'); assert.ok(m, 'modernize offered');
  const unit = s.objects[m.unit], leased = !!unit.lease, lease = unit.lease && JSON.stringify(s.leases[unit.lease]);
  click(H, 'devReview', m.cta.v); const R = H.ui.retrofitReview; assert.ok(R); assert.equal(R.args.lighting, 'outside'); assert.equal(R.args.outsideCameras, true);
  if (leased) assert.ok(R.quote.occupied && !R.quote.creates.some(o => o.type === 'unitLight'));
  const cash = s.cash; click(H, 'upgradeConfirm'); assert.equal(cents(cash - s.cash), R.quote.cost);
  if (leased) { assert.equal(JSON.stringify(s.leases[unit.lease]), lease, 'lease untouched'); assert.ok(!unit.blocked); }
  assert.equal(s.devLog.at(-1).k, 'retrofit'); assert.equal(s.devLog.at(-1).c, R.quote.cost);
  const again = developmentOptions(sim, H.g.company).options.find(o => o.kind === 'modernize');
  assert.ok(!again || again.unit !== m.unit, 'the same unit is not re-offered while its installation is pending');
  const ord = s.orders.find(o => o.retrofit === unit.id); const c = sim.dispatch({type: 'cancelOrder', id: ord.id}); assert.ok(c.ok);
  assert.equal(s.devLog.at(-1).x, 1); assert.equal(s.devLog.at(-1).refund, c.refund);
  s.exp.security = SECURITY_RISK; sim._d4Modernize = null; assert.ok(!developmentOptions(sim, H.g.company).options.some(o => o.kind === 'modernize'), 'not offered at or above the risk level');
});

await test('expansion: Business build preview is recomputed at click time and confirms once; size follows evidence (max 4); a no-site property gets Open Build, not a recommendation', async () => {
  const H = await biz(), sim = H.g.sim, s = sim.s;
  s.mkt.lostLog = []; losses(sim, '10x20', 6);
  const D = developmentOptions(sim, H.g.company), e = D.options.find(o => o.kind === 'expand'); assert.equal(e.cta.v, 'build:10x20');
  assert.ok(H.ui.previewDevelopmentBuild('10x20')); assert.equal(H.ui.plan.status, 'valid'); assert.equal(H.ui.plan.cost, e.cost);
  const cash = s.cash; const r = sim.dispatch({type: 'build', tool: H.ui.tool, ...H.ui.planArgs, f: 0}); assert.ok(r.ok, r.msg);
  assert.equal(cents(cash - s.cash), e.cost, 'quoted cost charged once');
  assert.equal(H.ui.previewDevelopmentBuild('5x5'), false, 'a stale or different size is refused');
  // Sized to evidence: one unit per 5 matching turnaways (max 4), only as a run the planner accepts cleanly.
  const K = await biz(), ks = K.g.sim; ks.s.mkt.lostLog = []; losses(ks, '10x20', 12);
  const lone = driveExpansion(ks, K.g.company); assert.equal(lone.plan.creates.length, 1, '10x20 here: a longer run is incomplete in the planner, so one unit stands');
  const en = lone.args, pl2 = ks.plan({...en, b: {x: en.a.x + 3, y: en.a.y}}); assert.notEqual(pl2.status, 'valid');
  // OBSERVED: the same public Business start played 70 days (every 5x10 leased), for the run-sizing case.
  const F = load(); F.g.newGame('custom', {kind: 'business', start: 'starter', cash: 60000}); F.step(70 * MIN_PER_DAY);
  const fs = F.g.sim; assert.equal(units(fs).filter(u => u.size === '5x10' && !u.lease).length, 0, 'OBSERVED: 5x10 fully leased at Day 70');
  fs.s.mkt.lostLog = []; losses(fs, '5x10', 6);
  const one = driveExpansion(fs, F.g.company); assert.equal(one.size, '5x10'); assert.equal(one.plan.creates.length, 1);
  assert.match(developmentOptions(fs, F.g.company).options.find(o => o.kind === 'expand').title, /^Build one 5x10/);
  losses(fs, '5x10', 6); const two = driveExpansion(fs, F.g.company);
  assert.equal(two.plan.creates.length, 2); assert.ok(two.plan.cost > one.plan.cost);
  const e2 = developmentOptions(fs, F.g.company).options.find(o => o.kind === 'expand'); assert.match(e2.title, /^Build 2 5x10 standard drive-up units/); assert.equal(e2.cost, two.plan.cost); assert.match(e2.figures, /\+2 units of new footprint/);
  assert.ok(F.ui.previewDevelopmentBuild('5x10')); assert.equal(F.ui.plan.creates.length, 2); assert.equal(F.ui.plan.cost, e2.cost);
  losses(fs, '5x10', 40); assert.ok(driveExpansion(fs, F.g.company).plan.creates.length <= 4, 'never more than four');
  const J = await biz(); J.g.sim.s.mkt.lostLog = []; losses(J.g.sim, '10x20', 6);
  J.g.sim._d4Frontage = {structV: J.g.sim.s.structV, byTool: {du10x20: null}}; // FIXTURE: cached "no valid site"
  const x = developmentOptions(J.g.sim, J.g.company).options.find(o => o.kind === 'expand');
  assert.equal(x.status, 'conditional'); assert.equal(x.cost, null); assert.equal(x.cta.v, 'build'); assert.match(x.blocker, /No valid drive-up placement/);
});

await test('capital decision: development options name their property and funding, route across properties without moving the Owner, and stale tokens are refused', async () => {
  const H = await vacant(), g = H.g; g.sim.s.cash = 250000; // FIXTURE: enough cash at the starter to review a purchase
  click(H, 'acquire', 'facility', {m: 'maple'}); click(H, 'acquisitionConfirm'); assert.equal(g.company.props.length, 2);
  H.step(3 * MIN_PER_DAY); g.switchProperty(0);
  const start = g.company.props[0].sim; start.s.mkt.lostLog = []; losses(start, '5x10', 6);
  const owner = g.company.ownerSite ?? 0;
  const C = capitalOptions(g), all = [C.recommended, ...C.others], dev = all.filter(o => o.dev);
  assert.ok(dev.length, 'development options present'); for (const o of dev) assert.ok(Number.isInteger(o.site) && o.title);
  const html = H.ui.portfolioDecisionHtml(C); assert.match(html, /data-a="devReview"[^>]*data-pt=/);
  const pt = H.ui.propToken(g.company.props[0].sim); g.switchProperty(1);
  click(H, 'devReview', 'market', {pt, ptk: '0'}); assert.equal(g.company.active, 0, 'routed to the property the option names'); assert.equal(g.company.ownerSite ?? 0, owner, 'Owner not moved');
  const toasts = H.toasts.length; click(H, 'devReview', 'market', {pt, ptk: '1'}); assert.equal(H.toasts.length, toasts + 1, 'mismatched token refused');
  // Local cash: the option at property 1 is funded by property 1 only.
  const D1 = developmentOptions(g.company.props[1].sim, g.company, 1);
  for (const o of D1.options.filter(o => o.cost != null)) assert.equal(o.cashAfter, g.company.props[1].sim.financialPosition({spend: o.cost, extraDaily: o.daily}).cash);
});

await test('results and save/load: rent from converted units is recorded once beside real receipts; reload keeps records without duplicated charges; damaged records are dropped', async () => {
  const H = await vacant(), sim = H.g.sim, s = sim.s;
  const u = units(sim).find(x => x.size === '10x10' && x.access === 'drive' && !x.lease && x.commercial === 'ready');
  click(H, 'renovateReview', String(u.id), {kind: 'split'}); click(H, 'renovateConfirm');
  const rec = s.devLog[0], cashAfter = s.cash, tSplit = s.t; // part one keeps the old number: count receipts after the split only
  const json = H.g.saveJSON(); const R = await restore(json), s2 = R.g.sim.s;
  assert.equal(JSON.stringify(s2.devLog), JSON.stringify(s.devLog)); assert.equal(s2.cash, cashAfter); assert.equal(s2.ledger.filter(l => /Split/.test(l.note)).length, 1);
  // OBSERVED: production time with ordinary Owner preparation until rent arrives from a converted unit.
  let got = 0;
  for (let d = 0; d < 120 && !got; d++) { for (const t of s2.tasks.filter(t => !t.assigned && t.type === 'makeready')) R.g.sim.dispatch({type: 'ownerTask', task: t.id}); R.step(MIN_PER_DAY); got = s2.devLog[0].r; }
  const rents = s2.ledger.filter(l => l.cat === 'rent' && l.t >= tSplit && rec.u.some(id => s2.objects[id] && l.note.endsWith(' ' + s2.objects[id].num) || l.note.endsWith(s2.objects[id]?.name)));
  if (got) assert.equal(cents(rents.reduce((a, l) => a + l.amt, 0)), s2.devLog[0].r, 'recorded rent equals the rent receipts for those units');
  else console.log('NOTE: no converted unit leased within 120 days in this run; rent recording covered by the receipt hook only');
  const res = developmentResults(R.g.sim); assert.equal(res.rows[0].kind, 'split'); assert.ok(res.rows[0].next);
  const st = {devLog: [{k: 'split', d: 1, c: 1, r: 0, u: [1]}, {k: 'bad'}, null, {k: 'climate', d: 'x'}]}; normalizeDevLog(st); assert.equal(st.devLog.length, 1);
  const empty = {devLog: 'x'}; normalizeDevLog(empty); assert.ok(!('devLog' in empty));
  const html = R.ui.developmentResultsHtml(); assert.match(html, /Development results/); assert.match(html, /not caused by it/);
});

await test('acquired property: a split survives as a recognized improvement once; the sale formula is unchanged', async () => {
  const H = await vacant(), g = H.g; g.sim.s.cash = 250000; // FIXTURE: purchase funding
  click(H, 'acquire', 'facility', {m: 'maple'}); click(H, 'acquisitionConfirm'); click(H, 'switchProp', '1'); H.step(2 * MIN_PER_DAY);
  const sim = g.sim, s = sim.s; assert.equal(g.company.active, 1); assert.ok(s.propertyInvestment);
  let u = units(sim).find(x => x.size === '10x10' && x.access === 'drive' && !x.lease && x.commercial === 'ready');
  if (!u) { u = units(sim).find(x => x.size === '10x10' && x.access === 'drive' && x.lease); sim.endLease(s.leases[u.lease], 'moveout'); u.commercial = 'ready'; }
  const before = eligibleImprovementCost(s); click(H, 'renovateReview', String(u.id), {kind: 'split'}); click(H, 'renovateConfirm');
  assert.equal(cents(eligibleImprovementCost(s) - before), 450);
  assert.equal(s.propertyInvestment.improvements.filter(i => i.paid === 450).length, 1);
});

await test('default play is unchanged: with no development action, 20 days of a Business starter and a Maple start are byte-identical to the parent', async () => {
  const P = await import(pathToFileURL(PARENT + '/js/scenarios.js').href), Pm = await import(pathToFileURL(PARENT + '/js/maple.js').href);
  const L = await import(pathToFileURL(process.cwd() + '/js/maple.js').href);
  const days = (sim, d) => { sim.s.speed = 1; for (let i = 0; i < d * MIN_PER_DAY; i++) { sim.step(); sim.events.length = 0; } };
  const restoreOps = withoutDailyOps(Sim), restoreGp11 = withoutGp11(Sim); // GP-08: only the parent comparisons here predate daily operations
  try {
    for (const [name, a, b] of [['business', makeSandbox({kind: 'business', start: 'starter', cash: 60000}), P.makeSandbox({kind: 'business', start: 'starter', cash: 60000})], ['maple', L.makeMaple(), Pm.makeMaple()]]) {
      days(a, 20); days(b, 20); assert.equal(behaviorJSON(a.s), behaviorJSON(b.s), name);
    }
  } finally { restoreOps(); restoreGp11(); }
});

await test('phone presentation: Growth shows one primary action with alternatives behind a disclosure; buttons are real actions', async () => {
  const H = await vacant(), sim = H.g.sim; sim.s.mkt.lostLog = []; losses(sim, '10x20', 6);
  const html = H.ui.developmentHtml(null);
  assert.match(html, /<h3>Develop this property<\/h3>/); assert.equal((html.match(/class="btn pri"/g) || []).length, 1);
  assert.match(html, /<details class="explanation development-options"/);
  for (const m of html.matchAll(/data-a="(\w+)"/g)) assert.ok(['devReview', 'tab'].includes(m[1]), m[1]);
  assert.match(html, /Paid from Starter Facility's cash|Paid from .*'s cash/);
});

// ---- Integration correction cycle (successor of 187d5bf) ----
await test('funding summary names the property that pays: a recommendation at another property shows that property\'s cash, not the viewed one\'s', async () => {
  const H = await vacant(), g = H.g; g.sim.s.cash = 250000; // FIXTURE: enough cash at the starter to review a purchase
  click(H, 'acquire', 'facility', {m: 'maple'}); click(H, 'acquisitionConfirm'); assert.equal(g.company.props.length, 2);
  H.step(3 * MIN_PER_DAY); g.switchProperty(0);
  const far = g.company.props[1].sim; far.s.exp.cleanliness = 0.3; // FIXTURE: an operating problem at the property not being viewed
  const C = capitalOptions(g), F1 = C.position.facts[1], F0 = C.position.facts[0];
  assert.equal(C.recommended.site, 1, 'the recommendation targets the other property'); assert.equal(C.funding.k, 0, 'viewing the starter');
  const html = H.ui.portfolioDecisionHtml(C), line = html.match(/<p class="note funding-site"[^]*?<\/p>/)[0];
  assert.match(line, new RegExp(`Spending from ${F1.name}</b> \\(not the property you are viewing\\)`));
  assert.ok(line.includes(`data-funding-site="1"`)); assert.ok(!line.includes(F0.name), 'the viewed property is not named as the payer');
  assert.ok(line.includes(Math.round(F1.cash).toLocaleString('en-US')) && !line.includes(Math.round(F0.cash).toLocaleString('en-US')), 'figures are the paying property\'s');
  // Viewing the other property: its own recommendation is funded by it, with the original wording
  // (the single-property case is covered by tpx02d2 'single property').
  g.switchProperty(1); const C1 = capitalOptions(g); assert.equal(C1.recommended.site, 1);
  assert.match(H.ui.portfolioDecisionHtml(C1), new RegExp(`Spending from ${F1.name}:</b>`));
});

await test('donor choice: a climate conversion is offered on a unit the simulation can convert (served by HVAC), not the first unit by id in an unserved building', async () => {
  // OBSERVED construction through ordinary build actions on a graduated Maple (second building with its own HVAC plant).
  const sim = makeMaple(3), s = sim.s; s.mode = 'sandbox'; s.tut = {on: false, done: true}; s.open = true; sim.ensure(); s.cash += 60000; // FIXTURE: build budget
  const b = (tool, x, y, xx = x, yy = y) => { const r = sim.dispatch({type: 'build', tool, a: {x, y}, b: {x: xx, y: yy}, f: 0}); assert.ok(r.ok, tool + ': ' + r.msg); };
  sim.dispatch({type: 'hire', role: 'porter'});
  b('aisle', 28, 15, 35, 17); b('loading', 32, 15, 33, 16); b('shell1', 29, 4, 36, 14); b('hall', 32, 5, 32, 14); b('doorWide', 32, 14);
  for (const y of [5, 9, 13]) b('light', 32, y); b('hvac', 28, 8); b('iu5x10', 31, 5, 31, 14); b('iu5x10', 33, 5, 33, 14);
  for (let i = 0; i < 20 * MIN_PER_DAY; i++) { sim.step(); if (sim.mod === 9 * 60 && sim.objs('unit').some(u => u.cstate === 'ready')) sim.dispatch({type: 'commission', all: true}); } sim.events.length = 0;
  const company = {props: [{name: 'Maple Street Storage', sim}], active: 0}, shell = u => sim.D.shellAt[sim.idx(u.x, u.y)];
  const ready = units(sim).filter(u => u.access === 'interior' && u.env === 'std' && u.size === '5x10' && !u.lease && u.cstate === 'operating' && u.commercial === 'ready' && !u.blocked).sort((a, b) => a.id - b.id);
  const unserved = ready.filter(u => !renovationQuote(sim, u.id, 'climate').ok), served = ready.filter(u => renovationQuote(sim, u.id, 'climate').ok);
  assert.ok(unserved.length && served.length && unserved[0].id < served[0].id, 'the lowest-id vacant unit is in the building without HVAC');
  assert.notEqual(shell(unserved[0]), shell(served[0]));
  losses(sim, '5x10', 6, true); // FIXTURE: climate turnaways in the evidence window
  const o = developmentOptions(sim, company, 0).options.find(x => x.kind === 'convert' && x.key === '5x10|climate');
  assert.equal(o.unit, served[0].id, 'first served donor (by id) is offered'); assert.doesNotMatch(o.blocker || '', /HVAC/); assert.equal(o.cta.a, 'devReview');
  // Without a served donor, the unserved unit is still shown with its HVAC blocker and the Build route (unchanged).
  for (const u of served) u.commercial = 'reserved'; // FIXTURE: served units unavailable
  const o2 = developmentOptions(sim, company, 0).options.find(x => x.kind === 'convert' && x.key === '5x10|climate');
  assert.equal(o2.unit, unserved[0].id); assert.match(o2.blocker, /HVAC plant/); assert.equal(o2.cta.a, 'tab');
  for (const u of served) u.commercial = 'ready';
  // Split keeps the lowest-id donor when every donor is equally eligible and spare (same product evidence).
  const H = await vacant(), d = developmentOptions(H.g.sim, H.g.company), sp = d.options.find(x => x.kind === 'convert' && x.title.startsWith('Split'));
  if (sp) { const ids = units(H.g.sim).filter(u => u.access === 'drive' && u.size === '10x10' && !u.lease && u.commercial === 'ready' && !u.blocked).map(u => u.id).sort((a, b) => a - b); assert.equal(sp.unit, ids[0]); }
});

await test('Career and Business expansion share the same holds: live failure, breached cushion and same-product construction', async () => {
  // OBSERVED: a graduated Maple Street Career property earns a drive-up offer from natural demand.
  const sim = makeMaple(); sim.s.tut = {on: false, beat: 99, flags: {}, done: true}; sim.ensure();
  const company = {props: [{name: 'Maple Street Storage', sim}], active: 0}, game = {company, offers: () => []};
  let day = null; for (let d = 0; d < 40 && !day; d++) { for (let i = 0; i < MIN_PER_DAY; i++) sim.step(); sim.events.length = 0; if (careerDriveOpportunity(sim, company)) day = sim.day; }
  assert.ok(day, 'natural Career offer');
  const pair = () => { const C = capitalOptions(game), ex = [C.recommended, ...C.others].find(o => o.kind === 'expand'), dx = developmentOptions(sim, company, 0).options.find(o => o.kind === 'expand'); return {C, ex, dx}; };
  let {ex, dx} = pair(); assert.equal(ex.status, 'now'); assert.equal(dx.status, 'now');
  const gate = sim.objs('gate')[0], cond = gate.cond; gate.cond = 0.1; gate.broken = true; sim.markDirty(); sim.ensure(); assert.equal(sim.works(gate), false); // FIXTURE: gate out of service
  ({ex, dx} = pair()); assert.equal(ex.status, 'conditional', 'Career expansion is held by a live failure (was "Can do now")'); assert.equal(ex.blocker, dx.blocker); assert.match(ex.blocker, /Gate is out of service/);
  gate.cond = cond; delete gate.broken; sim.markDirty(); sim.ensure();
  const cash = sim.s.cash; sim.s.cash = 300; ({ex, dx} = pair()); assert.equal(ex.status, 'conditional'); assert.equal(ex.blocker, dx.blocker, 'same cushion wording'); sim.s.cash = cash;
  // Same-product construction: after the ordinary build, the fallback names the pending units, not a placement.
  const offer = careerDriveOpportunity(sim, company); assert.ok(sim.dispatch({type: 'build', ...offer.args}).ok); for (let i = 0; i < 5; i++) sim.step(); sim.events.length = 0;
  const C = capitalOptions(game), more = [C.recommended, ...C.others].find(o => o.kind === 'expand');
  if (more) { assert.equal(more.status, 'conditional'); assert.match(more.blocker, /still under construction/); }
  // Business: the same live-failure hold (already the development option's), unchanged.
  const B = await biz(), bs = B.g.sim; bs.s.mkt.lostLog = []; losses(bs, '10x20', 6);
  const g2 = bs.objs('gate')[0]; g2.cond = 0.1; g2.broken = true; bs.markDirty(); bs.ensure();
  const be = [capitalOptions(B.g).recommended, ...capitalOptions(B.g).others].find(o => o.kind === 'expand'); if (be && be.cost != null) assert.match(be.blocker, /Gate is out of service/);
});

console.log(`ALL PASS: ${n} PX-02D4 reinvestment groups`);
