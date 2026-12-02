import assert from 'node:assert/strict';
import { newState, Sim } from '../../js/sim.js';
import { UI } from '../../js/ui.js';
import { makeSandbox } from '../../js/scenarios.js';
import { openCatalogue, composeScenario } from '../../js/sdk-scenarios.js';
import { fiveFloorLayout } from '../../js/sdk-layout.js';

const cases = [
  { feet: 10, lanes: 'two-way', control: 'compact', price: 3500 },
  { feet: 15, lanes: 'two-way', control: 'two-way', price: 4500 },
  { feet: 30, lanes: 'split', control: 'split', price: 8000 },
];
function yard(cash = 60000) {
  const sim = new Sim(newState({ unified: true, mode: 'sandbox' }));
  sim.s.cash = cash;
  return sim;
}
function gate(sim, { feet, lanes }) {
  const a = { x: 12, y: sim.s.parcel.y1 };
  return { type: 'build', tool: 'gate', a, b: a, gateAxis: 'h', out: [0, 1], gateFeet: feet, lanes };
}
function display(sim) {
  const box = { querySelector: () => null, innerHTML: '' };
  const ui = Object.assign(Object.create(UI.prototype), {
    g: { sim, rend: { setOverlay() {}, setBuildMode() {} } }, tool: 'gate', cat: 'site',
    $: () => box, tutFocus: () => null, sheet: (_, __, html) => html,
    pauseForPopup() {}, resumePopup() {}, currentBlueprintPlan: () => null,
  });
  return { ui, box };
}

for (const row of cases) {
  const { feet, lanes, control, price } = row;
  const sim = yard(price);
  const action = gate(sim, row);
  const before = JSON.stringify(sim.s);
  const quote = sim.plan(action);
  assert.equal(quote.cost, price);
  assert.equal(quote.dur, 480);
  assert.equal(JSON.stringify(sim.s), before);
  const { ui, box } = display(sim);
  ui.secureGateFeet = feet;
  ui.secureLanes = lanes;
  ui.plan = { ...quote, args: action };
  const printed = new Intl.NumberFormat('en-US').format(price);
  assert.match(ui.secureControls(), new RegExp('data-v="' + control + '"[^>]*>[^<]*\\$' + printed));
  ui.renderActionBar();
  assert.ok(box.innerHTML.includes('<div class="cost">$' + printed), box.innerHTML);
  const result = sim.dispatch(action);
  assert.ok(result.ok, result.msg);
  assert.equal(sim.s.cash, 0);
  assert.equal(sim.s.ledger.at(-1).amt, -price);
  assert.equal(sim.s.orders.at(-1).cost, price);
  assert.equal(sim.s.speed, 0);
  const restored = new Sim(JSON.parse(JSON.stringify(sim.s)));
  assert.equal(restored.dispatch({ type: 'cancelOrder', id: result.order }).refund, price);
  assert.equal(restored.s.cash, price);
  const pending = sim.s.orders.at(-1);
  pending.prog = .25;
  sim.s.t += 120;
  assert.equal(sim.cancelRefund(pending).refund, price * .45);
  assert.equal(sim.dispatch({ type: 'cancelOrder', id: result.order }).refund, price * .45);
  assert.equal(sim.s.cash, price * .45);
  const short = yard(price - 1);
  assert.equal(short.dispatch(gate(short, row)).ok, false);
  assert.equal(short.s.cash, price - 1);
  assert.equal(short.s.orders.length, 0);
  console.log('PASS ' + feet + ' ft quote, display, exact charge, cash refusal, saved undo and partial cancellation');
}
const { ui, box } = display(yard());
assert.match(ui.buildSheet(), /\$3,500–\$8,000/);
ui.showHandbook();
assert.match(box.innerHTML, /Entrance Gate<\/b><small>\$3,500–\$8,000/);
for (const lanes of ['in', 'out', 'two-way']) assert.equal(ui.sim.plan(gate(ui.sim, { feet: 15, lanes })).cost, 4500);
const legacy = new Sim(newState({ mode: 'sandbox' }));
assert.equal(legacy.plan(gate(legacy, cases[1])).cost, 4500);
console.log('PASS build catalogue and handbook range, with standard and legacy quotes');

const savedOrder = yard(8000);
const existing = savedOrder.dispatch(gate(savedOrder, cases[2]));
assert.ok(existing.ok);
const oldState = JSON.parse(JSON.stringify(savedOrder.s));
oldState.orders.at(-1).cost = 4500;
oldState.cash = 3500;
oldState.ledger.at(-1).amt = -4500;
const reopened = new Sim(oldState);
assert.equal(reopened.dispatch({ type: 'cancelOrder', id: existing.order }).refund, 4500);
assert.equal(reopened.s.cash, 8000);
console.log('PASS a pre-correction dual gate order is refunded at its stored purchase price');

for (const [id, cash] of Object.entries({ comeback: 1150, ratereset: 2500, campus: 2500, stormseason: 8000, grandopening: 12000, chainnextdoor: 12000 })) {
  const sim = openCatalogue(id, 7);
  assert.equal(sim.s.cash, cash, id);
  assert.ok(sim.objs('gate').length, id);
}
const example = composeScenario({ version:1, layout:fiveFloorLayout(), cash:80000, goals:[{k:'occ',v:.8}] }, 7);
assert.equal(example.s.cash, 80000);
assert.equal(example.occupancy().n, 45);
const sandbox = makeSandbox({ kind: 'business', start: 'empty', cash:35000 }, { unified:true });
for (const row of cases) {
  const quote = sandbox.plan(gate(sandbox, row));
  assert.notEqual(quote.status, 'invalid');
  assert.equal(quote.cost, row.price);
  assert.ok(sandbox.s.cash >= quote.cost);
}
console.log('PASS authored starting balances, prebuilt gates, five-floor scenario opening and business sandbox affordability');
console.log('ALL PASS: Gate pricing correction');
