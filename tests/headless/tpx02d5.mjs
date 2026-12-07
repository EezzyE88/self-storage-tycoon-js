import assert from 'node:assert/strict';
import {makePublicMaple} from '../../js/maple.js';
import {companyGoals, claimCompanyGoal, recordCareerCrossing, chooseFocus, focusOptions, recordedCredits} from '../../js/companygoals.js';
import {Sim} from '../../js/sim.js';
import {readFileSync} from 'node:fs';
const company = {active:0,props:[{name:'Maple',sim:makePublicMaple()}]};
const prop = company.props[0];
prop.sim.s.tut.done = true;
const board = () => companyGoals(company);
const schedule = readFileSync(new URL('../fixtures/px02d5-rewards.csv',import.meta.url),'utf8').trim().split(/\r?\n/).slice(1);
for (const line of schedule) {
  const [scope,key,target,kind,,,amount] = line.split(',');
  const row = board().rows.find(r => r.id === (scope === 'property' ? key+':0' : key));
  if (Number.isFinite(+target)) assert.equal(row.target,+target);
  assert.equal(row.rewards.find(o => o.kind === kind)?.amount ?? 0,+amount);
}
console.log('PASS complete adopted schedule and targets');
function debt(value,days=0) {
  prop.sim.s.t += days*1440;
  prop.sim.s.loan = {bal:value};
  return board().state;
}
for (const [amount,days] of [[1,10],[4999,9],[5000,0],[5000,6],[1,9]]) {
  debt(amount); assert.equal(debt(0,days).earned['debt-free'],undefined);
}
debt(5000); prop.sim = new Sim(structuredClone(prop.sim.s));
assert.ok(debt(0,7).earned['debt-free']);
assert.ok(claimCompanyGoal(company,'debt-free','marketing'));
assert.equal(claimCompanyGoal(company,'debt-free','service'),false);
assert.equal(recordedCredits(board().state),3000);
const other = makePublicMaple();
other.s.debt = [{bal:3000}];
company.props.push({name:'Second site',sim:other});
delete board().state.earned['debt-free'];
assert.equal(debt(2000).debtEpisode.peak,5000);
assert.equal(debt(0,7).earned['debt-free'],undefined);
other.s.debt = [];
assert.ok(board().state.earned['debt-free']);
assert.equal(claimCompanyGoal(company,'debt-free','construction'),false);
company.props.pop();
console.log('PASS debt episode boundaries, reload and single award');
const state = board().state;
recordCareerCrossing(company,1,4,20000);
assert.equal(state.pendingChapter.tier,4);
state.chapters={4:{...state.pendingChapter,outcome:'none'}};
assert.ok(focusOptions(company,4).some(r=>r.id==='built-50'));
assert.ok(focusOptions(company,4,true).some(r=>r.id==='built-300'));
assert.equal(chooseFocus(company,4,'built-300'),false);
assert.equal(chooseFocus(company,4,'built-300','missing'),false);
assert.ok(chooseFocus(company,4,'built-300','leased'));
assert.equal(state.chapters[4].outcome,'swap');
console.log('PASS jumped chapter and named swap');
recordCareerCrossing(company,4,5,38000);
const summit=structuredClone(state.summit);
assert.equal(summit.awarded,3000);assert.equal(summit.built,null);
state.earned['built-750']=99;
recordCareerCrossing(company,4,5,40000);
assert.deepEqual(state.summit,summit);
prop.sim = new Sim(structuredClone(prop.sim.s));
assert.deepEqual(board().state.summit,summit);
console.log('PASS immutable summit and reload');
console.log('4 PX-02D5 groups passed');
