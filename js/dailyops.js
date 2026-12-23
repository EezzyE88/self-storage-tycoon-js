// GP-08 Management Depth & Daily Operations.
// One shared reading of the property's real state, used four ways:
//  U1 dailyBrief: today's few priorities, each with the evidence behind it and one action (read-only).
//  U2 teamLoad: what each role actually worked over the last days against its paid hours (read-only).
//  U2/U4 managerRound: a hired Manager acts on the priorities inside a delegated remit, twice a day,
//     charging its own minutes, and leaves everything else to the Owner as an exception.
//  U3 service requests: a tenant who met a real, fixable fault on a visit may report it, and the
//     answer decides how fast the existing repair or cleaning job runs.
// Nothing here creates work that does not already exist in the simulation: priorities point at
// existing jobs, accounts, requests and equipment; the Manager only re-orders or books existing kinds
// of jobs; a service request only exists while its fault does. No RNG is consumed (seeded play keeps
// its draws), and an Owner-only property with no faults reported plays exactly as before.
import { MIN_PER_DAY, ROLES, WORK, OFFICE_HOURS } from './data.js';
import { toMin, fmtHours, fromMin } from './worktime.js';
import { chargeStaffMinutes, availableDelegate } from './delegation.js';
import { recordWorkCategory, ensureWorkReport } from './workreport.js';
import { staffWorkCategories } from './economics.js';
import { yardOffers, yardRested } from './yardwork.js';
import { auctionPreview } from './auctionhost.js';
import { activeStrategy, bandsOn } from './pricingpolicy.js';

const dayOf = (t) => Math.floor(t / MIN_PER_DAY) + 1;
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
const sentence = (x) => (/[.!?]$/.test(x) ? x : x + '.');
const pctTxt = (v) => `${Math.round(v * 100)}%`;
const AVAIL_LOSS = new Set(['noReady', 'noSize', 'noClimate']);
const ACCESS_EQUIP = { gate: 'gate', elevator: 'elevator', hvac: 'HVAC', door: 'automatic door' };
export const ROUND_HOURS = [9, 14];
export const ROUND_MIN = { prep: 3, service: 5 };
export const SERVICE_WEAR = 0.5; // Manager books preventive service on access equipment below this condition
const SR_COOLDOWN_DAYS = 2;

export function opsState(sim, create = false) {
  const s = sim.s;
  if (!s.ops && create) s.ops = { v: 1, rounds: [], reports: [], lastSr: -99 };
  const O = s.ops; if (!O) return null;
  if (!Array.isArray(O.rounds)) O.rounds = [];
  if (!Array.isArray(O.reports)) O.reports = [];
  if (!Number.isFinite(O.lastSr)) O.lastSr = -99;
  return O;
}
export function validOps(o) {
  return o == null || (typeof o === 'object' && !Array.isArray(o) && o.v === 1 && Array.isArray(o.rounds) && Array.isArray(o.reports) && o.rounds.length <= 4 && o.reports.length <= 4 && Number.isFinite(o.lastSr) && (o.leaving == null || (Array.isArray(o.leaving) && o.leaving.length <= 12)));
}

// Shoppers turned away for lack of a ready unit of a size, over the last `days` days (lostLog keeps 30).
export function turnedAway(sim, days = 7) {
  const out = {}, from = sim.day - days + 1;
  for (const x of sim.s.mkt?.lostLog || []) if (x.d >= from && AVAIL_LOSS.has(x.r) && x.sz) out[x.sz] = (out[x.sz] || 0) + 1;
  return out;
}
const taskFor = (s, type, obj) => s.tasks.find((t) => t.type === type && t.obj === obj);
const openJob = (t) => t && !t.assigned && !t.vendor;
const ownerDecisions = (sim) => sim.s.convos.filter((c) => !c.staffHandling && !sim.reviewHeld(c));

// --------------------------------------------------------------- U1: today's priorities
// Ranked: access failures, waiting owner decisions, legal collection deadlines, preparation that shoppers
// are already asking for, equipment close to failing, sold-out sizes priced under market, other late accounts, idle paid staff.
const UNDER_MARKET = 0.9; // sold-out sizes asking under 90% of market rent (GP-08 follow-up probes: raising from 7% under was mixed, from 10-15% under it paid)
export function dailyBrief(sim, { optional = true } = {}) { // the Manager's round skips the optional work: it never acts on it
  const s = sim.s, items = [];
  const add = (rank, it) => items.push({ rank, ...it });
  const asked = turnedAway(sim, 7);
  // Failed access/comfort equipment still waiting for someone.
  for (const o of Object.values(s.objects)) {
    if (o.cstate !== 'operating' || !(o.type in ACCESS_EQUIP) || (o.type === 'door' && o.kind !== 'auto') || !(o.cond < 0.2)) continue;
    const t = s.tasks.find((x) => x.obj === o.id && (x.type === 'repair' || x.type === 'pm'));
    if (t && !openJob(t)) continue;
    const name = sim.objName(o), complex = o.type === 'elevator' || o.type === 'hvac';
    const why = { gate: 'Tenants and shoppers cannot get in without help; access problems drive move-outs.', elevator: 'Upstairs tenants are carrying their things up the stairs.', hvac: 'Climate units are out of spec; climate tenants notice.', door: 'The building entrance is stuck.' }[o.type];
    add(0, { key: 'fault:' + o.id, kind: 'fault', title: `Fix the ${name}: it has failed`, why, obj: o.id,
      act: t ? { label: complex && !s.staff.some((x) => x.role === 'tech') ? 'Call vendor' : 'Assign', cmd: complex && !s.staff.some((x) => x.role === 'tech') ? { type: 'callVendor', task: t.id } : { type: 'ownerTask', task: t.id } } : { label: 'Inspect', focus: o } });
  }
  const dec = ownerDecisions(sim).length;
  if (dec) add(1, { key: 'requests', kind: 'requests', title: `${plural(dec, 'tenant request')} waiting for your answer`, why: 'Unanswered requests take their default answer when they expire.', act: { label: 'Review', a: 'requests' } });
  const late = Object.values(s.leases).filter((L) => L.status !== 'current');
  const legal = late.filter((L) => L.status === 'notice' || L.status === 'auction');
  if (legal.length) add(2, { key: 'legal', kind: 'collections', title: `${plural(legal.length, 'account')} in lien notice or auction`, why: `${money(legal.reduce((a, L) => a + sim.owed(L), 0))} owed. Dates are fixed; payment plans and pulls are your call.`, act: { label: 'Collections', section: ['business', 'Collections'] } });
  // Vacant units waiting for preparation.
  const prep = [], unreachable = [];
  for (const u of sim.objs('unit')) {
    if (u.cstate !== 'operating' || u.commercial !== 'unready' || u.lease) continue;
    // GP-11 C: a unit customers cannot reach cannot rent however well it is prepared. Point at the access
    // problem instead of the preparation job (Cedar Creek's Damaged Driveway was listed as "Prepare ... first").
    if (u.blocked || u.missing?.length) { unreachable.push(u); continue; }
    const t = taskFor(s, 'makeready', u.id); if (!openJob(t) || s.ownerPlan?.q.includes(t.id)) continue; // a planned unit is already dealt with
    prep.push({ u, t, want: asked[u.size] || 0, age: Math.max(0, sim.day - dayOf(t.created)) });
  }
  // A job too long for what is left of today is planned instead of refused.
  const own = s.staff.find((x) => x.role === 'owner'), fits = (t) => !own || sim.workLeft(own) >= sim.taskHours(t) || !!sim.staffForTask(t), prepAct = (t) => fits(t) ? { label: 'Assign', cmd: { type: 'ownerTask', task: t.id } } : { label: 'Plan for Owner', cmd: { type: 'ownerPlan', op: 'add', task: t.id } };
  prep.sort((a, b) => b.want - a.want || b.age - a.age);
  unreachable.sort((a, b) => (asked[b.size] || 0) - (asked[a.size] || 0));
  for (const u of unreachable.slice(0, 2)) {
    const want = asked[u.size] || 0, cedar = s.scenario?.id === 'comeback' && s.scenario.targets?.some((x) => x.id === u.id);
    add(3, { key: 'reach:' + u.id, kind: 'access', obj: u.id, title: `${u.name} can't rent until customers can reach it`,
      why: `${sentence((u.missing && u.missing[0]) || 'Customers cannot reach this unit')}${cedar ? ' This is the Damaged Driveway: put a Drive Aisle on the two cells in front of the door (Review driveway repair on the unit).' : ''} Preparing it will not help until then.${want ? ` ${plural(want, 'shopper')} wanted a ${u.size} in the last 7 days.` : ''}`,
      act: { label: 'Show unit', obj: u.id } });
  }
  for (const p of prep.filter((p) => p.want > 0).slice(0, 2)) add(3, { key: 'prep:' + p.u.id, kind: 'prep', obj: p.u.id, task: p.t.id,
    title: `Prepare ${p.u.name} (${p.u.size}) first`, why: `${plural(p.want, 'shopper')} wanted a ${p.u.size} in the last 7 days and found none ready. ${money(s.market.ask[`${p.u.size}|${p.u.env}`] || 0)}/mo asking rent waits on it.`,
    act: prepAct(p.t) });
  // Access equipment wearing toward failure with no job booked.
  for (const o of Object.values(s.objects)) {
    if (o.cstate !== 'operating' || !(o.type in ACCESS_EQUIP) || (o.type === 'door' && o.kind !== 'auto') || !(o.cond >= 0.2 && o.cond < SERVICE_WEAR)) continue;
    if (s.tasks.some((x) => x.obj === o.id)) continue;
    const can = serviceable(sim, o);
    add(4, { key: 'wear:' + o.id, kind: 'wear', obj: o.id, bookable: can, title: `Service the ${sim.objName(o)} before it fails`, why: `Condition ${pctTxt(o.cond)}. A failed ${ACCESS_EQUIP[o.type]} becomes an urgent repair.${can ? ' Servicing it now is a short job.' : ' Only a Tech services HVAC and elevators; without one, a vendor repairs it after it fails.'}`, act: can ? { label: 'Book service', cmd: { type: 'bookService', obj: o.id } } : { label: 'Team', view: 'Team' } });
  }
  // Sold-out sizes priced well under the market. A full property turns shoppers away at a fair price too, and
  // raising a market-priced size above market cost occupancy and rent in play, so this appears only when the asking
  // rent has fallen clearly behind the market (the market index rises about 3% a year, or after a cut), and not
  // while a pricing strategy or a Manager's monthly band review already looks after new-tenant rents.
  const pricedElsewhere = activeStrategy(sim) || (sim.hasManager() && bandsOn(sim));
  const vacantBySize = {};
  for (const u of sim.objs('unit')) if (u.cstate === 'operating' && !u.lease && u.commercial !== 'reserved') vacantBySize[u.size] = (vacantBySize[u.size] || 0) + 1;
  const asked14 = turnedAway(sim, 14), sizes = new Set(sim.objs('unit').filter((u) => u.cstate === 'operating').map((u) => u.size));
  for (const [sz, n] of Object.entries(asked14).sort((a, b) => b[1] - a[1])) {
    if (pricedElsewhere || n < 4 || vacantBySize[sz] || !sizes.has(sz)) continue;
    const u = sim.objs('unit').find((x) => x.size === sz && x.cstate === 'operating'), k = `${sz}|${u.env}`;
    const ask = s.market.ask[k], mk = sim.marketRent(u);
    if (s.pp?.holds?.[k] || !(ask < mk * UNDER_MARKET)) continue; // a held price is the player's decision; at or near market: a full property is doing its job; building more is a Growth decision
    add(5, { key: 'soldout:' + sz, kind: 'soldout', title: `${sz}s are full and priced under market`, why: `${plural(n, 'shopper')} turned away in 14 days. Asking ${money(ask)} against a market of about ${money(mk)}. Bringing the new-tenant rent back toward market is the usual move; existing tenants keep their rent.`, act: { label: 'Rents', section: ['business', 'New-tenant rents'] } });
    break;
  }
  const other = late.filter((L) => !legal.includes(L));
  if (other.length) add(6, { key: 'late', kind: 'collections', title: `${plural(other.length, 'account')} behind on rent`, why: `${money(other.reduce((a, L) => a + sim.owed(L), 0))} owed. Reminders and late fees run automatically.`, act: { label: 'Collections', section: ['business', 'Collections'] } });
  // A single real supply opportunity (not a manufactured daily chore). Staff assignments stay authoritative.
  const supply = s.tasks.find(t => (t.type === 'retail_receive' || t.type === 'retail_restock') && !t.assigned && !t.vendor && !t.unreachable && !t.prog);
  if (supply) add(7, { key: 'supply:' + supply.id, kind: 'retail', task: supply.id, title: supply.label,
    why: supply.type === 'retail_receive' ? 'Paid stock is waiting at the office counter. Receive it yourself or let the usual team put it away.' : 'Backroom supplies can refill the shop displays. Staff can handle this as usual.',
    act: { label: 'Supply work', a: 'hubRetail' } });
  // The Art of Play: at most one optional round, plus storm work that has a deadline. Optional rounds never count as a priority, so
  // a well-kept property still reads as clear; one round a day is enough of a suggestion.
  const rounds = optional ? yardOffers(sim).filter((x) => x.ok) : [], rested = yardRested(sim);
  for (const x of rounds.filter((x) => x.timed)) add(5, { key: 'round:' + x.kind, kind: 'round', title: x.title, why: x.why, act: { label: 'Plan it', a: 'yardPlan', v: x.kind } });
  const extra = rounds.find((x) => !x.timed && (x.kind === 'leaks' || x.kind === 'debris' || rested));
  if (extra) add(7, { key: 'round:' + extra.kind, kind: 'round', title: extra.title, why: extra.why, act: { label: 'Plan it', a: 'yardPlan', v: extra.kind } });
  const sale = auctionPreview(sim);
  if (sale) add(sale.live ? 5 : 7, { key: 'auction', kind: 'auction', title: sale.live ? 'The auction is on now' : `Auction on Day ${sale.day}: ${plural(sale.lots.length, 'lot')}`, why: sale.host ? 'You are calling this one.' : 'Look over the lots, pull one, or call the sale yourself.', act: { label: sale.live ? 'Go to the sale' : 'View lots', a: 'auctionShow' } });
  for (const p of prep.filter((p) => !p.want && p.age >= 1).slice(0, 1)) add(7, { key: 'prep:' + p.u.id, kind: 'prep', obj: p.u.id, task: p.t.id, title: `${p.u.name} has waited ${plural(p.age, 'day')} for preparation`, why: 'A prepared unit is ready the moment a shopper asks.', act: prepAct(p.t) });
  for (const row of teamLoad(sim).rows) if (row.idle) add(8, { key: 'idle:' + row.role, kind: 'idle', title: `${row.name} averaged ${fmtHours(fromMin(row.perDay))} of work a day`, why: `${pctTxt(row.share)} of ${plural(row.n, 'paid shift')} over ${plural(row.days, 'day')} at ${money(row.wage)}/day. Standby capacity is a choice; letting go saves ${money(row.wage * 30)}/mo.`, act: { label: 'Team', view: 'Team' } });
  items.sort((a, b) => a.rank - b.rank);
  return { items, clear: !items.some((x) => x.rank <= 6), yesterday: yesterday(sim) };
}
function yesterday(sim) {
  const d = sim.s.days?.at(-1); if (!d) return null;
  return { day: d.day, leases: d.leases || 0, moveouts: d.moveouts || 0, lost: d.lost || 0, rent: d.rent || 0 };
}

// --------------------------------------------------------------- U2: team load
export function teamLoad(sim, days = 7) {
  const s = sim.s, R = ensureWorkReport(s), first = Math.max(dayOf(R.fromT) + (R.fromT % MIN_PER_DAY ? 1 : 0), sim.day - days);
  const measured = Math.max(0, sim.day - first); // whole days closed in the window
  const cats = staffWorkCategories(sim, days), rows = [];
  for (const role of ['owner', 'porter', 'tech', 'clerk', 'manager']) {
    const staff = s.staff.filter((x) => x.role === role); if (!staff.length) continue;
    const cap = toMin(sim.workCapacity(staff[0])) * staff.length;
    const total = Object.values(cats[role] || {}).reduce((a, b) => a + b, 0);
    // Days employed inside the window bound the average for a new hire.
    const since = Math.max(first, Math.min(...staff.map((x) => dayOf(x.hired || 0))));
    const n = Math.max(0, sim.day - since), perDay = n ? total / n : 0, share = cap ? perDay / cap : 0;
    const wage = staff.reduce((a, x) => a + (x.wage || 0), 0);
    rows.push({ role, name: staff.length > 1 ? `${ROLES[role].name}s` : `${ROLES[role].name} ${role === 'owner' ? '' : staff[0].name}`.trim(), n: staff.length, days: n, perDay: Math.round(perDay), cap, share, wage,
      top: Object.entries(cats[role] || {}).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => k), idle: role !== 'owner' && wage > 0 && n >= 5 && share < 0.1 });
  }
  return { days: measured, rows };
}

// --------------------------------------------------------------- U2/U4: the Manager's daily round
export function roundOn(sim) { return sim.s.policies.mgrRound !== false; }
export function managerRound(sim) {
  const s = sim.s, h = Math.floor(sim.hour);
  if (!sim.hasManager() || !roundOn(sim) || !ROUND_HOURS.includes(h) || !sim.pressureOn()) return;
  const O = opsState(sim, true), key = `${sim.day}:${h}`;
  if (O.rounds.some((r) => r.key === key)) return;
  const did = [], left = [];
  const charge = (min, what) => { const w = availableDelegate(sim, 'manager', min); if (!w) return false; chargeStaffMinutes(sim, w, min); recordWorkCategory(sim, 'manager', 'round', min); did.push(what); return true; };
  const B = dailyBrief(sim, { optional: false });
  for (const it of B.items) {
    if (it.kind === 'prep' && it.rank === 3) {
      const t = s.tasks.find((x) => x.id === it.task); if (!t || t.pri >= 2) continue;
      if (charge(ROUND_MIN.prep, `put ${s.objects[it.obj]?.name || 'a unit'} preparation first`)) t.pri = 2; else left.push(it.title);
    } else if (it.kind === 'wear' && it.bookable) {
      if (charge(ROUND_MIN.service, `booked service for the ${sim.objName(s.objects[it.obj])}`)) bookService(sim, it.obj); else left.push(it.title);
    } else if (it.kind === 'prep' && it.rank === 7) {
      const t = s.tasks.find((x) => x.id === it.task); if (!t || t.pri >= 2) continue;
      if (charge(ROUND_MIN.prep, `prioritized overdue ${s.objects[it.obj]?.name || 'unit'} preparation`)) t.pri = 2; else left.push(it.title);
    } else if (it.rank <= 2 || it.kind === 'collections' || it.kind === 'soldout') left.push(it.title);
  }
  // Routine tenant service requests: a Manager on round triages fixable requests so the Owner stays focused on strategy.
  for (const c of [...s.convos]) {
    if (!String(c.key || '').startsWith('sr') || c.staffHandling || sim.reviewHeld(c)) continue;
    const fixAct = c.actions?.[0]?.action;
    if (!fixAct || fixAct.op !== 'srFix') continue;
    if (charge(ROUND_MIN.service, `handled ${c.who || 'tenant'}'s service request`)) {
      answerServiceRequest(sim, fixAct);
      const idx = s.convos.indexOf(c);
      if (idx >= 0) s.convos.splice(idx, 1);
    } else left.push(`Service request: ${c.who || 'Tenant'}`);
  }
  O.rounds.push({ key, day: sim.day, h, did, left: left.length }); O.rounds = O.rounds.slice(-4);
  if (did.length) sim.mgr(`Daily round: ${did.join('; ')}`);
}
// Who can service it before it fails: with a Tech, the existing preventive 'pm' job (Tech work, never
// escalated to a paid vendor); without one, gates and doors take the ordinary simple repair job the
// Owner's chores already cover. HVAC and elevators need a Tech.
const COMPLEX = new Set(['elevator', 'hvac']);
export function serviceable(sim, o) { return sim.s.staff.some((x) => x.role === 'tech') || !COMPLEX.has(o.type); }
export function bookService(sim, id) {
  const o = sim.s.objects[id];
  if (!o || o.cstate !== 'operating' || !(o.type in ACCESS_EQUIP) || (o.type === 'door' && o.kind !== 'auto')) return { ok: false, msg: 'Nothing to service here' };
  if (sim.s.tasks.some((x) => x.obj === o.id)) return { ok: true, already: true, msg: 'A job is already booked for it' };
  if (o.cond < 0.2) { const t = sim.ensureRepairTask(o); return { ok: !!t, msg: 'Repair job booked' }; }
  if (!serviceable(sim, o)) return { ok: false, msg: 'HVAC and elevator service needs a Tech. Hire one, or a vendor repairs it after it fails.' };
  const tech = sim.s.staff.some((x) => x.role === 'tech');
  const t = tech ? sim.addTask({ type: 'pm', need: 'repair_simple', obj: o.id, label: `Preventive service: ${sim.objName(o)}`, work: WORK.pm }) : sim.ensureRepairTask(o);
  return t ? { ok: true, task: t.id, msg: `Service booked for the ${sim.objName(o)}` } : { ok: false, msg: 'Could not book service' };
}

// --------------------------------------------------------------- U3: tenant service requests
// A tenant's complaint is a candidate only when a real, fixable cause sits behind it.
const SR_KINDS = { dark: 'light', elevator_fault: 'elevator', restroom_dirty: 'restroom' };
export function noteServiceIssue(sim, ag, th) {
  if (!ag || ag.kind !== 'cust' || !ag.tenant || th.kind !== 'bad' || !SR_KINDS[th.complaint] || !sim.pressureOn()) return;
  const O = opsState(sim, true);
  if (O.reports.some((r) => r.tenant === ag.tenant)) return;
  O.reports.push({ tenant: ag.tenant, kind: th.complaint, unit: ag.unit ?? null, f: th.f || 0, x: Math.floor(th.x), y: Math.floor(th.y), obj: th.location?.obj ?? null, t: sim.s.t });
  O.reports = O.reports.slice(-4);
}
function serviceCause(sim, r) {
  const s = sim.s;
  if (r.kind === 'dark') {
    let best = null, d0 = 37;
    for (const o of sim.objs('light')) {
      if (o.cstate !== 'operating' || (o.f || 0) !== r.f || !(o.cond < 0.45)) continue;
      const d = (o.x - r.x) ** 2 + (o.y - r.y) ** 2; if (d < d0) { d0 = d; best = o; }
    }
    return best;
  }
  if (r.kind === 'elevator_fault') { const o = s.objects[r.obj]; return o && o.type === 'elevator' && o.cstate === 'operating' && o.cond < 0.2 ? o : null; }
  if (r.kind === 'restroom_dirty') { const o = s.objects[r.obj]; return o && o.type === 'restroom' && o.cstate === 'operating' && (o.dirt || 0) > 0.55 ? o : null; }
  return null;
}
export function serviceRequestTick(sim) {
  const s = sim.s, O = opsState(sim); if (!O || !O.reports.length) return;
  const h = sim.hour; if (h < OFFICE_HOURS[0] || h >= OFFICE_HOURS[1] || sim.reviewsHeld()) return;
  O.reports = O.reports.filter((r) => s.t - r.t < MIN_PER_DAY && s.tenants[r.tenant]);
  if (sim.day - O.lastSr < SR_COOLDOWN_DAYS || s.convos.some((c) => String(c.key || '').startsWith('sr'))) return;
  for (const r of O.reports) {
    const o = serviceCause(sim, r), tn = s.tenants[r.tenant]; if (!o || !tn) continue;
    const t = o.type === 'restroom' ? s.tasks.find((x) => x.type === 'cleanroom' && x.obj === o.id) : s.tasks.find((x) => x.obj === o.id && (x.type === 'repair' || x.type === 'pm'));
    if (t && (t.assigned || t.vendor) && t.pri >= 2) continue; // already being handled first
    const u = s.objects[r.unit], where = u ? ` near ${u.name}` : (o.f ? ` on Floor ${o.f + 1}` : '');
    const text = { light: `The hallway light${where} is out. It's hard to see my lock.`, elevator: 'The elevator is out of service again. Can someone fix it?', restroom: 'The restroom in my building needs cleaning.' }[o.type];
    O.lastSr = sim.day; O.reports = O.reports.filter((x) => x !== r);
    sim.convo({ key: 'sr' + o.id, who: tn.name, obj: o.id, sev: 'attention', ttl: 8 * 60, def: 1, auto: 0, tenant: tn.id, text,
      actions: [{ label: 'Fix it first today', action: { type: 'cv', op: 'srFix', obj: o.id, tenant: tn.id } },
        { label: 'Thank them; it is on the list', action: { type: 'cv', op: 'srList', obj: o.id, tenant: tn.id } },
        { label: 'Ignore', action: { type: 'cv', op: 'srIgnore', obj: o.id, tenant: tn.id } }] });
    return;
  }
}
const SR_SAT = { srFix: 0.04, srList: 0, srIgnore: -0.04 };
export function answerServiceRequest(sim, a) {
  const s = sim.s, o = s.objects[a.obj], tn = s.tenants[a.tenant];
  if (tn) tn.sat = Math.max(0, Math.min(1, tn.sat + SR_SAT[a.op]));
  if (!o || a.op === 'srIgnore') return { ok: true, msg: a.op === 'srIgnore' ? 'Request ignored. The tenant noticed.' : 'The problem has already gone.' };
  let t = o.type === 'restroom' ? s.tasks.find((x) => x.type === 'cleanroom' && x.obj === o.id) : s.tasks.find((x) => x.obj === o.id && (x.type === 'repair' || x.type === 'pm'));
  if (!t && o.type === 'restroom') t = sim.addTask({ type: 'cleanroom', need: 'clean', obj: o.id, label: 'Clean restroom', work: WORK.clean_restroom });
  if (!t && o.type !== 'restroom') t = sim.ensureRepairTask(o);
  if (t && a.op === 'srFix') t.pri = Math.max(t.pri || 0, 2);
  return { ok: true, msg: a.op === 'srFix' ? `${sim.objName(o)} moved to the top of the work queue. ${tn ? tn.name.split(' ')[0] + ' appreciates it.' : ''}`.trim() : `Thanked them. The ${sim.objName(o).toLowerCase()} job is on the work queue.` };
}

// --------------------------------------------------------------- U3: why tenants leave
// The move-out hazard multiplies a few real factors. The largest one above ordinary life churn is the
// reason the tenant gives. Computed from the same values as the hazard; no random draw.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const DIM_WORDS = { access: 'getting in', convenience: 'how far I have to carry things', cleanliness: 'how clean it is', security: 'how safe it feels', climate: 'the climate control', service: 'the office service', value: 'what I pay for it', comfort: 'the restrooms' };
export function leavingReason(sim, tn, L, mk, cpx) {
  const s = sim.s, f = {
    unhappy: 1 + clamp(0.72 - tn.sat, 0, 1) * 5,
    access: 1 + 1.5 * clamp(0.6 - s.exp.access, 0, 0.6),
    security: 1 + 0.9 * clamp(0.6 - s.exp.security, 0, 0.6),
    price: clamp(L.rent / mk, 0.8, 1.6) ** 2,
    increase: L.incT != null && s.t - L.incT < 60 * MIN_PER_DAY ? 1.5 : 1,
    competitor: cpx != null && L.rent / mk > cpx + 0.05 ? 1 + sim.compShare() * 2 : 1,
  };
  const [k, v] = Object.entries(f).sort((a, b) => b[1] - a[1])[0];
  if (v < 1.1) return 'life';
  if (k === 'unhappy') { const d = tn.last && Object.entries(tn.last).sort((a, b) => a[1] - b[1])[0]; return d && DIM_WORDS[d[0]] ? 'unhappy:' + d[0] : 'unhappy'; }
  return k;
}
export const LEAVING_TEXT = {
  life: (n) => `I'm moving away, so I'm done with Unit ${n}. What do I need to do?`,
  access: (n) => `Getting in has been a problem too many times. I'm moving out of Unit ${n}. What do I need to do?`,
  security: (n) => `I don't feel my things are safe here. I'm moving out of Unit ${n}. What do I need to do?`,
  price: (n) => `The rent on Unit ${n} is more than I want to pay. I'm moving out. What do I need to do?`,
  increase: (n) => `After the rent increase on Unit ${n}, I'm moving out. What do I need to do?`,
  competitor: (n) => `The place down the road is cheaper. I'm moving out of Unit ${n}. What do I need to do?`,
  unhappy: (n) => `I'm not happy here, so I'm moving out of Unit ${n}. What do I need to do?`,
  ...Object.fromEntries(Object.entries(DIM_WORDS).map(([k, w]) => ['unhappy:' + k, (n) => `I'm not happy with ${w}. I'm moving out of Unit ${n}. What do I need to do?`])),
};
export const LEAVING_LABEL = { life: 'moving away', access: 'access problems', security: 'security', price: 'price', increase: 'a rent increase', competitor: 'a cheaper competitor', unhappy: 'unhappy' };
const leavingLabel = (k) => LEAVING_LABEL[k] || (k?.startsWith('unhappy:') ? `unhappy with ${DIM_WORDS[k.slice(8)] || 'the service'}` : 'other');
export function noteLeaving(sim, u, why) {
  const O = opsState(sim, true);
  O.leaving = [...(Array.isArray(O.leaving) ? O.leaving : []), { day: sim.day, unit: u?.id ?? null, why }].filter((x) => x.day > sim.day - 30).slice(-12);
}
export function leavingSummary(sim, days = 30) {
  const L = (opsState(sim)?.leaving || []).filter((x) => x.day > sim.day - days), by = {};
  for (const x of L) by[leavingLabel(x.why)] = (by[leavingLabel(x.why)] || 0) + 1;
  return { n: L.length, text: Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${k}`).join(' · ') };
}

// --------------------------------------------------------------- U4: one line per property
export function propertyPulse(sim) {
  // Urgent means a failure or a legal collection date; waiting requests and other priorities are attention.
  const B = dailyBrief(sim), urgent = B.items.filter((x) => x.rank === 0 || x.rank === 2), work = B.items.filter((x) => x.rank === 1 || (x.rank > 2 && x.rank <= 6));
  const round = sim.hasManager() && roundOn(sim), last = opsState(sim)?.rounds?.at(-1);
  const handled = round && last && last.day === sim.day ? last.did.length : 0;
  const status = urgent.length ? 'urgent' : work.length ? 'attention' : 'clear';
  const waiting = sim.s.tasks.filter((t) => !t.assigned && !t.vendor).length; // the same jobs Operate lists as waiting
  const text = status === 'clear' ? (waiting ? `Nothing urgent · ${plural(waiting, 'job')} waiting` : `All clear${round ? ' · Manager runs the daily round' : ''}`)
    : `${plural(urgent.length + work.length, 'priority', 'priorities')}${round ? ` · Manager handled ${handled} today` : ''} · ${(urgent[0] || work[0]).title}`;
  return { status, text, top: urgent[0] || work[0] || null, n: urgent.length + work.length };
}

// Enterprise leadership summary: clear distinction between delegated operations and Owner decisions (read-only, zero RNG).
export function leadershipSummary(sim) {
  const hasManager = sim.hasManager();
  const roundActive = hasManager && roundOn(sim);
  const rounds = opsState(sim)?.rounds || [];
  const todayRounds = rounds.filter((r) => r.day === sim.day);
  const handledToday = todayRounds.flatMap((r) => r.did || []);
  const recentHandled = rounds.flatMap((r) => (r.did || []).map((what) => ({ day: r.day, h: r.h, what }))).slice(-4);
  const B = dailyBrief(sim);
  const ownerExceptions = B.items.filter((x) => x.rank <= 2 || x.kind === 'collections' || x.kind === 'soldout');
  const attentionCount = B.items.filter((x) => !ownerExceptions.includes(x) && x.rank <= 6).length;
  const waitingJobs = (sim.s.tasks || []).filter((t) => !t.assigned).length;
  const openQueue = attentionCount && waitingJobs
    ? `${plural(attentionCount, 'priority', 'priorities')} & ${plural(waitingJobs, 'job')} waiting`
    : attentionCount
      ? `${plural(attentionCount, 'priority', 'priorities')} needing attention`
      : waitingJobs
        ? `${plural(waitingJobs, 'job')} waiting`
        : '';
  const openShort = attentionCount ? plural(attentionCount, 'priority', 'priorities') : waitingJobs ? plural(waitingJobs, 'job') : '';
  const mode = roundActive ? 'delegated' : 'owner';
  const summary = !hasManager
    ? (ownerExceptions.length ? `Owner-operated · ${plural(ownerExceptions.length, 'decision')} waiting for you` : openQueue ? `Owner-operated · ${openQueue}` : 'Owner-operated · property running smoothly')
    : !roundActive
      ? 'Manager hired · daily round paused in Policies'
      : handledToday.length
        ? `Manager handled ${plural(handledToday.length, 'item')} today${ownerExceptions.length ? ` · ${plural(ownerExceptions.length, 'call')} for you` : openShort ? ` · ${openShort} open` : ' · all clear'}`
        : (ownerExceptions.length ? `Manager on watch · ${plural(ownerExceptions.length, 'call')} for you` : openShort ? `Manager on watch · ${openShort} open` : 'Manager on watch · property running smoothly');
  return { hasManager, roundActive, mode, handledToday, recentHandled, ownerExceptions, attentionCount, waitingJobs, summary };
}
