import assert from 'node:assert/strict';
import {stock,replacement} from './fixture.mjs';
import {comebackProgress} from '../../js/comeback.js';
import {ROLES} from '../../js/data.js';

const ids=process.argv.slice(2);
for(const id of ids)for(const seed of (id==='comeback'?[99,4401]:id==='ratereset'?[11,12,13]:[1,8])){
 const variants=id==='comeback'?['owner','porter','vendor']:id==='ratereset'?['rent','bays']:['service','undercut'];
 const base=stock(id,seed), newSite=replacement(id,seed);
 assert.deepEqual(newSite.s.scenario.goals,base.s.scenario.goals);
 assert.equal(newSite.rentRoll(),base.rentRoll());
 assert.equal(newSite.s.speed,0);
 for(const approach of variants.filter(v=>!process.env.LC01_APPROACH||v===process.env.LC01_APPROACH))for(const create of [stock,replacement]){
  let sim=create(id,seed);
  const s=sim.s,k=s.scenario.kit, outcomes=[], checkpoints=[];
  const doAct=(type,opts={})=>sim.dispatch({type,...opts});
  if(id==='comeback'){
   const damaged=s.scenario.targets.map(t=>s.objects[t.id]).filter(u=>u.blocked);
   assert.equal(damaged.length,2);
   for(const u of damaged){const front=sim.unitFront(u);assert(doAct('build',{tool:'aisle',a:front[0],b:front.at(-1),f:0}).ok)}
   if(approach==='porter')assert(doAct('hire',{role:'porter'}).ok);
  }
  function manage(){
   for(const c of [...s.convos])if(c.actions?.length)doAct('convo',{id:c.id,i:0});
   for(const t of s.tasks.filter(t=>!t.assigned&&!t.vendor)){
    if(id==='comeback'&&approach!=='porter'&&t.type==='makeready'){
     const heavy=t.obj===s.scenario.targets.at(-1).id;
     if(approach==='vendor'&&heavy){if(sim.day===1)outcomes.push([sim.day,'vendor for longest job',doAct('callVendor',{task:t.id}).ok]);}
     else doAct('ownerTask',{task:t.id,forceOwner:true});
    }
    if(t.type==='repair'){
     if(ROLES.owner.can.includes(t.need))doAct('ownerTask',{task:t.id});
     else if(s.objects[t.obj]?.type==='hvac')doAct('callVendor',{task:t.id});
    }
   }
   if(!k)return;
   if(k.pending){
    const p=k.pending;
    const strategy=id==='ratereset'?{bayside:approach==='bays'?0:1,coop:0,watch:0,marina:0}:
      approach==='service'?{retain:0,poach:1,sponsor:0,office:0}:{retain:2,poach:2,sponsor:1,office:1};
    const i=strategy[p.id]??p.def;
    const r=doAct('scnChoice',{ev:p.id,i});
    if(!r.ok)doAct('scnChoice',{ev:p.id,i:p.def});
    outcomes.push([sim.day,p.id,i,r.ok]);
   }
   if(id==='ratereset'){
    if(sim.day===1)for(const key of Object.keys(s.market.ask)){
     const [size,env]=key.split('|');doAct('setRent',{key,v:Math.round(sim.marketRent({size,env}))});
    }
    if(sim.day===2)for(const key of Object.keys(s.market.ask))doAct('rentReview',{key,pct:.15});
    const p=k.projects.find(x=>x.id==='bays');
    if(approach==='bays'&&p.state==='offered'&&sim.day===8){
     if(s.cash<p.cost)doAct('borrow',{amt:6000});
     outcomes.push([sim.day,p.id,doAct('scnProject',{id:p.id}).ok]);
    }
   }else{
    const p=k.projects.find(x=>x.id==='security');
    if(approach==='service'&&p.state==='offered'&&sim.day===3)outcomes.push([sim.day,p.id,doAct('scnProject',{id:p.id}).ok]);
    if(!s.mkt.ad&&approach==='service')doAct('ad',{kind:'local'});
    if((sim.day-1)%7===0)for(const key of Object.keys(s.market.ask)){
     const [size,env]=key.split('|');
     const rival=s.mkt.comp[0], factor=approach==='undercut'&&rival?rival.price-.02:.93;
     doAct('setRent',{key,v:Math.round(sim.marketRent({size,env})*factor/5)*5});
    }
   }
  }
  const until=id==='comeback'?61:s.scenario.deadline+2;
  while(sim.day<until&&s.scenario.status==='active'){
   if(sim.mod===540)manage();
   if(sim.mod===541&&[1,10,20,30,60,100,130,180].includes(sim.day))checkpoints.push([sim.day,sim.occupancy().occ,Math.round(sim.rentRoll()),Math.round(sim.financialPosition().netLiquid)]);
   sim.step();sim.events.length=0;
  }
  console.log(JSON.stringify({id,seed,approach,layout:create.name,day:sim.day,status:s.scenario.status,why:s.scenario.why,goals:s.scenario.goals.map(g=>[g.k, g.v,sim.metric(g.k)]),occupied:sim.occupancy().occ,cash:Math.round(sim.financialPosition().netLiquid),restored:id==='comeback'?comebackProgress(sim).restored:null,boats:sim.objs('unit').filter(u=>u.size==='10x20'&&u.cstate==='operating').length,thefts:k?.thefts,wars:k?.wars,projects:k?.projects.map(p=>[p.id,p.state,p.failure]),outcomes,checkpoints}));
 }
}
