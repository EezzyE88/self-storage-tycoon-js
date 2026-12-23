import assert from 'node:assert/strict';
import {Sim} from '../../js/sim.js';
import {catalogueStarter} from '../../js/fo1catalogue.js';
import {sbDefaults} from '../../js/scenarios.js';
import {nextWelcome,openWelcome,leaveWelcome} from '../../js/welcome.js';
import {movingOffers,openMove} from '../../js/moving.js';
import {arrange} from '../../js/packing.js';
import {moveOutCheck} from '../../js/moveout.js';
import {toMin} from '../../js/worktime.js';
import {HUB_CATALOGUE} from '../../js/hub.js';

const base=await import(process.argv[2]+'/js/fo1catalogue.js');
const options={...sbDefaults('business'),start:'starter'};
const copy=g=>new Sim(JSON.parse(JSON.stringify(g.s)));
const claim=g=>openWelcome(g,121);
const answer=(g,c,kind='note',actor='owner')=>g.dispatch({type:'welcome',token:c.token,kind,actor});
const used=(g,role)=>toMin(g.s.staff.find(st=>st.role===role).workUsed);
const hire=(g,role)=>assert.ok(g.dispatch({type:'hire',role}).ok);
let groups=0, sample;
function test(title,fn){fn();console.log('PASS',title);groups++;}
function step(g){
  g.step();
  if(g.s.t%1440===0)for(const c of [...g.s.convos])g.dispatch({type:'convo',id:c.id,i:c.key.startsWith('mo')?1:0});
}

test('catalogue continuity and real Starter lease, reschedule, daily unattended equivalence',()=>{
  assert.equal(HUB_CATALOGUE.length,25);
  assert.deepEqual(HUB_CATALOGUE.filter(x=>x.status==='live').map(x=>x.n),[1,2,3,4,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,25]);
  const g=catalogueStarter(options),old=base.catalogueStarter(options);
  const ids=new Set();
  for(let i=0;i<14*1440;i++){
    step(g);step(old);
    const offer=nextWelcome(g);
    if(offer)ids.add(offer.id);
    if(g.s.t===7181) {
      assert.equal(g.s.objects[9].commercial,'reserved');
      assert.equal(g.s.leases[121].tenant,120);
      assert.equal(g.s.visits.find(v=>v.tenant===120).t,7409);
      assert.ok(!offer); // arrival is outside gate hours, awaiting normal reschedule
    }
    if(g.s.t===7920) {
      assert.deepEqual(offer,{id:121,num:1007,at:9107});
      sample=copy(g);sample.s.speed=0;
    }
    if(g.s.t===9107)assert.ok(!offer);
    if(g.s.t===9460)assert.equal(g.s.objects[9].commercial,'occupied');
    if(g.s.t%1440===0)assert.ok(JSON.stringify(g.s)===JSON.stringify(old.s),'day '+g.day);
  }
  console.log('14 days, unique offered lease IDs',Array.from(ids));
});
test('draft is read-only, cancel, reload, replacement and property separation',()=>{
  const g=copy(sample),state=JSON.stringify(g.s),c=claim(g);
  assert.ok(c.card.plans.note.owner && !c.card.plans.note.staff);
  assert.ok(c.card.deskClosed);
  assert.equal(c.card.plans.note.gain,.012);
  assert.ok(JSON.stringify(g.s)===state);
  leaveWelcome(g,c.token);assert.ok(!answer(g,c).ok);
  const first=claim(g),second=claim(g),other=copy(g);
  assert.ok(!answer(g,first).ok && !answer(other,second).ok);
  assert.ok(!answer(g,second,'other').ok);
  assert.ok(nextWelcome(other) && answer(other,claim(other)).ok);
  assert.ok(JSON.stringify(g.s)===state);
});
for(const [kind,actor] of [['note','routine'],['note','owner'],['tour','owner'],['note','staff'],['tour','staff']]){
  test(kind+' / '+actor+' exact charge, repeat, save, occupied through ordinary visit',()=>{
    const g=copy(sample),s=g.s;
    if(actor==='staff'){hire(g,'clerk');if(kind==='tour')hire(g,'porter');}
    const c=claim(g),p=c.card.plans[kind],before=copy(g),left=used(g,'owner');
    const l=s.leases[121],{rent,nextBill}=l;
    const result=answer(g,c,kind,actor);
    assert.ok(result.ok,result.msg);assert.equal(s.speed,0);
    assert.equal(used(g,'owner')-left,actor==='owner'?p.minutes:0);
    if(actor==='staff'){
      assert.equal(used(g,'clerk'),p.desk);
      if(p.field)assert.equal(used(g,'porter'),p.field);
    }
    assert.equal(s.tenants[120].sat,actor==='routine'?.8:.8+p.gain);
    assert.equal(s.cash,before.s.cash);
    assert.deepEqual(s.visits,before.s.visits);
    assert.deepEqual(s.tasks,before.s.tasks);
    assert.equal(s.rngS,before.s.rngS);
    assert.equal(s.objects[9].commercial,'reserved');
    const settled=JSON.stringify(s);
    assert.ok(!answer(g,c,kind,actor).ok);assert.equal(JSON.stringify(s),settled);
    const saved=copy(g);
    assert.ok(!claim(saved) && !answer(saved,c,kind,actor).ok);
    while(saved.s.t<9460)saved.step();
    assert.equal(saved.s.objects[9].commercial,'occupied');
    assert.equal(saved.s.objects[9].lease,l.id);
    assert.deepEqual([saved.s.leases[121].rent,saved.s.leases[121].nextBill],[rent,nextBill]);
    assert.equal(saved.s.speed,0);
  });
}
test('stale context, debt, changes to access, gate, timetable or booking reject',()=>{
  for(const change of [
    g=>g.s.leases[121].unit++, g=>g.s.tenants[120].leaving=true,
    g=>g.s.objects[9].commercial='occupied',g=>g.s.objects[9].overlock=true,
    g=>g.s.objects[9].blocked=true,g=>g.s.objects[9].rd={jam:true},
    g=>g.s.leases[121].balance=1,g=>g.s.leases[121].status='auction',
    g=>g.s.leases[121].rent++,g=>g.s.visits.find(v=>v.tenant===120).t++,
    g=>g.s.visits=g.s.visits.filter(v=>v.tenant!==120),g=>g.s.staff[0].workUsed=8,
    g=>g.s.objects[84].cond=0,g=>g.s.open=false,g=>g.s.agents=g.s.agents.filter(a=>!a.sid),
    g=>g.s.visits=g.s.visits.map(v=>({...v})),g=>g.step()
  ]){
    const g=copy(sample),c=claim(g);change(g);
    const state=JSON.stringify(g.s);
    assert.ok(!answer(g,c).ok,String(change));assert.ok(JSON.stringify(g.s)===state,String(change));
  }
});
test('duplicate pending records settle once, bounded benefit, short window, after hours',()=>{
  const g=copy(sample),s=g.s,v=s.visits.find(v=>v.tenant===120);
  s.tenants[120].sat=.999;
  s.visits.push({...v});
  assert.ok(answer(g,claim(g)).ok);
  assert.equal(s.tenants[120].sat,1);assert.ok(!nextWelcome(g));
  const h=copy(sample);
  h.s.visits.find(x=>x.tenant===120).t=h.s.t+8;
  assert.ok(!claim(h).card.plans.tour.fits);
  assert.ok(answer(h,claim(h)).ok);
  const late=copy(sample);hire(late,'clerk');late.s.t=6*1440-240;
  assert.ok(!claim(late).card.plans.note.staff);
});
test('staff contention and Owner takeover never partially charge',()=>{
  const g=copy(sample);
  hire(g,'clerk');
  assert.ok(!answer(g,claim(g),'tour','staff').ok);
  hire(g,'porter');
  const c=claim(g);
  assert.ok(c.card.plans.tour.staff);
  g.s.agents.find(a=>a.role==='porter').task=999;
  assert.ok(!answer(g,c,'tour','staff').ok);
  assert.equal(used(g,'clerk'),0);
  assert.ok(answer(g,claim(g),'tour','owner').ok);
  assert.equal(used(g,'porter'),0);
});
test('real interior turnover fixture, new reservation, welcome then independent cart loading',()=>{
  const g=copy(sample),s=g.s;g.ensure();
  const u=g.objs('unit').find(u=>u.access==='interior' && u.lease);
  g.endLease(s.leases[u.lease],'moveout');
  const task=s.tasks.find(t=>t.obj===u.id && t.type==='makeready');
  assert.equal(nextWelcome(g).id,121);
  g.finishTask(task,null);assert.equal(u.commercial,'ready');
  const l=g.signLease(u,{});
  assert.ok(!moveOutCheck(g,task).ok);
  const c=openWelcome(g,l.id);
  assert.ok(c.card.interior && c.card.plans.tour.gain===.025);
  assert.ok(answer(g,c,'tour').ok);
  assert.equal(nextWelcome(g).id,121);
  let loaded=0;
  while(s.t<8800){
    g.step();
    const q=movingOffers(g).find(x=>x.unit===u.num && x.id===6);
    if(q){
      assert.ok(!openWelcome(g,l.id));
      const move=openMove(g,q.key);
      assert.ok(g.dispatch({type:'moving',token:move.token,plan:arrange(q.box,true)}).ok);
      loaded++;
    }
  }
  assert.equal(loaded,1);assert.equal(u.commercial,'occupied');assert.equal(l.welcome,'tour');
});
test('staffed property stress fixture: one Owner, busy counter, site change and stale claim',()=>{
  const sites=Array.from({length:8},()=>copy(sample));
  const props=sites.map(sim=>({sim}));
  let host=sites[0];
  for (const g of sites) {
    g.ensure();
    if(g!==host)g.detachCompanyOwner();
    g.beginOwnerWorkTracking('new');
    g.companyOwner=()=>({sim:host,staff:host.s.staff.find(x=>x.role==='owner'),properties:props});
    hire(g,'clerk');hire(g,'porter');
  }
  const featured=()=>sites.filter(nextWelcome);
  assert.equal(featured().length,1);
  const pending=claim(host);
  const budget=used(host,'owner');
  const next=sites[1];next.installCompanyOwner(host.detachCompanyOwner());host=next;
  assert.ok(!answer(sites[0],pending).ok);
  assert.equal(featured().length,1);assert.equal(featured()[0],host);
  const job=claim(host);
  assert.ok(job.card.plans.tour.staff);
  host.s.officeQ.push(99999);host.s.agents.push({id:99999,kind:'cust',st:'office'});
  assert.ok(!answer(host,job,'tour','staff').ok);
  assert.equal(used(host,'porter'),0);
  assert.equal(used(host,'clerk'),0);
  assert.ok(answer(host,claim(host),'tour','owner').ok);
  assert.equal(used(host,'owner'),budget+20);
  assert.equal(host.s.today.ownerLocal.minutes,20);
  assert.equal(featured().length,0);
  assert.equal(sites.filter(g=>g.s.leases[121].welcome).length,1);
});
console.log('ALL PASS: '+groups+' welcome groups');
