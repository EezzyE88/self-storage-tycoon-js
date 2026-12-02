import assert from 'node:assert/strict';
import { catalogueScenario } from '../../js/fo1catalogue.js';
import { foDemo, foOakRidge } from '../../js/fo1demos.js';
import { Sim,newState } from '../../js/sim.js';
import { G } from '../../js/data.js';
import { overlapArea,overlaps,vehicleFootprint } from '../../js/vehiclegeometry.js';
import { laneNear, vehicleStepAllowed } from '../../js/security.js';

function lot(axis,lanes,gateFeet) {
  const s=newState({unified:true,mode:'sandbox',creative:true});
  for(let y=2;y<=29;y++) for(let x=2;x<=41;x++) {
    s.ground[x+y*s.W]=G.ASPHALT;
    s.secure[x+y*s.W]=Number(axis==='h' ? y<=20 : x>=22);
  }
  const sim=new Sim(s);
  const a=axis==='h'?{x:18,y:20}:{x:22,y:15};
  const out=axis==='h'?[0,1]:[-1,0];
  assert.ok(sim.dispatch({type:'build', tool:'gate', a,b:a, gateAxis:axis,out,lanes,gateFeet,secureBehind:false}).ok);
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

for(const axis of ['h','v']) for(const kind of ['in','out','two-way','split',{lanes:'two-way',feet:10}]) {
  const sim=lot(axis,kind.lanes ?? kind,kind.feet),{s,D}=sim;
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
      assert.ok(vehicles.length<=1,`${axis}/${kind.feet ?? kind} simultaneous lane occupancy at ${t}`);
    }
    for (let i=0;i<s.vehicles.length;i++) for (let j=i+1;j<s.vehicles.length;j++)
      assert.equal(overlaps(vehicleFootprint(s.vehicles[i]),vehicleFootprint(s.vehicles[j])),false,`${axis}/${kind.feet ?? kind} vehicle hull overlap`);
    if(completed===500) break;
  }
  assert.equal(completed,500,`${axis}/${kind.feet ?? kind} traffic drained`);
  console.log(`PASS ${axis}/${kind.feet ?? kind}: ${completed} crossing manoeuvres, peak ${peak} active`);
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

const staged = foDemo('ratereset',4401).sim;
const inbound = staged.D.security.lanes.find(lane => lane.direction === 'in');
const slot = staged.gateQueueSlot(inbound.gate.id);
assert.notEqual(slot,null);
const stagingCell = staged.unnode(slot);
assert.equal(Math.abs(stagingCell.x-inbound.middle.ox)+Math.abs(stagingCell.y-inbound.middle.oy),3);
const [firstUnit, secondUnit] = staged.objs('unit').filter(unit => unit.lease);
const requestVisit = unit => staged.startVisit({kind:'access',unit:unit.id,tenant:staged.s.leases[unit.lease].tenant});
requestVisit(firstUnit);
for (let t = 0; t < 360 && !staged.s.agents.some(a => a.st === 'drive'); t++) {
  staged.step(); staged.events.length = 0;
}
assert.ok(staged.s.agents.some(a => a.st === 'drive'));
requestVisit(secondUnit);
const waiting = staged.s.agents.filter(a => a.st === 'gatehold');
assert.equal(waiting.length,1,'a vehicle can stage behind the admitted inbound car');
const queuedCar = staged.vehAt(waiting[0].veh);
for (let t = 0; t < 1440 && staged.s.vehicles.includes(queuedCar); t++) {
  staged.step(); staged.events.length = 0;
}
assert.ok(!staged.s.vehicles.includes(queuedCar),'the staged vehicle finishes its visit');
console.log('PASS Harborview stages an inbound follower three cells from the keypad');

const office = staged.publicOffice();
const curb = staged.idx(0,staged.s.parcel.y1+3);
const reservedBays = new Set([staged.idx(13,25),staged.idx(14,25)]);
assert.equal(staged.publicVisitorBays(office).find(i => !reservedBays.has(i)),staged.idx(14,26));
assert.equal(staged.publicBayForTrip(office,curb,reservedBays),staged.idx(12,25),
  'leave the only free travel lane clear of parked public visitors');
console.log('PASS Harborview parking preserves egress from reserved bays');



for (const [id, seeds] of [
  ['maple',[7,4401]], ['starter',[7,4401]], ['ratereset',[7,4401]],
  ['harbor-catalogue',[7,4401]], ['chainnextdoor',[1,7,12,4401,20260929]], ['oakridge',[7,4401]]
]) {
  for (const seed of seeds) {
    const sim = id === 'oakridge' ? foOakRidge(seed) : id === 'harbor-catalogue' ? catalogueScenario('ratereset',seed) : foDemo(id,seed).sim;
    const {s} = sim, label = id+' seed '+seed;
    let completedTrips = 0, oldestTrip = 0, concurrentMinutes = 0;
    let seen = new Set();
    while (sim.day <= 10) {
      const choice = s.scenario?.kit?.pending;
      if (choice) assert.ok(sim.dispatch({type:'scnChoice',ev:choice.id,i:choice.def}).ok,label);
      sim.step(); sim.events.length = 0;
      const customers = s.agents.filter(a => a.kind === 'cust');
      const ids = new Set(customers.map(a => a.id));
      for (const id of seen) if (!ids.has(id)) completedTrips++;
      seen = ids;
      for (const a of customers) oldestTrip = Math.max(oldestTrip,s.t-a.t0);
      assert.ok(oldestTrip < 1440,label+' traffic must finish within one day (minute '+s.t+')');

      const lanes = sim.D.security.lanes;
      const vehicles = s.vehicles.map(v => ({
        hull: vehicleFootprint(v),
        near: lanes.some(lane => laneNear(lane,v.x,v.y)),
      }));
      for (const [i,a] of vehicles.entries()) {
        for (const b of vehicles.slice(i+1)) {
          if (a.near || b.near) assert.ok(overlapArea(a.hull,b.hull) < 1e-8,
            label+' gate-approach hull overlap at minute '+s.t);
        }
      }
      const occupied = lanes.filter(lane => {
        const count = s.vehicles.filter(v => laneNear(lane,v.x,v.y,1.5)).length;
        assert.ok(count <= 1,label+' gate panel must serve one vehicle at a time');
        return count > 0;
      });
      if (occupied.some(lane => lane.direction === 'in') && occupied.some(lane => lane.direction === 'out'))
        concurrentMinutes++;
    }
    assert.ok(completedTrips >= 15,label+' fewer than 15 normal visits completed');
    if (['ratereset','harbor-catalogue','chainnextdoor'].includes(id))
      assert.ok(concurrentMinutes > 0,label+' must serve entry and exit simultaneously');
    console.log('PASS live '+label+': '+JSON.stringify({completedTrips,oldestTrip,concurrentMinutes}));
  }
}

const merge = lot('h','out');
const perpendicular = {type:'box',x:19.5,y:16.5,hx:1,hy:0};
const departing = {type:'box',x:19.5,y:16.7,hx:0,hy:1};
merge.s.vehicles.push(perpendicular,departing);
const intersection=(vehicle,y)=>overlapArea(vehicleFootprint(vehicle,vehicle.x,y),vehicleFootprint(perpendicular));
assert.ok(intersection(departing,departing.y)>0);
assert.ok(Math.abs(intersection(departing,17.04)-intersection(departing,departing.y))<1e-8);
assert.equal(vehicleStepAllowed(merge,departing,19.5,17.5,merge.idx(19,17),.34),true,
  'the leading vehicle can move away while the perpendicular overlap is temporarily level');
assert.equal(vehicleStepAllowed(merge,departing,19.5,16.5,merge.idx(19,16),.1),false,
  'the leading vehicle cannot move closer through the overlap');
departing.y=18;
assert.equal(vehicleStepAllowed(merge,departing,19.5,17.5,merge.idx(19,17),.34),false,
  'the same rule refuses a new intersection');
console.log('PASS perpendicular merge separates without admitting a new intersection');

console.log('ALL PASS: FO-1 traffic fixtures');
