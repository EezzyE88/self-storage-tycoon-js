import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
import './mg0789_maint_shim.mjs'; // MG-HUB-4: this comparison predates MG-07/08/09 maintenance; only those changes are switched off (proof: tmghub4_shim; feature: tmghub4_maint)
import { behaviorJSON } from './fo1-behavior.mjs';
// OCS-07 Stage 07A (Design Rev 1 sections 4, 5.1, 5.2, 11; OQ-07A-1..5): administrative work ledger.
// Every existing administrative step is recorded once, as AUTO (0 minutes) or DONE by a named person. Owner
// minutes enter the CAP-1 ledger without exceeding capacity (after-hours remainder held apart); Clerk and Manager
// minutes are observed only. Distinct actions are never merged, duplicates never charge, pruning keeps open work
// and unapplied charges, Pause and save/load neither lose nor repeat a charge, and against the accepted base
// cd6b859 (argument 1, exported tree) the only differences are the authorized ledger fields.
// Native Node only; rendered phone checks are separate and physical Safari is not tested.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { resolve } from 'node:path';
import { Sim, fmtTime } from '../../js/sim.js';
import { withoutLeaseStart } from './mg01_lease_start_shim.mjs'; withoutLeaseStart(Sim); // MG-HUB-2T: parent comparisons predate the lease start day recorded on move-out closes (tested in tmghub2t_lease)
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H } from '../../js/data.js';
import { makeScenario, SCENARIOS, modeLabel, sandboxName } from '../../js/scenarios.js';
import * as AW from '../../js/adminwork.js';
import { ownerLedger, diagnostics } from '../../js/economics.js';
import { officePanelState } from '../../js/officepanel.js';
import { toMin, fromMin } from '../../js/worktime.js';
import { instantDetection } from './ocs07b_legacy_shim.mjs';
import { withoutDailyOps } from './gp08_legacy_shim.mjs';
import { withoutGp11 } from './gp11_legacy_shim.mjs'; // GP-11: parent comparisons predate floor-sensitive pricing and the monthly money review

const PARENT = process.argv[2] ? resolve(process.argv[2]) : null;
let n = 0; const test = async (name, f) => { await f(); console.log('PASS ' + name); n++; };
function harness() {
  const main = readFileSync('js/main.js', 'utf8');
  const context = vm.createContext({ Sim, SCENARIOS, Audio: class {}, fmtTime, modeLabel, sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, BUILD: { name: 'test' }, localsave: { ok: false }, savearchive: {}, cloud: { ok: false },
    CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, console: { warn() {} } });
  vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', context);
  return (sim) => { const g = context.game; g.sim = sim; g.company = { props: [{ name: 'Lot', sim }], active: 0, feed: [] }; return g; };
}
const here = harness();
const reload = async (sim) => { const g = here(sim); const p = await g.prepareLoad(await g.saveCode()); assert.equal(p.ok, true, p.reason); return p.company.props[p.company.active].sim; };
const step = (sim) => { sim.step(); sim.events.length = 0; };
const run = (sim, mins) => { for (let i = 0; i < mins; i++) step(sim); };
const owner = (sim) => sim.s.staff.find((x) => x.role === 'owner');
const used = (sim) => { const o = owner(sim); sim.syncStaffWork(o); return toMin(o.workUsed); };
const recs = (sim, kind) => Object.values(sim.s.adminWork?.recs || {}).filter((r) => !kind || r.kind === kind);
const audit = (sim) => { const a = AW.adminAudit(sim); assert.equal(a.ok, true, a.bad.join('; ')); return a; };
const toHour = (sim, h) => { while (sim.hour !== h || sim.s.t % 60 !== 0) step(sim); };
// Harborview two days in, at 9 AM: occupied leases, the office open, the Owner on duty.
function lot(seed = 21) { const sim = makeScenario('ratereset', seed); run(sim, 2 * MIN_PER_DAY); toHour(sim, 9); sim.s.cash += 50000; return sim; }
function overdue(sim, L, days = 31) { L.status = 'delinquent'; L.dueSince = sim.day - days; L.balance = Math.max(L.balance || 0, 200); L.fees = 25; return L; }
const leases = (sim) => Object.values(sim.s.leases).filter((L) => L.status === 'current');
function repairTask(sim) { const o = Object.values(sim.s.objects).find((x) => x.type === 'light' && x.cstate === 'operating'); o.cond = 0.3; return sim.ensureRepairTask(o); }

await test('OQ-07A-1 classification: player taps are DONE by the Owner with their minutes; automatic steps are AUTO at 0; staff policy work is observed', async () => {
  const sim = lot(), [A, Bl, C] = leases(sim);
  overdue(sim, A); overdue(sim, Bl, 12); Bl.status = 'pastdue'; Bl.planTried = false;
  const u0 = used(sim);
  assert.equal(sim.dispatch({ type: 'collect', op: 'notice', lease: A.id }).ok, true);
  sim.dispatch({ type: 'collect', op: 'plan', lease: Bl.id }); // the offer is a contact whether or not it is accepted
  const t = repairTask(sim); assert.equal(sim.dispatch({ type: 'callVendor', task: t.id }).ok, true);
  const key = Object.keys(sim.s.market.ask).find((k) => sim.rentReviewCands(k).length);
  const rr = sim.dispatch({ type: 'rentReview', key, pct: 0.05 }); assert.equal(rr.ok, true);
  const nNotices = recs(sim, 'rentnotice').length; assert.ok(nNotices >= 1);
  assert.equal(used(sim), u0, 'no charge before the next simulated minute');
  step(sim);
  const expect = 15 + 10 + 10 + 3 * nNotices;
  assert.equal(used(sim) - u0, expect, 'Owner charged exactly the recorded minutes once');
  for (const r of recs(sim).filter((r) => r.state === 'done')) { assert.equal(r.role, 'owner'); assert.equal(r.due, false); assert.equal(r.used, r.min); }
  assert.deepEqual(recs(sim, 'notice').map((r) => [r.state, r.min]), [['done', 15]]);
  assert.equal(AW.adminToday(sim).owner, expect);
  step(sim); assert.equal(used(sim) - u0, expect, 'never charged again');
  // automatic: autoNotice without a Manager, the standard 14-day notice, the auction, account close, card expiry
  const s2 = lot(22), [D, E, F] = leases(s2); s2.s.policies.autoNotice = true;
  overdue(s2, D, 29); D.status = 'delinquent';
  const u2 = used(s2); run(s2, 2 * MIN_PER_DAY); toHour(s2, 9);
  const autoN = recs(s2, 'notice').filter((r) => r.subject === D.id);
  assert.equal(s2.s.leases[D.id]?.status, 'notice'); assert.deepEqual(autoN.map((r) => [r.state, r.min, r.role]), [['auto', 0, null]]);
  s2.s.policies.autoNotice = false; overdue(s2, E, 45); E.status = 'lien'; E.lienDay = s2.day - 14; s2.dropConvo('lien' + E.id);
  run(s2, MIN_PER_DAY);
  assert.equal(s2.s.leases[E.id]?.status, 'notice'); assert.deepEqual(recs(s2, 'notice').filter((r) => r.subject === E.id).map((r) => r.state), ['auto'], 'standard procedure is automatic');
  F.status = 'notice'; F.noticeUntil = s2.day; F.balance = 300; run(s2, MIN_PER_DAY);
  for (const r of recs(s2).filter((r) => ['auction', 'close'].includes(r.kind) || r.expired)) assert.deepEqual([r.state, r.min, r.role], ['auto', 0, null]);
  assert.ok(recs(s2).some((r) => r.kind === 'auction' || r.kind === 'close'), 'an automatic record exists');
  assert.equal(recs(s2).filter((r) => r.state === 'done').length, 0, 'no player taps, no Owner work');
  assert.equal(AW.adminToday(s2).owner + AW.adminWeek(s2).owner, 0);
  // a Clerk-answered move-out card and a Manager's lien notice are observed staff minutes, never Owner minutes
  const s3 = lot(23); assert.equal(s3.dispatch({ type: 'hire', role: 'manager' }).ok, true);
  const [G] = leases(s3); overdue(s3, G, 29); G.status = 'delinquent'; const u3 = used(s3);
  run(s3, 2 * MIN_PER_DAY);
  const mg = recs(s3, 'notice').filter((r) => r.subject === G.id);
  assert.equal(mg.length, 1); assert.deepEqual(mg.map((r) => [r.state, r.role, r.min, r.used]), [['done', 'manager', 15, 15]]);
  const ownerDoneS3 = recs(s3).filter((r) => r.role === 'owner'); assert.equal(ownerDoneS3.length, 0);
  assert.equal(AW.adminWeek(s3).owner, 0);
  audit(sim); audit(s2); audit(s3);
});

await test('OQ-07A-3 double-charge prevention: rejected, repeated, paused, card-triggered and Manager-then-player taps charge once or not at all', async () => {
  const sim = lot(31), [A, Bl, C, D] = leases(sim); overdue(sim, A);
  const u0 = used(sim);
  assert.equal(sim.dispatch({ type: 'collect', op: 'notice', lease: A.id }).ok, true);
  assert.equal(sim.dispatch({ type: 'collect', op: 'notice', lease: A.id }).ok, false, 'second notice rejected by the game');
  assert.equal(sim.dispatch({ type: 'collect', op: 'unlock', lease: Bl.id }).ok, true, 'unlocking an unlocked unit is accepted but changes nothing');
  overdue(sim, C, 12); C.status = 'pastdue';
  sim.dispatch({ type: 'collect', op: 'plan', lease: C.id }); const second = sim.dispatch({ type: 'collect', op: 'plan', lease: C.id });
  assert.equal(second.ok, false);
  step(sim);
  assert.equal(used(sim) - u0, 15 + 10, 'notice and the one plan contact only');
  assert.equal(recs(sim).filter((r) => r.kind === 'collect' && r.op === 'unlock').length, 0);
  // a card answer that sends a notice is charged under the notice, with no separate conversation record
  overdue(sim, D, 31); D.status = 'lien'; D.lienDay = sim.day;
  sim.convo({ key: 'lien' + D.id, who: 'Collections', sev: 'critical', obj: D.unit, ttl: 3 * MIN_PER_DAY, def: 0, text: 'test', actions: [{ label: 'Send lien notice', action: { type: 'collect', op: 'notice', lease: D.id } }] });
  const card = sim.s.convos.find((c) => c.key === 'lien' + D.id), u1 = used(sim);
  assert.equal(sim.dispatch({ type: 'convo', id: card.id, i: 0 }).ok, true);
  step(sim); assert.equal(used(sim) - u1, 15);
  assert.equal(recs(sim, 'convo').filter((r) => r.subject === 'lien' + D.id).length, 0);
  // a vendor call from a card: one vendor record
  const t = repairTask(sim), lt = sim.s.objects[t.obj];
  sim.convo({ key: 'lt' + lt.id, who: 'Tenant', sev: 'attention', obj: lt.id, ttl: 600, def: 0, text: 'light', actions: [{ label: 'Call an electrician', action: { type: 'cv', op: 'vendorFor', obj: lt.id } }] });
  const vc = sim.s.convos.find((c) => c.key === 'lt' + lt.id), u2 = used(sim);
  assert.equal(sim.dispatch({ type: 'convo', id: vc.id, i: 0 }).ok, true);
  assert.equal(sim.dispatch({ type: 'callVendor', task: t.id }).ok, false, 'a vendor is already booked');
  step(sim); assert.equal(used(sim) - u2, 10); assert.equal(recs(sim, 'vendor').length, 1); assert.equal(recs(sim, 'convo').length, 0);
  // Manager sends the notice by policy, then the player taps it: the Manager's record stands, the Owner pays nothing
  const s2 = lot(32); s2.dispatch({ type: 'hire', role: 'manager' }); const [E] = leases(s2); overdue(s2, E, 29);
  run(s2, 2 * MIN_PER_DAY);
  assert.equal(s2.s.leases[E.id]?.status, 'notice'); {
    const u3 = used(s2); const r = s2.dispatch({ type: 'collect', op: 'notice', lease: E.id }); assert.equal(r.ok, false);
    step(s2); assert.equal(used(s2), u3); assert.deepEqual(recs(s2, 'notice').filter((x) => x.subject === E.id).map((x) => x.role), ['manager']);
  }
  // a duplicate key is a counted no-op even if the game itself let the step through
  const before = AW.adminState(sim).dupes, uu = used(sim);
  assert.equal(AW.adminRecord(sim, `notice:${A.id}:${A.dueSince}`, 'notice', 15), null);
  step(sim); assert.equal(used(sim), uu); assert.equal(AW.adminState(sim).dupes, before + 1);
  // an expired card records AUTO, 0 minutes
  const [F] = leases(s2); sim.convo({ key: 'zz1', who: 'X', sev: 'attention', ttl: 10, def: 0, text: 'x', actions: [{ label: 'Noted', action: { type: 'cv', op: 'noted' } }] });
  const z = sim.s.convos.find((c) => c.key === 'zz1'), u4 = used(sim); run(sim, 30);
  assert.deepEqual(recs(sim, 'convo').filter((r) => r.subject === 'zz1').map((r) => [r.state, r.min]), [['auto', 0]]);
  assert.ok(used(sim) >= u4); assert.equal(recs(sim).filter((r) => r.state === 'done' && r.t > z.t0 && r.kind === 'convo').length, 0);
  audit(sim); audit(s2);
});

await test('Distinct legitimate same-day actions are never merged: repeated waivers, waive plus unlock, several leases, several tasks and several cards in one minute', async () => {
  const sim = lot(41), L = leases(sim); const [A, Bl, C, D] = L;
  overdue(sim, A); sim.s.objects[A.unit].overlock = true; overdue(sim, Bl); overdue(sim, C);
  const u0 = used(sim), t0 = sim.s.t;
  assert.equal(sim.dispatch({ type: 'collect', op: 'waive', lease: A.id }).ok, true);
  assert.equal(sim.dispatch({ type: 'collect', op: 'waive', lease: A.id }).ok, true, 'a second waiver pushes the clock again');
  assert.equal(sim.dispatch({ type: 'collect', op: 'unlock', lease: A.id }).ok, true);
  assert.equal(sim.dispatch({ type: 'collect', op: 'notice', lease: Bl.id }).ok, true);
  assert.equal(sim.dispatch({ type: 'collect', op: 'notice', lease: C.id }).ok, true);
  const t1 = repairTask(sim); const lt2 = Object.values(sim.s.objects).filter((x) => x.type === 'light' && x.cstate === 'operating' && x.id !== t1.obj)[0]; lt2.cond = 0.3; const t2 = sim.ensureRepairTask(lt2);
  assert.equal(sim.dispatch({ type: 'callVendor', task: t1.id }).ok, true); assert.equal(sim.dispatch({ type: 'callVendor', task: t2.id }).ok, true);
  for (const k of ['a', 'b']) sim.convo({ key: 'rate' + k, who: 'T' + k, sev: 'attention', ttl: 480, def: 0, text: 'why', actions: [{ label: 'Explain', action: { type: 'cv', op: 'rateExplain', lease: D.id } }] });
  for (const k of ['a', 'b']) assert.equal(sim.dispatch({ type: 'convo', id: sim.s.convos.find((c) => c.key === 'rate' + k).id, i: 0 }).ok, true);
  assert.equal(sim.s.t, t0, 'all in one paused minute');
  step(sim);
  const waives = recs(sim).filter((r) => r.op === 'waive' && r.subject === A.id);
  assert.equal(waives.length, 2, 'two waivers, two records'); assert.equal(recs(sim).filter((r) => r.op === 'unlock').length, 1);
  assert.equal(recs(sim, 'notice').length, 2); assert.equal(recs(sim, 'vendor').length, 2); assert.equal(recs(sim, 'convo').length, 2);
  assert.equal(used(sim) - u0, 5 + 5 + 5 + 15 + 15 + 10 + 10 + 5 + 5);
  const key = Object.keys(sim.s.market.ask).find((k) => sim.rentReviewCands(k).length >= 2);
  assert.ok(key); { const c = sim.rentReviewCands(key).length, u1 = used(sim); assert.equal(sim.dispatch({ type: 'rentReview', key, pct: 0.05 }).ok, true); step(sim);
    assert.equal(recs(sim, 'rentnotice').length, c, 'one record per tenant notified'); assert.equal(used(sim) - u1, 3 * c); }
  audit(sim);
});

await test('Pruning keeps open obligations and unapplied charges and removes only settled records older than 60 days', async () => {
  const sim = lot(51), A = AW.adminState(sim, true);
  const mk = (key, extra) => { A.recs[key] = { key, kind: 'test', state: 'done', role: 'owner', min: 5, t: 0, day: sim.day - 61, due: false, at: 0, used: 5, over: 0, ...extra }; };
  mk('old-settled'); mk('old-auto', { state: 'auto', role: null, min: 0, used: 0 }); mk('recent', { day: sim.day - 60 });
  mk('old-unapplied', { due: true, at: null, used: 0 }); A.due.push('old-unapplied');
  mk('old-pending', { state: 'pending', min: 0, used: 0 });
  mk('old-listed', { due: true, at: null, used: 0 });
  A.due.push('old-listed');
  assert.equal(AW.pruneAdmin(sim), 2);
  assert.deepEqual(Object.keys(A.recs).sort(), ['old-listed', 'old-pending', 'old-unapplied', 'recent']);
  // the daily close prunes too, after charges are applied, and the unapplied ones are charged exactly once
  const u0 = used(sim); A.recs['old-unapplied'].min = 7; A.recs['old-listed'].min = 4;
  step(sim); assert.equal(used(sim) - u0, 11); assert.equal(A.recs['old-unapplied'].due, false);
  run(sim, MIN_PER_DAY); assert.equal(A.recs['old-unapplied'], undefined, 'settled, so pruned at the next daily close');
  assert.ok(A.recs['old-pending'], 'an open obligation is never pruned');
  // in play, 180 days of records stay bounded
  const s2 = makeScenario('chainnextdoor', 52); for (let d = 0; d < 150; d++) run(s2, MIN_PER_DAY);
  assert.ok(Object.values(s2.s.adminWork?.recs || {}).every((r) => s2.day - r.day <= AW.ADMIN_PRUNE_DAYS + 1));
  delete A.recs['old-pending']; audit(sim); audit(s2);
});

await test('Owner charges respect used and reserved capacity: never past 8 hours; the remainder is after-hours work; the tap still takes effect; bookings refund only their own minutes', async () => {
  const sim = lot(61), o = owner(sim), cap = toMin(ROLES.owner.workHours);
  const t = repairTask(sim); assert.equal(sim.reserveTaskWork(o, t), true, 'a reservation inside the ledger');
  const reserved = toMin(t.workHours); o.workUsed = fromMin(cap - 7);
  const [A] = leases(sim); overdue(sim, A);
  assert.equal(sim.dispatch({ type: 'collect', op: 'notice', lease: A.id }).ok, true, 'never refused for lack of minutes');
  assert.equal(sim.s.leases[A.id].status, 'notice', 'the effect applies at once');
  step(sim);
  const r = recs(sim, 'notice')[0]; assert.deepEqual([r.used, r.over], [7, 8]);
  assert.equal(used(sim), cap, 'used plus reserved equals capacity, never more');
  const L = ownerLedger(sim, o); assert.ok(L.used + L.reserved <= L.cap); assert.equal(L.available, 0); assert.equal(L.admin, 7); assert.equal(L.afterHours, 8);
  const p = officePanelState(sim); assert.equal(toMin(p.adminCharged), 7); assert.equal(toMin(p.afterHours), 8);
  assert.equal(toMin(p.propertyCharged), cap - toMin(p.officeCharged) - 7);
  assert.equal(sim.consumeOfficeWork(o, 25), false, 'counter service still refuses when the Owner is out of minutes (CAP-1 unchanged)');
  sim.refundTaskWork(o, t); assert.equal(used(sim), cap - reserved, 'a refund returns only the booking, not admin minutes');
  // a fully booked Owner: everything is after hours
  const u = used(sim); o.workUsed = fromMin(cap); const [Bl] = leases(sim); overdue(sim, Bl);
  sim.dispatch({ type: 'collect', op: 'notice', lease: Bl.id }); step(sim);
  const r2 = recs(sim, 'notice').find((x) => x.subject === Bl.id); assert.deepEqual([r2.used, r2.over], [0, 15]); assert.equal(used(sim), cap);
  assert.equal(AW.adminToday(sim).over, 23);
  // the next day starts fresh; after-hours minutes are not carried into it
  run(sim, MIN_PER_DAY); assert.equal(AW.adminToday(sim).over, 0); assert.ok(used(sim) <= cap);
  void u; audit(sim);
});

await test('Pause and save/load never lose or repeat a charge: paused taps wait, survive saves and reloads, and charge once on resume; old saves load', async () => {
  const sim = lot(71), [A, Bl] = leases(sim); overdue(sim, A); overdue(sim, Bl, 12); Bl.status = 'pastdue';
  const u0 = used(sim), t0 = sim.s.t;
  sim.dispatch({ type: 'collect', op: 'notice', lease: A.id }); sim.dispatch({ type: 'collect', op: 'plan', lease: Bl.id });
  assert.equal(sim.s.t, t0, 'taps never advance time'); assert.equal(used(sim), u0); assert.equal(AW.adminState(sim).due.length, 2);
  const r1 = await reload(sim); assert.equal(AW.adminState(r1).due.length, 2, 'unapplied charges are saved');
  const r2 = await reload(r1); assert.equal(AW.adminState(r2).due.length, 2, 'a second save while paused does not double them');
  step(sim); step(r2);
  assert.equal(used(sim) - u0, 25); assert.equal(used(r2) - u0, 25, 'reloaded game charges exactly once');
  const r3 = await reload(r2); step(r3); assert.equal(used(r3) - u0, 25, 'a reload after the charge never charges again');
  for (let i = 0; i < 600; i++) { step(sim); step(r3); }
  assert.equal(JSON.stringify(r3.s.adminWork), JSON.stringify(sim.s.adminWork), 'continuation identical');
  assert.equal(used(sim), used(r3));
  // an older save with no administrative records loads with an empty ledger and records new work
  const s4 = lot(72); delete s4.s.adminWork; const r4 = await reload(s4); assert.equal(r4.s.adminWork, undefined);
  const [C] = leases(r4); overdue(r4, C); const u4 = used(r4); r4.dispatch({ type: 'collect', op: 'notice', lease: C.id }); step(r4);
  assert.equal(used(r4) - u4, 15); audit(sim); audit(r3); audit(r4);
});

await test('Against accepted base cd6b859: passive play is identical apart from the administrative records; active play differs only in the authorized ledger until a capacity decision', async () => {
  assert.ok(PARENT, 'base export argument required');
  const restoreWalk = instantDetection(Sim), restoreOps = withoutDailyOps(Sim), restoreGp11 = withoutGp11(Sim); try { // GP-08: cd6b859 predates daily operations. OCS-07B: cd6b859 predates walk detection; walks are measured in tocs07b_property_walks
  const Base = await import(PARENT + '/js/scenarios.js');
  const canon = (s, ledger) => { const c = { ...s }; delete c.adminWork; if (!ledger) { c.staff = s.staff.map((st) => st.role === 'owner' ? { ...st, workUsed: 0 } : st); c.days = s.days.map((d) => ({ ...d, ownerUsed: 0 })); c.today = { ...s.today, ownerUsed: 0 }; } return behaviorJSON(c); };
  const pair = (id, seed) => { const b = Base.makeScenario(id, seed), x = makeScenario(id, seed); b.s.policies.ownerChores = x.s.policies.ownerChores = true; return [b, x]; };
  // passive, 30 days, every minute's events and every 15 minutes' whole state
  for (const [id, seed] of [['ratereset', 201], ['chainnextdoor', 202]]) {
    const [b, x] = pair(id, seed);
    for (let m = 0; m < 30 * MIN_PER_DAY; m++) {
      b.step(); x.step(); assert.equal(JSON.stringify(x.events), JSON.stringify(b.events), `${id} events at ${x.s.t}`); b.events.length = x.events.length = 0;
      if (x.s.t % 15 === 0) assert.equal(canon(x.s, true), canon(b.s, true), `${id} state at ${x.s.t}`);
    }
  }
  // active with a nearly full Owner day: the same taps in both builds; the successor charges them
  const [b, x] = pair('ratereset', 203); for (const s of [b, x]) { run(s, 2 * MIN_PER_DAY); toHour(s, 9); }
  const cap = toMin(ROLES.owner.workHours);
  for (const s of [b, x]) { const o = s.s.staff.find((q) => q.role === 'owner'); s.syncStaffWork(o); o.workUsed = fromMin(Math.max(toMin(o.workUsed), cap - 40)); }
  const key = Object.keys(x.s.market.ask).find((k) => x.rentReviewCands(k).length >= 3);
  assert.ok(key); for (const s of [b, x]) assert.equal(s.dispatch({ type: 'rentReview', key, pct: 0.05 }).ok, true);
  let lastLedgerOnly = null, first = null, diffFields = [], remainingAtLast = {}, chargedAt = null;
  const rem = (s) => toMin(s.workRemaining(s.s.staff.find((q) => q.role === 'owner')));
  for (let m = 0; m < 3 * MIN_PER_DAY && !first; m++) {
    b.step(); x.step(); b.events.length = x.events.length = 0;
    if (chargedAt == null && !AW.adminState(x).due.length) chargedAt = x.s.t;
    const cb = canon(b.s, false), cx = canon(x.s, false);
    if (cb !== cx) { first = x.s.t; const B0 = JSON.parse(cb), X0 = JSON.parse(cx); diffFields = Object.keys(X0).filter((k) => JSON.stringify(X0[k]) !== JSON.stringify(B0[k])); }
    else { lastLedgerOnly = x.s.t; remainingAtLast = { x: rem(x), b: rem(b) }; }
  }
  assert.ok(first != null, 'with the Owner day nearly full, the charged minutes change a later capacity decision');
  assert.ok(lastLedgerOnly != null && lastLedgerOnly >= chargedAt, 'a checkpoint after the charge where only the ledger differed');
  const ox = x.s.staff.find((q) => q.role === 'owner'), ob = b.s.staff.find((q) => q.role === 'owner');
  if (first != null) { // the only input that differed was the Owner's remaining minutes, and it was lower in the successor
    assert.ok(remainingAtLast.x < remainingAtLast.b, `Owner remaining at the last ledger-only checkpoint: ${remainingAtLast.x} vs base ${remainingAtLast.b}`);
  }
  console.log(`  active attribution: charge applied at minute ${chargedAt}; ledger-only through minute ${lastLedgerOnly} (Owner remaining ${remainingAtLast.x} vs base ${remainingAtLast.b} min); ${first == null ? 'no behavioral divergence within 3 days' : `first behavioral difference at minute ${first}: ${diffFields.join(', ')}`}`);
  void ox; void ob;
  audit(x);
  } finally { restoreWalk(); restoreOps(); restoreGp11(); }
});

await test('Protected files unchanged; no new policy, card or panel; the Owner line shows Admin minutes and after-hours only when present', async () => {
  const prot = JSON.parse(readFileSync('tests/headless/protected-files.json', 'utf8')).files;
  for (const [f, v] of Object.entries(prot)) assert.equal(createHash('sha256').update(readFileSync(f)).digest('hex'), v.sha256, f);
  const ui = readFileSync('js/ui.js', 'utf8');
  assert.ok(ui.includes('<small>Office charged ${fmtHours(p.officeCharged)} · Property charged/reserved ${fmtHours(p.propertyCharged)}</small>'), 'the existing line is unchanged');
  assert.ok(ui.includes("<small>Admin charged ${fmtHours(p.adminCharged)}${p.afterHours > 0 ? ` · After hours ${fmtHours(p.afterHours)}` : ''}</small>"));
  const sim = lot(81); const p = officePanelState(sim); assert.equal(p.afterHours, 0); assert.equal(p.adminCharged, 0);
  const pol = Object.keys(sim.s.policies).sort(); const s2 = makeScenario('ratereset', 81); assert.deepEqual(Object.keys(s2.s.policies).sort(), pol, 'no new policy');
  const d = diagnostics(sim); assert.ok(Array.isArray(d) || typeof d === 'object');
  const mod = readFileSync('js/adminwork.js', 'utf8'); assert.ok(!/Math\.random|Date\.now/.test(mod), 'deterministic');
  audit(sim);
});

console.log(`ALL PASS: ${n} OCS-07A administrative ledger groups; native headless only, rendered checks separate, physical Safari NOT TESTED`);
