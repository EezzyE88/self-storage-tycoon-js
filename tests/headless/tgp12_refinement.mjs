// GP-12 Gameplay Refinement & Polish. Native Sim only.
// A  GV-02 elevator fairness in real Go Vertical play (the unit checks are in tgv01_elevator_goal).
// B  management decision lifecycle: "Not now", material-change resurfacing, the 30-day review interval, recognition of
//    decisions acted on, monthly toast counts of new decisions only, save/load, Pause.
// D  scenario card facts match the start they describe.
import assert from 'node:assert/strict';
import { Sim } from '../../js/sim.js';
import { makeMaple } from '../../js/maple.js';
import { MIN_PER_DAY } from '../../js/data.js';
import { catalogueScenario } from '../../js/fo1catalogue.js';
import { CATALOG as SCENARIO_CATALOG } from '../../js/scenariocatalog.js';
import { managementDecisions, decisionLifecycle, decisionDigest, decisionAfter, REVIEW_DAYS } from '../../js/gp11mgmt.js';

let n = 0;
const test = async (name, f) => { await f(); n++; console.log('PASS ' + name); };
const reload = (sim) => new Sim(JSON.parse(JSON.stringify(sim.s)));
const keys = (sim) => managementDecisions(sim).map((d) => d.key);
// The same owner-only bot loop as the GP-11 persistence probe: jobs to the Owner, every request answered with its first option.
function play(sim, days) {
  const s = sim.s; s.speed = 1;
  for (let d = 0; d < days; d++) for (let q = 0; q < 4; q++) {
    const end = s.t + 360; while (s.t < end) { sim.step(); sim.events.length = 0; }
    for (const t of s.tasks.filter((t) => !t.assigned && !t.vendor)) sim.dispatch({ type: 'ownerTask', task: t.id });
    for (const c of [...(s.convos || [])]) if (!c.staffHandling) sim.dispatch({ type: 'convo', id: c.id, i: 0 });
  }
}
// A full Maple career at about Day 40 (GP-11 probe seed 4401: growth from Day 10, rent review from Day 15).
const base = (() => { const sim = makeMaple(4401); sim.s.tut = { on: false, beat: 99, flags: {}, done: true }; sim.s.open = true; play(sim, 40); return sim; })();
const fresh = () => reload(base);

await test('B: with no "Not now" and no action taken, the list is exactly the GP-11 list (nothing saved)', () => {
  const sim = fresh(); assert.deepEqual(keys(sim).sort(), ['grow', 'review'], 'fixture: both lasting Maple decisions are open');
  assert.equal(sim.s.decisions, undefined);
  const L = decisionLifecycle(sim); assert.equal(L.open.length, 2); assert.deepEqual([L.deferred, L.done], [[], []]);
});

await test('B: "Not now" sets one decision aside for 30 days, saved with the game; "Bring back" restores it', () => {
  const sim = fresh(), s = sim.s;
  const r = sim.dispatch({ type: 'decision', key: 'review', op: 'defer' }); assert.ok(r.ok, r.msg); assert.match(r.msg, /30 days/);
  assert.deepEqual(keys(sim), ['grow'], 'only that decision leaves the list');
  const e = s.decisions.review; assert.equal(e.st, 'defer'); assert.equal(e.until, e.t + REVIEW_DAYS * MIN_PER_DAY); assert.equal(REVIEW_DAYS, 30);
  const L = decisionLifecycle(sim); assert.equal(L.deferred.length, 1); assert.equal(L.deferred[0].untilDay, Math.floor(e.until / MIN_PER_DAY) + 1);
  assert.deepEqual(keys(reload(sim)), ['grow'], 'survives save/load');
  assert.equal(sim.dispatch({ type: 'decision', key: 'review', op: 'defer' }).ok, false, 'a set-aside decision is not open');
  assert.equal(sim.dispatch({ type: 'decision', key: 'nonsense', op: 'defer' }).ok, false);
  assert.ok(sim.dispatch({ type: 'decision', key: 'review', op: 'restore' }).ok); assert.deepEqual(keys(sim).sort(), ['grow', 'review']);
});

await test('B: a set-aside decision returns after the 30-day review interval if it still applies', () => {
  const sim = fresh(), s = sim.s; sim.dispatch({ type: 'decision', key: 'review', op: 'defer' });
  const until = s.decisions.review.until; let back = null;
  while (s.t < until + 2 * MIN_PER_DAY && back == null) { play(sim, 1); if (keys(sim).includes('review')) back = s.t; }
  assert.ok(back != null && back >= until, `returned at ${back} (until ${until}); the evidence still holds at full Maple`);
  assert.equal(decisionLifecycle(sim).deferred.length, 0);
});

await test('B: material change brings a set-aside decision back sooner (a new size sells out, or the measure doubles)', () => {
  const sim = fresh(), s = sim.s; const d = managementDecisions(sim).find((x) => x.key === 'grow');
  sim.dispatch({ type: 'decision', key: 'grow', op: 'defer' });
  assert.ok(!keys(sim).includes('grow'));
  const e = s.decisions.grow; assert.deepEqual(e.subs, d.subs); assert.ok(e.subs.includes(d.sub));
  e.subs = e.subs.filter((k) => k !== d.sub); assert.ok(keys(sim).includes('grow'), 'a size that was not sold out at "Not now" is new evidence');
  e.subs = d.subs; e.mag = Math.floor(d.mag / 2) - 1; assert.ok(d.mag >= 2 * e.mag && d.mag - e.mag >= 2); assert.ok(keys(sim).includes('grow'), 'twice the shoppers turned away returns it');
  e.mag = d.mag; assert.ok(!keys(sim).includes('grow'));
});

await test('B: acting on a decision is recognised and rests it for the same 30 days', () => {
  const sim = fresh(), s = sim.s; const d = managementDecisions(sim).find((x) => x.key === 'review');
  const key = Object.keys(s.market.ask).find((k) => sim.rentReviewCands(k).length);
  const r = sim.dispatch({ type: 'rentReview', key, pct: 0.05 }); assert.ok(r.ok, r.msg);
  const e = s.decisions.review; assert.equal(e.st, 'done'); assert.equal(e.what, 'Rent review sent'); assert.equal(e.day, sim.day); assert.equal(e.title, d.title);
  assert.ok(!keys(sim).includes('review')); const L = decisionLifecycle(sim); assert.equal(L.done[0].key, 'review');
  // building rentable units answers the growth decision; a non-unit build does not
  const g = fresh(); const ids = new Set(Object.keys(g.s.objects));
  const pre = g.decisionHook({ type: 'build', tool: 'light' }); assert.equal(pre.key, 'grow');
  g.s.objects[999999] = { id: 999999, type: 'light' }; assert.ok(ids.size);
  decisionAfter(g, pre, { type: 'build', tool: 'light' }, { ok: true }); assert.equal(g.s.decisions, undefined, 'a light is not growth');
  g.s.objects[999998] = { id: 999998, type: 'unit' }; decisionAfter(g, pre, { type: 'build', tool: 'du10x10' }, { ok: true }); assert.equal(g.s.decisions.grow.what, 'Building started');
});

await test('B: credit-line repayment and the upstairs pricing switch are recognised; re-choosing the current mode is not', async () => {
  const sim = fresh(), s = sim.s; s.loan.bal = 3000; s.cash += 20000;
  assert.ok(keys(sim).includes('debt'), 'fixture: repayment decision open');
  assert.ok(sim.dispatch({ type: 'repay', amt: 1000 }).ok); assert.equal(s.decisions.debt.what, 'Credit line repaid'); assert.ok(!keys(sim).includes('debt'));
  const fake = { key: 'upper', d: { sub: 'same', mag: 5 }, upper: undefined };
  decisionAfter(sim, fake, { type: 'upperPricing', v: 'same' }, { ok: true }); assert.equal(s.decisions.upper, undefined, 'same mode again is not an answer');
  decisionAfter(sim, fake, { type: 'upperPricing', v: 'market' }, { ok: true }); assert.equal(s.decisions.upper.what, 'Upstairs pricing changed');
});

await test('B: the monthly toast counts only decisions that are new since the last review', () => {
  const sim = fresh(), s = sim.s; delete s.mkt.decSeen;
  assert.deepEqual(decisionDigest(sim), { open: 2, fresh: 2 }); assert.deepEqual(decisionDigest(sim), { open: 2, fresh: 0 }, 'the same two a month later are not new');
  sim.dispatch({ type: 'decision', key: 'review', op: 'defer' }); assert.deepEqual(decisionDigest(sim), { open: 1, fresh: 0 });
  sim.dispatch({ type: 'decision', key: 'review', op: 'restore' }); assert.deepEqual(decisionDigest(sim), { open: 2, fresh: 1 }, 'a decision back on the list is new again');
  // and the real monthly report carries it
  const t = fresh(); const before = t.s.mkt.reports.length; play(t, 32); const R = t.s.mkt.reports.at(-1);
  assert.ok(t.s.mkt.reports.length > before && R.gp11.decisions && Number.isInteger(R.gp11.decisions.fresh)); assert.ok(R.gp11.decisions.fresh <= R.gp11.decisions.open);
});

await test('B: save/load mid-interval continues identically; Pause: "Not now" works without advancing time', () => {
  const sim = fresh(), s = sim.s; s.speed = 0; const t0 = s.t;
  assert.ok(sim.dispatch({ type: 'decision', key: 'grow', op: 'defer' }).ok); assert.equal(s.t, t0); assert.equal(s.speed, 0);
  play(sim, 3); const L = reload(sim);
  assert.equal(JSON.stringify(L.s.decisions), JSON.stringify(s.decisions)); assert.deepEqual(decisionLifecycle(L), decisionLifecycle(sim));
  play(sim, 12); play(L, 12); assert.equal(JSON.stringify(L.s), JSON.stringify(sim.s), 'identical after 12 more days');
});

await test('A: the reported Go Vertical loss (seed 5150, upstairs discount, second lift) is now a win', () => {
  const sim = catalogueScenario('vertical', 5150), s = sim.s;
  const build = (tool, x, y, x1, y1, o) => { const r = sim.dispatch({ type: 'build', tool, a: { x, y }, b: { x: x1, y: y1 }, ...o }); assert.ok(r.ok, r.msg); };
  build('iu5x10', 5, 6, 12, 6, { f: 1, rotation: 2 }); build('iu10x10', 13, 6, 24, 6, { f: 1, rotation: 2 });
  build('iu5x5', 5, 9, 11, 9, { f: 1, rotation: 0 }); build('iu10x10', 17, 9, 24, 9, { f: 1, rotation: 0 });
  sim.dispatch({ type: 'policy', key: 'preventive', v: true }); sim.dispatch({ type: 'upperPricing', v: 'market' }); sim.dispatch({ type: 'speed', v: 4 });
  let bought = false;
  for (let m = 0; m < 65 * 1440 && s.scenario.status === 'active'; m++) {
    if (m % 180 === 0) {
      for (const t of s.tasks.filter((t) => !t.assigned && !t.vendor)) if (!sim.dispatch({ type: 'ownerTask', task: t.id }).ok && ['repair', 'pm'].includes(t.type)) sim.dispatch({ type: 'callVendor', task: t.id });
      for (const c of [...s.convos]) sim.dispatch({ type: 'convo', id: c.id, i: 0 });
      if (!bought && s.cash >= 12500) { build('elevator', 17, 8); bought = true; }
    }
    sim.step(); sim.events.length = 0;
  }
  assert.ok(bought); assert.equal(sim.objs('elevator').length, 2);
  assert.equal(s.scenario.status, 'won', `GP-11 review: lost Day 66 under GV-01; now ${s.scenario.status} Day ${s.scenario.endDay}`);
  assert.ok(Array.isArray(s.liftWaits) && s.liftWaits.length <= 3);
});

await test('D: the Maple Turnaround card describes its real start (11 empty units need make-ready, 3 late accounts)', () => {
  const sim = catalogueScenario('turnaround', 1), u = sim.objs('unit');
  const line = SCENARIO_CATALOG.turnaround.start.join(' · ');
  const unready = u.filter((x) => x.commercial === 'unready').length, late = Object.values(sim.s.leases).filter((L) => L.status !== 'current').length;
  assert.match(line, new RegExp(`${unready} empty units need make-ready; ${late} accounts are behind`));
  assert.match(line, new RegExp(`${u.length} units, ${u.filter((x) => x.lease).length} leased`));
});

console.log(`ALL PASS: ${n} GP-12 refinement groups`);
