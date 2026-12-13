// MG-HUB-2T lease-start tenancy (native Sim). The move-out reward establishes minimum tenancy from the ACTUAL start day the unit's own lease held,
// recorded on the 'lease_closed' customer-history event when the lease closes (so tenants already renting at game start qualify too). The customer
// account's 'since' time is never used. Approved reward values are unchanged (+0.03, +0.06 per rolling 30 days, 0.95 ceiling, one month, once, no cash).
import assert from 'node:assert/strict';
import { makeMaple } from '../../js/maple.js';
import { Sim } from '../../js/sim.js';
import { moveOutRewardBasis, moveOutRewardRoom, moveOutPlan, moveOutVacated, MG01_REWARD, MG01_REWARD_CAP } from '../../js/moveout.js';
let passes = 0, failed = 0;
const test = (label, fn) => { try { fn(); passes++; console.log('PASS', label); } catch (e) { failed++; console.log('FAIL', label, '::', String(e && e.stack).split('\n').slice(0, 4).join(' | ')); } };
function setup(seed = 17, clean = 0.85) {
  const sim = makeMaple(seed); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null; sim.s.speed = 0;
  sim.s.t = 40 * 1440 + 9 * 60; sim.s.tasks = []; sim.s.exp.cleanliness = clean; sim.s.cash = 50000;
  return sim;
}
const leased = (sim) => Object.values(sim.s.leases).filter((L) => sim.s.objects[L.unit]);
const acct = (sim, L) => sim.s.customerAccounts[sim.s.tenants[L.tenant].accountId];
// vacate a lease exactly as the game does (endLease), leaving the lease's own fields alone unless the test sets them
function vacate(sim, mut = null, n = 0) {
  const L = leased(sim).filter((L) => !sim.s.tasks.some((t) => t.obj === L.unit))[n]; assert.ok(L, 'a leased unit');
  if (mut) mut(L); const a = acct(sim, L); sim.endLease(L, 'moveout');
  return { L, a, u: sim.s.objects[L.unit], t: sim.s.tasks.find((t) => t.type === 'makeready' && t.obj === L.unit), close: a.events.find((e) => e.kind === 'lease_closed' && e.leaseId === L.id) };
}
const play = (sim, t) => { const st = sim.dispatch({ type: 'mg01Start', task: t.id }); assert.equal(st.ok, true, st.msg); return st.token; };
const finish = (sim, t) => { const token = play(sim, t); const r = sim.dispatch({ type: 'mg01Finish', token }); assert.equal(r.ok, true, r.msg); return r; };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' vs ' + b);
const reload = (sim) => new Sim(JSON.parse(JSON.stringify(sim.s)));
const money = (s) => JSON.stringify({ cash: s.cash, ledger: s.ledger, rng: s.rngS, finance: s.finance, leases: s.leases, tenants: s.tenants, t: s.t, speed: s.speed });

test('1 starting tenant: a lease that already existed at game start records its own start day at close and qualifies after a month', () => {
  for (const seed of [17, 23, 99]) {
    const sim = setup(seed), L0 = leased(sim)[0]; assert.ok(L0.start <= 1, 'a starting lease starts on or before day 1');
    const v = vacate(sim, null, 0); assert.equal(v.close.start, v.L.start, 'the close record holds the lease own start day');
    assert.ok(!v.a.events.some((e) => e.kind === 'lease_opened' && e.leaseId === v.L.id), 'no opening record exists for a starting tenant');
    const b = moveOutRewardBasis(sim, v.t); assert.equal(b.ok, true); assert.ok(b.months >= 1); assert.equal(moveOutVacated(sim, v.t, true).from, 'closeRecord');
    const before = sim.s.exp.cleanliness, m0 = money(sim.s), f = finish(sim, v.t);
    near(f.reward.applied, MG01_REWARD); assert.equal(f.reward.why, 'full'); near(sim.s.exp.cleanliness, before + MG01_REWARD); assert.equal(money(sim.s), m0, 'no cash, ledger or RNG change');
    assert.equal(sim.dispatch({ type: 'mg01Finish', token: 'x' }).ok, false);
  }
});
test('2 multiple-unit customer: each unit uses its own lease; a new 10-day lease for an old customer does not qualify', () => {
  const sim = setup(), ls = leased(sim), [A, B] = ls; sim.s.tenants[B.tenant].accountId = sim.s.tenants[A.tenant].accountId; // one customer, two units
  const acc = acct(sim, A); acc.since = sim.s.t - 800 * 1440; acc.leaseIds = [A.id, B.id];
  A.start = sim.day - 400; B.start = sim.day - 10; // an old lease and a new second lease
  for (let i = 0; i < 25; i++) customerHistory(acc, sim.day, 'request', 'filler'); // the lease_opened records, if any, are long gone
  const ta = vacate(sim, null, 0), tb = vacate(sim, null, 0); assert.equal(ta.a, tb.a);
  assert.ok(ta.L.id === A.id && tb.L.id === B.id);
  assert.equal(moveOutRewardBasis(sim, ta.t).ok, true, 'the 400-day lease qualifies'); assert.equal(moveOutRewardBasis(sim, tb.t).ok, false); assert.equal(moveOutRewardBasis(sim, tb.t).why, 'shortTenancy', 'the 10-day lease does not inherit the account age');
  const fb = finish(sim, tb.t); assert.equal(fb.reward.applied, 0); assert.match(fb.msg, /less than a month/); assert.equal(sim.s.exp.cleanliness, 0.85);
  near(finish(sim, ta.t).reward.applied, MG01_REWARD);
});
import { customerHistory } from '../../js/customeraccounts.js';
test('3 short tenancy: 29 days is withheld, 30 days qualifies; a lease that started today is withheld', () => {
  let sim = setup(), v = vacate(sim, (L) => { L.start = sim.day - 29; }); assert.equal(moveOutRewardBasis(sim, v.t).why, 'shortTenancy'); assert.equal(moveOutRewardBasis(sim, v.t).months, 0);
  assert.equal(finish(sim, v.t).reward.applied, 0); assert.equal(sim.s.mg01.rw, undefined);
  sim = setup(); v = vacate(sim, (L) => { L.start = sim.day - 30; }); assert.equal(moveOutRewardBasis(sim, v.t).ok, true); near(finish(sim, v.t).reward.applied, MG01_REWARD);
  sim = setup(); v = vacate(sim, (L) => { L.start = sim.day; }); assert.equal(moveOutRewardBasis(sim, v.t).why, 'shortTenancy');
});
test('4 unknown tenancy: no usable start (missing, non-integer, in the future, tampered) is withheld with the plain reason; account age never substitutes', () => {
  const bads = [undefined, 12.5, 'x', null];
  for (const bad of bads) {
    const sim = setup(); const v = vacate(sim, (L) => { L.start = bad; }); v.a.since = sim.s.t - 900 * 1440;
    assert.equal(v.close.start, undefined, 'nothing unusable is recorded'); const b = moveOutRewardBasis(sim, v.t); assert.equal(b.ok, false); assert.equal(b.why, 'tenancyUnknown');
    const f = finish(sim, v.t); assert.equal(f.reward.applied, 0); assert.match(f.msg, /No reputation bonus: the length of this tenancy is not on record\.$/); assert.equal(sim.s.exp.cleanliness, 0.85); assert.equal(sim.s.mg01.rw, undefined);
  }
  let sim = setup(), v = vacate(sim); v.close.start = sim.day + 5; assert.equal(moveOutRewardBasis(sim, v.t).why, 'tenancyUnknown', 'a start after the close day is not believed');
  v.close.start = '3'; assert.equal(moveOutRewardBasis(sim, v.t).why, 'tenancyUnknown'); v.close.start = 1.5; assert.equal(moveOutRewardBasis(sim, v.t).why, 'tenancyUnknown');
  // another lease's older opening record never helps this unit
  sim = setup(); v = vacate(sim, (L) => { L.start = undefined; }); const other = leased(sim)[0]; customerHistory(acct(sim, other), sim.day - 400, 'lease_opened', 'test', other.id); assert.equal(moveOutRewardBasis(sim, v.t).why, 'tenancyUnknown');
});
test('5 save/load: the recorded start survives a reload mid-job and after close; settlement is still exactly once', () => {
  let sim = setup(); const v = vacate(sim), start = v.L.start;
  let back = reload(sim); let c = Object.values(back.s.customerAccounts).flatMap((a) => a.events).find((e) => e.kind === 'lease_closed' && e.leaseId === v.L.id); assert.equal(c.start, start, 'the start is saved in the close record');
  const bt = back.s.tasks.find((x) => x.id === v.t.id); assert.equal(moveOutRewardBasis(back, bt).ok, true); assert.deepEqual(moveOutVacated(back, bt, true), moveOutVacated(sim, v.t, true));
  // mid-job: claim, reload (claim released), still eligible, finish once
  play(back, bt); back = reload(back); const mt = back.s.tasks.find((x) => x.id === v.t.id); assert.equal(moveOutRewardBasis(back, mt).ok, true);
  const f = finish(back, mt); near(f.reward.applied, MG01_REWARD); const done = reload(back); near(done.s.exp.cleanliness, 0.85 + MG01_REWARD); assert.deepEqual(done.s.mg01.rw, back.s.mg01.rw);
  assert.equal(done.s.tasks.some((x) => x.id === v.t.id), false, 'the job is finished and gone; nothing can pay again');
  assert.ok(Object.values(done.s.customerAccounts).flatMap((a) => a.events).some((e) => e.kind === 'lease_closed' && e.start === start));
});
test('6 preserved: cap and ceiling with starting tenants, renovation exclusion, scene plan unchanged, other history events unchanged', () => {
  let sim = setup(17, 0.7); const J = [0, 1, 2].map(() => vacate(sim)); const fs = J.map((j) => finish(sim, j.t));
  near(fs[0].reward.applied, 0.03); near(fs[1].reward.applied, 0.03); assert.equal(fs[2].reward.applied, 0); assert.equal(fs[2].reward.why, 'cap'); near(moveOutRewardRoom(sim).used, MG01_REWARD_CAP);
  sim = setup(17, 0.94); const f = finish(sim, vacate(sim).t); near(f.reward.applied, 0.01); near(sim.s.exp.cleanliness, 0.95); assert.equal(f.reward.why, 'ceilingPartial');
  sim = setup(); const v = vacate(sim, null, 0); const plan = JSON.stringify(moveOutPlan(sim, v.t)); delete v.close.start; assert.equal(JSON.stringify(moveOutPlan(sim, v.t)), plan, 'the leftovers and scuffs plan does not depend on the new field');
  sim = setup(); const w = vacate(sim); const ev = w.a.events.filter((e) => e.leaseId === w.L.id); for (const e of ev) assert.ok(e.kind === 'lease_closed' ? Object.keys(e).sort().join() === 'day,kind,leaseId,note,start' : !('start' in e));
  sim = setup(); { const sp = vacate(sim, null, 0); const x = leased(sim).find((L) => { const u = sim.s.objects[L.unit]; return u.access === 'drive' && u.size === '10x10'; }); assert.ok(x, 'a splittable unit');
    const sv = vacate(sim, null, leased(sim).filter((L) => !sim.s.tasks.some((t) => t.obj === L.unit)).indexOf(x)); assert.equal(moveOutRewardBasis(sim, sv.t).ok, true, 'a starting tenant qualifies before a same-day renovation');
    assert.equal(sim.act_renovate({ unit: sv.u.id, kind: 'split' }).ok, true); for (const j of sim.s.tasks.filter((q) => q.type === 'makeready' && q.obj !== sp.u.id)) { assert.equal(moveOutRewardBasis(sim, j).ok, false); assert.equal(moveOutRewardBasis(sim, j).why, 'renovation'); } }
  sim = setup(); const auc = leased(sim)[0]; sim.endLease(auc, 'auction'); const at = sim.s.tasks.find((x) => x.type === 'makeready' && x.obj === auc.unit); assert.equal(moveOutRewardBasis(sim, at).ok, false); assert.equal(moveOutPlan(sim, at).debris.length, 0); const ac = Object.values(sim.s.customerAccounts).flatMap((x) => x.events).find((e) => e.kind === 'lease_closed' && e.leaseId === auc.id); assert.ok(ac && !('start' in ac), 'an auction close records no start (it never has a move-out job or reward)');
});
if (failed) { console.log('FAILED: ' + failed + ' of ' + (passes + failed)); process.exit(1); }
console.log('ALL PASS: ' + passes + ' MG-HUB-2T lease-start groups');
