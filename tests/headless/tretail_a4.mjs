// Office Retail A4 (Rev 1.3 §10, OCS Rev 1 CAP-2..CAP-5, OCS-04..06, OQ-02..08): staffing integration.
// Retail jobs in their own work class with eligibility defined outside the protected economy file; the Clerk serves
// the counter first and takes shop jobs only when nobody waits (keeping progress when called back); the Owner falls
// back; a Porter takes jobs when hired; restock work is bound to the plan it was sized for; the daily supplier call
// takes 10 minutes of a Manager or the Owner (deferred and reported when there is no time); the Owner's day is shown
// as used, booked, available and backlog; the Owner restocking toggle is narrower than Owner chores; the hire preview
// reports measured retail work. Save/reload mid-job is exact and continues identically; manual Pause holds.
// Native Node only; rendered phone checks are separate and physical Safari is not tested.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { Sim, fmtTime } from '../../js/sim.js';
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, OFFICE_HOURS } from '../../js/data.js';
import { makeScenario, SCENARIOS, modeLabel, sandboxName } from '../../js/scenarios.js';
import * as R from '../../js/retail.js';
import { ownerLedger, staffingEvidence, diagnostics } from '../../js/economics.js';
import { shopModalHtml } from '../../js/shopui.js';
import { toMin } from '../../js/worktime.js';
import { instantDetection } from './ocs07b_legacy_shim.mjs';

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
const J = (x) => JSON.stringify(x).replace(/’/g, "'");
const step = (sim) => { sim.step(); sim.events.length = 0; };
const run = (sim, mins, each) => { for (let i = 0; i < mins; i++) { step(sim); each?.(sim); } };
const owner = (sim) => sim.s.staff.find((x) => x.role === 'owner');
const agentOf = (sim, st) => sim.s.agents.find((a) => a.kind === 'staff' && a.sid === st.id);
const usedMin = (sim) => { const o = owner(sim); sim.syncStaffWork(o); return toMin(o.workUsed); };
const retailJobs = (sim) => sim.s.tasks.filter((t) => R.RETAIL_TASKS.includes(t.type));
// A frontage office (Harborview), two days in, with the shop set up and automatic purchasing Off for control.
function lot(seed = 12) {
  const sim = makeScenario('ratereset', seed); run(sim, 2 * MIN_PER_DAY);
  assert.equal(sim.dispatch({ type: 'shop', op: 'setup' }).ok, true); sim.s.shop.auto.on = false; sim.s.cash += 30000;
  return sim;
}
// Test-only stock in the backroom at wholesale cost (accounting stays consistent), displays emptied: a restock job.
function backroomOnly(sim, units = 6) {
  const sh = sim.s.shop;
  for (const f of sh.fx) for (const id of Object.keys(f.alloc)) { const have = f.stock[id] || 0; if (have) { sh.back[id] = (sh.back[id] || 0) + have; f.stock[id] = 0; } }
  for (const id of ['tape', 'lock']) { sh.back[id] = (sh.back[id] || 0) + units; const v = Math.round(units * R.wholesaleC(sim, id)); sh.valC[id] += v; sh.tot.buyC += v; }
}
const toHour = (sim, h) => { while (sim.hour < h || sim.hour >= h + 0.02) step(sim); };
const postJobs = (sim, type = 'retail_restock') => { const m0 = sim.s.t, has = () => sim.s.tasks.filter((t) => t.type === type); while (!has().length && sim.s.t - m0 < 31) step(sim); return has(); };
function freeze(sim) { // nobody else touches the job: no customers arriving at the counter during the probe
  sim.s.visits = []; for (const a of sim.s.agents) if (a.kind === 'cust') a.hidden = true;
}

await test('CAP-3 eligibility: Owner, Porter and Clerk may receive and restock, Tech and Manager may not; data.js is unchanged; A1-A3 jobs migrate', async () => {
  const prot = JSON.parse(readFileSync('tests/headless/protected-files.json', 'utf8')).files['js/data.js'].sha256;
  assert.equal(createHash('sha256').update(readFileSync('js/data.js')).digest('hex'), prot, 'protected economy file unchanged');
  const sim = lot(), t = { type: 'retail_restock', need: 'retail' };
  assert.deepEqual(['owner', 'porter', 'clerk', 'tech', 'manager'].map((r) => sim.roleCan(r, t)), [true, true, true, false, false]);
  assert.equal(sim.roleCan('porter', { type: 'clean', need: 'clean' }), true); assert.equal(sim.roleCan('clerk', { type: 'clean', need: 'clean' }), false, 'no new non-retail work for the Clerk');
  assert.equal(R.retailRoleCan('owner', { type: 'makeready', need: 'retail' }), false, 'only retail job types');
  backroomOnly(sim); const [j] = postJobs(sim); assert.equal(j.need, 'retail'); assert.ok(Array.isArray(j.plan) && j.plan.length, 'the job carries its plan');
  const old = JSON.parse(JSON.stringify(sim.s)); for (const x of old.tasks) if (R.RETAIL_TASKS.includes(x.type)) { x.need = 'clean'; delete x.plan; }
  const b = new Sim(old); assert.ok(b.s.tasks.filter((x) => R.RETAIL_TASKS.includes(x.type)).every((x) => x.need === 'retail'), 'A1-A3 saves: retail jobs move to the retail class');
});

await test('Clerk counter first: takes a shop job only while nobody waits, goes back when a customer waits (progress kept), resumes; one job at a time', async () => {
  const sim = lot(); sim.dispatch({ type: 'hire', role: 'clerk' }); const s = sim.s;
  s.policies.ownerChores = false; // isolate the Clerk
  toHour(sim, 10); freeze(sim); backroomOnly(sim); const [j] = postJobs(sim);
  const clerk = s.staff.find((x) => x.role === 'clerk'), ca = agentOf(sim, clerk);
  run(sim, 6); assert.equal(j.assigned, clerk.id, 'idle Clerk took the job'); assert.equal(ca.task, j.id);
  run(sim, 8); assert.ok(j.prog > 0 || ca.st === 'walk', 'working');
  while (ca.st !== 'work' || !(j.prog > 0)) step(sim);
  const o = owner(sim); sim.syncStaffWork(o); o.workUsed = ROLES.owner.workHours; // the Owner cannot cover the counter
  const p0 = j.prog, cust = { id: sim.id(), kind: 'cust', vt: 'shop', retail: true, ev: 'walkin', need: { tape: 1 }, stops: [{ k: 'office' }], stop: 0, st: 'office', hidden: true, f: 0, x: 1, y: 1, serveT: 0, exp: { office: 0, gate: 0, cart: 0, elev: 0, walk: 0, dirt: 0, dirtN: 0, door: 0 }, recorded: true };
  s.agents.push(cust); s.officeQ.push(cust.id);
  step(sim); assert.equal(ca.task, null, 'Clerk dropped the job for the counter'); assert.equal(j.assigned, null); assert.ok(j.prog >= p0 && j.prog > 0, 'progress kept');
  let k = 0; while (ca.st !== 'office' && k++ < 120) step(sim); assert.equal(ca.st, 'office', 'back at the counter');
  k = 0; while (!(cust.serveT > 0) && k++ < 30) step(sim); assert.equal(cust.serveBy, clerk.id, 'the Clerk serves');
  assert.equal(j.assigned, null, 'no shop job while serving');
  k = 0; while (s.tasks.includes(j) && k++ < 300) step(sim); assert.ok(!s.tasks.includes(j), 'resumed and finished after the customer');
  assert.ok(s.agents.filter((a) => a.kind === 'staff').every((a) => s.tasks.filter((t) => t.assigned === a.sid && !t.queued).length <= 1), 'one job at a time');
  const w = R.retailWorkDays(s.shop, sim.day, 1); assert.ok(w.clerk?.restock > 0 && w.clerk?.checkout > 0, 'measured Clerk work');
});

await test('Owner fallback: the Owner takes shop jobs when nobody else can, leaves fresh jobs to a Clerk on duty for 30 minutes, and to a Porter', async () => {
  { const sim = lot(); toHour(sim, 10); freeze(sim); backroomOnly(sim); const [j] = postJobs(sim); const o = owner(sim);
    let k = 0; while (j.assigned == null && k++ < 60) step(sim); assert.equal(j.assigned, o.id, 'lean: the Owner takes it'); }
  { const sim = lot(); sim.dispatch({ type: 'hire', role: 'clerk' }); toHour(sim, 10); freeze(sim);
    const clerk = sim.s.staff.find((x) => x.role === 'clerk'), s = sim.s, sh = s.shop; // the Clerk is busy receiving a big delivery
    sh.dock.push({ order: 901, t: s.t, lines: { boxM: 200 } }); const v = Math.round(200 * R.wholesaleC(sim, 'boxM')); sh.valC.boxM += v; sh.tot.buyC += v;
    let w = 0; while (!s.tasks.some((t) => t.type === 'retail_receive' && t.assigned === clerk.id) && w++ < 60) step(sim);
    const rcv = s.tasks.find((t) => t.type === 'retail_receive'); assert.equal(rcv.assigned, clerk.id, 'Clerk receiving');
    backroomOnly(sim); const [j] = postJobs(sim); const o = owner(sim), born = j.created;
    while (j.assigned == null && sim.s.t - born < 29) step(sim); assert.equal(j.assigned, null, 'first refusal for the Clerk ');
    let k = 0; while (j.assigned == null && k++ < 40) step(sim); assert.equal(j.assigned, o.id, 'Owner falls back after 30 minutes'); assert.equal(rcv.assigned, clerk.id, 'the Clerk is still receiving'); }
  { const sim = lot(); sim.dispatch({ type: 'hire', role: 'porter' }); toHour(sim, 10); freeze(sim); backroomOnly(sim); const [j] = postJobs(sim);
    const porter = sim.s.staff.find((x) => x.role === 'porter'); let k = 0; while (j.assigned == null && k++ < 60) step(sim);
    assert.equal(j.assigned, porter.id, 'a hired Porter takes the shop job'); }
});

await test('CAP-5 / OCS-06: Owner restocking Off stops only automatic Owner restocking; receiving, manual assignment and staff go on; Owner chores Off stops all automatic Owner jobs', async () => {
  const sim = lot(); toHour(sim, 10); freeze(sim); const s = sim.s, o = owner(sim);
  assert.equal(sim.dispatch({ type: 'shop', op: 'ownerRestock', v: false }).ok, true); assert.equal(s.shop.ownerRestock, false);
  backroomOnly(sim); const [j] = postJobs(sim); run(sim, 90); assert.equal(j.assigned, null, 'no automatic Owner restock');
  s.shop.dock.push({ order: 900, t: s.t, lines: { tape: 36 } }); const v = Math.round(36 * R.wholesaleC(sim, 'tape')); s.shop.valC.tape += v; s.shop.tot.buyC += v;
  let k = 0; while (!s.tasks.some((t) => t.type === 'retail_receive') && k++ < 40) step(sim);
  const rcv = s.tasks.find((t) => t.type === 'retail_receive'); k = 0; while (rcv.assigned == null && k++ < 60) step(sim);
  assert.equal(rcv.assigned, o.id, 'the Owner still receives deliveries');
  const r = sim.dispatch({ type: 'ownerTask', task: j.id }); assert.equal(r.ok, true, r.msg); assert.equal(j.assigned, o.id, 'manual assignment still works');
  const b = lot(); toHour(b, 10); freeze(b); b.s.policies.ownerChores = false; backroomOnly(b); const [j2] = postJobs(b); run(b, 90);
  assert.equal(j2.assigned, null, 'Owner chores Off: no automatic Owner shop job');
  b.dispatch({ type: 'hire', role: 'porter' }); k = 0; while (j2.assigned == null && k++ < 60) step(b);
  assert.equal(j2.assigned, b.s.staff.find((x) => x.role === 'porter').id, 'staff jobs are independent of Owner policies');
  assert.match(shopModalHtml({ shopTab: 'work' }, sim, 'x'), /Owner restocks displays · Off/);
});

await test('OCS-04 bounded restock: a job moves at most the plan its work was sized for; a stale unstarted plan is replaced; stock and money conserved', async () => {
  const sim = lot(); toHour(sim, 10); freeze(sim); const s = sim.s, sh = s.shop; s.policies.ownerChores = false;
  backroomOnly(sim, 4); const [j] = postJobs(sim); const planned = Object.fromEntries(j.plan.map((m) => [m.id + m.fx, m.n]));
  for (const id of ['tape', 'lock']) { sh.back[id] += 20; const v = Math.round(20 * R.wholesaleC(sim, id)); sh.valC[id] += v; sh.tot.buyC += v; } // more arrives meanwhile
  const before = R.LINE_IDS.reduce((a, id) => a + R.displayStock(sh, id), 0);
  assert.equal(sim.dispatch({ type: 'ownerTask', task: j.id }).ok, true); let k = 0; while (s.tasks.includes(j) && k++ < 300) step(sim);
  const moved = R.LINE_IDS.reduce((a, id) => a + R.displayStock(sh, id), 0) - before;
  assert.equal(moved, Object.values(planned).reduce((a, v) => a + v, 0), 'moved exactly the paid plan, not the extra stock');
  assert.deepEqual(R.audit(sim), []);
  // a layout change before work starts withdraws the stale plan; the next job is sized for the new layout
  const [j2] = postJobs(sim); assert.ok(j2 && j2 !== j);
  const fx = sh.fx.find((f) => f.kind === 'peg'); assert.equal(sim.dispatch({ type: 'shop', op: 'alloc', fx: fx.id, line: 'lock', v: 2 }).ok, true);
  assert.ok(!s.tasks.includes(j2), 'stale unstarted plan withdrawn'); const [j3] = postJobs(sim);
  if (j3) for (const m of j3.plan) { const f = sh.fx.find((x) => x.id === m.fx); assert.ok(m.n <= f.alloc[m.id] - (f.stock[m.id] || 0), 'new plan fits the new layout'); }
  assert.deepEqual(R.audit(sim), []);
});

await test('OCS-05 supplier call: 10 Owner minutes only on days an order is placed; a Manager takes it without Owner time; no time defers, reports and retries', async () => {
  const prep = (sim) => { const sh = sim.s.shop; sh.auto.on = true; sh.auto.reserve = 0; for (const id of R.LINE_IDS) sh.auto.lines[id] = { on: id === 'tape', mode: 'fixed', rp: 50, rq: 1 }; };
  const restoreWalk = instantDetection(Sim); try { // OCS-07B: exact supplier-call minutes; the 8 AM walk's minutes are measured in tocs07b_property_walks
  { const sim = lot(); prep(sim); toHour(sim, 7.5); const o = owner(sim); sim.syncStaffWork(o); const u0 = usedMin(sim);
    toHour(sim, 8.05); assert.ok(sim.s.shop.lastRun.order, 'ordered'); assert.equal(usedMin(sim) - u0, 10, 'exactly 10 Owner minutes');
    assert.equal(R.retailWorkDays(sim.s.shop, sim.day, 1).owner.order, 10);
    const d2 = sim.day + 1; while (sim.day < d2 || sim.hour < 8.05) step(sim); assert.equal(sim.s.shop.lastRun.order, null, 'open order: nothing new');
    assert.equal(R.retailWorkDays(sim.s.shop, sim.day, 1).owner?.order || 0, 0, 'no order, no call charged'); }
  { const sim = lot(); prep(sim); sim.dispatch({ type: 'hire', role: 'manager' }); toHour(sim, 7.5); const u0 = usedMin(sim);
    toHour(sim, 8.05); assert.ok(sim.s.shop.lastRun.order); assert.equal(usedMin(sim) - u0, 0, 'no Owner time with a Manager');
    assert.equal(R.retailWorkDays(sim.s.shop, sim.day, 1).manager.order, 10); }
  { const sim = lot(); prep(sim); toHour(sim, 7.5); const o = owner(sim); sim.syncStaffWork(o); o.workUsed = ROLES.owner.workHours - 5 / 60;
    toHour(sim, 8.05); const lr = sim.s.shop.lastRun; assert.equal(lr.order, null); assert.ok(lr.deferred);
    assert.ok(lr.skips.some((k) => /no Owner time/.test(k.why)), 'reason shown'); assert.equal(sim.s.shop.orders.length, 0);
    assert.ok(sim.s.shop.notes.some((x) => /no Owner time for the supplier call/.test(x.msg)));
    sim.dispatch({ type: 'hire', role: 'manager' }); toHour(sim, 9.05); assert.ok(sim.s.shop.lastRun.order, 'retried next hour with eligible time'); }
  } finally { restoreWalk(); }
});

await test('CAP-4 ledger: used + booked + available = 8 h to the minute, backlog is unassigned eligible work, the exhaustion diagnostic names retail', async () => {
  const sim = lot(); toHour(sim, 10); freeze(sim); const s = sim.s, o = owner(sim); s.policies.ownerChores = false;
  backroomOnly(sim); const [j] = postJobs(sim); let L = ownerLedger(sim, o);
  assert.equal(L.used + L.reserved + L.available, 480); assert.ok(L.retailBacklog >= j.total, 'shop job in the backlog');
  assert.equal(sim.dispatch({ type: 'ownerTask', task: j.id }).ok, true); L = ownerLedger(sim, o);
  assert.equal(L.used + L.reserved + L.available, 480); assert.equal(L.reserved, toMin(j.workHours), 'booked, not yet worked'); assert.equal(L.retailBacklog, 0);
  let k = 0; while (s.tasks.includes(j) && k++ < 300) { step(sim); const x = ownerLedger(sim, o); assert.equal(x.used + x.reserved + x.available, 480); assert.ok(x.used >= 0 && x.reserved >= 0 && x.available >= 0); }
  L = ownerLedger(sim, o); assert.equal(L.reserved, 0);
  for (let d = 0; d < 7; d++) s.days.push({ ...s.days.at(-1), day: 900 + d, ownerUsed: 8, workMeasured: true });
  R.recordRetailWork(sim, 'owner', 'checkout', 90);
  assert.ok(diagnostics(sim).some((x) => /Owner capacity exhausted/.test(x.cause) && /retail work \(\d/.test(x.effect)), 'retail named in the diagnostic');
});

await test('CAP-3 hire preview: measured retail work for Porter, Clerk and Manager, matching the work log; no promised savings', async () => {
  const sim = lot(); const sh = sim.s.shop;
  R.recordRetailWork(sim, 'owner', 'checkout', 75); R.recordRetailWork(sim, 'owner', 'receive', 30); R.recordRetailWork(sim, 'owner', 'restock', 15); R.recordRetailWork(sim, 'owner', 'order', 10);
  const P = staffingEvidence(sim, 'porter').evidence, C = staffingEvidence(sim, 'clerk').evidence, M = staffingEvidence(sim, 'manager').evidence;
  assert.match(P, /receiving and restocking in the last 7 days: Owner 45m/); assert.match(C, /1h 15m checkout, 45m receiving and restocking/); assert.match(M, /supplier calls by the Owner in the last 7 days: 10m/);
  for (const e of [P, C, M]) assert.doesNotMatch(e, /will save|saves you|guarantee/i);
  delete sim.s.shop; assert.doesNotMatch(staffingEvidence(sim, 'porter').evidence, /Shop/); sim.s.shop = sh;
});

await test('Save/reload mid-job (a Clerk part way, a deferred supplier call) is exact and continues identically; manual Pause holds', async () => {
  const sim = lot(), sh = sim.s.shop; sh.auto.on = true; sh.auto.reserve = 0; for (const id of R.LINE_IDS) sh.auto.lines[id] = { on: id === 'tape', mode: 'fixed', rp: 50, rq: 1 };
  toHour(sim, 7.5); const o = owner(sim); sim.syncStaffWork(o); o.workUsed = ROLES.owner.workHours - 5 / 60; toHour(sim, 8.05);
  assert.ok(sh.lastRun.deferred, 'supplier call deferred');
  sim.dispatch({ type: 'hire', role: 'clerk' }); toHour(sim, 10); freeze(sim); backroomOnly(sim); const [j] = postJobs(sim);
  let k = 0; while (!(j.prog > 0) && k++ < 120) step(sim); assert.ok(j.prog > 0 && j.prog < 1 && j.assigned != null, 'a job part way');
  const b = await reload(sim); assert.equal(J(b.s), J(sim.s), 'exact');
  for (let i = 0; i < MIN_PER_DAY; i++) { step(sim); step(b); } assert.equal(J(b.s), J(sim.s), 'identical continuation over a day boundary');
  sim.s.speed = 0; const t0 = sim.s.t, before = J(sim.s);
  for (const a of [{ type: 'shop', op: 'ownerRestock', v: false }, { type: 'shop', op: 'ownerRestock', v: true }]) sim.dispatch(a);
  assert.equal(sim.s.t, t0, 'actions take no game time'); assert.equal(J(sim.s), before, 'toggling back and forth leaves the game as it was');
  assert.deepEqual(R.audit(sim), []);
});

console.log(`ALL PASS: ${n} retail A4 groups; native headless only, rendered checks separate, physical Safari NOT TESTED`);
