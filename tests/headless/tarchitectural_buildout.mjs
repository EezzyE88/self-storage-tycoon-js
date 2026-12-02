import assert from 'node:assert/strict';
import { catalogueScenario } from '../../js/fo1catalogue.js';
import { PLAYABLE_SCENARIOS } from '../../js/scenarios.js';
import { G, SIZES } from '../../js/data.js';
import { validSecurity } from '../../js/security.js';

const scenarios = [
  {id:'vertical', seed:5150, strategy:'fit out the second floor', cash:17500, units:25, leases:19},
  {id:'vertical', seed:5151, strategy:'fit out the second floor', cash:17500, units:25, leases:19},
  {id:'vertical', seed:5150, strategy:'fit out and install a second lift', cash:17500, units:25, leases:19},
  {id:'climate', seed:8080, strategy:'fit out the west wing', cash:21000, units:19, leases:13},
  {id:'climate', seed:8081, strategy:'fit out the west wing', cash:21000, units:19, leases:13},
  {id:'climate', seed:8080, strategy:'build the east wing', cash:21000, units:19, leases:13},
];

function build(sim, tool, x, y, x1 = x, y1 = y, options = {}) {
  const result = sim.dispatch({type:'build', tool, a:{x,y}, b:{x:x1,y:y1}, ...options});
  assert.ok(result.ok, `${tool} at ${x},${y}: ${result.msg}`);
}

function fitUpperFloor(sim) {
  build(sim,'iu5x10',5,6,12,6,{f:1,rotation:2});
  build(sim,'iu10x10',13,6,24,6,{f:1,rotation:2});
  build(sim,'iu5x5',5,9,11,9,{f:1,rotation:0});
  build(sim,'iu10x10',17,9,24,9,{f:1,rotation:0});
}

function fitWestWing(sim) {
  build(sim,'iu5x10',8,10,8,10,{climate:true,rotation:0});
  build(sim,'iu5x10',12,10,19,10,{climate:true,rotation:0});
}

function buildEastWing(sim) {
  build(sim,'shell1',26,4,33,13);
  build(sim,'hall',26,7,33,8);
  build(sim,'hall',29,9,30,13);
  build(sim,'doorWide',29,13,29,13,{dir:[0,1]});
  build(sim,'loading',27,14,33,15);
  build(sim,'walk',25,3,25,6);
  build(sim,'walk',26,3);
  build(sim,'hvac',26,3);
  build(sim,'light',27,7);
  build(sim,'light',31,7);
  build(sim,'light',29,11);
  build(sim,'iu5x10',26,6,33,6,{climate:true,rotation:2});
  build(sim,'iu10x10',26,9,27,9,{climate:true,rotation:0});
  build(sim,'iu10x10',31,9,32,9,{climate:true,rotation:0});
}

function upkeep(sim) {
  for (const task of sim.s.tasks.filter(t => !t.assigned && !t.vendor)) {
    const assigned = sim.dispatch({type:'ownerTask',task:task.id});
    if (!assigned.ok && ['repair','pm'].includes(task.type))
      sim.dispatch({type:'callVendor',task:task.id});
  }
  for (const conversation of [...sim.s.convos])
    sim.dispatch({type:'convo',id:conversation.id,i:0});
}

function verifyOpening(sim, entry) {
  const {s} = sim;
  assert.equal(s.cash,entry.cash);
  assert.equal(s.t,420);
  assert.equal(s.speed,0);
  assert.equal(s.open,true);
  assert.equal(s.creative,false);
  assert.deepEqual(sim.openingIssues(),[]);
  assert.deepEqual(s.scenario.goals,PLAYABLE_SCENARIOS[entry.id].goals);
  assert.equal(s.scenario.status,'active');
  assert.equal(s.scenario.hold,7);
  assert.equal(sim.objs('unit').length,entry.units);
  assert.equal(Object.keys(s.leases).length,entry.leases);
  assert.equal(sim.objs('unit').filter(u => u.cstate !== 'operating' || u.blocked).length,0);
  assert.ok(s.carts.length >= 3);
  assert.equal(s.staff.filter(st => st.role === 'owner').length,1);
  assert.equal(s.agents.filter(a => a.sid === s.staff[0].id).length,1);
  assert.equal(sim.routeGateIds().length,1);
  assert.equal(sim.obj(sim.routeGateIds()[0]).lanes,'split');
  assert.ok(validSecurity(s));
  assert.ok(sim.publicVisitorBays(sim.objs('office')[0]).length > 0);
  const {k,v} = s.scenario.goals[0];
  const installed = sim.objs('unit').filter(u => k === 'upperLeased' ? u.f > 0 : u.env === 'climate');
  assert.ok(installed.length < v,'Starting stock alone can never hit the growth goal');
  if (entry.seed === 5150 || entry.seed === 8080) {
    const {parcel:p} = s;
    const cells = (p.x1-p.x0+1)*(p.y1-p.y0+1);
    const parking = s.ground.filter(g => g === G.PARKING).length;
    const loading = s.ground.filter(g => g === G.LOADING).length;
    const sqft = sim.objs('unit').reduce((sum,u) => sum+SIZES[u.size].sqft,0);
    console.log(`${entry.id} opening data: ${cells*25} sq ft lot, ${sqft} rentable sq ft, ${parking*25} sq ft marked parking, ${loading*25} sq ft marked loading`);
  }
}

for (const entry of scenarios) {
  const sim = catalogueScenario(entry.id,entry.seed);
  const {s} = sim;
  verifyOpening(sim,entry);
  if (entry.id === 'vertical') fitUpperFloor(sim);
  else if (entry.strategy === 'build the east wing') buildEastWing(sim);
  else fitWestWing(sim);
  const constructionCash = s.cash;
  assert.ok(constructionCash > 0 && constructionCash < entry.cash);
  sim.dispatch({type:'policy',key:'preventive',v:true});
  sim.dispatch({type:'speed',v:4});
  const additionalLift = entry.strategy === 'fit out and install a second lift';
  let boughtSecondLift = false;
  for (let minute=0; minute<65*1440 && s.scenario.status==='active'; minute++) {
    if (minute % 180 === 0) {
      upkeep(sim);
      if (additionalLift && !boughtSecondLift && s.cash>=12500) {
        build(sim,'elevator',17,8);
        boughtSecondLift = true;
      }
    }
    sim.step();
    sim.events.length = 0;
  }
  assert.equal(s.scenario.status,'won',JSON.stringify(s.scenario));
  assert.equal(s.scenario.held,7);
  if (additionalLift) assert.equal(sim.objs('elevator').filter(e => sim.works(e)).length,2);
  assert.ok(s.scenario.endDay>=37 && s.scenario.endDay<=s.scenario.deadline);
  assert.ok(sim.objs('unit').every(u => !u.blocked));
  const values = s.scenario.goals.map(g => `${g.k}=${sim.metric(g.k).toFixed(2)}`).join(', ');
  console.log(`PASS ${entry.id} seed ${entry.seed}, ${entry.strategy}: day ${s.scenario.endDay}, ${values}, construction left $${Math.round(constructionCash)}, finish cash $${Math.round(s.cash)}`);
}
