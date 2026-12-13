import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
import './mg0789_maint_shim.mjs'; // MG-HUB-4: this comparison predates MG-07/08/09 maintenance; only those changes are switched off (proof: tmghub4_shim; feature: tmghub4_maint)
import {useHistoricalDemand} from './gp01_legacy_demand.mjs';
import { behaviorJSON } from './fo1-behavior.mjs';
// CAP-1 minute-accurate office time (OCS Rev 1, approved by the owner Nov 27 2026 with decisions C1-C3).
// One work ledger per worker, charged in whole minutes: an Owner counter service costs its 25 minutes, not a
// 30-minute block. Task durations and their booked blocks are unchanged; capacity, bookings and refunds are exact
// to the minute. The Owner cannot start field work while serving a customer (no simultaneous work).
// Attribution: a candidate run with the pre-CAP-1 accounting restored (tests/headless/cap1_legacy_shim.mjs) must be
// byte-identical to the A1 parent in every mode, so every remaining difference is caused by CAP-1.
// usage: node tests/headless/tcap1_office_minutes.mjs <export of A1 c165ef1, the parent without CAP-1>
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Sim, fmtTime } from '../../js/sim.js';
import { withoutLeaseStart } from './mg01_lease_start_shim.mjs'; withoutLeaseStart(Sim); // MG-HUB-2T: parent comparisons predate the lease start day recorded on move-out closes (tested in tmghub2t_lease)
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, OFFICE_HOURS } from '../../js/data.js';
import { makeScenario, makeSandbox, SCENARIOS, modeLabel, sandboxName } from '../../js/scenarios.js';
import { makeMaple, makeEmptyLot } from '../../js/maple.js';
import { ensureCustomerAccounts } from '../../js/customeraccounts.js';
import { officePanelState } from '../../js/officepanel.js';
import { OFFICE_SERVE_MIN, toMin, fromMin, fmtHours } from '../../js/worktime.js';
import { legacyOfficeAccounting } from './cap1_legacy_shim.mjs';
import { withoutAdminRecords } from './ocs07a_legacy_shim.mjs'; // OCS-07A: automatic 0-minute records are the only delta here
import { instantDetection } from './ocs07b_legacy_shim.mjs'; // OCS-07B: these oracles predate walk detection
import { withoutDailyOps } from './gp08_legacy_shim.mjs';
import { withoutGp11 } from './gp11_legacy_shim.mjs'; // GP-11: parent comparisons predate floor-sensitive pricing and the monthly money review

const PARENT = process.argv[2];
assert.ok(PARENT, 'usage: node tests/headless/tcap1_office_minutes.mjs <export of A1 c165ef1>');
let n = 0; const test = async (name, f) => { await f(); console.log('PASS ' + name); n++; };

function harnessFor(root, mods) {
  const main = readFileSync(root + '/js/main.js', 'utf8');
  const context = vm.createContext({ Sim: mods.Sim, SCENARIOS: mods.SCENARIOS, Audio: class {}, fmtTime: mods.fmtTime, modeLabel: mods.modeLabel, sandboxName: mods.sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, BUILD: { name: 'test' }, localsave: { ok: false }, savearchive: {}, cloud: { ok: false },
    CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, console: { warn() {} } });
  vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', context);
  return (sim) => { const g = context.game; g.sim = sim; g.company = { props: [{ name: 'Lot', sim }], active: 0, feed: [] }; return g; };
}
const here = harnessFor('.', { Sim, SCENARIOS, fmtTime, modeLabel, sandboxName });
const reload = async (sim) => { const g = here(sim); const p = await g.prepareLoad(await g.saveCode()); assert.equal(p.ok, true, p.reason); return p.company.props[p.company.active].sim; };

// A graduated Maple (career) with a third of the units vacant and ready, so prospects come to the counter.
function career(seed = 4242) {
  const sim = makeMaple(seed), s = sim.s;
  Object.assign(s.tut, { on: false, done: true }); s.open = true;
  const leased = sim.objs('unit').filter((u) => u.lease).sort((a, b) => a.id - b.id);
  for (const u of leased.filter((_, i) => i % 3 === 0)) { const L = s.leases[u.lease]; delete s.tenants[L.tenant]; delete s.leases[L.id]; u.lease = null; u.commercial = 'ready'; }
  s.visits = s.visits.filter((v) => !v.tenant || s.tenants[v.tenant]); ensureCustomerAccounts(s);
  sim.rebuild(); return sim;
}
const step = (sim) => { sim.step(); sim.events.length = 0; };
const ownerOf = (sim) => sim.s.staff.find((x) => x.role === 'owner');
const agentOf = (sim, st) => sim.s.agents.find((a) => a.kind === 'staff' && a.sid === st.id);
const usedMin = (sim) => { const o = ownerOf(sim); sim.syncStaffWork(o); return toMin(o.workUsed); };
const officeMin = (sim) => { const o = ownerOf(sim); sim.syncStaffWork(o); return toMin(o.officeUsed); };
const cap = toMin(ROLES.owner.workHours);
const untilServing = (sim, limit = 5 * MIN_PER_DAY) => { for (let i = 0; i < limit; i++) { step(sim); if (sim.ownerServing(ownerOf(sim))) return true; } return false; };
const ownerJob = (sim) => sim.s.tasks.find((t) => !t.assigned && !t.vendor && ROLES.owner.can.includes(t.need) && t.unreachable == null && sim.taskCell(t));
// save text is sanitized (curly apostrophes become straight) on save; compare on that same normalization
const J = (x) => JSON.stringify(x).replace(/\u2019/g, "'");
const oldTaskHours = (mins) => Math.max(0.5, Math.ceil(Math.max(1, mins) / 30) / 2);

await test('OQ-01 charges: whole minutes, no 30-minute minimum; 4-minute and 25-minute charges, combined, exact boundary, refusal', async () => {
  const sim = career(), s = sim.s, o = ownerOf(sim); sim.syncStaffWork(o); o.workUsed = 0; o.officeUsed = 0;
  assert.equal(OFFICE_SERVE_MIN, 25);
  assert.equal(sim.consumeOfficeWork(o, 4), true); assert.equal(usedMin(sim), 4); assert.equal(officeMin(sim), 4, 'a 4-minute charge is 4 minutes, not 30');
  assert.equal(toMin(sim.workRemaining(o)), cap - 4);
  assert.equal(sim.consumeOfficeWork(o), true); assert.equal(usedMin(sim), 29, 'combined 4 + 25 = 29 minutes'); assert.equal(officeMin(sim), 29);
  // exact boundary: 25 minutes left serves one more customer and leaves zero
  o.workUsed = fromMin(cap - 25); o.officeUsed = fromMin(25);
  const ag = agentOf(sim, o); ag.st = 'office'; ag.task = null; ag.queue = [];
  assert.ok(sim.officeServerAgents().some((a) => a.sid === o.id), 'eligible with exactly 25 minutes');
  assert.equal(toMin(officePanelState(sim).remaining), 25, 'Office panel shows the same 25 minutes');
  assert.equal(sim.consumeOfficeWork(o), true); assert.equal(usedMin(sim), cap); assert.equal(toMin(sim.workRemaining(o)), 0);
  // 24 minutes left: refused, nothing charged, not eligible
  o.workUsed = fromMin(cap - 24); const before = [o.workUsed, o.officeUsed];
  assert.equal(sim.consumeOfficeWork(o), false); assert.deepEqual([o.workUsed, o.officeUsed], before, 'refusal charges nothing');
  assert.ok(!sim.officeServerAgents().some((a) => a.sid === o.id), 'not eligible with 24 minutes');
  assert.equal(toMin(officePanelState(sim).remaining), 24);
  // a non-Owner server is never charged
  assert.equal(sim.consumeOfficeWork({ role: 'clerk', id: 99 }), true);
  void s;
});

await test('OQ-01 real counter rentals: every Owner service starts at 25 minutes and charges exactly 25 minutes once', async () => {
  const sim = career(4242), o = ownerOf(sim); let services = 0, prevO = officeMin(sim), prevU = usedMin(sim), day = sim.day;
  const seen = new Set();
  for (let i = 0; i < 8 * MIN_PER_DAY; i++) {
    step(sim);
    if (sim.day !== day) { day = sim.day; prevO = officeMin(sim); prevU = usedMin(sim); continue; }
    const fresh = sim.s.agents.filter((a) => a.serveBy === o.id && a.serveT > 0 && !seen.has(a.id));
    for (const a of fresh) { seen.add(a.id); assert.equal(a.serveT, OFFICE_SERVE_MIN, 'service time is 25 minutes'); }
    const dO = officeMin(sim) - prevO, dU = usedMin(sim) - prevU;
    assert.equal(dO, fresh.length * OFFICE_SERVE_MIN, 'one 25-minute charge per new Owner service, never 30, never twice');
    assert.ok(dU >= dO, 'office minutes are inside the single work ledger');
    services += fresh.length; prevO = officeMin(sim); prevU = usedMin(sim);
    assert.ok(usedMin(sim) <= cap, 'never above capacity');
  }
  assert.ok(services >= 2, `Owner served ${services} customers`);
  assert.ok(sim.s.days.slice(-2).every((d) => toMin(d.ownerOffice) % OFFICE_SERVE_MIN === 0), 'daily office records are whole 25-minute services');
});

await test('OQ-02 no simultaneous work: a forced Owner job during service queues, starts after the service, charged once', async () => {
  const sim = career(4242), o = ownerOf(sim), ag = agentOf(sim, o);
  assert.ok(untilServing(sim), 'Owner serves a customer');
  sim.s.policies.ownerChores = false;
  let t = ownerJob(sim);
  if (!t) { const u = sim.objs('unit').find((x) => !x.lease && x.commercial === 'ready'); u.commercial = 'unready'; sim.addTask({ type: 'makeready', obj: u.id, need: 'makeready', label: 'Prepare ' + u.name, work: 90 }); t = ownerJob(sim); }
  assert.ok(t, 'an Owner-capable job exists');
  const prop = () => usedMin(sim) - officeMin(sim), p0 = prop(), u0 = usedMin(sim), r = sim.dispatch({ type: 'ownerTask', task: t.id, forceOwner: true });
  assert.equal(r.ok, true, r.msg); assert.match(r.msg, /queued/);
  assert.equal(ag.task, null, 'the Owner did not leave the counter'); assert.equal(ag.st, 'office'); assert.equal(t.queued, true);
  assert.equal(usedMin(sim) - u0, toMin(sim.taskHours(t)), 'booking charged once, in its unchanged block');
  while (sim.ownerServing(o)) { step(sim); assert.notEqual(ag.task, t.id, 'no field work while serving'); }
  for (let i = 0; i < 3 && ag.task !== t.id; i++) step(sim);
  assert.equal(ag.task, t.id, 'the job starts right after the service ends');
  assert.equal(prop() - p0, toMin(sim.taskHours(t)), 'starting the queued job charged nothing more (property minutes = one booking)');
});

await test('OQ-02 capacity, bookings and refunds exact to the minute; task durations unchanged; cancel, completion and rollover', async () => {
  const sim = career(9), o = ownerOf(sim); sim.syncStaffWork(o);
  for (const m of [1, 20, 29, 30, 31, 45, 60, 61, 90, 135, 450, 900]) assert.equal(sim.taskHours({ total: m }), oldTaskHours(m), `task ${m} min keeps its booked block`);
  const mk = (mins) => ({ id: 'x' + mins + Math.random(), total: mins, work: mins });
  o.workUsed = 0; o.officeUsed = 0;
  assert.equal(sim.consumeOfficeWork(o), true); // 25 used, 455 left (7h 35m)
  const big = mk(450); assert.equal(sim.reserveTaskWork(o, big), true, '7.5h job fits in 7h 35m');
  assert.equal(usedMin(sim), 475); assert.equal(toMin(sim.workRemaining(o)), 5);
  assert.equal(sim.reserveTaskWork(o, big), true); assert.equal(usedMin(sim), 475, 'booking the same job twice charges once');
  assert.equal(sim.reserveTaskWork(o, mk(30)), false, '5 minutes left refuses a half-hour job (no overbooking)');
  assert.equal(sim.consumeOfficeWork(o), false, '5 minutes left refuses a 25-minute service');
  sim.refundTaskWork(o, big); assert.equal(usedMin(sim), 25, 'cancel refunds exactly the booked minutes'); assert.equal(big.workBooked, null);
  sim.refundTaskWork(o, big); assert.equal(usedMin(sim), 25, 'a second refund does nothing');
  const tooBig = mk(480); assert.equal(sim.reserveTaskWork(o, tooBig), false, '8h job refused with 7h 35m left'); assert.equal(usedMin(sim), 25);
  // rollover: yesterday's booking is not refunded into today, and today starts at zero
  const y = mk(60); assert.equal(sim.reserveTaskWork(o, y), true); assert.equal(usedMin(sim), 85);
  while (sim.day === y.workBookedDay) step(sim);
  assert.equal(usedMin(sim) <= cap, true); const today = usedMin(sim);
  sim.refundTaskWork(o, y); assert.equal(usedMin(sim), today, 'a stale booking refund leaves today untouched');
  // completion: a real Owner job books its block once and is never refunded after completion
  const sim2 = career(4242), o2 = ownerOf(sim2); sim2.s.policies.ownerChores = true;
  let maxU = 0;
  for (let i = 0; i < 4 * MIN_PER_DAY; i++) { step(sim2); const u = usedMin(sim2); maxU = Math.max(maxU, u); assert.ok(u <= cap, 'used never exceeds capacity'); if (sim2.ownerServing(o2)) assert.equal(agentOf(sim2, o2).st, 'office', 'serving Owner stays at the counter'); }
  assert.ok(maxU > 0);
});

await test('OQ-07 save and reload mid-service and mid-task continue identically through the day rollover', async () => {
  const a = career(4242), o = ownerOf(a); a.s.policies.ownerChores = true;
  assert.ok(untilServing(a), 'mid-service');
  let b = await reload(a); assert.equal(J(b.s), J(a.s), 'mid-service reload exact');
  assert.equal(b.ownerServing(ownerOf(b)), true);
  for (let i = 0; i < MIN_PER_DAY + 30; i++) { step(a); step(b); }
  assert.equal(J(b.s), J(a.s), 'continuation identical across rollover');
  const vu = a.objs('unit').find((x) => !x.lease && x.commercial === 'ready'); vu.commercial = 'unready';
  const job = a.addTask({ type: 'makeready', need: 'makeready', obj: vu.id, label: 'Prepare ' + vu.name, work: 90 });
  const jr = a.dispatch({ type: 'ownerTask', task: job.id, forceOwner: true }); assert.equal(jr.ok, true, jr.msg);
  let found = false;
  for (let i = 0; i < 3 * MIN_PER_DAY && !found; i++) { step(a); const g = agentOf(a, o); const t = g && g.task && a.s.tasks.find((x) => x.id === g.task); found = !!(t && t.prog > 0); }
  assert.ok(found, 'mid-task');
  b = await reload(a); assert.equal(J(b.s), J(a.s), 'mid-task reload exact');
  for (let i = 0; i < MIN_PER_DAY; i++) { step(a); step(b); }
  assert.equal(J(b.s), J(a.s));
  assert.ok(toMin(ownerOf(b).workUsed) <= cap);
});

await test('OQ-08 manual Pause: nothing is charged without a game step; reading panels charges nothing', async () => {
  const sim = career(4242); assert.ok(untilServing(sim));
  const snap = JSON.stringify(sim.s);
  for (let i = 0; i < 50; i++) { officePanelState(sim); sim.officeServerAgents(); sim.workRemaining(ownerOf(sim)); }
  assert.equal(JSON.stringify(sim.s), snap, 'paused game unchanged by reads');
  const t = ownerJob(sim);
  if (t) { const u0 = usedMin(sim); sim.dispatch({ type: 'ownerTask', task: t.id, forceOwner: true }); assert.equal(usedMin(sim) - u0, toMin(sim.taskHours(t)), 'a paused command books only its job'); }
});

await test('display: hours with minutes when not on a half hour; established "7.5h" style otherwise', async () => {
  assert.deepEqual([0, 0.5, 7.5, 8].map(fmtHours), ['0h', '0.5h', '7.5h', '8h']);
  assert.deepEqual([fromMin(455), fromMin(25), fromMin(5), fromMin(479), fromMin(61)].map(fmtHours), ['7h 35m', '25m', '5m', '7h 59m', '1h 1m']);
  const sim = career(4242), o = ownerOf(sim); sim.syncStaffWork(o); o.workUsed = fromMin(25); o.officeUsed = fromMin(25);
  const p = officePanelState(sim); assert.equal(fmtHours(p.remaining), '7h 35m'); assert.equal(fmtHours(p.officeCharged), '25m'); assert.equal(fmtHours(p.propertyCharged), '0h');
  const ui = readFileSync('js/ui.js', 'utf8'); assert.ok(!/charges 0\.5h|0\.5h service|costs the Owner 0\.5h/.test(ui), 'no 0.5h service text remains');
  assert.ok(ui.includes('clerk: `Handles office shoppers so those ${OFFICE_SERVE_MIN}-minute services'), 'Clerk hire text is a template, so it shows 25 (rendered check found it literal once)');
});

await test('attribution + no-shop delta: legacy accounting restored is byte-identical to A1 c165ef1 in every mode; CAP-1 deltas listed', async () => {
  const P = { ...(await import(PARENT + '/js/scenarios.js')), ...(await import(PARENT + '/js/maple.js')) };
  const LOCAL = { makeScenario, makeSandbox, makeMaple, makeEmptyLot };
  const careerM = (M) => { const s = M.makeMaple(); s.dispatch({ type: 'tutSkip' }); return s; };
  const MODES = [['Tutorial', (M) => M.makeMaple()], ['Career', careerM], ['Sandbox business', (M) => M.makeSandbox({ start: 'starter', cash: 100000 })],
    ['Free Build', (M) => M.makeSandbox({ kind: 'free', start: 'starter' })], ['Creative lot', (M) => M.makeEmptyLot({ creative: true })],
    ...Object.keys(SCENARIOS).map((id) => ['Scenario ' + id, (M) => M.makeScenario(id, 11)])];
  const run = (mk, M) => { const x = mk(M); if (M === LOCAL) useHistoricalDemand(x); x.s.speed = 1; for (let i = 0; i < 10 * MIN_PER_DAY; i++) { x.step(); x.events.length = 0; } return x; };
  let changed = 0;
  const restoreAdmin = withoutAdminRecords(Sim), restoreWalk = instantDetection(Sim), restoreOps = withoutDailyOps(Sim), restoreGp11 = withoutGp11(Sim); /* GP-08: only the parent comparisons below predate daily operations */ // OCS-07A deltas are measured in tocs07a_admin_ledger
  try { for (const [name, mk] of MODES) {
    const base = run(mk, P);
    const restore = legacyOfficeAccounting(Sim); let legacy; try { legacy = run(mk, LOCAL); } finally { restore(); }
    assert.equal(behaviorJSON(legacy.s), behaviorJSON(base.s), name + ': legacy accounting must equal A1 exactly');
    const cand = run(mk, LOCAL), A = cand.s, B = base.s;
    const keys = Object.keys({ ...A, ...B }).filter((k) => JSON.stringify(A[k]) !== JSON.stringify(B[k]));
    const off = (s) => toMin((s.days || []).reduce((x, d) => x + (d.ownerOffice || 0), 0));
    const used = (s) => toMin((s.days || []).reduce((x, d) => x + (d.ownerUsed || 0), 0));
    const lost = (s) => (s.lost && s.lost.service) || 0, leases = (s) => Object.keys(s.leases || {}).length;
    if (keys.length) changed++;
    console.log(`DELTA ${name}: ${keys.length ? 'differs in ' + keys.join(',') : 'identical'} | Owner office ${off(B)}m -> ${off(A)}m | Owner used ${used(B)}m -> ${used(A)}m | cash ${B.cash.toFixed(2)} -> ${A.cash.toFixed(2)} | leases ${leases(B)} -> ${leases(A)} | lost to service ${lost(B)} -> ${lost(A)}`);
    if (!keys.length) assert.equal(off(A), off(B));
    if (off(B)) assert.equal(off(B) % 30, 0, 'A1 charged 30-minute blocks');
    if (off(A)) assert.equal(off(A) % OFFICE_SERVE_MIN, 0, 'CAP-1 charges 25-minute services');
  } } finally { restoreAdmin(); restoreWalk(); restoreOps(); restoreGp11(); }
  assert.ok(changed >= 1, 'CAP-1 changes at least one mode where the Owner serves');
});

console.log(`ALL PASS: ${n} CAP-1 office minute groups; native headless only, rendered checks separate, physical Safari NOT TESTED`);
