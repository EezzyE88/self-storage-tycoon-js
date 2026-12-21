import assert from 'node:assert/strict';
import {catalogueStarter} from '../../js/fo1catalogue.js';
import {existingBankRow,traceTo} from '../../js/flow.js';
import {G} from '../../js/data.js';
import {follow,pages} from '../../js/stories.js';
import {Sim} from '../../js/sim.js';

const sim=catalogueStarter({kind:'business',start:'starter',cash:60000});
sim.joinCompany();sim.ensure();
const s=sim.s;
const initial=JSON.stringify(s);
const row=existingBankRow(sim,{x:13,y:4},'10x10',2);
assert(row);assert.equal(row.rotation,3);
assert.equal(sim.plan(row).count,2);
assert.equal(JSON.stringify(s),initial);
assert.equal(existingBankRow(sim,{x:-1,y:-1}),null);
assert.equal(existingBankRow(sim,{x:13,y:4},'bad'),null);
assert.equal(existingBankRow(sim,{x:13,y:4},'10x10',7),null);
const trace=[{x:25,y:16}];traceTo(trace,{x:32,y:16});traceTo(trace,{x:32,y:22});
assert(sim.dispatch({type:'build',tool:'aisle',a:trace[0],b:trace.at(-1),f:0,trace}).ok);
const pending=existingBankRow(sim,{x:28,y:17},'5x5',2);
assert(pending);assert.equal(sim.plan(pending).count,2);
for(const u of sim.plan(pending).units)assert(sim.unitFront(u).every(c=>sim.groundAt(sim.idx(c.x,c.y))===G.ASPHALT));
console.log('PASS existing and pending aisle, pure survey, bounded fit and actual door frontage');

const inquiry=sim.s.cr01;
for(let i=0;i<200000;i++){
  if(inquiry.pending){
    if(!inquiry.pending.prospect.climate&&!sim.returnOptions().length)break;
    const c=s.convos.find(c=>c.key==='cr01');
    if(c)sim.dispatch({type:'convo',id:c.id,i:1});
  }
  sim.step();sim.events.length=0;
}
assert(inquiry.pending&&!inquiry.pending.prospect.climate&&!sim.returnOptions().length,'No natural unmet standard inquiry');
const p=inquiry.pending,a=s.customerAccounts[p.accountId];assert(follow(sim,a.leaseIds[0],true));
let selected;
for(let y=s.parcel.y0;y<=s.parcel.y1&&!selected;y++)for(let x=s.parcel.x0;x<=s.parcel.x1&&!selected;x++)selected=existingBankRow(sim,{x,y},p.prospect.size,1);
assert(selected);
const cash=s.cash, count=s.today.prospects, record=JSON.stringify(p), rng=s.seed, quote=sim.plan(selected);
const result=sim.dispatch({type:'build',...selected,growthRequest:p.id});
assert(result.ok);assert.equal(s.cash,cash-quote.cost);assert.equal(s.today.prospects,count);assert.equal(s.seed,rng);
assert.equal(JSON.stringify(inquiry.pending),record);assert.equal(sim.returnOptions().length,0);
const evt=a.events.at(-1);assert.equal(evt.kind,'capacity_ordered');assert.equal(evt.orderId,result.order);
assert(pages(s,a).some(x=>x.name==='Making room'&&x.text.includes('Not reserved')));
assert(!sim.dispatch({type:'build',...selected,growthRequest:p.id}).ok);
assert.equal(a.events.filter(x=>x.kind==='capacity_ordered').length,1);
const restored=new Sim(JSON.parse(JSON.stringify(s)));restored.ensure();
assert.equal(restored.s.customerAccounts[a.id].bookmark.memory.capacity_ordered.orderId,result.order);
assert.equal(restored.s.cr01.pending.id,p.id);
const units=restored.s.orders.find(o=>o.id===result.order).objs;
for(let i=0;i<1800;i++){restored.step();restored.events.length=0}
assert(units.every(id=>restored.s.objects[id]?.cstate==='operating'));
console.log('PASS natural inquiry day',sim.day,'exact build, no reservation or prospect/RNG change, replay, story and reload, normal opening');
