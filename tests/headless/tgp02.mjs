import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { composeScenario } from '../../js/sdk-scenarios.js';
import { fiveFloorLayout } from '../../js/sdk-layout.js';
import { Sim } from '../../js/sim.js';
import { makePublicMaple } from '../../js/maple.js';
import { companyGoals, recordCareerCrossing } from '../../js/companygoals.js';
import { developmentOptions, driveExpansion } from '../../js/reinvestment.js';
import { developmentStages } from '../../js/developmentstages.js';
import { UI } from '../../js/ui.js';

const plan = fiveFloorLayout();
const stagedLayout = { ...plan, commands: plan.commands.filter(a => (a.f || 0) < 3)
  .map(a => a.shellFloors === 5 ? { ...a, shellFloors: 3 } : a) };
const companyOf = sim => ({ props: [{ name: 'Test site', sim }], active: 0 });
const ordinary = (layout, options = {}) => {
  const sim = composeScenario({ version: 1, layout, cash: 100000, goals: [{ k: 'roll', v: 999999 }], ...options }, 4401);
  sim.s.mode = 'sandbox';
  delete sim.s.scenario;
  return sim;
};
const finish = (sim, order, max = 20000) => {
  for (let n = 0; order.st === 'construction' && n < max; n++) {
    sim.step();
    sim.events.length = 0;
  }
  assert.equal(order.st, 'done');
};

const row = makePublicMaple();
Object.assign(row.s.tut, { on: false, done: true });
row.s.t += 30 * 1440;
row.s.finance.observedFrom = row.day - 28;
row.s.cash = 60000;
const rowCompany = companyOf(row);
const size = ['5x5', '5x10', '10x10'].find(size => {
  const units = row.objs('unit').filter(u => u.size === size);
  return units.length >= 3 && units.every(u => u.lease);
});
assert.ok(size);
row.s.mkt.lostLog = Array.from({ length: 18 }, () => ({ d: row.day - 1, sz: size, r: 'noReady' }));
const batch = driveExpansion(row, rowCompany);
assert.ok(batch?.units > 1, 'multiple units through a single native plan');
assert.equal(batch.plan.status, 'valid');
const cash = row.s.cash;
const purchase = row.dispatch({ type: 'build', ...batch.args });
assert.ok(purchase.ok, purchase.msg);
assert.equal(row.s.cash, cash - batch.plan.cost);
assert.equal(row.s.speed, 0);
const count = row.s.orders.length;
const rejected = row.dispatch({ type: 'build', ...batch.args });
assert.equal(rejected.ok, false);
assert.equal(row.s.orders.length, count);
assert.equal(row.s.cash, cash - batch.plan.cost);
const accepted = row.s.orders.find(o => o.id === purchase.order);
finish(row, accepted);
const newUnits = accepted.objs.map(id => row.s.objects[id]).filter(u => u?.type === 'unit');
assert.equal(newUnits.length, batch.units);
assert.ok(newUnits.every(u => u.cstate === 'operating' && u.commercial === 'ready'));
const beforeLeases = row.s.cash;
const rent = newUnits.map(u => row.signLease(u).rent).reduce((sum, amount) => sum + amount, 0);
assert.equal(Math.round((row.s.cash - beforeLeases) * 100), Math.round(rent * 100));
assert.ok(rent > 30 * batch.daily, 'collected first-month rent covers modeled incremental recurring costs in the occupied case');
console.log('RESULT controlled absorption: ' + JSON.stringify({ cost: batch.plan.cost, units: batch.units, rent, monthlyOperatingCost: 30 * batch.daily }));
console.log('PASS ordinary career multi-unit expansion, exact charge and overlapping construction refusal');

let sim = ordinary(stagedLayout);
let company = companyOf(sim);
const shell = sim.objs('shell')[0];
assert.ok(developmentStages(sim, company).floors[0].hold);
assert.match(developmentStages(sim, company).floors[0].hold, /unproven|Lease or restore/);
const copy = sim.verticalPlan(shell.id, { fitout: true, stairs: true });
assert.ok(copy.ok, copy.msg);
const opening = sim.s.cash;
const floor = sim.dispatch({ type: 'verticalUpgrade', ...copy });
assert.ok(floor.ok, floor.msg);
assert.equal(sim.s.cash, opening - copy.cost);
assert.equal(developmentStages(sim, company).floors[0].pending, true);
assert.equal(sim.dispatch({ type: 'verticalUpgrade', ...copy }).ok, false);
assert.equal(sim.s.speed, 0);
sim = new Sim(JSON.parse(JSON.stringify(sim.s)));
company = companyOf(sim);
assert.equal(sim.s.speed, 0);
const active = sim.s.orders.find(o => o.id === floor.order);
finish(sim, active);
const next = sim.verticalPlan(shell.id, { fitout: false, stairs: true });
assert.ok(next.ok, next.msg);
assert.equal(next.f + 1, 5);
assert.ok(next.cost < sim.verticalPlan(shell.id, { fitout: true, stairs: true }).cost);
assert.ok(sim.dispatch({ type: 'verticalUpgrade', ...next }).ok);
finish(sim, sim.s.orders.find(o => o.st === 'construction' && o.vertical));
assert.equal(sim.s.objects[shell.id].floors, 5);
assert.equal(sim.verticalPlan(shell.id).ok, false);
console.log('PASS staged F4 fit-out and F5 structure, handover gate, save restoration and floor limit');

const investmentSite = ordinary(stagedLayout, { inheritedLeases: 24 });
const C = companyOf(investmentSite);
const S = investmentSite.s;
S.t += 31 * 1440;
S.finance.observedFrom = investmentSite.day - 28;
const proposed = investmentSite.verticalPlan(investmentSite.objs('shell')[0].id);
assert.ok(proposed.ok);
const products = [...new Map(proposed.unitCreates.map(u => [u.size + u.env, u])).values()];
for (const u of investmentSite.objs('unit')) if (!u.lease) investmentSite.signLease(u);
S.mkt.lostLog = products.flatMap(u => Array.from({ length: 48 }, () => ({
  d: investmentSite.day - 1, sz: u.size, r: 'noReady', climate: u.env === 'climate',
})));
const initial = JSON.stringify(S);
const supported = developmentStages(investmentSite, C).floors[0];
assert.equal(JSON.stringify(S), initial);
assert.equal(supported.hold, null);
assert.ok(supported.investment.range && supported.investment.lowNet > 0);
assert.equal(supported.position.cash, S.cash - supported.cost);
S.cash = 100;
assert.match(developmentStages(investmentSite, C).floors[0].hold, /reserve/);
S.cash = 100000;
const vacancies = investmentSite.objs('unit').filter(u => u.size === products[0].size && u.env === products[0].env).slice(0, 3);
for (const u of vacancies) { u.lease = null; u.commercial = 'ready'; }
assert.match(developmentStages(investmentSite, C).floors[0].hold, /Lease or restore/);
assert.ok(developmentOptions(investmentSite, C).priority);
console.log('PASS supported modeled contribution, independent reserve hold and excessive matching vacancy');

const large = JSON.parse(readFileSync(new URL('../fixtures/gp02/large-facility.json', import.meta.url)));
const estate = ordinary(large, { inheritedLeases: 167, staff: ['porter', 'porter', 'tech', 'clerk', 'manager'], cash: 40000 });
const upper = estate.objs('unit').find(u => u.f >= 2);
const building = estate.D.shellAt[estate.idx(upper.x, upper.y)];
const lifts = estate.objs('elevator').filter(e => estate.D.shellAt[estate.idx(e.x, e.y)] === building);
assert.ok(lifts.length >= 2);
lifts[0].cond = 0.1;
lifts[1].avgWait = 9;
assert.equal(estate.elevatorFactor(upper), 0.9);
lifts[1].extensionDrain = true;
assert.equal(estate.elevatorFactor(upper), 0.55);
assert.match(developmentStages(estate, companyOf(estate)).checks.map(c => c.text).join(' '), /freight route/);
console.log('PASS working freight redundancy governs upper-floor service and surfaces a live constraint');

const outcomes = [];
for (const demand of [1, 1.6]) {
  const site = ordinary(large, { inheritedLeases: 167, staff: ['porter', 'porter', 'tech', 'clerk', 'manager'], cash: 40000, demand });
  const start = site.s.cash, peaks = { gates: 0, freight: 0 }, initialLeases = site.occupancy().occ;
  for (let t = 0; t < 10 * 1440; t++) {
    site.step();
    if (t % 15 === 0) {
      peaks.gates = Math.max(peaks.gates, ...site.objs('gate').map(g => site.gateQueue(g.id).length));
      for (const e of site.objs('elevator')) {
        peaks.freight = Math.max(peaks.freight, e.q.flat().length);
        assert.ok(e.riders.reduce((n, r) => n + r.slots, 0) <= e.cap);
      }
    }
    site.events.length = 0;
  }
  assert.ok(site.s.cash > 0);
  assert.ok(site.objs('elevator').some(e => e.trips > 0));
  assert.ok(site.s.days.reduce((n, d) => n + d.prospects, 0) > 0);
  const o = site.occupancy();
  outcomes.push({ demand, capacity: o.n, initialLeases, leases: o.occ, cashChange: Math.round(site.s.cash - start),
    prospects: site.s.days.reduce((n, d) => n + d.prospects, 0), peaks, operations: developmentStages(site, companyOf(site)).checks.map(c => c.text) });
}
assert.ok(outcomes[1].prospects > outcomes[0].prospects);
console.log('PASS 185-unit ordinary and elevated-demand operating trials ' + JSON.stringify(outcomes));

const M = makePublicMaple();
Object.assign(M.s.tut, { on: false, done: true });
const magnate = companyOf(M);
recordCareerCrossing(magnate, 4, 5, 22000);
const prior = JSON.stringify(M.s.companyGoals.summit);
const modal = { innerHTML: '' };
const ui = Object.create(UI.prototype);
ui.g = { sim: M, company: magnate, refreshCompanyGoals: () => companyGoals(magnate) };
ui.$ = () => modal;
ui.pauseForPopup = () => {};
ui.showChapter(5);
assert.match(modal.innerHTML, /Units built · 0\/50/);
assert.match(modal.innerHTML, /Active leases · \d+\/150/);
assert.match(modal.innerHTML, /data-v="Develop this property"/);
assert.match(modal.innerHTML, /data-a="chapterCapital"/);
const calls = [];
ui.g.audio = {unlock() {}};
Object.assign(ui, {closeModal() {}, select() {}, setTab(...args) { calls.push(args); }, renderSheet() {}});
ui.onClick({target: {closest: () => ({dataset: {a: 'chapterCapital'}})}});
assert.equal(ui.panelViews.growth, 'Portfolio');
assert.deepEqual(calls, [['growth', true]]);
assert.equal(JSON.stringify(M.s.companyGoals.summit), prior);
console.log('PASS Magnate guidance links to next existing ambitions and preserves the immutable summit');
console.log('ALL PASS: 6 GP-02 groups');
