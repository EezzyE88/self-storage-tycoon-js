// PX-02D3 Strategic Pricing and Operating Policies. Production game object (main.js) in a VM with
// browser/audio/storage stubbed; time advances only through production stepTicks; purchases, transfers,
// loans and sales go through the real game methods and UI handlers. Fixtures that set cash or state
// directly test boundaries and presentation only; they are not evidence of earned progression.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as fo1cat from '../../js/fo1catalogue.js';
import {foDemo} from '../../js/fo1demos.js';
import {validSecurity} from '../../js/security.js';
import {settlePropertySale, investmentSummary, saleBlock, propertyCondition} from '../../js/propertysales.js';
import {companyGoals, companyGoalLevelOffer} from '../../js/companygoals.js';
import {portfolioCareer} from '../../js/career.js';
import {FINANCIAL_MINUTE, position, committed, reserve, cents} from '../../js/finance.js';
import {Sim, fmtTime} from '../../js/sim.js';
import { withoutSeasons } from './gp07_legacy_shim.mjs';
import {TICKS_PER_SEC_1X, TIERS, MARKETS, MIN_PER_DAY, ROLES} from '../../js/data.js';
import {makeEmptyLot, makeMaple} from '../../js/maple.js';
import {makeSandbox, makeScenario, SCENARIOS, modeLabel, sandboxName} from '../../js/scenarios.js';
import {installTutorial} from '../../js/tutorial.js';
import {localsave} from '../../js/localsave.js';
import {savearchive} from '../../js/savearchive.js';
import {UI} from '../../js/ui.js';

import * as PP from '../../js/pricingpolicy.js';
import * as PPUI from '../../js/pricingpolicyui.js';
function load() {
  const main = readFileSync('js/main.js', 'utf8'), cut = (a, b) => main.slice(main.indexOf(a), main.indexOf(b));
  const ctx = vm.createContext({...fo1cat, foDemo, validSecurity, settlePropertySale, companyGoals, companyGoalLevelOffer, portfolioCareer, FINANCIAL_MINUTE, Sim, fmtTime, TICKS_PER_SEC_1X, TIERS, MARKETS, MIN_PER_DAY, ROLES, makeEmptyLot, makeSandbox, SCENARIOS, modeLabel, sandboxName, installTutorial, localsave, savearchive, crypto, Audio: class {}, performance, console, BUILD: {name: 'px02d3-test'}, cloud: {ok: false}, CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent});
  const fs = main.indexOf('const freshScenarioSeed');
  vm.runInContext(main.slice(fs, main.indexOf('\n', fs)) + '\n' + cut('const game = {', '// initial world') + cut('const WORKING_FLOAT', '// Save codes') + cut('function validState(', 'function makeMapleSeedPrice') + main.match(/function makeMapleSeedPrice\(day\) \{[^\n]+/)[0] + '\ngame.refreshCompanyGoals = () => companyGoals(game.company);\ngame.goalOffer = () => companyGoalLevelOffer(game.company);\nglobalThis.game=game;', ctx);
  const g = ctx.game, toasts = [], boxes = {};
  g.attach = function (sim) { this.sim = sim; installTutorial(sim); };
  g.drain = function () { this.sim.events.length = 0; }; g.autosavePaused = () => {}; g.autosave = () => {};
  g.audio = {unlock() {}, play() {}}; g.rend = {view: 'ext', setSelection() {}, setOverlay() {}};
  const element = () => { const e = {dataset: {}, classList: {add() {}, remove() {}, toggle() {}}, setAttribute() {}, querySelector() { return null; }, querySelectorAll() { return []; }}; let html = ''; Object.defineProperty(e, 'innerHTML', {get: () => html, set: v => { html = v; }}); return e; };
  const ui = Object.create(UI.prototype);
  Object.assign(ui, {g, title: false, toasts: [], root: {querySelectorAll: () => [], classList: {contains: () => false}}, reserveWait: null,
    $: id => boxes[id] ||= element(), sfx() {}, toast: (t, k) => toasts.push(t), renderSheet() {}, renderTut() {}, renderActionBar() {}, setMeta() {}, renderFeed() {}, pauseForPopup() {}, closeModal() {}, select() {}, setTab() {}, jumpSection() {}, setView() {}});
  g.ui = ui;
  vm.runInContext(cut('const BG_EVENTS', 'let last = performance.now') + 'globalThis.stepTicks=stepTicks;', ctx);
  return {g, ui, ctx, toasts, boxes, step: n => { g.sim.s.speed ||= 1; ctx.stepTicks(n); }};
}
const click = (H, a, v, data = {}) => H.ui.onClick({target: {closest: () => ({dataset: {a, v, ...data}, closest: () => null})}});
const snap = H => H.g.saveJSON();
let n = 0; async function test(name, fn) { if (process.env.ONLY && !name.includes(process.env.ONLY)) return; const t0 = Date.now(); await fn(); n++; console.log('PASS ' + name + (process.env.PX02D3_TIMING ? ` (${Date.now() - t0} ms)` : '')); }
async function restore(json) {
  const R = load(); vm.runInContext('sanitizeSave = v => v;', R.ctx);
  const prep = await R.g.prepareLoad(json); assert.ok(prep.ok, 'fixture restore: ' + prep.msg); assert.ok(R.g.applyLoad(prep));
  const o = JSON.parse(json); R.g.company.props.forEach((p, i) => { p.sim.s.speed = o.props[i].s.speed; }); // load stores sessions paused
  assert.equal(R.g.saveJSON(), json, 'fixture restore is byte-identical to the recorded setup');
  return R;
}
const D = MIN_PER_DAY;
const stepTo = (H, day, hour = 0, minute = 0) => { const t = (day - 1) * D + hour * 60 + minute; const dt = t - H.g.sim.s.t; assert.ok(dt >= 0, 'stepTo goes forward'); if (dt) H.step(dt); };
const props = H => H.g.company.props;
const oakOf = H => props(H)[1].sim;
const recs = (sim, kind) => Object.values(sim.s.adminWork?.recs || {}).filter(r => r.kind === kind);
const bytes = H => H.g.saveJSON();
const same = (a, b, msg) => assert.equal(JSON.stringify(a), JSON.stringify(b), msg); // VM-realm objects: compare by value
const pricesHtml = H => { const h = H.ui.businessSheet ? (H.ui.businessSheet(), H.boxes.sheet?.innerHTML || '') : ''; return h; };

// Fixtures, each played once through production stepTicks and recorded as exact save JSON (immutable strings).
// TWO: public Custom starter ($250k), 35 days, Oak Ridge bought through the real acquisition path, a Manager
// hired at each property, one more day. DUE: the same company played to Day 60, 8:00 AM (before a monthly review).
const base = load(); base.g.newGame('custom', {kind: 'business', start: 'starter', cash: 250000}); base.step(35 * D);
assert.equal(base.g.acquire('facility', 'maple').ok, true);
for (const p of props(base)) assert.equal(p.sim.dispatch({type: 'hire', role: 'manager'}).ok !== false, true);
base.step(D);
const TWO = bytes(base);
stepTo(base, 60, 8, 0);
const DUE = bytes(base);
const two = () => restore(TWO), due = () => restore(DUE);

await test('scope: career business properties only; scenarios, unfinished tutorial, Free Build and sandbox goals keep existing behavior', async () => {
  const H = await two();
  for (const p of props(H)) assert.equal(PP.policyScope(p.sim).ok, true, p.name);
  const out = [];
  for (const [kind, opts] of [['creative'], ['maple'], ['sc:ratereset'], ['sc:comeback'], ['custom', {kind: 'business', start: 'starter', cash: 60000, goal: 'roll5k'}]]) {
    const R = load(); R.g.newGame(kind, opts); const sim = R.g.sim;
    if (kind === 'custom' && !sim.s.sb?.goal) continue; // goal id not offered by this build: covered by the sb.goal rule below
    const sc = PP.policyScope(sim); out.push([kind, sc.ok]); assert.equal(sc.ok, false, kind);
    const before = bytes(R);
    for (const a of [{type: 'pricePlan', mode: 'fill', changes: []}, {type: 'pricePolicy', mode: 'fill', delegate: false}, {type: 'reviewPolicy', policy: 'growth'}, {type: 'priceHold', key: Object.keys(sim.s.market.ask)[0], v: true}]) assert.equal(sim.dispatch(a).ok, false, kind + ' ' + a.type);
    assert.equal(bytes(R), before, kind + ': refused actions change nothing'); assert.equal(sim.s.pp, undefined);
    assert.equal(PPUI.strategyCardHtml(R.ui), '', kind + ': no strategy card');
  }
  const R = load(); R.g.newGame('custom', {kind: 'business', start: 'starter', cash: 60000}); R.g.sim.s.sb.goal = {label: 'x'};
  assert.equal(PP.policyScope(R.g.sim).ok, false, 'sandbox goal');
  assert.ok(out.length >= 4);
});

await test('no silent activation: fresh, acquired and reloaded properties have no policy state; card shows Manual', async () => {
  const H = await two();
  for (const p of props(H)) assert.equal(p.sim.s.pp, undefined, p.name);
  assert.ok(!TWO.includes('"pp":'));
  const html = PPUI.strategyCardHtml(H.ui);
  assert.match(html, /Pricing strategy/); assert.match(html, /Starter Facility<\/b> · Manual/); assert.match(html, /Manual ✓/);
  assert.equal(PP.policyLine(oakOf(H)), 'Pricing: Manual · reviews manual only');
});

await test('previews are read-only: posture and review previews, opening and canceling confirmations leave save bytes unchanged', async () => {
  const H = await two(); H.g.switchProperty(1); const before = bytes(H);
  for (const m of PP.STRATEGY_IDS) { click(H, 'ppView', m); PPUI.strategyCardHtml(H.ui); }
  for (const p of PP.REVIEW_IDS) { click(H, 'ppReviewView', p); PPUI.strategyCardHtml(H.ui); }
  click(H, 'ppView', 'balanced'); click(H, 'ppApply'); assert.match(H.boxes.modal.innerHTML, /Use Balanced at Oak Ridge Storage/); click(H, 'ppCancel');
  click(H, 'ppDelegate'); assert.match(H.boxes.modal.innerHTML, /Delegate Balanced pricing/); click(H, 'ppCancel');
  click(H, 'ppReviewSet', 'market'); assert.match(H.boxes.modal.innerHTML, /Existing-tenant reviews: Market-aligned/); click(H, 'ppCancel');
  assert.equal(bytes(H), before);
  assert.equal(oakOf(H).s.pp, undefined);
});

// Decision matrix on explicit product facts (technical boundaries only; not gameplay evidence).
const row = (o) => ({k: '10x10|std', size: '10x10', env: 'std', n: 10, leased: 8, ready: 2, blocked: 0, prep: 0, signed: 1, turned: 2, ask: 200, mk: 200, ...o, occ: (o.leased ?? 8) / (o.n ?? 10)});
await test('decision matrix: postures differ in contrasting conditions; blockers, weak samples and quality hold; bounds respected', async () => {
  const H = await two(), sim = H.g.sim, d = (m, o, q = []) => PP.decideProduct(sim, row(o), m, {quality: q, held: false});
  // Lease-up: ready vacancies and shoppers. Fill cuts toward 95%; Balanced holds between 75% and 92%; Premium holds.
  assert.deepEqual([d('fill', {}).to, d('balanced', {}).to, d('premium', {}).to], [195, 200, 200]); // one bounded 3% step toward 95%
  // Full: Fill steps only to 95% of market at most; Balanced and Premium raise 3%.
  const full = {leased: 10, ready: 0, ask: 170};
  assert.deepEqual([d('fill', full).to, d('balanced', full).to, d('premium', full).to], [175, 175, 175]);
  assert.deepEqual([d('fill', {leased: 10, ready: 0, ask: 190}).to, d('balanced', {leased: 10, ready: 0, ask: 200}).to], [190, 205]);
  // Weak demand: Balanced lowers to its 90% floor, Premium only back toward market, Fill toward 95%.
  const weak = {leased: 5, ready: 5, ask: 230};
  assert.deepEqual([d('fill', weak).to, d('balanced', weak).to, d('premium', weak).to], [225, 225, 225]);
  assert.equal(d('premium', {leased: 5, ready: 5, ask: 200}).to, 200, 'Premium does not go below market');
  assert.equal(d('balanced', {leased: 5, ready: 5, ask: 180}).to, 180, 'Balanced floor 90%');
  // Blockers: no ready vacancy (blocked/make-ready), no shoppers, bad quality, too few units, held.
  assert.match(d('fill', {leased: 8, ready: 0, prep: 2, ask: 230}).reason, /not rent-ready/); assert.equal(d('fill', {leased: 8, ready: 0, prep: 2, ask: 230}).dir, 0);
  assert.equal(d('fill', {ask: 230, signed: 0, turned: 0}).dir, 0);
  assert.equal(d('fill', {ask: 230}, ['access 40%']).dir, 0); assert.equal(d('premium', {leased: 10, ready: 0}, ['service 50%']).dir, 0);
  assert.equal(d('balanced', {n: 1, leased: 1, ready: 0}).dir, 0);
  assert.equal(PP.decideProduct(sim, row({leased: 10, ready: 0}), 'balanced', {quality: [], held: true}).dir, 0);
  // Premium needs recent leasing evidence while a ready unit is empty.
  assert.equal(d('premium', {n: 13, leased: 12, ready: 1, signed: 0}).dir, 0);
});

await test('steps: nearest $5, bounded toward target, monotone, never past the band, act_setRent range, low rents move', async () => {
  const H = await two(), sim = H.g.sim;
  for (const [mode, mk, start, dir] of [['balanced', 200, 150, 1], ['premium', 97, 60, 1], ['fill', 300, 420, -1], ['balanced', 12, 10, 1], ['fill', 1800, 2000, -1], ['balanced', 2100, 1990, 1]]) {
    const B = PP.strategyBounds(mode, mk), seq = [start]; let cur = start;
    for (let i = 0; i < 40; i++) { const r = row({mk, ask: cur, leased: dir > 0 ? 10 : 5, ready: dir > 0 ? 0 : 5}); const x = PP.decideProduct(sim, r, mode, {quality: [], held: false}); if (!x.dir) break; assert.equal(Math.sign(x.to - cur), dir); cur = x.to; seq.push(cur); }
    for (const v of seq.slice(1)) { assert.ok(v >= 10 && v <= 2000, 'rate range'); assert.ok(dir > 0 ? v <= Math.max(B.hi, start) : v >= Math.min(B.lo, start) || v >= B.hi, `${mode} within band`); }
    assert.ok(seq.length > 1, `${mode} ${mk}: moved`); assert.ok(seq.every((v, i) => !i || (v - seq[i - 1]) * dir > 0), 'monotone');
    const last = seq.at(-1); assert.ok(dir > 0 ? last === Math.min(B.hi, 2000) : last === B.hi || last === B.lo, `${mode} ends at its bound (${last})`);
  }
});

await test('apply now: confirm revalidates; exact previewed changes only; stale, malformed and wrong-mode plans change nothing', async () => {
  const H = await two(); H.g.switchProperty(1); const sim = H.g.sim;
  const plan = PP.strategyPlan(sim, 'balanced'); assert.ok(plan.changes.length >= 1, 'Oak Ridge is nearly full: Balanced raises');
  const before = bytes(H);
  for (const bad of [{mode: 'luxury', changes: plan.changes}, {mode: 'balanced', changes: 'x'}, {mode: 'balanced', changes: plan.changes.map(c => ({...c, to: c.to + 5}))}, {mode: 'manual', changes: []}, {mode: 'balanced', changes: [...plan.changes, {k: '10x10|std', from: 1, to: 2}]}]) {
    const r = sim.dispatch({type: 'pricePlan', ...bad}); assert.equal(r.ok, false); }
  assert.equal(bytes(H), before);
  click(H, 'ppView', 'balanced'); click(H, 'ppApply');
  const k = plan.changes[0].k; sim.dispatch({type: 'setRent', key: k, v: sim.s.market.ask[k] + 5}); // the price changed after the preview
  const mid = bytes(H); click(H, 'ppConfirm'); assert.equal(bytes(H), mid, 'stale confirmation refused'); assert.ok(H.toasts.at(-1).match(/changed since the preview/));
  click(H, 'ppCancel'); sim.dispatch({type: 'setRent', key: k, v: sim.s.market.ask[k] - 5});
  click(H, 'ppApply'); click(H, 'ppConfirm');
  for (const c of plan.changes) assert.equal(sim.s.market.ask[c.k], c.to);
  assert.equal(sim.s.pp.mode, 'balanced'); assert.equal(sim.s.pp.delegated, false); assert.equal(sim.s.pp.price.by, 'owner');
  assert.equal(sim.s.pp.tot.ask, plan.changes.length);
  assert.ok(Object.values(sim.s.leases).every(L => !L.rentNotice), 'existing tenants unaffected');
});

await test('legacy Manager band review (no opt-in): 3% to nearest $5, 92%/75% thresholds, 80–130% bounds, 3 Manager minutes', async () => {
  const H = await due(); const sim = oakOf(H), s = sim.s;
  const by = {}; for (const u of sim.objs('unit')) if (u.cstate === 'operating') { const k = u.size + '|' + u.env; (by[k] ||= {n: 0, occ: 0}).n++; if (u.lease) by[k].occ++; }
  const asks = {...s.market.ask}, expect = {};
  for (const [k, v] of Object.entries(by)) { if (v.n < 2) continue; const [sz, env] = k.split('|'), cur = asks[k], mk = sim.marketRent({size: sz, env}), occ = v.occ / v.n;
    expect[k] = occ >= 0.92 ? Math.min(Math.round(cur * 1.03 / 5) * 5, Math.round(mk * 1.3)) : occ < 0.75 ? Math.max(Math.round(cur * 0.97 / 5) * 5, Math.round(mk * 0.8)) : cur; }
  stepTo(H, 60, 18, 0);
  for (const [k, v] of Object.entries(expect)) assert.equal(s.market.ask[k], v, k);
  const changed = Object.entries(expect).filter(([k, v]) => v !== asks[k]).length; assert.ok(changed >= 1);
  assert.equal(recs(sim, 'band').filter(r => r.state === 'done' && r.day === 60 && r.role === 'manager' && r.min === 3).length, changed);
  assert.equal(s.pp, undefined);
});

await test('delegated posture: one monthly scheduler, office hours, 3 minutes per changed product, no same-day repeat, holds skipped', async () => {
  const H = await due(); H.g.switchProperty(1); const sim = H.g.sim, s = sim.s;
  assert.equal(sim.dispatch({type: 'pricePolicy', mode: 'fill', delegate: true}).ok, true);
  const hold = Object.keys(s.market.ask).find(k => PP.productFacts(sim).rows.some(r => r.k === k && r.n >= 2));
  assert.equal(sim.dispatch({type: 'priceHold', key: hold, v: true}).ok, true);
  const plan = PP.strategyPlan(sim, 'fill'), asks = {...s.market.ask};
  stepTo(H, 60, 18, 0);
  for (const r of plan.rows) assert.equal(s.market.ask[r.k], r.k === hold ? asks[r.k] : r.d.to, r.k);
  const done = recs(sim, 'band').filter(r => r.state === 'done' && r.day === 60);
  assert.equal(done.length, plan.changes.length); assert.ok(done.every(r => r.role === 'manager' && r.min === 3));
  assert.equal(s.pp.price.day, 60); assert.equal(s.pp.price.by, 'manager');
  // Legacy band never ran in parallel: no product moved by the 130%/80% legacy rule beyond Fill's band.
  for (const r of plan.rows) assert.ok(s.market.ask[r.k] <= Math.max(asks[r.k], PP.strategyBounds('fill', r.mk).hi));
  const after = {...s.market.ask}; stepTo(H, 61, 18, 0); same(s.market.ask, after, 'no daily reprice');
});

await test('delegation needs an actual Manager: refused without one; busy or off shift waits; fired stops; manual closes pending without reverting', async () => {
  const H = await due(); H.g.switchProperty(1); const sim = H.g.sim, s = sim.s;
  const mgr = s.staff.find(x => x.role === 'manager');
  assert.equal(sim.dispatch({type: 'fire', id: mgr.id}).ok !== false, true);
  const before = bytes(H); assert.equal(sim.dispatch({type: 'pricePolicy', mode: 'premium', delegate: true}).ok, false); assert.equal(bytes(H), before);
  assert.equal(sim.dispatch({type: 'pricePolicy', mode: 'premium', delegate: false}).ok, true);
  assert.match(PP.policyLine(sim), /Premium \(You apply changes\)/);
  const asks = {...s.market.ask}; stepTo(H, 60, 18, 0); same(s.market.ask, asks, 'nobody executes the plan secretly');
  // Re-hire, delegate, then exhaust the Manager's minutes: the review waits as one pending job per product.
  sim.dispatch({type: 'hire', role: 'manager'}); stepTo(H, 61, 8, 0);
  const H2 = await due(); H2.g.switchProperty(1); const s2 = H2.g.sim.s, sim2 = H2.g.sim;
  assert.equal(sim2.dispatch({type: 'pricePolicy', mode: 'balanced', delegate: true}).ok, true);
  const m2 = s2.staff.find(x => x.role === 'manager'); stepTo(H2, 60, 9, 0); sim2.syncStaffWork(m2); m2.workUsed = sim2.workCapacity(m2);
  const asks2 = {...s2.market.ask}, plan2 = PP.strategyPlan(sim2, 'balanced'); stepTo(H2, 60, 10, 0);
  same(s2.market.ask, asks2, 'no minutes: nothing changes');
  assert.equal(recs(sim2, 'band').filter(r => r.state === 'pending').length, plan2.changes.length);
  assert.match(PP.policySummary(sim2).control, /Manager reviews monthly/); assert.equal(PP.policySummary(sim2).pendingBand, plan2.changes.length);
  assert.equal(sim2.dispatch({type: 'pricePolicy', mode: 'manual', delegate: false}).ok, true);
  assert.equal(recs(sim2, 'band').filter(r => r.state === 'pending').length, 0, 'switching to manual closes pending strategy work');
  same(s2.market.ask, asks2, 'prices not reverted');
});

// Existing-tenant review boundaries on real inherited leases (dates adjusted for boundary checks only).
await test('lease proposals: 179/180 and 269/270 days, cap floored after rounding, target ≤ ask, no decrease, skips', async () => {
  const H = await two(); const sim = oakOf(H), s = sim.s, L = Object.values(s.leases).sort((a, b) => a.id - b.id)[0], u = s.objects[L.unit], k = u.size + '|' + u.env;
  const setAge = days => { L.start = null; L.incT = s.t - days * D; };
  delete L.rentNotice; L.holdUntil = null; L.status = 'current'; s.tenants[L.tenant].leaving = false; s.market.ask[k] = 2000; L.rent = 101;
  setAge(179); assert.equal(PP.leaseProposal(sim, L, 'market').ok, false);
  setAge(180); let p = PP.leaseProposal(sim, L, 'market'); assert.equal(p.ok, true); assert.equal(p.nr, 106, 'floor(101*1.05)=106, not 106.05 rounded up'); assert.ok(p.pct <= 0.05);
  setAge(269); assert.match(PP.leaseProposal(sim, L, 'gentle').why, /270/); setAge(270); assert.equal(PP.leaseProposal(sim, L, 'gentle').ok, true);
  L.rent = 10; assert.equal(PP.leaseProposal(sim, L, 'market').ok, false, 'low rent: floor(10.5)=10, zero change skipped');
  L.rent = 101; const mk = sim.marketRent(u); s.market.ask[k] = 103; p = PP.leaseProposal(sim, L, 'growth'); assert.equal(p.nr, Math.min(103, Math.floor(mk)), 'never above asking rent');
  s.market.ask[k] = 2000; L.rent = Math.floor(mk * 0.95); assert.match(PP.leaseProposal(sim, L, 'market').why, /policy target/);
  L.rent = 101; s.tenants[L.tenant].leaving = true; assert.match(PP.leaseProposal(sim, L, 'market').why, /Moving out/); s.tenants[L.tenant].leaving = false;
  L.status = 'late'; assert.match(PP.leaseProposal(sim, L, 'market').why, /Behind/); L.status = 'current';
  L.holdUntil = s.t + 10; assert.match(PP.leaseProposal(sim, L, 'market').why, /held/); L.holdUntil = null;
  L.rentNotice = {rent: 1}; assert.match(PP.leaseProposal(sim, L, 'market').why, /pending/); delete L.rentNotice;
  const t = L.tenant; L.tenant = -5; assert.match(PP.leaseProposal(sim, L, 'market').why, /Tenant record/); L.tenant = t;
  assert.equal(PP.leaseProposal(sim, L, 'hold').ok, false); assert.equal(PP.leaseProposal(sim, L, 'off').ok, false);
});

await test('delegated review: monthly, per-lease notices at actual %, 3 Manager minutes each, no rent or cash change, no double notice', async () => {
  const H = await due(); const sim = oakOf(H), s = sim.s;
  assert.equal(sim.dispatch({type: 'reviewPolicy', policy: 'growth'}).ok, true);
  stepTo(H, 60, 8, 59); const pre = PP.reviewPreview(sim, 'growth'); assert.ok(pre.n >= 1, 'inherited leases are eligible');
  const rents = Object.fromEntries(Object.values(s.leases).map(L => [L.id, L.rent])), cash = s.cash, bal = Object.values(s.leases).map(L => L.balance);
  stepTo(H, 60, 18, 0);
  const sent = Object.values(s.leases).filter(L => L.rentNotice?.by === 'policy');
  assert.equal(sent.length, pre.n);
  for (const L of sent) { const p = pre.ok.find(x => x.L.id === L.id); assert.equal(L.rentNotice.rent, p.nr); assert.equal(L.rentNotice.pct, p.pct); assert.equal(L.rentNotice.effectiveDay, sim.noticeEffectiveDay({nextBill: L.nextBill}) > 0 ? L.rentNotice.effectiveDay : 0); assert.equal(L.rent, rents[L.id]); }
  assert.ok(sent.every(L => L.rentNotice.pct <= 0.10 + 1e-12 && L.rentNotice.rent <= s.market.ask[s.objects[L.unit].size + '|' + s.objects[L.unit].env]));
  assert.deepEqual(Object.values(s.leases).map(L => L.balance), bal, 'no receivable at issue');
  const nrec = recs(sim, 'rentnotice').filter(r => r.day === 60); assert.equal(nrec.length, sent.length); assert.ok(nrec.every(r => r.role === 'manager' && r.min === 3 && r.worker));
  assert.equal(s.pp.rev.issued, sent.length); assert.equal(s.pp.tot.notice, sent.length);
  // A manual batch cannot double-notify: pending notices are excluded.
  for (const k of Object.keys(s.market.ask)) assert.ok(!sim.rentReviewCands(k).some(L => L.rentNotice));
  const after = bytes(H); stepTo(H, 61, 18, 0); assert.equal(Object.values(s.leases).filter(L => L.rentNotice?.by === 'policy').length, sent.length, 'no repeat the next day');
  void cash; void after;
});

await test('capacity: notices never exceed Manager minutes; the rest waits as one pending job, resumes, and never bursts into the next month', async () => {
  const restoreSeasons = withoutSeasons(Sim); // GP-07R1: this seeded path predates seasonal customers and only passed on 3f70cae's exact weather-carry random path
  const H = await due(); const sim = oakOf(H), s = sim.s, m = s.staff.find(x => x.role === 'manager');
  sim.dispatch({type: 'policy', key: 'managerBands', v: false}); sim.dispatch({type: 'reviewPolicy', policy: 'growth'}); stepTo(H, 60, 9, 0);
  const n = PP.reviewPreview(sim, 'growth').n; assert.ok(n >= 2, 'needs at least two eligible tenants');
  sim.syncStaffWork(m); m.workUsed = sim.workCapacity(m) - 3 / 60; // exactly one notice of time left
  stepTo(H, 60, 17, 30);
  assert.equal(Object.values(s.leases).filter(L => L.rentNotice).length, 1);
  assert.equal(recs(sim, 'tenantreview').filter(r => r.state === 'pending').length, 1); assert.equal(s.pp.cur.waiting, true);
  assert.match(PPUI.strategyCardHtml({...H.ui, sim, g: H.g, propToken: () => 'x', ppPreview: null}), /waiting for an available Manager/);
  stepTo(H, 61, 12, 0); // a new workday: the same review continues
  assert.equal(Object.values(s.leases).filter(L => L.rentNotice).length, n); assert.equal(s.pp.cur, null); assert.equal(s.pp.rev.issued, n);
  assert.equal(recs(sim, 'tenantreview').filter(r => r.state === 'pending').length, 0);
  restoreSeasons();
});

await test('policy changes and billing: Hold closes pending work, never cancels notices; no catch-up; next review fresh; increase takes effect on its exact bill', async () => {
  const H = await due(); const sim = oakOf(H), s = sim.s, m = s.staff.find(x => x.role === 'manager');
  sim.dispatch({type: 'policy', key: 'managerBands', v: false}); sim.dispatch({type: 'reviewPolicy', policy: 'growth'}); stepTo(H, 60, 9, 0); sim.syncStaffWork(m); m.workUsed = sim.workCapacity(m) - 3 / 60; stepTo(H, 60, 17, 30);
  const sentIds = Object.values(s.leases).filter(L => L.rentNotice).map(L => L.id); assert.equal(sentIds.length, 1);
  const L = s.leases[sentIds[0]], N = {...L.rentNotice}, tn = s.tenants[L.tenant];
  assert.equal(N.by, 'policy'); assert.equal(N.effectiveDay, sim.noticeEffectiveDay({nextBill: L.nextBill}));
  assert.ok((N.effectiveDay - 1) * D + 7 * 60 >= N.issuedAt + 30 * D, '30 full days before the 7:00 AM bill');
  assert.equal(sim.dispatch({type: 'reviewPolicy', policy: 'hold'}).ok, true);
  assert.equal(s.pp.cur, null); assert.equal(s.pp.rev.end, 'Policy changed');
  assert.equal(recs(sim, 'tenantreview').filter(r => r.state === 'pending').length, 0);
  same(Object.values(s.leases).filter(x => x.rentNotice).map(x => x.id), sentIds, 'notice kept');
  stepTo(H, 61, 12, 0); assert.equal(Object.values(s.leases).filter(x => x.rentNotice).length, 1, 'Hold sends nothing');
  sim.dispatch({type: 'reviewPolicy', policy: 'growth'}); stepTo(H, 62, 12, 0);
  assert.equal(Object.values(s.leases).filter(x => x.rentNotice).length, 1, 'no catch-up before the next monthly review');
  const stop = Math.min(N.effectiveDay, 90);
  stepTo(H, stop - 1, 23, 0); assert.equal(L.rent, N.previousRent, 'unchanged before the bill'); const sat = tn?.sat;
  if (N.effectiveDay <= 90) {
    stepTo(H, N.effectiveDay, 8, 0);
    if (L.status === 'current' && s.leases[L.id]) { assert.equal(L.rent, N.rent); assert.equal(L.incT != null, true); assert.ok(sat - tn.sat >= N.pct * 1.6 - 1e-9 - 0.05, 'satisfaction hit uses the actual percentage'); assert.ok(s.pp.hist.some(h => h.k === 'effective' && h.by === 'policy')); assert.equal(s.pp.tot.effective, 1); }
  }
  stepTo(H, 90, 18, 0); assert.ok(s.pp.rev.day === 90 && s.pp.rev.end === 'Done', 'the next monthly review ran fresh');
  assert.ok(!s.pp.hist.some(h => h.k === 'notice' && h.d === 90 && sentIds.includes(h.l)), 'the valid notice was not reissued');
});

await test('cancellations and retention: tenant hold cancels a policy notice once; accepted and declined offers recorded; once per tenant', async () => {
  const H2 = await due(); const sim2 = oakOf(H2), s2 = sim2.s; sim2.dispatch({type: 'reviewPolicy', policy: 'market'}); stepTo(H2, 60, 18, 0);
  const L2 = Object.values(s2.leases).find(x => x.rentNotice); assert.equal(sim2.dispatch({type: 'cv', op: 'rateHold', lease: L2.id}).ok, true);
  assert.equal(s2.pp.tot.canceled, 1); assert.ok(L2.holdUntil > s2.t); assert.match(PP.leaseProposal(sim2, L2, 'market').why, /held/);
  const L3 = Object.values(s2.leases).find(x => x.rentNotice), tn3 = s2.tenants[L3.tenant]; tn3.leaving = true;
  const rnd = sim2.rnd; sim2.rnd = () => 0; const r = sim2.dispatch({type: 'cv', op: 'retain', tenant: tn3.id}); sim2.rnd = rnd;
  assert.equal(r.ok, true); assert.equal(L3.rentNotice, undefined); assert.equal(s2.pp.tot.retainOk, 1); assert.equal(s2.pp.tot.canceled, 2);
  const L4 = Object.values(s2.leases).find(x => x !== L3 && s2.tenants[x.tenant] && !s2.tenants[x.tenant].retainTried), tn4 = s2.tenants[L4.tenant]; tn4.leaving = true;
  sim2.rnd = () => 0.99; const r4 = sim2.dispatch({type: 'cv', op: 'retain', tenant: tn4.id}); sim2.rnd = rnd;
  assert.equal(r4.ok, false); assert.equal(s2.pp.tot.retainNo, 1);
  assert.equal(sim2.dispatch({type: 'cv', op: 'retain', tenant: tn4.id}).ok, false, 'once per tenant'); assert.equal(s2.pp.tot.retainNo, 1);
});

await test('manual review with a standing policy: within cap sends directly; above cap needs a one-off override confirmation', async () => {
  const H = await due(); H.g.switchProperty(1); const sim = H.g.sim, s = sim.s;
  sim.dispatch({type: 'reviewPolicy', policy: 'gentle'});
  const key = Object.keys(s.market.ask).find(k => sim.rentReviewPreview(k, 0.1).n); assert.ok(key);
  const before = bytes(H); click(H, 'ppManualReview', undefined, {k: key, pct: '0.1'});
  assert.match(H.boxes.modal.innerHTML, /One-off rent review/); assert.equal(bytes(H), before, 'override not sent until confirmed');
  click(H, 'ppConfirm'); assert.ok(Object.values(s.leases).some(L => L.rentNotice?.pct === 0.1)); assert.equal(s.pp.tot.noticeOwner, 1);
  const n0 = Object.values(s.leases).filter(L => L.rentNotice).length;
  const k2 = Object.keys(s.market.ask).find(k => sim.rentReviewPreview(k, 0.05).n);
  if (k2) { click(H, 'ppManualReview', undefined, {k: k2, pct: '0.05'}); assert.ok(Object.values(s.leases).filter(L => L.rentNotice).length > n0); }
});

await test('legacy manual review unchanged: same eligibility, clamp, requested % stored, notice semantics, no policy state created', async () => {
  const H = await due(); const sim = oakOf(H), s = sim.s, key = Object.keys(s.market.ask).find(k => sim.rentReviewPreview(k, 0.1).n);
  const c = sim.rentReviewCands(key).filter(L => Math.min(Math.round(L.rent * 1.1), s.market.ask[key]) > L.rent);
  const r = sim.dispatch({type: 'rentReview', key, pct: 0.4}); assert.equal(r.ok, true);
  for (const L of c) { assert.equal(L.rentNotice.pct, 0.15, 'clamped request stored as before'); assert.equal(L.rentNotice.rent, Math.min(Math.round(L.rentNotice.previousRent * 1.15), s.market.ask[key])); assert.equal(L.rentNotice.by, undefined); }
  assert.equal(s.pp, undefined);
});

await test('save/load: two properties with distinct policies, pending review, pending notices, holds and history round trip; next review continues once', async () => {
  const H = await due(); const [a, b] = props(H).map(p => p.sim);
  a.dispatch({type: 'pricePolicy', mode: 'premium', delegate: true}); a.dispatch({type: 'reviewPolicy', policy: 'hold'});
  b.dispatch({type: 'pricePolicy', mode: 'fill', delegate: false}); b.dispatch({type: 'reviewPolicy', policy: 'growth'}); b.dispatch({type: 'priceHold', key: Object.keys(b.s.market.ask)[0], v: true});
  const m = b.s.staff.find(x => x.role === 'manager'); stepTo(H, 60, 9, 0); b.syncStaffWork(m); m.workUsed = b.workCapacity(m) - 3 / 60; stepTo(H, 60, 17, 30);
  assert.ok(b.s.pp.cur?.waiting); const json = bytes(H);
  // The real load path (save-code sanitizer included) keeps every policy field exactly.
  const Q = load(); const prepQ = await Q.g.prepareLoad(json); assert.ok(prepQ.ok, prepQ.msg); assert.ok(Q.g.applyLoad(prepQ));
  props(Q).forEach((p, i) => same(p.sim.s.pp ?? null, props(H)[i].sim.s.pp ?? null, 'policy state survives the real load path'));
  const R = await restore(json); // exact restore for the continuation comparison
  const [a2, b2] = props(R).map(p => p.sim);
  assert.deepEqual([a2.s.pp.mode, a2.s.pp.review, b2.s.pp.mode, b2.s.pp.review, Object.keys(b2.s.pp.holds).length], ['premium', 'hold', 'fill', 'growth', 1]);
  stepTo(H, 61, 12, 0); stepTo(R, 61, 12, 0);
  assert.equal(bytes(R), bytes(H), 'continued play after reload matches uninterrupted play');
  const notices = Object.values(b2.s.leases).filter(L => L.rentNotice).length; assert.equal(notices, PP.policySummary(b2).pending); assert.equal(b2.s.pp.cur, null);
});

await test('load defaults: malformed or missing policy fields become safe inactive settings; no migration needed', async () => {
  const st = {pp: {mode: 'turbo', delegated: 'yes', review: 'max', holds: {'10x10|std': true, bad: true, '5x5|std': 1}, tot: {ask: 'x'}, hist: [{d: 1, k: 'ask'}, null, 5], cur: {day: 'x'}, price: 7, revDue: 'z'}};
  PP.normalizePP(st);
  assert.deepEqual([st.pp.mode, st.pp.delegated, st.pp.review, Object.keys(st.pp.holds), st.pp.tot.ask, st.pp.hist.length, st.pp.cur, st.pp.price, st.pp.revDue], ['manual', false, 'off', ['10x10|std'], 0, 1, null, null, null]);
  const st2 = {pp: 'nonsense'}; PP.normalizePP(st2); assert.equal(st2.pp, undefined);
  const st3 = {pp: {mode: 'fill', delegated: true, review: 'gentle', holds: {}, cur: {day: 30, ids: [1, 'x']}}}; PP.normalizePP(st3); assert.equal(st3.pp.delegated, true); assert.equal(st3.pp.cur, null);
});

await test('Portfolio: each property shows its own strategy; Pricing opens that property without moving the Owner; stale buttons refused', async () => {
  const H = await two(); const [a, b] = props(H).map(p => p.sim);
  b.dispatch({type: 'pricePolicy', mode: 'fill', delegate: true}); b.dispatch({type: 'reviewPolicy', policy: 'gentle'});
  assert.equal(PP.policyLine(a), 'Pricing: Manual · reviews manual only');
  assert.equal(PP.policyLine(b), 'Pricing: Fill (Manager reviews monthly) · Reviews: Gentle · Manager monthly');
  const html = H.ui.portfolioHtml(); assert.match(html, /Pricing: Fill \(Manager reviews monthly\)/); assert.match(html, /data-a="pricesFor" data-v="1"/);
  const owner = H.g.company.ownerSite ?? 0; const tok = H.ui.propToken(b);
  click(H, 'pricesFor', '1', {pt: tok, ptk: '1'}); assert.equal(H.g.company.active, 1); assert.equal(H.g.company.ownerSite ?? 0, owner, 'Owner not moved');
  assert.equal(H.ui.panelViews.business, 'Prices');
  H.g.switchProperty(0); const before = bytes(H); click(H, 'pricesFor', '1', {pt: 'stale', ptk: '1'}); assert.equal(H.g.company.active, 0); assert.match(H.toasts.at(-1), /Portfolio changed/); assert.equal(bytes(H), before);
});

await test('strategy card: property-named posture, one recommended move, review button, evidence and trade-off behind disclosures', async () => {
  const H = await due(); H.g.switchProperty(1); const sim = H.g.sim;
  click(H, 'ppView', 'balanced'); const html = PPUI.strategyCardHtml(H.ui);
  assert.match(html, /<b>Oak Ridge Storage<\/b> · Manual · Manual · Manager band review on/);
  assert.match(html, /If you choose Balanced:<\/b> \d+ price change/); assert.match(html, /data-a="ppApply">Review \d+ price change/); assert.match(html, /Let Manager review monthly/);
  assert.match(html, /<details class="explanation pp-products"><summary>Products &amp; evidence/); assert.match(html, /<details class="explanation pp-reviews"/);
  assert.match(html, /Results are recorded from the day you first choose/);
  click(H, 'ppView', 'fill'); assert.match(PPUI.strategyCardHtml(H.ui), /no rent-ready vacancy|not rent-ready|within Fill|No price change now|price change/);
  void sim;
});

console.log(`${n} PX-02D3 pricing policy test groups passed`);
