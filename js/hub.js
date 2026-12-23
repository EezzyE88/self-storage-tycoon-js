// SST Activity Hub (MG-HUB-1), simulation side. No DOM.
// - Registry: all 25 catalogue IDs (D-03 "25 Minigame Activity Catalog"). Live: MG-01–MG-04, MG-06–MG-22 and MG-25.
//   MG-03 and MG-04 are the Owner's leasing consultation and unit tour at the office counter (js/leasingconsult.js, MG-HUB-5R3),
//   a sheet rather than a first-person walk; an unattended game is unchanged until the Owner takes over a customer.
//   MG-11/12 are the auction preview and auctioneer (js/auctionhost.js); MG-18/19/20/21/25 are property rounds (js/yardwork.js).
//   MG-05, MG-23 and MG-24 stay registered as planned so no ID is ever reused or dropped.
// - Shared contract, as MG-01 established it: only a genuine, available SST job qualifies; the Owner claims it
//   exclusively; its standard hours are booked against today's Owner capacity exactly as Send Owner; leaving returns
//   the job unchanged and refunds the hours; a claim never survives a reload; completion runs once through the
//   normal finishTask path. No money, rent, reputation, RNG or Pause changes here.
// - MG-10: a stranded or damaged cart's recovery job ('carts', phase 1, unassigned). The Owner walks to the cart and
//   pushes it back to its corral in first person; the cart then settles exactly as a Porter or Owner return does.
// Legacy saves gain no state until a hands-on cart job is started (state.hub).
import { toMin, fmtHours } from './worktime.js';
import { ROLES } from './data.js';
import { moveOutCheck } from './moveout.js';
import { lostKeyValid, lostKeyPlan } from './lostkey.js';
import { LINES, RETAIL, RETAIL_TASKS } from './retail.js';
import { maintKind, maintJobCheck } from './maint.js'; // MG-HUB-4 Maintenance Service

// id, catalogue number, title, status. 'live' entries are playable in this build.
export const HUB_CATALOGUE = [
  ['MG-01', 1, 'Move-out turnaround', 'live'], ['MG-02', 2, 'Lost key service and lock drilling', 'live'],
  ['MG-03', 3, 'Unit size consultation', 'live'], ['MG-04', 4, 'Unit tour and sales conversation', 'live'],
  ['MG-05', 5, 'Blocked drive aisle', 'planned'], ['MG-06', 6, 'Cart loading assistance', 'live'],
  ['MG-07', 7, 'Jammed roll-up door', 'live'], ['MG-08', 8, 'Gate and keypad fault', 'live'],
  ['MG-09', 9, 'Dark hallway and elevator quick fixes', 'live'], ['MG-10', 10, 'Cart roundup', 'live'],
  ['MG-11', 11, 'Lien auction auctioneer', 'live'], ['MG-12', 12, 'Auction preview', 'live'],
  ['MG-13', 13, 'Rent negotiation', 'live'], ['MG-14', 14, 'Retention call', 'live'],
  ['MG-15', 15, 'New rental preparation', 'live'], ['MG-16', 16, 'Supply delivery and restocking', 'live'],
  ['MG-17', 17, 'Tenant unit transfer', 'live'], ['MG-18', 18, 'Leak hunt and rainy day containment', 'live'],
  ['MG-19', 19, 'Drainage clearing', 'live'], ['MG-20', 20, 'Flood preparation with sandbags', 'live'],
  ['MG-21', 21, 'Sign and light refurbishment', 'live'], ['MG-22', 22, 'Unit organization service', 'live'],
  ['MG-23', 23, 'Community event setup', 'planned'], ['MG-24', 24, 'Pest hunt', 'planned'],
  ['MG-25', 25, 'Curb appeal and open house preparation', 'live'],
].map(([id, n, title, status]) => Object.freeze({ id, n, title, status }));

// Which genuine SST job each live activity plays, and how its availability is checked.
export const HUB_ACTIVITIES = Object.freeze({
  'MG-01': Object.freeze({ id: 'MG-01', task: 'makeready', check: (sim, t) => moveOutCheck(sim, t), start: 'mg01Start', leave: 'mg01Leave', finish: 'mg01Finish' }),
  'MG-02': Object.freeze({ id: 'MG-02', task: 'lockout', check: (sim, t) => lockJobCheck(sim, t), start: 'hubLockStart', leave: 'hubLockLeave', finish: 'hubLockFinish' }),
  'MG-16': Object.freeze({ id: 'MG-16', task: 'retail_receive', alternateTask: 'retail_restock', check: retailJobCheck, start: 'hubRetailStart', leave: 'hubRetailLeave', finish: 'hubRetailFinish' }),
  'MG-10': Object.freeze({ id: 'MG-10', task: 'carts', check: (sim, t) => cartJobCheck(sim, t), start: 'hubCartStart', leave: 'hubCartLeave', finish: 'hubCartFinish' }),
  // MG-HUB-4: one shared Maintenance Service registered under three catalogue IDs. All three play 'repair' jobs, so each is matched
  // by the exact faulty object (and, for MG-07, the unit's roll-up door fault), never by the task type alone. MG-09's elevator
  // variant is diagnosis and professional coordination (no Owner repair), so its check reports 'pro' for elevator jobs.
  'MG-07': Object.freeze({ id: 'MG-07', task: 'repair', match: (sim, t) => maintKind(sim, t) === 'door', check: (sim, t) => maintJobCheck(sim, t), start: 'hubMaintStart', leave: 'hubMaintLeave', finish: 'hubMaintFinish' }),
  'MG-08': Object.freeze({ id: 'MG-08', task: 'repair', match: (sim, t) => maintKind(sim, t) === 'gate', check: (sim, t) => maintJobCheck(sim, t), start: 'hubMaintStart', leave: 'hubMaintLeave', finish: 'hubMaintFinish' }),
  'MG-09': Object.freeze({ id: 'MG-09', task: 'repair', match: (sim, t) => ['light', 'elevator'].includes(maintKind(sim, t)), check: (sim, t) => maintJobCheck(sim, t), start: 'hubMaintStart', leave: 'hubMaintLeave', finish: 'hubMaintFinish' }),
});
// A job's activity: by task type, and for the shared 'repair' activities by the exact object (which needs the sim).
export function hubActivityFor(t, sim = null) { return t && Object.values(HUB_ACTIVITIES).find((a) => (a.task === t.type || (a.alternateTask && a.alternateTask === t.type)) && (!a.match || (sim && a.match(sim, t)))) || null; }

const nat = (n) => Number.isInteger(n) && n >= 0;
function state(s) { return (s.hub ||= { v: 1, sessions: 0, done: 0 }); }
function ownerOf(s) { return s.staff.find((x) => x.role === 'owner') || null; }
function guided(s) { return !!(s.tut && s.tut.on && !s.tut.done) || !!s.lesson; }
function releaseClaim(sim, t) {
  const owner = ownerOf(sim.s);
  if (owner) sim.refundTaskWork(owner, t);
  if (owner && t.assigned === owner.id) t.assigned = null;
  t.queued = false; delete t.hubClaim;
}

// Called from the Sim constructor after recoverMoveOut. A claim cannot outlive the page that held it.
export function recoverHub(sim) {
  const s = sim.s, h = s.hub;
  if (h !== undefined) {
    if (!h || typeof h !== 'object' || Array.isArray(h) || h.v !== 1) delete s.hub;
    else for (const k of ['sessions', 'done']) if (!nat(h[k])) h[k] = 0;
  }
  for (const t of Array.isArray(s.tasks) ? s.tasks : []) if (t && t.hubClaim !== undefined) releaseClaim(sim, t);
}
export function hubClaimed(t) { return !!(t && t.hubClaim); }
export function hubClaimMsg(t) { const id = t && t.hubClaim && t.hubClaim.id; return t?.hubClaim?.yard ? 'The Owner is on a property round here now' : id === 'MG-16' ? 'The Owner is putting away shop supplies now' : id === 'MG-02' ? 'The Owner is doing this lock service now' : id === 'MG-07' ? 'The Owner is fixing this roll-up door now' : id === 'MG-08' ? 'The Owner is repairing this gate keypad now' : id === 'MG-09' ? 'The Owner is repairing this light now' : 'The Owner is returning this cart now'; }

// The cart a recovery job is about, when it can be pushed by hand: lying loose (stranded or damaged), not in a corral
// and not already on someone's hands.
export function cartForJob(sim, t) {
  const c = t && t.type === 'carts' ? sim.cartById(t.cart) : null;
  if (!c || c.corral || !['stranded', 'damaged'].includes(c.st)) return null;
  if (sim.s.agents.some((a) => a.cart === c.id)) return null;
  return c;
}
// The operating corral the cart belongs to (the same rule finishTask uses).
export function cartHome(sim, c) {
  const s = sim.s, home = s.objects[c.home];
  return home && home.cstate === 'operating' ? home : sim.objs('corral').find((o) => o.cstate === 'operating') || sim.objs('corral')[0] || null;
}

// MG-HUB-1R1 stall fix: a cart job the Owner has picked up (automatic chores, or Send Owner) but not started is the
// player's own job, since the player IS the Owner. It can be taken over by hand; any other claim still blocks it.
function ownerPending(s, t, owner, ag) {
  if (!owner || !ag || t.assigned !== owner.id || t.prog || t.vendor || t.hubClaim || t.mg01Claim) return false;
  if (s.agents.some((a) => a !== ag && (a.task === t.id || (a.queue || []).includes(t.id)))) return false;
  return ag.task === t.id || (ag.queue || []).includes(t.id);
}
function bookedToday(sim, owner, t) { return !!owner && t.workBooked === owner.id && t.workBookedDay === sim.day; }

export function cartJobCheck(sim, t) {
  const s = sim.s;
  if (!t || !s.tasks.includes(t) || t.type !== 'carts' || t.phase !== 1) return { ok: false, why: 'job' };
  const c = cartForJob(sim, t); if (!c) return { ok: false, why: 'cart' };
  const owner = ownerOf(s), ag = owner && s.agents.find((g) => g.sid === owner.id), mine = ownerPending(s, t, owner, ag);
  // who holds the job is checked before the corral, so the player is told the real reason
  if (!mine && (t.assigned || t.queued || t.vendor || t.prog || t.hubClaim || t.mg01Claim)) return { ok: false, why: 'claimed', by: t.vendor ? 'vendor' : t.assigned };
  if (!mine && s.agents.some((a) => a.task === t.id || (a.queue || []).includes(t.id))) return { ok: false, why: 'claimed' };
  const home = cartHome(sim, c); if (!home || home.cstate !== 'operating') return { ok: false, why: 'corral' };
  if (guided(s)) return { ok: false, why: 'guided' };
  if (!owner || !ag || !ROLES.owner.can.includes(t.need)) return { ok: false, why: 'owner' };
  if (t.unreachable != null || !sim.taskCell(t)) return { ok: false, why: 'route' };
  // the Owner's own pending booking comes back when it is taken over, so it counts as available
  const need = sim.taskHours(t), left = sim.workRemaining(owner) + (mine && bookedToday(sim, owner, t) ? need : 0);
  if (toMin(left) < toMin(need)) return { ok: false, why: 'hours', need, left };
  return { ok: true, need, left, cart: c.id, corral: home.id, takeover: mine };
}
export function cartJobs(sim) { return sim.s.tasks.filter((t) => t.type === 'carts' && cartJobCheck(sim, t).ok); }

export function startCartJob(sim, a) {
  const s = sim.s, t = s.tasks.find((x) => x.id === a.task);
  const c = cartJobCheck(sim, t);
  if (!c.ok) return { ok: false, msg: c.why === 'hours' ? `Owner has ${fmtHours(c.left)} available today; this needs ${c.need}h.` : 'This cart job is not available to do yourself right now.' };
  const owner = ownerOf(s);
  if (c.takeover) { // release the Owner's own not-started assignment through the sim's normal paths (booking refunded)
    const ag = s.agents.find((g) => g.sid === owner.id);
    if (ag.task === t.id) sim.releaseTask(ag);
    else { ag.queue = (ag.queue || []).filter((x) => x !== t.id); sim.refundTaskWork(owner, t); t.assigned = null; t.queued = false; }
  }
  if (!sim.reserveTaskWork(owner, t)) return { ok: false, msg: 'Owner has no work hours left for this today.' };
  const h = state(s), token = ++h.sessions;
  t.assigned = owner.id; t.queued = false; t.hubClaim = { id: 'MG-10', token, day: sim.day };
  return { ok: true, token, task: t.id, cart: c.cart, corral: c.corral, msg: `Owner is returning a cart (${c.need}h)` };
}

export function leaveCartJob(sim, a) {
  const t = sim.s.tasks.find((x) => x.hubClaim && x.hubClaim.id === 'MG-10' && x.hubClaim.token === a.token);
  if (!t) return { ok: false, msg: 'Nothing to leave' };
  releaseClaim(sim, t);
  return { ok: true, msg: 'Cart job returned to the work queue. No Owner hours used.' };
}

export function finishCartJob(sim, a) {
  const s = sim.s, t = s.tasks.find((x) => x.hubClaim && x.hubClaim.id === 'MG-10' && x.hubClaim.token === a.token);
  if (!t) return { ok: false, msg: 'This cart job was already finished or returned.' };
  const owner = ownerOf(s), c = sim.cartById(t.cart), home = c && cartHome(sim, c);
  const booked = owner && t.workBooked === owner.id && t.workBookedDay === sim.day;
  if (!c || !home || home.cstate !== 'operating' || !owner || (!booked && !sim.reserveTaskWork(owner, t))) {
    releaseClaim(sim, t); return { ok: false, msg: 'The job changed; it was returned to the work queue.' };
  }
  delete t.hubClaim;
  sim.recordLocalOwnerWork(toMin(t.workHours));
  // The Owner did the work: credit it to the Owner role without disturbing the Owner's current walk or queue.
  sim.finishTask(t, { kind: 'staff', role: 'owner', sid: owner.id, task: t.id });
  state(s).done++;
  sim.emit('hub_done', { id: 'MG-10', corral: home.id });
  return { ok: true, corral: home.id, msg: `Cart returned to ${sim.objName(home) || 'the corral'}.` };
}

// ---------------------------------------------------------------- MG-02 Lost-Key Service (MG-HUB-3)
// A genuine lockout job (js/lostkey.js): the request still matches its unit, lease and tenant, and the account is in good
// standing. The Owner walks to the actual unit, checks ID against the lease, removes the old lock and lets the tenant fit a
// new one; it then settles exactly as Send Owner or a Tech would (finishTask). Same claim contract as MG-10.
export function lockJobCheck(sim, t) {
  const s = sim.s;
  if (!t || !s.tasks.includes(t) || t.type !== 'lockout') return { ok: false, why: 'job' };
  if (!lostKeyValid(sim, t)) return { ok: false, why: 'request' };
  const owner = ownerOf(s), ag = owner && s.agents.find((g) => g.sid === owner.id), mine = ownerPending(s, t, owner, ag);
  if (!mine && (t.assigned || t.queued || t.vendor || t.prog || t.hubClaim || t.mg01Claim)) return { ok: false, why: 'claimed', by: t.vendor ? 'vendor' : t.assigned };
  if (!mine && s.agents.some((a) => a.task === t.id || (a.queue || []).includes(t.id))) return { ok: false, why: 'claimed' };
  if (guided(s)) return { ok: false, why: 'guided' };
  if (!owner || !ag || !sim.roleCan('owner', t)) return { ok: false, why: 'owner' };
  if (t.unreachable != null || !sim.taskCell(t)) return { ok: false, why: 'route' };
  const need = sim.taskHours(t), left = sim.workRemaining(owner) + (mine && bookedToday(sim, owner, t) ? need : 0);
  if (toMin(left) < toMin(need)) return { ok: false, why: 'hours', need, left };
  return { ok: true, need, left, unit: t.obj, takeover: mine };
}
export function lockJobs(sim) { return sim.s.tasks.filter((t) => t.type === 'lockout' && lockJobCheck(sim, t).ok); }
export function lockJobPlan(sim, t) { return lostKeyPlan(sim, t); }

export function startLockJob(sim, a) {
  const s = sim.s, t = s.tasks.find((x) => x.id === a.task);
  const c = lockJobCheck(sim, t);
  if (!c.ok) return { ok: false, msg: c.why === 'hours' ? 'Owner has ' + fmtHours(c.left) + ' available today; this needs ' + c.need + 'h.' : c.why === 'request' ? 'This lockout is no longer open.' : 'This lock service is not available to do yourself right now.' };
  const owner = ownerOf(s);
  if (c.takeover) {
    const ag = s.agents.find((g) => g.sid === owner.id);
    if (ag.task === t.id) sim.releaseTask(ag);
    else { ag.queue = (ag.queue || []).filter((x) => x !== t.id); sim.refundTaskWork(owner, t); t.assigned = null; t.queued = false; }
  }
  if (!sim.reserveTaskWork(owner, t)) return { ok: false, msg: 'Owner has no work hours left for this today.' };
  const h = state(s), token = ++h.sessions;
  t.assigned = owner.id; t.queued = false; t.hubClaim = { id: 'MG-02', token, day: sim.day };
  return { ok: true, token, task: t.id, unit: t.obj, plan: lostKeyPlan(sim, t), msg: 'Owner is on the lock service (' + c.need + 'h)' };
}
export function leaveLockJob(sim, a) {
  const t = sim.s.tasks.find((x) => x.hubClaim && x.hubClaim.id === 'MG-02' && x.hubClaim.token === a.token);
  if (!t) return { ok: false, msg: 'Nothing to leave' };
  releaseClaim(sim, t);
  return { ok: true, msg: 'Lock service returned to the work queue. No Owner hours used.' };
}
export function finishLockJob(sim, a) {
  const s = sim.s, t = s.tasks.find((x) => x.hubClaim && x.hubClaim.id === 'MG-02' && x.hubClaim.token === a.token);
  if (!t) return { ok: false, msg: 'This lock service was already finished or returned.' };
  const owner = ownerOf(s), plan = lostKeyPlan(sim, t);
  const booked = owner && t.workBooked === owner.id && t.workBookedDay === sim.day;
  if (!plan || !owner || (!booked && !sim.reserveTaskWork(owner, t))) {
    releaseClaim(sim, t); return { ok: false, msg: 'The request changed; the job was returned to the work queue.' };
  }
  delete t.hubClaim;
  sim.recordLocalOwnerWork(toMin(t.workHours));
  sim.finishTask(t, { kind: 'staff', role: 'owner', sid: owner.id, task: t.id, handsOn:true });
  state(s).done++;
  sim.emit('hub_done', { id: 'MG-02', unit: plan.unit });
  return { ok: true, unit: plan.unit, msg: plan.tenant.split(' ')[0] + ' is back into ' + plan.name + ' with a new lock.' };
}

// MG-16: inspect the actual paid delivery or existing bounded restock plan.
// The player sees the real display/backroom destinations before settling through
// finishTask. Nothing is moved or charged by a partial inspection.
export function retailJobPlan(sim, t) {
  const sh = sim.s.shop;
  if (!sh || !t || !RETAIL_TASKS.includes(t.type)) return null;
  const rows = [];
  const room = new Map(sh.fx.flatMap(f => Object.keys(f.alloc).map(id =>
    [f.id + ':' + id, Math.max(0, f.alloc[id] - (f.stock[id] || 0))])));
  const back = { ...sh.back };
  const destination = (f) => RETAIL.fixtures[f.kind]?.name || 'Display';
  const add = (id, n, places) => rows.push({ id, name: LINES[id].name, n, places });
  if (t.type === 'retail_receive') {
    const d = sh.dock.find(x => x.order === t.order);
    if (!d) return null;
    for (const [id, n] of Object.entries(d.lines)) {
      if (!LINES[id] || !Number.isInteger(n) || n <= 0) return null;
      let left = n; const places = [];
      for (const f of sh.fx) {
        const k = f.id + ':' + id, move = Math.min(left, room.get(k) || 0);
        if (move) { places.push({ fx: f.id, where: destination(f), n: move }); room.set(k, room.get(k) - move); left -= move; }
      }
      if (left) places.push({ fx: null, where: 'Backroom', n: left });
      add(id, n, places);
    }
  } else {
    if (!Array.isArray(t.plan)) return null;
    for (const m of t.plan) {
      const f = sh.fx.find(x => x.id === m.fx);
      if (!f || !LINES[m.id] || !Number.isInteger(m.n) || m.n <= 0) continue;
      const k = f.id + ':' + m.id, n = Math.min(m.n, back[m.id] || 0, room.get(k) || 0);
      if (n <= 0) continue;
      const old = rows.find(x => x.id === m.id), place = { fx: f.id, where: destination(f), n };
      if (old) { old.n += n; old.places.push(place); } else add(m.id, n, [place]);
      back[m.id] -= n; room.set(k, room.get(k) - n);
    }
  }
  return rows.length ? rows : null;
}
export function retailJobCheck(sim, t) {
  const s = sim.s;
  if (!t || !s.tasks.includes(t) || !RETAIL_TASKS.includes(t.type) || t.need !== 'retail') return { ok: false, why: 'job' };
  const rows = retailJobPlan(sim, t);
  if (!rows) return { ok: false, why: 'stock' };
  const owner = ownerOf(s), ag = owner && s.agents.find(g => g.kind === 'staff' && g.sid === owner.id), mine = ownerPending(s, t, owner, ag);
  if (t.prog || t.vendor || t.hubClaim || t.mg01Claim || (!mine && (t.assigned || t.queued || s.agents.some(g => g.task === t.id || (g.queue || []).includes(t.id))))) return { ok: false, why: 'claimed' };
  if (guided(s)) return { ok: false, why: 'guided' };
  if (s.tasks.some(x => x !== t && (x.hubClaim || x.mg01Claim))) return { ok: false, why: 'claimed' };
  if (!owner || !ag || !sim.roleCan('owner', t)) return { ok: false, why: 'owner' };
  if (t.unreachable != null || !sim.taskCell(t) || !sim.objs('office').some(o => o.cstate === 'operating')) return { ok: false, why: 'route' };
  const need = sim.taskHours(t), left = sim.workRemaining(owner) + (mine && bookedToday(sim, owner, t) ? need : 0);
  if (toMin(left) < toMin(need)) return { ok: false, why: 'hours', need, left };
  return { ok: true, need, left, rows, takeover: mine };
}
export function retailJobs(sim) {
  return sim.s.tasks.filter(t => RETAIL_TASKS.includes(t.type) && retailJobCheck(sim, t).ok);
}
export function startRetailJob(sim, a) {
  const s = sim.s, t = s.tasks.find(x => x.id === a.task), c = retailJobCheck(sim, t);
  if (!c.ok) return { ok: false, msg: c.why === 'hours' ? 'Not enough Owner work hours today.' : 'This supply job is no longer available to do yourself.' };
  const owner = ownerOf(s);
  if (c.takeover) {
    const ag = s.agents.find(g => g.kind === 'staff' && g.sid === owner.id);
    if (ag.task === t.id) sim.releaseTask(ag);
    else { ag.queue = (ag.queue || []).filter(x => x !== t.id); sim.refundTaskWork(owner, t); t.assigned = null; t.queued = false; }
  }
  if (!sim.reserveTaskWork(owner, t)) return { ok: false, msg: 'No Owner work hours available.' };
  const h = state(s), token = ++h.sessions;
  t.assigned = owner.id; t.queued = false;
  t.hubClaim = { id: 'MG-16', token, day: sim.day, plan: JSON.stringify(c.rows) };
  return { ok: true, token, rows: c.rows, hours: c.need, receive: t.type === 'retail_receive', label: t.label };
}
export function leaveRetailJob(sim, a) {
  const t = sim.s.tasks.find(x => x.hubClaim?.id === 'MG-16' && x.hubClaim.token === a.token);
  if (!t) return { ok: false, msg: 'This job is no longer held.' };
  releaseClaim(sim, t);
  return { ok: true, msg: 'Supplies returned to the work queue. No Owner hours used.' };
}
export function finishRetailJob(sim, a) {
  const t = sim.s.tasks.find(x => x.hubClaim?.id === 'MG-16' && x.hubClaim.token === a.token);
  if (!t) return { ok: false, msg: 'This job is no longer held.' };
  const owner = ownerOf(sim.s), rows = retailJobPlan(sim, t);
  if (!owner || !sim.s.agents.some(g => g.kind === 'staff' && g.sid === owner.id) || t.assigned !== owner.id ||
      !rows || JSON.stringify(rows) !== t.hubClaim.plan || !sim.taskCell(t) || t.unreachable != null || t.hubClaim.day !== sim.day ||
      !bookedToday(sim, owner, t) || !sim.objs('office').some(o => o.cstate === 'operating')) {
    releaseClaim(sim, t);
    return { ok: false, msg: 'The supplies or assignment changed. The job is back in the queue.' };
  }
  const checked = Array.isArray(a.checked) ? new Set(a.checked) : new Set();
  if (checked.size !== rows.length || rows.some(x => !checked.has(x.id))) return { ok: false, msg: 'Finish checking each supply line first.' };
  delete t.hubClaim;
  sim.recordLocalOwnerWork(toMin(t.workHours));
  sim.finishTask(t, { kind: 'staff', role: 'owner', sid: owner.id, task: t.id });
  state(sim.s).done++;
  sim.emit('hub_done', { id: 'MG-16' });
  const count = rows.reduce((n, x) => n + x.n, 0);
  return { ok: true, msg: count + ' items put away. Displays and backroom stock updated.', count };
}
