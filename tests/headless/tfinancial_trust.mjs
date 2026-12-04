// Financial-trust regression: actual cash movement must reconcile to the ledger.
// The HUD uses ledger movement for "today"; estDailyNet remains a separate normalized operating projection.
import assert from 'node:assert/strict';
import { financialTime } from '../../js/finance.js';
import { newState, Sim } from '../../js/sim.js';
import { UI } from '../../js/ui.js';
import { makeScenario } from '../../js/scenarios.js';

let ok = true;
const check = (name, cond, detail = '') => {
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (detail ? ' · ' + detail : ''));
  ok &&= !!cond;
};

const sim = makeScenario('turnaround'), s = sim.s;
const c0 = s.cash, t0 = s.t;
sim.money(-123, 'capex', 'Test construction cash out');
sim.money(47, 'anc', 'Test auction cash in');
const ledgerMove = s.ledger.filter((x) => x.t >= t0).reduce((a, x) => a + x.amt, 0);
check('cash delta reconciles to ledger movement', Math.abs((s.cash - c0) - ledgerMove) < 0.001, (s.cash-c0) + ' vs ' + ledgerMove);

const est = sim.estDailyNet();
check('normalized operating estimate is finite', Number.isFinite(est), String(est));
check('scenario exposes authoritative deadline for calendar', s.scenario && s.scenario.deadline === 150);
check('leases expose billing dates for calendar', Object.values(s.leases).some((L) => Number.isFinite(L.nextBill)));

const dayStart = (sim.day - 1) * 1440;
const today = s.ledger.filter((x) => x.t >= dayStart).reduce((a, x) => a + x.amt, 0);
check('today cash movement is ledger-derived', Math.abs(today - (s.cash - c0)) < 0.001, String(today));

function paymentPlan(nextBill) {
  const state = newState({mode: 'sandbox'});
  state.t = financialTime(50);
  state.finance.lastDay = 50;
  state.unitNumbering.next[0] = 1011;
  state.objects[999] = {id: 999, type: 'unit', name: 'Unit 1010', num: 1010,
    size: '10x10', env: 'std', access: 'drive', x: 5, y: 5, f: 0, w: 2, h: 2,
    dir: [0, 1], cond: 1, cstate: 'operating', lease: 22};
  state.leases[22] = {id: 22, unit: 999, tenant: 77, rent: 187, start: 1,
    nextBill, dueSince: 30, status: 'delinquent', balance: 188, fees: 25};
  state.tenants[77] = {id: 77, name: 'Plan Tenant', lease: 22, sat: .8};
  const model = new Sim(state);
  model.rnd = () => 0;
  const cash = state.cash;
  assert.ok(model.act_collect({op: 'plan', lease: 22}).ok);
  assert.equal(state.cash - cash, 94);
  assert.equal(state.leases[22].fees, 0);
  const ui = Object.create(UI.prototype);
  ui.g = {sim: model};
  const bill = (day, roll = 0) => {
    state.t = financialTime(day);
    model.rnd = () => roll;
    assert.ok(model.financialBatch());
  };
  return {state, model, ui, lease: state.leases[22], bill};
}

{
  const {state, model, ui, lease, bill} = paymentPlan(60);
  const afterDeposit = state.cash;
  const initial = ui.collectionsHtml();
  assert.match(initial, /owes \$94 · balance due Day 64/);
  assert.match(initial, /\$187 rent bills on Day 60.*Projected balance due Day 64: <strong>\$281/);
  bill(60);
  assert.equal(model.owed(lease), 281);
  assert.equal(state.cash, afterDeposit);
  assert.match(ui.collectionsHtml(), /owes \$281 · balance due Day 64/);
  assert.match(ui.collectionsHtml(), /Regular rent still bills during the plan/);
  assert.doesNotMatch(ui.collectionsHtml(), /Projected balance/);
  bill(64);
  assert.equal(model.owed(lease), 0);
  assert.equal(state.cash - afterDeposit, 281);
  assert.deepEqual(state.ledger.filter(entry => entry.cat === 'rent').map(entry => entry.amt), [94, 281]);
  assert.doesNotMatch(ui.collectionsHtml(), /Regular rent still bills/);
  check('payment plan explains $94 to $281, posts no cash, and clears at settlement', true);
}
{
  const {state, ui, lease, bill} = paymentPlan(64);
  const cash = state.cash;
  assert.match(ui.collectionsHtml(), /rent bills on Day 64.*Projected balance due Day 64: <strong>\$281/);
  bill(64);
  assert.equal(lease.status, 'current');
  assert.equal(state.cash - cash, 281);
  check('same-day rent posts before plan settlement', true);
}
{
  const {state, ui, lease, bill} = paymentPlan(65);
  const cash = state.cash;
  assert.doesNotMatch(ui.collectionsHtml(), /Projected balance/);
  bill(64);
  assert.equal(lease.nextBill, 65);
  assert.equal(state.cash - cash, 94);
  check('rent due after the plan is excluded from its projection', true);
}
{
  const {state, model, ui, lease, bill} = paymentPlan(64);
  const cash = state.cash;
  bill(64, .99);
  assert.equal(lease.status, 'delinquent');
  assert.equal(model.owed(lease), 281);
  assert.equal(state.cash, cash);
  assert.doesNotMatch(ui.collectionsHtml(), /Regular rent still bills|Projected balance/);
  check('a broken plan retains the balance and clears the active plan explanation', true);
}

console.log(ok ? 'ALL PASS' : 'SOME FAILED');
if (!ok) process.exitCode = 1;
