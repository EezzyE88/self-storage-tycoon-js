// PX-02C1 successor: hydration timing and cross-property reward discoverability. Shares the harness of tpx02c1_progression.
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
  u.toast = (t, kind, keep) => { toasts.push(t); (u.keeps ||= []).push(!!keep); };
  const orig = u.onEvent.bind(u);
  u.onEvent = (e) => { orig(e); if (e.type === 'tier_up' && e.career) banners.push('Promoted ' + e.tier); if (e.type === 'milestone' && e.fresh !== false && MILESTONES[e.k]) banners.push('Milestone ' + e.k); };
  Object.defineProperty(u, 'sim', { get: () => game.sim });
  return { u, toasts, banners, nodes };
}
const hydrate = (u) => u.hydrateProgress(); // production session-boundary hydration
const poll = (u) => { u.progressT = -Infinity; const goals = g.refreshCompanyGoals?.(); u.pollProgress(goals); };

function graduatedMaple() { const sim = makePublicMaple(); sim.s.tut.done = true; sim.s.tut.on = false; return sim; }
// Maple has no 5x5s: add operating, leased 5x5 fixtures the same way tcompany_goals adds ladder fixtures.
function fillSmall(sim, count) { for (let k = 0; k < count; k++) { const id = sim.id(), lease = 'fx-' + id; sim.s.objects[id] = { id, type: 'unit', x: 0, y: 0, w: 1, h: 1, size: '5x5', cstate: 'operating', lease }; sim.s.leases[lease] = { unit: id, rent: 0 }; sim.D.byType.unit.push(sim.s.objects[id]); } } // rent 0: counts as leased, adds nothing to lease rent
const smallLeased = sim => sim.objs('unit').filter(u => u.size === '5x5' && u.cstate === 'operating' && sim.s.leases[u.lease]?.unit === u.id).length;


const emptySmall = (sim) => { for (const unit of sim.objs('unit').filter(x => x.size === '5x5')) if (unit.lease) { delete sim.s.leases[unit.lease]; unit.lease = null; } };
const proUi = (u) => { u.sheet = (t, sub, h) => h; u.diagnosticHtml = () => ''; u.portfolioHtml = () => ''; u.yardInfillHtml = () => ''; u.panelView = () => 'Progress'; };
const modalOf = (u) => { const modal = { innerHTML: '', querySelector: () => ({ scrollTop: 0 }), querySelectorAll: () => [] }; const prev = u.$; u.$ = id => id === 'modal' ? modal : prev(id); u.pauseForPopup = () => {}; u.showCompanyGoals(); u.$ = prev; return modal.innerHTML; };

await test('hydration is complete at the session boundary: a goal earned before the first poll is announced', () => {
  const sim = graduatedMaple(); emptySmall(sim); company([sim]); const { u, toasts } = uiFor(g);
  hydrate(u);                       // new game / load / switch
  fillSmall(sim, 6);                // earned during the first frame's minutes, before any poll
  poll(u);
  assert.deepEqual(toasts, ['Goal ready: Fill six 5×5s at P0 · Claim in Company goals']);
  // Already-earned state at the boundary stays silent (load of the same company).
  const st = structuredClone(sim.s); for (const [id, o] of Object.entries(st.objects)) if (String(o.lease || '').startsWith('fx-')) { delete st.leases[o.lease]; delete st.objects[id]; }
  company([new Sim(st)]); const t2 = uiFor(g); hydrate(t2.u); poll(t2.u); poll(t2.u); assert.deepEqual(t2.toasts, []);
  // A new game seeds an empty goal state; graduating later still announces newly earned rewards.
  const M = makePublicMaple(); company([M]); const t3 = uiFor(g); hydrate(t3.u); poll(t3.u);
  M.s.tut.done = true; M.s.tut.on = false; fillSmall(M, 6); poll(t3.u);
  assert.deepEqual(t3.toasts, ['Goal ready: Fill six 5×5s at P0 · Claim in Company goals']);
});

await test('a property switch within the company keeps notices that were due but not yet shown', () => {
  const A = graduatedMaple(); emptySmall(A); roll(A, 1000); const B = ordinary(); roll(B, 1000);
  const C = company([A, B]); const { u, toasts, banners } = uiFor(g); hydrate(u); poll(u);
  roll(A, 4500); roll(B, 4500); fillSmall(A, 6); g.syncTier();   // a reward and a promotion become due ...
  C.active = 1; g.sim = B; hydrate(u);                             // ... and the player switches before the next poll
  poll(u); for (let i = 0; i < 3; i++) { u.progressT = -Infinity; u.flushProgress(); }
  assert.deepEqual(toasts, ['Career: Regional operator. Unlocked Urban infill and rural highway parcels; Better loan rate (6.5%)', 'Goal ready: Fill six 5×5s at P0 · Claim in Company goals']);
  assert.deepEqual(banners, ['Promoted 3']);
  assert.deepEqual(u.keeps, [true, true]); // kept toasts: a later save notice cannot push them out on a phone
  C.active = 0; g.sim = A; hydrate(u); poll(u); u.progressT = -Infinity; u.flushProgress(); assert.equal(toasts.length, 2);
  // A different company (load or new game) never inherits another company's pending notices.
  fillSmall(A, 0); const D = graduatedMaple(); emptySmall(D); company([D]); hydrate(u); poll(u); assert.equal(toasts.length, 2); assert.deepEqual(u.progressQ, []);
});

await test('a reward earned at another property is listed with its claim button; claiming follows the existing rules', () => {
  const M = graduatedMaple(); emptySmall(M); const O = ordinary(); const C = company([M, O], 1);
  for (const row of claimableGoals(companyGoals(C))) assert.ok(claimCompanyGoal(C,row.id,row.rewards[0].kind));
  const { u, nodes } = uiFor(g); proUi(u); hydrate(u);
  fillSmall(M, 6); g.refreshCompanyGoals();
  u.renderCareerGoal(); assert.equal(nodes.careerGoalTitle.textContent, 'Company goals · unclaimed rewards →');
  const html = u.growthSheet(); const p = html.slice(html.indexOf('data-view="Progress"'), html.indexOf('data-view="Portfolio"'));
  assert.match(p, /1 reward ready to claim<\/b><small>At P0<\/small>/);
  let m = modalOf(u);
  const away = m.slice(m.indexOf('<h3>Rewards at other properties</h3>'), m.indexOf('<h3>Company milestones</h3>'));
  assert.ok(m.includes('<h3>Rewards at other properties</h3>')); assert.match(away, /Fill six 5×5s ✓/); assert.match(away, /credited to P0/);
  assert.match(away, /data-a="goalClaim" data-v="small-start:0" data-reward="marketing"/);
  // Real click handler; the credit goes to the property that earned it (existing claimCompanyGoal rule).
  const before = JSON.stringify(O.s.companyGoalCredits || {}); u.showCompanyGoals = () => {}; g.autosavePaused = () => {}; g.audio.unlock ||= () => {};
  u.onClick({ target: { closest: () => ({ dataset: { a: 'goalClaim', v: 'small-start:0', reward: 'marketing' }, closest: () => null }) } });
  delete u.showCompanyGoals;
  assert.equal(M.s.companyGoalCredits.marketing, 1000); assert.equal(JSON.stringify(O.s.companyGoalCredits || {}), before);
  assert.equal(claimCompanyGoal(C, 'small-start:0', 'marketing'), false);
  u.renderCareerGoal(); assert.equal(nodes.careerGoalTitle.textContent, 'Company goals →');
  m = modalOf(u); assert.ok(!m.includes('<h3>Rewards at other properties</h3>'));
  // Unearned or reward-less rows of other properties are not listed there.
  assert.equal(claimableGoals(companyGoals(C)).length, 0);
});

console.log(`${n} PX-02C1 successor test groups passed`);
