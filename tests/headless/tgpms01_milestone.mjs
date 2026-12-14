// GP-MILESTONE-01 career recognition: detection at each tier, joint crossings, exactly-once and save persistence,
// silent catch-up for saves already past tiers, Free Build/Creative exclusion, dismiss and re-view (Career story),
// Career-mode chapter preservation, play continuing after Magnate, and no economic effect. Production functions on
// real sims; the game object (tierInfo, syncTier, saveJSON) comes from main.js as tpx02c1/tcareer37 load it; DOM is stubbed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { cataloguePurchase } from '../../js/fo1catalogue.js';
import { validSecurity } from '../../js/security.js';
import { Sim, fmtTime } from '../../js/sim.js';
import { makeScenario, makeSandbox, SCENARIOS, modeLabel, sandboxName } from '../../js/scenarios.js';
import { makeMaple } from '../../js/maple.js';
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, TIERS } from '../../js/data.js';
import { FINANCIAL_MINUTE } from '../../js/finance.js';
import { installTutorial } from '../../js/tutorial.js';
import { portfolioCareer } from '../../js/career.js';
import { companyGoals, recordCareerCrossing } from '../../js/companygoals.js';
import { UI } from '../../js/ui.js';
import { localsave } from '../../js/localsave.js';
import { savearchive } from '../../js/savearchive.js';
import { recordCareerMoment, backfillCareerRecord, careerRecord, pendingCareerMoment, markCareerMomentSeen, careerMoment, careerJourney, recognitionAllowed } from '../../js/careerrecord.js';

const main = readFileSync('js/main.js', 'utf8');
const ctx = vm.createContext({ cataloguePurchase, validSecurity, portfolioCareer, Sim, fmtTime, makeScenario, makeSandbox, makeMaple, SCENARIOS, modeLabel, sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, TIERS, FINANCIAL_MINUTE, installTutorial, localsave, savearchive, Audio: class {}, performance, console, BUILD: { name: 'gpms01-test' }, cloud: { ok: false }, CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent });
vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('const WORKING_FLOAT'), main.indexOf('// Save codes')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + 'function makeMapleSeedPrice(day){return 95000+(day%7)*1500;}globalThis.game=game;', ctx);
const g = ctx.game;
// As main.js wires them (the wiring lines sit outside the sliced game object).
const wire = (on = true) => { g.recordCareerCrossing = recordCareerCrossing; g.refreshCompanyGoals = () => companyGoals(g.company); g.recordCareerMoment = on ? recordCareerMoment : undefined; g.backfillCareerRecord = on ? backfillCareerRecord : undefined; };
wire(); g.attach = function (sim) { this.sim = sim; installTutorial(sim); }; g.ui = { title: false, setMeta() {}, renderFeed() {}, toast() {} }; g.drain = () => {};
assert.match(main, /game\.recordCareerMoment = recordCareerMoment;\s*game\.backfillCareerRecord = backfillCareerRecord;/);

let n = 0; async function test(name, fn) { await fn(); n++; console.log('PASS ' + name); }
const sandbox = (o = {}) => makeSandbox({ start: 'starter', cash: 60000, ...o });
function company(props, names) { g.company = { props: props.map((sim, i) => ({ name: names?.[i] ?? 'P' + i, sim })), active: 0, feed: [] }; g.sim = props[0]; return g.company; }
function roll(sm, value) { const f = value / sm.rentRoll(); for (const L of Object.values(sm.s.leases)) L.rent *= f; }
const tiers = () => (careerRecord(g.company)?.entries || []).map(e => e.tier + ':' + e.origin + (e.with ? '>' + e.with : '') + (e.seen ? ':seen' : ''));
// A UI with a stubbed DOM: the modal node keeps its innerHTML; pause uses the production pauseForPopup.
function uiFor() {
  const u = Object.create(UI.prototype), modal = { innerHTML: '' }, sounds = [];
  u.g = g; u.title = false; u.toasts = []; u.$ = id => id === 'modal' ? modal : { innerHTML: '', hidden: false, classList: { toggle() {} }, setAttribute() {} };
  u.sfx = (k) => sounds.push(k); u.root = { querySelector: () => null }; u.syncPopupProperty = () => {};
  Object.defineProperty(u, 'sim', { get: () => g.sim });
  return { u, modal, sounds };
}
const save = () => JSON.parse(g.saveJSON());
const reload = (st) => company(st.props.map(p => new Sim(structuredClone(p.s))), st.props.map(p => p.name));

await test('each tier is detected once at the production hourly syncTier crossing, with its real figures', () => {
  const A = sandbox(), B = sandbox(), C = sandbox(), D = sandbox();
  company([A], ['Maple Street']); g.syncTier();
  assert.equal(careerRecord(g.company), null, 'no record before any promotion');
  roll(A, 4500); g.syncTier(); g.syncTier();
  assert.deepEqual(tiers(), ['2:crossing']);
  const e2 = careerRecord(g.company).entries[0];
  assert.equal(e2.day, A.day); assert.equal(e2.t, A.s.t); assert.equal(e2.roll, 4500); assert.equal(e2.n, 1);
  assert.equal(e2.cash, Math.round(A.s.cash)); assert.equal(e2.units, A.occupancy().n); assert.equal(e2.leases, A.occupancy().occ);
  assert.deepEqual(e2.props, [{ name: 'Maple Street', units: A.occupancy().n, leased: A.occupancy().occ }]);
  assert.equal(A.s.coTier, 2);
  g.company.props.push({ name: 'Oak Yard', sim: B }); roll(B, 4500); g.syncTier(); assert.deepEqual(tiers(), ['2:crossing', '3:crossing']);
  g.company.props.push({ name: 'Pine Lot', sim: C }); roll(C, 5000); g.syncTier();
  g.company.props.push({ name: 'Elm Court', sim: D }); roll(D, 8000); g.syncTier();
  assert.deepEqual(tiers(), ['2:crossing', '3:crossing', '4:crossing', '5:crossing']);
  for (let i = 0; i < 5; i++) g.syncTier();
  assert.equal(careerRecord(g.company).entries.length, 4, 'no duplicates on repeated sync');
  const m = careerMoment(g.company, 5); assert.equal(m.magnate, true); assert.equal(m.n, 4); assert.equal(m.props.length, 4);
  assert.deepEqual(careerJourney(g.company).map(j => j.name), TIERS.map(T => T.name));
});

await test('a joint crossing records every passed tier once and presents only the highest', () => {
  const P = [sandbox(), sandbox(), sandbox(), sandbox()]; company(P); P.forEach(p => roll(p, 6000)); g.syncTier();
  assert.deepEqual(tiers(), ['2:crossing>5', '3:crossing>5', '4:crossing>5', '5:crossing']);
  assert.deepEqual(careerRecord(g.company).entries[3].joint, [2, 3, 4]);
  assert.equal(pendingCareerMoment(g.company).tier, 5);
  const j = careerMoment(g.company, 3); assert.equal(j.hostTier, 5); assert.equal(j.roll, 24000); assert.equal(j.magnate, false);
  markCareerMomentSeen(g.company, 5); assert.equal(pendingCareerMoment(g.company), null);
  assert.ok(careerRecord(g.company).entries.every(e => e.seen));
});

await test('exactly once across save/load: unseen survives a reload and shows once; seen never shows again', () => {
  const A = sandbox(); company([A], ['Maple Street']); roll(A, 4500); g.syncTier();
  let st = save(); assert.equal(st.props[0].s.careerRecord.entries[0].seen, false);
  reload(st); assert.equal(pendingCareerMoment(g.company).tier, 2, 'a reload before it was shown still shows it');
  const { u, modal, sounds } = uiFor();
  assert.equal(u.showPendingCareerMoment(), true); assert.match(modal.innerHTML, /Career milestone · Day \d+/);
  assert.deepEqual(sounds, ['milestone']);
  assert.equal(u.showPendingCareerMoment(), false, 'second request does nothing');
  st = save(); assert.equal(st.props[0].s.careerRecord.entries[0].seen, true);
  reload(st); assert.equal(pendingCareerMoment(g.company), null); g.syncTier(); assert.equal(careerRecord(g.company).entries.length, 1);
  // A corrupt or crafted record never breaks the game; it is ignored and replaced at the next real crossing.
  g.company.props[0].sim.s.careerRecord = { entries: 'x' }; assert.equal(careerRecord(g.company), null); assert.equal(pendingCareerMoment(g.company), null);
});

await test('catch-up: saves already past tiers are recorded silently (no popup, no invented dates); sandbox-granted tiers are labeled', () => {
  const A = sandbox(), B = sandbox(); company([A, B]); A.dispatch({ type: 'coTier', tier: 3 }); B.dispatch({ type: 'coTier', tier: 3 }); delete A.s.careerRecord;
  g.syncTier();
  assert.deepEqual(tiers(), ['2:earlier:seen', '3:earlier:seen']); assert.equal(pendingCareerMoment(g.company), null);
  assert.ok(careerRecord(g.company).entries.every(e => e.day === null && e.t === null));
  roll(A, 6000); roll(B, 6000); g.company.props.push({ name: 'P2', sim: sandbox() }); roll(g.company.props[2].sim, 3000); g.syncTier();
  assert.deepEqual(tiers(), ['2:earlier:seen', '3:earlier:seen', '4:crossing']);
  const S = sandbox({ tiers: 'all' }); company([S]); assert.equal(S.s.coTier, 4); g.syncTier();
  assert.deepEqual(tiers(), ['2:granted:seen', '3:granted:seen', '4:granted:seen']);
  const { u, modal } = uiFor(); u.g = g; assert.equal(u.showCareerMoment(4), true);
  assert.match(modal.innerHTML, /unlocked by the sandbox setup, not earned/); assert.doesNotMatch(modal.innerHTML, /Figures recorded/);
});

await test('Free Build and Creative lots are not recognized; recognition never changes tier progression', () => {
  const F = sandbox({ kind: 'free' }); assert.equal(F.s.sb.unlimited, true); company([F]); roll(F, 4500); g.syncTier();
  assert.ok(F.s.coTier >= 2, 'the tier itself is unchanged by recognition'); assert.equal(careerRecord(g.company), null); assert.equal(recognitionAllowed(F.s), false);
  const C = sandbox(); C.s.creative = true; assert.equal(recognitionAllowed(C.s), false);
  const T = makeMaple(); company([T]); roll(T, 4500); g.syncTier(); assert.equal(careerRecord(g.company), null, 'unfinished tutorial is not career-eligible');
});

await test('dismiss and re-view: Keep playing closes; Career story lists the journey and re-opens any card without re-firing', () => {
  const P = [sandbox(), sandbox(), sandbox(), sandbox()]; company([P[0]], ['Maple Street']);
  roll(P[0], 4500); g.syncTier(); markCareerMomentSeen(g.company, 2);
  for (const [i, v] of [[1, 4500], [2, 6000], [3, 8000]]) { g.company.props.push({ name: 'Site ' + i, sim: P[i] }); roll(P[i], v); g.syncTier(); }
  const { u, modal, sounds } = uiFor();
  P[0].s.speed = 2; assert.equal(u.showPendingCareerMoment(), true);
  const h = modal.innerHTML;
  assert.match(h, /Magnate Summit · Day \d+/); assert.match(h, /<h2 class="grow" id="career-moment-title">Storage magnate<\/h2>/);
  assert.match(h, /Maple Street and 3 more properties/); assert.match(h, /Your journey/); assert.match(h, /Nothing resets/);
  assert.match(h, /data-a="modalClose">Keep playing<\/button>/); assert.match(h, /data-a="careerStory">Career story<\/button>/);
  assert.match(h, /Acquired Site 3|Steady operation|What got you here/);
  assert.doesNotMatch(h, /undefined|NaN|null/);
  assert.equal(P[0].s.speed, 0, 'time held while the card is open'); assert.equal(u.popupResume, 2);
  assert.ok(careerRecord(g.company).entries.every(e => e.seen), 'lower unseen tiers fold into the summit card');
  u.showCareerStory(); const story = modal.innerHTML;
  for (const T of TIERS) assert.match(story, new RegExp(T.name));
  assert.equal((story.match(/data-a="careerMoment"/g) || []).length, 4); assert.match(story, /Storage magnate is the top tier\. The game continues/);
  assert.equal(u.showCareerMoment(2), true); assert.match(modal.innerHTML, /Promoted to Local operator, level 2 of 5/); assert.match(modal.innerHTML, /Career perks now in effect/);
  assert.deepEqual(sounds, ['milestone'], 'a re-view is silent');
  assert.equal(pendingCareerMoment(g.company), null);
  // Growth > Progress has the entry point; the source wires actions and the deferred auto-show.
  const ui = readFileSync('js/ui.js', 'utf8');
  assert.match(ui, /case 'careerStory': this\.showCareerStory\(\); break;/); assert.match(ui, /case 'careerMoment': this\.showCareerMoment\(Number\(v\)\); break;/);
  assert.match(ui, /case 'chapterSummit': if \(!this\.showCareerMoment\(5\)\) this\.showChapter\(5\); break;/);
  assert.match(ui, /else if \(!this\.title && !this\.modalOpen\(\) && !this\.requestPanel && !this\.tool && !this\.hub && !this\.mg01 && !this\.careerMomentWaits\(\) && this\.showPendingCareerMoment\(\)\) this\.g\.autosavePaused\?\.\(\);/);
  assert.match(ui, /if \(pending && !this\.title && !this\.modalOpen\(\) && !this\.requestPanel && !this\.tool && !this\.careerMomentWaits\(\)\) \{/);
  g.showcase = { bannerBusy: () => true }; P[0].s.careerRecord.entries[0].seen = false; assert.equal(u.careerMomentWaits(), true, 'waits for the promotion banner');
  g.showcase = { bannerBusy: () => false }; assert.equal(u.careerMomentWaits(), false); P[0].s.careerRecord.entries[0].seen = true; delete g.showcase;
  const gu = Object.create(UI.prototype); gu.g = g; gu.title = false; Object.defineProperty(gu, 'sim', { get: () => g.sim });
  gu.sheet = (t, sub, x) => x; gu.diagnosticHtml = () => ''; gu.portfolioHtml = () => ''; gu.yardInfillHtml = () => ''; gu.panelView = () => 'Progress';
  const progress = gu.growthSheet(); assert.match(progress, /data-a="careerStory">Career story · Magnate Summit<\/button>/);
});

await test('manual Pause is kept: a card opened while paused leaves time paused after it closes', () => {
  const A = sandbox(); company([A]); roll(A, 4500); g.syncTier(); A.s.speed = 0;
  const { u } = uiFor(); u.showPendingCareerMoment(); assert.equal(u.popupResume, 0);
  u.resumePopup('modal'); assert.equal(A.s.speed, 0);
});

await test('Career mode: the chapter is still recorded and reachable from the card (optional focus)', () => {
  const M = makeMaple(); M.s.tut.done = true; company([M], ['Maple Street']); roll(M, 4500); g.syncTier();
  const goals = companyGoals(g.company); assert.equal(goals.state.pendingChapter.tier, 2); assert.equal(goals.state.lastChapter, 2);
  assert.deepEqual(tiers(), ['2:crossing']);
  const { u, modal } = uiFor(); u.showPendingCareerMoment();
  if (goals.state.chapters?.[2]) assert.match(modal.innerHTML, /data-a="careerFocus" data-v="2">Choose an optional focus/);
  else assert.doesNotMatch(modal.innerHTML, /careerFocus/);
});

await test('after Magnate the game continues and nothing resets; recognition has no economic effect (byte-identical twins)', () => {
  const base = [sandbox(), sandbox(), sandbox(), sandbox()];
  for (const p of base) { roll(p, 5600); p.s.speed = 1; }
  const twin = () => base.map(p => new Sim(structuredClone(p.s)));
  const run = (props, on) => {
    wire(on); company(props); const t0 = props[0].s.t;
    for (let i = 0; i < 3 * MIN_PER_DAY; i++) { for (const p of props) p.step(); if (props[0].s.t % 60 === 0) g.syncTier(); }
    assert.ok(props[0].s.t >= t0 + 3 * MIN_PER_DAY - 1); return props;
  };
  const A = run(twin(), true), B = run(twin(), false); wire(true);
  assert.equal(A[0].s.coTier, 5); assert.equal(B[0].s.coTier, 5);
  assert.equal(A[0].s.careerRecord.entries.length, 4); assert.equal(B[0].s.careerRecord, undefined);
  const strip = (s) => { const c = structuredClone(s); delete c.careerRecord; return JSON.stringify(c); };
  A.forEach((p, i) => { assert.equal(strip(p.s), strip(B[i].s), 'property ' + i + ' state identical apart from the record');
    assert.equal(p.s.cash, B[i].s.cash); assert.equal(JSON.stringify(p.s.ledger), JSON.stringify(B[i].s.ledger)); assert.equal(p.s.rngS, B[i].s.rngS); });
  const leases = A.reduce((a, p) => a + Object.keys(p.s.leases).length, 0); assert.ok(leases > 0, 'tenants keep renting after Magnate');
});

console.log(n + ' GP-MILESTONE-01 career recognition test groups passed');
