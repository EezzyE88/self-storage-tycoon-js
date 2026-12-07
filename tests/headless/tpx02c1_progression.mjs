// PX-02C1 progression visibility: notice identities, genuine career promotion, milestone requirements,
// company-goal discoverability and career-eligibility lines. Production functions on real sims; DOM is stubbed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { cataloguePurchase } from '../../js/fo1catalogue.js';
import { validSecurity } from '../../js/security.js';
import { Sim, fmtTime, dayOf } from '../../js/sim.js';
import { makeScenario, makeComeback, makeSandbox, SCENARIOS, modeLabel, sandboxName } from '../../js/scenarios.js';
import { makeMaple, makePublicMaple } from '../../js/maple.js';
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, TIERS } from '../../js/data.js';
import { FINANCIAL_MINUTE } from '../../js/finance.js';
import { installTutorial } from '../../js/tutorial.js';
import { careerEligibility, portfolioCareer } from '../../js/career.js';
import { companyGoals, claimCompanyGoal } from '../../js/companygoals.js';
import { makeKitScenario } from '../../js/kitscenarios.js';
import { kitEndHtml } from '../../js/kitui.js';
import { UI, MILESTONES } from '../../js/ui.js';
import { localsave } from '../../js/localsave.js';
import { savearchive } from '../../js/savearchive.js';
import { ProgressNotices, MILESTONE_REQUIREMENTS, careerExplanation, claimableGoals, goalNoticeName, scenarioMilestoneLabel } from '../../js/progression.js';

// The production game object (tierInfo, syncTier) from main.js, as tcareer37 loads it.
const main = readFileSync('js/main.js', 'utf8');
const ctx = vm.createContext({ cataloguePurchase, validSecurity, portfolioCareer, Sim, fmtTime, makeScenario, makeSandbox, makeMaple, SCENARIOS, modeLabel, sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, TIERS, FINANCIAL_MINUTE, installTutorial, localsave, savearchive, Audio: class {}, performance, console, BUILD: { name: 'px02c1-test' }, cloud: { ok: false }, CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent });
vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('const WORKING_FLOAT'), main.indexOf('// Save codes')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + 'function makeMapleSeedPrice(day){return 95000+(day%7)*1500;}globalThis.game=game;', ctx);
const g = ctx.game; g.refreshCompanyGoals = () => companyGoals(g.company); /* as main.js wires it */ g.attach = function (sim) { this.sim = sim; installTutorial(sim); }; g.ui = { title: false, setMeta() {}, renderFeed() {}, toast() {} }; g.drain = () => {};

let n = 0; async function test(name, fn) { await fn(); n++; console.log('PASS ' + name); }
const ordinary = () => makeSandbox({ start: 'starter', cash: 60000 });
const comeback = () => makeComeback(4401);
function won() { const sm = comeback(); for (const t of sm.s.scenario.targets) { const tk = sm.s.tasks.find(x => x.obj === t.id); sm.finishTask(tk, sm.s.agents.find(a => a.role === 'owner')); sm.poll(); } assert.equal(sm.s.scenario.status, 'won'); return sm; }
function company(props, active = 0) { g.company = { props: props.map((sim, i) => ({ name: 'P' + i, sim })), active, feed: [] }; g.sim = props[active]; return g.company; }
function roll(sm, value) { const f = value / sm.rentRoll(); for (const L of Object.values(sm.s.leases)) L.rent *= f; }
// A UI with stubbed DOM; toast/sfx/showcase calls are recorded. onEvent is wrapped the way installShowcase wraps it.
function uiFor(game) {
  const u = Object.create(UI.prototype), toasts = [], banners = [];
  const node = () => ({ hidden: false, textContent: '', attrs: {}, firstChild: { style: {} }, classList: { set: new Set(), toggle(k, v) { v ? this.set.add(k) : this.set.delete(k); } }, setAttribute(k, v) { this.attrs[k] = v; } });
  const nodes = {}; for (const id of ['goalbar', 'careerGoal', 'careerGoalTitle', 'careerGoalDetail']) nodes[id] = node();
  u.g = game; u.title = false; u.toasts = []; u.$ = id => nodes[id]; u.sfx = () => {}; u.root = { querySelector: () => null };
  u.toast = (t) => toasts.push(t);
  const orig = u.onEvent.bind(u);
  u.onEvent = (e) => { orig(e); if (e.type === 'tier_up' && e.career) banners.push('Promoted ' + e.tier); if (e.type === 'milestone' && e.fresh !== false && MILESTONES[e.k]) banners.push('Milestone ' + e.k); };
  Object.defineProperty(u, 'sim', { get: () => game.sim });
  return { u, toasts, banners, nodes };
}
const hydrate = (u) => u.hydrateProgress(); // production session-boundary hydration
const poll = (u) => { u.progressT = -Infinity; const goals = g.refreshCompanyGoals?.(); u.pollProgress(goals); };

await test('every milestone has a readable requirement; scenario keys show the scenario name', () => {
  assert.deepEqual(Object.keys(MILESTONE_REQUIREMENTS).sort(), Object.keys(MILESTONES).sort());
  for (const [k, text] of Object.entries(MILESTONE_REQUIREMENTS)) { assert.match(text, /^[A-Z].*\.$/); assert.doesNotMatch(text, /_|vacatedAt|null|tut\.done/, k); }
  const sc = makeScenario('turnaround');
  assert.equal(scenarioMilestoneLabel('scenario_turnaround', sc.s), 'Scenario complete: Maple Turnaround');
  assert.equal(scenarioMilestoneLabel('scenario_vertical', {}, { vertical: 'Go Vertical' }), 'Scenario complete: Go Vertical');
  assert.equal(scenarioMilestoneLabel('scenario_unknown', {}), 'Scenario complete');
});

await test('Growth > Progress lists requirements for unearned milestones, Day/Done for earned, scenario wins by name', () => {
  const sm = makeScenario('turnaround'); company([sm]);
  sm.s.milestones.first_repair = 3 * MIN_PER_DAY + 600; sm.s.milestones.scenario_turnaround = 9 * MIN_PER_DAY;
  const u = Object.create(UI.prototype); u.g = g; u.title = false; Object.defineProperty(u, 'sim', { get: () => g.sim });
  u.sheet = (t, sub, h) => h; u.diagnosticHtml = () => ''; u.portfolioHtml = () => ''; u.yardInfillHtml = () => ''; u.panelView = () => 'Progress';
  const html = u.growthSheet();
  const progress = html.slice(html.indexOf('data-view="Progress"'), html.indexOf('data-view="Portfolio"'));
  assert.match(progress, /<b>First repair<\/b><small>Day 4<\/small>.*?Done/);
  assert.match(progress, /<b>First unit prepared<\/b><small class="milestone-need">Finish preparing a vacant unit so it is ready to rent\.<\/small>/);
  assert.match(progress, /<b>Scenario complete: Maple Turnaround<\/b><small>Day 10<\/small>/);
  assert.doesNotMatch(progress, /scenario_turnaround|first_repair/);
  assert.match(progress, /<h3>Career participation<\/h3><p class="note career-eligibility">Scenarios do not count toward your operator career\.<\/p>/);
  assert.doesNotMatch(progress, /<h3>Operator career/);
});

await test('career explanation always agrees with careerEligibility (matrix incl. Comeback states)', () => {
  const W = won(), A = won(); A.dispatch({ type: 'comebackAck' });
  const bad = won(); bad.dispatch({ type: 'comebackAck' }); bad.s.scenario.targets[0].x = -1; const unread = new Sim(structuredClone(bad.s));
  assert.equal(unread.s.scenario.status, 'unavailable');
  const M = makeMaple(), G = makeMaple(); G.s.tut.done = true;
  const cases = [[comeback(), /joins your operator career after all its goals are met/], [W, /^Tap Keep operating this property to add it/], [A, /^This property counts toward/],
    [unread, /could not be read, so this property does not count/], [ordinary(), /^This property counts toward/], [M, /after you finish the tutorial/], [G, /^This property counts toward/],
    [makeScenario('turnaround'), /^Scenarios do not count/], [makeSandbox({ kind: 'free' }), null], [makeScenario('comeback'), /joins your operator career after all its goals are met/]];
  for (const [sm, re] of cases) {
    const before = JSON.stringify(sm.s), x = careerExplanation(sm.s);
    assert.equal(x.eligible, careerEligibility(sm.s).eligible);
    assert.equal(x.text === 'This property counts toward your operator career.', x.eligible, x.text);
    if (re) assert.match(x.text, re);
    assert.equal(JSON.stringify(sm.s), before);
  }
  // A won Comeback whose record is broken never promises career participation, even before it is acknowledged.
  const broken = won(); broken.s.scenario.targets[0].x = -1;
  assert.doesNotMatch(careerExplanation(broken.s).text, /Keep operating|joins/);
  // Failed ordinary scenario: not eligible, honest line.
  const lost = makeScenario('turnaround'); lost.s.scenario.status = 'lost';
  assert.equal(careerExplanation(lost.s).text, 'Scenarios do not count toward your operator career.');
});

await test('scenario result surfaces: kit results, ordinary win/loss, Comeback v1/v2 before and after acknowledgement', () => {
  for (const st of ['won', 'lost']) {
    const k = makeKitScenario('grandopening', 7); const sc = k.s.scenario; sc.status = st;
    sc.kit.result = { won: st === 'won', day: 40, deadline: 90, cash: 1000, occ: 0.5, rep: 0.6, roll: 2000, decisions: 2, goals: [], stars: 2, notes: [], why: 'Ran out of road.' };
    const html = kitEndHtml(k);
    assert.match(html, /<p class="note career-eligibility">Scenarios do not count toward your operator career\.<\/p>/);
    assert.doesNotMatch(html, /acknowledge|Keep operating this property/);
  }
  const box = { innerHTML: '', querySelector() { return null; }, firstElementChild: null };
  const panel = (sm) => { const u = Object.create(UI.prototype); u.g = { sim: sm, rend: { setFocus() {} } }; Object.defineProperty(u, 'sim', { get: () => sm }); u.$ = () => box; u.scMin = false; u.title = false; u.toasts = []; u.pauseForPopup = () => {}; u.resumePopup = () => {}; return u; };
  for (const st of ['won', 'lost']) {
    const sm = makeScenario('turnaround'); sm.s.scenario.status = st; sm.s.scenario.endDay = 30; sm.s.scenario.why = 'Day 150 deadline passed';
    panel(sm).renderScenario(true);
    assert.match(box.innerHTML, /Scenarios do not count toward your operator career\./);
    assert.doesNotMatch(box.innerHTML, /joins|Keep operating this property/);
  }
  // Comeback v1: won, before and after acknowledgement; unreadable progress.
  const W = won(); panel(W).renderComeback(true);
  assert.match(box.innerHTML, /Tap Keep operating this property to add it to your operator career\./);
  assert.match(box.innerHTML, /data-a="comebackClose">Keep operating this property</);
  W.dispatch({ type: 'comebackAck' }); panel(W).renderComeback(true);
  assert.match(box.innerHTML, /This property counts toward your operator career\./);
  const bad = won(); bad.dispatch({ type: 'comebackAck' }); bad.s.scenario.targets[0].x = -1; const unread = new Sim(structuredClone(bad.s));
  panel(unread).renderComeback(true);
  assert.match(box.innerHTML, /could not be read, so this property does not count toward your operator career/);
  // Active Comeback (not finished): no false completion line on the panel.
  panel(comeback()).renderComeback(true); assert.doesNotMatch(box.innerHTML, /career-eligibility/);
  // Cedar Creek (Comeback v2) won.
  const C = makeScenario('comeback'); const c = C.s.scenario; c.status = 'won'; c.endDay = 20; c.endCash = 2000; c.earned = [true, true, true];
  assert.equal(careerExplanation(C.s).pending, true);
  panel(C).renderComeback(true); assert.match(box.innerHTML, /Tap Keep operating this property to add it to your operator career\./); assert.match(box.innerHTML, /data-a="comebackClose">Keep operating this property</);
  C.dispatch({ type: 'comebackAck' }); panel(C).renderComeback(true); assert.match(box.innerHTML, /This property counts toward your operator career\./);
  assert.equal(careerEligibility(C.s).eligible, true);
});

await test('Keep playing (scnKeep) closes the results without changing eligibility', () => {
  const k = makeKitScenario('grandopening', 7), before = JSON.stringify(k.s);
  const u = Object.create(UI.prototype); let closed = 0; u.g = { sim: k, audio: { unlock() {} } }; u.closeModal = () => closed++; Object.defineProperty(u, 'sim', { get: () => k });
  u.onClick({ target: { closest: () => ({ dataset: { a: 'scnKeep' }, closest: () => null }) } });
  assert.equal(closed, 1); assert.equal(careerEligibility(k.s).eligible, false); assert.equal(JSON.stringify(k.s), before);
});

await test('genuine promotion announces once; switch, reload and context changes announce nothing', () => {
  const A = ordinary(), B = ordinary(); roll(A, 1000); roll(B, 1000); company([A, B]);
  const { u, toasts, banners } = uiFor(g); hydrate(u);
  g.syncTier(); poll(u); assert.deepEqual(toasts, []);
  roll(A, 4500); roll(B, 4500); g.syncTier(); poll(u);
  assert.equal(A.s.coTier, 3); assert.deepEqual(toasts, ['Career: Regional operator. Unlocked Urban infill and rural highway parcels; Better loan rate (6.5%)']);
  assert.deepEqual(banners, ['Promoted 3']);
  for (let i = 0; i < 3; i++) { g.syncTier(); poll(u); } assert.equal(toasts.length, 1);
  // Property switch: re-hydrate from the new active property; nothing new.
  g.company.active = 1; g.sim = B; hydrate(u); poll(u); assert.equal(toasts.length, 1);
  // Reload: fresh sims from saved state, fresh session; nothing announced.
  const A2 = new Sim(structuredClone(A.s)), B2 = new Sim(structuredClone(B.s)); company([A2, B2]); hydrate(u); poll(u); g.syncTier(); poll(u);
  assert.equal(toasts.length, 1); assert.equal(banners.length, 1);
});

await test('raw per-property tier sync (acquired property, joining Comeback) is never announced', () => {
  // A newly acquired property inherits the company tier through syncTier: its own tier_up is not a promotion.
  const A = ordinary(); A.s.coTier = 3; roll(A, 1000); const N = ordinary(); roll(N, 1000);
  company([A, N], 1); const { u, toasts, banners } = uiFor(g); hydrate(u);
  g.syncTier(); assert.equal(N.s.coTier, 3);
  const ev = N.events.filter(e => e.type === 'tier_up'); assert.equal(ev.length, 1);
  for (const e of ev) u.onEvent(e); poll(u);
  assert.deepEqual(toasts, []); assert.deepEqual(banners, []);
  // A Comeback that joins after acknowledgement carrying a higher stored tier: regained context, not a promotion.
  const O = ordinary(); roll(O, 1000); O.s.coTier = 1; const W = won(); W.s.coTier = 4;
  company([O, W]); hydrate(u); poll(u); assert.equal(u.progressNotices().tier, 1);
  W.dispatch({ type: 'comebackAck' }); poll(u); assert.equal(u.progressNotices().tier, 4);
  g.syncTier(); for (const e of O.events.filter(e => e.type === 'tier_up')) u.onEvent(e); poll(u);
  assert.deepEqual(toasts, []); assert.deepEqual(banners, []);
  // Tutorial graduation: joining the career at tier 1 is silent.
  const M = makeMaple(); company([M]); hydrate(u); poll(u); assert.equal(u.progressNotices().tier, null);
  M.s.tut.done = true; poll(u); assert.equal(u.progressNotices().tier, 1); assert.deepEqual(toasts, []);
});

await test('milestone announcements: once per identity, none for hydrated keys', () => {
  const sm = ordinary(); sm.s.milestones.first_repair = 100; company([sm]);
  const { u, banners } = uiFor(g); hydrate(u);
  const e1 = { type: 'milestone', k: 'first_repair' }; u.onEvent(e1); assert.equal(e1.fresh, false);
  const e2 = { type: 'milestone', k: 'first_loan' }, e3 = { type: 'milestone', k: 'first_loan' };
  u.onEvent(e2); u.onEvent(e3); assert.equal(e2.fresh, true); assert.equal(e3.fresh, false);
  assert.deepEqual(banners, ['Milestone first_loan']);
  // Production path: sim.milestone writes once and emits once.
  sm.events.length = 0; sm.milestone('first_auction'); sm.milestone('first_auction');
  assert.equal(sm.events.filter(e => e.type === 'milestone').length, 1);
});

function graduatedMaple() { const sim = makePublicMaple(); sim.s.tut.done = true; sim.s.tut.on = false; return sim; }
// Maple has no 5x5s: add operating, leased 5x5 fixtures the same way tcompany_goals adds ladder fixtures.
function fillSmall(sim, count) { for (let k = 0; k < count; k++) { const id = sim.id(), lease = 'fx-' + id; sim.s.objects[id] = { id, type: 'unit', x: 0, y: 0, w: 1, h: 1, size: '5x5', cstate: 'operating', lease }; sim.s.leases[lease] = { unit: id }; sim.D.byType.unit.push(sim.s.objects[id]); } }
const smallLeased = sim => sim.objs('unit').filter(u => u.size === '5x5' && u.cstate === 'operating' && sim.s.leases[u.lease]?.unit === u.id).length;

await test('company goal notices: one per newly earned claimable goal, none on hydration, load or switch', () => {
  const sim = graduatedMaple(); company([sim]);
  const { u, toasts, nodes } = uiFor(g);
  // Arrange: the 5x5 goal is not met yet, then becomes met during play.
  for (const unit of sim.objs('unit').filter(x => x.size === '5x5')) { if (unit.lease) { delete sim.s.leases[unit.lease]; unit.lease = null; } }
  hydrate(u); poll(u); assert.deepEqual(toasts, []);
  fillSmall(sim, 6); assert.ok(smallLeased(sim) >= 6); poll(u);
  assert.deepEqual(toasts, ['Goal ready: Fill six 5×5s at P0 · Claim in Company goals']);
  poll(u); poll(u); assert.equal(toasts.length, 1);
  // HUD: the unclaimed indicator shows while the reward waits, and clears after the claim.
  u.renderCareerGoal(); assert.equal(nodes.careerGoalTitle.textContent, 'Company goals · unclaimed rewards →');
  assert.ok(nodes.careerGoal.classList.set.has('has-claim')); assert.match(nodes.careerGoal.attrs['aria-label'], /1 unclaimed reward\./);
  const credit = JSON.stringify(sim.s.companyGoalCredits || {});
  assert.ok(claimCompanyGoal(g.company, 'small-start:0', 'marketing'));
  assert.equal(sim.s.companyGoalCredits.marketing, (JSON.parse(credit).marketing || 0) + 1000);
  u.renderCareerGoal(); assert.equal(nodes.careerGoalTitle.textContent, 'Company goals →'); assert.ok(!nodes.careerGoal.classList.set.has('has-claim'));
  // Load: a saved company with an earned, unclaimed reward announces nothing but keeps the indicator.
  const fresh = graduatedMaple(); for (const unit of fresh.objs('unit').filter(x => x.size === '5x5')) if (unit.lease) { delete fresh.s.leases[unit.lease]; unit.lease = null; }
  company([fresh]); fillSmall(fresh, 6); assert.ok(companyGoals(g.company).rows.find(r => r.id === 'small-start:0').earned != null);
  // Earned goals stay earned; drop the numberless fixture units so the real save constructor accepts the state.
  const st = structuredClone(fresh.s); for (const [id, o] of Object.entries(st.objects)) if (String(o.lease || '').startsWith('fx-')) { delete st.leases[o.lease]; delete st.objects[id]; }
  const saved = new Sim(st); company([saved]);
  const t2 = uiFor(g); hydrate(t2.u); poll(t2.u); poll(t2.u); assert.deepEqual(t2.toasts, []);
  t2.u.renderCareerGoal(); assert.equal(t2.nodes.careerGoalTitle.textContent, 'Company goals · unclaimed rewards →');
});

await test('simultaneous goals queue one per identity in order; names are readable', () => {
  const sim = graduatedMaple(); company([sim]); const { u, toasts } = uiFor(g);
  for (const unit of sim.objs('unit').filter(x => x.size === '5x5')) { if (unit.lease) { delete sim.s.leases[unit.lease]; unit.lease = null; } }
  hydrate(u); poll(u);
  fillSmall(sim, 6);
  for (let i = 0; i < 200; i++) { const id = sim.id(), lease = 'b-' + id; sim.s.objects[id] = { id, type: 'unit', x: 0, y: 0, w: 1, h: 1, size: '10x10', cstate: 'operating', companyBuilt: true, lease }; sim.s.leases[lease] = { unit: id }; sim.D.byType.unit.push(sim.s.objects[id]); }
  u.progressT = -Infinity; u.pollProgress(g.refreshCompanyGoals());
  assert.equal(toasts.length, 1); assert.equal(u.progressQ.length, 6);
  for (let i = 0; i < 6; i++) { u.progressT = -Infinity; u.flushProgress(); }
  assert.deepEqual(toasts, ['Goal ready: Units built: 50 · Claim in Company goals', 'Goal ready: Units built: 100 · Claim in Company goals', 'Goal ready: Units built: 150 · Claim in Company goals', 'Goal ready: Units built: 200 · Claim in Company goals', 'Goal ready: Active leases: 150 · Claim in Company goals', 'Goal ready: Active leases: 200 · Claim in Company goals', 'Goal ready: Fill six 5×5s at P0 · Claim in Company goals']);
  assert.equal(new Set(toasts).size, toasts.length);
  // A goal without a reward is never announced as claimable.
  sim.s.coTier = 3; // Regional remains the earned, unpaid goal.
  const view = g.refreshCompanyGoals(); assert.ok(view.rows.some(r => r.earned != null && !r.rewards.length));
  assert.ok(claimableGoals(view).every(r => r.rewards.length));
  assert.equal(goalNoticeName({ id: 'restore:2', label: 'Restore access after a breakdown', scope: 'Oak Ridge Storage', target: 1 }), 'Restore access after a breakdown at Oak Ridge Storage');
});

await test('company goals in Growth > Progress and the modal use the active property goal slot', () => {
  const sim = graduatedMaple(); company([sim]); const { u } = uiFor(g);
  u.sheet = (t, sub, h) => h; u.diagnosticHtml = () => ''; u.portfolioHtml = () => ''; u.yardInfillHtml = () => ''; u.panelView = () => 'Progress';
  for (const unit of sim.objs('unit').filter(x => x.size === '5x5')) { if (unit.lease) { delete sim.s.leases[unit.lease]; unit.lease = null; } }
  fillSmall(sim, 6);
  let html = u.growthSheet(); const p = html.slice(html.indexOf('data-view="Progress"'), html.indexOf('data-view="Portfolio"'));
  assert.match(p, /<h3>Company goals<\/h3>.*1 reward ready to claim.*data-a="companyGoals">Claim rewards</);
  assert.ok(p.indexOf('<h3>Operator career') < p.indexOf('<h3>Company goals') && p.indexOf('<h3>Company goals') < p.indexOf('<h3>Milestones'));
  // After a property sale the remaining property keeps slot 2 while its index is 1.
  const other = ordinary(); other.s.propertyGoalSlot = 2; sim.s.propertyGoalSlot = 0; company([sim, other], 1);
  const modal = { innerHTML: '', querySelector: () => ({ scrollTop: 0 }), querySelectorAll: () => [] };
  u.$ = id => id === 'modal' ? modal : { hidden: false, textContent: '', setAttribute() {}, firstChild: { style: {} } }; u.pauseForPopup = () => {};
  u.showCompanyGoals();
  const h = modal.innerHTML, local = h.slice(h.indexOf('<h3>This property</h3>'), h.indexOf('<h3>Rewards at other properties</h3>'));
  assert.match(local, /data-v="small-start:2"/); assert.doesNotMatch(local, /:0"|:1"/);
  // Successor: Maple's unclaimed reward (slot 0) is listed with its claim button while Oak Ridge is active.
  const away = h.slice(h.indexOf('<h3>Rewards at other properties</h3>'), h.indexOf('<h3>Company milestones</h3>'));
  assert.match(away, /data-a="goalClaim" data-v="small-start:0" data-reward="marketing"/); assert.match(away, /credited to P0/);
});

await test('notices and explanations are read-only; save files untouched', () => {
  const sm = ordinary(); company([sm]); const { u } = uiFor(g); const before = JSON.stringify(sm.s);
  hydrate(u); u.pollProgress(null); careerExplanation(sm.s); assert.equal(JSON.stringify(sm.s), before);
  const src = readFileSync('js/progression.js', 'utf8'); assert.doesNotMatch(src, /\.s\.[a-zA-Z]+\s*=[^=]|dispatch\(|money\(|localStorage/);
  const show = readFileSync('js/showcase.js', 'utf8');
  assert.match(show, /case 'tier_up': if \(e\.career\) celebrate\(/); assert.match(show, /case 'milestone': if \(e\.fresh !== false && MILESTONES\[e\.k\]/);
});

console.log(`${n} PX-02C1 progression test groups passed`);
