import assert from 'node:assert/strict';
import { foDemo } from '../../js/fo1demos.js';
import { Sim,newState } from '../../js/sim.js';
import { G } from '../../js/data.js';
import { overlaps,vehicleFootprint } from '../../js/vehiclegeometry.js';
import { laneNear } from '../../js/security.js';

function lot(axis,lanes) {
  const s=newState({unified:true,mode:'sandbox',creative:true});
  for(let y=2;y<=29;y++) for(let x=2;x<=41;x++) {
    s.ground[x+y*s.W]=G.ASPHALT;
    s.secure[x+y*s.W]=Number(axis==='h' ? y<=20 : x>=22);
  }
  const sim=new Sim(s);
  const a=axis==='h'?{x:18,y:20}:{x:22,y:15};
  const out=axis==='h'?[0,1]:[-1,0];
  assert.ok(sim.dispatch({type:'build', tool:'gate', a,b:a, gateAxis:axis,out,lanes,secureBehind:false}).ok);
  return sim;
}

function line(sim,lane,dir) {
  const {x,y}=lane.middle,[dx,dy]=lane.gate.out;
  const points=Array.from({length:11},(_,k)=>sim.idx(x+dx*(k-5),y+dy*(k-5)));
  return dir==='in'?points.reverse():points;
}

function launch(sim,lane,dir) {
  const {s}=sim;
  const path=line(sim,lane,dir);
  const {x,y}=sim.unnode(path[0]);
  const v={id:sim.id(),type:'box',x:x+.5,y:y+.5,pi:0,path,parked:null,hx:0,hy:0};
  s.vehicles.push(v);
  s.agents.push({id:sim.id(),veh:v.id,st:dir==='in'?'drive':'leave',gateId:lane.gate.id,exitGate:lane.gate.id});
}

for(const axis of ['h','v']) for(const kind of ['in','out','two-way','split']) {
  const sim=lot(axis,kind),{s,D}=sim;
  let completed=0, peak=0, count=0;
  for(let t=0;t<14400;t++) {
    if (t%28===0 && count<500) {
      for(const lane of D.security.lanes) {
        if(count===500) break;
        launch(sim,lane,lane.direction==='two-way'?(count%2?'out':'in'):lane.direction);
        count++;
      }
    }
    sim.updateGate();
    for(const v of [...s.vehicles]) if(sim.moveVeh(v,0.8)) {
      s.vehicles=s.vehicles.filter(w=>w!==v);s.agents=s.agents.filter(a=>a.veh!==v.id);completed++;
    }
    peak=Math.max(peak,s.vehicles.length);
    for(const lane of D.security.lanes) {
      const vehicles=s.vehicles.filter(v=>laneNear(lane,v.x,v.y,1.5));
      assert.ok(vehicles.length<=1,`${axis}/${kind} simultaneous lane occupancy at ${t}`);
    }
    for (let i=0;i<s.vehicles.length;i++) for (let j=i+1;j<s.vehicles.length;j++)
      assert.equal(overlaps(vehicleFootprint(s.vehicles[i]),vehicleFootprint(s.vehicles[j])),false,`${axis}/${kind} vehicle hull overlap`);
    if(completed===500) break;
  }
  assert.equal(completed,500,`${axis}/${kind} traffic drained`);
  console.log(`PASS ${axis}/${kind}: ${completed} crossing manoeuvres, peak ${peak} active`);
}

const simultaneous = lot('h','in');
const second = {x:27,y:20};
assert.ok(simultaneous.dispatch({type:'build',tool:'gate',a:second,b:second,gateAxis:'h',out:[0,1],lanes:'out'}).ok);
const pair = simultaneous.D.security.lanes;
assert.equal(pair.length,2);
launch(simultaneous,pair[0],'in');
launch(simultaneous,pair[1],'out');
let both=false, done=0;
for(let minute=0;minute<120 && done<2;minute++){
  simultaneous.updateGate();
  for(const v of [...simultaneous.s.vehicles]) if(simultaneous.moveVeh(v,.34)){
    simultaneous.s.vehicles=simultaneous.s.vehicles.filter(other=>other!==v);done++;
  }
  const admitted=pair.filter(lane=>simultaneous.s.vehicles.some(v=>laneNear(lane,v.x,v.y,1)));
  both ||= admitted.length===2;
}
assert.ok(both,'separate gates cross in opposite directions simultaneously');
assert.equal(done,2);
console.log('PASS simultaneous opposed crossings at two independent gates');


const maple = foDemo('maple',4401).sim;
let completedTrips = 0;
const seen = new Set();
while (maple.day <= 10) {
  maple.step(); maple.events.length = 0;
  const customers = maple.s.agents.filter(a=>a.kind==='cust');
  const ids = new Set(customers.map(a=>a.id));
  for (const id of seen) if (!ids.has(id)) { seen.delete(id); completedTrips++; }
  for (const a of customers) {
    assert.ok(maple.s.t-a.t0<1440, 'front-row two-way traffic must finish');
    seen.add(a.id);
  }
}
assert.ok(completedTrips >= 20,'normal Maple traffic drained');
console.log('PASS real front-row two-way arrivals and departures for ten days');

console.log('ALL PASS: FO-1 traffic fixtures');
