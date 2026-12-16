// MG-15. A reservation already has a lease, paid first month and scheduled
// arrival. No new scheduler, task, deadline, fee or arrival dependency.
import { ACCESS_HOURS, OFFICE_HOURS, MIN_PER_DAY } from './data.js';
import { lockedOut } from './lostkey.js';
import { jammedUnit } from './maint.js';
import { chargeStaffMinutes } from './delegation.js';
import { recordWorkCategory } from './workreport.js';
import { toMin } from './worktime.js';
import { unitFace } from './unitface.js';

const claims = new WeakMap();
const guided = s => s.lesson || (s.tut?.on && !s.tut.done);

function eligible(s, v) {
  if (v.kind !== 'movein' || !Number.isInteger(v.t) || v.t < s.t + 5) return false;
  const hour = (v.t % MIN_PER_DAY) / 60;
  if (hour < ACCESS_HOURS[0] || hour > ACCESS_HOURS[1] - .5) return false;
  const u = s.objects[v.unit], t = s.tenants[v.tenant], l = s.leases[t?.lease];
  return u?.type === 'unit' && u.cstate === 'operating' && u.commercial === 'reserved' &&
    !u.overlock && !u.blocked && !u.retrofitOrder && !lockedOut(s,u.id) && !jammedUnit(s,u.id) &&
    t && !t.leaving && Number.isFinite(t.sat) && t.sat < 1 && l && !l.welcome &&
    Number.isInteger(l.id) && l.id === t.lease && l.id === u.lease && l.unit === u.id &&
    u.id === v.unit && t.id === v.tenant && l.tenant === t.id && l.status === 'current' &&
    !l.balance && !l.fees && !s.agents.some(a => a.tenant === t.id && a.vt === 'movein');
}

// Feature just the next arrival. Selection does not build paths or touch RNG.
export function nextWelcome(sim) {
  const s = sim.s;
  if (!s.open || guided(s) || !s.staff.some(st => st.role === 'owner' && s.agents.some(a => a.sid === st.id))) return null;
  let first;
  for (const v of s.visits) if ((!first || v.t < first.t) && eligible(s,v)) first = v;
  if (!first) return null;
  const u = s.objects[first.unit];
  return { id:u.lease, num:Number(u.num), at:first.t };
}

function free(sim, role, minutes) {
  const s = sim.s;
  if (role === 'clerk' && (sim.hour < OFFICE_HOURS[0] || sim.mod + minutes > OFFICE_HOURS[1]*60 || sim.counterWaiting())) return;
  if (role === 'porter' && (!sim.onShift() || sim.mod + minutes > 20*60)) return;
  return s.staff.find(st => {
    if (st.role !== role || toMin(sim.workCapacity(st)) - (st.workDay === sim.day ? toMin(st.workUsed) : 0) < minutes) return false;
    const a = s.agents.find(x => x.sid === st.id);
    if (!a || a.task || a.queue?.length || sim.ownerServing(st) ||
        (sim.inspectionWorker?.t === s.t && sim.inspectionWorker.sid === st.id)) return false;
    return role === 'owner' || a.st === 'office' || (role === 'porter' && a.st === 'idle');
  });
}

function quote(sim,id) {
  const s = sim.s, l = s.leases[id];
  if (!l || nextWelcome(sim)?.id !== id) return;
  const u = s.objects[l.unit], t = s.tenants[l.tenant];
  const visit = s.visits.filter(v => v.tenant === t.id && v.unit === u.id && eligible(s,v))
    .sort((a,b) => a.t-b.t)[0];
  if (!visit) return;
  const gates = sim.routeGateIds();
  const gate = gates.find(g => sim.gateStatus(g) === 'operating' && sim.gateCanServeVisit(g,visit));
  const interior = u.access === 'interior', floor = (u.f || 0) + 1;
  const { L, D, dx, dz } = unitFace(u);
  const face = dx ? (dx > 0 ? 'east' : 'west') : (dz > 0 ? 'south' : 'north');
  const arrivalHour = (visit.t % MIN_PER_DAY) / 60;
  const deskClosed = arrivalHour < OFFICE_HOURS[0] || arrivalHour >= OFFICE_HOURS[1];
  const complex = interior || gates.length > 1;
  // Directions have extra value when the desk will be closed on arrival.
  const gateSide = gate == null ? null : s.objects[gate].x < s.W / 2 ? 'left' : 'right';
  const plans = {};
  for (const kind of ['note','tour']) {
    const tour = kind === 'tour';
    const desk = tour ? 10 : 5, field = tour ? (floor > 1 ? 15 : 10) : 0;
    const minutes = desk + field;
    const fits = gate != null && s.t + minutes <= visit.t && sim.mod + minutes <= MIN_PER_DAY;
    const owner = fits && free(sim,'owner',minutes);
    const clerk = fits && free(sim,'clerk',desk);
    const porter = fits && field && free(sim,'porter',field);
    const gain = Math.min(1-t.sat, tour ? (complex ? .025 : .015) : (deskClosed ? .012 : .01));
    plans[kind] = {desk,field,minutes,gain,owner:owner?.id,clerk:clerk?.id,porter:porter?.id,
      staff:!!(clerk && (!field || porter)),fits};
  }
  const card = {id, at:visit.t, num:Number(u.num), size:u.size, interior, floor, face, L, D,
    climate:u.env==='climate', gate, gateSide, deskClosed, complex, plans};
  const terms = JSON.stringify([s.t,u.id,t.id,l.start,l.rent,l.nextBill,t.sat,card]);
  return {card,terms,visit,l,t,u};
}

export function openWelcome(sim,id) {
  sim.ensure();
  const q = quote(sim,id);
  if (!q) return;
  const token = {};
  claims.set(sim,{...q,token});
  return {token,card:q.card};
}

export function leaveWelcome(sim,token) {
  if (claims.get(sim)?.token === token) claims.delete(sim);
}

export function finishWelcome(sim,{token,kind,actor}) {
  const c = claims.get(sim);
  const fail = {ok:false,msg:'The arrival or coverage changed. Recheck the reservation. No work booked.'};
  if (!c || token !== c.token || !['note','tour'].includes(kind) || !['owner','staff','routine'].includes(actor)) return fail;
  claims.delete(sim);
  const q = quote(sim,c.l.id);
  if (!q || q.terms !== c.terms || q.l !== c.l || q.u !== c.u || q.t !== c.t || q.visit !== c.visit) return fail;
  if (actor === 'routine') {
    q.l.welcome = 'routine';
    return {ok:true,msg:'Standard move-in. No extra time booked. The tenant keeps their scheduled visit.'};
  }
  const p = q.card.plans[kind];
  if (!(actor === 'owner' ? p.owner : p.staff)) return fail;
  // Resolve all capacity before charging either role. Both paths use the
  // same work ledger as moving assistance. No cash or reputation award.
  function book(sid,minutes) {
    const worker = sim.s.staff.find(st => st.id === sid);
    chargeStaffMinutes(sim,worker,minutes);
    if (worker.role === 'owner') sim.recordLocalOwnerWork(minutes);
    recordWorkCategory(sim,worker.role,'property work',minutes);
    return worker.name;
  }
  const who = actor === 'owner' ? book(p.owner,p.minutes) :
    book(p.clerk,p.desk) + (p.field ? ' & ' + book(p.porter,p.field) : '');
  q.l.welcome = kind;
  q.t.sat = Math.min(1,q.t.sat+p.gain);
  return {ok:true,msg:who+' · '+p.minutes+' work min · +'+(100*p.gain).toFixed(1)+' satisfaction points. Rent and arrival unchanged.'};
}
