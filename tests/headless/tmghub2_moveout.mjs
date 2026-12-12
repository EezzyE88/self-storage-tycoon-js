// MG-HUB-2 Immersive Move-Out Turnaround (native Sim): the first-person scene's plan is read-only and deterministic,
// derived from the real unit and move-out; leftovers appear only after a genuine tenant move-out of a still-vacant
// unit (auction clean-outs, scenario-seeded and other preparation jobs have none); the claim, Leave, reload and
// exactly-once completion are MG-01's own (tmg01_* unchanged); hand-off to staff releases the claim (hours refunded)
// and uses the existing delegation path, or leaves the job queued; no money, rent, reputation, RNG, clock or speed
// change; Pause-safe. MG-HUB-2R: the only allowed economy-side change is the capped cleanliness reward on a genuine
// personal completion (tested in tmghub2r_reward.mjs), so econ() below leaves cleanliness out. No rendered claim here.
import assert from 'node:assert/strict';
import { makeMaple } from '../../js/maple.js';
import { Sim } from '../../js/sim.js';
import { WORK } from '../../js/data.js';
import { toMin } from '../../js/worktime.js';
import { moveOutCheck, moveOutPlan, moveOutHandoffCheck, moveOutVacated, MOVEOUT_DEBRIS } from '../../js/moveout.js';
let passes = 0;
const test = (label, fn) => { fn(); passes++; console.log('PASS', label); };
function setup(seed = 17) {
  const sim = makeMaple(seed); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null; sim.s.speed = 0;
  sim.s.t = 40 * 1440 + 9 * 60; sim.s.tasks = [];
  return sim;
}
const owner = (sim) => sim.s.staff.find((x) => x.role === 'owner');
const leased = (sim) => Object.values(sim.s.leases).filter((L) => sim.s.objects[L.unit]);
function moveOut(sim, why = 'moveout') {
  const L = leased(sim).find((L) => !sim.s.tasks.some((t) => t.obj === L.unit)); assert.ok(L, 'a leased unit to vacate');
  sim.endLease(L, why); return sim.s.tasks.find((t) => t.type === 'makeready' && t.obj === L.unit);
}
const econ = (s) => JSON.stringify({ cash: s.cash, ledger: s.ledger.length, rng: s.rngS, rep: s.rep, reputation: s.reputation, exp: { ...s.exp, cleanliness: null }, speed: s.speed, t: s.t, leases: Object.keys(s.leases).length, finance: s.finance });

test('disposal authority: derived from existing records only (no new save fields); genuine move-outs qualify, auction clean-outs do not', () => {
  const sim = setup(), t = moveOut(sim);
  assert.equal(Object.keys(t).some((k) => /^mg01V/.test(k)), false, 'endLease adds no MG-HUB-2 field to the job');
  const v = moveOutVacated(sim, t); assert.deepEqual(Object.keys(v).sort(), ['day', 'months']); assert.equal(v.day, sim.day); assert.ok(v.months >= 0);
  const c = moveOut(sim, 'auction'); assert.equal(c.total, WORK.makeready * 2); assert.equal(moveOutVacated(sim, c), null); assert.equal(moveOutPlan(sim, c).authorized, false); assert.equal(moveOutPlan(sim, c).debris.length, 0);
});
test('plan: read-only and deterministic (same answer every time, after save/reload, sim RNG untouched)', () => {
  const sim = setup(), t = moveOut(sim), before = JSON.stringify(sim.s);
  const a = moveOutPlan(sim, t), b = moveOutPlan(sim, t); assert.deepEqual(a, b); assert.equal(JSON.stringify(sim.s), before);
  const back = new Sim(JSON.parse(before)); assert.deepEqual(moveOutPlan(back, back.s.tasks.find((x) => x.id === t.id)), a);
  assert.ok(Object.isFrozen(a)); assert.equal(a.unit, t.obj); assert.equal(a.size, sim.s.objects[t.obj].size);
  assert.ok(['Light', 'Average', 'Heavy'].includes(a.condition)); assert.ok(a.grime >= 0.15 && a.grime <= 1 && a.dust >= 0.3 && a.dust <= 1);
  for (const d of a.debris) { assert.ok(MOVEOUT_DEBRIS[d.kind]); assert.ok(d.a > 0.1 && d.a < 0.9 && d.d > 0.25 && d.d < 0.9); }
});
test('plan variety comes from the real units: sizes and conditions differ across move-outs; some are empty', () => {
  const sim = setup(), plans = [];
  for (let i = 0; i < 14; i++) { const t = moveOut(sim); plans.push(moveOutPlan(sim, t)); sim.s.t += 1440 * 3; }
  assert.ok(new Set(plans.map((p) => p.size)).size >= 2, 'sizes'); assert.ok(new Set(plans.map((p) => p.condition)).size >= 2, 'conditions');
  assert.ok(new Set(plans.map((p) => p.debris.length)).size >= 3, 'debris counts');
  for (const p of plans) { const u = sim.s.objects[p.unit]; assert.ok(p.debris.length <= Math.min(7, u.w * u.h * 2 + 1)); assert.equal(p.authorized, true); }
});
test('no disposal without authority: re-leased, already ready or seeded (unmarked) units have no leftovers to remove', () => {
  const sim = setup(), t = moveOut(sim), u = sim.s.objects[t.obj];
  u.lease = 999; assert.equal(moveOutPlan(sim, t).debris.length, 0); assert.equal(moveOutPlan(sim, t).authorized, false); u.lease = null;
  u.commercial = 'ready'; assert.equal(moveOutPlan(sim, t).debris.length, 0); u.commercial = 'unready';
  const seeded = { ...t, created: t.created - 900 }; assert.equal(moveOutVacated(sim, seeded), null); const p = moveOutPlan(sim, seeded); assert.equal(p.authorized, false); assert.equal(p.debris.length, 0); assert.match(p.basis, /only cleaning/);
  assert.equal(moveOutPlan(sim, { type: 'repair', obj: t.obj }), null);
});
test('exactly once: a turnaround settles through mg01Finish once; repeats, Leave and hand-off after it are refused', () => {
  const sim = setup(), t = moveOut(sim), ow = owner(sim), left = toMin(sim.workRemaining(ow)), u = sim.s.objects[t.obj];
  const { token } = sim.dispatch({ type: 'mg01Start', task: t.id }); const e0 = econ(sim.s);
  assert.equal(sim.dispatch({ type: 'mg01Finish', token }).ok, true); assert.equal(u.commercial, 'ready'); assert.ok(!sim.s.tasks.includes(t));
  assert.equal(sim.dispatch({ type: 'mg01Finish', token }).ok, false); assert.equal(sim.dispatch({ type: 'mg01Leave', token }).ok, false); assert.equal(sim.dispatch({ type: 'mg01Handoff', token }).ok, false);
  assert.equal(toMin(sim.workRemaining(ow)), left - toMin(sim.taskHours(t))); assert.equal(sim.s.mg01.done, 1);
  assert.equal(econ(sim.s), e0, 'no money, rent, RNG or clock change (the capped cleanliness reward is tested in tmghub2r_reward)');
});
test('Leave mid-job and resume: hours refunded, job unchanged and claimable again with the same plan', () => {
  const sim = setup(), t = moveOut(sim), ow = owner(sim), left = sim.workRemaining(ow), p0 = moveOutPlan(sim, t), pick = (x) => JSON.stringify({ a: x.assigned, p: x.prog, t: x.total, v: moveOutVacated(sim, x), f: x.mg01Featured, c: x.mg01Claim }), j0 = pick(t);
  const a = sim.dispatch({ type: 'mg01Start', task: t.id }); assert.equal(sim.dispatch({ type: 'mg01Leave', token: a.token }).ok, true);
  assert.equal(sim.workRemaining(ow), left); assert.equal(pick(t), j0); assert.deepEqual(moveOutPlan(sim, t), p0);
  const b = sim.dispatch({ type: 'mg01Start', task: t.id }); assert.equal(b.ok, true); assert.notEqual(b.token, a.token); assert.equal(sim.dispatch({ type: 'mg01Finish', token: b.token }).ok, true);
});
test('save/load mid-job: the saved claim is released on load (hours refunded), the authority and plan survive, the stale token is refused', () => {
  const sim = setup(), t = moveOut(sim), ow = owner(sim), left = sim.workRemaining(ow), p0 = moveOutPlan(sim, t);
  const { token } = sim.dispatch({ type: 'mg01Start', task: t.id }); const back = new Sim(JSON.parse(JSON.stringify(sim.s)));
  const bt = back.s.tasks.find((x) => x.id === t.id); assert.equal(bt.mg01Claim, undefined); assert.deepEqual(moveOutVacated(back, bt), moveOutVacated(sim, t)); assert.ok(moveOutVacated(back, bt));
  assert.equal(back.workRemaining(back.s.staff.find((x) => x.role === 'owner')), left); assert.deepEqual(moveOutPlan(back, bt), p0);
  assert.equal(back.dispatch({ type: 'mg01Finish', token }).ok, false); assert.equal(back.dispatch({ type: 'mg01Handoff', token }).ok, false);
  const bad = JSON.parse(JSON.stringify(back.s)); for (const a of Object.values(bad.customerAccounts || {})) for (const e of a.events || []) if (e.kind === 'lease_closed') e.note = 'tampered';
  const bs = new Sim(bad), bj = bs.s.tasks.find((x) => x.id === t.id); assert.equal(moveOutVacated(bs, bj), null, 'without the genuine move-out record there is no disposal authority'); assert.equal(moveOutPlan(bs, bj).debris.length, 0);
});
test('delegation with a free Porter: hand-off releases the claim, refunds hours and assigns the Porter through delegateTask', () => {
  const sim = setup(), t = moveOut(sim), ow = owner(sim);
  assert.equal(sim.dispatch({ type: 'hire', role: 'porter' }).ok, true);
  const left = sim.workRemaining(ow), { token } = sim.dispatch({ type: 'mg01Start', task: t.id });
  const st = moveOutHandoffCheck(sim, t); assert.equal(st.role, 'porter');
  if (st.status !== 'available') { console.log('  (porter status:', st.status, ')'); }
  assert.equal(st.status, 'available', st.message);
  const r = sim.dispatch({ type: 'mg01Handoff', token }); assert.equal(r.ok, true); assert.equal(r.delegated, true, r.msg);
  assert.equal(t.mg01Claim, undefined); assert.equal(sim.workRemaining(ow), left); assert.ok(t.assigned && t.assigned !== ow.id, 'Porter assigned');
  assert.equal(sim.dispatch({ type: 'mg01Handoff', token }).ok, false); assert.equal(moveOutCheck(sim, t).ok, false);
});
test('delegation without staff: hand-off returns the job to the queue (no Owner hours used) and says why', () => {
  const sim = setup(), t = moveOut(sim), ow = owner(sim), left = sim.workRemaining(ow), e0 = econ(sim.s);
  assert.equal(sim.s.staff.some((x) => x.role === 'porter'), false);
  const { token } = sim.dispatch({ type: 'mg01Start', task: t.id }); assert.equal(moveOutHandoffCheck(sim, t).status, 'missing');
  const r = sim.dispatch({ type: 'mg01Handoff', token }); assert.equal(r.ok, true); assert.equal(r.delegated, false); assert.match(r.msg, /work queue/);
  assert.equal(t.assigned, null); assert.equal(sim.workRemaining(ow), left); assert.equal(moveOutCheck(sim, t).ok, true); assert.equal(econ(sim.s), e0);
});
test('Pause: with the game paused, plan and hand-off status read nothing new and change nothing; actions keep speed 0', () => {
  const sim = setup(), t = moveOut(sim); sim.s.speed = 0; const before = JSON.stringify(sim.s);
  moveOutPlan(sim, t); moveOutHandoffCheck(sim, t); assert.equal(JSON.stringify(sim.s), before);
  const { token } = sim.dispatch({ type: 'mg01Start', task: t.id }); assert.equal(sim.s.speed, 0);
  assert.equal(sim.dispatch({ type: 'mg01Finish', token }).ok, true); assert.equal(sim.s.speed, 0);
});
test('reputation reward (MG-HUB-2R): completion changes only cleanliness, by exactly the reported applied amount', () => {
  const sim = setup(), t = moveOut(sim), x0 = { ...sim.s.exp };
  const { token } = sim.dispatch({ type: 'mg01Start', task: t.id }); const r = sim.dispatch({ type: 'mg01Finish', token });
  assert.equal(r.ok, true); assert.ok(r.reward && r.reward.applied >= 0 && r.reward.applied <= 0.03);
  assert.ok(Math.abs(sim.s.exp.cleanliness - x0.cleanliness - r.reward.applied) < 1e-9);
  assert.deepEqual({ ...sim.s.exp, cleanliness: 0 }, { ...x0, cleanliness: 0 });
});
console.log(`ALL PASS: ${passes} MG-HUB-2 move-out groups`);
