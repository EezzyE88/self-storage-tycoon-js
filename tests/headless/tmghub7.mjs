import assert from 'node:assert/strict';
import {Sim} from '../../js/sim.js';
import {catalogueStarter} from '../../js/fo1catalogue.js';
import {sbDefaults} from '../../js/scenarios.js';
import {manifest,inspect,arrange} from '../../js/packing.js';
import {movingOffers,forecast,openMove,leaveMove} from '../../js/moving.js';
import {toMin} from '../../js/worktime.js';

let passed=0;
function test(label,fn){fn();console.log('PASS',label);passed++;}
const options={...sbDefaults('business'),start:'starter'};
const baseline=await import(process.argv[2]+'/js/fo1catalogue.js');
const sim=catalogueStarter(options), old=baseline.catalogueStarter(options);
const copy=g=>new Sim(JSON.parse(JSON.stringify(g.s)));
let sample;
test('real visits and unattended equivalence',()=>{
  const keys=new Set();
  for(const g of [sim,old]) {
    const s=g.s;
    function price(v){for(const key in s.market.ask) g.dispatch({type:'setRent',key,v});}
    price(180);
    while(g.day<15) {
      if(s.t===5350) price(100);
      g.step();
      if(s.t%1440===0) for(const c of [...s.convos]) g.dispatch({type:'convo',id:c.id,i:c.key.startsWith('mo')?1:0});
      if(g===sim && s.t%5===0) {
        const list=movingOffers(g);
        for(const o of list) keys.add(o.key);
        if(s.t===5615) {assert.deepEqual(list.map(o=>o.id),[6,17,22]);sample=copy(g);}
      }
    }
  }
  console.log('14 days, service options',keys.size,'visits',new Set([...keys].map(k=>k.split('-')[0])).size);
  assert.ok(JSON.stringify(sim.s)===JSON.stringify(old.s));
});
const agent=g=>g.s.agents.find(a=>a.id===109);
const lease=g=>g.s.leases[g.s.tenants[agent(g).tenant].lease];
const start=(g,id)=>openMove(g,movingOffers(g).find(q=>q.id===id).key);
const answer=(g,c,delegate=false,plan=arrange(c.q.box,true))=>g.dispatch({type:'moving',token:c.token,plan,delegate});
test('layouts, rotation, overlap, clearance, weight and malformed input',()=>{
  for(let n=0;n<12;n++) for(const cart of [true,false]) for(const size of ['5x10','10x10']) {
    const b=manifest(n,cart,size);
    for(const careful of [true,false]) {
      const p=arrange(b,careful);
      assert.deepEqual(arrange(b,careful),p);
      assert.equal(inspect(b,p).safe,careful);
      assert.ok(inspect(b,p).easy);
      p[1]=p[0];assert.ok(inspect(b,p).error);
    }
    for(const at of [-1,99,NaN,1.1,b.cols-1]) assert.ok(inspect(b,[{at,trip:0,turn:false},null,null,null]).error);
    const rot=[{at:0,trip:0,turn:true},null,null,null];
    assert.ok(!inspect(b,rot).error);
    if(!cart) {rot[0].at=2;assert.ok(inspect(b,rot).error);}
    if(cart && n%3===0) {
      const plan=arrange(b,true);plan[1]={at:2,trip:0,turn:false};
      assert.match(inspect(b,plan).error,/capacity/);
    }
  }
});
for(const id of [6,17,22]) {
  test(id+' read-only draft, cancel, replacement, reload, expiration',()=>{
    const g=copy(sample), before=JSON.stringify(g.s), c=start(g,id);
    const quick=forecast(g,c.q,arrange(c.q.box,false)),care=forecast(g,c.q,arrange(c.q.box,true));
    assert.ok(quick.minutes<care.minutes && quick.gain<care.gain);
    assert.equal(JSON.stringify(g.s),before);
    const other=copy(g);
    assert.ok(!answer(other,c).ok && start(other,id));
    leaveMove(g,c.token);assert.ok(!answer(g,c).ok);
    const d=start(g,id);start(g,id===6?22:6);assert.ok(!answer(g,d).ok);
    const e=start(g,id);g.step();assert.ok(!answer(g,e).ok);
  });
  test(id+' exclusive settlement, pause, capacity, repeat and cart return',()=>{
    const g=copy(sample),s=g.s;s.speed=0;
    const a=agent(g),t=s.tenants[a.tenant],st=s.staff[0], l=lease(g), unit=l.unit;
    const {nextBill,rent}=l, before=[s.cash,s.t,s.speed,s.carts.length,Object.keys(s.leases).length];
    const left=toMin(g.workRemaining(st)), sat=t.sat;
    const c=start(g,id),f=forecast(g,c.q,arrange(c.q.box,true));
    assert.ok(!answer(g,c,false,[null,null,null,null]).ok);
    const r=answer(g,c);assert.ok(r.ok,r.msg);
    assert.equal(left-toMin(g.workRemaining(st)),f.minutes+f.terms);
    assert.equal(a.wait,f.wait);assert.equal(t.sat,Math.min(1,sat+f.gain/100));
    assert.deepEqual([s.cash,s.t,s.speed,s.carts.length,Object.keys(s.leases).length],before);
    assert.equal(movingOffers(g).length,0);assert.ok(!answer(g,c).ok);
    const saved=copy(g);assert.equal(movingOffers(saved).length,0);assert.ok(!answer(saved,c).ok);
    if(id===17) {
      assert.equal(l.unit,9);assert.equal(s.objects[9].lease,l.id);assert.equal(s.objects[unit].lease,null);
      assert.equal(l.nextBill,nextBill);assert.equal(l.rent,100);assert.equal(t.lease,l.id);
      assert.equal(s.tasks.filter(x=>x.obj===unit && x.type==='makeready').length,1);
      g.rnd=()=>0;g.billLease(l,nextBill);g.billLease(l,nextBill);assert.equal(s.cash,before[0]+100);
    } else assert.deepEqual([l.unit,l.rent],[unit,rent]);
    for(let i=0;i<480;i++)saved.step();
    assert.ok(!agent(saved));assert.ok(!saved.s.agents.some(b=>b.cart===34));
    assert.notEqual(saved.cartById(34).st,'inuse');
  });
}
test('eligibility, consent, cart and transfer contention',()=>{
  for(const change of [
    g=>agent(g).vt='moveout',g=>agent(g).cart=null,g=>g.cartById(34).st='stray',
    g=>lease(g).balance=1,g=>lease(g).status='auction',g=>lease(g).rentNotice={},
    g=>g.s.tenants[agent(g).tenant].leaving=true,g=>g.s.objects[9].commercial='occupied',
    g=>g.s.objects[9].blocked=true,g=>g.s.objects[9].commercial='unready',g=>g.s.objects[9].lease=321,
    g=>g.s.objects[9].env='climate',g=>g.s.objects[9].size='10x20',g=>g.s.objects[9].access='interior',
    g=>g.s.visits.push({tenant:agent(g).tenant,kind:'moveout',t:g.s.t+30}),
    g=>g.askFor=()=>99,g=>lease(g).rent++,g=>g.s.staff[0].workUsed=8,
    g=>g.s.staff[0].role='porter',g=>g.s.agents.push({cart:34})
  ]) {
    const g=copy(sample),c=start(g,17);change(g);
    const before=JSON.stringify(g.s);
    assert.ok(!answer(g,c).ok,String(change));assert.ok(JSON.stringify(g.s)===before,String(change));
  }
});
test('turnover exception rolls back task, event and ID',()=>{
  const g=copy(sample),c=start(g,17),add=g.addTask.bind(g),before=JSON.stringify(g.s);
  g.addTask=job=>{add(job);throw Error('interrupt');};
  assert.ok(!answer(g,c).ok);assert.equal(g.events.length,0);assert.ok(JSON.stringify(g.s)===before);
});
test('accelerated staffed shift, no delegation without both roles, Owner takeover',()=>{
  for(const id of [6,17,22]) {
    const g=copy(sample),s=g.s;s.t=3*1440+600;
    for(const role of ['porter','manager'])g.dispatch({type:'hire',role});
    const c=start(g,id),plan=arrange(c.q.box,true),f=forecast(g,c.q,plan);
    assert.ok(f.delegate);
    f.porter.workUsed=8;f.porter.workDay=g.day;
    assert.ok(!answer(g,c,true).ok);
    f.porter.workUsed=0;
    if(id===17){f.manager.workUsed=8;f.manager.workDay=g.day;assert.ok(!answer(g,c,true).ok);f.manager.workUsed=0;}
    assert.ok(answer(g,c,true).ok);assert.ok(!answer(g,c).ok);
    assert.equal(toMin(f.porter.workUsed),f.minutes);
    if(id===17) assert.equal(toMin(f.manager.workUsed),10);
  }
});
test('cart escort, unavailable inventory, protected access and takeover',()=>{
  const g=copy(sample),s=g.s;
  s.objects[9].commercial='unready';
  assert.deepEqual(movingOffers(g).map(q=>q.id),[6,22]);
  const u=s.objects[agent(g).unit];
  u.overlock=true;assert.equal(movingOffers(g).length,0);u.overlock=false;
  const c=start(g,6),plan=arrange(c.q.box,true);
  assert.equal(forecast(g,c.q,plan,true).minutes-forecast(g,c.q,plan).minutes,5);
  assert.ok(g.dispatch({type:'moving',token:c.token,plan,escort:true}).ok);
  const saved=copy(g);
  for(let i=0;i<300;i++) saved.step();
  assert.equal(saved.cartById(34).st,'corral');
  const other=copy(sample);
  other.s.t=3*1440+600;
  other.dispatch({type:'hire',role:'porter'});
  const claim=start(other,22), f=forecast(other,claim.q,arrange(claim.q.box,true));
  assert.ok(f.delegate && f.owner);
  assert.ok(answer(other,claim).ok);assert.ok(!f.porter.workUsed);
});
console.log('ALL PASS: '+passed+' moving groups');
