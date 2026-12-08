import assert from 'node:assert/strict';
import { makePublicMaple } from '../../js/maple.js';
import { recurringPosition, sustainableGrowth } from '../../js/sustainablegrowth.js';
import { outlook } from '../../js/finance.js';

const sim = makePublicMaple();
const before = JSON.stringify(sim.s);
const estimate = recurringPosition(sim);
const schedule = outlook(sim);
assert.equal(estimate.inflow, schedule.inflow);
assert.equal(estimate.costs, schedule.futureCosts);
assert.equal(estimate.available, sim.financialPosition().available);
assert.equal(JSON.stringify(sim.s), before);
assert.ok(estimate.downside < estimate.margin);
console.log('PASS recurring forecast uses existing schedules and reserves without mutation');

sim.s.days.push({ service: 200, marketing: 100 });
const upkeep = recurringPosition(sim);
assert.equal(upkeep.costs, estimate.costs + 300);
assert.equal(upkeep.margin, estimate.margin - 300);
console.log('PASS recent upkeep lowers modeled recurring margin dollar for dollar');

const goals = { rows: [
  { id: 'built-750', target: 750, current: 342 },
  { id: 'leased-750', target: 750, current: 376 },
] };
assert.deepEqual(sustainableGrowth({ props: [1, 2, 3, 4] }, goals, 409), {
  slots: 1, required: 883, capacityGap: 474, builtGap: 408, activeGap: 374, reference: 275, improveOwned: 199,
});
assert.equal(sustainableGrowth({ props: [1, 2, 3] }, goals, 409).improveOwned, 0);
console.log('PASS slot plan distinguishes operating capacity, construction and active lease gaps');

const visit = { unit: 99, accessDeadline: sim.s.t };
const offscreen = sim.s.offscreen || 0;
sim.startVisit({ ...visit, kind: 'access' });
sim.startVisit({ ...visit, kind: 'bigaccess' });
assert.equal(sim.s.offscreen, offscreen + 2);
const packed = new sim.constructor(JSON.parse(JSON.stringify(sim.s)));
assert.equal(packed.s.offscreen, offscreen + 2);
console.log('PASS expired routine visits use existing offscreen accounting and survive current save state');
console.log('ALL PASS: 4 GP-06 groups');
