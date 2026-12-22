// Art of Enterprise: cohesive ordinary-play, investment outcomes, customer appreciation,
// manager delegation, multi-property company leadership, and phone-first UI checks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../../js/sim.js';
import { MIN_PER_DAY } from '../../js/data.js';
import { makeCedarCreek } from '../../js/scenarios.js';
import { makeMaple } from '../../js/maple.js';
import { livingBook, renovationCommand, editLivingPlan, livingPhaseQuote, confirmLivingPhase, livingInvestmentSummary, renovationEligibleUnits } from '../../js/livingplan.js';
import { dailyBrief, managerRound, noteServiceIssue, serviceRequestTick, leadershipSummary, validOps } from '../../js/dailyops.js';
import { companyLeadershipDigest } from '../../js/portfolio.js';

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log('PASS ' + name);
}

const step = (sim, mins) => { for (let i = 0; i < mins; i++) sim.step(); };
const toHour = (sim, h) => {
  for (let i = 0; i < MIN_PER_DAY; i++) {
    if (Math.floor(sim.hour) === h && sim.s.t % 60 === 0) break;
    sim.step();
  }
};
const career = (seed = 42) => {
  const sim = makeMaple(seed);
  sim.s.mode = 'career';
  sim.s.tut = { on: false, beat: 0, flags: {}, done: true };
  sim.s.open = true;
  sim.s.cash = 80000;
  return sim;
};

await test('renovation investment summary connects spend to live lease-up, rent lift, and payback (zero RNG)', () => {
  const sim = makeCedarCreek(17);
  sim.s.cash = 15000;
  const eligible = renovationEligibleUnits(sim, 'slate');
  assert.ok(eligible.length >= 1, 'Cedar Creek has eligible vacant unit');
  const target = eligible[0];
  livingBook(sim, true);
  const cmd = renovationCommand(sim, [target.id], 'slate');
  assert.ok(cmd && cmd.type === 'renovate', 'renovationCommand built');
  const add = editLivingPlan(sim, cmd);
  assert.ok(add.ok, add.msg);
  const rev = livingPhaseQuote(sim, 1);
  assert.equal(rev.status, 'valid', rev.reason);
  const conf = confirmLivingPhase(sim, rev.stamp, 1);
  assert.ok(conf.ok, conf.msg);

  const rng0 = sim.s.rngS;
  const beforeStr = JSON.stringify(sim.s);
  const sum0 = livingInvestmentSummary(sim);
  assert.equal(sim.s.rngS, rng0, 'read-only zero RNG');
  assert.equal(JSON.stringify(sim.s), beforeStr, 'read-only zero mutation');
  assert.equal(sum0.renoOrders, 1);
  assert.ok(sum0.renoSpend > 0);
  assert.equal(sum0.renoOperating, 1);
  assert.equal(sum0.renoLeased, 0);
  assert.equal(sum0.liveMonthlyLift, 0);
  assert.ok(sum0.potentialMonthlyLift > 0, 'potential lift tracked before lease');

  // Simulate unit leasing up
  target.lease = 'L-test-1';
  const sum1 = livingInvestmentSummary(sim);
  assert.equal(sum1.renoLeased, 1);
  assert.ok(sum1.liveMonthlyLift > 0, 'live monthly lift updates when leased');
  assert.ok(sum1.estPaybackMonths > 0, 'payback months calculated once leased');

  // Save/load round-trip preserves summary identically
  const reloaded = new Sim(JSON.parse(JSON.stringify(sim.s)));
  const sum2 = livingInvestmentSummary(reloaded);
  assert.deepEqual(sum2, sum1, 'investment summary identical after save/load round-trip');
});

await test('customers visibly appreciate refurbished units on move-in (zero RNG)', () => {
  const sim = career(11);
  const units = sim.objs('unit').filter(u => u.cstate === 'operating' && !u.blocked);
  const uReno = units[0];
  const uPlain = units[1];
  uReno.renovated = true;
  uReno.livingFinish = 'sage';
  uPlain.renovated = false;

  const mkAg = (id, u) => ({ id, kind: 'cust', vt: 'movein', unit: u.id, f: u.f || 0, x: u.x, y: u.y, needCart: false, exp: { gate: 0, walk: 0, cart: 0 } });
  const rng0 = sim.s.rngS;
  sim.s.thoughts.length = 0;
  sim.arriveUnit(mkAg('a1', uReno), uReno);
  assert.equal(sim.s.rngS, rng0, 'move-in appreciation uses zero RNG');
  assert.ok(sim.s.thoughts.some(th => th.kind === 'good' && /refurbished sage finish/i.test(th.text)), 'renovated unit triggers visible move-in appreciation');

  sim.s.thoughts.length = 0;
  sim.arriveUnit(mkAg('a2', uPlain), uPlain);
  assert.ok(!sim.s.thoughts.some(th => /refurbished/i.test(th.text)), 'plain unit does not emit refurbished thought');
});

await test('manager daily round handles overdue prep and routine tenant service requests; leadershipSummary is read-only', () => {
  const sim = career(23);
  step(sim, MIN_PER_DAY);
  assert.ok(sim.dispatch({ type: 'hire', role: 'manager' }).ok);
  step(sim, MIN_PER_DAY);
  toHour(sim, 8);
  const s = sim.s;
  s.tasks.length = 0;
  s.convos.length = 0;
  s.mkt.lostLog = [];
  for (const o of Object.values(s.objects)) if (o.cond != null) o.cond = 1;

  // Create an overdue unprepped unit (waiting >= 1 day, rank 7 in dailyBrief)
  const vac = sim.objs('unit').find(u => !u.lease && u.cstate === 'operating' && !u.blocked)
    || (() => { const u = sim.objs('unit').find(x => x.lease); const L = s.leases[u.lease]; delete s.tenants[L.tenant]; delete s.leases[u.lease]; u.lease = null; return u; })();
  vac.commercial = 'unready';
  const prep = sim.addTask({ type: 'makeready', need: 'makeready', obj: vac.id, label: 'Prepare ' + vac.name, work: 60 });
  prep.created = s.t - MIN_PER_DAY * 2;
  prep.pri = 0;

  // Create a real fixable hallway light fault + tenant service request at 10 AM (between rounds)
  toHour(sim, 10);
  const leased = sim.objs('unit').find(u => u.lease);
  const tn = s.tenants[s.leases[leased.lease].tenant];
  const light = sim.objs('light')[0];
  light.cond = 0.25;
  if (s.ops) s.ops.lastSr = -99;
  noteServiceIssue(sim, { kind: 'cust', tenant: tn.id, unit: leased.id }, { kind: 'bad', complaint: 'dark', f: light.f || 0, x: light.x, y: light.y, location: { obj: leased.id } });
  serviceRequestTick(sim);
  assert.ok(s.convos.some(c => String(c.key).startsWith('sr')), 'service request filed before round');

  const satBefore = tn.sat;
  // Advance to 2 PM scheduled Manager round with prep unassigned and SR waiting
  toHour(sim, 14);
  s.ops.rounds = s.ops.rounds.filter(r => r.key !== `${sim.day}:14`);
  vac.commercial = 'unready';
  if (!s.tasks.includes(prep)) s.tasks.push(prep);
  prep.assigned = null;
  prep.pri = 0;
  light.cond = 0.25;
  if (!s.convos.some(c => String(c.key).startsWith('sr'))) {
    s.ops.lastSr = -99;
    noteServiceIssue(sim, { kind: 'cust', tenant: tn.id, unit: leased.id }, { kind: 'bad', complaint: 'dark', f: light.f || 0, x: light.x, y: light.y, location: { obj: leased.id } });
    serviceRequestTick(sim);
  }
  managerRound(sim);

  assert.equal(prep.pri, 2, 'manager prioritized overdue unit preparation');
  assert.ok(!s.convos.some(c => String(c.key).startsWith('sr')), 'manager triaged routine service request');
  const lightJob = s.tasks.find(t => t.obj === light.id);
  assert.ok(lightJob && lightJob.pri === 2, 'service request repair moved to top priority');
  assert.ok(tn.sat >= satBefore, 'tenant satisfaction preserved/improved by manager triage');
  assert.ok(validOps(s.ops), 'ops state stays strictly validOps-compliant');

  const snap = JSON.stringify(s);
  const lead = leadershipSummary(sim);
  assert.equal(JSON.stringify(s), snap, 'leadershipSummary is read-only');
  assert.equal(lead.mode, 'delegated');
  assert.ok(lead.handledToday.length >= 2, 'handledToday records both delegated actions');
});

await test('companyLeadershipDigest summarizes multi-property oversight and jump target (read-only)', () => {
  const s1 = career(31);
  const s2 = career(32);
  step(s1, MIN_PER_DAY + 600);
  step(s2, MIN_PER_DAY + 600);
  // Make s1 all clear with manager, s2 urgent (failed gate)
  for (const sm of [s1, s2]) {
    sm.s.tasks.length = 0; sm.s.convos.length = 0; sm.s.mkt.lostLog = [];
    for (const L of Object.values(sm.s.leases)) L.status = 'current';
    for (const o of Object.values(sm.s.objects)) if (o.cond != null) o.cond = 1;
  }
  s1.dispatch({ type: 'hire', role: 'manager' });
  const gate2 = s2.objs('gate')[0];
  gate2.cond = 0.1;
  s2.ensureRepairTask(gate2);

  const company = { active: 0, props: [{ name: 'Maple North', sim: s1 }, { name: 'Cedar South', sim: s2 }] };
  const snap1 = JSON.stringify(s1.s), snap2 = JSON.stringify(s2.s);
  const digest = companyLeadershipDigest(company);
  assert.equal(JSON.stringify(s1.s), snap1);
  assert.equal(JSON.stringify(s2.s), snap2);
  assert.equal(digest.n, 2);
  assert.equal(digest.managerLed, 1);
  assert.equal(digest.urgentProps, 1);
  assert.equal(digest.focusIndex, 1);
  assert.equal(digest.focusLabel, 'Cedar South');
});

await test('phone-first UI & CSS wire confirmation fold fix, property pulse, investment performance, and leadership cards', () => {
  const uiSrc = fs.readFileSync(new URL('../../js/ui.js', import.meta.url), 'utf8');
  const cssSrc = fs.readFileSync(new URL('../../css/game.css', import.meta.url), 'utf8');
  assert.ok(uiSrc.includes('living-confirming') && cssSrc.includes('.living-confirm-actions{position:sticky;bottom:0;'), 'sticky confirmation action bar and compact confirming mode present');
  assert.ok(uiSrc.includes('id="propPulse"') && cssSrc.includes('.prop-pulse{'), 'unobtrusive live property pulse pill wired');
  assert.ok(uiSrc.includes('living-inv') && uiSrc.includes('livingInvestmentSummary('), 'investment performance card wired');
  assert.ok(uiSrc.includes('leadership-card') && uiSrc.includes('company-leadership'), 'leadership and portfolio executive cards wired');
  assert.ok(!uiSrc.includes('setPanelView('), 'propPulse handler must not call nonexistent setPanelView');
  assert.ok(uiSrc.includes("(this.panelViews ||= {}).operate = 'Today'"), 'propPulse routes cleanly to Operate Today via panelViews');
});

await test('leadershipSummary reflects open priorities/waiting jobs accurately and only says running smoothly when clear', () => {
  const cc = makeCedarCreek(17);
  const ccLead = leadershipSummary(cc);
  assert.equal(ccLead.mode, 'owner');
  assert.ok(ccLead.attentionCount > 0 || ccLead.waitingJobs > 0, 'Cedar Creek Day 1 has open work');
  assert.ok(!/running smoothly/i.test(ccLead.summary), `Cedar Creek Day 1 must not say running smoothly: ${ccLead.summary}`);

  // Clear all priorities, requests, leases issues, and unassigned tasks -> genuinely smooth
  const clean = career(41);
  clean.s.tasks.length = 0;
  clean.s.convos.length = 0;
  clean.s.mkt.lostLog = [];
  for (const L of Object.values(clean.s.leases)) L.status = 'current';
  for (const o of Object.values(clean.s.objects)) if (o.cond != null) o.cond = 1;
  const smoothOwner = leadershipSummary(clean);
  assert.equal(smoothOwner.attentionCount, 0);
  assert.equal(smoothOwner.waitingJobs, 0);
  assert.match(smoothOwner.summary, /Owner-operated · property running smoothly/);

  clean.dispatch({ type: 'hire', role: 'manager' });
  const smoothMgr = leadershipSummary(clean);
  assert.equal(smoothMgr.mode, 'delegated');
  assert.match(smoothMgr.summary, /Manager on watch · property running smoothly/);
});

console.log(`ALL ${passed} ENTERPRISE CHECKS PASSED`);
