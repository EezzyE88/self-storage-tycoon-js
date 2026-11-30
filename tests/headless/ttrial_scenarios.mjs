import assert from 'node:assert/strict';
import { makeScenario, SCENARIO_CATALOGUE as SCENARIOS } from '../../js/scenarios.js';
import { Sim } from '../../js/sim.js';
import { publicOfficeBays, publicOfficeStaffRoute } from '../../js/mapleaccess.js';

const openings = [
  ['rail', 19, 9, 8000, [7, -1, 8000]],
  ['lantern', 38, 13, 6000, [8, 5, -1]],
  ['night', 17, 12, 4500, [2, 12, 4500]],
];
for (const [id, capacity, occupied, cash, metrics] of openings) {
  const sim = makeScenario(id, 4401);
  const s = sim.s, office = sim.objs('office')[0];
  assert.deepEqual(sim.openingIssues(), []);
  assert.equal(s.open, true);
  assert.equal(s.speed, 0);
  assert.equal(s.t, 420);
  assert.equal(s.cash, cash);
  assert.equal(s.staff.length, 1);
  assert.equal(s.agents.filter((a) => a.kind === 'staff').length, 1);
  assert.equal(s.orders.length, 0);
  assert.equal(s.ledger.length, 0);
  assert.deepEqual(s.finance.cashDays, []);
  assert.equal(s.creative, false);
  assert.equal(sim.instantOn(), false);
  assert.equal(s.carts.length, id === 'lantern' ? 2 : 0);
  assert.deepEqual([sim.occupancy().n, sim.occupancy().occ], [capacity, occupied]);
  assert.equal(publicOfficeBays(sim, office).bays.length, 3);
  assert.equal(publicOfficeStaffRoute(sim, office), true);
  const sidewalk = sim.distField([sim.idx(office.door.x, office.door.y)],
    (i) => sim.pedNbr(i).filter((j) => j < s.W * s.H && s.ground[j] !== 5));
  assert([...sidewalk.keys()].some((i) => Math.floor(i / s.W) === s.parcel.y1 + 1));
  assert.deepEqual(s.scenario.goals.map((g) => sim.metric(g.k)), metrics);
  assert.deepEqual(makeScenario(id, 4401).s, s);
}
console.log('PASS opening inventory, routing, cash, goals and manual Pause on all three trials');

const night = makeScenario('night', 4401);
const goal = night.s.scenario.goals[0];
night.s.scenario.goals = [{ ...goal, v: 2 }];
night.s.scenario.hold = 2;
while (night.mod < 1200) night.step();
assert.equal(night.s.scenario.held, 1);
const restored = new Sim(JSON.parse(JSON.stringify(night.s)));
while (restored.day < 2 || restored.mod < 1199) restored.step();
assert.equal(restored.s.scenario.held, 1);
assert.equal(restored.s.scenario.status, 'active');
restored.step();
assert.equal(restored.s.scenario.held, 2);
assert.equal(restored.s.scenario.status, 'won');
console.log('PASS evening hold persists across reload and advances only at the next 8:00 PM checkpoint');

const rail = makeScenario('rail', 4401);
const replacement = rail.objs('unit').find((u) => u.size === '10x20' && u.lease);
rail.s.scenario.originalUnits = rail.s.scenario.originalUnits.filter((id) => id !== replacement.id);
assert.equal(rail.metric('trialLarge'), 6);
rail.s.scenario.goals = [{ k: 'trialLarge', v: 6 }];
rail.s.scenario.hold = 3;
rail.scenarioCheck(1);
assert.equal(rail.s.scenario.held, 1);
rail.s.scenario.goals[0].v = 7;
rail.scenarioCheck(2);
assert.equal(rail.s.scenario.held, 0);
rail.scenarioCheck(SCENARIOS.rail.deadline + 1);
assert.equal(rail.s.scenario.status, 'lost');
console.log('PASS original inventory restriction, broken streak reset and deadline failure');
