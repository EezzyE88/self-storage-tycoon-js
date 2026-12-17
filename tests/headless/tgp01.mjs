import assert from 'node:assert/strict';
import {makePublicMaple} from '../../js/maple.js';
import {Sim} from '../../js/sim.js';
import {UI} from '../../js/ui.js';
import {portfolioCareer} from '../../js/career.js';
import {claimCompanyGoal, companyGoals, focusOptions, recordCareerCrossing, spendCompanyGoalCredit} from '../../js/companygoals.js';
import {cents, termPayments} from '../../js/finance.js';

function graduated() {
  const sim = makePublicMaple();
  Object.assign(sim.s.tut, {done: true, on: false});
  return sim;
}
const career = graduated();
career.rentRoll = () => 10000;
const sandbox = graduated();
sandbox.s.mode = 'sandbox';
const scenario = graduated();
scenario.s.scenario = {id: 'turnaround'};
const creative = graduated();
creative.s.creative = true;
for (const sim of [sandbox, scenario, creative, makePublicMaple()]) {
  sim.rentRoll = () => 10000;
  assert.equal(sim.gpCareer(), false);
  assert.equal(sim.loanTerms('acquisition').months, 60);
  assert.equal(sim.dispatch({type: 'borrow', amt: 5000, purpose: 'acquisition'}).ok, false);
}
sandbox.s.companyGoalTracking = true;
assert.equal(sandbox.gpCareer(), true, 'acquired property in a graduated career');
assert.equal(career.loanTerms().months, 60);
assert.deepEqual(career.loanTerms('acquisition'), {rate: 0.075, months: 120});
career.s.coTier = 3;
assert.deepEqual(career.loanTerms('acquisition'), {rate: 0.065, months: 120});
console.log('PASS loan scope, ordinary term and earned rates');

const cash = career.s.cash;
const modal = {innerHTML: ''};
const ui = Object.create(UI.prototype);
Object.assign(ui, {
  g: {sim: career}, $: () => modal, pauseForPopup() {}, toast() {},
  do: action => career.dispatch(action), closeModal() { this.termLoanReview = null; },
  renderSheet() {}, renderActionBar() {},
});
const purpose = 'acquisition';
for (const amt of [5000.5, 5500, career.loanLimit(purpose) + 5000]) {
  assert.equal(ui.termLoanQuote(amt, purpose).ok, false);
  assert.equal(career.dispatch({type: 'borrow', amt, purpose}).ok, false);
}
ui.showTermLoanReview(25000, purpose);
assert.match(modal.innerHTML, /120 months/);
assert.match(modal.innerHTML, /Total interest if held to term/);
assert.equal(career.s.cash, cash);
career.s.coTier = 2;
ui.confirmTermLoanReview();
assert.equal(career.s.debt.length, 0, 'changed quote requires a fresh confirmation');
const quote = ui.termLoanReview.quote;
ui.confirmTermLoanReview();
ui.confirmTermLoanReview();
assert.equal(career.s.cash, cash + quote.amount);
assert.equal(career.s.debt.length, 1);
assert.equal(career.s.speed, 0);
assert.equal(career.s.ledger.at(-1).cat, 'loan');
const loan = career.s.debt[0];
assert.equal(loan.pmt, quote.payment);
assert.equal(loan.next, quote.firstDay);
assert.equal(loan.months, 120);
console.log('PASS acquisition review, changed quote, single confirmation and cash posting');

const schedule = termPayments(career, loan.next, loan.next + 119 * 30);
assert.equal(schedule.length, 120);
assert.equal(schedule[55].interest, 98.83, 'exact half-cent rounds up at installment 56');
assert.equal(cents(schedule.reduce((sum, entry) => sum + entry.principal, 0)), quote.amount);
assert.equal(cents(schedule.reduce((sum, entry) => sum + entry.interest, 0)), quote.interest);
const opening = career.s.cash;
let paid = 0;
let sim = career;
for (const payment of schedule) {
  if (paid === 119) sim = new Sim(JSON.parse(JSON.stringify(sim.s)));
  const before = sim.s.cash;
  sim.debtService(payment.day);
  assert.equal(cents(before - sim.s.cash), payment.amount);
  assert.deepEqual(sim.s.ledger.slice(-2).map(e => e.cat), ['interest', 'debt']);
  paid++;
}
assert.equal(sim.s.debt.length, 0);
assert.equal(cents(opening - sim.s.cash), cents(quote.amount + quote.interest));
assert.equal(sim.s.speed, 0);
console.log('PASS forecast matches all cash payments, principal and interest; final settlement after reload');

for (const [amount, count, qualified] of [[4000, 1, 2], [8000, 2, 3], [14000, 3, 4], [22000, 4, 5]]) {
  const props = Array.from({length: count}, (_, index) => ({sim: {s: {}, rentRoll: () => index ? 0 : amount}}));
  assert.equal(portfolioCareer(props).qualified.n, qualified);
  props[0].sim.rentRoll = () => amount - 0.01;
  assert.equal(portfolioCareer(props).qualified.n, qualified - 1);
  props[0].sim.s.coTier = qualified;
  assert.equal(portfolioCareer(props).target.n, qualified);
}
// A retained 750 record survives downsizing even when the 5×5 goal is still open.
{
  const c = {props:[{name:'Summit',sim:graduated()}],active:0};
  const v = companyGoals(c);
  for (const r of v.rows) if (/^(built|leased)-[0-9]+$/.test(r.id)) v.state.earned[r.id] = 1;
  const board = companyGoals(c);
  assert.equal(board.resolvePin('built').id,'built-750');
  assert.equal(board.resolvePin('leased').id,'leased-750');
  assert.ok(!focusOptions(c,5).some(r => r.id === 'built-small'));
  assert.ok(focusOptions(c,5,true).some(r => r.id === 'built-small'));
}
const maple = graduated();
const company = {props: [{name: 'Maple', sim: maple}], active: 0};
assert.ok(focusOptions(company, 4).some(row => row.id === 'built-50'));
for (let count = 1; count <= 100; count++) {
  const id = maple.id();
  const unit = {id, type: 'unit', size: '5x5', cstate: 'operating', companyBuilt: true};
  maple.s.objects[id] = unit;
  maple.D.byType.unit.push(unit);
  if (count === 49 || count === 99) assert.equal(claimCompanyGoal(company, 'built-' + (count + 1), 'construction'), false);
  if (count === 50 || count === 100) {
    assert.equal(claimCompanyGoal(company, 'built-' + count, 'marketing'), false);
    assert.equal(claimCompanyGoal(company, 'built-' + count, 'construction'), true);
    assert.equal(claimCompanyGoal(company, 'built-' + count, 'construction'), false);
  }
}
assert.equal(maple.s.companyGoalCredits.construction, 3000);
assert.ok(focusOptions(company, 5).some(row => row.id === 'built-150'));
assert.ok(companyGoals(company).rows.every(row => !['leased-50', 'leased-100'].includes(row.id)));
const beforeReward = maple.s.cash;
spendCompanyGoalCredit(maple, 'marketing', 500);
assert.equal(maple.s.cash, beforeReward);
spendCompanyGoalCredit(maple, 'construction', 500);
assert.equal(maple.s.cash, beforeReward + 500);
assert.equal(maple.s.ledger.at(-1).cat, 'goal_reward');
recordCareerCrossing(company, 4, 5, 22000);
const summit = JSON.stringify(companyGoals(company).state.summit);
recordCareerCrossing(company, 4, 5, 25000);
assert.equal(JSON.stringify(companyGoals(company).state.summit), summit);
console.log('PASS career thresholds, monotonic tiers, separate typed milestones and immutable summit');

function demand(sim) {
  let generated = 0;
  sim.schedule = () => generated++;
  for (let day = 1; day <= 100; day++) sim.genProspects(day, 1);
  return generated;
}
const settled = graduated();
settled.s.mode = 'sandbox';
const matched = graduated();
assert.ok(demand(matched) > demand(settled), 'career demand improves in matched Maple simulation');
const a = graduated(), b = graduated();
for (const site of [a, b]) site.s.opts = {...site.s.opts, competition: false};
b.s.mode = 'sandbox';
assert.equal(demand(a), demand(b), 'competition-disabled play retains existing demand');
console.log('PASS graduated Maple settled demand and unchanged competition-disabled behavior');
console.log('5 GP-01 groups passed');
