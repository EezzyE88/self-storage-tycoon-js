import assert from 'node:assert/strict';
import { fiveFloorLayout, replayLayout } from '../../js/sdk-layout.js';
import { composeScenario, simulateScenario } from '../../js/sdk-scenarios.js';
import { Sim } from '../../js/sim.js';
import { tickVertical } from '../../js/vertical.js';

const layout = fiveFloorLayout();
const spec = {version:1,layout,name:'Five-floor storage',cash:80000,goals:[{k:'occ',v:.8}],deadline:90};
const {sim,report}=replayLayout(layout);
assert.equal(sim.objs('shell')[0].floors,5);
assert.equal(sim.s.floorModelVersion,1);
assert.deepEqual(report.tower.levels,[13,8,8,8,8]);
assert.deepEqual(report.openingIssues,[]);
assert.deepEqual(report.blocked,[]);
assert.deepEqual(sim.objs('elevator')[0].servedFloors,[0,1,2,3,4]);
assert.deepEqual(sim.objs('stairs')[0].servedFloors,[0,1,2,3,4]);
assert.deepEqual(sim.D.power.shed,[]);
assert.equal(Object.values(sim.D.hvac)[0].load,24);
for (const floors of [1,2,3,4]) {
  const commands=layout.commands.filter(a=>a.shellFloors!==5&&a.tool!=='doorWide'&&
    !['hvac','power','elevator','stairs'].includes(a.tool) && !a.tool.startsWith('iu') && !['hall','light'].includes(a.tool));
  commands.splice(-2,0,{type:'build',tool:'shell'+Math.min(floors,2),shellFloors:floors,a:{x:23,y:4},b:{x:30,y:10}});
  assert.equal(replayLayout({...layout,commands}).sim.objs('shell')[0].floors,floors);
}
console.log('PASS direct shells 1–5, independent floor mixes, HVAC, public access and installed freight');

const low={...layout,commands:layout.commands.filter(a=>(a.f||0)<3).map(a=>a.shellFloors===5?{...a,shellFloors:3}:a)};
let staged = composeScenario({...spec,layout:low});
const originalCash=staged.s.cash;
let total=0;
for (const next of [4,5]) {
  const sh=staged.objs('shell')[0];
  const quote=staged.verticalPlan(sh.id,{fitout:true,stairs:true});
  assert.ok(quote.ok,quote.msg);
  const result=staged.dispatch({type:'verticalUpgrade',...quote});
  assert.ok(result.ok,result.msg);
  total+=quote.cost;
  staged=new Sim(JSON.parse(JSON.stringify(staged.s)));
  const ord=staged.s.orders.find(o=>o.id===result.order);
  const phases=new Set();
  for(let tick=0;ord.st==='construction'&&tick<40000;tick++){
    phases.add(ord.vertical.phase);
    staged.s.t++;
    tickVertical(staged,ord);
    staged.ensure();
  }
  assert.deepEqual([...phases],[0,1,2,3,4]);
  assert.equal(ord.st,'done');
  assert.equal(staged.objs('shell')[0].floors,next);
  assert.equal(staged.objs('stairs')[0].servedFloors.length,next);
  assert.equal(staged.s.cash,originalCash-total);
}
assert.equal(staged.verticalPlan(staged.objs('shell')[0].id).ok,false);
const draft = {...low,nativeEdits:true,commands:[...low.commands]};
let authored = replayLayout(draft,{finish:false}).sim;
for (const next of [4,5]) {
  const quote=authored.verticalPlan(authored.objs('shell')[0].id,{fitout:false,stairs:true});
  draft.commands.push({type:'verticalUpgrade',shell:quote.shell,stamp:quote.stamp,fitout:false,stairs:true,instantDesign:true});
  authored=replayLayout(draft,{finish:false}).sim;
  assert.equal(authored.objs('shell')[0].floors,next);
  assert.equal(authored.s.t,420);
  assert.equal(authored.s.speed,0);
  assert.ok(authored.s.orders.every(o=>o.st==='done'));
}
console.log('PASS paid F4/F5 phased expansions, saved orders, exact charges and free paused Designer expansion');

const trip=composeScenario(spec,7);
const lift=trip.objs('elevator')[0];
const unit=trip.objs('unit').find(u=>u.f===4);
assert.ok(trip.dispatch({type:'buyCarts',corral:trip.objs('corral')[0].id,n:2}).ok);
const lease=trip.signLease(unit);
assert.equal(lease.unit,unit.id);
let reached=false, cartOnFive=false, customerId=null, peak=0;
for(let n=0;n<6000;n++){
  trip.step();
  const a=trip.s.agents.find(a=>a.kind==='cust'&&a.unit===unit.id&&a.vt==='movein');
  if(a){
    customerId=a.id;
    if(a.st==='atunit'&&a.f===4)reached=true;
    if(a.cart&&trip.cartById(a.cart)?.f===4)cartOnFive=true;
  }
  const slots=lift.riders.reduce((sum,r)=>sum+r.slots,0);
  assert.ok(slots<=lift.cap);
  peak=Math.max(peak,slots);
  trip.events.length=0;
  if(reached&&!a)break;
}
assert.ok(customerId&&reached&&cartOnFive);
assert.ok(!trip.s.agents.some(a=>a.id===customerId));
assert.equal(unit.doorOpen,false);
assert.ok(peak>=2);
console.log('PASS real F5 move-in, cart ascent, four-slot capacity and customer departure');

const burst=composeScenario(spec,7);
const cab=burst.objs('elevator')[0];
const callers=Array.from({length:12},(_,i)=>({id:9000+i,kind:'cust',st:'elev',prevSt:'walk',f:0,x:cab.x+.5,y:cab.y+.5,elev:cab.id,elevDest:4,elevT0:burst.s.t,pi:0}));
burst.s.agents.push(...callers);
cab.q[0].push(...callers.map(a=>a.id));
let maxSlots=0;
for(let i=0;i<700&&callers.some(a=>a.elev);i++){
  burst.s.t++;
  burst.updateElevator(cab);
  const used=cab.riders.reduce((sum,r)=>sum+r.slots,0);
  maxSlots=Math.max(maxSlots,used);
  assert.ok(used<=4);
}
assert.equal(maxSlots,4);
assert.ok(callers.every(a=>!a.elev&&a.f===4));
console.log('PASS 12-caller F5 burst without exceeding four slots');

const runs=[7,11,19].flatMap(seed=>[1,1.15].map(rentFactor=>simulateScenario(spec,{seed,days:60,rentFactor,reloadDay:30})));
assert.ok(runs.every(r=>r.samples.at(-1).tower.floors.length===5));
assert.deepEqual(runs[0],simulateScenario(spec,{seed:7,days:60}));
assert.ok(runs.some(r=>r.samples.at(-1).tower.floors[4].occupied>0));
console.log('ECONOMY '+JSON.stringify({construction:sim.s.orders.reduce((sum,o)=>sum+o.cost,0),paidTwoFloorExpansion:total,runs:runs.map(r=>({seed:r.seed,factor:r.rentFactor,...r.samples.at(-1)}))}));
console.log('PASS matched 60-day economics, per-floor leasing and deterministic mid-run reload');
console.log('ALL PASS: Five-floor construction, freight and balancing');
