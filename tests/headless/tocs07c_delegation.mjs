import assert from 'node:assert/strict';
import { makeScenario } from '../../js/scenarios.js';
import { Sim } from '../../js/sim.js';
import { adminAudit, adminBacklog } from '../../js/adminwork.js';
import { staffLedger, staffingEvidence } from '../../js/economics.js';
import { fromMin } from '../../js/worktime.js';

function lot(...roles) {
  const sim = makeScenario(roles.includes('chain') ? 'chainnextdoor' : 'ratereset', 8103);
  sim.s.policies.walk = 'off';
  sim.s.t = 9 * 60 + 20;
  if (sim.s.cash < 50000) sim.s.cash = 50000;
  for (const role of roles.filter(role => role !== 'chain')) assert.ok(sim.dispatch({type:'hire', role}).ok);
  return sim;
}
const staff = (sim, role) => sim.s.staff.find(st => st.role === role);
const repair = sim => {
  const asset = sim.objs('elevator')[0] || sim.objs('gate')[0];
  const task = sim.ensureRepairTask(asset);
  task.pri = 2;
  task.created = sim.s.t - 400;
  return task;
};
{
  const sim = lot('manager'), manager = staff(sim, 'manager'), task = repair(sim);
  sim.syncStaffWork(manager);
  manager.workUsed = fromMin(475);
  sim.managerTick();
  assert.equal(task.vendor, undefined);
  assert.equal(adminBacklog(sim).pending[0].state, 'pending');
  const restored = new Sim(JSON.parse(JSON.stringify(sim.s)));
  restored.s.t += 1440;
  restored.managerTick();
  restored.managerTick();
  const rec = restored.s.adminWork.recs['vendor:' + task.id];
  assert.equal(rec.state, 'cleared');
  assert.equal(rec.ageDays, 1);
  assert.equal(rec.used, 10);
  assert.equal(staffLedger(restored, staff(restored,'manager')).admin, 10);
  assert.equal(staffingEvidence(restored, 'manager').categories.vendor, 10);
  assert.ok(adminAudit(restored).ok);
  console.log('PASS Manager vendor capacity and saved pending-to-cleared work');
}
{
  const sim = lot('manager'), manager = staff(sim,'manager');
  const L = Object.values(sim.s.leases)[0];
  assert.ok(L);
  sim.s.t += 40 * 1440;
  sim.syncStaffWork(manager);
  manager.workUsed = fromMin(480);
  L.status = 'delinquent'; L.dueSince = sim.day - 30;
  sim.rnd = () => 0.99;
  sim.billLease(L, sim.day);
  assert.equal(L.noticeUntil, sim.day + 14);
  const rec = Object.values(sim.s.adminWork.recs).find(r => r.kind === 'notice');
  assert.equal(rec.state,'lapsed');
  assert.equal(rec.min,0);
  assert.ok(adminAudit(sim).ok);
  console.log('PASS Lien notice stays on schedule when delegation lapses');
}
{
  const sim = lot('clerk'), clerk = staff(sim,'clerk');
  const customer = {id:990001,kind:'cust',vt:'prospect',st:'office',serveT:0};
  sim.s.agents.push(customer);
  sim.s.officeQ.push(customer.id);
  sim.serveOffice();
  assert.equal(customer.serveBy,clerk.id);
  assert.equal(staffLedger(sim,clerk).used,25);
  assert.equal(staffingEvidence(sim,'clerk').categories.counter,25);
  sim.serveOffice();
  assert.equal(staffLedger(sim,clerk).used,25);
  console.log('PASS Clerk counter first and exact minutes without duplicate booking');
}
{
  const sim = lot('chain','manager');
  const manager = staff(sim,'manager');
  const corral = sim.objs('corral')[0];
  assert.ok(corral);
  sim.s.carts = [];
  sim.s.policies.managerCarts = false;
  sim.managerTick();
  assert.equal(sim.s.carts.length,0);
  sim.s.policies.managerCarts = true;
  sim.s.policies.managerVendor = false;
  sim.s.policies.managerBands = false;
  sim.managerTick();
  assert.ok(sim.s.carts.length);
  assert.equal(staffLedger(sim,manager).admin,5);
  assert.equal(staffingEvidence(sim,'manager').categories.cart,5);
  sim.managerTick();
  assert.equal(staffLedger(sim,manager).admin,5);
  console.log('PASS Cart policy charges only successful restocking, once');
}
{
  const sim = lot('manager');
  sim.s.t = 8 * 60 - 1;
  sim.s.policies.walk = 'daily';
  sim.s.policies.walker = 'manager';
  for(let i=0;i<300 && !sim.s.walkLog?.length;i++) sim.step();
  const walk = sim.s.walkLog.at(-1);
  assert.equal(walk.who,'manager');
  assert.ok(walk.min>0);
  assert.equal(staffingEvidence(sim,'manager').categories.walks,walk.min);
  assert.equal(staffLedger(sim,staff(sim,'manager')).used,walk.min);
  console.log('PASS Manager inspection accrues real checkpoint minutes to the Manager');
}
console.log('ALL PASS: 5 OCS-07C delegation groups');
