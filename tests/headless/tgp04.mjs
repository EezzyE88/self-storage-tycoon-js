import assert from 'node:assert/strict';
import { makePublicMaple } from '../../js/maple.js';
import { companyGoals } from '../../js/companygoals.js';
import { companyPosition, transferableSurplus } from '../../js/portfolio.js';
import { cents } from '../../js/finance.js';
import { UI } from '../../js/ui.js';

const a = makePublicMaple(), b = makePublicMaple(2);
a.dispatch({ type:'tutSkip' });
b.dispatch({ type:'tutSkip' });
// Small separate accounts reproduce the funding gap without pretending this is earned cash.
a.s.cash = 6000;
b.s.cash = 3000;
a.s.finance.accrued.opex = 123.45;
const C = { active:0, props:[{name:'Maple',sim:a},{name:'Highway',sim:b}] };
const ui = Object.create(UI.prototype);
const input = { valueAsNumber: 872.43, reportValidity: () => true };
const modal = { innerHTML:'', querySelector: () => ({scrollTop:0}), querySelectorAll: () => [] };
const starting = [a.s.cash,b.s.cash];
let posted=0;
Object.assign(ui, {
  g:{ sim:a, company:C, refreshCompanyGoals:() => companyGoals(C), transfer(from,to,amount) {
    assert.deepEqual([from,to],[0,1]);
    a.money(-amount,'other','Transfer to Highway');
    b.money(amount,'other','Transfer from Maple');
    posted++;
    return {ok:true};
  } },
  $: id => id === 'transferAmount' ? input : modal,
  pauseForPopup() {}, closeModal() {}, toast() {}, renderSheet() {},
});

const max = transferableSurplus(a);
assert.ok(max>input.valueAsNumber && max<10000);
assert.ok(ui.transferQuote(0,1,max,'surplus').ok);
for (const invalid of [max+0.01, 1.001, 0, -1, NaN]) assert.equal(ui.transferQuote(0,1,invalid,'surplus').ok,false);
assert.equal(ui.transferQuote(0,1,input.valueAsNumber).ok,false);
ui.showSurplusTransfer(0,1);
assert.match(modal.innerHTML,/Amount to transfer/);
ui.reviewSurplusTransfer();
assert.deepEqual([a.s.cash,b.s.cash],starting);
const token=ui.transferReview.token;
ui.confirmTransferReview(token);
ui.confirmTransferReview(token);
assert.equal(posted,1);
assert.deepEqual([cents(a.s.cash),cents(b.s.cash)],[5127.57,3872.43]);
assert.equal(cents(a.s.cash+b.s.cash),9000);
assert.equal(a.s.finance.accrued.opex,123.45);
assert.ok(a.financialPosition().available>=0);
console.log('PASS surplus limit, cent precision, reviewed transfer and exact cash conservation');

ui.showTransferReview(0,1,500,'surplus');
a.s.finance.accrued.opex+=1;
const stale=ui.transferReview.token;
ui.confirmTransferReview(stale);
ui.confirmTransferReview(stale);
assert.equal(posted,1);
assert.notEqual(ui.transferReview.token,stale);
ui.showSurplusTransfer(0,1);
C.props[1]={name:'Other lot',sim:makePublicMaple(3)};
ui.reviewSurplusTransfer();
assert.equal(ui.transferInput,null);
assert.equal(posted,1);
console.log('PASS stale financial reviews and replaced recipient are rejected');

C.props[1]={name:'Highway',sim:b};
const P=companyPosition(C);
assert.match(ui.acquisitionFundsHtml({price:10000},{funding:P.facts[0],position:P}),/Highway · .* surplus/);
assert.match(ui.acquisitionFundsHtml({price:10000},{funding:P.facts[0],position:P}),/View Highway/);
ui.showCompanyGoals();
assert.match(modal.innerHTML,/750 ambitions.*0 units built.*active leases/);
assert.equal(companyGoals(C).rows.find(row=>row.id==='built-50').earned,null);
assert.equal(companyGoals(C).rows.find(row=>row.id==='built-100').rewards[0].amount,2000);
assert.equal(companyGoals(C).rows.find(row=>row.id==='built-150').rewards[0].amount,3000);
console.log('PASS acquisition funding context and distinct construction and lease ambitions');
console.log('ALL PASS: 3 GP-04 groups');
