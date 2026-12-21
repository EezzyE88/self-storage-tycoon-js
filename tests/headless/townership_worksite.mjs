import assert from 'node:assert/strict';
import { catalogueStarter } from '../../js/fo1catalogue.js';
import { existingBankRow } from '../../js/flow.js';
import { Sim } from '../../js/sim.js';
import { DRIVE_BUILD_STAGES, driveBuildStage, driveWorksiteParts, localBuildOutcome } from '../../js/worksite.js';

for(const [p,phase] of [[0,0],[.1199,0],[.12,1],[.35,2],[.65,3],[.85,4],[1,4]]){
  assert.equal(driveBuildStage({prog:p}),phase);
  assert.equal(driveBuildStage({prog:p,waiting:true}),0);
}
for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
  const u={x:2,y:3,w:2,h:4,dir:[dx,dz]}, before=JSON.stringify(u);
  const parts=driveWorksiteParts(u); assert.equal(parts.length,5);
  for(const [i,layer] of parts.entries())for(const p of layer){
    assert(p.x-p.w/2>=u.x-1e-8 && p.x+p.w/2<=u.x+u.w+1e-8);
    assert(p.z-p.d/2>=u.y-1e-8 && p.z+p.d/2<=u.y+u.h+1e-8);
    assert(p.y+p.h/2<=DRIVE_BUILD_STAGES[i].top+1e-8);
  }
  const door=parts[4].find(p=>p.mat==='door');
  assert((door.x-(u.x+u.w/2))*dx+(door.z-(u.y+u.h/2))*dz>0);
  assert.equal(JSON.stringify(u),before);
}
console.log('PASS five visual states, waiting precedence, all four door directions and reserved footprints');

const sim=catalogueStarter({kind:'business',start:'starter',cash:60000});sim.joinCompany();sim.ensure();
const args=existingBankRow(sim,{x:13,y:4},'10x10',2);assert(args);
const quote=sim.plan(args),cash=sim.s.cash, result=sim.dispatch({type:'build',...args});assert(result.ok);
const ord=sim.s.orders.find(o=>o.id===result.order), ids=ord.objs.filter(id=>sim.s.objects[id].type==='unit');
assert.equal(ids.length,2);assert.equal(sim.s.cash,cash-quote.cost);
assert.equal(localBuildOutcome(sim,sim.s.objects[ids[0]]),null);
const phases=new Set();for(let i=0;i<ord.dur+5;i++){
  const snap=JSON.stringify(sim.s);
  if(ord.st==='construction'){
    phases.add(driveBuildStage(ord)); driveWorksiteParts(sim.s.objects[ids[0]]);
  }
  assert.equal(JSON.stringify(sim.s),snap);
  sim.step();sim.events.length=0;
}
assert.deepEqual([...phases],[0,1,2,3,4]);
assert(ids.every(id=>sim.s.objects[id].cstate==='operating'));
const newU=sim.s.objects[ids[0]];
assert.equal(localBuildOutcome(sim,newU).record.cost,quote.cost);
assert.equal(localBuildOutcome(sim,newU).leased,0);
assert.equal(localBuildOutcome(sim,newU).ready,2);
assert.equal(localBuildOutcome(sim,sim.objs('unit').find(u=>!u.order)),null);
const lease=sim.signLease(newU,{kind:'online'});
const snap=JSON.stringify(sim.s),outcome=localBuildOutcome(sim,newU);
assert.equal(outcome.leased,1);assert.equal(outcome.rent,lease.rent);assert.equal(outcome.record.rent,lease.rent);assert.equal(outcome.ready,1);
assert.equal(JSON.stringify(sim.s),snap);
const reloaded=new Sim(JSON.parse(snap));reloaded.ensure();
assert.deepEqual(localBuildOutcome(reloaded,reloaded.s.objects[ids[0]]),outcome);
console.log('PASS normal construction, real lease cash, read-only outcome and exact save restoration');
