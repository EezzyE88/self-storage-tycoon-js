// SST The Art of Play: hands-on property rounds, simulation side. No DOM.
// Five catalogue activities share one small contract (MG-18, MG-19, MG-20, MG-21, MG-25). Each round visits real places on the
// property because of a condition the simulation already holds:
// - MG-19 debris: open outdoor cleaning jobs (mostly storm debris). They settle exactly as any cleaning job does.
// - MG-19 drains: inside Storm Season's own 3-day warning. Clear drains lower how many units that one storm floods.
// - MG-20 bags:   same warning. Sandbags protect chosen rows from that one storm, less reliably in a severe one.
// - MG-18 leaks:  storm-damaged units. A tarp stops the tenant's daily loss of patience until the next storm or 14 days. The unit
//                 is still damaged and still needs its repair; the scenario goal is unchanged.
// - MG-21 lights: working lights wearing toward dim (below 45% they have dimmed, and the ordinary repair or MG-09 takes over). A clean and re-seat reaches the Owner's usual quick-fix level (72%); a new
//                 lamp kit costs money and reaches 95%. A light with a repair or service job is never touched here.
// - MG-25 curb:   dirt that visitors walk through but that is not yet bad enough to raise a cleaning job. No added demand.
// Contract (as MG-02, MG-07 and MG-10): every stop is one job with standard Owner hours, claimed together under one token. Leaving
// settles the stops that were finished and returns the rest with their hours. A claim never survives a reload. Every stop settles
// once through finishTask. No RNG draw, revenue, reputation or Pause change here. An unattended game is unchanged: no state is
// created, and Storm Season draws the same numbers, unless the player starts a round.
import { G } from './data.js';
import { toMin } from './worktime.js';
import { staffLanding } from './mapleaccess.js';

export const YARD = Object.freeze({
  dirtLow: 0.35, dirtJob: 0.55, radius: 2.6, stops: 3, lightStops: 4, lightWorn: 0.62, lightFail: 0.45, quick: 0.72, kitLevel: 0.95, kitCost: 60,
  bagCost: 60, bagRows: 2, bagUnits: 6, drains: 3, drainFlood: 0.7, bagHold: 0.85, bagHoldSevere: 0.6, severe: 1.2, warn: 3, tarpDays: 14,
  work: { curb: 30, drains: 30, bags: 60, leaks: 60, lights: 30 }, log: 12, restDays: 3,
});
export const YARD_KINDS = Object.freeze({
  debris: { id: 'MG-19', title: 'Clear storm debris', verb: 'Rake it clear' }, drains: { id: 'MG-19', title: 'Clear the storm drains', verb: 'Clear the drain' },
  bags: { id: 'MG-20', title: 'Lay sandbags', verb: 'Lay the bags' }, leaks: { id: 'MG-18', title: 'Leak hunt', verb: 'Find the leak' },
  lights: { id: 'MG-21', title: 'Light refurbishment', verb: 'Refresh the light' }, curb: { id: 'MG-25', title: 'Curb appeal round', verb: 'Sweep the spot' },
});
const KINDS = Object.keys(YARD_KINDS);
const ownerOf = (s) => s.staff.find((x) => x.role === 'owner') || null;
const guided = (s) => !!(s.tut && s.tut.on && !s.tut.done) || !!s.lesson;
const kitOf = (s) => (s.scenario?.id === 'stormseason' && s.scenario.status === 'active' && s.scenario.kit) || null;
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs((a.f || 0) - (b.f || 0)) * 60;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function hash(a, b) { let h = Math.imul((a | 0) ^ 0x9e3779b1, 0x85ebca6b) ^ Math.imul((b | 0) + 0x27d4eb2f, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 13; return h >>> 0; }

function yardState(s) { return (s.yard ||= { v: 1, log: [] }); }
// Saves from before this feature have no state; a malformed one is dropped rather than trusted. Unclaimed round stops that exist
// only for a round (not genuine cleaning jobs) are withdrawn. Runs after recoverHub has released every claim.
export function recoverYard(sim) {
  const s = sim.s, y = s.yard;
  if (y !== undefined && (!y || typeof y !== 'object' || Array.isArray(y) || y.v !== 1)) delete s.yard;
  else if (y) {
    y.log = (Array.isArray(y.log) ? y.log : []).filter((x) => x && Number.isInteger(x.day) && typeof x.text === 'string').slice(-YARD.log);
    if (y.curb && !(Number.isInteger(y.curb.day) && Number.isFinite(y.curb.before) && Number.isFinite(y.curb.after))) delete y.curb;
  }
  if (Array.isArray(s.tasks)) s.tasks = s.tasks.filter((t) => !t?.yardStop);
}
export function yardLog(sim, id, text) { const y = yardState(sim.s); y.log.push({ day: sim.day, id, text }); y.log = y.log.slice(-YARD.log); }
// Optional rounds are suggested at most once every few days; the Hub always lists them.
export const yardRested = (sim) => !(sim.s.yard?.log || []).some((x) => sim.day - x.day < YARD.restDays);
export const yardToday = (sim) => (sim.s.yard?.log || []).filter((x) => x.day === sim.day);

// ---------------------------------------------------------------- where the Owner can walk
function reach(sim) {
  const s = sim.s, office = sim.objs('office').find((o) => o.cstate === 'operating');
  const land = office ? staffLanding(office, null, sim.frontage()) : null;
  if (!land) return null;
  const D = sim.distField([sim.node(0, land.x, land.y)], (n) => sim.pedNbr(n, { kind: 'staff' }));
  return { land, has: (f, x, y) => sim.inb(x, y) && D.has(sim.node(f, x, y)), near: (x, y) => (x - land.x) ** 2 + (y - land.y) ** 2, W: s.W };
}
const inParcel = (s, x, y) => !s.parcel || (x >= s.parcel.x0 && x <= s.parcel.x1 && y >= s.parcel.y0 && y <= s.parcel.y1);

// ---------------------------------------------------------------- genuine conditions
function debrisStops(sim, R) {
  return sim.s.tasks.filter((t) => t.type === 'clean' && !t.f && !sim.D.shellAt[sim.idx(t.x, t.y)] && free(sim, t))
    .map((t) => ({ t, c: sim.taskCell(t) })).filter(({ c }) => c && R.has(c.f, c.x, c.y)).sort((a, b) => R.near(a.c.x, a.c.y) - R.near(b.c.x, b.c.y) || a.t.id - b.t.id)
    .map(({ t, c }) => ({ task: t.id, f: 0, x: c.x, y: c.y, name: t.label, dirt: sim.s.dirt[0][sim.idx(t.x, t.y)] }));
}
// The surfaces that color a visitor's cleanliness impression in the simulation: loading areas and hallways they walk.
function curbStops(sim, R) {
  const s = sim.s, out = [], D = sim.D;
  for (let f = 0; f < s.dirt.length; f++) for (let i = 0; i < s.W * s.H; i++) {
    const d = s.dirt[f][i]; if (!(d >= YARD.dirtLow && d < YARD.dirtJob) || !D.walk[f]?.[i]) continue;
    if (!D.shellAt[i] && s.ground[i] !== G.LOADING) continue;
    const x = i % s.W, y = (i / s.W) | 0; if (!inParcel(s, x, y) || !R.has(f, x, y)) continue;
    out.push({ f, x, y, dirt: d, name: D.shellAt[i] ? (f ? `Floor ${f + 1} hallway` : 'Hallway') : 'Loading area' });
  }
  out.sort((a, b) => b.dirt - a.dirt || a.f - b.f || a.y - b.y || a.x - b.x);
  const pick = [];
  for (const c of out) {
    if (pick.some((p) => p.f === c.f && Math.hypot(p.x - c.x, p.y - c.y) < YARD.radius * 1.6)) continue;
    if (s.tasks.some((t) => t.type === 'clean' && t.f === c.f && Math.abs(t.x - c.x) + Math.abs(t.y - c.y) < 6)) continue;
    pick.push(c);
  }
  return pick;
}
export function visitorDirt(sim) { // average dirt over the same surfaces, 0..1
  const s = sim.s; let n = 0, a = 0;
  for (let f = 0; f < s.dirt.length; f++) for (let i = 0; i < s.W * s.H; i++) if (sim.D.walk[f]?.[i] && (sim.D.shellAt[i] || s.ground[i] === G.LOADING)) { n++; a += s.dirt[f][i]; }
  return n ? a / n : 0;
}
export function lightWorn(sim, o) {
  return !!o && o.type === 'light' && o.cstate === 'operating' && !o.unpowered && o.cond >= YARD.lightFail && o.cond < YARD.lightWorn && !sim.s.tasks.some((t) => t.obj === o.id && !t.yardStop);
}
function lightStops(sim, R) {
  return sim.objs('light').filter((o) => lightWorn(sim, o)).map((o) => ({ o, c: sim.taskCell({ type: 'repair', obj: o.id }) })).filter(({ c }) => c && R.has(c.f, c.x, c.y))
    .sort((a, b) => a.o.cond - b.o.cond || a.o.id - b.o.id).map(({ o, c }) => ({ obj: o.id, f: c.f, x: c.x, y: c.y, tx: o.x, ty: o.y, name: (sim.D.shellAt[sim.idx(o.x, o.y)] ? 'Hallway' : 'Yard') + ' light', cond: o.cond }));
}
// How long a light at this condition runs before it dims, from the game's own average daily wear.
export const lightDays = (sim, cond) => Math.max(0, Math.round((cond - 0.45) / (0.003 * (sim.s.opts?.wear ?? 1) || 0.003)));

export function stormAhead(sim) {
  const k = kitOf(sim.s); if (!k) return null;
  const st = k.storms.find((x) => !x.hit); return st && st.day > sim.day && st.day - sim.day <= YARD.warn ? st : null;
}
export function unitRows(sim) { // up to six neighboring drive-up units that share one frontage line
  const rows = new Map();
  for (const u of sim.objs('unit')) {
    if (u.cstate !== 'operating' || (u.f || 0) || !u.dir) continue;
    const c = sim.unitFront(u)[0]; if (!c) continue;
    const across = !!u.dir[0], line = across ? c.x : c.y, at = across ? c.y : c.x, k = `${u.dir[0]}:${u.dir[1]}:${line}`;
    if (!rows.has(k)) rows.set(k, []); rows.get(k).push({ u, c, at });
  }
  const out = [];
  for (const [k, list] of rows) {
    list.sort((a, b) => a.at - b.at || a.u.id - b.u.id); let run = [];
    const flush = () => { if (run.length) out.push({ key: `${k}:${run[0].u.id}`, units: run.map((x) => x.u.id), cells: run.map((x) => ({ x: x.c.x, y: x.c.y })), leased: run.filter((x) => x.u.lease).length, rent: run.reduce((a, x) => a + (sim.s.leases[x.u.lease]?.rent || 0), 0),
      name: run.length === 1 ? run[0].u.name : `Units ${run[0].u.num} to ${run.at(-1).u.num}` }); run = []; };
    for (const x of list) { if (run.length && (x.at - run.at(-1).at > 3 || run.length >= YARD.bagUnits)) flush(); run.push(x); }
    flush();
  }
  return out.sort((a, b) => b.leased - a.leased || (a.key < b.key ? -1 : 1));
}
function bagStops(sim, R) {
  const st = stormAhead(sim); if (!st || (st.bags?.length || 0) >= YARD.bagRows) return []; // the limit is per storm, not per round
  return unitRows(sim).filter((r) => r.leased && !st.bags?.includes(r.key)).map((r) => { const c = r.cells[Math.floor(r.cells.length / 2)]; return { row: r.key, f: 0, x: c.x, y: c.y, units: r.units, leased: r.leased, rent: r.rent, name: r.name }; }).filter((r) => R.has(0, r.x, r.y)).sort((a, b) => b.rent - a.rent);
}
export function drainCells(sim, R = reach(sim)) { // stable low points: spread along the reachable drive surface
  if (!R) return [];
  const s = sim.s, pool = [];
  for (let i = 0; i < s.W * s.H; i++) { const x = i % s.W, y = (i / s.W) | 0; if (s.ground[i] === G.ASPHALT && !sim.D.shellAt[i] && !sim.D.unitAt[0]?.[i] && inParcel(s, x, y) && R.has(0, x, y)) pool.push({ x, y }); }
  if (!pool.length) return [];
  const out = [pool.reduce((a, b) => (R.near(b.x, b.y) < R.near(a.x, a.y) ? b : a))];
  while (out.length < Math.min(YARD.drains, pool.length)) { // each about ten real steps on from the last: a round, not a hike around the fence
    const walk = sim.distField([sim.node(0, out.at(-1).x, out.at(-1).y)], (n) => sim.pedNbr(n, { kind: 'staff' })); let best = null, bd = Infinity;
    for (const c of pool) { if (out.some((o) => Math.abs(o.x - c.x) + Math.abs(o.y - c.y) < 7)) continue; const k = Math.abs((walk.get(sim.node(0, c.x, c.y)) ?? 999) - 10); if (k < bd) { bd = k; best = c; } }
    if (!best) break; out.push(best);
  }
  return out;
}
function drainStops(sim, R) {
  const st = stormAhead(sim); if (!st || st.drains || sim.s.scenario.kit.projects.some((p) => p.id === 'drainage' && p.state === 'done')) return [];
  return drainCells(sim, R).map((c, n) => ({ f: 0, x: c.x, y: c.y, drain: n, name: `Storm drain ${n + 1}` }));
}
export function tarped(d, day) { return !!(d && d.tarp && day < d.tarp.until); }
export const LEAKS = Object.freeze({
  roof: { spot: 'Roof seam', clue: 'A steady drip line runs down from a lifted roof seam. This is the leak.', clear: 'The roof seam is flat and dry.' },
  sill: { spot: 'Door sill', clue: 'The sill is wet right across and the seal is torn. This is the leak.', clear: 'The door seal is whole. No water has come under it.' },
  wall: { spot: 'Side panel', clue: 'Water beads along a split panel joint. This is the leak.', clear: 'The panel joints are tight and dry.' },
});
const LEAK_KEYS = Object.keys(LEAKS);
export const leakCause = (unit, day) => LEAK_KEYS[hash(unit, day) % 3];
function leakStops(sim, R) {
  const s = sim.s, k = kitOf(s); if (!k) return [];
  return k.damage.filter((d) => d.state !== 'fixed' && !tarped(d, sim.day)).map((d) => ({ d, u: s.objects[d.unit] })).filter(({ u }) => u && u.type === 'unit')
    .map(({ d, u }) => ({ d, u, c: sim.unitFront(u).find((c) => R.has(u.f || 0, c.x, c.y)) })).filter((x) => x.c)
    .sort((a, b) => !!b.u.lease - !!a.u.lease || a.d.day - b.d.day || a.u.id - b.u.id)
    .map(({ d, u, c }) => ({ unit: u.id, f: u.f || 0, x: c.x, y: c.y, name: u.name, cause: leakCause(u.id, d.day), leased: !!u.lease, state: d.state, since: d.day }));
}
const FIND = { debris: debrisStops, drains: drainStops, bags: bagStops, leaks: leakStops, lights: lightStops, curb: curbStops };
function free(sim, t) { return !t.assigned && !t.queued && !t.vendor && !t.prog && !t.hubClaim && !t.mg01Claim && t.unreachable == null && !sim.s.agents.some((a) => a.task === t.id || (a.queue || []).includes(t.id)); }
const stopWork = (sim, kind, st) => kind === 'debris' ? sim.taskHours(sim.s.tasks.find((t) => t.id === st.task)) : sim.taskHours({ work: YARD.work[kind] });

// One round's truthful availability. `stops` is what the condition offers now; `fit` is how many today's Owner hours allow.
export function yardCheck(sim, kind) {
  const s = sim.s;
  if (!KINDS.includes(kind)) return { ok: false, why: 'kind', stops: [] };
  const owner = ownerOf(s), ag = owner && s.agents.find((a) => a.kind === 'staff' && a.sid === owner.id);
  if (guided(s)) return { ok: false, why: 'guided', stops: [] };
  if (!owner || !ag) return { ok: false, why: 'owner', stops: [] };
  if (s.tasks.some((t) => t.hubClaim || t.mg01Claim)) return { ok: false, why: 'claimed', stops: [] };
  const R = reach(sim); if (!R) return { ok: false, why: 'route', stops: [] };
  const found = FIND[kind](sim, R), total = found.length, stops = found.slice(0, kind === 'bags' ? 7 : kind === 'lights' ? YARD.lightStops : YARD.stops); if (!total) return { ok: false, why: 'none', stops };
  const hours = stopWork(sim, kind, stops[0]), left = sim.workRemaining(owner), fit = Math.min(stops.length, kind === 'bags' ? YARD.bagRows - (stormAhead(sim)?.bags?.length || 0) : 9, Math.floor(toMin(left) / toMin(hours)));
  if (kind === 'drains' && fit < stops.length) return { ok: false, why: 'hours', stops, total, hours, left, fit, need: hours * stops.length };
  return fit ? { ok: true, stops, total, hours, left, fit } : { ok: false, why: 'hours', stops, total, hours, left, fit, need: hours };
}
export function yardWhy(c) {
  return { guided: 'Hands-on rounds open after the guided lesson.', owner: 'The Owner is not on site.', claimed: 'The Owner is already doing a hands-on job.', route: 'There is no walking route from the office right now.',
    none: 'Nothing on the property needs this now.', hours: `The Owner has ${Math.floor((c.left || 0) * 10) / 10}h left today; this needs ${c.need || c.hours || 0}h.` }[c.why] || 'This round is not available.';
}
// Every round worth showing now, most time-bound first. Read only.
export function yardOffers(sim) {
  const s = sim.s, out = []; if (!s.open || guided(s)) return out;
  for (const kind of ['bags', 'drains', 'leaks', 'debris', 'lights', 'curb']) {
    const c = yardCheck(sim, kind); if (!c.stops.length || (!c.ok && c.why !== 'hours')) continue;
    const st = stormAhead(sim), n = c.total, days = st && st.day - sim.day;
    const why = kind === 'bags' ? `${st.sev > YARD.severe ? 'A severe storm' : 'A storm'} arrives in ${plural(days, 'day')}. You can sandbag ${st.bags?.length ? 'one more row' : `up to ${YARD.bagRows} rows`} of units against flooding.`
      : kind === 'drains' ? `Storm in ${plural(days, 'day')}. Clear drains mean fewer flooded units.`
      : kind === 'leaks' ? `${plural(n, 'storm-damaged unit')} still open to the rain. A tarp holds until the repair, but does not replace it.`
      : kind === 'debris' ? `${plural(n, 'outdoor cleaning job')} waiting. Staff can do ${n === 1 ? 'it' : 'them'} as usual.`
      : kind === 'lights' ? `${plural(n, 'light')} wearing toward dim. The lowest is at ${Math.round(Math.min(...c.stops.map((x) => x.cond)) * 100)}%.` : `${plural(n, 'spot')} on your visitors’ route could look better. Not bad enough to be a job yet.`;
    out.push({ kind, ...YARD_KINDS[kind], n, ok: c.ok, c, why, timed: kind === 'bags' || kind === 'drains' });
  }
  return out;
}

// ---------------------------------------------------------------- claim, leave, finish
const claimed = (s, token) => s.tasks.filter((t) => t.hubClaim && t.hubClaim.yard && t.hubClaim.token === token);
function release(sim, t) {
  const s = sim.s, owner = ownerOf(s); if (owner) sim.refundTaskWork(owner, t);
  if (owner && t.assigned === owner.id) t.assigned = null; t.queued = false; delete t.hubClaim;
  if (t.yardStop) s.tasks = s.tasks.filter((x) => x !== t);
}
// a: { kind, pick: [stop index...], kit: bool (lights) }
export function startYard(sim, a) {
  const s = sim.s, kind = a.kind, c = yardCheck(sim, kind);
  if (!c.ok) return { ok: false, why: c.why, msg: yardWhy(c) };
  let pick = Array.isArray(a.pick) ? [...new Set(a.pick)].filter((n) => Number.isInteger(n) && n >= 0 && n < c.stops.length) : c.stops.map((_, n) => n).slice(0, c.fit);
  if (kind === 'drains') pick = c.stops.map((_, n) => n); // half-cleared drains protect nothing, so this round is all or nothing
  if (!pick.length) return { ok: false, msg: 'Choose at least one place first.' };
  if (pick.length > c.fit) return { ok: false, msg: kind === 'bags' ? `Choose up to ${c.fit} row${c.fit === 1 ? '' : 's'}.` : `Today’s Owner hours allow ${plural(c.fit, 'stop')}.` };
  const cost = kind === 'bags' ? pick.length * YARD.bagCost : kind === 'lights' && a.kit ? pick.length * YARD.kitCost : 0;
  if (cost && !sim.unlimited() && s.cash < cost) return { ok: false, msg: `Not enough cash for the materials ($${cost}).` };
  { // walk the chosen places in a sensible order, starting from the office
    const at = { ...reach(sim).land }, rest = [...pick], order = [];
    while (rest.length) { rest.sort((a, b) => dist(c.stops[a], at) - dist(c.stops[b], at) || a - b); const n = rest.shift(); order.push(n); at.f = c.stops[n].f; at.x = c.stops[n].x; at.y = c.stops[n].y; }
    pick = order;
  }
  const owner = ownerOf(s), h = (s.hub ||= { v: 1, sessions: 0, done: 0 }), token = ++h.sessions, stops = [];
  for (const n of pick) {
    const st = c.stops[n];
    const t = kind === 'debris' ? s.tasks.find((x) => x.id === st.task) : { id: sim.id(), created: s.t, pri: 0, assigned: null, prog: 0, type: kind === 'curb' ? 'clean' : 'yard', need: 'clean', obj: null, f: st.f, x: st.x, y: st.y,
      label: `${YARD_KINDS[kind].title}: ${st.name}`, work: YARD.work[kind], total: YARD.work[kind], yardStop: true };
    if (t.yardStop) s.tasks.push(t);
    if (!sim.reserveTaskWork(owner, t)) { for (const x of claimed(s, token)) release(sim, x); if (t.yardStop) s.tasks = s.tasks.filter((x) => x !== t); return { ok: false, msg: 'Owner has no work hours left for this today.' }; }
    t.assigned = owner.id; t.queued = false; t.hubClaim = { id: YARD_KINDS[kind].id, token, day: sim.day, yard: kind, stop: st, kit: kind === 'lights' && !!a.kit };
    stops.push({ ...st, id: t.id });
  }
  return { ok: true, token, kind, stops, kit: kind === 'lights' && !!a.kit, cost, hours: c.hours, id: YARD_KINDS[kind].id };
}
// Is the condition this stop was claimed for still true?
function still(sim, t) {
  const s = sim.s, { yard: kind, stop: st } = t.hubClaim;
  if (kind === 'debris' || kind === 'curb') return !!sim.taskCell(t);
  if (kind === 'lights') return lightWorn(sim, s.objects[st.obj]);
  if (kind === 'leaks') return !!kitOf(s)?.damage.some((d) => d.unit === st.unit && d.state !== 'fixed' && !tarped(d, sim.day));
  const storm = stormAhead(sim); if (!storm) return false;
  return kind === 'drains' ? !storm.drains : !storm.bags?.includes(st.row) && unitRows(sim).some((r) => r.key === st.row);
}
// Settles the finished stops (a.done: task ids) once and returns the rest. Used by both Finish and Leave.
export function finishYard(sim, a) {
  const s = sim.s, all = claimed(s, a.token); if (!all.length) return { ok: false, msg: 'This round was already finished or returned.' };
  const kind = all[0].hubClaim.yard, kit = all[0].hubClaim.kit, owner = ownerOf(s), want = new Set(Array.isArray(a.done) ? a.done : []);
  const each = kind === 'bags' ? YARD.bagCost : kind === 'lights' && kit ? YARD.kitCost : 0;
  let done = all.filter((t) => want.has(t.id) && owner && t.workBooked === owner.id && t.workBookedDay === sim.day && still(sim, t));
  if (kind === 'drains' && done.length < all.length) done = [];
  if (each && !sim.unlimited()) done = done.slice(0, Math.max(0, Math.floor(s.cash / each)));
  for (const t of all) if (!done.includes(t)) release(sim, t);
  if (!done.length) return { ok: false, n: 0, msg: want.size && kind !== 'drains' ? 'Conditions changed. Everything went back with the hours refunded.' : 'Round returned. No Owner hours used.' };
  const before = kind === 'curb' ? visitorDirt(sim) : 0, names = done.map((t) => t.hubClaim.stop.name);
  for (const t of done) {
    const stop = t.hubClaim.stop; delete t.hubClaim;
    sim.recordLocalOwnerWork(toMin(t.workHours));
    if (t.type === 'yard') t.yard = { kind, stop, kit };
    sim.finishTask(t, { kind: 'staff', role: 'owner', sid: owner.id, task: t.id, handsOn: true });
  }
  if (each) sim.money(-each * done.length, 'service', kind === 'bags' ? 'Sandbags' : 'Lamp kits');
  if (kind === 'drains') stormAhead(sim).drains = true;
  if (kind === 'curb') yardState(s).curb = { day: sim.day, before, after: visitorDirt(sim) };
  if (kind === 'lights') sim.markDirty();
  s.hub.done++;
  const n = done.length, msg = { debris: `${plural(n, 'patch').replace('patchs', 'patches')} of debris cleared.`, drains: 'All drains are running clear for this storm.', bags: `${names.join(' and ')}: sandbags down for this storm.`,
    leaks: `${plural(n, 'leak')} covered. ${n === 1 ? 'The unit still needs its' : 'The units still need their'} repair.`, lights: `${plural(n, 'light')} ${kit ? 'fitted with new lamps' : 'cleaned and re-seated'}.`, curb: `${plural(n, 'spot')} swept on the visitor route.` }[kind];
  yardLog(sim, YARD_KINDS[kind].id, msg);
  sim.emit('hub_done', { id: YARD_KINDS[kind].id });
  return { ok: true, n, kind, msg, cost: each * done.length };
}
// finishTask's branch for a stop that is not a cleaning job.
export function settleYardStop(sim, t) {
  const s = sim.s, y = t.yard; if (!y) return false;
  if (y.kind === 'lights') {
    const o = s.objects[y.stop.obj]; if (!o) return false;
    o.cond = Math.max(o.cond, !sim.pressureOn() ? 1 : y.kit ? YARD.kitLevel : YARD.quick); o.quickFix = !y.kit; sim.emit('repaired', { obj: o.id, x: o.x, y: o.y, f: o.f || 0 });
  } else if (y.kind === 'leaks') {
    const d = kitOf(s)?.damage.find((x) => x.unit === y.stop.unit && x.state !== 'fixed'); if (!d) return false; d.tarp = { day: sim.day, until: sim.day + YARD.tarpDays };
  } else if (y.kind === 'bags') { const st = stormAhead(sim); if (!st) return false; (st.bags ||= []).push(y.stop.row); }
  return true;
}
// MG-25 delegation: put the same spots on the ordinary cleaning queue instead.
export function queueCurb(sim) {
  const c = yardCheck(sim, 'curb'); if (!c.stops.length) return { ok: false, msg: yardWhy(c) };
  let n = 0; for (const st of c.stops) if (sim.addTask({ type: 'clean', need: 'clean', obj: null, f: st.f, x: st.x, y: st.y, label: 'Clean ' + st.name.toLowerCase(), work: 60 })) n++;
  return { ok: n > 0, msg: `${plural(n, 'cleaning job')} added to the work queue.` };
}

// ---------------------------------------------------------------- Storm Season's side (called by kitscenarios.js)
// The storm's own draws are untouched unless this storm was prepared by hand.
export const drainFactor = (st) => (st.drains ? YARD.drainFlood : 1);
export function baggedUnits(sim, st) { return st.bags?.length ? new Set(unitRows(sim).filter((r) => st.bags.includes(r.key)).flatMap((r) => r.units)) : null; }
export const bagChance = (st) => (st.sev > YARD.severe ? YARD.bagHoldSevere : YARD.bagHold);
