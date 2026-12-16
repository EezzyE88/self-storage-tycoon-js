import assert from 'node:assert/strict';
import { Sim } from '../../js/sim.js';
import { catalogueStarter } from '../../js/fo1catalogue.js';
import { sbDefaults } from '../../js/scenarios.js';
import { tenantCalls, openCall, releaseCall } from '../../js/tenantcare.js';
import { HUB_CATALOGUE } from '../../js/hub.js';

const make = () => catalogueStarter({...sbDefaults('business'),start:'starter'});
const copy = sim => new Sim(JSON.parse(JSON.stringify(sim.s)));
const pick = sim => tenantCalls(sim)[0];
const begin = sim => openCall(sim,pick(sim).id);
const answer = (sim,claim,choice) => sim.dispatch({type:'tenantCall',token:claim.token,choice});
const lease = sim => sim.s.leases[sim.s.objects[sim.s.convos.find(x=>x.id===pick(sim).id).obj].lease];
let count = 0;
function test(label,fn){fn();count++;console.log('PASS',label);}
const sim = make(), s=sim.s, snapshots={};
s.speed=0;
for (const key in s.market.ask) {
  sim.dispatch({type:'setRent',key,v:Math.round(s.market.ask[key]*1.15)});
  sim.dispatch({type:'rentReview',key,pct:.15});
}
test('natural notice questions, relocation and price departure from real starter',()=>{
  while(sim.day<49) {
    sim.step();
    if(s.t%1440)continue;
    if([2,5,11,49].includes(sim.day))snapshots[sim.day]=copy(sim);
    for(const c of [...s.convos])sim.dispatch({type:'convo',id:c.id,i:c.key.startsWith('mo')?1:0});
  }
  assert.equal(pick(snapshots[2]).mid,202);
  assert.equal(tenantCalls(snapshots[5]).length,2);
  assert.deepEqual(Object.keys(pick(snapshots[11]).choices),['exit']);
  assert.equal(pick(snapshots[49]).rent,137);
  assert.ok(pick(snapshots[49]).choices.save);
  assert.equal(HUB_CATALOGUE.filter(x=>x.status==='live').length,14);
});
const at = d=>copy(snapshots[d]);
for (const yes of [true,false]) test('price retention '+(yes?'accept':'decline')+' once',()=>{
  const g=at(49), L=lease(g), tn=g.s.tenants[L.tenant], q=begin(g), cash=g.s.cash;
  let n=0;g.rnd=()=>{n++;return yes?0:.99;};
  const r=answer(g,q,'save');assert.ok(r.ok);assert.equal(r.declined,!yes);
  assert.equal(L.rent,yes?123:137);assert.equal(tn.leaving,!yes);
  assert.equal(g.s.visits.some(x=>x.tenant===tn.id&&x.kind==='moveout'),!yes);
  assert.equal(g.s.cash,cash);assert.equal(g.s.speed,0);
  assert.ok(!answer(g,q,'save').ok);assert.equal(n,1);
  assert.ok(!g.act_cv({op:'retain',tenant:tn.id}).ok);
  const after=copy(g);assert.equal(after.s.leases[L.id].rent,L.rent);
  assert.equal(after.s.customerAccounts[tn.accountId].events.filter(e=>e.kind==='tenant_call').length,1);
});
test('moving away cannot be bought back on call',()=>{
  const g=at(11),L=lease(g);
  assert.ok(!answer(g,begin(g),'save').ok);
  assert.ok(answer(g,begin(g),'exit').ok);
  assert.ok(g.s.tenants[L.tenant].leaving);
});
test('service recovery prioritizes existing repair without free completion',()=>{
  const g=at(49),L=lease(g),u=g.s.objects[L.unit],tn=g.s.tenants[L.tenant];
  g.dropConvo('mo'+tn.id);
  g.moveoutConvo(tn,L,u,false,'access');
  const gate=g.objs('gate')[0];gate.cond=0;const task=g.ensureRepairTask(gate);task.pri=0;
  assert.ok(pick(g).choices.fix);g.rnd=()=>0;
  assert.ok(answer(g,begin(g),'fix').ok);
  assert.equal(task.pri,2);assert.equal(gate.cond,0);assert.equal(L.rent,137);assert.ok(!tn.leaving);
});
for (const yes of [true,false]) test('negotiation '+(yes?'accept':'decline')+' and bill exactly once',()=>{
  const g=at(2), L=lease(g), q=begin(g), cash=g.s.cash, day=L.rentNotice.effectiveDay;
  let n=0;g.rnd=()=>{n++;return yes?0:.99;};
  assert.equal(answer(g,q,'split').declined,!yes);assert.ok(!answer(g,q,'split').ok);
  assert.equal(n,1);assert.equal(L.rent,188);assert.equal(g.s.cash,cash);
  assert.equal(L.rentNotice.rent,yes?202:216);
  const h=copy(g),l=h.s.leases[L.id];h.applyRentNotice(l,day-1);assert.equal(l.rent,188);
  h.s.t=(day-1)*1440+480;h.applyRentNotice(l,day);assert.equal(l.rent,yes?202:216);
  const sat=h.s.tenants[l.tenant].sat;h.applyRentNotice(l,day);assert.equal(h.s.tenants[l.tenant].sat,sat);
  assert.ok(!l.rentNotice);assert.ok(!pick(h));
});
test('hold and explain preserve current rent, hold blocks further reviews',()=>{
  for(const op of ['hold','explain']){
    const g=at(2), L=lease(g);assert.ok(answer(g,begin(g),op).ok);
    assert.equal(L.rent,188);assert.equal(!!L.rentNotice,op==='explain');
    if(op==='hold'){assert.equal(L.holdUntil,g.s.t+180*1440);assert.ok(!g.rentReviewCands('10x10|std').includes(L));}
  }
});
test('cancel, expiry, reload, duplicate claim and property separation',()=>{
  const g=at(5), h=at(5), q=begin(g);assert.ok(q);assert.equal(begin(g),null);
  assert.ok(!g.dispatch({type:'convo',id:q.card.id,i:0}).ok);
  assert.ok(!g.act_cv({op:'rateHold',lease:lease(g).id}).ok);
  assert.ok(!answer(h,q,'hold').ok);const fresh=copy(g);assert.ok(!answer(fresh,q,'hold').ok);
  assert.ok(begin(fresh));releaseCall(g,q.token);assert.ok(!answer(g,q,'hold').ok);
  assert.equal(tenantCalls(g).length,2);g.s.t+=481;assert.equal(tenantCalls(g).length,0);
});
test('stale tenant, balance, policy, price and notice rejected without draw',()=>{
  for(const change of [(g,l)=>l.tenant++, (g,l)=>l.balance=30,(g,l)=>l.rent++,(g,l)=>l.rentNotice.rent++,g=>g.s.policies.retention=false]){
    const g=at(change.length===1?49:2), l=lease(g), q=begin(g);
    change(g,l);g.rnd=()=>assert.fail('draw');assert.ok(!answer(g,q,q.card.choices.save?'save':'split').ok);
  }
});
test('manager delegation uses ordinary queue after hand-back',()=>{
  const g=at(49);g.dispatch({type:'hire',role:'manager'});g.s.t+=8*60;g.syncRequestHandling();
  const q=begin(g);assert.equal(q.card.staff,'Manager');g.convoTick();assert.ok(pick(g));
  releaseCall(g,q.token);g.convoTick();assert.ok(!pick(g));assert.ok(g.requestHistory().some(x=>x.msg.includes('Manager')));
});
const parent = await import(process.argv[2]+'/js/fo1catalogue.js');
const baseline=parent.catalogueStarter({...sbDefaults('business'),start:'starter'});
test('unattended pricing and requests match the released simulation daily',()=>{
  const a=make(), b=baseline;
  for(const g of [a,b])for(const key in g.s.market.ask){
    g.dispatch({type:'setRent',key,v:Math.round(g.s.market.ask[key]*1.15)});
    g.dispatch({type:'rentReview',key,pct:.15});
  }
  for(let d=1;d<=55;d++){
    for(let i=0;i<1440;i++){a.step();b.step();}
    tenantCalls(a);assert.ok(JSON.stringify(a.s)===JSON.stringify(b.s),'day '+d);
  }
});
console.log('ALL PASS: '+count+' tenant relationship groups');
