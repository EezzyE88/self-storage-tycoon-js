// SST The Art of Play: the Owner's plan. An ordered list of jobs the Owner will get to, kept between days.
// Send Owner is unchanged: it starts now, needs the whole job to fit today and works straight through. A planned job is flexible:
// - it starts when the office is quiet (the rule automatic Owner chores already use), and a free staff member takes it first;
// - unit preparation can stop and carry on: when a customer waits at the counter, when today's hours run out, or at 8 PM.
//   Progress is kept in the job itself, with the game's existing "remaining work" accounting, and unused booked time is returned;
// - only real hours are ever booked. Without a Clerk, two counter services stay free each day.
// Nothing here adds Owner capacity, pays for work, or changes who may do a job. No RNG. State exists only once a plan is made.
import { OFFICE_HOURS } from './data.js';
import { OFFICE_SERVE_MIN, toMin, fromMin, fmtHours } from './worktime.js';
import { recordTaskMinutes, recordPartHours } from './workreport.js';
import { turnedAway } from './dailyops.js';

export const PLAN = Object.freeze({ max: 12, minPart: 60, block: 30, lastHour: 20 });
const ownerOf = (s) => s.staff.find((x) => x.role === 'owner') || null;
const guided = (s) => !!(s.tut && s.tut.on && !s.tut.done) || !!s.lesson;
const splits = (t) => t.type === 'makeready';
const plan = (s, create = false) => { if (!s.ownerPlan && create) s.ownerPlan = { v: 1, q: [] }; return s.ownerPlan || null; };

export function recoverPlan(sim) {
  const s = sim.s, p = s.ownerPlan; if (p === undefined) return;
  if (!p || typeof p !== 'object' || p.v !== 1 || !Array.isArray(p.q)) { delete s.ownerPlan; return; }
  const live = new Set(s.tasks.map((t) => t.id)); p.q = [...new Set(p.q)].filter((id) => live.has(id)).slice(0, PLAN.max);
}
export function planned(sim) { const s = sim.s, q = plan(s)?.q || []; return q.map((id) => s.tasks.find((t) => t.id === id)).filter(Boolean); }
export const inPlan = (sim, t) => !!plan(sim.s)?.q.includes(t.id);
const keepFree = (sim) => (sim.s.staff.some((x) => x.role === 'clerk') ? 0 : 2 * OFFICE_SERVE_MIN);
// The most the plan can ever give one job in a day, from the existing hours and the counter time that stays free.
const dayMost = (sim, owner = ownerOf(sim.s)) => (owner ? Math.max(0, Math.min(toMin(sim.workCapacity(owner)) - keepFree(sim), (PLAN.lastHour - OFFICE_HOURS[0]) * 60)) : 0);
// A job done in one go that is longer than any whole Owner day here. It is never started, never dated and never holds up the jobs behind it.
export const planTooLong = (sim, t, owner = ownerOf(sim.s)) => !!owner && (splits(t) ? dayMost(sim, owner) < Math.min(PLAN.minPart, toMin(sim.taskHours(t))) : dayMost(sim, owner) < toMin(sim.taskHours(t)));
export function longText(sim, t) {
  const need = toMin(sim.taskHours(t)), most = dayMost(sim), clerk = !sim.s.staff.some((x) => x.role === 'clerk') && need <= most + keepFree(sim);
  return `This job takes ${fmtHours(sim.taskHours(t))} in one go. The Owner’s plan has at most ${fmtHours(fromMin(most))} a day${keepFree(sim) ? ' while also covering the counter' : ''}.${clerk ? ' A Clerk at the counter would free enough time.' : ''}`;
}
export function planCheck(sim, t) {
  if (!t || !sim.s.tasks.includes(t)) return { ok: false, msg: 'That job is gone.' };
  if (guided(sim.s)) return { ok: false, msg: 'Planning opens after the guided lesson.' };
  if (inPlan(sim, t)) return { ok: false, msg: 'Already in the plan.' };
  if (t.vendor || t.hubClaim || t.mg01Claim || t.assigned) return { ok: false, msg: 'Someone already has this job.' };
  if (t.type === 'carts' || t.yardStop || !sim.roleCan('owner', t)) return { ok: false, msg: 'This is not a job the Owner plans.' };
  if (planTooLong(sim, t)) return { ok: false, long: true, msg: longText(sim, t) };
  if ((plan(sim.s)?.q.length || 0) >= PLAN.max) return { ok: false, msg: `The plan holds ${PLAN.max} jobs.` };
  return { ok: true };
}
const blocked = (sim, t) => { const u = sim.s.objects[t.obj]; return !!(u?.type === 'unit' && (u.blocked || u.missing?.length)); };
// Preparation waiting for someone. A unit customers cannot reach yet joins at the end and waits for its access. Otherwise what shoppers asked for first, then the oldest, then the shortest.
export function prepWaiting(sim) {
  const asked = turnedAway(sim, 7), u = (t) => sim.s.objects[t.obj];
  return sim.s.tasks.filter((t) => t.type === 'makeready' && u(t) && planCheck(sim, t).ok)
    .sort((a, b) => blocked(sim, a) - blocked(sim, b) || (asked[u(b).size] || 0) - (asked[u(a).size] || 0) || a.created - b.created || sim.taskHours(a) - sim.taskHours(b) || a.id - b.id);
}
export function planAct(sim, a) {
  const s = sim.s, t = s.tasks.find((x) => x.id === a.task);
  if (a.op === 'add') { const c = planCheck(sim, t); if (!c.ok) return c; plan(s, true).q.push(t.id); return { ok: true, msg: 'Added to the Owner’s plan.' }; }
  if (a.op === 'prep') { const w = prepWaiting(sim).slice(0, PLAN.max - (plan(s)?.q.length || 0)); if (!w.length) return { ok: false, msg: 'No unit preparation is waiting.' }; plan(s, true).q.push(...w.map((x) => x.id)); return { ok: true, n: w.length, msg: `${w.length} unit${w.length === 1 ? '' : 's'} planned. The Owner works through ${w.length === 1 ? 'it' : 'them'} around the counter.` }; }
  const p = plan(s), i = p ? p.q.indexOf(a.task) : -1; if (i < 0) return { ok: false, msg: 'That job is not in the plan.' };
  if (a.op === 'drop') { // a job already under way is put down with its progress kept
    const ag = s.agents.find((g) => g.role === 'owner' && g.task === a.task); if (ag && t?.planStop != null) putDown(sim, ag, t);
    p.q.splice(i, 1); return { ok: true, msg: 'Taken off the plan.' };
  }
  if (a.op === 'first') { p.q.splice(i, 1); p.q.unshift(a.task); return { ok: true, msg: 'Moved to the front.' }; }
  return { ok: false, msg: 'Unknown plan step.' };
}

// ---------------------------------------------------------------- the working day
// Minutes the plan may book now for this job: all of it, a part of a preparation job, or none.
export function planMinutes(sim, t, owner = ownerOf(sim.s)) {
  if (!owner) return 0;
  const need = toMin(sim.taskHours(t)), left = toMin(sim.workRemaining(owner)) - keepFree(sim), day = Math.floor((PLAN.lastHour - sim.hour) * 60), open = Math.min(left, day);
  if (open >= need) return need;
  if (!splits(t)) return 0;
  const part = Math.floor(open / PLAN.block) * PLAN.block; return part >= PLAN.minPart ? part : 0;
}
// Called every ten minutes while the Owner is free. Returns true when a planned job was started.
export function planTick(sim, ag) {
  const s = sim.s, p = plan(s); if (!p?.q.length || !sim.ownerQuiet()) return false;
  const owner = sim.staffOf(ag); p.q = p.q.filter((id) => s.tasks.some((t) => t.id === id)); if (!owner) return false;
  for (const id of [...p.q]) {
    const t = s.tasks.find((x) => x.id === id); if (t.assigned || t.vendor || t.hubClaim || t.mg01Claim || blocked(sim, t)) continue;
    if (sim.assignStaffFirst(t)) continue; // staff shoulder it; it leaves the plan when done
    const min = planMinutes(sim, t, owner);
    if (!min) { if (splits(t)) return false; continue; } // a part-done unit waits its turn; a job that needs one long stretch is tried first again each day, and today's leftover hours go to the next one
    if (splits(t)) {
      sim.syncStaffWork(owner); owner.workUsed = fromMin(toMin(owner.workUsed) + min);
      Object.assign(t, { workHours: fromMin(min), workBooked: owner.id, workBookedDay: sim.day, workBookedProg: t.prog || 0, planStop: min });
    }
    t.unreachable = null;
    if (sim.startTask(ag, t)) return true;
    delete t.planStop; delete t.workBookedProg;
  }
  return false;
}
// One worked minute of a planned preparation job. Returns true when the Owner puts it down for now.
export function planWorked(sim, ag, t) {
  if (t.planStop == null || ag.role !== 'owner') return false;
  t.planStop--;
  if (ag.wait <= 0) { delete t.planStop; return false; } // finished: the ordinary path settles it
  if (t.planStop > 0 && !sim.counterWaiting()) return false;
  putDown(sim, ag, t); return true;
}
function putDown(sim, ag, t) {
  const owner = sim.staffOf(ag), worked = Math.max(0, Math.round(((t.prog || 0) - (t.workBookedProg || 0)) * t.total));
  if (owner && t.workBooked === owner.id) {
    if (t.workBookedDay === sim.day) { sim.syncStaffWork(owner); owner.workUsed = fromMin(Math.max(0, toMin(owner.workUsed) - Math.max(0, toMin(t.workHours) - worked))); }
    if (worked) { recordTaskMinutes(sim, t, 'owner', worked); recordPartHours(sim, 'owner', worked); }
  }
  t.workBooked = null; t.workBookedDay = null; delete t.workBookedProg; delete t.planStop;
  t.assigned = null; t.queued = false; if (t.prog) t.resumeRemainder = true;
  ag.task = null; ag.st = 'idle';
}
// Settling or releasing by any other path must not leave a stop marker behind.
export function planCleared(sim, t) { delete t.planStop; const p = plan(sim.s); if (p && !sim.s.tasks.includes(t)) p.q = p.q.filter((id) => id !== t.id); }

// Rough day for each planned job, assuming the Owner does them all with the hours that are really free. An estimate, not a promise.
// Each job takes the earliest hours it can use, in the player's order. The walk over days is bounded, so this always returns.
const HORIZON = 60;
export function planForecast(sim) {
  const owner = ownerOf(sim.s), cap = dayMost(sim, owner); if (!owner) return planned(sim).map((t) => (t.assigned ? { t, staff: t.assigned } : { t }));
  const free = [sim.hour >= OFFICE_HOURS[1] - 0.5 ? 0 : Math.max(0, Math.min(toMin(sim.workLeft(owner)) - keepFree(sim), (PLAN.lastHour - sim.hour) * 60))];
  return planned(sim).map((t) => {
    if (t.assigned && t.assigned !== owner.id) return { t, staff: t.assigned };
    if (t.assigned === owner.id) return { t, day: sim.day };
    if (blocked(sim, t)) return { t, blocked: true };
    if (planTooLong(sim, t, owner)) return { t, long: true };
    let need = toMin(sim.taskHours(t));
    for (let d = 0; d < HORIZON; d++) {
      const left = free[d] ?? (free[d] = cap);
      if (left >= need) { free[d] -= need; return { t, day: sim.day + d }; }
      if (splits(t) && left >= PLAN.minPart) { need -= left; free[d] = 0; }
    }
    return { t }; // beyond the horizon: no date is claimed
  });
}
