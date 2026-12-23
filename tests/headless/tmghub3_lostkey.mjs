// MG-HUB-3 Lost-Key Service (MG-02), native Sim, UNSHIMMED (lost-key generation on): requests arise only from a genuine routine
// access visit of the unit's own tenant; booking makes one real 'lockout' job (0.5h, Owner or Tech; no vendor, no fee); the hands-on
// version claims it exclusively under the MG-10 claim contract and settles through finishTask exactly like Send Owner or a Tech;
// Leave, reload and stale requests release the claim with hours refunded; no cash, reputation, rent, RNG or clock change on settlement.
// No rendered claim here (see the MG-HUB-3 rendered evidence).
import assert from 'node:assert/strict';
import { makeMaple } from '../../js/maple.js';
import { Sim } from '../../js/sim.js';
import { toMin } from '../../js/worktime.js';
import { catalogueStarter } from '../../js/fo1catalogue.js';
import { sbDefaults } from '../../js/scenarios.js';
import { HUB_CATALOGUE, HUB_ACTIVITIES, lockJobCheck, lockJobs } from '../../js/hub.js';
import { LOSTKEY, LOSTKEY_WORK, lostKeyAt, reportLostKey, lostKeyFor, lockedOut, lostKeyTick, lostKeyDay, lostKeyPlan } from '../../js/lostkey.js';
assert.equal(LOSTKEY.on, true, 'this test runs with lost-key generation on (no shim)');
let passes = 0;
const test = (label, fn) => { fn(); passes++; console.log('PASS', label); };
function setup(seed = 17) {
  const sim = makeMaple(seed); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null; sim.s.speed = 0;
  sim.s.t = 40 * 1440 + 9 * 60; sim.s.tasks = []; sim.s.convos = [];
  return sim;
}
const owner = (sim) => sim.s.staff.find((x) => x.role === 'owner');
const eligible = (sim) => Object.values(sim.s.leases).filter((L) => { const u = sim.s.objects[L.unit]; return u && u.lease === L.id && !u.overlock && ['current', 'plan'].includes(L.status) && !sim.s.tenants[L.tenant].leaving && u.commercial === 'occupied'; });
function lockout(sim, k = 0) { const L = eligible(sim)[k], u = sim.s.objects[L.unit]; assert.ok(reportLostKey(sim, u, L), 'fixture: real report path'); return { L, u }; }
const convo = (sim, u) => sim.s.convos.find((c) => c.key === 'lk' + u.id);
function booked(sim, k = 0) { const x = lockout(sim, k), c = convo(sim, x.u); const res = sim.dispatch({ type: 'convo', id: c.id, i: 0 }); assert.ok(res.ok !== false, 'booking answered');
  const t = sim.s.tasks.find((t) => t.type === 'lockout' && t.obj === x.u.id); assert.ok(t, 'job booked'); return { ...x, t }; }
const econ = (s) => JSON.stringify({ cash: s.cash, ledger: s.ledger.length, rng: s.rngS, rep: s.rep, reputation: s.reputation, exp: s.exp, speed: s.speed, t: s.t, leases: Object.keys(s.leases).length, finance: s.finance, vendors: (s.vendors || []).length });
const hours = (sim) => toMin(sim.workRemaining(owner(sim)));
const sat = (sim, L) => sim.s.tenants[L.tenant].sat;

test('registry: 25 catalogue IDs unchanged and in order; MG-01, MG-02 and MG-10 live; MG-02 registered on the lockout job', () => {
  assert.equal(HUB_CATALOGUE.length, 25);
  assert.deepEqual(HUB_CATALOGUE.map((x) => x.id), Array.from({ length: 25 }, (_, i) => 'MG-' + String(i + 1).padStart(2, '0')));
  assert.deepEqual(HUB_CATALOGUE.filter((x) => x.status === 'live').map((x) => x.id), ['MG-01', 'MG-02', 'MG-03', 'MG-04', 'MG-06', 'MG-07', 'MG-08', 'MG-09', 'MG-10', 'MG-11', 'MG-12', 'MG-13', 'MG-14', 'MG-15', 'MG-16', 'MG-17', 'MG-18', 'MG-19', 'MG-20', 'MG-21', 'MG-22', 'MG-25']); // MG-HUB-5R3: MG-03/MG-04 live as the leasing consultation and tour; // MG-HUB-4 made MG-07/08/09 live
  assert.equal(HUB_CATALOGUE[1].title, 'Lost key service and lock drilling');
  assert.equal(HUB_ACTIVITIES['MG-02'].task, 'lockout'); assert.equal(LOSTKEY_WORK, 30);
});
test('natural route: a fresh Sandbox / Business / Starter game reports a genuine lockout on a routine access visit (Day 5, Unit 1016) and the Owner settles it after booking', () => {
  const run = () => { const sim = catalogueStarter({ ...sbDefaults('business'), start: 'starter' }), ev = [];
    const on = sim.emit.bind(sim); sim.emit = (k, d) => { if (k === 'lostkey' || k === 'lock_service') ev.push([k, sim.day, sim.s.t % 1440, sim.s.objects[d.unit].name, d.by || '']); return on(k, d); };
    const end = sim.s.t + 8 * 1440;
    while (sim.s.t < end) { sim.step(); for (const c of [...sim.s.convos]) if (!c.staffHandling) sim.dispatch({ type: 'convo', id: c.id, i: String(c.key).startsWith('lk') ? 0 : (c.def ?? c.auto ?? 0) }); }
    return { ev, sim }; };
  const a = run(), b = run();
  assert.deepEqual(a.ev, b.ev, 'deterministic');
  assert.equal(a.ev[0][0], 'lostkey'); assert.equal(a.ev[0][1], 5); assert.equal(a.ev[0][3], 'Unit 1016');
  assert.equal(a.ev[1][0], 'lock_service'); assert.equal(a.ev[1][4], 'owner', 'Owner auto-chores settle it when nobody plays it');
  assert.equal(a.sim.s.lk.done, 1); assert.equal(a.sim.s.lk.req.length, 0);
  console.log('  natural', JSON.stringify(a.ev));
});
test('generation guards: only the unit\'s own tenant on a routine access visit, not in guided play, one at a time, at most one new lockout per 5 days, not the same lease twice in 90 days, and no RNG draw', () => {
  const sim = setup(), L = eligible(sim)[0], u = sim.s.objects[L.unit];
  const ag = { vt: 'access', tenant: L.tenant }; let fired = 0, d0 = sim.s.t;
  for (let i = 0; i < 400 && !fired; i++) { sim.s.t = d0 + i * 7; const r0 = sim.s.rngS; const hit = lostKeyAt(sim, { ...ag, vt: 'movein' }, u); assert.equal(hit, false); assert.equal(sim.s.rngS, r0); if (sim.s.lk) assert.fail('no state from a non-access visit'); }
  const other = eligible(sim)[1]; assert.equal(lostKeyAt(sim, { vt: 'access', tenant: other.tenant }, u), false, 'another tenant cannot report this unit');
  sim.s.lesson = { id: 'x' }; for (let i = 0; i < 400; i++) { sim.s.t = d0 + i * 7; assert.equal(lostKeyAt(sim, { ...ag }, u), false); } sim.s.lesson = null;
  LOSTKEY.on = false; for (let i = 0; i < 400; i++) { sim.s.t = d0 + i * 7; assert.equal(lostKeyAt(sim, { ...ag }, u), false); } LOSTKEY.on = true;
  let hitAt = null; for (let i = 0; i < 2000 && hitAt == null; i++) { sim.s.t = d0 + i * 7; const r0 = sim.s.rngS; if (lostKeyAt(sim, { ...ag, x: u.x, y: u.y }, u)) hitAt = i; else assert.equal(sim.s.rngS, r0, 'the chance is a hash, not a draw'); }
  assert.ok(hitAt != null, 'about 3% of eligible visits'); assert.ok(lockedOut(sim.s, u.id));
  const L2 = eligible(sim)[1], u2 = sim.s.objects[L2.unit];
  for (let i = 0; i < 400; i++) { sim.s.t = d0 + i * 7; assert.equal(lostKeyAt(sim, { vt: 'access', tenant: L2.tenant }, u2), false, 'one open lockout per property'); }
  sim.dispatch({ type: 'convo', id: convo(sim, u).id, i: 2 });
  for (let i = 0; i < 2000; i++) { sim.s.t = d0 + i * 7; assert.equal(lostKeyAt(sim, { ...ag }, u), false, 'same lease within 90 days'); }
  const d1 = sim.s.t - (sim.s.t % 1440) - (sim.day - sim.s.lk.hist.at(-1)[1]) * 1440; // start of the report day for (let i = 0; i < 1000; i++) { sim.s.t = d1 + (i * 7) % (5 * 1440 - 1); assert.equal(lostKeyAt(sim, { vt: 'access', tenant: L2.tenant }, u2), false, 'no other lockout on the property within 5 days'); }
  let later = false; for (let i = 0; i < 3000 && !later; i++) { sim.s.t = d1 + 5 * 1440 + i * 7; later = lostKeyAt(sim, { vt: 'access', tenant: L2.tenant }, u2); }
  assert.ok(later, 'another tenant can lose a key after 5 days');
});
test('eligibility: overlocked, past-due, ended, moving-out, vacant and mismatched targets never get a request, job or hands-on start', () => {
  const sim = setup(), Ls = eligible(sim);
  const cases = [['overlock', (L, u) => { u.overlock = true; }], ['late', (L) => { L.status = 'late'; }], ['leaving', (L) => { sim.s.tenants[L.tenant].leaving = true; }], ['vacant', (L, u) => { u.commercial = 'vacant'; }], ['mismatch', (L, u) => { u.lease = 'nope'; }]];
  cases.forEach(([why, f], i) => { const L = Ls[i], u = sim.s.objects[L.unit]; f(L, u); assert.equal(reportLostKey(sim, u, L), false, why); assert.equal(lostKeyFor(sim.s, u.id), null, why); });
  const { L, u, t } = booked(setup(), 6);
  const s2 = setup(); const b = booked(s2, 0);
  assert.deepEqual(Object.keys(b.t).filter((k) => /claim/i.test(k)), [], 'no claim at booking');
  const res = s2.dispatch({ type: 'convo', id: (convo(s2, b.u) || { id: -1 }).id, i: 0 }); assert.equal(s2.s.tasks.filter((t) => t.type === 'lockout').length, 1, 'one job per request');
  assert.equal(s2.dispatch({ type: 'callVendor', task: b.t.id }).ok, false, 'no vendor or fee for a lock service');
  s2.s.objects[b.t.obj].overlock = true; assert.equal(lockJobCheck(s2, b.t).why, 'request'); assert.equal(s2.dispatch({ type: 'hubLockStart', task: b.t.id }).ok, false);
  assert.ok(t && L && u);
});
test('book and decline: booking (either option) is one 0.5h Owner/Tech job with no money; declining costs a little tenant patience and closes the request', () => {
  const sim = setup(), cash = sim.s.cash, { L, u, t } = booked(sim);
  assert.equal(t.need, 'lockout'); assert.equal(sim.taskHours(t), 0.5); assert.equal(sim.s.cash, cash); assert.equal(convo(sim, u), undefined, 'answered');
  assert.equal(sim.roleCan('owner', t), true); assert.equal(sim.roleCan('tech', t), true); assert.equal(sim.roleCan('porter', t), false); assert.equal(sim.roleCan('clerk', t), false);
  assert.equal(sim.taskDelegation(t).role, 'tech');
  const s2 = setup(), x = lockout(s2), before = sat(s2, x.L); s2.dispatch({ type: 'convo', id: convo(s2, x.u).id, i: 2 });
  assert.equal(Math.round((before - sat(s2, x.L)) * 1000), 50); assert.equal(lostKeyFor(s2.s, x.u.id), null); assert.equal(s2.s.tasks.length, 0); assert.equal(s2.s.cash, cash);
  assert.equal(lockedOut(sim.s, u.id), true, 'still locked out until served'); assert.ok(L);
  const s3 = setup(), y = lockout(s3), c3 = convo(s3, y.u); assert.deepEqual(c3.actions.map((a) => a.action.type), ['lostKeyBook', 'lostKeyBook', 'lostKeyDecline']); assert.equal(c3.def, 0);
  s3.dispatch({ type: 'convo', id: c3.id, i: 1 }); const t3 = s3.s.tasks.find((t) => t.type === 'lockout');
  const strip = (t) => JSON.stringify({ ...t, id: 0 }); assert.equal(strip(t3), strip({ ...t, obj: t3.obj, lease: t3.lease, label: t3.label }), '"Help them in myself now" books the same job (the UI then opens the scene)');
});
test('hands-on: exclusive claim, 0.5 Owner hours once, other routes refused while claimed; settles exactly once with no cash, reputation, RNG or clock change', () => {
  const sim = setup(), { L, u, t } = booked(sim), h0 = hours(sim), s0 = sat(sim, L);
  assert.deepEqual(lockJobs(sim).map((x) => x.id), [t.id]);
  const plan = lostKeyPlan(sim, t); assert.ok(Object.isFrozen(plan)); assert.equal(plan.unit, u.id); assert.equal(plan.lease, L.id); assert.equal(plan.tenant, sim.s.tenants[L.tenant].name);
  const st = sim.dispatch({ type: 'hubLockStart', task: t.id }); assert.ok(st.ok, st.msg);
  assert.equal(hours(sim), h0 - 30); assert.equal(t.hubClaim.id, 'MG-02'); assert.equal(t.assigned, owner(sim).id);
  assert.equal(sim.dispatch({ type: 'hubLockStart', task: t.id }).ok, false, 'one claim');
  for (const a of [{ type: 'ownerTask', task: t.id }, { type: 'delegateTask', task: t.id }, { type: 'callVendor', task: t.id }]) { const r = sim.dispatch(a); assert.equal(r.ok, false); }
  assert.equal(sim.dispatch({ type: 'hubCartLeave', token: st.token }).ok, false, 'MG-10 cannot release an MG-02 claim');
  assert.equal(sim.dispatch({ type: 'hubCartFinish', token: st.token }).ok, false, 'MG-10 cannot finish an MG-02 claim');
  assert.equal(sim.dispatch({ type: 'hubLockFinish', token: st.token + 99 }).ok, false, 'stale token');
  const e0 = econ(sim.s); let svc = 0; const on = sim.emit.bind(sim); sim.emit = (k, d) => { if (k === 'lock_service') svc++; return on(k, d); };
  const f = sim.dispatch({ type: 'hubLockFinish', token: st.token }); assert.ok(f.ok, f.msg); assert.match(f.msg, /is back into .+ with a new lock\./);
  assert.equal(econ(sim.s), e0, 'no money, reputation, RNG or clock change');
  assert.equal(sat(sim, L), s0, 'no satisfaction bonus'); assert.equal(sim.s.lk.done, 1); assert.equal(sim.s.hub.done, 1); assert.equal(lostKeyFor(sim.s, u.id), null);
  assert.equal(sim.s.tasks.includes(t), false); assert.equal(svc, 1); assert.equal(hours(sim), h0 - 30, 'hours used once');
  assert.equal(sim.dispatch({ type: 'hubLockFinish', token: st.token }).ok, false, 'exactly once'); assert.equal(sim.s.lk.done, 1);
});
test('settlement equivalence: hands-on, Send Owner and a Tech leave identical lockout state (request closed, job gone, no bonus, no money)', () => {
  const proj = (sim, L, u) => JSON.stringify({ req: sim.s.lk.req, done: sim.s.lk.done, n: sim.s.lk.n, hist: sim.s.lk.hist, jobs: sim.s.tasks.filter((t) => t.type === 'lockout').length, lk: lockedOut(sim.s, u.id), convo: !!convo(sim, u), sat: sat(sim, L), unit: { ...u, cond: null } });
  const runTo = (sim, cond) => { const e = sim.s.t + 2 * 1440; sim.s.speed = 1; while (sim.s.t < e && !cond()) sim.step(); sim.s.speed = 0; assert.ok(cond(), 'settled'); };
  const A = setup(), a = booked(A), cashA = A.s.cash; const st = A.dispatch({ type: 'hubLockStart', task: a.t.id }); assert.ok(A.dispatch({ type: 'hubLockFinish', token: st.token }).ok);
  const B = setup(), b = booked(B); assert.ok(B.dispatch({ type: 'ownerTask', task: b.t.id }).ok); let byB = null; const onB = B.emit.bind(B); B.emit = (k, d) => { if (k === 'lock_service') byB = d.by; return onB(k, d); };
  runTo(B, () => B.s.lk.done === 1);
  const C = setup(); assert.ok(C.dispatch({ type: 'hire', role: 'tech' }).ok); const c = booked(C); let byC = null; const onC = C.emit.bind(C); C.emit = (k, d) => { if (k === 'lock_service') byC = d.by; return onC(k, d); };
  if (!c.t.assigned) C.dispatch({ type: 'delegateTask', task: c.t.id });
  runTo(C, () => C.s.lk.done === 1);
  assert.equal(byB, 'owner'); assert.equal(byC, 'tech');
  const pa = JSON.parse(proj(A, a.L, a.u)), pb = JSON.parse(proj(B, b.L, b.u)), pc = JSON.parse(proj(C, c.L, c.u));
  for (const p of [pb, pc]) { delete p.sat; delete p.unit.dirt; delete p.unit.lastVisit; }
  const sa = pa.sat; delete pa.sat; delete pa.unit.dirt; delete pa.unit.lastVisit;
  assert.deepEqual(pb, pa); assert.deepEqual(pc, pa); assert.equal(A.s.cash, cashA);
  assert.ok(sa > 0);
});
test('Leave: claim released, hours refunded, job back in the queue, request still open; it can be started again', () => {
  const sim = setup(), { u, t } = booked(sim), h0 = hours(sim), e0 = econ(sim.s);
  const st = sim.dispatch({ type: 'hubLockStart', task: t.id }); assert.ok(st.ok);
  const l = sim.dispatch({ type: 'hubLockLeave', token: st.token }); assert.ok(l.ok); assert.match(l.msg, /No Owner hours used/);
  assert.equal(hours(sim), h0); assert.equal(t.hubClaim, undefined); assert.equal(t.assigned, null); assert.ok(lostKeyFor(sim.s, u.id)); assert.equal(econ(sim.s), e0);
  assert.equal(sim.dispatch({ type: 'hubLockLeave', token: st.token }).ok, false, 'Leave once');
  assert.ok(sim.dispatch({ type: 'hubLockStart', task: t.id }).ok, 'start again');
});
test('reload: mid-job the claim cannot outlive the page (hours refunded, request kept); after settlement the result persists with no duplicate', () => {
  const sim = setup(), { u, t } = booked(sim), h0 = hours(sim);
  const st = sim.dispatch({ type: 'hubLockStart', task: t.id }); const mid = new Sim(JSON.parse(JSON.stringify(sim.s)));
  const mt = mid.s.tasks.find((x) => x.id === t.id); assert.equal(mt.hubClaim, undefined); assert.equal(mt.assigned, null); assert.equal(hours(mid), h0); assert.ok(lostKeyFor(mid.s, u.id));
  assert.equal(mid.dispatch({ type: 'hubLockFinish', token: st.token }).ok, false, 'the old page token is stale');
  assert.ok(sim.dispatch({ type: 'hubLockFinish', token: st.token }).ok);
  const after = new Sim(JSON.parse(JSON.stringify(sim.s)));
  assert.equal(after.s.lk.done, 1); assert.equal(lostKeyFor(after.s, u.id), null); assert.equal(after.s.tasks.some((x) => x.type === 'lockout'), false);
  assert.equal(after.dispatch({ type: 'hubLockFinish', token: st.token }).ok, false);
  const plain = setup(); assert.equal('lk' in JSON.parse(JSON.stringify(plain.s)), false, 'no new save field until the first lockout');
});
test('revalidation: the request changing mid-job (lease ended, overlock, tenant moving out) settles nothing and returns the claim with hours refunded', () => {
  for (const why of ['ended', 'overlock', 'leaving']) {
    const sim = setup(), { L, u, t } = booked(sim), h0 = hours(sim), done0 = sim.s.hub ? sim.s.hub.done : 0;
    const st = sim.dispatch({ type: 'hubLockStart', task: t.id });
    if (why === 'ended') sim.endLease(L, 'moveout'); else if (why === 'overlock') u.overlock = true; else sim.s.tenants[L.tenant].leaving = true;
    const f = sim.dispatch({ type: 'hubLockFinish', token: st.token }); assert.equal(f.ok, false, why);
    assert.equal((sim.s.lk.done), 0, why); assert.equal(hours(sim), h0, why + ' hours refunded'); assert.equal(t.hubClaim, undefined, why);
    lostKeyTick(sim); assert.equal(lostKeyFor(sim.s, u.id), null, why + ' withdrawn'); assert.equal(sim.s.tasks.some((x) => x.type === 'lockout'), false, why + ' job removed');
    assert.equal(sim.s.hub ? sim.s.hub.done : 0, done0);
  }
});
test('sweep: an unclaimed booked job whose request stopped being genuine is withdrawn with a log line and any booked hours refunded', () => {
  const sim = setup(), { u, t } = booked(sim), h0 = hours(sim);
  assert.ok(sim.dispatch({ type: 'ownerTask', task: t.id }).ok); assert.ok(hours(sim) < h0 || t.assigned);
  u.overlock = true; lostKeyTick(sim);
  assert.equal(sim.s.tasks.includes(t), false); assert.equal(lostKeyFor(sim.s, u.id), null); assert.equal(hours(sim), h0);
  assert.ok(owner(sim) && !sim.s.agents.some((a) => a.task === t.id));
});
test('waiting: a locked-out tenant loses 0.02 patience a day after the first day, at most 0.10; Owner hours or guided play gate the hands-on start', () => {
  const sim = setup(), { L, u, t } = booked(sim), s0 = sat(sim, L);
  for (let d = sim.day; d < sim.day + 10; d++) lostKeyDay(sim, d);
  assert.equal(Math.round((s0 - sat(sim, L)) * 1000), 100); assert.equal(lostKeyFor(sim.s, u.id).pen, 0.1);
  sim.s.lesson = { id: 'x' }; assert.equal(lockJobCheck(sim, t).why, 'guided'); sim.s.lesson = null;
  const o = owner(sim); o.workUsed = 999; o.workDay = sim.day; const c = lockJobCheck(sim, t); assert.ok(c.why === 'hours' || c.ok === false, JSON.stringify(c));
});
test('Owner takeover: a lock job the Owner picked up but has not started can be done by hand (hours booked once); a Tech\'s job stays refused', () => {
  const sim = setup(), { t } = booked(sim), h0 = hours(sim);
  assert.ok(sim.dispatch({ type: 'ownerTask', task: t.id }).ok); const c = lockJobCheck(sim, t);
  if (c.ok) { assert.equal(c.takeover, true); const st = sim.dispatch({ type: 'hubLockStart', task: t.id }); assert.ok(st.ok); assert.equal(hours(sim), h0 - 30); }
  else assert.equal(c.why, 'claimed');
  const C = setup(); C.dispatch({ type: 'hire', role: 'tech' }); const x = booked(C); if (!x.t.assigned) C.dispatch({ type: 'delegateTask', task: x.t.id });
  assert.ok(x.t.assigned && x.t.assigned !== owner(C).id); assert.equal(lockJobCheck(C, x.t).why, 'claimed');
});
console.log('ALL PASS: ' + passes + ' MG-HUB-3 lost-key groups');
