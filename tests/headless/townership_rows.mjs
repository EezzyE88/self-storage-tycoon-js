import assert from 'node:assert/strict';
import {catalogueStarter} from '../../js/fo1catalogue.js';
import {bankRow,traceTo} from '../../js/flow.js';

const sim=catalogueStarter({kind:'business',start:'starter',cash:60000});
sim.joinCompany();sim.ensure();
const s=sim.s, cash=s.cash, orders=s.orders.length, count=sim.objs('unit').length;
const trace=[{x:25,y:16}];
traceTo(trace,{x:32,y:16});
traceTo(trace,{x:32,y:22});
const lane={type:'build',tool:'aisle',a:trace[0],b:trace.at(-1),f:0,trace};
assert(sim.dispatch(lane).ok);
let balance=s.cash;
for(const [size,x,y,rotation,n] of [
  ['5x10',28,17,0,1],['5x5',29,17,0,2],['10x10',28,15,2,2],['10x20',33,19,3,1]
]){
  const row=bankRow(sim,trace,{x,y},size,n);
  assert.equal(row.rotation,rotation);
  const quote=sim.plan(row);
  assert.equal(quote.count,n);
  assert.equal(s.cash,balance);
  assert(sim.dispatch({type:'build',...row}).ok);
  balance-=quote.cost;
  assert.equal(s.cash,balance);
  assert.equal(bankRow(sim,trace,{x,y},size,n),null);
}
assert.equal(bankRow(sim,trace,{x:31,y:17},'5x5',7),null);
const restored=new sim.constructor(JSON.parse(JSON.stringify(s)));
restored.ensure();
assert.equal(restored.s.cash,balance);
assert.deepEqual(restored.objs("unit").slice(count).map(u=>[u.id,u.size,u.cstate]),sim.objs("unit").slice(count).map(u=>[u.id,u.size,u.cstate]));
const units=sim.objs('unit').slice(count);
assert.deepEqual(units.map(u=>u.size),['5x10','5x5','5x5','10x10','10x10','10x20']);
assert(units.every(u=>u.cstate==='construction'));
for(let i=0;i<1800;i++){sim.step();sim.events.length=0}
assert(units.every(u=>u.cstate==='operating'&&!u.blocked&&['occupied','ready'].includes(u.commercial)));
console.log('PASS mixed frontage, caps, exact charges, collisions and opening',units.map(u=>u.commercial));
