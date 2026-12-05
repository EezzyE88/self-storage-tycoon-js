import { recordWorkCategory } from './workreport.js';
// OCS-07 Stage 07B: property walks (inspection rounds).
// Degraded equipment (condition 0.2 to 0.45) and dirt are found by a worker who actually checks the property,
// not the instant they occur. Faults below 0.2 and the other critical events (P-10) keep their immediate paths.
// A walk checks the facility's real items and areas, one minute each plus one minute per problem found,
// using minutes the worker actually has free during office hours. All walk state lives in s.walk / s.walkLog.
import { toMin, fromMin } from './worktime.js';
import { staffLanding } from './mapleaccess.js';
import { WORK } from './data.js';

export const WALK_FREQ = ['daily', 'every2', 'weekly', 'off'];
export const WALK_FREQ_LABEL = { daily: 'Daily', every2: 'Every 2 days', weekly: 'Weekly', off: 'Off' };
export const WALKERS = ['owner', 'porter', 'manager'];
export const WALK_ITEM_TYPES = ['light', 'camera', 'hvac', 'elevator', 'gate', 'fountain', 'restroom'];
export const WALK_START_MIN = 8 * 60, WALK_CLOSE_MIN = 18 * 60;
const BLOCK = 8, DIRT_CLEAN = 0.55, ROOM_DIRT = 0.55, DEGRADED = 0.45, LOG_DAYS = 14;
const OPEN = ['waiting', 'active', 'paused'];

export const walkFreq = (s) => WALK_FREQ.includes(s.policies?.walk) ? s.policies.walk : 'daily';
export const walkWho = (s) => WALKERS.includes(s.policies?.walker) ? s.policies.walker : 'owner';
export const walkDue = (freq, day) => freq === 'daily' || (freq === 'every2' && day % 2 === 0) || (freq === 'weekly' && day % 7 === 1);
export const walkOpen = (s) => !!(s.walk && OPEN.includes(s.walk.state));
const isItem = (o) => o && o.cstate === 'operating' && (WALK_ITEM_TYPES.includes(o.type) || (o.type === 'door' && o.kind === 'auto'));

function sane(s) { // a save edited by hand, or from an older build, must never break the tick
  const w = s.walk;
  if (w != null && (typeof w !== 'object' || !OPEN.includes(w.state) || (w.cps != null && !Array.isArray(w.cps)) || !Number.isFinite(w.i) || !Number.isFinite(w.min))) s.walk = null;
  if (s.walkLog != null && !Array.isArray(s.walkLog)) s.walkLog = [];
}

function log(sim, w, state, why) {
  const s = sim.s; w.state = state; w.why = why || null; w.ended = s.t;
  s.walkLog = [...(s.walkLog || []), { key: w.key, day: w.day, state, why: w.why, who: w.who, min: w.min, checked: w.checked, total: w.cps ? w.cps.length : 0, found: w.found.length, skipped: w.skipped.map((x) => ({ label: x.label, why: x.why })), started: w.started, ended: s.t }].slice(-LOG_DAYS);
  s.walk = null;
  sim.emit('walk_end', { state, why: w.why, min: w.min, found: w.found.length });
}

// The worker who may check the next item this minute, or the reason nobody can.
export function walkWorker(sim) {
  const s = sim.s, who = walkWho(s), h = sim.hour;
  const one = (st) => {
    const ag = s.agents.find((a) => a.kind === 'staff' && a.sid === st.id);
    if (!ag) return 'not on site';
    if ((ag.st !== 'office' && ag.st !== 'home') || ag.task || (ag.queue && ag.queue.length)) return 'on a job'; // at the desk or walking back to it
    if (toMin(sim.workRemaining(st)) < 1) return 'work hours used today';
    if (st.role === 'owner' && (sim.ownerServing(st) || sim.counterWaiting())) return 'at the counter';
    if (st.role !== 'owner' && !sim.onShift()) return 'off shift';
    return null;
  };
  const pool = s.staff.filter((st) => st.role === who);
  if (!pool.length) return { why: who === 'manager' ? 'no Manager employed' : who === 'porter' ? 'no Porter employed' : 'no Owner on site' };
  if (h < WALK_START_MIN / 60 || h >= WALK_CLOSE_MIN / 60) return { why: 'outside office hours' };
  let why = null;
  for (const st of pool) { const r = one(st); if (!r) return { st }; why ||= r; }
  return { why };
}

// Checkpoints from the current layout: each operating item, then each 8x8 block of walkable ground.
export function walkCheckpoints(sim) {
  const s = sim.s, D = sim.D, out = [];
  for (const o of Object.values(s.objects)) {
    if (!isItem(o)) continue;
    const c = o.type === 'restroom' ? sim.taskCell({ type: 'cleanroom', obj: o.id }) : sim.taskCell({ type: 'repair', obj: o.id });
    out.push({ kind: 'item', obj: o.id, label: sim.objName(o), f: c ? c.f : (o.f || 0), x: c ? c.x : o.x, y: c ? c.y : o.y, cell: !!c });
  }
  const WH = s.W * s.H, seen = new Set(), P = s.parcel;
  for (let f = 0; f < D.walk.length; f++) for (let i = 0; i < WH; i++) {
    if (!D.walk[f][i]) continue;
    const x = i % s.W, y = (i / s.W) | 0;
    if (P && (x < P.x0 || x > P.x1 || y < P.y0 || y > P.y1)) continue; // the public sidewalk is not the property's to inspect
    const k = f + ':' + Math.floor(x / BLOCK) + ':' + Math.floor(y / BLOCK);
    if (seen.has(k)) continue; seen.add(k);
    out.push({ kind: 'area', f, bx: Math.floor(x / BLOCK) * BLOCK, by: Math.floor(y / BLOCK) * BLOCK, x, y, cell: true, label: (D.shellAt[i] ? (f > 0 ? `Floor ${f + 1} hallway` : 'Hallway') : 'Grounds') + ' area' });
  }
  // greedy nearest from the office, by straight distance with a floor change counted as far
  const office = sim.objs('office').find((o) => o.cstate === 'operating') || sim.objs('office')[0];
  const land = office ? staffLanding(office, null) : null;
  let at = land ? { f: 0, x: land.x, y: land.y } : { f: 0, x: 0, y: 0 };
  const rest = out.map((c, n) => ({ c, n })), order = [];
  while (rest.length) {
    let b = 0, bd = Infinity;
    for (let k = 0; k < rest.length; k++) { const c = rest[k].c, d = (c.x - at.x) ** 2 + (c.y - at.y) ** 2 + Math.abs(c.f - at.f) * 1e6; if (d < bd || (d === bd && rest[k].n < rest[b].n)) { bd = d; b = k; } }
    const [p] = rest.splice(b, 1); order.push(p.c); at = p.c;
  }
  return order;
}

// Can a staff member get from the office to this checkpoint right now? (stairs are used when an elevator is out)
export function walkReach(sim, cp) {
  if (!cp.cell) return 'no route';
  const office = sim.objs('office').find((o) => o.cstate === 'operating');
  const land = office ? staffLanding(office, cp, sim.frontage()) : null;
  if (!land) return 'no office';
  const from = sim.node(0, land.x, land.y), to = sim.node(cp.f, cp.x, cp.y), actor = { kind: 'staff' };
  if (from === to || sim.bfs([from], (n) => n === to, (n) => sim.pedNbr(n, actor))) return null;
  return cp.f > 0 && sim.objs('elevator').some((e) => !sim.works(e)) ? 'elevator out' : 'no route';
}

// What a worker finds at a checkpoint, through the same task creation the instant detection used.
export function walkInspect(sim, cp) {
  const s = sim.s, D = sim.D, made = [];
  if (cp.kind === 'item') {
    const o = s.objects[cp.obj]; if (!isItem(o)) return made;
    if (o.type === 'restroom') {
      if ((o.dirt || 0) > ROOM_DIRT && !s.tasks.some((t) => t.type === 'cleanroom' && t.obj === o.id)) {
        const t = sim.addTask({ type: 'cleanroom', need: 'clean', obj: o.id, label: 'Clean restroom', work: WORK.clean_restroom, pri: o.dirt > 0.8 ? 1 : 0, found: 'walk' }); if (t) made.push(t.id);
      }
    } else if (o.cond < DEGRADED && !s.tasks.some((t) => t.obj === o.id && (t.type === 'repair' || t.type === 'pm'))) {
      const t = sim.ensureRepairTask(o); if (t) { t.found = 'walk'; made.push(t.id); }
    }
    return made;
  }
  const office = sim.objs('office').find(o => o.cstate === 'operating');
  const land = office && staffLanding(office, cp, sim.frontage());
  if (!land) return made;
  const reach = sim.distField([sim.node(0, land.x, land.y)], n => sim.pedNbr(n, { kind: 'staff' }));
  const P = s.parcel;
  for (let y = cp.by; y < cp.by + BLOCK; y++) for (let x = cp.bx; x < cp.bx + BLOCK; x++) {
    if (!sim.inb(x, y) || (P && (x < P.x0 || x > P.x1 || y < P.y0 || y > P.y1))) continue; const i = sim.idx(x, y);
    if (!D.walk[cp.f]?.[i] || !reach.has(sim.node(cp.f, x, y))) continue;
    if (!(s.dirt[cp.f]?.[i] >= DIRT_CLEAN)) continue;
    if (s.tasks.some((t) => t.type === 'clean' && t.f === cp.f && Math.abs(t.x - x) + Math.abs(t.y - y) < 6)) continue;
    const t = sim.addTask({ type: 'clean', need: 'clean', obj: null, f: cp.f, x, y, label: 'Clean ' + (D.shellAt[i] ? (cp.f > 0 ? `Floor ${cp.f + 1} hallway` : 'hallway') : 'loading area'), work: WORK.clean, found: 'walk' });
    if (t) made.push(t.id);
  }
  return made;
}

// One simulated minute of the walk. Called every minute from stepMinute after the staff have moved.
export function walkTick(sim) {
  sim.walkVisual = null; // transient, outside saved state
  if (!sim.walkDetection()) return;
  const s = sim.s, mod = s.t % 1440, day = sim.day; sane(s);
  const freq = walkFreq(s);
  if (s.walk && freq === 'off') { log(sim, s.walk, 'closed', 'walks turned off'); return; }
  if (mod === WALK_START_MIN && freq !== 'off' && walkDue(freq, day) && !walkOpen(s)) {
    s.walk = { key: `walk:${day}:0`, day, state: 'waiting', who: walkWho(s), cps: null, i: 0, need: 0, done: false, min: 0, checked: 0, found: [], skipped: [], started: null, ended: null, why: null };
  }
  const w = s.walk; if (!w) return;
  if (mod === WALK_CLOSE_MIN && w.state === 'waiting') { const r = walkWorker(sim); log(sim, w, 'closed', STRUCTURAL.has(r.why) ? r.why : 'not started today'); return; } // OPS-01: keep a reason the player can act on
  const r = walkWorker(sim);
  if (!r.st) { if (w.state === 'active') w.state = 'paused'; w.why = r.why; return; }
  if (!w.cps) {
    w.cps = walkCheckpoints(sim); w.started = s.t;
    if (!w.cps.length) { log(sim, w, 'closed', 'nothing to check'); return; }
  }
  // move past checkpoints that cannot be reached now; they cost nothing and are never counted as checked
  while (w.need === 0 && w.i < w.cps.length) {
    const cp = w.cps[w.i], why = walkReach(sim, cp);
    if (!why) { w.need = 1; w.done = false; break; }
    w.skipped.push({ i: w.i, label: cp.label, why }); w.i++;
  }
  if (w.i >= w.cps.length) { log(sim, w, w.checked ? 'done' : 'closed', w.checked ? null : 'no route'); return; }
  w.state = 'active'; w.why = null; w.who = r.st.role;
  const cp = w.cps[w.i];
  sim.inspectionWorker = { sid: r.st.id, t: s.t };
  if (!walkReach(sim, cp)) sim.walkVisual = { state: s, t: s.t, sid: r.st.id, cp };
  recordWorkCategory(sim, r.st.role, 'walks', 1);
  sim.syncStaffWork(r.st); r.st.workUsed = fromMin(toMin(r.st.workUsed) + 1); w.min++; w.need--;
  if (r.st.role === 'owner') sim.recordLocalOwnerWork(1);
  if (w.need === 0 && !w.done) { // arrived and looked: each problem found takes one more minute to note
    const made = walkInspect(sim, w.cps[w.i]); w.done = true; w.checked++;
    for (const id of made) w.found.push({ task: id, label: s.tasks.find((t) => t.id === id)?.label || '', at: s.t });
    w.need = made.length;
  }
  if (w.need === 0 && w.done) { w.i++; w.done = false; if (w.i >= w.cps.length) log(sim, w, 'done', null); }
}

// OPS-01: reasons no walk can ever start while they last (as opposed to a busy day), and what the player can do.
const STRUCTURAL = new Set(['no Owner on site', 'no Porter employed', 'no Manager employed']);
const WHO_NAME = { owner: 'Owner', porter: 'Porter', manager: 'Manager' };
// Null while walks can happen. Otherwise: why the designated walker can never walk here, and which other
// walkers this property actually has. Nothing is changed: the player chooses (walker setting, hiring, moving the Owner).
export function walkAdvice(sim) {
  const s = sim.s; if (!sim.walkDetection() || walkFreq(s) === 'off') return null;
  const who = walkWho(s); if (s.staff.some((st) => st.role === who)) return null;
  const why = who === 'manager' ? 'no Manager employed' : who === 'porter' ? 'no Porter employed' : 'no Owner on site';
  const options = WALKERS.filter((r) => r !== who && s.staff.some((st) => st.role === r));
  const text = `Property walks are not happening: ${why}. Dirt and worn equipment are found only when they fail outright or a customer complains.`;
  const next = options.length ? `Choose who walks. This property has a ${options.map((r) => WHO_NAME[r]).join(' and a ')}.`
    : `Hire a Porter or Manager here${who === 'owner' ? '' : ', or set the Owner as walker when the Owner works here'}, or turn walks off.`;
  return { who, why, options, text, next };
}

// A short summary for the Operate sheet.
export function walkSummary(sim) {
  const s = sim.s, w = s.walk, last = (s.walkLog || []).at(-1) || null;
  return { freq: walkFreq(s), who: walkWho(s), on: sim.walkDetection(), open: w ? { state: w.state, why: w.why, i: w.i, total: w.cps ? w.cps.length : null, min: w.min, found: w.found.length, skipped: w.skipped.length } : null, last };
}

// Presentation only: one charged checkpoint visit, never a second worker or a simulated route.
export function inspectionFigure(sim) {
  const v = sim.walkVisual, s = sim.s;
  if (!v || v.state !== s || v.t !== s.t || !sim.walkDetection() || walkFreq(s) === 'off') return null;
  const a = s.agents.find(a => a.kind === 'staff' && a.sid === v.sid);
  const st = s.staff.find(st => st.id === v.sid);
  if (!a || !st || st.role !== walkWho(s) || a.task || a.queue?.length || !['office', 'home'].includes(a.st) ||
      (st.role === 'owner' && (sim.ownerServing(st) || sim.counterWaiting()))) return null;
  if (walkReach(sim, v.cp)) return null;
  return { ...a, x: v.cp.x + .5, y: v.cp.y + .5, f: v.cp.f, hidden: false, st: 'work', inspection: true };
}
