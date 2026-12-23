// Candidate MG-16: a genuine order, ordinary retail settlement, and the transient player claim.
// Controlled scenario fixture; no claim about organic frequency, rendered layout or real-device input.
import assert from 'node:assert/strict';
import { makeScenario } from '../../js/scenarios.js';
import { Sim } from '../../js/sim.js';
import { HUB_CATALOGUE, hubActivityFor, retailJobCheck, retailJobs } from '../../js/hub.js';
import { retailWorkDays, displayStock, backordered } from '../../js/retail.js';
import { retailActivityHtml } from '../../js/retailactivityui.js';
import { dailyBrief } from '../../js/dailyops.js';
import { toMin } from '../../js/worktime.js';
const step = sim => {sim.step(); sim.events.length=0;};
const owner = sim => sim.s.staff.find(x=>x.role==='owner');
const inventory = sim => JSON.stringify({shop:sim.s.shop,cash:sim.s.cash,ledger:sim.s.ledger,rng:sim.s.rngS,speed:sim.s.speed,time:sim.s.t});
const clone = sim => new Sim(JSON.parse(JSON.stringify(sim.s)));
function delivery() {
  const sim=makeScenario('ratereset',12);
  for(let i=0;i<2880;i++) step(sim);
  assert.ok(sim.dispatch({type:'shop',op:'setup'}).ok);
  sim.s.shop.auto.on=false; sim.s.cash+=30000; sim.s.policies.ownerChores=false;
  const ids=['tape','lock','cover','wrap'].filter(id=>!backordered(sim,id)).slice(0,2);
  assert.equal(ids.length,2);
  assert.ok(sim.dispatch({type:'shop',op:'order',lines:Object.fromEntries(ids.map(id=>[id,1]))}).ok);
  const due=sim.s.shop.orders[0].due;
  while(sim.s.t<due) step(sim);
  sim.s.speed=0;
  const job=sim.s.tasks.find(t=>t.type==='retail_receive');
  assert.ok(job,'real delivery generates normal retail job');
  return {sim,job};
}
const start=(sim,t)=>sim.dispatch({type:'hubRetailStart',task:t.id});
const finish=(sim,r,checked=r.rows.map(x=>x.id))=>sim.dispatch({type:'hubRetailFinish',token:r.token,checked});
const leave=(sim,r)=>sim.dispatch({type:'hubRetailLeave',token:r.token});
{
  const {sim,job}=delivery();
  assert.ok(retailJobCheck(sim,job).ok);
  assert.equal(retailJobs(sim)[0].id,job.id);
  assert.equal(hubActivityFor(job,sim).id,'MG-16');
  assert.equal(HUB_CATALOGUE.find(x=>x.id==='MG-16').status,'live');
  assert.ok(dailyBrief(sim).items.some(x=>x.kind==='retail'&&x.task===job.id));
  const before=inventory(sim), hours=toMin(sim.workRemaining(owner(sim))), need=toMin(sim.taskHours(job));
  const r=start(sim,job); assert.ok(r.ok,r.msg);
  assert.equal(toMin(sim.workRemaining(owner(sim))),hours-need);
  assert.equal(inventory(sim),before);
  assert.equal(start(sim,job).ok,false);
  assert.equal(sim.dispatch({type:'ownerTask',task:job.id,forceOwner:true}).ok,false);
  assert.equal(sim.dispatch({type:'delegateTask',task:job.id}).ok,false);
  assert.equal(finish(sim,r,[]).ok,false);
  assert.equal(finish(sim,r,['wrong']).ok,false);
  assert.equal(inventory(sim),before);
  const html=retailActivityHtml({...r,checked:new Set()},'x');
  assert.match(html,/Receive delivery/);assert.match(html,/disabled>Finish delivery/);
  assert.match(retailActivityHtml({...r,checked:new Set(r.rows.map(x=>x.id))},'x'),/data-a="hubRetailFinish" >Finish delivery/);
  assert.ok(leave(sim,r).ok);
  assert.equal(inventory(sim),before);
  assert.equal(toMin(sim.workRemaining(owner(sim))),hours);
  assert.equal(job.assigned,null);
  console.log('PASS genuine arrival, discovery, exact claim, incomplete confirmation and refund');
}
{
  const {sim,job}=delivery(), alternate=clone(sim), aj=alternate.s.tasks.find(t=>t.id===job.id);
  const cash=sim.s.cash, ledger=JSON.stringify(sim.s.ledger), rng=sim.s.rngS, t=sim.s.t;
  const r=start(sim,job);assert.ok(r.ok);
  const restored=clone(sim), rt=restored.s.tasks.find(t=>t.id===job.id);
  assert.equal(rt.assigned,null);assert.equal(rt.hubClaim,undefined);assert.equal(restored.s.speed,0);
  assert.equal(toMin(restored.workRemaining(owner(restored))),toMin(alternate.workRemaining(owner(alternate))));
  assert.equal(finish(restored,r).ok,false);
  assert.ok(alternate.reserveTaskWork(owner(alternate),aj));
  alternate.finishTask(aj,{kind:'staff',role:'owner',sid:owner(alternate).id,task:aj.id});
  const out=finish(sim,r);assert.ok(out.ok,out.msg);
  assert.equal(sim.s.shop.dock.length,0);
  assert.deepEqual(sim.s.shop,alternate.s.shop,'same retail stock, cost and work record as ordinary finishTask');
  assert.equal(sim.s.cash,cash);assert.equal(JSON.stringify(sim.s.ledger),ledger);assert.equal(sim.s.rngS,rng);assert.equal(sim.s.t,t);assert.equal(sim.s.speed,0);
  assert.equal(finish(sim,r).ok,false);
  assert.ok(retailWorkDays(sim.s.shop,sim.day,1).owner.receive>0);
  console.log('PASS current-state reload release, once-only standard settlement, same stock, economy and clock');
}
{
  const {sim,job}=delivery();
  const r=start(sim,job);assert.ok(r.ok);sim.s.shop.dock[0].lines[r.rows[0].id]--;
  assert.equal(finish(sim,r).ok,false);
  assert.equal(job.assigned,null);assert.equal(job.hubClaim,undefined);
  console.log('PASS stale stock plan refuses and releases claim');
}
{
  const {sim,job}=delivery();const r=start(sim,job);assert.ok(finish(sim,r).ok);
  const sh=sim.s.shop; let id;
  for(const fx of sh.fx) for(const [k,n] of Object.entries(fx.stock)) if(n>0) {sh.back[k]=(sh.back[k]||0)+n;fx.stock[k]=0;id=k;}
  assert.ok(id); // controlled empty display with the same paid goods now in its backroom
  let restock;
  for(let i=0;i<40 && !restock;i++) {step(sim);restock=sim.s.tasks.find(t=>t.type==='retail_restock');}
  assert.ok(restock);
  const target=clone(sim), j2=target.s.tasks.find(t=>t.id===restock.id);
  const plan=start(sim,restock);assert.ok(plan.ok,plan.msg);assert.equal(plan.receive,false);
  assert.ok(target.reserveTaskWork(owner(target),j2));
  target.finishTask(j2,{kind:'staff',role:'owner',sid:owner(target).id,task:j2.id});
  assert.ok(finish(sim,plan).ok);
  assert.deepEqual(sim.s.shop,target.s.shop);
  assert.ok(displayStock(sim.s.shop,id)>0);
  console.log('PASS bounded genuine restock moves the same real stock as the ordinary job');
}
{
  const {sim,job}=delivery(), other=delivery().sim;
  assert.ok(retailJobCheck(sim,job).ok);
  const o=owner(sim);sim.syncStaffWork(o); o.workUsed=sim.workCapacity(o);
  assert.equal(retailJobCheck(sim,job).why,'hours');
  assert.equal(start(sim,job).ok,false);
  o.workUsed=0;
  const r=start(sim,job);assert.ok(r.ok);
  assert.equal(finish(other,r).ok,false,'no claim on other property');
  assert.ok(leave(sim,r).ok);
  assert.equal(sim.dispatch({type:'hire',role:'porter'}).ok,true);
  const delegated=sim.dispatch({type:'delegateTask',task:job.id});
  assert.ok(delegated.ok,delegated.msg);
  assert.equal(retailJobCheck(sim,job).why,'claimed');
  assert.equal(start(sim,job).ok,false);
  let limit=600;while(sim.s.tasks.includes(job)&&limit--)step(sim);
  assert.ok(!sim.s.tasks.includes(job),'normal staff settlement continues');
  assert.equal(sim.s.shop.dock.length,0);
  console.log('PASS hours, other property refusal and normal delegated completion');
}
console.log('ALL 5 ART OF PLAY SUPPLY CHECKS PASSED');
