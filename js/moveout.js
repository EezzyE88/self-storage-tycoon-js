// MG-01 Move-Out Turnaround (Revision 3 sweep-and-mop), simulation side. No DOM.
// One authoritative SST make-ready job; the Owner may personally clean it instead of the normal walk-and-work route.
// - Only genuine, available, unclaimed make-ready jobs on a vacant unit qualify. Auction clean-outs do not.
// - While played, the job is claimed by the Owner: staff, queues and vendors cannot take it.
// - Normal Owner labor: the job's standard hours are booked against today's Owner capacity, exactly as Send Owner.
// - Leaving returns the job unchanged and refunds the hours. A save holding a claim is released on load.
// - Completion runs once, through the normal finishTask path (rent-ready, milestone, work report).
// - Cadence: at most one featured opportunity per five genuine move-out jobs, per property (state.mg01).
// No money, rent, reputation, RNG or Pause changes here.
// MG-HUB-2 (Immersive Move-Out Turnaround) adds, without changing any rule above:
// - moveOutVacated(): the disposal authority, derived only from records the game already saves (no new save fields):
//   the job was opened by endLease when the unit was vacated, and the tenant's account records that unit's lease
//   closed by a genuine move-out that day. Auction clean-outs, renovations and seeded units have no such record.
// - moveOutPlan(): a read-only, deterministic description of the real unit (size, access, climate, days vacant,
//   tenancy length, facility cleanliness, dirt at the door) for the first-person scene. No sim RNG is used.
// - handoffMoveOut(): the player hands the claimed job to staff through the existing delegation path.
import { toMin, fmtHours } from './worktime.js';
import { WORK, ROLES, SIZES } from './data.js';
const dayOfT = (t) => Math.floor(t / 1440) + 1; // as sim.js dayOf

export const MG01_CADENCE = 5;
const nat = (n) => Number.isInteger(n) && n >= 0;

// Called from the Sim constructor. Legacy saves have no state.mg01 and stay without one until a move-out needs it.
export function recoverMoveOut(sim) {
  const s = sim.s, m = s.mg01;
  if (m !== undefined) {
    if (!m || typeof m !== 'object' || Array.isArray(m) || m.v !== 1) delete s.mg01;
    else {
      for (const k of ['eligible', 'sessions', 'done']) if (!nat(m[k])) m[k] = 0;
      if (m.featuredAt !== null && !(nat(m.featuredAt) && m.featuredAt >= 1 && m.featuredAt <= m.eligible)) m.featuredAt = null;
    }
  }
  // Interruption recovery: a claim cannot outlive the page that held it.
  for (const t of Array.isArray(s.tasks) ? s.tasks : []) {
    if (t && t.mg01Featured !== undefined && t.mg01Featured !== true) delete t.mg01Featured;
    if (t && t.mg01Claim !== undefined) releaseClaim(sim, t);
  }
}
function state(s) { return (s.mg01 ||= { v: 1, eligible: 0, featuredAt: null, sessions: 0, done: 0 }); }
function ownerOf(s) { return s.staff.find((x) => x.role === 'owner') || null; }
function guided(s) { return !!(s.tut && s.tut.on && !s.tut.done) || !!s.lesson; }
function releaseClaim(sim, t) {
  const owner = ownerOf(sim.s);
  if (owner) sim.refundTaskWork(owner, t);
  if (owner && t.assigned === owner.id) t.assigned = null;
  t.queued = false; delete t.mg01Claim;
}

// endLease hook: count one genuine move-out make-ready and maybe feature it. Nothing else changes.
export function noteMoveOutJob(sim, t) {
  if (!t || t.type !== 'makeready' || t.total !== WORK.makeready) return false;
  const m = state(sim.s); m.eligible++;
  if (guided(sim.s)) return false; // the campaign/lesson coach owns the screen; the slot stays due
  if (m.featuredAt !== null && m.eligible - m.featuredAt < MG01_CADENCE) return false;
  m.featuredAt = m.eligible; t.mg01Featured = true;
  return true;
}

export function moveOutClaimed(t) { return !!(t && t.mg01Claim); }

// Why (or whether) this exact job can be cleaned personally right now. `hours` is reported separately so the UI can
// show the same disabled state as Send Owner when the Owner is short of capacity today.
export function moveOutCheck(sim, t) {
  const s = sim.s;
  if (!t || !s.tasks.includes(t) || t.type !== 'makeready' || t.total !== WORK.makeready) return { ok: false, why: 'job' };
  const u = s.objects[t.obj];
  if (!u || u.type !== 'unit' || u.lease || u.commercial !== 'unready') return { ok: false, why: 'unit' };
  if (t.assigned || t.queued || t.vendor || t.prog || t.mg01Claim) return { ok: false, why: 'claimed' };
  if (s.agents.some((a) => a.task === t.id || (a.queue || []).includes(t.id))) return { ok: false, why: 'claimed' };
  if (guided(s)) return { ok: false, why: 'guided' };
  const owner = ownerOf(s), ag = owner && s.agents.find((g) => g.sid === owner.id);
  if (!owner || !ag || !ROLES.owner.can.includes(t.need)) return { ok: false, why: 'owner' };
  if (t.unreachable != null || !sim.taskCell(t)) return { ok: false, why: 'route' };
  const need = sim.taskHours(t), left = sim.workRemaining(owner);
  if (toMin(left) < toMin(need)) return { ok: false, why: 'hours', need, left };
  return { ok: true, need, left, featured: t.mg01Featured === true };
}

export function startMoveOut(sim, a) {
  const s = sim.s, t = s.tasks.find((x) => x.id === a.task);
  const c = moveOutCheck(sim, t);
  if (!c.ok) return { ok: false, msg: c.why === 'hours' ? `Owner has ${fmtHours(c.left)} available today; this needs ${c.need}h.` : 'This unit-preparation job is not available to do yourself right now.' };
  const owner = ownerOf(s);
  if (!sim.reserveTaskWork(owner, t)) return { ok: false, msg: 'Owner has no work hours left for this today.' };
  const m = state(s), token = ++m.sessions;
  t.assigned = owner.id; t.queued = false; t.mg01Claim = { token, day: sim.day };
  return { ok: true, token, task: t.id, unit: t.obj, msg: `Owner is cleaning ${s.objects[t.obj].name} (${c.need}h)` };
}

export function leaveMoveOut(sim, a) {
  const t = sim.s.tasks.find((x) => x.mg01Claim && x.mg01Claim.token === a.token);
  if (!t) return { ok: false, msg: 'Nothing to leave' };
  releaseClaim(sim, t);
  return { ok: true, msg: 'Unit preparation returned to the work queue. No Owner hours used.' };
}

export function finishMoveOut(sim, a) {
  const s = sim.s, t = s.tasks.find((x) => x.mg01Claim && x.mg01Claim.token === a.token);
  if (!t) return { ok: false, msg: 'This job was already finished or returned.' };
  const u = s.objects[t.obj], owner = ownerOf(s);
  const booked = owner && t.workBooked === owner.id && t.workBookedDay === sim.day;
  if (!u || u.type !== 'unit' || u.lease || !owner || (!booked && !sim.reserveTaskWork(owner, t))) {
    releaseClaim(sim, t); return { ok: false, msg: 'The job changed; it was returned to the work queue.' };
  }
  delete t.mg01Claim;
  sim.recordLocalOwnerWork(toMin(t.workHours));
  // The Owner did the work: credit it to the Owner role without disturbing the Owner's current walk or queue.
  sim.finishTask(t, { kind: 'staff', role: 'owner', sid: owner.id, task: t.id });
  state(s).done++;
  sim.emit('mg01_done', { unit: u.id });
  return { ok: true, unit: u.id, msg: `${u.name} is clean and rent-ready.` };
}

// ---------------------------------------------------------------- MG-HUB-2 Immersive Move-Out Turnaround (read-only plan)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Deterministic variety from the unit and the move-out itself (never the sim's RNG stream).
function vary(a, b, k) {
  let z = Math.imul((a | 0) + 0x9e37 + k * 7919, 0x85ebca6b) ^ Math.imul((b | 0) + 0x632b, 0xc2b2ae35);
  z ^= z >>> 15; z = Math.imul(z, 0x27d4eb2d); z ^= z >>> 13; return (z >>> 0) / 4294967296;
}
export const MOVEOUT_DEBRIS = Object.freeze({
  boxes: 'Flattened moving boxes', bag: 'Bag of trash', chair: 'Broken chair', rug: 'Rolled-up old rug',
  lamp: 'Broken floor lamp', paint: 'Dried-out paint cans', mattress: 'Worn-out mattress', tv: 'Dead old TV',
});
const SMALL = ['boxes', 'bag', 'paint', 'lamp', 'chair', 'bag', 'boxes', 'rug'], LARGE = ['mattress', 'tv', 'chair', 'rug'];
// MG-HUB-2 disposal authority (read-only): { day, months } when this make-ready job follows a genuine tenant move-out
// of its unit, else null. Uses only existing saved records: the job's creation time equals the unit's vacatedAt (both
// set by endLease) and a customer account holds that day's 'lease_closed' event for this unit "(moveout)". Months of
// tenancy come from the same lease's 'lease_opened' event when the account history still holds it.
export function moveOutVacated(sim, t) {
  const s = sim.s, u = t && s.objects[t.obj];
  if (!t || t.type !== 'makeready' || !u || u.type !== 'unit' || !Number.isFinite(u.vacatedAt) || t.created !== u.vacatedAt) return null;
  const day = dayOfT(u.vacatedAt), names = [String(u.num ?? u.name ?? u.id)];
  for (const a of Object.values(s.customerAccounts || {})) {
    const ev = a && Array.isArray(a.events) ? a.events : [];
    const c = ev.find((e) => e && e.kind === 'lease_closed' && e.day === day && names.some((n) => e.note === `Unit ${n} closed (moveout)` || e.note === `Unit ${n} closed (move-out)`));
    if (!c) continue;
    const o = c.leaseId != null ? ev.find((e) => e && e.kind === 'lease_opened' && e.leaseId === c.leaseId) : null;
    return { day, months: o && Number.isFinite(o.day) ? Math.max(0, Math.floor((day - o.day) / 30)) : 0 };
  }
  return null;
}
// What the Owner finds in this unit: derived from the real unit and sim state, identical every time it is asked.
export function moveOutPlan(sim, t) {
  const s = sim.s, u = t && s.objects[t.obj];
  if (!t || t.type !== 'makeready' || !u || u.type !== 'unit') return null;
  const v = moveOutVacated(sim, t);
  const sa = u.id, sb = v ? v.day * 37 + v.months : Math.floor((Number.isFinite(u.vacatedAt) ? u.vacatedAt : 0) / 1440), r = (k) => vary(sa, sb, k);
  const area = Math.max(1, u.w * u.h), days = Number.isFinite(u.vacatedAt) ? Math.max(0, Math.floor((s.t - u.vacatedAt) / 1440)) : 0, months = v ? v.months : 0;
  const fc = sim.unitFront(u)[0], dirt = fc && s.dirt && s.dirt[u.f || 0] ? s.dirt[u.f || 0][sim.idx(fc.x, fc.y)] || 0 : 0;
  const clean = s.exp && Number.isFinite(s.exp.cleanliness) ? s.exp.cleanliness : 0.85;
  const grime = clamp(0.25 + (1 - clean) * 0.6 + Math.min(0.25, dirt * 0.3) + (u.access === 'drive' ? 0.12 : 0) - (u.env === 'climate' ? 0.1 : 0) + Math.min(0.15, months / 120) + (r(1) - 0.45) * 0.4, 0.15, 1);
  const dust = clamp(0.35 + Math.min(0.4, days * 0.04) + r(2) * 0.2, 0.3, 1);
  // Leftovers exist only after a genuine move-out of a still-vacant unit: the lease is closed, so they are abandoned.
  const authorized = !!v && !u.lease && u.commercial === 'unready';
  const n = authorized && r(4) >= 0.18 ? clamp(Math.round(area * 0.35 + months / 14 + r(3) * 2.6 - 0.5), 1, Math.min(7, area * 2 + 1)) : 0; // some tenants leave it empty
  const along = u.dir[0] !== 0 ? u.h : u.w, depth = u.dir[0] !== 0 ? u.w : u.h;
  const debris = [], used = [];
  for (let i = 0; i < n; i++) {
    const pool = area >= 4 && i === 0 && r(10) < 0.55 ? LARGE : SMALL, kind = pool[Math.floor(r(11 + i) * pool.length)];
    let a = 0.5, d = 0.6;
    for (let k = 0; k < 12; k++) { // keep the doorway lane and each other clear
      a = 0.14 + r(30 + i * 13 + k) * 0.72; d = 0.3 + r(60 + i * 13 + k) * 0.58;
      if (used.every((q) => Math.hypot((q.a - a) * along, (q.d - d) * depth) > 0.42)) break;
    }
    used.push({ a, d }); debris.push({ id: i, kind, label: MOVEOUT_DEBRIS[kind], a, d, rot: r(90 + i) * Math.PI * 2 });
  }
  const sc = clamp(Math.round((v ? months / 15 : 0) + r(5) * 1.6 - 0.3), 0, 3), scuffs = [];
  for (let i = 0; i < sc; i++) scuffs.push({ id: i, wall: ['back', 'left', 'right'][Math.floor(r(120 + i) * 3)], at: 0.2 + r(130 + i) * 0.6, y: 0.3 + r(140 + i) * 0.35 });
  const score = grime * 0.5 + (n / 7) * 0.3 + (sc / 3) * 0.2;
  return Object.freeze({
    unit: u.id, name: u.name, num: u.num, size: u.size, sqft: SIZES[u.size] ? SIZES[u.size].sqft : null, f: u.f || 0, access: u.access || 'drive', climate: u.env === 'climate',
    days, months, grime, dust, authorized, condition: score < 0.36 ? 'Light' : score < 0.55 ? 'Average' : 'Heavy',
    basis: authorized ? `Lease closed at move-out on Day ${v.day}. Anything left behind is abandoned under the closed lease and may be thrown out.`
      : v ? 'This unit is not clear to empty right now.' : 'Not a tenant move-out: there are no belongings to remove, only cleaning.',
    debris, scuffs,
  });
}
// Staff hand-off status for a job the Owner holds, as it would be if returned now (read-only).
export function moveOutHandoffCheck(sim, t) { return t ? sim.taskDelegation({ ...t, assigned: null, queued: false }) : null; }
// Hand the claimed job to staff: the claim is released exactly as Leave (hours refunded), then the existing delegation
// path assigns a free Porter. With no free Porter the job simply waits in the work queue, as any unassigned job does.
export function handoffMoveOut(sim, a) {
  const t = sim.s.tasks.find((x) => x.mg01Claim && x.mg01Claim.token === a.token);
  if (!t) return { ok: false, msg: 'Nothing to hand off' };
  releaseClaim(sim, t);
  const d = sim.taskDelegation(t);
  if (d && d.status === 'available') {
    const st = sim.s.staff.find((x) => x.id === d.staff), r = sim.act_delegateTask({ task: t.id });
    if (r.ok) return { ok: true, delegated: true, msg: `${ROLES[d.role].name}${st ? ' ' + st.name : ''} is preparing it. No Owner hours used.` };
  }
  return { ok: true, delegated: false, msg: `Unit preparation returned to the work queue. ${d ? d.message : ''}`.trim() };
}
