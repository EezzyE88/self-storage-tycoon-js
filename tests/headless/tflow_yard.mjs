import assert from 'node:assert/strict';
import {catalogueStarter} from '../../js/fo1catalogue.js';
import {bankRow,traceTo} from '../../js/flow.js';

const sim=catalogueStarter({kind:'business',start:'starter',cash:60000});
sim.joinCompany();sim.ensure();
const s=sim.s, cash=s.cash, orders=s.orders.length, count=sim.objs('unit').length;
const trace=[{x:25,y:16}];
traceTo(trace,{x:32,y:16});traceTo(trace,{x:32,y:24});traceTo(trace,{x:32,y:22});
assert.equal(trace.length,14);
const build={type:'build',tool:'aisle',a:trace[0],b:trace.at(-1),f:0,trace};
const price=sim.plan(build);
assert.equal(price.count,11);assert.equal(price.cost,495);
assert.equal(price.items.some(c=>c.x===28&&c.y===19),false);
const loop=trace.map(c=>({...c}));
for(const [x,y] of [[33,22],[33,21],[32,21]])traceTo(loop,{x,y});
assert.equal(sim.plan({...build,trace:loop,b:loop.at(-1)}).cost,585);
assert.equal(sim.plan({...build,trace:undefined}).count>price.count,true);
for(const bad of [{trace:[]},{trace:[build.a,build.b]},{trace:[build.a,null]}, {b:build.a},
  {trace:[{x:0,y:0}]},{trace:[{x:25,y:16},{x:25,y:15.5}]},{f:1}]){
  assert.equal(sim.dispatch({...build,...bad}).ok,false);
}
const collision=[build.a];traceTo(collision,{x:22,y:16});traceTo(collision,{x:22,y:8});
assert.equal(sim.dispatch({...build,b:collision.at(-1),trace:collision}).ok,false);
assert.equal(s.orders.length,orders);assert.equal(s.cash,cash);
console.log('PASS rectangle, connected corners, retracing, crossings, invalid and blocked routes');
assert(sim.dispatch(build).ok);
assert.equal(s.cash,cash-price.cost);
assert.equal(sim.plan(build).status,'invalid');
assert.equal(bankRow(sim,trace,{x:32,y:18}),null);
assert.equal(bankRow(sim,trace,{x:5,y:3}),null);
const row=bankRow(sim,trace,{x:28,y:17});
assert.equal(row.rotation,0);
assert.equal(bankRow(sim,trace,{x:28,y:15}).rotation,2);
assert.equal(bankRow(sim,trace,{x:33,y:19}).rotation,3);
const quote=sim.plan(row);assert.equal(quote.count,2);
assert(sim.dispatch({type:'build',...row}).ok);
assert.equal(s.cash,cash-price.cost-quote.cost);
assert.equal(sim.dispatch({type:'build',...row}).ok,false);
assert.equal(s.cash,cash-price.cost-quote.cost);
const units=sim.objs('unit').slice(count);
assert.equal(units.length,2);assert(units.every(u=>u.cstate==='construction'));
for(let i=0;i<1300;i++){sim.step();sim.events.length=0}
assert(units.every(u=>u.cstate==='operating'&&!u.blocked&&['occupied','ready'].includes(u.commercial)));
console.log('PASS orientation, quote and spend, overlap refusal, timed opening',units.map(u=>[u.num,u.commercial]));
