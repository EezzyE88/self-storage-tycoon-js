// The visit holds the cart and expires on its ordinary clock. Only a completed
// service marks the visitor. Drafts, quotes and claims never enter a save.
import {profile,loadFor,remember,goodwill,room,outcome,priorities} from './connection.js';
import {inspect} from './packing.js';
import {chargeStaffMinutes} from './delegation.js';
import {recordWorkCategory} from "./workreport.js";
import {toMin} from './worktime.js';
import {lockedOut} from './lostkey.js';
import {jammedUnit} from './maint.js';
import {customerHistory} from './customeraccounts.js';
import {WORK, OFFICE_HOURS} from './data.js';
import {turnoverWork} from './scenariorules.js';

const claims=new WeakMap();
const clear=(s,u)=>u?.type==='unit' && ['drive','interior'].includes(u.access) &&
  /^\d+x\d+$/.test(u.size) && Number.isFinite(+u.num) && Number.isInteger(u.id) && u.cstate==='operating' && !u.blocked &&
  !u.retrofitOrder && !u.overlock && !lockedOut(s,u.id) && !jammedUnit(s,u.id);

function visitor(sim,a) {
  const s=sim.s;
  if (a.kind!=='cust' || a.st!=='atunit' || a.movingDone || a.failed || !(a.wait>0) ||
      !['bigaccess','movein','access'].includes(a.vt)) return;
  const u=s.objects[a.unit], t=s.tenants[a.tenant], l=s.leases[t?.lease];
  if (!Number.isInteger(a.id) || !Number.isFinite(a.wait) || !clear(s,u) || !t || t.leaving || !l || l.tenant!==t.id || l.unit!==u.id ||
      u.lease!==l.id || !Number.isFinite(l.rent) || !Number.isInteger(l.nextBill) || l.status!=='current' || l.balance || l.fees ||
      u.commercial!==(a.vt==='movein'?'reserved':'occupied')) return;
  const cart=a.cart && s.carts.find(c=>c.id===a.cart && c.st==='inuse' && c.cond>=.2);
  if (a.cart && (!cart || s.agents.some(b=>b!==a && b.cart===a.cart))) return;
  return {a,u,t,l,cart};
}

function crew(sim,role,minutes) {
  const s=sim.s;
  return s.staff.find(st=>{
    if(st.role!==role || toMin(sim.workCapacity(st))-(st.workDay===sim.day?toMin(st.workUsed):0)<minutes) return false;
    const a=s.agents.find(b=>b.sid===st.id);
    if (!a || a.task || a.queue?.length || sim.ownerServing(st) ||
        (sim.inspectionWorker?.t===s.t && sim.inspectionWorker.sid===st.id)) return false;
    if(role==='manager') return a.st==='office' && sim.hour>=OFFICE_HOURS[0] && sim.hour<OFFICE_HOURS[1];
    return role==='owner' || (sim.onShift() && ['idle','office','roam'].includes(a.st));
  });
}

// Only a bulky interior visit generates a request for easier drive-up access.
// The tenant consents to equivalent space and protection, never a rent increase.
function destinations(sim,{a,u,t,l,cart}) {
  const s=sim.s;
  if (!cart || a.vt!=='bigaccess' || u.access!=='interior' || l.rentNotice ||
      l.holdUntil>s.t || s.visits.some(v=>v.tenant===t.id || v.unit===u.id) ||
      s.agents.some(b=>b!==a && (b.tenant===t.id || b.unit===u.id)) ||
      s.tasks.some(job=>job.obj===u.id) || s.convos.some(c=>c.obj===u.id)) return [];
  return sim.objs('unit').filter(d=>d.access==='drive' && !d.f && d.size===u.size &&
    d.env===u.env && d.commercial==='ready' && !d.lease && clear(s,d) &&
    !s.tasks.some(job=>job.obj===d.id) && !s.agents.some(b=>b.unit===d.id) &&
    sim.askFor(d)>0 && sim.askFor(d)<=l.rent);
}

export function movingOffers(sim) {
  const s=sim.s, offers=[];
  if (!s.open || s.lesson || (s.tut?.on && !s.tut.done) ||
      !s.staff.some(st=>st.role==='owner' && s.agents.some(a=>a.sid===st.id))) return offers;
  for(const agent of s.agents) {
    const v=visitor(sim,agent);
    if(!v) continue;
    const {a,u,t,l,cart}=v;
    const p=profile(t,l), previous=l.connection?.last;
    const prior=previous && room(s,u);
    const ready=prior && inspect(prior.box,prior.plan).easy;
    const offer=(id,d=null)=>{
      const price=d?sim.askFor(d):l.rent;
      const key=[a.id,id,d?.id||0].join('-');
      const terms=JSON.stringify([key,s.t,u.num,t.sat,a.t0,a.wait,a.vt,u.id,u.size,u.env,u.access,u.f,t.id,t.accountId,
        l.id,l.rent,l.nextBill,price,l.connection,cart?.id,cart?.uses,d?.num]);
      offers.push({key,terms,id,unit:u.num,size:u.size,floor:1+(+u.f||0),access:u.access,
        dest:d?.num,rent:l.rent,price,bill:l.nextBill,wait:a.wait,cart:cart?+cart.id:null,
        p,lease:l.id,name:t.name,weights:priorities(t,l),lastWorker:previous?.worker,previous:previous?.note,ready:!!ready,
        box:loadFor(p,u.size,id===6)});
    };
    if(cart && a.needCart && u.access==='interior') offer(6);
    for(const d of destinations(sim,v)) offer(17,d);
    // The tenant is present and asks for a clear path to their everyday kit
    // only while unpacking a bulky load. No entry on unattended tenancies.
    if(a.vt==='bigaccess') offer(22);
  }
  return offers;
}

export function openMove(sim,key) {
  const q=movingOffers(sim).find(o=>o.key===key);
  if(!q) return;
  const token={};
  claims.set(sim,{token,key,terms:q.terms});
  return {token,q};
}
export function leaveMove(sim,token) {
  if(claims.get(sim)?.token===token) claims.delete(sim);
}

export function forecast(sim,q,plan,escort=false) {
  const fit=inspect(q.box,plan);
  if(!fit.trips) return fit;
  const terms=q.id===17?10:0;
  const minutes=(escort?5:0)+(q.id===6?10:q.id===17?35:20)+5*(q.floor-1)+
    10*(fit.trips-1)+(fit.safe?5:0)+(fit.easy && !q.ready?5:0);
  const owner=crew(sim,'owner',minutes+terms), porter=crew(sim,'porter',minutes);
  const manager=terms && crew(sim,'manager',terms);
  const gain=goodwill(q.p,fit)+(q.id===17?1:0);
  const wait=Math.max(1,q.wait+minutes-(q.id===6?40:0));
  return {...fit,minutes,terms,wait,gain,owner,porter,manager,delegate:!!(porter && (!terms || manager))};
}

// No reservation or new lease. Prepare turnover before changing either unit.
// The visitor waits at the pickup point then returns the cart. No second
// door cycle on either unit. All future visits follow the existing lease.
function transfer(sim,v,d,price) {
  const {s}=sim, {u,l,t}=v, account=s.customerAccounts?.[t.accountId];
  if(!account?.leaseIds.includes(l.id)) return false;
  const before=[s.tasks.length,sim.events.length,s.nextId];
  const history={events:[...account.events]};
  customerHistory(history,sim.day,'transfer',`Unit ${u.num} to ${d.num} · $${price}/mo`,l.id);
  try {
    if(!sim.addTask({type:'makeready',need:'makeready',obj:u.id,label:'Prepare '+u.name,
      work:turnoverWork(s,WORK.makeready)})) throw Error('Unavailable');
  } catch {
    [s.tasks.length,sim.events.length,s.nextId]=before;
    return false;
  }
  Object.assign(u,{lease:null,commercial:'unready',vacatedAt:s.t,doorOpen:false});
  Object.assign(d,{lease:l.id,commercial:'occupied'});
  Object.assign(l,{unit:d.id,rent:price});
  v.a.unit=d.id;
  account.events=history.events;
  return true;
}

export function settleMove(sim,{token,plan,delegate=false,escort=false}) {
  const claim=claims.get(sim);
  const fail=msg=>({ok:false,msg});
  if(!claim || claim.token!==token) return fail('This plan is closed.');
  const q=movingOffers(sim).find(o=>o.terms===claim.terms);
  if(!q) return fail('Visit or terms changed. Reopen the request.');
  if(escort && q.id!==6) return fail('Escort needs a cart job.');
  const f=forecast(sim,q,plan,escort);
  if(!f.trips) return fail(f.error || 'Place every item first.');
  if(!(delegate?f.delegate:f.owner)) return fail('Coverage changed. Review staff hours.');
  const [agent,,dest]=q.key.split('-').map(Number);
  const v=visitor(sim,sim.s.agents.find(a=>a.id===agent));
  if(dest && !transfer(sim,v,sim.s.objects[dest],q.price)) return fail('Could not prepare turnover. Original lease kept.');
  if(delegate) {
    chargeStaffMinutes(sim,f.porter,f.minutes);
    if(f.terms) chargeStaffMinutes(sim,f.manager,f.terms);
  } else {
    chargeStaffMinutes(sim,f.owner,f.minutes+f.terms);
    sim.recordLocalOwnerWork(f.minutes+f.terms);
  }
  recordWorkCategory(sim,delegate?"porter":"owner","property work",f.minutes);
  if(f.terms) recordWorkCategory(sim,delegate?"manager":"owner","property work",f.terms);
  if(escort) v.a.escortCart=true;
  v.a.movingDone=q.id;
  v.a.wait=f.wait;
  remember(sim,v,q,plan,f,delegate);
  const old=v.t.sat;
  v.t.sat=Math.min(1,old+f.gain/100);
  outcome(sim,v.l,old,v.l.connection.last.by+' · '+(f.easy?'handy kit':'kit at back')+(f.safe?', glass separated':''));
  claims.delete(sim);
  return {ok:true,msg:`${delegate?'Staff':'Owner'} · ${f.trips} trip${f.trips===1?'':'s'} · ${f.minutes+f.terms} work min. ${f.wait} min left on visit. Satisfaction +${((v.t.sat-old)*100).toFixed(1)} pts. `+
    (dest?`Unit ${q.dest} occupied. ${q.unit} queued for cleaning. $${q.price} on day ${q.bill}.`:escort?'Return escort booked if the path stays open.':'Lease unchanged.')};
}
