// MG-HUB-4 Integrated Maintenance Service (MG-07, MG-08, MG-09), native Sim, UNSHIMMED (MAINT.on): genuine roll-up door jams arise
// only from a real routine access visit of the unit's own tenant on a worn door (new per-unit state, hash chance, no RNG draw); gate,
// light and elevator jobs are the existing equipment faults; power is told apart from wear (no magic repairs); the hands-on service
// claims a job exclusively under the MG-02/MG-10 contract and settles once through finishTask like Send Owner (quick fix at least 72%
// under pressure; Tech or vendor 100%); Leave, reload and stale or changed faults release the claim with hours refunded; the elevator is
// diagnosis plus professional coordination only; an Owner's hands-on preventive service is a quick service too. No rendered claim here.
import assert from 'node:assert/strict';
import { makeMaple } from '../../js/maple.js';
import { Sim } from '../../js/sim.js';
import { toMin } from '../../js/worktime.js';
import { catalogueStarter } from '../../js/fo1catalogue.js';
import { sbDefaults, makeScenario } from '../../js/scenarios.js';
import { HUB_CATALOGUE, HUB_ACTIVITIES, hubActivityFor, hubClaimMsg } from '../../js/hub.js';
import { MAINT, DOOR, jamChance, doorAt, reportDoorJam, doorJam, doorState, jammedUnit, doorTask, doorDay, doorTick, maintKind, maintJobCheck, maintJobs, maintPlan, maintFault, elevatorCheck, elevatorOptions, powerOnly } from '../../js/maint.js';
assert.equal(MAINT.on, true, 'this test runs with the MG-HUB-4 model on (no shim)');
let passes = 0;
const test = (label, fn) => { fn(); passes++; console.log('PASS', label); };
function setup(seed = 17) {
  const sim = makeMaple(seed); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null; sim.s.speed = 0; sim.s.mode = 'sandbox';
  sim.s.t = 40 * 1440 + 9 * 60; sim.s.tasks = []; sim.s.convos = [];
  return sim;
}
const owner = (sim) => sim.s.staff.find((x) => x.role === 'owner');
const ownerAg = (sim) => sim.s.agents.find((a) => a.sid === owner(sim).id);
const hours = (sim) => toMin(sim.workRemaining(owner(sim)));
const econ = (s) => JSON.stringify({ cash: s.cash, ledger: s.ledger.length, rng: s.rngS, rep: s.rep, reputation: s.reputation, exp: s.exp, t: s.t, finance: s.finance });
const occupied = (sim) => Object.values(sim.s.leases).filter((L) => { const u = sim.s.objects[L.unit]; return u && u.lease === L.id && !u.overlock && ['current', 'plan'].includes(L.status) && !sim.s.tenants[L.tenant].leaving && u.commercial === 'occupied'; });
function jam(sim, k = 0, cause = 'debris') { const L = occupied(sim)[k], u = sim.s.objects[L.unit]; assert.ok(reportDoorJam(sim, u, null, cause), 'fixture: real report path'); return { L, u, t: doorTask(sim.s, u.id) }; }
// synthetic equipment fault through the same path generateTasks uses
function fault(sim, type, cond = 0.3) { const o = sim.objs(type).find((x) => x.cstate === 'operating'); assert.ok(o, 'has a ' + type); o.cond = cond; o.unpowered = false; const t = sim.ensureRepairTask(o); return { o, t }; }
function freshStarter() { return catalogueStarter({ ...sbDefaults('business'), start: 'starter' }); }
function answer(sim) { for (const c of [...sim.s.convos]) if (!c.staffHandling) sim.dispatch({ type: 'convo', id: c.id, i: String(c.key).startsWith('lk') ? 0 : (c.def ?? c.auto ?? 0) }); }

test('registry: 25 catalogue IDs unchanged and in order; MG-01, MG-02, MG-07, MG-08, MG-09 and MG-10 live; MG-07/08/09 matched by exact object, not by task type', () => {
  assert.equal(HUB_CATALOGUE.length, 25);
  assert.deepEqual(HUB_CATALOGUE.map((x) => x.id), Array.from({ length: 25 }, (_, i) => 'MG-' + String(i + 1).padStart(2, '0')));
  assert.deepEqual(HUB_CATALOGUE.filter((x) => x.status === 'live').map((x) => x.id), ['MG-01', 'MG-02', 'MG-03', 'MG-04', 'MG-06', 'MG-07', 'MG-08', 'MG-09', 'MG-10', 'MG-11', 'MG-12', 'MG-13', 'MG-14', 'MG-15', 'MG-16', 'MG-17', 'MG-18', 'MG-19', 'MG-20', 'MG-21', 'MG-22', 'MG-25']); // MG-HUB-5R3: MG-03/MG-04 live as the leasing consultation and tour;
  assert.deepEqual(HUB_CATALOGUE.slice(6, 9).map((x) => x.title), ['Jammed roll-up door', 'Gate and keypad fault', 'Dark hallway and elevator quick fixes']);
  assert.equal(hubActivityFor({ type: 'repair' }), null, 'a repair job without its object matches nothing');
  const sim = setup(), g = fault(sim, 'gate'), l = fault(sim, 'light'), d = jam(sim, 0);
  assert.equal(hubActivityFor(g.t, sim).id, 'MG-08'); assert.equal(hubActivityFor(l.t, sim).id, 'MG-09'); assert.equal(hubActivityFor(d.t, sim).id, 'MG-07');
  const cam = fault(sim, 'camera'); assert.equal(hubActivityFor(cam.t, sim), null, 'cameras are not part of this service'); assert.equal(maintKind(sim, cam.t), null);
  assert.equal(hubActivityFor({ type: 'makeready' }).id, 'MG-01'); assert.equal(hubActivityFor({ type: 'lockout' }).id, 'MG-02'); assert.equal(hubActivityFor({ type: 'carts' }).id, 'MG-10');
  assert.equal(HUB_ACTIVITIES['MG-07'].start, 'hubMaintStart');
});
let NAT = {};
test('natural route MG-07: a fresh Sandbox / Business / Starter game wears its roll-up doors visit by visit; the first genuine jam blocks the tenant, makes one repair job, and the Owner settles it as a quick fix when nobody plays it', () => {
  const run = () => { const sim = freshStarter(), ev = []; let blockedVisit = null;
    const on = sim.emit.bind(sim); sim.emit = (k, d) => { if (k === 'doorjam' || k === 'door_fixed') ev.push([k, sim.day, sim.s.t % 1440, sim.s.objects[d.unit].name, d.cause || (d.quick ? 'quick' : 'full')]); return on(k, d); };
    const end = sim.s.t + 120 * 1440;
    while (sim.s.t < end && ev.length < 2) { sim.step(); if (ev.length === 1 && !blockedVisit) { const u = sim.objs('unit').find((x) => doorJam(x)); blockedVisit = { unit: u.id, task: !!doorTask(sim.s, u.id), convo: sim.s.convos.some((c) => c.key === 'rd' + u.id), c: doorState(u).c, n: doorState(u).n }; } answer(sim); }
    return { ev, sim, blockedVisit }; };
  const a = run(), b = run();
  assert.deepEqual(a.ev, b.ev, 'deterministic');
  assert.equal(a.ev[0][0], 'doorjam'); assert.ok(a.ev[0][1] >= 30, 'no jam in the first month of a new facility (day ' + a.ev[0][1] + ')');
  assert.ok(a.blockedVisit.task && a.blockedVisit.convo, 'one repair job and the tenant request'); assert.ok(a.blockedVisit.c < 1 && a.blockedVisit.n >= 2, 'a worn door (' + a.blockedVisit.c + ' after ' + a.blockedVisit.n + ' cycles)');
  assert.equal(a.ev[1][0], 'door_fixed'); assert.equal(a.ev[1][4], 'quick', 'Owner auto-chores quick-fix it when nobody plays it');
  const u = a.sim.s.objects[a.blockedVisit.unit]; assert.ok(doorState(u).c >= 0.72 && !doorJam(u) && doorState(u).quickFix);
  NAT.door = a.ev; console.log('  natural', JSON.stringify(a.ev));
});
function natural(sim, kindWanted, days) {
  const end = sim.s.t + days * 1440;
  while (sim.s.t < end) { sim.step(); answer(sim); const t = sim.s.tasks.find((x) => maintKind(sim, x) === kindWanted && !x.assigned && !x.vendor); if (t) return t; }
  return null;
}
for (const [kind, id] of [['gate', 'MG-08'], ['light', 'MG-09']]) test('natural route ' + id + ' ' + kind + ': on a fresh Starter game the first genuine ' + kind + ' repair job can be done by hand at once; it settles once like Send Owner (quick fix, Owner hours booked once, no cash, ledger, reputation or RNG change)', () => {
  const sim = freshStarter(), t = natural(sim, kind, 400); assert.ok(t, 'a ' + kind + ' job arises naturally');
  const o = sim.s.objects[t.obj], F = maintFault(sim, t), c = maintJobCheck(sim, t);
  assert.ok(F.fault && !F.power, 'a real ' + F.state + ' ' + kind + ' (cond ' + F.cond + ')'); assert.equal(c.ok, true, 'hands-on available: ' + c.why); assert.equal(c.id, id);
  const h0 = hours(sim), e0 = econ(sim.s), st = sim.dispatch({ type: 'hubMaintStart', task: t.id }); assert.ok(st.ok, st.msg); assert.equal(t.hubClaim.id, id);
  assert.equal(h0 - hours(sim), toMin(sim.taskHours(t)), 'hours booked once at start');
  const fin = sim.dispatch({ type: 'hubMaintFinish', token: st.token }); assert.ok(fin.ok, fin.msg);
  assert.equal(h0 - hours(sim), toMin(sim.taskHours(t)), 'not booked again at finish'); assert.equal(econ(sim.s), e0);
  assert.ok(!sim.s.tasks.includes(t)); assert.equal(o.cond, Math.max(F.cond, 0.72)); assert.equal(o.quickFix, true);
  assert.equal(sim.dispatch({ type: 'hubMaintFinish', token: st.token }).ok, false, 'no duplicate finish');
  NAT[kind] = [sim.day, sim.s.t % 1440, o.id, F.state, F.cond]; console.log('  natural ' + kind, JSON.stringify(NAT[kind]), fin.msg);
});
test('natural route MG-09 elevator: in Ironworks Lofts the aging freight elevator\'s real repair job opens diagnosis only (the Owner cannot repair it); the vendor or Tech is booked through the existing paths and cost', () => {
  const sim = makeScenario('freightlift', 11); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null;
  const t = natural(sim, 'elevator', 60); assert.ok(t, 'an elevator repair job arises');
  const F = maintFault(sim, t); assert.ok(F.fault, 'real fault ' + F.state);
  assert.equal(maintJobCheck(sim, t).why, 'pro'); assert.equal(sim.dispatch({ type: 'hubMaintStart', task: t.id }).ok, false, 'no Owner elevator repair');
  assert.equal(elevatorCheck(sim, t).ok, true);
  const x = elevatorOptions(sim, t); assert.equal(x.vendor.cost, 650); assert.equal(x.power, false);
  const cash = sim.s.cash, r = sim.dispatch({ type: 'callVendor', task: t.id }); assert.ok(r.ok, r.msg);
  assert.equal(Math.round(cash - sim.s.cash), 650, 'existing vendor cost, charged once'); assert.equal(elevatorOptions(sim, t).booked, 'vendor');
  const o = sim.s.objects[t.obj]; sim.s.t = t.vendor; sim.step(); assert.ok(!sim.s.tasks.includes(t) && o.cond === 1, 'the vendor restores it fully');
  NAT.elevator = [F.state, F.cond]; console.log('  natural elevator', JSON.stringify(NAT.elevator));
});
test('door generation guards: only the unit\'s own tenant on a routine access visit can find a jam; never in guided play; the chance grows with that door\'s wear and is a hash, not an RNG draw; at most 2 open jams and one new jam per 6 days per property; MAINT off records nothing', () => {
  assert.equal(jamChance(1), 0); assert.ok(jamChance(0.9) < jamChance(0.72) && jamChance(0.72) < jamChance(0.4));
  const sim = setup(), L = occupied(sim)[0], u = sim.s.objects[L.unit]; delete u.rd;
  const ag = (vt, tenant = L.tenant) => ({ vt, tenant, x: u.x, y: u.y });
  MAINT.on = false; assert.equal(doorAt(sim, ag('access'), u), null); assert.equal(u.rd, undefined, 'no state with the model off'); MAINT.on = true;
  const r0 = sim.s.rngS; doorAt(sim, ag('movein'), u); assert.equal(sim.s.rngS, r0); assert.equal(u.rd.n, 1); assert.equal(u.rd.c, 1 - DOOR.HEAVY);
  u.rd.c = 0.3; let hit = 0;
  for (let i = 0; i < 300; i++) { sim.s.t += 7; const r1 = sim.s.rngS; const res = doorAt(sim, ag('access', 'someone-else'), u); assert.equal(res, null, 'another tenant never reports it'); assert.equal(sim.s.rngS, r1); u.rd.c = 0.3; }
  sim.s.lesson = { id: 'x' }; for (let i = 0; i < 300; i++) { sim.s.t += 7; assert.equal(doorAt(sim, ag('access'), u), null); u.rd.c = 0.3; } sim.s.lesson = null;
  for (let i = 0; i < 2000 && !hit; i++) { sim.s.t += 7; const r1 = sim.s.rngS; if (doorAt(sim, ag('access'), u) === 'blocked') hit = i; else { assert.equal(sim.s.rngS, r1, 'hash, not a draw'); u.rd.c = 0.3; } }
  assert.ok(hit, 'a worn door jams on some visit'); assert.ok(doorJam(u) && jammedUnit(sim.s, u.id) && doorTask(sim.s, u.id));
  const L2 = occupied(sim)[1], u2 = sim.s.objects[L2.unit]; u2.rd = { c: 0, n: 50 };
  for (let i = 0; i < 400; i++) { sim.s.t += 7; assert.notEqual(doorAt(sim, { vt: 'access', tenant: L2.tenant }, u2), 'blocked', 'no second jam within 6 days'); u2.rd.c = 0; }
  sim.s.mt.last = sim.day - 7; let second = false; for (let i = 0; i < 400 && !second; i++) { sim.s.t += 7; second = doorAt(sim, { vt: 'access', tenant: L2.tenant }, u2) === 'blocked'; u2.rd.c = 0; }
  assert.ok(second); const L3 = occupied(sim)[2], u3 = sim.s.objects[L3.unit]; u3.rd = { c: 0, n: 50 }; sim.s.mt.last = sim.day - 30;
  for (let i = 0; i < 400; i++) { sim.s.t += 7; assert.notEqual(doorAt(sim, { vt: 'access', tenant: L3.tenant }, u3), 'blocked', 'at most 2 open jams'); u3.rd.c = 0; }
});
test('door consequences: a jammed door turns routine visits away (the routine scheduler skips the unit), a move forces it slowly (double time), the tenant loses 0.02 satisfaction a day up to 0.10; Owner quick fix 72% under pressure, full outside pressure; Tech and vendor restore 100%', () => {
  const sim = setup(), { L, u, t } = jam(sim, 0), tn = sim.s.tenants[L.tenant];
  assert.equal(doorAt(sim, { vt: 'access', tenant: L.tenant, x: u.x, y: u.y }, u), 'blocked'); assert.equal(doorAt(sim, { vt: 'moveout', tenant: L.tenant }, u), 'slow');
  const sat0 = tn.sat; for (let d = 1; d <= 8; d++) doorDay(sim, sim.day + d); assert.equal(Math.round((sat0 - tn.sat) * 1000), 100, 'capped at 0.10');
  // the sim's routine scheduler skips the unit; Maple's own scenario schedule may still send a visit, which the jammed door turns away
  sim.s.policies.ownerChores = false; let arrivals = 0, opened = 0; const arr = sim.arriveUnit.bind(sim);
  sim.arriveUnit = (ag, x) => { if (x === u) { arrivals++; } const r = arr(ag, x); if (x === u && u.doorOpen && doorJam(u) && (ag.vt === 'access' || ag.vt === 'bigaccess')) opened++; return r; };
  const end = sim.s.t + 12 * 1440; while (sim.s.t < end) sim.step(); sim.arriveUnit = arr;
  assert.equal(opened, 0, 'no routine visit gets in while jammed'); assert.ok(doorJam(u), 'still jammed: nobody repaired it'); console.log('  routine arrivals turned away in 12 days: ' + arrivals);
  const vend = setup(), V = jam(vend, 0); vend.dispatch({ type: 'callVendor', task: V.t.id }); vend.finishTask(V.t, null); assert.equal(doorState(V.u).c, 1); assert.equal(doorJam(V.u), null);
  const tech = setup(), T = jam(tech, 0); tech.finishTask(T.t, { kind: 'staff', role: 'tech', sid: 99 }); assert.equal(doorState(T.u).c, 1);
  const own = setup(); assert.ok(own.pressureOn()); const O = jam(own, 0); O.u.rd.c = 0.4; own.finishTask(O.t, ownerAg(own)); assert.equal(doorState(O.u).c, 0.72); assert.equal(doorState(O.u).quickFix, true);
  const cre = setup(); cre.s.creative = true; assert.ok(!cre.pressureOn()); const C = jam(cre, 0); C.u.rd.c = 0.4; cre.finishTask(C.t, ownerAg(cre)); assert.equal(doorState(C.u).c, 1);
  assert.ok(t);
});
test('exclusive claim: other paths and activities cannot take, release or finish a maintenance claim; refusals name the right job; cash, ledger, reputation and RNG never move on settlement', () => {
  const sim = setup(), { o, t } = fault(sim, 'gate'), st = sim.dispatch({ type: 'hubMaintStart', task: t.id }); assert.ok(st.ok);
  assert.equal(hubClaimMsg(t), 'The Owner is repairing this gate keypad now');
  for (const a of [{ type: 'ownerTask', task: t.id }, { type: 'delegateTask', task: t.id }, { type: 'callVendor', task: t.id }]) { const r = sim.dispatch(a); assert.equal(r.ok, false, a.type); assert.equal(r.msg, hubClaimMsg(t), a.type); }
  assert.equal(sim.dispatch({ type: 'hubMaintStart', task: t.id }).ok, false, 'no second claim');
  assert.equal(sim.dispatch({ type: 'hubCartLeave', token: st.token }).ok, false); assert.equal(sim.dispatch({ type: 'hubCartFinish', token: st.token }).ok, false);
  assert.equal(sim.dispatch({ type: 'hubLockLeave', token: st.token }).ok, false); assert.equal(sim.dispatch({ type: 'hubLockFinish', token: st.token }).ok, false);
  assert.ok(t.hubClaim, 'still claimed'); const e0 = econ(sim.s);
  assert.ok(sim.dispatch({ type: 'hubMaintFinish', token: st.token }).ok); assert.equal(econ(sim.s), e0); assert.equal(o.cond, 0.72);
  const d = setup(), D = jam(d, 0), s2 = d.dispatch({ type: 'hubMaintStart', task: D.t.id }); assert.equal(hubClaimMsg(D.t), 'The Owner is fixing this roll-up door now'); assert.ok(d.dispatch({ type: 'hubMaintFinish', token: s2.token }).ok);
  assert.equal(doorJam(D.u), null); assert.ok(!d.s.convos.some((c) => c.key === 'rd' + D.u.id), 'the request closes');
});
test('settlement equivalence: the hands-on finish leaves the same equipment and door state as the Owner finishing the job through the normal agent path', () => {
  for (const kind of ['gate', 'light', 'door']) {
    const a = setup(), b = setup();
    const A = kind === 'door' ? jam(a, 0) : fault(a, kind), B = kind === 'door' ? jam(b, 0) : fault(b, kind);
    const st = a.dispatch({ type: 'hubMaintStart', task: A.t.id }); assert.ok(a.dispatch({ type: 'hubMaintFinish', token: st.token }).ok);
    b.reserveTaskWork(owner(b), B.t); b.finishTask(B.t, ownerAg(b));
    const pick = (sim, X) => { const o = X.o || X.u; return JSON.stringify({ cond: o.cond, q: o.quickFix, rd: o.rd || null, tasks: sim.s.tasks.length, conv: sim.s.convos.length }); };
    assert.equal(pick(a, A), pick(b, B), kind);
  }
});
test('Leave and reload: Leave returns the job unchanged with hours refunded; a page reload mid-job releases the claim and refunds; the job is available again', () => {
  const sim = setup(), { t } = fault(sim, 'light'), h0 = hours(sim), st = sim.dispatch({ type: 'hubMaintStart', task: t.id });
  assert.ok(hours(sim) < h0); assert.ok(sim.dispatch({ type: 'hubMaintLeave', token: st.token }).ok); assert.equal(hours(sim), h0); assert.equal(t.hubClaim, undefined); assert.equal(t.assigned, null);
  assert.equal(maintJobCheck(sim, t).ok, true); assert.equal(sim.dispatch({ type: 'hubMaintLeave', token: st.token }).ok, false, 'nothing to leave twice');
  const s2 = sim.dispatch({ type: 'hubMaintStart', task: t.id }); assert.ok(s2.ok); const saved = JSON.stringify(sim.s);
  const again = new Sim(JSON.parse(saved)), t2 = again.s.tasks.find((x) => x.id === t.id);
  assert.equal(t2.hubClaim, undefined, 'no claim survives a reload'); assert.equal(toMin(again.workRemaining(again.s.staff.find((x) => x.role === 'owner'))), h0, 'hours refunded on reload');
  assert.equal(again.dispatch({ type: 'hubMaintFinish', token: s2.token }).ok, false, 'the old page cannot finish it'); assert.equal(maintJobCheck(again, t2).ok, true);
});
test('revalidation: power shed mid-job, already fixed, out of service (construction), a removed unit and a stale token are all rejected at finish with the hours refunded; nothing is restored', () => {
  const cases = [['power', (sim, X) => { X.o.unpowered = true; }], ['fixed', (sim, X) => { X.o.cond = 1; }], ['construction', (sim, X) => { X.o.cstate = 'construction'; }]];
  for (const [why, change] of cases) {
    const sim = setup(), X = fault(sim, 'gate'), h0 = hours(sim), st = sim.dispatch({ type: 'hubMaintStart', task: X.t.id }); change(sim, X); const c0 = X.o.cond;
    const r = sim.dispatch({ type: 'hubMaintFinish', token: st.token }); assert.equal(r.ok, false, why); assert.equal(r.why, why); assert.equal(hours(sim), h0, why + ' refund'); assert.equal(X.o.cond, c0, why + ': no magic repair'); assert.equal(X.t.hubClaim, undefined);
  }
  const sim = setup(), D = jam(sim, 0), st = sim.dispatch({ type: 'hubMaintStart', task: D.t.id }); delete D.u.rd.jam;
  assert.equal(sim.dispatch({ type: 'hubMaintFinish', token: st.token }).why, 'fixed');
  const s3 = setup(), E = jam(s3, 0); delete s3.s.objects[E.u.id]; doorTick(s3); assert.ok(!s3.s.tasks.includes(E.t), 'a removed unit\'s door job is withdrawn');
  const s4 = setup(), G = fault(s4, 'gate'); assert.equal(s4.dispatch({ type: 'hubMaintFinish', token: 12345 }).ok, false, 'stale token');
  G.o.unpowered = true; assert.equal(maintJobCheck(s4, G.t).why, 'power'); assert.equal(s4.dispatch({ type: 'hubMaintStart', task: G.t.id }).ok, false, 'an unpowered keypad cannot be claimed as a repair');
});
test('power-cause routing (connected defect): an unpowered but healthy gate, light or elevator no longer gets a repair job that could not fix it; the complaint names the power cause instead; with MAINT off the old job is made', () => {
  const sim = setup(), g = sim.objs('gate')[0], l = sim.objs('light')[0];
  g.cond = 0.9; g.unpowered = true; l.cond = 0.9; l.unpowered = true; assert.equal(powerOnly(g), true); assert.equal(powerOnly(l), true);
  sim.s.objects[g.id].cond = 0.1; assert.equal(powerOnly(g), false, 'a failed AND unpowered gate is still a real fault'); g.cond = 0.9;
  // the hallway-light complaint (a tenant at their unit) and the elevator queue, exercised through the real sim paths
  const lightRun = (on) => { const sm = setup(); MAINT.on = on; const L = occupied(sm).find((x) => { const u = sm.s.objects[x.unit]; return sm.objs('light').some((lt) => (lt.f || 0) === (u.f || 0) && Math.abs(lt.x - u.x) + Math.abs(lt.y - u.y) <= 7); });
    const u = sm.s.objects[L.unit], lt = sm.objs('light').find((q) => (q.f || 0) === (u.f || 0) && Math.abs(q.x - u.x) + Math.abs(q.y - u.y) <= 7); for (const q of sm.objs('light')) { q.cond = 0.9; q.unpowered = true; }
    let c = null; for (let i = 0; i < 60 && !c; i++) { const ag = { id: 9000 + i, kind: 'cust', vt: 'access', tenant: L.tenant, unit: u.id, f: u.f || 0, x: u.x, y: u.y, exp: { walk: 0, dirt: 0, dirtN: 0, door: 0, elev: 0, gate: 0 }, st: 'walk' }; sm.s.agents.push(ag); sm.finishAtUnit(ag, u); sm.s.agents = sm.s.agents.filter((a) => a !== ag); if (u.rd) u.rd.c = 1; c = sm.s.convos.find((x) => String(x.key).startsWith('light')); }
    MAINT.on = true; return { c, tasks: sm.s.tasks.filter((t) => t.type === 'repair' && sm.s.objects[t.obj]?.type === 'light').length }; };
  const lOn = lightRun(true), lOff = lightRun(false);
  assert.ok(lOn.c && /no power/.test(lOn.c.text) && lOn.tasks === 0, 'unpowered light: power named, no repair job'); assert.ok(lOff.c && lOff.tasks === 1, 'MAINT off: the 721c7a4 repair job');
  const elRun = (on) => { const sm = makeScenario('freightlift', 11); MAINT.on = on; const el = sm.objs('elevator')[0]; el.cond = 0.9; el.unpowered = true; el.convoed = false;
    const a = sm.s.agents.find((x) => x.kind === 'cust') || { id: 8800, kind: 'cust', exp: { elev: 0 }, f: 0, x: el.x, y: el.y }; if (!sm.s.agents.includes(a)) sm.s.agents.push(a); a.elevT0 = sm.s.t; el.q = [[a.id], []];
    sm.updateElevator(el); MAINT.on = true; return { c: sm.s.convos.find((x) => x.key === 'elev' + el.id), tasks: sm.s.tasks.filter((t) => t.obj === el.id).length }; };
  const eOn = elRun(true), eOff = elRun(false);
  assert.ok(eOn.c && /no power/.test(eOn.c.text) && eOn.tasks === 0, 'unpowered elevator: power named, no $650 vendor job'); assert.ok(eOff.c && eOff.tasks === 1 && /\$650/.test(eOff.c.actions[0].label), 'MAINT off: the 721c7a4 vendor job');
  // the gate complaint sits inside the keypad queue state machine; its branch is the same powerOnly() guard (source-confirmed here)
  const src = sim.constructor.toString(); assert.ok(src.includes('if (powerOnly(gate))'), 'gate complaint routes power');
  MAINT.on = false; assert.equal(powerOnly(g), false, 'MAINT off restores the 721c7a4 behavior'); MAINT.on = true;
});
test('Owner preventive-service loophole closed: an Owner\'s hands-on PM under pressure is a quick service (at least 72%), not a full restore; a Tech still restores 100%; outside pressure the Owner restores fully', () => {
  const run = (role, creative) => { const sim = setup(); sim.s.creative = !!creative; const o = sim.objs('light')[0]; o.cond = 0.6; const t = sim.addTask({ type: 'pm', need: 'repair_simple', obj: o.id, label: 'PM', work: 60 }); sim.finishTask(t, role === 'owner' ? ownerAg(sim) : { kind: 'staff', role: 'tech', sid: 9 }); return o; };
  assert.equal(run('owner').cond, 0.72); assert.equal(run('owner').quickFix, true); assert.equal(run('tech').cond, 1); assert.equal(run('owner', true).cond, 1);
  MAINT.on = false; assert.equal(run('owner').cond, 1, 'MAINT off: 721c7a4 behavior'); MAINT.on = true;
});
test('Owner capacity and takeover: too few Owner hours refuse the start with the real numbers; a job the Owner picked up but has not started can be taken over by hand with its booking returned', () => {
  const sim = setup(), { t } = fault(sim, 'gate'), ow = owner(sim); ow.workDay = sim.day; ow.workUsed = sim.workCapacity(ow) - 0.5;
  const c = maintJobCheck(sim, t); assert.equal(c.why, 'hours'); assert.ok(sim.dispatch({ type: 'hubMaintStart', task: t.id }).msg.includes('available today'));
  const s2 = setup(), X = fault(s2, 'light'), ag = ownerAg(s2), h0 = hours(s2);
  assert.ok(s2.reserveTaskWork(owner(s2), X.t)); X.t.assigned = owner(s2).id; ag.queue = [X.t.id]; X.t.queued = true;
  const c2 = maintJobCheck(s2, X.t); assert.equal(c2.ok, true); assert.equal(c2.takeover, true);
  const st = s2.dispatch({ type: 'hubMaintStart', task: X.t.id }); assert.ok(st.ok); assert.equal(h0 - hours(s2), toMin(s2.taskHours(X.t)), 'booked once after takeover'); assert.ok(!ag.queue.includes(X.t.id));
});
test('save and occupancy: door wear and a jam round-trip a current-version save exactly; a tenant who moves out leaves the door job valid but stops the daily penalty; a new jam needs the unit to be operating', () => {
  const sim = setup(), { L, u, t } = jam(sim, 0, 'align'); u.rd.c = 0.55;
  const again = new Sim(JSON.parse(JSON.stringify(sim.s))), u2 = again.s.objects[u.id];
  assert.deepEqual(u2.rd, u.rd); assert.deepEqual(again.s.mt, sim.s.mt); assert.ok(doorTask(again.s, u.id)); assert.equal(maintJobCheck(again, doorTask(again.s, u.id)).ok, true);
  assert.equal(maintPlan(again, doorTask(again.s, u.id)).fault.cause, 'align');
  L.status = 'ended'; const tn = sim.s.tenants[L.tenant], s0 = tn.sat; doorDay(sim, sim.day + 3); assert.equal(tn.sat, s0, 'no penalty after the lease ends'); assert.equal(maintJobCheck(sim, t).ok, true, 'the door is still jammed');
  const v = occupied(sim)[3], uv = sim.s.objects[v.unit]; uv.cstate = 'construction'; assert.equal(reportDoorJam(sim, uv), false);
});
console.log('ALL PASS: ' + passes + ' MG-HUB-4 maintenance groups');
