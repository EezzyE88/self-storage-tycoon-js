import assert from 'node:assert/strict';
import { G } from '../../js/data.js';
import { catalogueScenario } from '../../js/fo1catalogue.js';
import { replayFacility } from '../../js/fo1replay.js';
import { laneNear, validSecurity } from '../../js/security.js';
import { Sim } from '../../js/sim.js';
import { overlapArea, vehicleFootprint } from '../../js/vehiclegeometry.js';

const properties = [
  { id: 'stormseason', count: 36, expansion: { x: 34, y: 12 }, areas: [[2, 2, 41, 21], [2, 22, 27, 29], [41, 22, 41, 29]] },
  { id: 'chainnextdoor', count: 59, expansion: { x: 23, y: 7 }, areas: [[2, 2, 41, 18], [2, 19, 2, 24], [20, 19, 41, 29]] },
];
const seeds = [1, 7, 23, 4401];

function replayPurchasedFacility(source, areas) {
  const standardDispatch = Sim.prototype.dispatch;
  // Supply a qualification bankroll and expedite the clock. The build
  // dispatcher still validates, prices, and accepts every action.
  Sim.prototype.dispatch = function (action) {
    if (this.s.creative) {
      this.s.creative = false;
      this.s.cash = 50_000_000;
    }
    const result = standardDispatch.call(this, action);
    const order = this.s.orders.find(order => order.id === result.order);
    if (order?.st === 'construction') this.completeOrder(order);
    return result;
  };
  try {
    return replayFacility(source, { gates: source.objs('gate'), areas });
  } finally {
    Sim.prototype.dispatch = standardDispatch;
  }
}

function traffic(sim) {
  const { s } = sim;
  const result = { completed: 0, visitorCompleted: 0, longestMinutes: 0, simultaneousGateMinutes: 0 };
  let previous = new Map();
  while (sim.day <= 10) {
    const pending = s.scenario.kit.pending;
    if (pending) sim.dispatch({ type: 'scnChoice', ev: pending.id, i: pending.def });
    sim.step();
    sim.events.length = 0;
    const customers = s.agents.filter(agent => agent.kind === 'cust');
    const current = new Map(customers.map(agent => [agent.id, agent.publicVisit]));
    for (const [id, publicVisit] of previous) {
      if (current.has(id)) continue;
      result.completed++;
      if (publicVisit) result.visitorCompleted++;
    }
    previous = current;
    for (const agent of customers) result.longestMinutes = Math.max(result.longestMinutes, s.t - agent.t0);

    const lanes = sim.D.security.lanes;
    const trafficNearGate = lanes.filter(lane =>
      s.vehicles.some(vehicle => laneNear(lane, vehicle.x, vehicle.y, 1.5)));
    if (trafficNearGate.some(lane => lane.direction === 'in') &&
        trafficNearGate.some(lane => lane.direction === 'out')) {
      result.simultaneousGateMinutes++;
    }
    const bodies = s.vehicles.map(vehicle => ({
      hull: vehicleFootprint(vehicle),
      near: lanes.some(lane => laneNear(lane, vehicle.x, vehicle.y)),
    }));
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i], b = bodies[j];
        if (a.near || b.near) {
          assert.ok(overlapArea(a.hull, b.hull) <= 1e-8, `vehicle overlap near gate at ${s.t}`);
        }
      }
    }
  }
  assert.ok(result.completed > 0 && result.longestMinutes < 1440);
  return result;
}

for (const property of properties) {
  const { id, count, expansion } = property;
  let concurrent = 0, publicVisits = 0;
  for (const seed of seeds) {
    const sim = catalogueScenario(id, seed);
    const { s } = sim;
    assert.equal(s.speed, 0, 'starts on manual Pause');
    assert.equal(s.open, true);
    assert.ok(validSecurity(s), id);
    assert.equal(sim.objs('unit').length, count, id);
    assert.ok(sim.objs('unit').every(unit => unit.cstate === 'operating' && !unit.blocked), id);
    assert.deepEqual(sim.openingIssues(), [], id);
    assert.ok(sim.publicVisitorBays(sim.publicOffice()).length > 0, id);
    const result = traffic(sim);
    concurrent += result.simultaneousGateMinutes;
    publicVisits += result.visitorCompleted;
    console.log(JSON.stringify({ id, seed, ...result }));
  }
  assert.ok(concurrent > 0, `${id} concurrent gate approaches`);
  assert.ok(publicVisits > 0, `${id} completed office visits`);

  const sim = catalogueScenario(id, 7);
  const rebuilt = replayPurchasedFacility(sim, property.areas);
  rebuilt.sim.step(); // Advance one minute so ready units commission normally.
  assert.deepEqual(rebuilt.sim.s.secure, sim.s.secure);
  assert.deepEqual(rebuilt.sim.s.ground, sim.s.ground);
  assert.deepEqual(rebuilt.sim.openingIssues(), []);
  assert.ok(rebuilt.sim.dispatch({ type: 'open' }).ok);
  console.log(`PASS ${id} full standard construction replay (${rebuilt.commands.length} actions)`);

  const { x, y } = expansion;
  assert.equal(sim.s.ground[sim.idx(x, y)], G.GRASS);
  assert.equal(sim.s.ground[sim.idx(x, y + 1)], G.ASPHALT);
  const quote = sim.dispatch({
    type: 'build', tool: 'du10x10', a: expansion, b: expansion, rotation: 2,
  });
  assert.ok(quote.ok, quote.msg);
  const order = sim.s.orders.find(order => order.id === quote.order);
  assert.ok(order.cost > 0 && order.st === 'construction');
  while (order.st === 'construction' && sim.day < 14) sim.step();
  assert.equal(order.st, 'done');
  const unit = sim.obj(order.objs[0]);
  assert.deepEqual([unit.x, unit.y, unit.cstate, unit.blocked], [x, y - 1, 'operating', false]);
  assert.deepEqual(sim.openingIssues(), []);
  console.log(`PASS ${id} normal construction and commissioning ($${order.cost})`);
}
