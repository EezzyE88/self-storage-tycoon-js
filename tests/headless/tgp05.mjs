import assert from 'node:assert/strict';
import { capacityNeeded, marketReach, scaleWork, shopperReach } from '../../js/careerscale.js';
import { makePublicMaple } from '../../js/maple.js';
import { MARKETS } from '../../js/data.js';
import { companyGoals } from '../../js/companygoals.js';

const site = makePublicMaple();
const stock = [];
site.objs = kind => kind === 'unit' ? stock : [];
const add = (count, size, state = {}) => {
  for (let i = 0; i < count; i++) stock.push({ size, cstate: 'operating', ...state });
};
add(60, '5x10');
add(90, '10x10', { blocked: true });
add(90, '10x10', { cstate: 'construction' });
assert.equal(marketReach(site), null);
add(60, '5x10');
assert.equal(marketReach(site), null, 'tutorial still teaches the local market');
assert.ok(site.dispatch({ type: 'tutSkip' }).ok);
const reach = marketReach(site);
const weights = MARKETS.maple.demand;
assert.equal(reach.units, 120);
assert.ok(reach.factor > 1 && reach.factor < 2);
assert.equal(shopperReach(reach, weights, '10x10'), 1);
assert.equal(shopperReach(reach, weights, '5x10'), reach.factor);
add(600, '5x10');
assert.equal(marketReach(site).factor, 2.9);
site.s.creative = true;
assert.equal(marketReach(site), null);
site.s.creative = false;
console.log('PASS wider reach is accessible-stock, unit-mix, career and market bounded');

const lost = site.s.today.lost;
const prospects = site.s.today.prospects;
const pending = site.s.visits.length;
site.startVisit({ kind: 'prospect', size: '5x10', visitDeadline: site.s.t });
assert.equal(site.s.today.lost, lost + 1);
assert.equal(site.s.today.prospects, prospects + 1);
assert.equal(site.s.mkt.lostLog.at(-1).r, 'approach');
assert.equal(site.s.visits.length, pending, 'expired approach is not retried');
console.log('PASS timed-out drive-up shoppers contribute a distinct approach loss without an unbounded arrival retry');

const t = site.s.t;
const tasks = [
  { need: 'repair_complex', created: t - 2880 },
  { need: 'repair_simple', created: t - 1440 },
  { need: 'makeready', created: t - 1440, unreachable: t },
  { need: 'clean', created: t - 60 },
  { need: 'makeready', created: t - 1440, assigned: 7 },
];
const cash = site.s.cash;
assert.deepEqual(scaleWork(site, { tasks }), [
  { role: 'tech', status: 'missing', count: 2 },
  { role: 'porter', status: 'route', count: 1 },
]);
assert.equal(site.s.cash, cash);
assert.equal(tasks[4].assigned, 7);
console.log('PASS aged backlog distinguishes staffing from access and leaves assignments and accounts alone');

const goals = companyGoals({ active: 0, props: [{ name: 'Maple Street', sim: site }] });
const row = id => goals.rows.find(r => r.id === id);
assert.deepEqual([50, 100, 150, 750].map(n => row('built-' + n).target), [50, 100, 150, 750]);
assert.equal(row('leased-750').target, 750);
assert.equal(capacityNeeded(750, .85), 883);
assert.equal(capacityNeeded(750, .8), 938);
assert.equal(capacityNeeded(750, 0), null);
console.log('PASS vacancy planning preserves separate lease and completed-construction counts');
console.log('ALL PASS: 4 GP-05 groups');
