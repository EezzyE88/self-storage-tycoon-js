// MG-HUB-2R capped reputation reward (native Sim). Owner-approved values: +0.03 cleanliness experience per genuine
// move-out turnaround the Owner personally completes (mg01Finish after the final inspection), at most +0.06 in any
// rolling 30 game days, never above 0.95, tenancy of at least one month, exactly once, no cash. Nothing for Leave,
// reload, repeat Finish, hand-off, staff/vendor completion, auction clean-outs or seeded jobs. The only save addition
// is state.mg01.rw (rolling-cap history), sanitized on load; a save without it loads with an empty history.
import assert from 'node:assert/strict';
import { makeMaple } from '../../js/maple.js';
import { Sim } from '../../js/sim.js';
import { moveOutRewardBasis, moveOutRewardRoom, MG01_REWARD, MG01_REWARD_CAP, MG01_REWARD_CEILING, MG01_REWARD_WINDOW } from '../../js/moveout.js';
let passes = 0;
const test = (label, fn) => { fn(); passes++; console.log('PASS', label); };
function setup(seed = 17, clean = 0.85) {
  const sim = makeMaple(seed); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null; sim.s.speed = 0;
  sim.s.t = 40 * 1440 + 9 * 60; sim.s.tasks = []; sim.s.exp.cleanliness = clean;
  return sim;
}
const leased = (sim) => Object.values(sim.s.leases).filter((L) => sim.s.objects[L.unit]);
// MG-HUB-2S: tenancy comes only from the unit's own lease_opened record, so every move-out here records one (45 days by default; false = none on record)
function moveOut(sim, why = 'moveout', openedDaysAgo = 45) {
  const L = leased(sim).find((L) => !sim.s.tasks.some((t) => t.obj === L.unit)); assert.ok(L, 'a leased unit to vacate');
  if (openedDaysAgo !== false) { const a = sim.s.customerAccounts[sim.s.tenants[L.tenant].accountId]; a.events.push({ day: sim.day - openedDaysAgo, kind: 'lease_opened', note: 'test', leaseId: L.id }); L.start = sim.day - openedDaysAgo; } else L.start = undefined; // MG-HUB-2T: the lease holds its own start day, as in play
  sim.endLease(L, why); return sim.s.tasks.find((t) => t.type === 'makeready' && t.obj === L.unit);
}
const play = (sim, t) => { const st = sim.dispatch({ type: 'mg01Start', task: t.id }); assert.equal(st.ok, true, st.msg); return st.token; };
const finish = (sim, t) => { const token = play(sim, t); const r = sim.dispatch({ type: 'mg01Finish', token }); assert.equal(r.ok, true, r.msg); return r; };
const money = (s) => JSON.stringify({ cash: s.cash, ledger: s.ledger, rng: s.rngS, finance: s.finance, leases: s.leases, tenants: s.tenants, t: s.t, speed: s.speed });
const otherExp = (s) => JSON.stringify({ ...s.exp, cleanliness: 0 });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' vs ' + b);
const nextDay = (sim, n = 1) => { sim.s.t += 1440 * n; };

test('full reward: exactly +0.03 cleanliness, reputation +0.4, no cash/ledger/RNG/rent change, other dimensions untouched', () => {
  const sim = setup(), t = moveOut(sim), m0 = money(sim.s), rng0 = sim.s.rngS, o0 = otherExp(sim.s), rep0 = sim.reputation();
  assert.equal(moveOutRewardBasis(sim, t).ok, true);
  const token = play(sim, t), m1 = money(sim.s); const r = sim.dispatch({ type: 'mg01Finish', token });
  assert.equal(r.ok, true); near(sim.s.exp.cleanliness, 0.88); near(r.reward.applied, 0.03); assert.equal(r.reward.why, 'full');
  near(sim.reputation() - rep0, 0.03 * 0.9 / 6.8); assert.match(r.msg, /Reputation \+0\.4 \(cleanliness \+3 points\)\.$/);
  assert.equal(sim.s.cash, JSON.parse(m1).cash, 'no cash reward'); assert.equal(sim.s.rngS, rng0, 'RNG untouched');
  assert.deepEqual(sim.s.leases, JSON.parse(m0).leases); assert.equal(otherExp(sim.s), o0);
  assert.deepEqual(sim.s.mg01.rw, [{ d: sim.day, a: 0.03 }]);
});
test('ceiling: 0.94 gets the partial +0.01 to exactly 0.95; 0.95 and above get nothing (no history written)', () => {
  let sim = setup(17, 0.94), r = finish(sim, moveOut(sim));
  near(sim.s.exp.cleanliness, MG01_REWARD_CEILING); near(r.reward.applied, 0.01); assert.equal(r.reward.why, 'ceilingPartial'); assert.match(r.msg, /Reputation \+0\.1 \(cleanliness \+1 point, held at the 95% limit\)\.$/);
  for (const c of [0.95, 0.97, 1]) {
    sim = setup(17, c); r = finish(sim, moveOut(sim));
    assert.equal(sim.s.exp.cleanliness, c); assert.equal(r.reward.applied, 0); assert.equal(r.reward.why, 'ceiling'); assert.match(r.msg, /No reputation bonus: cleanliness is already at the 95% limit/);
    assert.equal(sim.s.mg01.rw, undefined);
  }
});
test('rolling cap: +0.06 in 30 days; third is blocked with the reopening day; partial when 0.01 remains; reopens on day 31', () => {
  const sim = setup(17, 0.7), d0 = sim.day;
  near(finish(sim, moveOut(sim)).reward.applied, 0.03); nextDay(sim, 3); near(finish(sim, moveOut(sim)).reward.applied, 0.03);
  nextDay(sim, 5); let r = finish(sim, moveOut(sim)); assert.equal(r.reward.applied, 0); assert.equal(r.reward.why, 'cap');
  assert.match(r.msg, new RegExp('30-day bonus limit is reached \\(opens again on Day ' + (d0 + MG01_REWARD_WINDOW) + '\\)')); near(sim.s.exp.cleanliness, 0.76);
  sim.s.t = (d0 - 1 + MG01_REWARD_WINDOW - 1) * 1440 + 600; assert.equal(sim.day, d0 + 29); assert.equal(moveOutRewardRoom(sim).room, 0);
  sim.s.t += 1440; assert.equal(sim.day, d0 + 30); near(moveOutRewardRoom(sim).room, 0.03); // the first reward left the window
  r = finish(sim, moveOut(sim)); near(r.reward.applied, 0.03); assert.equal(sim.s.mg01.rw.length, 2, 'pruned to the window');
  const s2 = setup(17, 0.7); s2.s.mg01 = { v: 1, eligible: 0, featuredAt: null, sessions: 0, done: 0, rw: [{ d: s2.day, a: 0.05 }] };
  r = finish(s2, moveOut(s2)); near(r.reward.applied, 0.01); assert.equal(r.reward.why, 'capPartial'); assert.match(r.msg, /\(cleanliness \+1 point, the most allowed in 30 days\)\.$/);
  near(moveOutRewardRoom(s2).used, MG01_REWARD_CAP);
});
test('tenancy: under one month gives nothing; exactly one month (30 days) qualifies; unknown tenancy gives nothing', () => {
  let sim = setup(), r = finish(sim, moveOut(sim, 'moveout', 29));
  assert.equal(r.reward.applied, 0); assert.equal(r.reward.why, 'shortTenancy'); assert.match(r.msg, /less than a month/); assert.equal(sim.s.exp.cleanliness, 0.85);
  sim = setup(); r = finish(sim, moveOut(sim, 'moveout', 30)); near(r.reward.applied, MG01_REWARD);
  sim = setup(); const t = moveOut(sim, 'moveout', false), a = Object.values(sim.s.customerAccounts).find((x) => x.events.some((e) => e.kind === 'lease_closed')); assert.ok(a.since < sim.s.t - 100 * 1440, 'an old customer account does not establish tenancy');
  r = finish(sim, t); assert.equal(r.reward.why, 'tenancyUnknown'); assert.equal(r.reward.applied, 0);
});
test('exactly once: repeat Finish, Leave and hand-off after settlement are refused and add nothing', () => {
  const sim = setup(), t = moveOut(sim), token = play(sim, t);
  assert.equal(sim.dispatch({ type: 'mg01Finish', token }).ok, true); const c = sim.s.exp.cleanliness, rw = JSON.stringify(sim.s.mg01.rw);
  for (const type of ['mg01Finish', 'mg01Finish', 'mg01Leave', 'mg01Handoff']) assert.equal(sim.dispatch({ type, token }).ok, false);
  assert.equal(sim.s.exp.cleanliness, c); assert.equal(JSON.stringify(sim.s.mg01.rw), rw); assert.equal(sim.s.mg01.done, 1);
  assert.equal(sim.dispatch({ type: 'mg01Start', task: t.id }).ok, false, 'a finished job cannot be re-claimed');
});
test('excluded paths add nothing: Leave, reload mid-job, hand-off, staff/vendor completion, auction clean-out, seeded job', () => {
  let sim = setup(), t = moveOut(sim), token = play(sim, t);
  assert.equal(sim.dispatch({ type: 'mg01Leave', token }).ok, true); assert.equal(sim.s.exp.cleanliness, 0.85); assert.equal(sim.s.mg01.rw, undefined);
  token = play(sim, t); const back = new Sim(JSON.parse(JSON.stringify(sim.s))), bt = back.s.tasks.find((x) => x.id === t.id);
  assert.equal(bt.mg01Claim, undefined, 'reload releases the claim'); assert.equal(back.dispatch({ type: 'mg01Finish', token }).ok, false); assert.equal(back.s.exp.cleanliness, 0.85); assert.equal(back.s.mg01.rw, undefined);
  sim = setup(); t = moveOut(sim); token = play(sim, t); sim.dispatch({ type: 'mg01Handoff', token });
  assert.equal(sim.s.exp.cleanliness, 0.85); assert.equal(sim.dispatch({ type: 'mg01Finish', token }).ok, false);
  sim.finishTask(t, null); assert.equal(sim.s.objects[t.obj].commercial, 'ready'); assert.equal(sim.s.exp.cleanliness, 0.85); assert.equal(sim.s.mg01.rw, undefined);
  sim = setup(); t = moveOut(sim, 'auction'); assert.equal(moveOutRewardBasis(sim, t).ok, false); assert.equal(sim.dispatch({ type: 'mg01Start', task: t.id }).ok, false, 'auction clean-outs are not MG-01 jobs');
  sim = setup(); t = moveOut(sim); t.created -= 900; assert.equal(moveOutRewardBasis(sim, t).why, 'notMoveOut');
  const r = finish(sim, t); assert.equal(r.reward.applied, 0); assert.match(r.msg, /not a tenant move-out/); assert.equal(sim.s.exp.cleanliness, 0.85);
});
test('save/load: cap history persists; a save without it loads empty; malformed history is sanitized', () => {
  const sim = setup(17, 0.7); finish(sim, moveOut(sim)); finish(sim, moveOut(sim));
  const back = new Sim(JSON.parse(JSON.stringify(sim.s))); assert.deepEqual(back.s.mg01.rw, sim.s.mg01.rw); assert.equal(moveOutRewardRoom(back).room, 0);
  const r = finish(back, moveOut(back)); assert.equal(r.reward.why, 'cap'); near(back.s.exp.cleanliness, 0.76);
  const raw = JSON.parse(JSON.stringify(sim.s)); delete raw.mg01.rw; const b2 = new Sim(raw); assert.equal(b2.s.mg01.rw, undefined); near(moveOutRewardRoom(b2).room, 0.06);
  for (const bad of ['x', null, [{ d: -1, a: 0.03 }, { d: 3, a: 9 }, null], {}]) { const rr = JSON.parse(JSON.stringify(sim.s)); rr.mg01.rw = bad; const b3 = new Sim(rr); assert.equal(b3.s.mg01.rw, undefined); assert.equal(b3.s.mg01.v, 1); }
  const rr = JSON.parse(JSON.stringify(sim.s)); rr.mg01.rw = [{ d: 5, a: 0.03, junk: 1 }, 'bad']; assert.deepEqual(new Sim(rr).s.mg01.rw, [{ d: 5, a: 0.03 }]);
});
console.log('ALL PASS: ' + passes + ' MG-HUB-2R reward groups');
