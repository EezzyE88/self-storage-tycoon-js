import assert from 'node:assert/strict';
import { sweepElevator } from '../../js/vertical.js';
import { makePublicMaple } from '../../js/maple.js';
import { companyPosition, propertyFacts, reserveSupport, sortOrder } from '../../js/portfolio.js';
import { UI } from '../../js/ui.js';
import { cents } from '../../js/finance.js';

function dispatchTrace(wait, destination = 4) {
  const cart = (id, floor, dest, t) => ({ id, f: floor, elev: 1, elevDest: dest,
    elevT0: t, cart: id, pi: 0, prevSt: 'walk' });
  const oldest = cart(2, 4, 0, -wait);
  const intermediate = cart(3, 2, destination, 0);
  const el = { id: 1, pos: 0, tgt: null, x: 0, y: 0, door: 0, riders: [],
    q: [[], [], [3], [], [2]], cap: 4, trips: 0, servedFloors: [0, 1, 2, 3, 4] };
  const sim = { s: { t: 0, agents: [oldest, intermediate] }, D: { shellAt: [] },
    idx: () => 0, wear: () => {}, cartById: () => null };
  sim.s.objects = {};
  for (; sim.s.t < 180 && [oldest, intermediate].some(a => a.elev); sim.s.t++) {
    sweepElevator(sim, el);
    assert.ok(el.riders.reduce((sum, r) => sum + r.slots, 0) <= el.cap);
  }
  assert.equal(oldest.elev, null);
  assert.equal(intermediate.elev, null);
  return { oldest: oldest.elevWaited, intermediate: intermediate.elevWaited };
}
const opportunistic = dispatchTrace(1);
const priority = dispatchTrace(40);
assert.ok(opportunistic.intermediate < opportunistic.oldest);
assert.ok(priority.oldest - 40 < priority.intermediate);
const overshoot = dispatchTrace(1, 3);
assert.ok(overshoot.intermediate < overshoot.oldest);
console.log('PASS bounded on-the-way pickup and priority protection', JSON.stringify({ opportunistic, priority, intermediateDropoff: overshoot }));

const source = makePublicMaple(1), destination = makePublicMaple(2);
source.s.cash = 9000;
destination.s.cash = 0;
const company = { props: [{ name: 'Source', sim: source }, { name: 'Destination', sim: destination }], active: 0 };
source.s.days = Array.from({length: 30}, () => ({rent: 100, opex: 40, debt: 70}));
destination.s.days = [{rent: 9999}];
const facts = companyPosition(company);
assert.equal(facts.facts[0].op.amt, 1800);
assert.equal(facts.facts[0].op.principal, 2100);
assert.equal(facts.facts[0].op.afterPrincipal, -300);
assert.equal(facts.op.comparable, false);
assert.deepEqual(sortOrder(facts.facts, 'result'), [0, 1]);
console.log('PASS comparable operating windows and recorded principal separated from profit');

const ui = Object.create(UI.prototype);
ui.g = { company, sim: source };
const amount = reserveSupport(...facts.facts);
assert.ok(amount > 0 && amount < 10000);
const review = ui.transferQuote(0, 1, amount, 'reserve');
assert.ok(review.ok);
assert.equal(review.position.cash + review.toCashAfter, facts.cash);
assert.ok(review.position.available >= 0);
assert.equal(ui.transferQuote(0, 1, cents(amount + 0.01), 'reserve').ok, false);
assert.equal(ui.transferQuote(0, 1, amount).ok, false);
destination.s.cash += 5;
assert.equal(ui.transferQuote(0, 1, amount, 'reserve').ok, false);
assert.ok(reserveSupport(propertyFacts(company, 0), propertyFacts(company, 1)) < amount);
console.log('PASS exact reserve transfer sizing and stale quote rejection');
console.log('ALL PASS: 3 GP-03 groups');
