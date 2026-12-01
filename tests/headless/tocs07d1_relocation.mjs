import { cataloguePurchase } from '../../js/fo1catalogue.js';
import { validSecurity } from '../../js/security.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Sim, fmtTime } from '../../js/sim.js';
import { makeMaple } from '../../js/maple.js';
import { makeSandbox, modeLabel, sandboxName } from '../../js/scenarios.js';
import { MARKETS, ROLES, MIN_PER_DAY } from '../../js/data.js';
import { FINANCIAL_MINUTE } from '../../js/finance.js';
import { portfolioCareer } from '../../js/career.js';
import { adminRecord, adminToday } from '../../js/adminwork.js';
import { fromMin, toMin } from '../../js/worktime.js';
import { operations, staffLedger, staffWorkCategories } from '../../js/economics.js';

const src = readFileSync('js/main.js', 'utf8');
function fixture(seed = 42, acquire = true) {
  const ctx = vm.createContext({cataloguePurchase, validSecurity,  Sim, fmtTime, makeMaple, makeSandbox, modeLabel, sandboxName,
    MARKETS, ROLES, MIN_PER_DAY, FINANCIAL_MINUTE, portfolioCareer, Audio: class {}, localsave: {}, savearchive: {}, cloud: {}, console,
    CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape });
  vm.runInContext(src.slice(src.indexOf('const game = {'), src.indexOf('// initial world')) +
    src.slice(src.indexOf('const WORKING_FLOAT'), src.indexOf('// Save codes')) +
    src.slice(src.indexOf('function validState('), src.indexOf('game.rend = createStartupRenderer')) +
    src.slice(src.indexOf('const BG_EVENTS ='), src.indexOf('let last = performance.now()')) +
    '\nglobalThis.game = game; globalThis.step = stepTicks;', ctx);
  const g = ctx.game, a = makeMaple(seed);
  a.s.tut.done = true; a.s.tut.on = false; a.s.mode = 'sandbox'; a.s.cash = 250000; a.s.speed = 0;
  g.sim = a; g.company = { props: [{ name: 'Maple', sim: a }], active: 0, feed: [] };
  g.autosavePaused = () => {};
  g.attach = sim => { g.sim = sim; };
  g.drain = () => { g.sim.events.length = 0; };
  if (acquire) assert.ok(g.acquire('facility', 'maple').ok);
  g.ui = { title: false, renderFeed() {}, toast() {}, setMeta() {} };
  return { g, a, b: g.company.props[1]?.sim, tick: ctx.step };
}
const owner = sim => sim.s.staff.find(st => st.role === 'owner');
const ownerAgent = sim => sim.s.agents.find(a => a.kind === 'staff' && a.role === 'owner');
const used = sim => toMin(owner(sim)?.workUsed);
const json = x => JSON.parse(JSON.stringify(x));

{
  const { g, a, b } = fixture();
  const initial = [a.s.cash, b.s.cash, a.s.t, b.s.t, a.s.seed, b.s.seed];
  assert.ok(owner(a) && ownerAgent(a));
  assert.ok(!owner(b) && !ownerAgent(b));
  assert.deepEqual([...g.facilityPreview().staff], []);
  g.switchProperty(1);
  assert.equal(g.sim, b);
  assert.equal(g.company.ownerSite, 0);
  assert.match(b.act_ownerTask({ task: b.ensureRepairTask(b.objs('gate')[0]).id }).msg, /Work Here/);
  a.syncStaffWork(owner(a)); owner(a).workUsed = fromMin(470);
  for (const k of [1, 0, 1, 0, 1]) {
    assert.ok(g.workHere(k).ok);
    const on = k ? b : a, off = k ? a : b;
    assert.equal(used(on), 470);
    assert.equal(on.workRemaining(owner(on)), fromMin(10));
    assert.ok(ownerAgent(on) && !owner(off) && !ownerAgent(off));
    assert.equal(g.sim, b);
  }
  assert.deepEqual([a.s.cash, b.s.cash, a.s.t, b.s.t, a.s.seed, b.s.seed], initial);
  assert.equal(a.s.speed, 0); assert.equal(b.s.speed, 0);
  assert.ok(g.acquire('parcel', 'blank').ok === false, 'opening cash alone cannot buy a third lot');
  a.s.cash = 250000; g.switchProperty(0);
  assert.ok(g.acquire('parcel', 'blank').ok);
  const c = g.company.props[2].sim;
  assert.equal(c.s.today.ownerLocal.partial, false);
  assert.ok(g.workHere(2).ok);
  assert.ok(owner(c) && !ownerAgent(c) && !owner(b));
  assert.equal(used(c), 470);
  console.log('PASS view independence, operating versus empty acquisitions, repeat moves and one exact 480-minute day');
}
{
  const { g, a, b, tick } = fixture();
  a.s.t = b.s.t = 1439;
  a.syncStaffWork(owner(a)); owner(a).workUsed = fromMin(478);
  adminRecord(b, 'remote-fixture', 'notice', 5);
  assert.equal(used(a), 478);
  a.s.speed = 1;
  tick(1);
  assert.equal(a.s.t, 1440); assert.equal(b.s.t, 1440);
  const r = b.s.adminWork.recs['remote-fixture'];
  assert.equal(r.used, 2); assert.equal(r.over, 3); assert.equal(r.at, 1439);
  assert.equal(a.s.days.at(-1).ownerLocal.minutes, 0);
  assert.equal(b.s.days.at(-1).ownerLocal.minutes, 2);
  assert.equal(b.s.days.at(-1).ownerLocal.afterHours, 3);
  assert.equal(used(a), 0);
  adminRecord(b, 'next-day-fixture', 'notice', 10);
  tick(2);
  assert.equal(used(a), 10);
  assert.equal(adminToday(b).owner, 10);
  assert.equal(a.s.today.ownerLocal.minutes, 0);
  assert.equal(b.s.today.ownerLocal.minutes, 10);
  assert.equal(g.company.ownerSite, 0);
  console.log('PASS paused remote admin is charged once against the company day with legitimate after-hours and correct midnight rollover');
}
{
  const { g, a, b } = fixture();
  const st = owner(a), ag = ownerAgent(a);
  const t = a.ensureRepairTask(a.objs('gate')[0]);
  assert.ok(a.reserveTaskWork(st, t));
  ag.task = t.id; t.assigned = st.id; ag.st = 'work'; ag.wait = t.total;
  const queued = a.addTask({ type: 'clean', need: 'clean', f: 0, x: 10, y: 12, work: 30 });
  assert.ok(a.reserveTaskWork(st, queued)); queued.assigned = st.id; queued.queued = true; ag.queue = [queued.id];
  assert.equal(a.s.today.ownerLocal.minutes, 0);
  for (let i = 0; i < 8; i++) a.updateStaff(ag);
  assert.ok(g.workHere(1).ok);
  assert.equal(used(b), 8);
  assert.equal(t.assigned, null); assert.equal(t.workBooked, null); assert.equal(Math.round(t.prog * t.total), 8);
  assert.equal(queued.assigned, null); assert.equal(queued.workBooked, null);
  assert.ok(g.workHere(0).ok);
  assert.ok(a.reserveTaskWork(owner(a), t));
  const resumed = ownerAgent(a);
  t.assigned = owner(a).id; resumed.task = t.id; resumed.st = 'work'; resumed.wait = t.total - 8;
  for (let i = 0; i < 4; i++) a.updateStaff(resumed);
  assert.equal(staffLedger(a, owner(a)).used, 12);
  assert.ok(g.workHere(1).ok);
  assert.equal(used(b), 12);
  assert.equal(staffWorkCategories(a).owner.repairs, 12);
  assert.equal(a.s.today.ownerLocal.minutes, 12);
  assert.equal(b.s.today.ownerLocal.minutes, 0);
  console.log('PASS partial and queued job interruption keeps progress and charges worked minutes on repeated handoffs');
}
{
  const { g, a, b } = fixture();
  const customer = { id: a.id(), kind: 'cust', vt: 'prospect', st: 'office', serveT: 0 };
  a.s.agents.push(customer); a.s.officeQ.push(customer.id);
  a.serveOffice();
  assert.equal(customer.serveBy, owner(a).id);
  assert.equal(customer.serveT, 25);
  assert.equal(staffLedger(a, owner(a)).reserved, 25);
  assert.equal(a.s.today.ownerLocal.counter, 0);
  for (let i = 0; i < 6; i++) a.updateCustomer(customer);
  assert.ok(g.workHere(1).ok);
  assert.equal(used(b), 6); assert.equal(customer.serveT, 0); assert.equal(customer.serveResume, 19);
  a.serveOffice(); assert.equal(customer.serveT, 0);
  assert.ok(g.workHere(0).ok);
  a.serveOffice(); a.serveOffice();
  assert.equal(customer.serveBy, owner(a).id); assert.equal(customer.serveT, 19); assert.equal(used(a), 25);
  assert.equal(a.s.today.ownerLocal.counter, 6);
  assert.equal(b.s.today.ownerLocal.counter, 0);
  console.log('PASS a partially served customer waits locally and resumes without repeating the full booking');
}
{
  const { g, a, b, tick } = fixture();
  g.switchProperty(1);
  a.convo({ key: 'background-only', text: 'Background request', actions: [{ label: 'OK' }] });
  b.s.speed = 1;
  const t = a.s.t;
  tick(3);
  assert.equal(a.s.t, t + 3); assert.equal(b.s.t, t + 3); assert.equal(a.s.convos[0].key, 'background-only');
  b.s.speed = 0; tick(3); assert.equal(b.s.t, t + 3); assert.equal(a.s.t, t + 3);
  console.log('PASS background cards stay local while both properties tick and manual Pause stops both');
}
{
  const { g, a, b } = fixture();
  g.switchProperty(1);
  a.syncStaffWork(owner(a)); owner(a).workUsed = fromMin(94);
  const prep = await g.prepareLoad(await g.saveCode());
  assert.ok(prep.ok, prep.msg);
  assert.equal(prep.company.active, 1); assert.equal(prep.company.ownerSite, 0);
  assert.equal(used(prep.company.props[0].sim), 94);
  assert.ok(!owner(prep.company.props[1].sim));
  const newSave = JSON.parse(g.saveJSON());
  const old = json(newSave); delete old.ownerSite;
  b.installCompanyOwner(owner(a));
  owner(b).workUsed = fromMin(450);
  old.props[1].s = json(b.s);
  const migrated = await g.prepareLoad(JSON.stringify(old));
  assert.ok(migrated.ok, migrated.msg);
  assert.equal(migrated.company.ownerSite, 1);
  assert.ok(!owner(migrated.company.props[0].sim));
  assert.equal(used(migrated.company.props[1].sim), 480);
  for (const [k, p] of migrated.company.props.entries()) {
    assert.equal(p.sim.s.cash, old.props[k].s.cash);
    assert.deepEqual(json(p.sim.s.leases), old.props[k].s.leases);
    assert.equal(p.sim.s.speed, 0);
  }
  console.log('PASS current save keeps independent Owner location and legacy duplicate-shift migration keeps money and leases');
}
{
  const { g, a, b, tick } = fixture();
  a.s.t = b.s.t = 1439;
  a.s.speed = 1;
  tick(1);
  for (let day = 2; day <= 8; day++) {
    assert.ok(g.workHere(0).ok);
    a.s.t = b.s.t = day * 1440 - 1;
    assert.ok(a.consumeOfficeWork(owner(a), 480));
    assert.ok(g.workHere(1).ok);
    if (day === 4) g.switchProperty(1);
    g.sim.s.speed = 1;
    tick(1);
  }
  assert.equal(operations(a).localHours, 56);
  assert.equal(operations(a).officeHours, 56);
  assert.equal(operations(b).localHours, 0);
  for (const site of [a, b]) {
    const check = site.growthReadiness().checks.find(c => c.label === 'Capacity headroom');
    assert.equal(check.ok, false);
    assert.match(check.detail, /Company Owner capacity exhausted on 7 of 7/);
    assert.match(check.detail, site === a ? /Owner workload here: 56h/ : /Owner workload here: 0h/);
  }
  const save = await g.prepareLoad(await g.saveCode());
  assert.ok(save.ok, save.msg);
  assert.equal(operations(save.company.props[0].sim).localHours, 56);
  assert.equal(operations(save.company.props[1].sim).exhausted, 7);
  const legacy = JSON.parse(g.saveJSON());
  for (const { s } of legacy.props) {
    delete s.ownerWorkObservedFrom;
    delete s.today.ownerLocal;
    for (const d of s.days) { delete d.ownerLocal; delete d.companyOwnerBooked; }
  }
  const migrated = await g.prepareLoad(JSON.stringify(legacy));
  assert.ok(migrated.ok, migrated.msg);
  assert.equal(operations(migrated.company.props[0].sim).workDays.length, 0);
  assert.equal(migrated.company.props[0].sim.s.today.ownerLocal.partial, true);
  console.log('PASS seven-day capacity is shared while workload stays local across moves, midnight, reload and legacy migration');
}
{
  const { g, a, b, tick } = fixture();
  a.s.t = b.s.t = 1438;
  const customer = { id: a.id(), kind: 'cust', vt: 'prospect', st: 'office', serveT: 0, exp: {} };
  a.s.agents.push(customer); a.s.officeQ.push(customer.id);
  a.serveOffice();
  a.s.speed = 1;
  tick(3);
  assert.equal(a.s.days.at(-1).ownerLocal.counter, 1);
  assert.equal(a.s.days.at(-1).companyOwnerBooked, 25);
  assert.equal(a.s.today.ownerLocal.counter, 2);
  assert.equal(used(a), 0);
  assert.ok(g.workHere(1).ok);
  assert.equal(customer.serveResume, 22);
  assert.equal(used(b), 0);
  assert.equal(b.s.today.ownerLocal.counter, 0);
  console.log('PASS midnight splits actual counter work without moving or repeating the original booking');
}
{
  const { a, b, tick } = fixture();
  a.s.t = b.s.t = 1438;
  const st = owner(a), ag = ownerAgent(a);
  const job = a.ensureRepairTask(a.objs('gate')[0]);
  assert.ok(a.reserveTaskWork(st, job));
  ag.task = job.id; job.assigned = st.id; ag.st = 'work'; ag.wait = job.total;
  a.s.speed = 1;
  tick(3);
  assert.equal(a.s.days.at(-1).ownerLocal.minutes, 1);
  assert.equal(a.s.today.ownerLocal.minutes, 2);
  assert.equal(job.workBookedDay, a.day);
  assert.equal(staffLedger(a, st).reserved, job.total - 3);
  assert.equal(b.s.today.ownerLocal.minutes, 0);
  console.log('PASS a task spanning midnight reports actual minutes and reserves only its remaining work');
}
{
  const { g, a } = fixture(42, false);
  a.s.t = 1439;
  const st = owner(a), agent = ownerAgent(a);
  const job = a.addTask({ type: 'clean', need: 'clean', f: 0, x: 10, y: 12, work: 480 });
  assert.ok(a.reserveTaskWork(st, job));
  job.assigned = st.id; job.queued = true; agent.queue = [job.id];
  adminRecord(a, 'first-acquisition-overtime', 'notice', 5);
  assert.equal(staffLedger(a, st).reserved, 480);
  assert.equal(staffLedger(a, st).used, 0);
  a.step();
  assert.equal(job.prog, 0);
  assert.equal(a.s.adminWork.recs['first-acquisition-overtime'].over, 5);
  assert.ok(g.acquire('facility', 'maple').ok);
  const { detail } = a.growthReadiness().checks.find(c => c.label === 'Capacity headroom');
  assert.match(detail, /exhausted on 1 of 1 measured days/);
  assert.match(detail, /regular workload here is unmeasured/);
  assert.match(detail, /after-hours admin here: 5m/);
  assert.equal(a.s.days.at(-1).companyOwnerBooked, 480);
  assert.equal(operations(a).workDays.length, 0);
  assert.equal(a.s.today.ownerLocal.partial, true);
  assert.equal(a.s.speed, 0);

  const old = JSON.parse(g.saveJSON());
  for (const { s } of old.props) delete s.ownerWorkObservedFrom;
  const oldHome = old.props[0].s;
  oldHome.days.at(-1).ownerLocal = { minutes: 480, counter: 0, afterHours: 0, partial: false };
  for (const data of [g.saveJSON(), JSON.stringify(old)]) {
    const loaded = await g.prepareLoad(data);
    assert.ok(loaded.ok, loaded.msg);
    const site = loaded.company.props[0].sim;
    const check = site.growthReadiness().checks.find(c => c.label === 'Capacity headroom');
    assert.match(check.detail, /exhausted on 1 of 1 measured days/);
    assert.match(check.detail, /regular workload here is unmeasured/);
    assert.match(check.detail, /after-hours admin here: 5m/);
    assert.equal(site.s.speed, 0);
  }
  console.log('PASS first acquisition preserves booked capacity and recorded after-hours without reporting queued work as completed, including old saves');
}
console.log('ALL PASS: 10 OCS-07D1 relocation groups');
