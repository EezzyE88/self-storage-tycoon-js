// MG-HUB-2S bounded eligibility review (native Sim). Targets four reviewed edges of the MG-HUB-2R reward:
// 1. a renovation (split or climate) the same day as a genuine move-out replaces the job; the new job is renovation-generated and earns nothing;
// 2. tenancy comes only from the unit's own lease_opened record; a customer-account 'since' time never establishes it (multi-unit customers);
// 3. the rolling-cap history survives load for every legitimate in-window entry (partial amounts, same-day entries, boundary days, many entries);
// 4. disposal authority (leftovers) is unchanged and still limited to genuine vacated units.
import assert from 'node:assert/strict';
import { makeMaple } from '../../js/maple.js';
import { Sim } from '../../js/sim.js';
import { customerHistory } from '../../js/customeraccounts.js';
import { moveOutRewardBasis, moveOutRewardRoom, moveOutPlan, MG01_REWARD, MG01_REWARD_CAP } from '../../js/moveout.js';
let passes = 0, failed = 0;
const test = (label, fn) => { try { fn(); passes++; console.log('PASS', label); } catch (e) { failed++; console.log('FAIL', label, '::', String(e && e.message).split('\n').slice(0, 3).join(' | ')); } };
function setup(seed = 17, clean = 0.85) {
  const sim = makeMaple(seed); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null; sim.s.speed = 0;
  sim.s.t = 40 * 1440 + 9 * 60; sim.s.tasks = []; sim.s.exp.cleanliness = clean; sim.s.cash = 50000;
  return sim;
}
const leased = (sim) => Object.values(sim.s.leases).filter((L) => sim.s.objects[L.unit]);
const mkEvent = (sim, L, daysAgo) => { const a = sim.s.customerAccounts[sim.s.tenants[L.tenant].accountId]; customerHistory(a, sim.day - daysAgo, 'lease_opened', 'test', L.id); return a; };
function vacate(sim, { opened = 45, pick = (L) => true } = {}) {
  const L = leased(sim).find((L) => !sim.s.tasks.some((t) => t.obj === L.unit) && pick(L, sim.s.objects[L.unit])); assert.ok(L, 'a leased unit to vacate');
  // MG-HUB-2T: a lease holds its own start day (as in play, equal to its lease_opened day); opened:false models a lease whose start cannot be established
  if (opened !== false) { mkEvent(sim, L, opened); L.start = sim.day - opened; } else L.start = undefined;
  sim.endLease(L, 'moveout'); return { L, u: sim.s.objects[L.unit], t: sim.s.tasks.find((t) => t.type === 'makeready' && t.obj === L.unit) };
}
const play = (sim, t) => { const st = sim.dispatch({ type: 'mg01Start', task: t.id }); assert.equal(st.ok, true, st.msg); return st.token; };
const finish = (sim, t) => { const token = play(sim, t); const r = sim.dispatch({ type: 'mg01Finish', token }); assert.equal(r.ok, true, r.msg); return r; };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' vs ' + b);
const reload = (sim) => new Sim(JSON.parse(JSON.stringify(sim.s)));
const split = (u) => u.access === 'drive' && u.size === '10x10';

test('1 renovation: a same-day split after a genuine move-out replaces the job; the renovation jobs earn nothing and say why', () => {
  const sim = setup(), { u, t } = vacate(sim, { pick: (L, u) => split(u) });
  assert.equal(moveOutRewardBasis(sim, t).ok, true, 'the genuine job qualifies before the renovation');
  const r0 = sim.act_renovate({ unit: u.id, kind: 'split' }); assert.equal(r0.ok, true, r0.msg);
  assert.equal(sim.s.tasks.includes(t), false, 'the genuine job was replaced');
  const jobs = sim.s.tasks.filter((x) => x.type === 'makeready'); assert.equal(jobs.length, 2);
  for (const j of jobs) {
    const b = moveOutRewardBasis(sim, j); assert.equal(b.ok, false); assert.equal(b.why, 'renovation');
    const f = finish(sim, j); assert.equal(f.reward.applied, 0); assert.equal(f.reward.why, 'renovation'); assert.match(f.msg, /No reputation bonus: .*renovat/);
  }
  assert.equal(sim.s.exp.cleanliness, 0.85); assert.equal(sim.s.mg01.rw, undefined);
});
test('1 renovation: a climate conversion the same day is excluded too; a plain move-out job carries no renovation mark', () => {
  const sim = setup(), { u, t } = vacate(sim); assert.equal(t.reno, undefined, 'a move-out job is not renovation-generated'); assert.equal(moveOutRewardBasis(sim, t).ok, true);
  // Maple has no HVAC-served interior unit, so the climate quote is supplied; act_renovate itself (job replacement, env change) runs for real.
  sim.renovateOptions = () => [{ kind: 'climate', label: 'Convert to climate', cost: 500, ok: true }];
  assert.equal(sim.act_renovate({ unit: u.id, kind: 'climate' }).ok, true); assert.equal(sim.s.objects[u.id].env, 'climate'); assert.equal(sim.s.tasks.includes(t), false);
  const j = sim.s.tasks.find((x) => x.type === 'makeready' && x.obj === u.id); assert.ok(j); assert.equal(j.reno, true); assert.equal(moveOutRewardBasis(sim, j).why, 'renovation');
  const f = finish(sim, j); assert.equal(f.reward.applied, 0); assert.equal(f.reward.why, 'renovation'); assert.equal(sim.s.exp.cleanliness, 0.85); assert.equal(sim.s.mg01.rw, undefined);
});
test('1 renovation: a genuine move-out job with no renovation still earns the full reward; a later-day renovation never qualified', () => {
  let sim = setup(); const f = finish(sim, vacate(sim).t); near(f.reward.applied, MG01_REWARD); assert.equal(f.reward.why, 'full');
  sim = setup(); const { u, t } = vacate(sim, { pick: (L, u) => split(u) }); sim.s.t += 1440; sim.act_renovate({ unit: u.id, kind: 'split' });
  assert.equal(sim.s.tasks.includes(t), false); for (const j of sim.s.tasks.filter((x) => x.type === 'makeready')) assert.equal(moveOutRewardBasis(sim, j).ok, false);
});
test('2 tenancy: only the unit\'s own lease record counts; account "customer since" never does (aged-out record, multi-unit customer)', () => {
  let sim = setup(); const { L, t } = vacate(sim, { opened: false }); const a = sim.s.customerAccounts[sim.s.tenants?.[L.tenant]?.accountId] || Object.values(sim.s.customerAccounts).find((x) => x.events.some((e) => e.leaseId === L.id));
  assert.ok(a && Number.isFinite(a.since) && a.since < sim.s.t - 100 * 1440, 'the customer account is old');
  let b = moveOutRewardBasis(sim, t); assert.equal(b.ok, false); assert.equal(b.why, 'tenancyUnknown');
  let f = finish(sim, t); assert.equal(f.reward.applied, 0); assert.equal(f.reward.why, 'tenancyUnknown'); assert.match(f.msg, /No reputation bonus: the length of this tenancy is not on record\.$/);
  // multi-unit customer: an old account, a second lease opened 10 days ago whose opening record aged out of the 24-event history
  sim = setup(); const pick = vacate(sim, { opened: 10 }); // opening record for this lease exists...
  const acc = Object.values(sim.s.customerAccounts).find((x) => x.events.some((e) => e.kind === 'lease_closed' && e.leaseId === pick.L.id));
  acc.since = sim.s.t - 400 * 1440; assert.equal(moveOutRewardBasis(sim, pick.t).why, 'shortTenancy', 'the unit\'s own record wins over an old account');
  sim = setup(); const p2 = (() => { const L = leased(sim)[0]; const a2 = mkEvent(sim, L, 10); L.start = sim.day - 10; a2.since = sim.s.t - 400 * 1440; for (let i = 0; i < 25; i++) customerHistory(a2, sim.day, 'request', 'Asked about an additional 10x10 standard unit'); sim.endLease(L, 'moveout'); return sim.s.tasks.find((x) => x.type === 'makeready' && x.obj === L.unit); })();
  assert.equal(moveOutRewardBasis(sim, p2).ok, false, 'a 10-day-old second lease must not inherit the account age'); assert.equal(moveOutRewardBasis(sim, p2).why, 'shortTenancy', 'the close record keeps the lease own start even when its opening record aged out');
  assert.equal(finish(sim, p2).reward.applied, 0); assert.equal(sim.s.exp.cleanliness, 0.85);
  // another lease's record of an older date does not count for this unit
  sim = setup(); const q = vacate(sim, { opened: false }), other = leased(sim)[0]; mkEvent(sim, other, 400);
  assert.equal(moveOutRewardBasis(sim, q.t).why, 'tenancyUnknown');
});
test('2 tenancy: a recorded tenancy still works at the boundary (29 days none, 30 days full) and does not change the leftovers plan', () => {
  let sim = setup(), v = vacate(sim, { opened: 29 }); assert.equal(moveOutRewardBasis(sim, v.t).why, 'shortTenancy');
  sim = setup(); v = vacate(sim, { opened: 30 }); assert.equal(moveOutRewardBasis(sim, v.t).ok, true); near(finish(sim, v.t).reward.applied, MG01_REWARD);
  sim = setup(); v = vacate(sim, { opened: false }); const plan = moveOutPlan(sim, v.t); assert.equal(plan.authorized, true); assert.match(plan.basis, /Lease closed at move-out on Day \d+\. Anything left behind is abandoned under the closed lease/);
  assert.equal(plan.months, 0, 'unknown tenancy is not guessed for the scene either');
});
test('3 cap history: no legitimate in-window entry is lost on load (partial amounts, same-day entries, boundary days, many small entries)', () => {
  const base = setup(17, 0.7), day = base.day, load = (rw) => { const raw = JSON.parse(JSON.stringify(base.s)); raw.mg01 = { v: 1, eligible: 0, featuredAt: null, sessions: 0, done: 0, rw }; return new Sim(raw); };
  const used = (sim) => moveOutRewardRoom(sim).used;
  let s = load([{ d: day - 29, a: 0.0123456 }, { d: day, a: 0.0176544 }]); near(used(s), 0.03); near(moveOutRewardRoom(s).room, 0.03); // partials kept; day-29 still counts
  s = load([{ d: day - 30, a: 0.03 }, { d: day - 29, a: 0.03 }]); near(used(s), 0.03); // day-30 is outside the window, day-29 inside
  s = load([{ d: day, a: 0.03 }, { d: day, a: 0.03 }]); near(used(s), MG01_REWARD_CAP); assert.equal(moveOutRewardRoom(s).room, 0); // two on one day both count
  const many = Array.from({ length: 24 }, (_, i) => ({ d: day - (i % 12), a: 0.0001 + i * 1e-6 })).sort((x, y) => x.d - y.d); // 24 small in-window entries
  const want = many.reduce((q, e) => q + e.a, 0); s = load(many); near(used(s), want); // all of them count after load
  const wide = Array.from({ length: 30 }, (_, i) => ({ d: day - 29 + i, a: 0.001 })); s = load(wide); near(used(s), 0.03); // one per day over the whole window
  s = load([{ d: day + 400, a: 0.03 }, ...wide]); near(used(s), 0.03); // a future-dated entry never displaces real history
  const live = setup(17, 0.7); finish(live, vacate(live).t); finish(live, vacate(live).t); near(used(reload(live)), MG01_REWARD_CAP); assert.equal(moveOutRewardRoom(reload(live)).room, 0);
  const r = JSON.parse(JSON.stringify(base.s)); r.mg01 = { v: 1, eligible: 0, featuredAt: null, sessions: 0, done: 0, rw: [{ d: day, a: 0.03, junk: 1 }, { d: -1, a: 0.03 }, { d: day, a: 9 }, null, 'x', { d: 1.5, a: 0.03 }, { d: day, a: NaN }] };
  s = new Sim(r); near(used(s), 0.03); assert.deepEqual(s.s.mg01.rw, [{ d: day, a: 0.03 }]); // malformed entries still dropped, well-formed ones kept
});
test('4 disposal authority: leftovers only on genuine vacated units; wording matches; not on seeded, auction or occupied-unit jobs', () => {
  let sim = setup(); const v = vacate(sim); let p = moveOutPlan(sim, v.t); assert.equal(p.authorized, true); assert.match(p.basis, /^Lease closed at move-out on Day \d+\. Anything left behind is abandoned under the closed lease and may be thrown out\.$/);
  sim = setup(); p = moveOutPlan(sim, vacate(sim, {}).t); const au = setup(); const a = vacate(au); // auction path: a separate job type size
  const L = leased(au)[0]; au.endLease(L, 'auction'); const at = au.s.tasks.find((x) => x.type === 'makeready' && x.obj === L.unit);
  p = moveOutPlan(au, at); assert.equal(p.authorized, false); assert.equal(p.debris.length, 0); assert.match(p.basis, /^Not a tenant move-out: there are no belongings to remove, only cleaning\.$/);
  sim = setup(); const w = vacate(sim); w.t.created -= 900; p = moveOutPlan(sim, w.t); assert.equal(p.authorized, false); assert.equal(p.debris.length, 0);
  sim = setup(); const x = vacate(sim); const lease = leased(sim).find((l) => l.unit !== x.u.id); const occ = sim.s.objects[lease.unit]; assert.ok(occ.lease);
  const fake = { ...x.t, obj: occ.id }; p = moveOutPlan(sim, fake); assert.equal(p.authorized, false); assert.equal(p.debris.length, 0, 'a current tenant\'s unit never shows leftovers');
});
if (failed) { console.log('FAILED: ' + failed + ' of ' + (passes + failed)); process.exit(1); }
console.log('ALL PASS: ' + passes + ' MG-HUB-2S eligibility groups');
