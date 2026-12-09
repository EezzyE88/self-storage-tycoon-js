// OCS-07 Stage 07A (Design Rev 1 sections 4, 5.1, 5.2 and 11): administrative work ledger.
// Records who performed each existing administrative step and how long it took. It changes no effect,
// timer or deadline. One record per real obligation, under a deterministic key (5.1):
// - AUTO: the game's systems did it; 0 minutes, never shown as worked time.
// - DONE: a named person did it; minutes charged once, on the first simulated minute after the action.
//   A charge made while the game is paused waits in the record until play resumes (R-7).
// - PENDING / LAPSED / CLEARED exist in the schema for later stages; 07A creates none in play.
// The Owner's minutes go to the CAP-1 ledger and never past its capacity: whatever does not fit is held
// separately as after-hours work. Clerk and Manager policy charges use their own staff capacity.
// Records are stored in the simulation state, so the existing whole-state save carries them.
import { chargeStaffMinutes } from './delegation.js';
import { toMin, fromMin } from './worktime.js';

export const ADMIN_MINUTES = { 'collect:notice': 15, 'collect:plan': 10, 'collect:waive': 5, 'collect:unlock': 5, 'collect:hold': 5, rentnotice: 3, vendor: 10, convo: 5 };
export const ADMIN_PRUNE_DAYS = 60;
export const ADMIN_STATES = ['auto', 'done', 'pending', 'lapsed', 'cleared', 'closed'];
const LABOR = new Set(['done', 'cleared']);
const OPEN = new Set(['pending']);
// Tenant conversations a person answers (R-2: charged only when the answer triggers no other record).
// Strategic answers (match or hold prices, advertise), acknowledgements and counter questions charge nothing.
export const CONVO_WORK_OPS = new Set(['rateExplain', 'rateHold', 'retain', 'moveoutOk', 'biCover', 'biReport', 'srFix', 'srList']); // GP-08: service requests
const ROLE = { owner: 'owner', clerk: 'clerk', manager: 'manager', Clerk: 'clerk', Manager: 'manager' };

const blankToday = (day) => ({ day, owner: 0, over: 0, clerk: 0, manager: 0, auto: 0 });
export function adminState(sim, create = false) {
  const s = sim.s;
  if (!s.adminWork && create) s.adminWork = { v: 1, recs: {}, due: [], seq: 0, dupes: 0, today: blankToday(sim.day), days: [] };
  const A = s.adminWork; if (!A) return null;
  A.recs ||= {}; A.due ||= []; A.days ||= []; A.seq ||= 0; A.dupes ||= 0; A.today ||= blankToday(sim.day);
  return A;
}
function rollDay(sim, A) {
  if (A.today.day === sim.day) return A.today;
  A.days.push(A.today); while (A.days.length > 90) A.days.shift();
  A.today = blankToday(sim.day); return A.today;
}
// Who is acting. Outside a simulated minute, an action is the player's own, performed by the Owner.
// Inside a minute everything is automatic unless a staff policy step is explicitly attributed.
export const adminActor = (sim) => sim._adminActor || 'owner';
export function asActor(sim, actor, fn) {
  const prev = sim._adminActor, worker = sim._adminWorker;
  sim._adminActor = ROLE[actor?.role ?? actor] || actor;
  sim._adminWorker = typeof actor === 'object' ? actor : null;
  try { return fn(); } finally { sim._adminActor = prev; sim._adminWorker = worker; }
}
export const adminSeq = (sim) => sim.s.adminWork?.seq || 0;

// Create the one record for an obligation. A key that already exists is a no-op (R-1).
export function adminRecord(sim, key, kind, minutes, extra = {}) {
  const actor = adminActor(sim), auto = actor === 'auto';
  const A = adminState(sim, true);
  const previous = A.recs[key];
  if (previous && !['pending', 'closed'].includes(previous.state)) { A.dupes++; return null; }
  const m = auto ? 0 : Math.max(0, Math.round(Number(minutes) || 0));
  const rec = { key, kind, state: auto ? (previous ? 'lapsed' : 'auto') : (previous ? 'cleared' : 'done'),
    role: auto ? null : actor, min: m, t: previous?.t ?? sim.s.t, day: previous?.day ?? sim.day,
    due: m > 0, at: null, used: 0, over: 0, ...extra };
  A.recs[key] = rec; A.seq++;
  if (previous) rec.ageDays = sim.day - rec.day;
  if (m && sim._adminWorker) {
    chargeStaffMinutes(sim, sim._adminWorker, m);
    rec.worker = sim._adminWorker.id;
    rec.due = false; rec.at = sim.s.t; rec.used = m;
    rollDay(sim, A)[actor] += m;
  } else if (rec.due) A.due.push(key);
  else if (auto) rollDay(sim, A).auto++;
  return rec;
}

export function pendingAdmin(sim, key, kind, subject, label) {
  const A = adminState(sim, true);
  if (A.recs[key] && A.recs[key].state !== 'closed') return;
  A.recs[key] = { key, kind, subject, label, state: 'pending', role: null, min: 0, t: sim.s.t,
    day: sim.day, due: false, at: null, used: 0, over: 0 };
}

export function closePendingAdmin(sim, key) {
  const rec = sim.s.adminWork?.recs[key];
  if (rec?.state === 'pending') {
    rec.state = 'closed';
    rec.at = sim.s.t;
    rec.ageDays = sim.day - rec.day;
  }
}

export function adminBacklog(sim) {
  const rows = Object.values(sim.s.adminWork?.recs || {});
  return { pending: rows.filter(r => r.state === 'pending'), lapsed: rows.filter(r => r.state === 'lapsed') };
}

// Apply every unapplied charge exactly once, at the current minute (called at the start of each simulated minute).
export function applyAdminCharges(sim) {
  const A = sim.s.adminWork; if (!A || !A.due || !A.due.length) return;
  const keys = A.due; A.due = [];
  const T = rollDay(sim, A);
  for (const key of keys) {
    const r = A.recs[key]; if (!r || !r.due) continue;
    r.due = false; r.at = sim.s.t;
    if (r.role === 'owner') {
      const host = sim.companyOwner?.() ?? { sim, staff: sim.s.staff.find(x => x.role === 'owner') };
      const st = host.staff;
      if (st && host.sim.workCapacity(st)) {
        host.sim.syncStaffWork(st);
        const room = Math.max(0, toMin(host.sim.workCapacity(st)) - toMin(st.workUsed)), used = Math.min(r.min, room);
        st.workUsed = fromMin(toMin(st.workUsed) + used); r.used = used; r.over = r.min - used;
      } else r.over = r.min;
      sim.recordLocalOwnerWork(r.used, 0, r.over);
      T.owner += r.used; T.over += r.over;
    } else if (r.role === 'clerk' || r.role === 'manager') { r.used = r.min; T[r.role] += r.min; }
  }
}

// Daily close: keep 60 days of records, never an open obligation or an unapplied charge.
export function adminNewDay(sim) {
  const A = adminState(sim); if (!A) return;
  rollDay(sim, A); pruneAdmin(sim, A);
}
export function pruneAdmin(sim, A = adminState(sim)) {
  if (!A) return 0; let n = 0;
  for (const [k, r] of Object.entries(A.recs)) {
    if (r.due || OPEN.has(r.state) || A.due.includes(k)) continue;
    if (sim.day - (r.day ?? sim.day) > ADMIN_PRUNE_DAYS) { delete A.recs[k]; n++; }
  }
  return n;
}

// Owner admin minutes charged today (0 when nothing was recorded), and the after-hours remainder.
export function adminToday(sim) {
  const A = sim.s.adminWork; const T = A && A.today && A.today.day === sim.day ? A.today : null;
  return { owner: T?.owner || 0, over: T?.over || 0, clerk: T?.clerk || 0, manager: T?.manager || 0, auto: T?.auto || 0 };
}
export function adminWeek(sim, days = 7) {
  const A = sim.s.adminWork, out = { owner: 0, over: 0, clerk: 0, manager: 0, auto: 0, days: 0 }; if (!A) return out;
  const rows = [...(A.days || []).filter((d) => d.day > sim.day - days && d.day < sim.day), ...(A.today?.day === sim.day ? [A.today] : [])];
  for (const d of rows) for (const k of ['owner', 'over', 'clerk', 'manager', 'auto']) out[k] += d[k] || 0;
  out.days = rows.length; return out;
}
// R-8 audit: unique keys, each labor record charges one role once, AUTO/LAPSED carry 0 minutes.
export function adminAudit(sim) {
  const A = sim.s.adminWork, bad = []; if (!A) return { ok: true, bad, records: 0 };
  for (const [k, r] of Object.entries(A.recs)) {
    if (r.key !== k) bad.push(`${k}: key mismatch`);
    if (!ADMIN_STATES.includes(r.state)) bad.push(`${k}: unknown state ${r.state}`);
    if (!LABOR.has(r.state) && r.min !== 0) bad.push(`${k}: ${r.state} record carries ${r.min} minutes`);
    if (r.state === 'auto' && r.role != null) bad.push(`${k}: automatic record names a role`);
    if (!r.due && LABOR.has(r.state) && r.used + r.over !== r.min) bad.push(`${k}: charged ${r.used}+${r.over} of ${r.min}`);
    if (r.due && (r.used || r.over || r.at != null)) bad.push(`${k}: unapplied charge already partly applied`);
    if (r.over && r.role !== 'owner') bad.push(`${k}: after-hours minutes outside the Owner`);
  }
  if (new Set(A.due).size !== A.due.length) bad.push('due list repeats a key');
  for (const k of A.due) if (!A.recs[k]?.due) bad.push(`${k}: listed due without an unapplied charge`);
  return { ok: !bad.length, bad, records: Object.keys(A.recs).length };
}
