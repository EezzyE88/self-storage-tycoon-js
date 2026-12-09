// GP-09 Scenario Depth, Replayability & Career Variety. Production main.js company in a VM (browser, audio and
// storage stubbed, as tpx02d2_portfolio); purchases go through game.acquire and the UI review handlers; time
// advances only through production stepTicks. Fixtures that set cash or state directly test boundaries only.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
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
import {makeSandbox, SCENARIOS, PLAYABLE_SCENARIOS, modeLabel, sandboxName} from '../../js/scenarios.js';
import {installTutorial} from '../../js/tutorial.js';
import {localsave} from '../../js/localsave.js';
import {savearchive} from '../../js/savearchive.js';
import {UI} from '../../js/ui.js';
import {capitalOptions} from '../../js/portfolio.js';
import {BUILDOUT_VARIANTS} from '../../js/redevelopment-buildout.js';
import {unmetText} from '../../js/scenarioresults.js';
import {scenarioRulesHtml} from '../../js/newscenarioui.js';
import {EACH_RUN} from '../../js/scenariocatalog.js';

function load() {
  const main = readFileSync('js/main.js', 'utf8'), cut = (a, b) => main.slice(main.indexOf(a), main.indexOf(b));
  const ctx = vm.createContext({...fo1cat, foDemo, validSecurity, settlePropertySale, companyGoals, companyGoalLevelOffer, portfolioCareer, FINANCIAL_MINUTE, Sim, fmtTime, TICKS_PER_SEC_1X, TIERS, MARKETS, MIN_PER_DAY, ROLES, makeEmptyLot, makeSandbox, SCENARIOS, modeLabel, sandboxName, installTutorial, localsave, savearchive, crypto, Audio: class {}, performance, console, BUILD: {name: 'gp09-test'}, cloud: {ok: false}, CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent});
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
// VM-realm arrays and objects compare by value.
const same = (a, b, m) => assert.equal(JSON.stringify(a), JSON.stringify(b), m);
const SITES = ['oak-ridge', 'cedar-point', 'willow-creek', 'pine-hollow'];
const ADJ = {'oak-ridge': 0, 'cedar-point': 20000, 'willow-creek': -22000, 'pine-hollow': 6000};
const NAMES = {'oak-ridge': 'Oak Ridge Storage', 'cedar-point': 'Cedar Point Storage', 'willow-creek': 'Willow Creek Storage', 'pine-hollow': 'Pine Hollow Storage'};
const hash = (o) => { o = structuredClone(o); if (o.scenario) delete o.scenario.run; return createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 16); };
async function restore(json) {
  const R = load(); vm.runInContext('sanitizeSave = v => v;', R.ctx);
  const prep = await R.g.prepareLoad(json); assert.ok(prep.ok, 'fixture restore: ' + prep.msg); assert.ok(R.g.applyLoad(prep));
  const o = JSON.parse(json); R.g.company.props.forEach((p, i) => { p.sim.s.speed = o.props[i].s.speed; });
  assert.equal(R.g.saveJSON(), json, 'fixture restore is byte-identical'); return R;
}
// One real company: a 250k starter business played 35 days through production stepTicks.
const base = load(); base.g.newGame('custom', {kind: 'business', start: 'starter', cash: 250000}); base.step(35 * MIN_PER_DAY);
const COMPANY = base.g.saveJSON();
const listings = (g) => g.offers().filter(o => o.kind === 'facility' && o.market === 'maple');

await test('1 four ordinary listings at once, each with its own price against the accepted Oak Ridge day price', async () => {
  const H = await restore(COMPANY), L = listings(H.g), day = H.g.sim.day, oak = 95000 + (day % 7) * 1500;
  same(L.map(o => o.site), SITES);
  for (const o of L) { assert.equal(o.fac, NAMES[o.site]); assert.equal(o.price, Math.round((oak + ADJ[o.site]) / 1000) * 1000 + 5000, o.site); assert.ok(o.label && o.desc); }
  assert.ok(H.g.offers().some(o => o.market === 'distressed'), 'Juniper turnaround listing kept');
  const before = H.g.saveJSON(); for (const o of L) H.g.facilityPreview('maple', o.site); H.g.offers(); H.ui.portfolioHtml();
  assert.equal(H.g.saveJSON(), before, 'listings, previews and the Acquisitions render are read-only');
  assert.equal(H.g.sim.s.speed, JSON.parse(COMPANY).props[0].s.speed, 'reading listings never changes the clock');
});

await test('2 each listing is a different property; the review shows exactly what the purchase delivers', async () => {
  const seen = {};
  for (const site of SITES) {
    const H = await restore(COMPANY), pv = H.g.facilityPreview('maple', site), offer = listings(H.g).find(o => o.site === site);
    const cash0 = H.g.sim.s.cash;
    click(H, 'acquire', 'facility', {m: 'maple', s: site}); assert.equal(H.ui.acquisitionReview.site, site);
    assert.ok(H.boxes.modal.innerHTML.includes(NAMES[site]), 'review names the chosen property');
    click(H, 'acquisitionConfirm');
    const C = H.g.company, k = C.props.length - 1, sim = C.props[k].sim, o = sim.occupancy();
    assert.equal(C.props[k].name, NAMES[site]); assert.equal(H.g.sim.s.cash, cash0 - offer.price, 'charged the quoted price');
    assert.equal(o.occ, pv.leased); assert.equal(o.n, pv.units); assert.equal(sim.rentRoll(), pv.roll);
    assert.equal(sim.s.tasks.filter(t => t.type === 'makeready').length, pv.listing.prepare);
    assert.equal(sim.s.tasks.filter(t => t.type === 'repair').length, pv.listing.repairs);
    assert.equal(Math.round(Math.min(...sim.objs('gate').map(x => x.cond)) * 100), pv.listing.gateCondition);
    seen[site] = {leased: o.occ, roll: sim.rentRoll(), below: pv.listing.belowMarket, prepare: pv.listing.prepare, repairs: pv.listing.repairs, large: pv.listing.large, gate: pv.listing.gateCondition, price: offer.price};
  }
  const S = seen;
  assert.equal(S['cedar-point'].below, 0, 'Premium: every lease at market'); assert.ok(S['cedar-point'].gate >= 90 && S['cedar-point'].repairs === 0);
  assert.ok(S['cedar-point'].roll > S['oak-ridge'].roll && S['cedar-point'].price > S['oak-ridge'].price, 'Premium earns more now and costs more');
  assert.ok(S['willow-creek'].below > S['oak-ridge'].below && S['willow-creek'].price < S['oak-ridge'].price && S['willow-creek'].roll < S['oak-ridge'].roll, 'Under-rented: cheapest, most old rents');
  assert.equal(S['pine-hollow'].repairs, 3); assert.equal(S['pine-hollow'].prepare, 4); assert.equal(S['pine-hollow'].large, 5); assert.ok(S['pine-hollow'].gate < 40, 'Needs work');
  assert.equal(new Set(Object.values(S).map(x => x.roll)).size, 4, 'four different rent rolls');
});

await test('3 buying out of catalogue order; the bought listing leaves, the rest stay; a call without a site keeps the accepted first-unowned order', async () => {
  const H = await restore(COMPANY);
  assert.equal(H.g.acquire('facility', 'maple', 'pine-hollow').ok, true); H.g.switchProperty(0);
  same(listings(H.g).map(o => o.site), ['oak-ridge', 'cedar-point', 'willow-creek']);
  assert.equal(H.g.acquire('facility', 'maple').ok, true); assert.equal(H.g.company.props.at(-1).name, 'Oak Ridge Storage'); H.g.switchProperty(0);
  assert.equal(H.g.acquire('facility', 'maple', 'pine-hollow').ok, false, 'an owned listing cannot be bought again');
  same(listings(H.g).map(o => o.site), ['cedar-point', 'willow-creek']);
});

await test('4 Oak Ridge, Juniper and the default Vertical/Climate starts are byte-identical to the 749dea1 release', () => {
  assert.equal(hash(fo1cat.cataloguePurchase(0, 1077, false, false).s), 'da42158caf742956');
  assert.equal(hash(fo1cat.cataloguePurchase(0, 1154, false, false).s), '34f87ede9ed647b3');
  assert.equal(hash(fo1cat.cataloguePurchase(0, 1077, false, true).s), 'd1872ce3a45623f2');
  assert.equal(hash(fo1cat.catalogueScenario('vertical', 5150).s), '045d1d6a57cf5a64');
  assert.equal(hash(fo1cat.catalogueScenario('climate', 8080).s), '95b2f7a5e90abf4b');
  assert.equal(hash(fo1cat.catalogueScenario('climate', 8081).s), '38a3b6f2d023d860');
});

await test('5 save and reload: a two-listing company continues identically and still offers only the unowned listings', async () => {
  const H = await restore(COMPANY);
  assert.equal(H.g.acquire('facility', 'maple', 'willow-creek').ok, true); H.g.switchProperty(0);
  assert.equal(H.g.acquire('facility', 'maple', 'cedar-point').ok, true); H.g.switchProperty(0);
  H.step(3 * MIN_PER_DAY); const json = H.g.saveJSON();
  const R = await restore(json); same(R.g.company.props.map(p => p.name), H.g.company.props.map(p => p.name));
  same(listings(R.g).map(o => o.site), ['oak-ridge', 'pine-hollow']);
  H.step(4 * MIN_PER_DAY); R.step(4 * MIN_PER_DAY); assert.equal(R.g.saveJSON(), H.g.saveJSON(), 'reloaded company continues identically');
});

await test('6 Growth decision compares listings and never picks one; the last listing is reviewed directly', async () => {
  const H = await restore(COMPANY);
  let acq = [capitalOptions(H.g).recommended, ...capitalOptions(H.g).others].find(o => o.kind === 'acquire');
  assert.match(acq.title, /^Buy another property · 4 for sale from \$/); same(acq.cta, {a: 'seeAcquisitions', label: 'Compare 4 listings'});
  const html = H.ui.portfolioHtml();
  assert.match(html, /4 operating facilities are for sale/);
  for (const site of SITES) assert.ok(html.includes(`data-acquisition-site="${site}"`) && html.includes(`data-s="${site}"`), site);
  for (const site of ['oak-ridge', 'cedar-point', 'willow-creek']) { H.g.sim.s.cash = 400000; assert.equal(H.g.acquire('facility', 'maple', site).ok, true); H.g.switchProperty(0); }
  H.g.sim.s.cash = 400000;
  acq = [capitalOptions(H.g).recommended, ...capitalOptions(H.g).others].find(o => o.kind === 'acquire');
  assert.equal(acq.title, 'Buy Pine Hollow Storage'); assert.equal(acq.cta.a, 'acquire'); assert.equal(acq.cta.s, 'pine-hollow');
});

await test('7 Go Vertical and Climate Boom: a new start draws one of three conditions from its run seed; catalogue seeds stay Standard', () => {
  for (const id of ['vertical', 'climate']) {
    assert.equal(PLAYABLE_SCENARIOS[id].perRun, true); assert.equal(SCENARIOS[id].perRun, true);
    assert.equal(fo1cat.catalogueScenario(id, 300).s.scenario.variant, undefined, 'no variant unless a per-run start asks');
    const got = [300, 301, 302].map(seed => fo1cat.catalogueScenario(id, seed, true));
    same(got.map(sim => sim.s.scenario.variant), BUILDOUT_VARIANTS[id].map(v => v.id));
    for (const [i, sim] of got.entries()) {
      const V = BUILDOUT_VARIANTS[id][i], s = sim.s;
      assert.equal(s.cash, V.cash ?? (id === 'vertical' ? 17500 : 21000));
      if (V.liftCond) assert.ok(sim.objs('elevator').every(e => e.cond === V.liftCond));
      if (V.demand) assert.equal(s.opts.demand, V.demand); if (V.climateShare) assert.equal(s.opts.climateShare, V.climateShare);
      assert.ok(scenarioRulesHtml(sim, x => x).includes('This run: ' + V.label), 'the card names the run');
      assert.equal(sim.openingIssues().length, 0); assert.equal(s.scenario.status, 'active');
    }
    assert.match(EACH_RUN[id], /one of three starting conditions/);
  }
});

await test('8 an unmet goal never displays as its own target', () => {
  assert.equal(unmetText({fmt: 'pct', v: 0.92, cur: 0.917, met: false}, '92%'), '91.7%');
  assert.equal(unmetText({fmt: 'pct', v: 0.92, cur: 0.9199, met: false}, '92%'), '91.9%');
  assert.equal(unmetText({fmt: 'pct', v: 0.92, cur: 0.88, met: false}, '88%'), '88%', 'clearly short: unchanged');
  assert.equal(unmetText({fmt: 'pct', v: 0.92, cur: 0.917, met: true}, '92%'), '92%', 'met: unchanged');
  assert.equal(unmetText({fmt: 'money', v: 3550, cur: 3549.6, met: false}, '$3,550'), '$3,549.60');
  assert.equal(unmetText({fmt: 'money', v: 3000, cur: -1, met: false}, 'needs 30 days'), 'needs 30 days');
  assert.equal(unmetText({fmt: 'min', v: 6, cmp: '<', cur: 6.02, met: false}, '6.0 min'), '6.0 min');
});

console.log(`ALL PASS: ${n} GP-09 scenario and career groups`);
