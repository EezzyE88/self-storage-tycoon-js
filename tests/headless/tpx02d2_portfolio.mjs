// PX-02D2 Portfolio Management and Capital Allocation. Production game object (main.js) in a VM with
// browser/audio/storage stubbed; time advances only through production stepTicks; purchases, transfers,
// loans and sales go through the real game methods and UI handlers. Fixtures that set cash or state
// directly test boundaries and presentation only; they are not evidence of earned progression.
import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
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
withoutSeasons(Sim); // GP-07R1: these seeded fixtures predate seasonal customers; they passed on 3f70cae only on its exact weather-carry random path
import {TICKS_PER_SEC_1X, TIERS, MARKETS, MIN_PER_DAY, ROLES} from '../../js/data.js';
import {makeEmptyLot, makeMaple} from '../../js/maple.js';
import {makeSandbox, makeScenario, SCENARIOS, modeLabel, sandboxName} from '../../js/scenarios.js';
import {installTutorial} from '../../js/tutorial.js';
import {localsave} from '../../js/localsave.js';
import {savearchive} from '../../js/savearchive.js';
import {UI} from '../../js/ui.js';
import {companyPosition, capitalOptions, sortOrder, monthlyFocus, valuationStory, propertyFacts, saleWindow, propertyNeeds, needsAttention, UNDERPERFORM, CONDITION_DROP, LOSS_SALE_DAYS} from '../../js/portfolio.js';

function load() {
  const main = readFileSync('js/main.js', 'utf8'), cut = (a, b) => main.slice(main.indexOf(a), main.indexOf(b));
  const ctx = vm.createContext({...fo1cat, foDemo, validSecurity, settlePropertySale, companyGoals, companyGoalLevelOffer, portfolioCareer, FINANCIAL_MINUTE, Sim, fmtTime, TICKS_PER_SEC_1X, TIERS, MARKETS, MIN_PER_DAY, ROLES, makeEmptyLot, makeSandbox, SCENARIOS, modeLabel, sandboxName, installTutorial, localsave, savearchive, crypto, Audio: class {}, performance, console, BUILD: {name: 'px02d2-test'}, cloud: {ok: false}, CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent});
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
let n = 0; async function test(name, fn) { await fn(); n++; console.log('PASS ' + name); }

// Fixtures. Each expensive setup is played once through production stepTicks and recorded as its exact save JSON.
// A test gets its own copy: a fresh VM game, restored through the game's own load path with the load-time text
// sanitizer bypassed (these states never went through it), then checked byte-identical to the recording.
// No objects are shared between tests; the recording is an immutable string.
async function restore(json) {
  const R = load(); vm.runInContext('sanitizeSave = v => v;', R.ctx);
  const prep = await R.g.prepareLoad(json); assert.ok(prep.ok, 'fixture restore: ' + prep.msg); assert.ok(R.g.applyLoad(prep));
  const o = JSON.parse(json); R.g.company.props.forEach((p, i) => { p.sim.s.speed = o.props[i].s.speed; }); // load stores sessions paused
  assert.equal(R.g.saveJSON(), json, 'fixture restore is byte-identical to the recorded setup');
  return R;
}
// One real company: starter facility, 35 days of operation (recorded as COMPANY).
const base = load(); base.g.newGame('custom', {kind: 'business', start: 'starter', cash: 250000}); base.step(35 * MIN_PER_DAY);
const COMPANY = base.g.saveJSON();
const company = () => restore(COMPANY);
const preCash = base.g.company.props.reduce((a, p) => a + p.sim.s.cash, 0), price = base.g.offers().find(o => o.kind === 'facility' && o.market === 'maple').price;
click(base, 'acquire', 'facility', {m: 'maple'}); click(base, 'acquisitionConfirm');
const postCash = base.g.company.props.reduce((a, p) => a + p.sim.s.cash, 0);
base.step(35 * MIN_PER_DAY);
// The same company after a purchase through the UI review and 35 more days (recorded as BOUGHT).
const BOUGHT = base.g.saveJSON();

await test('purchase reconciles: company cash falls by price net of the opening cash credited once', () => {
  assert.equal(base.g.company.props.length, 2);
  assert.equal(cents(preCash - postCash), cents(price - 5000));
  assert.equal(base.g.company.props[1].sim.s.ledger.filter(l => /Opening working cash/.test(l.note)).length, 1);
});

await test('company position sums each property once at one company minute, in cents, without conflating debt', () => {
  const C = base.g.company, P = companyPosition(C);
  assert.ok(P.sameMinute); assert.equal(P.n, 2);
  assert.equal(P.cash, cents(C.props.reduce((a, p) => a + p.sim.s.cash, 0)));
  assert.equal(P.committed, cents(C.props.reduce((a, p) => a + committed(p.sim), 0)));
  assert.equal(P.reserve, cents(C.props.reduce((a, p) => a + reserve(p.sim), 0)));
  for (const f of P.facts) { const q = position(f.sim); assert.equal(f.available, q.available); assert.equal(f.cash, q.cash); }
  assert.equal(P.credit, cents(C.props.reduce((a, p) => a + p.sim.s.loan.bal, 0)));
  assert.equal(P.term, cents(C.props.reduce((a, p) => a + p.sim.s.debt.reduce((x, d) => x + d.bal, 0), 0)));
  const units = C.props.reduce((a, p) => a + p.sim.occupancy().n, 0), leased = C.props.reduce((a, p) => a + p.sim.occupancy().occ, 0);
  assert.equal(P.occupancy, leased / units); // weighted, not a mean of rates
  assert.equal(P.op.amt, C.props.reduce((a, p) => a + p.sim.opResult(30).amt, 0));
  assert.equal(P.op.comparable, C.props.every(p => p.sim.opResult(30).n >= 30));
});

await test('transfer conserves company cash, leaves operating result unchanged; rejected and stale transfers change nothing', () => {
  const H = base, C = H.g.company; H.g.switchProperty(0);
  const P0 = companyPosition(C), op0 = C.props.map(p => p.sim.opResult(30).amt), s0 = snap(H);
  click(H, 'transfer', '10000', {from: '0', to: '1', pt: H.ui.propToken(C.props[1].sim), ptk: '1'}); assert.equal(snap(H), s0, 'review is read-only');
  click(H, 'transferConfirm', H.ui.transferReview.token);
  const P1 = companyPosition(C);
  assert.equal(P1.cash, P0.cash); assert.equal(cents(P1.facts[0].cash - P0.facts[0].cash), -10000); assert.equal(cents(P1.facts[1].cash - P0.facts[1].cash), 10000);
  assert.deepEqual(C.props.map(p => p.sim.opResult(30).amt), op0);
  const keep = C.props[0].sim.s.cash; C.props[0].sim.s.cash = 9999.99; const s1 = snap(H);
  assert.equal(H.g.transfer(0, 1, 10000).ok, false); assert.equal(snap(H), s1); C.props[0].sim.s.cash = keep;
  // A stale property button (identity token no longer at that index) does nothing.
  const s2 = snap(H); click(H, 'transfer', '10000', {from: '0', to: '1', pt: 'missing', ptk: '1'}); assert.equal(snap(H), s2); assert.match(H.toasts.at(-1), /Portfolio changed/);
});

await test('rendering Growth > Portfolio and every derivation is read-only (state, RNG, records, balances)', () => {
  const H = base;
  for (const k of [0, 1]) { H.g.switchProperty(k); const before = snap(H), rng = H.g.company.props.map(p => p.sim.s.rngS);
    const html = H.ui.portfolioHtml(); assert.match(html, /data-company-position/); assert.match(html, /data-capital-decision/); capitalOptions(H.g); monthlyFocus(H.g.sim); valuationStory(H.g.company, k);
    assert.equal(snap(H), before); assert.deepEqual(H.g.company.props.map(p => p.sim.s.rngS), rng); }
  H.g.switchProperty(0);
});

await test('sort is display-only with stable ties; company order and active index never change', () => {
  const H = base, C = H.g.company, names = C.props.map(p => p.name), active = C.active, facts = companyPosition(C).facts;
  for (const key of ['attention', 'result', 'occupancy', 'cash']) {
    const order = sortOrder(facts, key, () => null); assert.deepEqual([...order].sort(), [0, 1]);
    click(H, 'portfolioSort', key); assert.equal(H.ui.portfolioSort, key);
    const html = H.ui.portfolioHtml(); assert.match(html, new RegExp(`data-v="${key}" aria-pressed="true"`));
  }
  const tie = [{k: 0, op: {amt: 5}, cash: 1, leased: 1, units: 2}, {k: 1, op: {amt: 5}, cash: 1, leased: 1, units: 2}];
  for (const key of ['result', 'cash', 'occupancy', 'attention']) assert.deepEqual(sortOrder(tie, key), [0, 1]);
  assert.deepEqual(C.props.map(p => p.name), names); assert.equal(C.active, active);
  click(H, 'portfolioSort', 'bogus'); assert.equal(H.ui.portfolioSort, 'cash', 'unknown sort ignored');
  H.ui.portfolioSort = 'attention';
});

await test('acquisition option: executable with exact cash after; conditional with exact shortfall and separate funding routes; locked at five', async () => {
  const H = await company(), sim = H.g.sim;
  let D = capitalOptions(H.g); const acq = [D.recommended, ...D.others].find(o => o.kind === 'acquire');
  // GP-09 U2: four ordinary listings; the decision is judged from the lowest price and sends the player to compare them.
  const listings = H.g.offers().filter(o => o.kind === 'facility' && o.market === 'maple'), offer = listings.reduce((a, o) => o.price < a.price ? o : a);
  assert.equal(listings.length, 4); assert.equal(acq.title, `Buy another property · 4 for sale from $${offer.price.toLocaleString('en-US')}`);
  for (const o of listings) assert.ok(acq.why.includes(`${o.fac} $${o.price.toLocaleString('en-US')}: `), o.fac);
  assert.equal(acq.status, 'now'); assert.equal(acq.cost, offer.price); assert.equal(acq.cashAfter, position(sim, {spend: offer.price}).cash);
  assert.equal(acq.availableAfter, position(sim, {spend: offer.price}).available);
  assert.deepEqual(acq.cta, {a: 'seeAcquisitions', label: 'Compare 4 listings'});
  const keep = sim.s.cash; sim.s.cash = offer.price - 1234.5;
  D = capitalOptions(H.g); const c = [D.recommended, ...D.others].find(o => o.kind === 'acquire');
  assert.equal(c.status, 'conditional'); assert.equal(c.cta, null); assert.match(c.blocker, /Needs \$1,235 more cash at/); assert.match(c.blocker, /Financing approves up to/);
  assert.notEqual(D.recommended.kind, 'acquire');
  sim.s.cash = keep;
  for (let i = 0; i < 4; i++) H.g.company.props.push({name: 'Extra ' + i, sim: makeSandbox({start: 'starter', cash: 1000})});
  D = capitalOptions(H.g); const l = [D.recommended, ...D.others].find(o => o.kind === 'acquire');
  assert.equal(l.status, 'locked'); assert.match(l.blocker, /limited to 5/); assert.notEqual(D.recommended, l);
});

await test('acquisition is not recommended without an established positive record at the funding property', () => {
  const H = load(); H.g.newGame('custom', {kind: 'business', start: 'starter', cash: 250000}); H.step(2 * MIN_PER_DAY);
  const D = capitalOptions(H.g), acq = [D.recommended, ...D.others].find(o => o.kind === 'acquire');
  assert.equal(acq.status, 'now'); assert.notEqual(D.recommended.kind, 'acquire'); assert.match(acq.why, /only \d+ completed days? of results/);
});

await test('hold cash when the funding property is below its cushion; live failure anywhere outranks everything', async () => {
  const H = await company(), sim = H.g.sim; sim.s.cash = 100;
  let D = capitalOptions(H.g); assert.equal(D.recommended.kind, 'hold'); assert.match(D.recommended.title, /bills and reserve come first/);
  sim.s.cash = 50000; const gate = sim.objs('gate')[0]; gate.cond = 0; sim.markDirty(); sim.rebuild();
  assert.equal(sim.works(gate), false);
  D = capitalOptions(H.g); assert.equal(D.recommended.kind, 'restore'); assert.equal(D.recommended.priority, 0); assert.equal(D.recommended.cta.a, 'portfolioAttention');
  const html = H.ui.portfolioHtml(); assert.match(html, /A live problem outranks the report|Recommended now/);
});

await test('debt options quote actual balances: credit line daily interest, term-loan payoff equals balance', async () => {
  const H = await company(), sim = H.g.sim;
  assert.equal(sim.dispatch({type: 'loan', amt: 6000}).ok, true); assert.equal(sim.dispatch({type: 'borrow', amt: 20000}).ok, true);
  const D = capitalOptions(H.g), all = [D.recommended, ...D.others];
  const credit = all.find(o => o.kind === 'repay' && /credit line/.test(o.title)), term = all.find(o => o.kind === 'repay' && /term loan/.test(o.title));
  assert.equal(credit.cost, 6000); assert.match(credit.why, /\$6,000 owed/); assert.match(credit.why, /\$2\.40\/day/);
  assert.equal(term.cost, cents(sim.s.debt[0].bal)); assert.equal(term.cashAfter, position(sim, {spend: sim.s.debt[0].bal}).cash);
  const P = companyPosition(H.g.company); assert.equal(P.credit, 6000); assert.equal(P.term, 20000);
  assert.equal(position(sim).netLiquid, cents(sim.s.cash - committed(sim) - 6000), 'netLiquid subtracts credit principal only');
});

const opts = D => [D.recommended, ...D.others];
// A real two-property company: 35 days, a purchase through the UI review, then 35 more days (the BOUGHT recording).
async function bought() { const H = await restore(BOUGHT); assert.equal(H.g.company.props.length, 2); return H; }
await test('stewardship: problems at a property you are not viewing come before spending and block a purchase recommendation', async () => {
  const H = await bought(), C = H.g.company; H.g.switchProperty(0);
  // Real state: 35 days after purchase the unstaffed property is already losing shoppers over service.
  const real = capitalOptions(H.g); assert.equal(real.recommended.kind, 'manage'); assert.equal(real.recommended.site, 1); assert.match(real.recommended.why, /Service \d+% now; \d+ shoppers left over service/);
  // Fixture (labeled): service restored, so the purchase is judged on its own merits.
  C.props[1].sim.s.exp.service = 0.9;
  // PX-02D4 (connected change): the unstaffed bought property has 5x10 units waiting days for preparation while
  // matching shoppers are turned away. Restoring that capacity now ranks before buying another property.
  const first = capitalOptions(H.g, {preview: H.g.facilityPreview()});
  assert.equal(first.recommended.kind, 'restore'); assert.equal(first.recommended.site, 1); assert.match(first.recommended.why, /need(s)? preparation/);
  // Fixture (labeled): those units prepared, so the purchase is judged on its own merits.
  const far0 = C.props[1].sim; for (const u of far0.objs('unit').filter(u => !u.lease && u.commercial === 'unready')) { u.commercial = 'ready'; far0.s.tasks = far0.s.tasks.filter(t => !(t.obj === u.id && t.type === 'makeready')); }
  const clean = capitalOptions(H.g, {preview: H.g.facilityPreview()}), buy = opts(clean).find(o => o.kind === 'acquire');
  assert.equal(buy.status, 'now', 'baseline: affordable'); assert.equal(buy.attractive, true, 'established record, no problems'); assert.equal(buy.priority, 7);
  // An affordable, demand-supported build at the viewed property (PX-02D4 exact Business quote) shares the expansion
  // tier that Career builds already had in D2, so it ranks before the purchase; both stay available.
  assert.ok(clean.recommended.kind === 'acquire' || (clean.recommended.dev && clean.recommended.priority < 7), clean.recommended.kind);
  // Fixture (labeled): the bought property's cleanliness collapses and its lights fall below repair condition.
  const far = C.props[1].sim, lights = far.objs('light').slice(0, 2);
  far.s.exp.cleanliness = 0.3; for (const l of lights) l.cond = 0.3;
  const before = H.g.saveJSON(), D = capitalOptions(H.g, {preview: H.g.facilityPreview()});
  assert.equal(H.g.saveJSON(), before, 'decision stays read-only');
  assert.equal(D.recommended.kind, 'manage'); assert.equal(D.recommended.site, 1); assert.deepEqual(D.recommended.cta, {a: 'switchProp', v: 1, label: `Go to ${C.props[1].name}`});
  assert.match(D.recommended.why, /Cleanliness 30% now/); assert.match(D.recommended.why, /2 pieces of equipment below repair condition now/);
  const acq = opts(D).find(o => o.kind === 'acquire');
  assert.equal(acq.status, 'now', 'still affordable'); assert.equal(acq.attractive, false); assert.equal(acq.priority, 40);
  assert.match(acq.why, new RegExp(`Affordable now, but not recommended yet: ${C.props[1].name} needs operating attention first`));
  assert.match(acq.why, /Listings: [A-Za-z ]+ \$[\d,]+: \d+ of \d+ units leased, lease rent \$[\d,]+\/mo(; [A-Za-z ]+ \$[\d,]+: \d+ of \d+ units leased, lease rent \$[\d,]+\/mo)+; operating costs about \$[\d,]+ per 30 days each/);
  assert.match(acq.why, new RegExp(`Your purchases so far \\(operating income\\): ${C.props[1].name} \\$[\\d,]+/mo vs \\$[\\d,]+/mo estimated at purchase`));
  H.g.switchProperty(1); const here = capitalOptions(H.g); assert.equal(here.recommended.kind, 'manage'); assert.equal(here.recommended.cta.a, 'portfolioAttention');
  const html = H.ui.portfolioHtml(); assert.match(html, /Fix operations at /); assert.match(html, /data-capital-decision="manage"/);
});

await test('stewardship: an acquired property earning under 75% of its purchase estimate, or worn 10 points, is flagged with its own figures', async () => {
  const H = await bought(), C = H.g.company; C.props[1].sim.s.exp.service = 0.9; const inv = C.props[1].sim.s.propertyInvestment, noi = investmentSummary(C, 1).valuation.noi;
  assert.ok(noi > 0); const keep = inv.openingNOI;
  inv.openingNOI = cents(noi / (UNDERPERFORM - 0.01)); let n = propertyNeeds(C, 1); assert.ok(n.under); assert.equal(n.under.noi, cents(noi)); assert.equal(n.under.opening, inv.openingNOI);
  inv.openingNOI = cents(noi / (UNDERPERFORM + 0.01)); n = propertyNeeds(C, 1); assert.equal(n.under, null);
  inv.openingNOI = keep; const cond = n.worn; assert.equal(cond, null);
  inv.condition = propertyCondition(C.props[1].sim.s) + 0.11; n = propertyNeeds(C, 1); assert.ok(n.worn); assert.equal(n.worn.purchase, inv.condition);
  inv.openingNOI = cents(noi / 0.5); H.g.switchProperty(0);
  const D = capitalOptions(H.g); assert.equal(D.recommended.kind, 'manage');
  assert.match(D.recommended.why, /[Oo]perating income \$[\d,]+\/mo over its last \d+ closed days, against \$[\d,]+\/mo estimated at purchase/);
  assert.match(D.recommended.why, /condition \d+% \(\d+% at purchase\), which lowers its sale value/); assert.match(D.recommended.why, /Preventive maintenance/);
  assert.equal(propertyNeeds(C, 0).under, null, 'the starting property has no purchase estimate');
});

await test('affordability vs attractiveness: a second purchase waits for 30 closed days at the first; a recent loss sale holds it 90 days', async () => {
  const H = await company();
  click(H, 'acquire', 'facility', {m: 'maple'}); click(H, 'acquisitionConfirm'); assert.equal(H.g.company.props.length, 2); H.g.switchProperty(0);
  let acq = opts(capitalOptions(H.g)).find(o => o.kind === 'acquire');
  assert.equal(acq.status, 'now'); assert.equal(acq.attractive, false); assert.match(acq.why, /has only 0 closed days of results since purchase/);
  H.step(31 * MIN_PER_DAY); H.g.switchProperty(0);
  const C = H.g.company;
  if (propertyNeeds(C, 1).items.length || propertyNeeds(C, 1).under) assert.equal(opts(capitalOptions(H.g)).find(o => o.kind === 'acquire').attractive, false);
  // Fixture (labeled): clear the bought property's operating problems so only the record and sale history decide.
  const far = C.props[1].sim; for (const key of ['service', 'cleanliness']) far.s.exp[key] = 0.9;
  for (const o of Object.values(far.s.objects)) if (Number.isFinite(o.cond) && o.cond < 0.45) o.cond = 0.9;
  if (far.s.propertyInvestment.openingNOI) far.s.propertyInvestment.openingNOI = Math.min(far.s.propertyInvestment.openingNOI, investmentSummary(C, 1).valuation.noi);
  far.s.tasks = far.s.tasks.filter(t => t.assigned); for (const L of Object.values(far.s.leases)) if (['delinquent', 'lien', 'notice'].includes(L.status)) L.status = 'current';
  for (const u of far.objs('unit')) if (!u.lease && u.commercial === 'unready') u.commercial = 'ready'; // PX-02D4: units awaiting preparation are an operating problem too
  const D = capitalOptions(H.g); acq = opts(D).find(o => o.kind === 'acquire');
  { assert.deepEqual(propertyNeeds(C, 1).items, []); assert.equal(acq.attractive, true, acq.why); assert.equal(acq.priority, 7);
    // PX-02D4 (connected change): an affordable demand-supported build or conversion shares D2's expansion tier, as Career builds did.
    assert.ok(D.recommended === acq || (D.recommended.dev && D.recommended.priority < 7), D.recommended.kind);
    // Fixture (labeled): a recent sale archived with a loss, as settlePropertySale records it.
    C.propertySales = {...(C.propertySales || {}), archive: [{name: 'Old Yard', acquisition: {id: -1}, saleDay: H.g.sim.day - 10, saleGain: -4321.5}]};
    acq = opts(capitalOptions(H.g)).find(o => o.kind === 'acquire'); assert.equal(acq.attractive, false); assert.match(acq.why, /Old Yard sold on Day \d+ with a \$4,322 sale loss/);
    C.propertySales.archive[0].saleDay = H.g.sim.day - LOSS_SALE_DAYS; acq = opts(capitalOptions(H.g)).find(o => o.kind === 'acquire'); assert.equal(acq.attractive, true); }
});

await test('condition only: a bought property worn 10 points below purchase, with no other problem, gets management guidance and holds a purchase recommendation', async () => {
  const H = await bought(), C = H.g.company; H.g.switchProperty(0);
  // Fixture (labeled): clear every other operating problem at both properties so condition alone decides.
  for (const p of C.props) {
    const far = p.sim; for (const key of ['service', 'cleanliness']) far.s.exp[key] = 0.9;
    for (const o of Object.values(far.s.objects)) if (Number.isFinite(o.cond) && o.cond < 0.45) o.cond = 0.9;
    far.s.tasks = far.s.tasks.filter(t => t.assigned); for (const L of Object.values(far.s.leases)) if (['delinquent', 'lien', 'notice'].includes(L.status)) L.status = 'current';
    for (const u of far.objs('unit')) if (!u.lease && u.commercial === 'unready') u.commercial = 'ready'; // PX-02D4: preparation backlog cleared too
  }
  const inv = C.props[1].sim.s.propertyInvestment, noi = investmentSummary(C, 1).valuation.noi, cond = propertyCondition(C.props[1].sim.s);
  inv.openingNOI = Math.min(inv.openingNOI, cents(noi)); assert.ok(noi > 0);
  // Just inside the boundary: condition 9.9 points below purchase is not flagged; the purchase is recommended.
  inv.condition = cond + CONDITION_DROP - 0.001; let n = propertyNeeds(C, 1);
  assert.deepEqual(n.items, []); assert.equal(n.under, null); assert.equal(n.worn, null);
  let D = capitalOptions(H.g), acq = opts(D).find(o => o.kind === 'acquire');
  assert.ok(!opts(D).some(o => o.kind === 'manage')); assert.equal(acq.attractive, true, acq.why); assert.equal(acq.priority, 7);
  assert.ok(D.recommended === acq || (D.recommended.dev && D.recommended.priority < 7), D.recommended.kind); // PX-02D4 (connected change), as above
  // Just past it (the reported 91% -> 80% case is 11 points): condition alone triggers guidance and acquisition caution.
  inv.condition = cond + CONDITION_DROP + 0.001; n = propertyNeeds(C, 1);
  assert.deepEqual(n.items, []); assert.equal(n.under, null); assert.ok(n.worn); assert.equal(needsAttention(n), true);
  const before = H.g.saveJSON(); D = capitalOptions(H.g); assert.equal(H.g.saveJSON(), before, 'decision stays read-only');
  const pct = x => Math.round(x * 100);
  assert.equal(D.recommended.kind, 'manage'); assert.equal(D.recommended.site, 1); assert.equal(D.recommended.cta.a, 'switchProp');
  assert.equal(D.recommended.why, `Condition ${pct(n.worn.now)}% (${pct(n.worn.purchase)}% at purchase), which lowers its sale value.` + (n.preventive ? '' : ' Repair jobs appear only when equipment drops below 45%; with a Tech and Preventive maintenance on (Operate › Policies), service starts below 68%.'));
  acq = opts(D).find(o => o.kind === 'acquire');
  assert.equal(acq.status, 'now', 'still affordable'); assert.equal(acq.attractive, false); assert.equal(acq.priority, 40);
  assert.match(acq.why, new RegExp(`Affordable now, but not recommended yet: ${C.props[1].name} condition is ${pct(n.worn.now)}%, down from ${pct(n.worn.purchase)}% at purchase`));
  assert.ok(!opts(D).some(o => o.kind === 'hold' && /No supported expansion or restoration/.test(o.why)));
  assert.match(H.ui.portfolioHtml(), /Fix operations at /);
  // Restored condition clears both.
  inv.condition = cond; D = capitalOptions(H.g); assert.ok(!opts(D).some(o => o.kind === 'manage')); assert.equal(opts(D).find(o => o.kind === 'acquire').attractive, true);
});

await test('reserves: credit repayment uses only cash above the cushion; payoff that would breach the cushion is not executable', async () => {
  const H = await bought(), sim = H.g.sim; H.g.switchProperty(0);
  assert.equal(sim.dispatch({type: 'loan', amt: 6000}).ok, true);
  const base = position(sim); sim.s.cash = cents(sim.s.cash - base.available + 2000.4);
  let all = opts(capitalOptions(H.g)), credit = all.find(o => /credit line/.test(o.title));
  assert.equal(credit.status, 'now'); assert.equal(credit.cost, 2000); assert.match(credit.title, /^Repay \$2,000 of the credit line/); assert.ok(credit.availableAfter >= 0);
  sim.s.cash = cents(sim.s.cash - 2000.4 - 50); all = opts(capitalOptions(H.g)); credit = all.find(o => /credit line/.test(o.title));
  assert.equal(credit.status, 'conditional'); assert.match(credit.blocker, /No cash above .* cushion after bills/);
  assert.equal(sim.dispatch({type: 'borrow', amt: 20000}).ok, true); sim.s.cash = cents(sim.s.debt[0].bal + 500);
  const D = capitalOptions(H.g), term = opts(D).find(o => /term loan/.test(o.title));
  assert.ok(position(sim, {spend: sim.s.debt[0].bal}).available < 0);
  assert.equal(term.status, 'conditional'); assert.match(term.blocker, /Would leave .* below its cushion after bills/); assert.notEqual(D.recommended, term);
});

await test('excluded modes: no acquisition or career advance suggested; existing access kept', () => {
  for (const [kind, opts] of [['creative'], ['sc:turnaround']]) {
    const H = load(); H.g.newGame(kind, opts); H.step(60);
    const D = capitalOptions(H.g); assert.ok(D.excluded); assert.ok(![D.recommended, ...D.others].some(o => o.kind === 'acquire' || o.kind === 'expand'));
    const html = H.ui.portfolioHtml(); assert.doesNotMatch(html, /Career:<\/b>/); assert.match(html, /career-eligibility/);
  }
  const T = load(); T.g.newGame('maple'); T.step(60); const html = T.ui.portfolioHtml();
  assert.match(html, /Finish the tutorial to unlock acquisitions/); assert.ok(capitalOptions(T.g).excluded);
});

await test('monthly focus rechecks the newest report: stale advice resolved, current advice kept, dated', async () => {
  const H = await company(), sim = H.g.sim; sim.s.mkt.reports.push({day: sim.day - 3, month: 9, roll: 1000, occN: 1, units: 2, sug: ['5 jobs are waiting in Operate. Hire a Porter or Tech, or call vendors, before customers notice.', 'Security is weak. Add lights or cameras where the Security overlay is dark.']});
  for (const t of sim.s.tasks) t.assigned = 1; sim.s.exp.security = 0.4;
  let F = monthlyFocus(sim); assert.equal(F.month, 9); assert.equal(F.age, 3);
  assert.equal(F.items[0].kind, 'staff'); assert.equal(F.items[0].current, false); assert.equal(F.items[1].current, true);
  const html = H.ui.portfolioHtml(); assert.match(html, /Month 9 report · Day \d+ · 3 days ago/); assert.match(html, /Still applies:<\/b> Security is weak/); assert.match(html, /Resolved since the report \(1\)/);
  sim.s.exp.security = 0.9; F = monthlyFocus(sim); assert.ok(F.items.every(i => i.current === false));
  assert.match(H.ui.portfolioHtml(), /no longer applies to current conditions/);
});

await test('valuation story: root unavailable (not zero); acquired value equals the sale record; blocked sale explained', () => {
  const C = base.g.company, root = valuationStory(C, 0), acq = valuationStory(C, 1), sum = investmentSummary(C, 1);
  assert.equal(root.available, false); assert.match(root.reason, /not worth zero/);
  assert.equal(acq.available, true); assert.deepEqual(acq.v, sum.valuation); assert.equal(acq.blocked, sum.reason);
  assert.equal(acq.premiumFrom, 90); assert.equal(acq.premiumFull, 270); assert.equal(acq.premiumShare, 0);
  base.g.switchProperty(0); click(base, 'propertyInvestment', '1', {pt: base.ui.propToken(C.props[1].sim), ptk: '1'});
  assert.match(base.boxes.modal.innerHTML, /How this value is reached/); assert.match(base.boxes.modal.innerHTML, /not the total return/);
  click(base, 'propertyInvestment', '0', {pt: base.ui.propToken(C.props[0].sim), ptk: '0'}); assert.match(base.boxes.modal.innerHTML, /not worth zero/);
});

await test('sale timing: an accrued-bills block names the next weekly settlement, and the sale opens exactly then', () => {
  const H = load(); H.g.newGame('custom', {kind: 'business', start: 'starter', cash: 250000}); H.step(2 * MIN_PER_DAY);
  click(H, 'acquire', 'facility', {m: 'maple'}); click(H, 'acquisitionConfirm'); assert.equal(H.g.company.props.length, 2);
  const C = H.g.company, sim = C.props[1].sim, ACCRUED = 'Wait until the property\u2019s accrued bills are settled.';
  let guard = 0; while (saleBlock(C, 1) !== ACCRUED && guard++ < 20 * 24) H.step(60);
  assert.equal(saleBlock(C, 1), ACCRUED); assert.equal(saleWindow(C, 0), null);
  const text = saleWindow(C, 1), day = +text.match(/next settlement is Day (\d+)/)[1];
  assert.match(text, /settle weekly at 7:00 AM/); assert.ok(day >= sim.day && day <= sim.day + 7);
  click(H, 'propertyInvestment', '1', {pt: H.ui.propToken(sim), ptk: '1'}); assert.match(H.boxes.modal.innerHTML, /next settlement is Day/);
  const before = H.g.saveJSON(); saleWindow(C, 1); valuationStory(C, 1); assert.equal(H.g.saveJSON(), before);
  while (sim.day < day || sim.mod < FINANCIAL_MINUTE) { assert.equal(saleBlock(C, 1), ACCRUED); H.step(1); }
  H.step(1); assert.notEqual(saleBlock(C, 1), ACCRUED); assert.equal(saleWindow(C, 1), null); assert.equal(committed(sim), 0);
  while (sim.day < day + 1 || sim.mod < FINANCIAL_MINUTE) { assert.notEqual(saleBlock(C, 1), ACCRUED); H.step(1); }
  H.step(1); assert.equal(saleBlock(C, 1), ACCRUED);
});

await test('single property: one card, no sort, no redundant totals, funding site and next decision shown', async () => {
  const H = await company(), html = H.ui.portfolioHtml();
  assert.equal((html.match(/portfolio-property"/g) || []).length, 1); assert.doesNotMatch(html, /portfolioSort/); assert.doesNotMatch(html, /Cash across/);
  assert.match(html, /Spending from Starter Facility:<\/b>/); assert.match(html, /Recommended now/);
});

await test('sale through the existing review shifts indexes safely; stale cards cannot act; save/load keeps the company', async () => {
  const H = await company(); H.g.sim.s.cash = 600000;
  for (let i = 0; i < 2; i++) { H.g.switchProperty(0); click(H, 'acquire', 'facility', {m: 'maple'}); click(H, 'acquisitionConfirm'); }
  assert.equal(H.g.company.props.length, 3); H.step(3 * MIN_PER_DAY);
  const C = H.g.company, mid = C.props[1].sim, last = C.props[2].sim, staleToken = H.ui.propToken(last);
  for (const p of C.props) { p.sim.s.finance.accrued = {opex: 0, payroll: 0, interest: 0}; p.sim.s.tasks = p.sim.s.tasks.filter(t => !t.vendor); }
  assert.equal(investmentSummary(C, 1).reason, null);
  H.g.switchProperty(0); click(H, 'propertySaleReview', '1', {pt: H.ui.propToken(mid), ptk: '1'});
  const review = H.ui.propertySaleReview; assert.equal(review, null, 'no receiver chosen yet');
  H.ui.showPropertySale(1, 0); click(H, 'propertySaleConfirm', H.ui.propertySaleReview.token);
  assert.equal(C.props.length, 2); assert.equal(C.props[1].sim, last);
  const before = snap(H); click(H, 'switchProp', '2', {pt: staleToken, ptk: '2'}); assert.equal(snap(H), before); assert.equal(C.active, 0);
  click(H, 'switchProp', '1', {pt: staleToken, ptk: '1'}); assert.equal(C.active, 1);
  const code = await H.g.saveCode(), json = H.g.saveJSON(), prep = await H.g.prepareLoad(code); assert.ok(prep.ok); assert.ok(H.g.applyLoad(prep));
  const diff = (a, b, p = '') => { if (JSON.stringify(a) === JSON.stringify(b)) return []; if (a && b && typeof a === 'object' && typeof b === 'object') return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(k => diff(a[k], b[k], p + '.' + k)); return [p + ' ' + JSON.stringify(a)?.slice(0, 80) + ' -> ' + JSON.stringify(b)?.slice(0, 80)]; };
  // Loading sanitizes text and stores the session paused (existing save rules); company identity, books and records must survive exactly.
  const keep = j => { const o = JSON.parse(j); return {active: o.active, ownerSite: o.ownerSite, propertySales: o.propertySales, props: o.props.map(p => ({name: p.name, cash: p.s.cash, t: p.s.t, loan: p.s.loan, debt: p.s.debt, inv: p.s.propertyInvestment ?? null, tier: p.s.coTier, leases: Object.keys(p.s.leases).length, slot: p.s.propertyGoalSlot}))}; };
  assert.deepEqual(diff(keep(json), keep(H.g.saveJSON())), []);
  assert.equal(H.g.company.props.length, 2); assert.equal(H.g.company.active, 1);
});

console.log(`${n} PX-02D2 portfolio test groups passed`);
