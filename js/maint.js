// SST MG-HUB-4: Integrated Maintenance Service (catalogue MG-07, MG-08, MG-09), simulation side. No DOM.
// One shared hands-on service for genuine faults that already exist in normal play, routed by the faulty object and its cause:
// - MG-07 Jammed roll-up door. NEW, truthful, saved per-unit state (unit.rd): every real door cycle (a tenant visit opening the
//   unit) wears the door a little, more for heavy loads and in rain; a worn door can jam on a routine access visit. The chance
//   grows with that door's own wear and is drawn from a hash of the run's random state, unit and minute, never from the game's
//   random stream. A jammed door blocks the tenant's routine access to that unit until it is fixed (they go home and report it;
//   routine visits wait; a move-in or move-out forces it open slowly) and costs a little satisfaction each day it stays jammed.
//   It becomes one ordinary repair job (Owner, Tech or a $250 vendor) on that unit; no new money path.
// - MG-08 Gate and keypad fault: the gate's existing condition (worn below 45%: slow reads; failed below 20%: no reads). Power is
//   told apart from wear: an unpowered keypad cannot be "repaired" by hand; the service names the real cause (site electrical
//   capacity) instead.
// - MG-09 Dark hallway and elevator: a real degraded (dim) or failed hallway light is repaired by hand; dark from power shedding
//   is redirected, and dark from a layout gap never makes a job. The elevator stays a professional repair: the Owner diagnoses
//   (power, wear or failure, occupied cab) and coordinates a Tech or the elevator vendor through the existing paths.
// Shared contract (as MG-02 and MG-10): only a genuine, available job qualifies; the Owner claims it exclusively; its standard hours
// are booked exactly as Send Owner; Leave and reload release the claim and refund the hours; start and finish revalidate target,
// claim, Owner hours, route, operating state, power and the fault itself; completion runs once through the normal finishTask path,
// so the Owner's quick fix (at least 72% under business pressure) versus a Tech or vendor's full restore is unchanged.
import { toMin, fmtHours } from './worktime.js';
import { WORK } from './data.js';

// Test seam (historical byte-identity comparisons only; see tests/headless/mg0789_maint_shim.mjs). Always on in play. Off restores
// the 721c7a4 behavior of every trajectory-changing part of MG-HUB-4 (door wear and jams, the Owner PM quick-fix rule, and power-
// cause routing of gate, light and elevator complaints).
export const MAINT = { on: true };
export const DOOR = Object.freeze({ WEAR: 0.015, HEAVY: 0.025, RAIN: 1.4, JAM_K: 0.35, JAM_EXP: 1.5, GAP_DAYS: 6, MAX_OPEN: 2, PEN_DAY: 0.02, PEN_MAX: 0.1, VENDOR: 250 });
export const MAINT_IDS = Object.freeze({ door: 'MG-07', gate: 'MG-08', light: 'MG-09', elevator: 'MG-09' });
const WORN = 0.45, FAILED = 0.2;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function mix(a, b, c) {
  let h = Math.imul((a >>> 0) ^ 0x85ebca6b, 2654435761) ^ Math.imul((b >>> 0) + 0x27d4eb2f, 1597334677) ^ Math.imul((c >>> 0) + 0x61c88647, 3266489917);
  h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const numId = (v) => { const n = Number(v); if (Number.isFinite(n)) return n; let h = 7; for (const ch of String(v)) h = Math.imul(h, 31) + ch.charCodeAt(0) | 0; return h; };
function guided(s) { return !!(s.tut && s.tut.on && !s.tut.done) || !!s.lesson; }
function ownerOf(s) { return s.staff.find((x) => x.role === 'owner') || null; }
const r3 = (v) => Math.round(v * 1000) / 1000;

// ---------------------------------------------------------------- MG-07 unit roll-up doors (new modeled state)
export function doorState(u) { return u && u.type === 'unit' && u.rd && typeof u.rd === 'object' ? u.rd : null; }
export function doorJam(u) { const d = doorState(u); return d && d.jam ? d.jam : null; }
export function jammedUnit(s, unitId) { return !!doorJam(s.objects[unitId]); }
export function openJams(s) { return Object.values(s.objects).filter((o) => o.type === 'unit' && doorJam(o)); }
export function doorTask(s, unitId) { return s.tasks.find((t) => t.type === 'repair' && t.rollup && t.obj === unitId) || null; }

// The chance that a routine access visit finds this door jammed, from the door's own wear (a new door almost never jams).
export function jamChance(c) { return DOOR.JAM_K * Math.pow(clamp(1 - c, 0, 1), DOOR.JAM_EXP); }
// Called from arriveUnit after the lost-key check. Wears the door for this cycle; returns 'blocked' when the tenant cannot get in
// (the door jammed now, or is still jammed), 'slow' when a move forces a jammed door, or null for a normal visit.
export function doorAt(sim, ag, u) {
  const s = sim.s;
  if (!MAINT.on || !u || u.type !== 'unit') return null;
  const jam = doorJam(u), routine = ag.vt === 'access' || ag.vt === 'bigaccess';
  if (jam) {
    if (routine) { sim.thought(ag, 'My roll-up door is still jammed.', 'bad'); if (ag.cart) sim.dropCart(ag); sim.goToVehicle(ag); return 'blocked'; }
    sim.thought(ag, 'The door is jammed. Forcing it up slowly.', 'bad'); return 'slow';
  }
  const d = (u.rd ||= { c: 1, n: 0 });
  const amt = (routine && ag.vt === 'access' ? DOOR.WEAR : DOOR.HEAVY) * (s.weather === 'rain' ? DOOR.RAIN : 1) * (s.opts && s.opts.wear != null ? s.opts.wear : 1);
  d.n = (d.n | 0) + 1; d.c = r3(clamp((Number.isFinite(d.c) ? d.c : 1) - amt, 0, 1));
  if (!routine || guided(s) || !u.lease) return null;
  const L = s.leases[u.lease]; if (!L || L.tenant !== ag.tenant || L.unit !== u.id || u.overlock) return null;
  if (openJams(s).length >= DOOR.MAX_OPEN) return null;
  if (s.mt && Number.isInteger(s.mt.last) && sim.day - s.mt.last < DOOR.GAP_DAYS) return null;
  if (mix(numId(s.rngS), numId(u.id) ^ 0x5bd1e995, s.t) >= jamChance(d.c)) return null;
  reportDoorJam(sim, u, ag);
  return 'blocked';
}
// The fault itself (also the seam the rendered checks use to set up a jam without waiting for one; same path as play).
export function reportDoorJam(sim, u, ag = null, cause = null) {
  const s = sim.s; if (!u || u.type !== 'unit' || doorJam(u) || u.cstate !== 'operating') return false;
  const d = (u.rd ||= { c: 1, n: 0 });
  // debris in a guide track is likelier in rain; a bent or misaligned guide is likelier on a worn door
  const pick = mix(numId(s.rngS) ^ 0x2545f491, numId(u.id), s.t), alignP = s.weather === 'rain' ? 0.2 : clamp(0.3 + 0.6 * (1 - d.c), 0, 0.85);
  const c = cause === 'debris' || cause === 'align' ? cause : pick < alignP ? 'align' : 'debris';
  const sideP = mix(numId(u.id), s.t ^ 0x68e31da4, 7) < 0.5 ? 'left' : 'right';
  d.jam = { cause: c, side: sideP, day: sim.day, t: s.t, pen: 0 };
  const M = (s.mt ||= { v: 1, n: 0, done: 0 }); M.n++; M.last = sim.day;
  const t = sim.addTask({ type: 'repair', need: 'repair_simple', obj: u.id, rollup: true, label: 'Repair roll-up door: ' + u.name, work: WORK.repair_door, pri: 1 });
  const L = u.lease && s.leases[u.lease], tn = L && s.tenants[L.tenant];
  if (ag) { sim.thought(ag, 'My roll-up door is jammed. I can’t get in.', 'bad'); if (ag.cart) sim.dropCart(ag); sim.goToVehicle(ag); }
  if (t) sim.convo({ key: 'rd' + u.id, who: tn ? tn.name : 'Tenant', obj: u.id, sev: 'attention', ttl: 8 * 60, def: 1, auto: 1,
    text: 'The roll-up door on ' + u.name + ' is jammed and won’t open. I can’t get to my things.',
    actions: [{ label: 'Fix it myself now (' + sim.taskHours(t) + 'h)', action: { type: 'maintSelf', task: t.id } },
      { label: 'Leave it with the work queue', action: { type: 'maintAck', task: t.id } },
      { label: 'Call a door vendor ($' + DOOR.VENDOR + ')', action: { type: 'callVendor', task: t.id } }] });
  sim.emit('doorjam', { unit: u.id, x: u.x, y: u.y, f: u.f || 0, who: tn ? tn.name : null, cause: c });
  return true;
}
// Every 5 game minutes: a door job whose jam is gone (the unit was removed or rebuilt) is withdrawn rather than served.
export function doorTick(sim) {
  const s = sim.s; if (!s.mt) return;
  for (const t of s.tasks.filter((x) => x.type === 'repair' && x.rollup && !x.hubClaim)) {
    const u = s.objects[t.obj]; if (u && doorJam(u) && u.cstate === 'operating') continue;
    for (const ag of s.agents) { if (ag.task === t.id) { ag.task = null; if (ag.st === 'walk' || ag.st === 'work') ag.st = 'idle'; } if (ag.queue) ag.queue = ag.queue.filter((id) => id !== t.id); }
    if (t.workBooked) sim.refundTaskWork(s.staff.find((st) => st.id === t.workBooked), t);
    s.tasks = s.tasks.filter((x) => x !== t); sim.dropConvo('rd' + t.obj);
  }
}
// Once a day: the tenant of a jammed unit loses a little patience (at most 0.10 for one jam).
export function doorDay(sim, day) {
  const s = sim.s; if (!s.mt) return;
  for (const u of openJams(s)) {
    const j = u.rd.jam; if (day <= j.day || j.pen >= DOOR.PEN_MAX) continue;
    const L = u.lease && s.leases[u.lease], tn = L && L.status !== 'ended' && s.tenants[L.tenant]; if (!tn) continue;
    const d = Math.min(DOOR.PEN_DAY, DOOR.PEN_MAX - j.pen); tn.sat = clamp(tn.sat - d, 0, 1); j.pen = r3(j.pen + d);
  }
}
// finishTask for a roll-up door repair (any worker). Same rule as equipment: the Owner's quick fix under pressure, else full.
export function finishDoor(sim, t, u, quick) {
  const d = (u.rd ||= { c: 1, n: 0 });
  d.c = quick ? Math.max(Number.isFinite(d.c) ? d.c : 0, 0.72) : 1; d.quickFix = !!quick; delete d.jam;
  if (sim.s.mt) sim.s.mt.done = (sim.s.mt.done | 0) + 1;
  sim.dropConvo('rd' + u.id);
  sim.emit('door_fixed', { unit: u.id, x: u.x, y: u.y, f: u.f || 0, quick: !!quick });
}

// ---------------------------------------------------------------- power-cause routing (connected defect: no magic repairs)
export function powerText(sim) {
  const P = sim.D && sim.D.power; if (!P) return 'The site is short of electrical capacity.';
  return 'The site needs ' + Math.round(P.demand * 10) / 10 + ' kW but its electrical service gives ' + Math.round(P.cap * 10) / 10 + ' kW, so the lowest-priority loads are switched off.';
}
// True when a complaint about this object is a power problem, not wear: then no repair job is made for it.
export function powerOnly(o) { return !!(MAINT.on && o && o.unpowered && (o.cond ?? 1) >= FAILED); }

// ---------------------------------------------------------------- the shared Maintenance Service (hands-on)
// Which variant a job is, from the exact object and fault (never by competing generic repair matches).
export function maintKind(sim, t) {
  if (!t || t.type !== 'repair') return null;
  const o = sim.s.objects[t.obj]; if (!o) return null;
  if (o.type === 'unit') return t.rollup ? 'door' : null;
  return o.type === 'gate' ? 'gate' : o.type === 'light' ? 'light' : o.type === 'elevator' ? 'elevator' : null;
}
export function maintId(sim, t) { const k = maintKind(sim, t); return k ? MAINT_IDS[k] : null; }
// The truthful state of the fault (read only).
export function maintFault(sim, t) {
  const k = maintKind(sim, t); if (!k) return null;
  const s = sim.s, o = s.objects[t.obj];
  if (k === 'door') { const j = doorJam(o), d = doorState(o); return j ? { kind: k, fault: true, cause: j.cause, side: j.side, cond: d.c, since: j.day } : { kind: k, fault: false }; }
  const cond = o.cond ?? 1, power = !!o.unpowered, state = cond < FAILED ? 'failed' : cond < WORN ? 'worn' : 'ok';
  return { kind: k, fault: state !== 'ok', state, cond: r3(cond), power, operating: o.cstate === 'operating', riders: k === 'elevator' ? (o.riders || []).length : 0 };
}
const claimedBy = (t) => t.assigned || t.queued || t.vendor || t.prog || t.hubClaim || t.mg01Claim;
function ownerPending(s, t, owner, ag) {
  if (!owner || !ag || t.assigned !== owner.id || t.prog || t.vendor || t.hubClaim || t.mg01Claim) return false;
  if (s.agents.some((a) => a !== ag && (a.task === t.id || (a.queue || []).includes(t.id)))) return false;
  return ag.task === t.id || (ag.queue || []).includes(t.id);
}
function bookedToday(sim, owner, t) { return !!owner && t.workBooked === owner.id && t.workBookedDay === sim.day; }
// Is the fault still the one this service addresses? (target exists and operates, fault true, powered)
function faultWhy(sim, t) {
  const k = maintKind(sim, t); if (!k) return 'job';
  const o = sim.s.objects[t.obj];
  if (!o || o.cstate !== 'operating') return 'construction';
  const F = maintFault(sim, t);
  if (k !== 'door' && F.power) return 'power';
  if (!F.fault) return 'fixed';
  return null;
}
export function maintJobCheck(sim, t) {
  const s = sim.s;
  if (!t || !s.tasks.includes(t)) return { ok: false, why: 'job' };
  const k = maintKind(sim, t); if (!k) return { ok: false, why: 'job' };
  if (k === 'elevator') return { ok: false, why: 'pro', kind: k };
  const bad = faultWhy(sim, t); if (bad) return { ok: false, why: bad, kind: k };
  const owner = ownerOf(s), ag = owner && s.agents.find((g) => g.sid === owner.id), mine = ownerPending(s, t, owner, ag);
  if (!mine && claimedBy(t)) return { ok: false, why: 'claimed', by: t.vendor ? 'vendor' : t.assigned, kind: k };
  if (!mine && s.agents.some((a) => a.task === t.id || (a.queue || []).includes(t.id))) return { ok: false, why: 'claimed', kind: k };
  if (guided(s)) return { ok: false, why: 'guided', kind: k };
  if (!owner || !ag || !sim.roleCan('owner', t)) return { ok: false, why: 'owner', kind: k };
  if (t.unreachable != null || !sim.taskCell(t)) return { ok: false, why: 'route', kind: k };
  const need = sim.taskHours(t), left = sim.workRemaining(owner) + (mine && bookedToday(sim, owner, t) ? need : 0);
  if (toMin(left) < toMin(need)) return { ok: false, why: 'hours', need, left, kind: k };
  return { ok: true, need, left, kind: k, id: MAINT_IDS[k], takeover: mine };
}
export function maintJobs(sim) { return sim.s.tasks.filter((t) => t.type === 'repair' && maintJobCheck(sim, t).ok); }
export function maintWhyText(c) {
  if (!c || c.ok) return '';
  switch (c.why) {
    case 'power': return 'No power here: the site is over its electrical capacity. A repair can’t fix that; add electrical service or reduce loads.';
    case 'fixed': return 'This is no longer faulty.';
    case 'construction': return 'This equipment is not in service (construction or removal).';
    case 'claimed': return c.by === 'vendor' ? 'A vendor is booked for this.' : 'Someone is already on this job.';
    case 'guided': return 'Hands-on jobs open after the guided lesson.';
    case 'owner': return 'The Owner is not on site, or can’t do this job.';
    case 'route': return 'There is no walking route to it right now.';
    case 'hours': return 'Owner has ' + fmtHours(c.left) + ' available today; this needs ' + c.need + 'h.';
    case 'pro': return 'Elevator repairs need a Tech or the elevator vendor.';
    default: return 'This repair is not available to do yourself right now.';
  }
}
// What the job is about, for the job row and the first-person scene (read only).
export function maintPlan(sim, t) {
  const k = maintKind(sim, t); if (!k) return null;
  const s = sim.s, o = s.objects[t.obj], F = maintFault(sim, t), cell = sim.taskCell(t);
  const base = { kind: k, id: MAINT_IDS[k], task: t.id, obj: o.id, f: o.f || 0, x: o.x, y: o.y, cell: cell ? { f: cell.f, x: cell.x, y: cell.y } : null,
    name: k === 'door' ? o.name : sim.objName(o), quick: sim.pressureOn(), power: !!o.unpowered, powerText: powerText(sim), fault: F };
  if (k === 'door') {
    const L = o.lease && s.leases[o.lease], tn = L && s.tenants[L.tenant];
    return Object.freeze({ ...base, unit: o.id, size: o.size, access: o.access, w: o.w, h: o.h, dir: o.dir, tenant: tn ? tn.name : null, days: F.fault ? Math.max(0, sim.day - F.since) : 0 });
  }
  return Object.freeze(base);
}

export function startMaintJob(sim, a) {
  const s = sim.s, t = s.tasks.find((x) => x.id === a.task), c = maintJobCheck(sim, t);
  if (!c.ok) return { ok: false, why: c.why, msg: maintWhyText(c) };
  const owner = ownerOf(s);
  if (c.takeover) {
    const ag = s.agents.find((g) => g.sid === owner.id);
    if (ag.task === t.id) sim.releaseTask(ag);
    else { ag.queue = (ag.queue || []).filter((x) => x !== t.id); sim.refundTaskWork(owner, t); t.assigned = null; t.queued = false; }
  }
  if (!sim.reserveTaskWork(owner, t)) return { ok: false, msg: 'Owner has no work hours left for this today.' };
  const h = (s.hub ||= { v: 1, sessions: 0, done: 0 }), token = ++h.sessions;
  t.assigned = owner.id; t.queued = false; t.hubClaim = { id: c.id, token, day: sim.day };
  return { ok: true, token, task: t.id, id: c.id, kind: c.kind, plan: maintPlan(sim, t), msg: 'Owner is on the ' + (c.kind === 'door' ? 'door' : c.kind) + ' repair (' + c.need + 'h)' };
}
const claimOf = (s, token) => s.tasks.find((x) => x.hubClaim && ['MG-07', 'MG-08', 'MG-09'].includes(x.hubClaim.id) && x.hubClaim.token === token);
function release(sim, t) {
  const owner = ownerOf(sim.s);
  if (owner) sim.refundTaskWork(owner, t);
  if (owner && t.assigned === owner.id) t.assigned = null;
  t.queued = false; delete t.hubClaim;
}
export function leaveMaintJob(sim, a) {
  const t = claimOf(sim.s, a.token); if (!t) return { ok: false, msg: 'Nothing to leave' };
  release(sim, t);
  return { ok: true, msg: 'Repair returned to the work queue. No Owner hours used.' };
}
export function finishMaintJob(sim, a) {
  const s = sim.s, t = claimOf(s, a.token);
  if (!t) return { ok: false, msg: 'This repair was already finished or returned.' };
  const owner = ownerOf(s), bad = faultWhy(sim, t), booked = owner && t.workBooked === owner.id && t.workBookedDay === sim.day;
  if (bad || !owner || (!booked && !sim.reserveTaskWork(owner, t))) {
    release(sim, t);
    return { ok: false, why: bad || 'owner', msg: (bad === 'power' ? 'The power went off here, so the repair can’t be tested. ' : bad === 'fixed' ? 'It was already fixed. ' : bad === 'construction' ? 'It went out of service. ' : '') + 'The job was returned to the work queue with the hours refunded.' };
  }
  const k = maintKind(sim, t), o = s.objects[t.obj], id = t.hubClaim.id, quick = sim.pressureOn();
  delete t.hubClaim;
  sim.recordLocalOwnerWork(toMin(t.workHours));
  sim.finishTask(t, { kind: 'staff', role: 'owner', sid: owner.id, task: t.id, handsOn:true });
  s.hub.done++;
  sim.emit('hub_done', { id, obj: o.id, kind: k });
  const name = k === 'door' ? o.name + '’s roll-up door' : sim.objName(o);
  return { ok: true, id, kind: k, quick, cond: k === 'door' ? o.rd.c : o.cond, msg: name + (quick ? ' works again (quick fix, ' + Math.round((k === 'door' ? o.rd.c : o.cond) * 100) + '%). A Tech or vendor would restore it fully.' : ' is fully restored.') };
}

// ---------------------------------------------------------------- MG-09 elevator: diagnosis and professional coordination
export function elevatorCheck(sim, t) {
  const s = sim.s;
  if (!t || !s.tasks.includes(t) || maintKind(sim, t) !== 'elevator') return { ok: false, why: 'job' };
  const o = s.objects[t.obj]; if (!o || o.cstate !== 'operating') return { ok: false, why: 'construction' };
  if (guided(s)) return { ok: false, why: 'guided' };
  const owner = ownerOf(s), ag = owner && s.agents.find((g) => g.sid === owner.id);
  if (!owner || !ag) return { ok: false, why: 'owner' };
  if (!sim.taskCell(t)) return { ok: false, why: 'route' };
  return { ok: true, booked: t.vendor ? 'vendor' : t.assigned ? 'staff' : null };
}
export function elevatorJobs(sim) { return sim.s.tasks.filter((t) => t.type === 'repair' && maintKind(sim, t) === 'elevator' && elevatorCheck(sim, t).ok); }
// The professional options, read from the existing paths (no new cost, no new eligibility).
export function elevatorOptions(sim, t) {
  const s = sim.s, F = maintFault(sim, t), d = sim.taskDelegation(t), cost = t.need === 'repair_complex' ? 650 : DOOR.VENDOR;
  const pri = (s.coTier || 1) >= 2;
  return Object.freeze({ fault: F, tech: d ? { status: d.status, message: d.message, hours: sim.taskHours(t) } : null, vendor: { cost, hours: pri ? 5 : 10, cash: sim.unlimited() || s.cash >= cost },
    booked: t.vendor ? 'vendor' : t.assigned ? 'staff' : null, power: !!F.power, powerText: powerText(sim) });
}
