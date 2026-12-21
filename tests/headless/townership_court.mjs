import assert from 'node:assert/strict';
import {catalogueStarter} from '../../js/fo1catalogue.js';
import {Sim} from '../../js/sim.js';
import {UI} from '../../js/ui.js';
const sim=catalogueStarter({kind:'business',start:'starter',cash:60000});
sim.joinCompany();sim.ensure();
const s=sim.s,u=s.objects[26],cash=s.cash;
const args={type:'build',tool:'canopy',a:{x:18,y:13},b:{x:19,y:15},f:0};
const bay=x=>sim.idx(x,15);
const dest=()=>sim.chooseDest({unit:u.id,vt:'access',exp:{walk:0}},null,true);
assert.equal(dest(),bay(20));
assert(sim.dispatch(args).ok);
sim.ensure();
assert.equal(s.cash,cash-840);
assert.equal(sim.D.courtCells.size,0);
for(let i=0;i<800;i++){sim.step();sim.events.length=0}
assert.equal(sim.D.courtCells.size,2);
s.weather='fair';
assert.equal(dest(),bay(20));
const chance=sim.leaseChance(u,{}),drive=sim.leaseChance(s.objects[3],{});
s.weather='rain';
assert.equal(dest(),bay(19));
assert(sim.leaseChance(u,{})>chance);
assert.equal(sim.leaseChance(s.objects[3],{}),drive);
const saved=new Sim(JSON.parse(JSON.stringify(s)));saved.ensure();
assert.deepEqual(saved.D.courtUnits,sim.D.courtUnits);
assert.equal(saved.leaseChance(saved.s.objects[u.id],{}),sim.leaseChance(u,{}));
s.vehicles.push({dest:bay(19),parked:bay(19)});
assert.equal(dest(),bay(18));
s.vehicles.push({dest:bay(18)});
assert.equal(dest(),bay(20));
const court=UI.prototype.loadingCourt.call({sim},sim.objs('canopy')[0]);
assert.equal(court.incoming,1);assert.equal(court.parked,1);
console.log('PASS real canopy cost, opening, fair and wet parking, overflow, leasing and reload');
function footfall(x){
  const i=bay(x),prior=s.dirt[0][i];
  sim.moveAgent({kind:'cust',f:0,x:x+.5,y:14.5,path:[i],pi:0,exp:{dirt:0,dirtN:0,walk:0}},1.1);
  return s.dirt[0][i]-prior;
}
assert(Math.abs(footfall(19)-.0005)<1e-8);
assert(Math.abs(footfall(20)-.001)<1e-8);
const task=(x,age,pri=0)=>({type:'clean',need:'clean',f:0,x,y:15,created:s.t-age,pri,work:15});
const owner=s.staff[0],ag={sid:owner.id,role:owner.role};
let picked;
sim.startTask=(_,t)=>{picked=t.x;return true};
function check(age,pri,weather,expected){
  s.weather=weather;s.tasks=[task(20,age,pri),task(19,0)];
  picked=null;sim.pickTask(ag);assert.equal(picked,expected);
}
check(10,0,'rain',19);
check(10,0,'fair',20);
check(31,0,'rain',20);
check(10,1,'rain',20);
console.log('PASS sheltered foot traffic and bounded staff cleaning preference');
