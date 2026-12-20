// SST MG-HUB-3: Lost-Key Service (MG-02), simulation side. No DOM.
// A genuine request from normal play: a tenant arrives for a routine access visit and cannot find the key to the lock on
// their own unit. They go home locked out and ask the office for help (a normal customer request). Booking the service
// (the Owner's answer, a Clerk or Manager's standing response, or the request's default) opens one real job, a 30-minute
// 'lockout' service at that unit: verify the tenant's ID against the lease, remove the old lock, and let them fit a new one.
// The Owner (Send Owner, automatic chores, or by hand in the Activity Hub) or a Tech does it; it settles once through the
// normal finishTask path. No fee, no rent, no reputation change: the service costs only staff time. When the property runs
// a shop the tenant buys the replacement disc lock there through the existing shop visit (retailTenantEvent 'lock').
// Declining asks the tenant to bring their own locksmith (a small satisfaction cost); an unanswered lockout costs a little
// satisfaction each day it stays open. A request that stops being genuine (lease ended, account past due and overlocked,
// tenant moving out) is withdrawn with its job; a restricted or unrelated unit can never be served.
// The chance is drawn from a hash of the run's random state, lease and minute, never from the game's random stream, so
// every run is identical to the previous build until the first lost key happens. State appears only with that first
// request (state.lk), so saves without one are unchanged.
import { retailTenantEvent } from './retailvisits.js';

export const LOSTKEY_RATE = 0.03;
export const LOSTKEY_GAP_DAYS = 5;     // at most one new lockout per property every 5 days (keeps large sites from a daily chore)      // per routine access visit, when the tenant and unit are eligible
export const LOSTKEY_WORK = 30;       // game minutes of staff time (kept here: js/data.js is a protected economy file)
// Who may do a lock service (added beside ROLES rather than in the protected js/data.js): the Owner and a Tech.
export function lostKeyRoleCan(role, t) { return !!(t && t.need === 'lockout' && (role === 'owner' || role === 'tech')); }
// Test seam (historical byte-identity comparisons only; see tests/headless/mg02_lostkey_shim.mjs). Always on in play.
export const LOSTKEY = { on: true };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function mix(a, b, c) {
  let h = Math.imul((a >>> 0) ^ 0x9e3779b9, 2654435761) ^ Math.imul((b >>> 0) + 0x7f4a7c15, 1597334677) ^ Math.imul((c >>> 0) + 0x165667b1, 3266489917);
  h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const numId = (v) => { const n = Number(v); if (Number.isFinite(n)) return n; let h = 7; for (const ch of String(v)) h = Math.imul(h, 31) + ch.charCodeAt(0) | 0; return h; };
function guided(s) { return !!(s.tut && s.tut.on && !s.tut.done) || !!s.lesson; }
function state(s) { return (s.lk ||= { v: 1, n: 0, done: 0, req: [] }); }
export function lostKeyRequests(s) { return s.lk && Array.isArray(s.lk.req) ? s.lk.req : []; }
export function lostKeyFor(s, unitId) { return lostKeyRequests(s).find((r) => r.unit === unitId) || null; }
export function lockedOut(s, unitId) { return !!s.lk && lostKeyRequests(s).some((r) => r.unit === unitId); }

// Is this unit, lease and tenant still a genuine case for a lock service? (Matching lease, occupied, account in good
// standing and not overlocked, tenant staying.)
export function lostKeyEligible(sim, unitId, leaseId) {
  const s = sim.s, u = s.objects[unitId], L = s.leases[leaseId], tn = L && s.tenants[L.tenant];
  if (!u || u.type !== 'unit' || u.lease !== leaseId || !L || L.unit !== unitId || !tn) return false;
  if (u.commercial !== 'occupied' || u.overlock || !['current', 'plan'].includes(L.status) || tn.leaving) return false;
  return true;
}
// The request behind a lockout job, when both still match and are genuine.
export function lostKeyValid(sim, t) {
  if (!t || t.type !== 'lockout') return null;
  const r = lostKeyFor(sim.s, t.obj);
  if (!r || r.lease !== t.lease || !lostKeyEligible(sim, r.unit, r.lease)) return null;
  return r;
}

// Called from arriveUnit for a routine access visit. Returns true when the tenant turned out to be locked out.
export function lostKeyAt(sim, ag, u) {
  const s = sim.s;
  if (!LOSTKEY.on || ag.vt !== 'access' || !u || !u.lease || guided(s)) return false;
  const L = s.leases[u.lease]; if (!L || L.tenant !== ag.tenant || !lostKeyEligible(sim, u.id, L.id)) return false;
  if (lostKeyRequests(s).length) return false; // one lockout at a time per property
  if (s.lk && Array.isArray(s.lk.hist) && s.lk.hist.some(([l, d]) => (l === L.id && sim.day - d < 90) || sim.day - d < LOSTKEY_GAP_DAYS)) return false; // not the same tenant again within 90 days; not another within 5
  if (mix(numId(s.rngS), numId(L.id), s.t) >= LOSTKEY_RATE) return false;
  reportLostKey(sim, u, L, ag);
  return true;
}
// The request itself (also the seam the rendered checks use to set up a lockout without waiting for one).
export function reportLostKey(sim, u, L, ag = null) {
  const s = sim.s; if (!lostKeyEligible(sim, u.id, L.id) || lostKeyFor(s, u.id)) return false;
  const tn = s.tenants[L.tenant], K = state(s);
  K.n++; K.req.push({ unit: u.id, lease: L.id, tenant: tn.id, day: sim.day, t: s.t, pen: 0 });
  K.hist = [...(Array.isArray(K.hist) ? K.hist : []).filter(([, d]) => sim.day - d < 90), [L.id, sim.day]].slice(-20);
  if (ag) { sim.thought(ag, "I can't find the key to my lock.", 'bad'); if (ag.cart) sim.dropCart(ag); sim.goToVehicle(ag); }
  sim.convo({ key: 'lk' + u.id, who: tn.name, obj: u.id, sev: 'attention', ttl: 8 * 60, def: 0, auto: 0,
    text: 'I lost the key to my lock on ' + u.name + ' and can\'t get in. Can you help?',
    actions: [{ label: 'Book a lock service (ID check, ' + (LOSTKEY_WORK / 60) + 'h)', action: { type: 'lostKeyBook', unit: u.id, lease: L.id } },
      // MG-HUB-3: the same booking, then the player walks out and does it at once (the UI opens the first-person service; the sim side is identical)
      { label: 'Help them in myself now (' + (LOSTKEY_WORK / 60) + 'h)', action: { type: 'lostKeyBook', unit: u.id, lease: L.id, self: true } },
      { label: 'Ask them to bring a locksmith', action: { type: 'lostKeyDecline', unit: u.id, lease: L.id } }] });
  sim.emit('lostkey', { unit: u.id, x: u.x, y: u.y, f: u.f || 0, who: tn.name });
  return true;
}

function dropJob(sim, t) {
  const s = sim.s;
  for (const ag of s.agents) { if (ag.task === t.id) { ag.task = null; if (ag.st === 'walk' || ag.st === 'work') ag.st = 'idle'; } if (ag.queue) ag.queue = ag.queue.filter((id) => id !== t.id); }
  if (t.workBooked) sim.refundTaskWork(s.staff.find((st) => st.id === t.workBooked), t);
  s.tasks = s.tasks.filter((x) => x !== t);
}
function closeRequest(sim, r, why) {
  const s = sim.s;
  s.lk.req = s.lk.req.filter((x) => x !== r);
  for (const t of s.tasks.filter((x) => x.type === 'lockout' && x.obj === r.unit)) dropJob(sim, t);
  sim.dropConvo('lk' + r.unit);
  if (why) sim.mgr(why, { request: true });
}

export function bookLostKey(sim, a) {
  const s = sim.s, r = lostKeyFor(s, a.unit), u = s.objects[a.unit];
  if (!r || r.lease !== a.lease || !lostKeyEligible(sim, r.unit, r.lease)) return { ok: false, resolved: true, msg: 'That lockout is no longer open.' };
  const have = s.tasks.find((t) => t.type === 'lockout' && t.obj === r.unit);
  if (have) return { ok: true, already: true, msg: 'Lock service already booked for ' + u.name + '.' };
  sim.addTask({ type: 'lockout', need: 'lockout', obj: r.unit, lease: r.lease, label: 'Lock service: ' + u.name + ' (lost key)', work: LOSTKEY_WORK });
  r.booked = sim.day;
  return { ok: true, msg: 'Lock service booked for ' + u.name + '. The Owner or a Tech can do it.' };
}
export function declineLostKey(sim, a) {
  const s = sim.s, r = lostKeyFor(s, a.unit);
  if (!r || r.lease !== a.lease) return { ok: false, resolved: true, msg: 'That lockout is no longer open.' };
  const tn = s.tenants[r.tenant]; if (tn) tn.sat = clamp(tn.sat - 0.05, 0, 1);
  closeRequest(sim, r, null);
  return { ok: true, msg: (tn ? tn.name.split(' ')[0] : 'The tenant') + ' will bring their own locksmith. Not the service they hoped for.' };
}

// Every 5 game minutes (cheap; nothing to do until the first lost key): withdraw requests that stopped being genuine.
export function lostKeyTick(sim) {
  const s = sim.s; if (!s.lk) return;
  for (const r of [...lostKeyRequests(s)]) {
    if (lostKeyEligible(sim, r.unit, r.lease)) continue;
    const u = s.objects[r.unit], L = s.leases[r.lease];
    closeRequest(sim, r, 'Lock service withdrawn for ' + (u ? u.name : 'a unit') + ': ' + (!L || !u || u.lease !== r.lease ? 'the lease ended' : u.overlock ? 'the account is past due and the unit is overlocked' : 'the tenant is moving out') + '.');
  }
  // a stray lockout job without its request (never expected) is removed rather than served
  for (const t of s.tasks.filter((x) => x.type === 'lockout' && !x.hubClaim)) if (!lostKeyValid(sim, t)) dropJob(sim, t);
}
// Once a day: a tenant left locked out loses a little patience (at most 0.10 in all).
export function lostKeyDay(sim, day) {
  const s = sim.s; if (!s.lk) return;
  for (const r of lostKeyRequests(s)) {
    if (day <= r.day || r.pen >= 0.1) continue;
    const tn = s.tenants[r.tenant]; if (!tn) continue;
    const d = Math.min(0.02, 0.1 - r.pen); tn.sat = clamp(tn.sat - d, 0, 1); r.pen = Math.round((r.pen + d) * 1000) / 1000;
  }
}
// finishTask for a 'lockout' job (any worker): the tenant is back in and fits a new lock. False when the request changed.
import {customerHistory} from './customeraccounts.js';
export function finishLockout(sim, t, ag) {
  const s = sim.s, r = lostKeyValid(sim, t);
  if (!r) { const q = lostKeyFor(s, t.obj); if (q) closeRequest(sim, q, null); return false; }
  const u = s.objects[r.unit], tn = s.tenants[r.tenant];
  s.lk.req = s.lk.req.filter((x) => x !== r); s.lk.done++;
  sim.dropConvo('lk' + r.unit);
  if (s.shop) retailTenantEvent(sim, { kind: 'lock', tenant: tn.id, unit: u.id }, s.t); // the replacement lock, bought at the shop (A2)
  if(s.tenantExperience===2){
    const worker=s.staff.find(w=>w.id===ag?.sid);
    const actor=ag?.handsOn?'You':ag?.role==='owner'?'Owner':worker?.name||'Technician';
    customerHistory(s.customerAccounts?.[tn.accountId],sim.day,'lock_service',
      actor+' · Unit '+u.num+' · Lock removed and access restored',r.lease,
      {minute:s.t,unitId:u.id,workerId:ag?.sid,taskId:t.id});
  }
  sim.emit('lock_service', { unit: u.id, x: u.x, y: u.y, f: u.f || 0, who: tn.name, by: ag && ag.role || null });
  return true;
}
// What the service is about, for the job and the first-person activity (read only).
export function lostKeyPlan(sim, t) {
  const r = lostKeyValid(sim, t); if (!r) return null;
  const s = sim.s, u = s.objects[r.unit], L = s.leases[r.lease], tn = s.tenants[r.tenant];
  return Object.freeze({ unit: u.id, name: u.name, num: u.num, size: u.size, access: u.access, f: u.f || 0, lease: L.id, tenant: tn.name, since: r.day, days: Math.max(0, sim.day - r.day),
    status: L.status === 'plan' ? 'On a payment plan, in good standing' : 'Current', shop: !!s.shop, start: Number.isInteger(L.start) ? L.start : null });
}
