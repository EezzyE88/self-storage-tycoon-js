import { REDEVELOPMENT_BUILDOUT_SCENARIOS } from './redevelopment-buildout.js';
import { installOpening, finishOpening, seedTurnaroundDirt } from './fo1openings.js';
// Authored scenarios (GDD §44) and configurable sandbox starts (GDD §45).
// Every scenario shows its goals and fail condition from the first minute.
import { newState, Sim } from './sim.js';
import { makeMaple } from './maple.js';
import { G, WORK, MARKETS, ROUTINE_VISIT_CHANCE, BILLING_CYCLE_DAYS, NAMES_FIRST, NAMES_LAST } from './data.js';
import { COMEBACK_GOALS, cedarGoals, comebackProgress, isComeback } from './comeback.js';
import { ensureCustomerAccounts } from './customeraccounts.js';
import { nameUnit } from './unitnumbering.js';
import { makeRateReset, makeFreightLift, makeCampus } from './newscenarios.js';
import { HARBORVIEW_KIT } from './harborview.js';
import { KIT_SCENARIOS, makeKitScenario } from './kitscenarios.js';
import { CEDAR_LAYOUT, CEDAR_SITE, CEDAR_FRONTAGE, CEDAR_AISLES, CEDAR_CORE, CEDAR_TARGETS, CEDAR_START } from './cedarcreek.js';

export const SCENARIOS = {
  comeback: {
    name: 'Cedar Creek Storage Yard',
    blurb: 'A tired drive-up yard with its office out front. Six rear units need cleaning and inspection before they can rent, and two of them have a Damaged Driveway. You start with $1,150 and every choice costs something: your counter hours, a Porter\'s wages, an outside contractor or the driveway repair. Prepare the six units, lease them and grow your cash after unpaid bills and debt to $2,150.',
    goals: cedarGoals(CEDAR_START), deadline: null, fail: null,
  },
  turnaround: {
    name: 'Maple Turnaround',
    blurb: 'The previous owner let Maple Street slide: broken lights, a failing gate, dirty loading bays and ten empty units. Legacy rents are low and cash is thin.',
    goals: [{ k: 'occ', v: 0.95, label: 'Occupancy at least 95%', fmt: 'pct' }, { k: 'rep', v: 0.8, label: 'Reputation at least 80%', fmt: 'pct' }, { k: 'roll', v: 3750, label: 'Monthly lease rent at least $3,750', fmt: 'money' }],
    deadline: 150, fail: { cashBelow: -5000, cashDays: 14 },
  },
  vertical: {
    name: 'Go Vertical', perRun: true, // GP-09 U3: each new start draws a run seed and one of three starting conditions
    blurb: 'A tight urban parcel with strong small-unit demand. The only way to scale is up - elevators, stairs and power decide how far.',
    goals: [{ k: 'upperLeased', v: 40, label: '40 upper-floor units leased', fmt: 'n' }, { k: 'elevWait', v: 10, cmp: '<', label: 'Average elevator wait under 10 min', fmt: 'min' }, { k: 'contrib30', v: 1, label: 'Positive operating result (rent minus running costs) over 30 days', fmt: 'money' }],
    deadline: 300, fail: { cashBelow: -15000, cashDays: 21 },
  },
  climate: {
    name: 'Climate Boom', perRun: true,
    blurb: 'A new medical-records and wine crowd is moving into town. Two in three shoppers want climate control - if you can keep it cool.',
    goals: [{ k: 'climateLeased', v: 24, label: '24 climate units leased', fmt: 'n' }, { k: 'climateScore', v: 0.9, label: 'Climate experience at least 90% (with 5+ climate tenants)', fmt: 'pct' }],
    deadline: 240, fail: { cashBelow: -8000, cashDays: 14 },
  },
  // Nov 22, 2026 prototypes (local, not accepted). perRun: each new start draws its own seed and variant.
  // HV-2 (Nov 24, 2026): Harborview is a scenario-kit start on its own Pier Road site (js/harborview.js).
  ratereset: { name: HARBORVIEW_KIT.name, blurb: HARBORVIEW_KIT.blurb, goals: HARBORVIEW_KIT.goals, deadline: HARBORVIEW_KIT.deadline, fail: HARBORVIEW_KIT.fail, kit: true, perRun: true,
    hold: HARBORVIEW_KIT.hold, winFrom: HARBORVIEW_KIT.winFrom, failText: HARBORVIEW_KIT.failText, rollUp: HARBORVIEW_KIT.rollUp, cash: HARBORVIEW_KIT.cash },
  freightlift: {
    name: 'Ironworks Lofts', perRun: true,
    blurb: 'A converted two-story brick warehouse with one freight elevator from 1962. The ground floor pays the bills; the upstairs is where the money is, and three upper rows are still empty. If the cab stops, tenants can still take the stairs, but carts can\'t go up and no upstairs unit can be rented until it\'s fixed. Keep it running, fit out the empty rows in any sizes you like, and grow upstairs rent.',
    goals: [{ k: 'upperRoll', v: 0, label: 'Upper-floor lease rent up by your target', fmt: 'money' }, { k: 'elevUptime30', v: 0.95, label: 'Elevator in service at least 95% of hours (last 30 days)', fmt: 'pct' }, { k: 'op30', v: 1, label: 'Positive operating result over 30 days', fmt: 'money' }],
    extra: ['All goals must hold together for 21 days in a row', 'Fail: elevator out of service at the 7:00 AM check on 10 mornings in a row'], hold: 21, upperAdd: 1500, cash: 6000,
    deadline: 100, fail: { cashBelow: -1500, cashDays: 14, upperDownDays: 10 }, rules: { kind: 'freightlift', uptime: true },
  },
  campus: {
    name: 'Campus Crunch', perRun: true,
    blurb: 'A 43-unit yard beside State University. Graduation week empties two dozen units, each left full of furniture and trash. The fall rush arrives about two and a half weeks later and lasts less than three weeks; after it, almost nobody shops. You choose who cleans out, when to bring on help and when to let it go. The crew log shows how many paid hours were actually used.',
    goals: [{ k: 'occ', v: 0.95, label: 'Occupancy at least 95%', fmt: 'pct' }, { k: 'op30', v: 3000, label: 'Operating result at least $3,000 over 30 days', fmt: 'money' }],
    extra: ['Both goals must hold together for 7 days in a row'], hold: 7, cash: 2500,
    deadline: 60, fail: { cashBelow: -1500, cashDays: 10 }, rules: { kind: 'campus', crewLog: true, turnWork: 3, turnWorkCap: 450 },
  },
};
// SK-01: three newer scenarios on the scenario kit (seeded starts, held goals, decisions, checkpoints, results).
for (const [id, K] of Object.entries(KIT_SCENARIOS)) SCENARIOS[id] = { name: K.name, blurb: K.blurb, goals: K.goals, deadline: K.deadline, fail: K.fail, kit: true, hold: K.hold, winFrom: K.winFrom, failText: K.failText };

const turnaroundRent = {k:'roll',v:3550,label:'Monthly lease rent at least $3,550',fmt:'money'};
export const PLAYABLE_SCENARIOS = {
  ...SCENARIOS,
  turnaround: {
    ...SCENARIOS.turnaround,
    goals: SCENARIOS.turnaround.goals.map(goal => goal.k === 'roll' ? turnaroundRent : goal),
  },
  ...REDEVELOPMENT_BUILDOUT_SCENARIOS,
};

function scenarioState(id, unified = false) {
  const S = (unified ? PLAYABLE_SCENARIOS : SCENARIOS)[id];
  return { id, name: S.name, goals: S.goals.map((g) => ({ ...g })), deadline: S.deadline, fail: { ...S.fail }, status: 'active', badDays: 0 };
}

// build infrastructure instantly (setup only), then restore normal rules
function prebuild(sim, list) {
  const s = sim.s, cre = s.creative; s.creative = true;
  for (const a of list) { const r = sim.dispatch({ type: 'build', ...a }); if (!r.ok) console.warn('prebuild', a.tool, r.msg); }
  s.creative = cre; s.ledger = []; s.lastCommit = null;
  sim.rebuild();
}
function freshBooks(s) { s.today = { day: 1, rent: 0, other: 0, opex: 0, payroll: 0, capex: 0, leases: 0, moveouts: 0, prospects: 0, lost: 0 }; s.days = []; s.milestones = {}; }

export function makeScenario(id, seed, opening = null) { // seed: Cedar Creek defaults to 4401 as before; kit scenarios pick a fresh run seed
  if (KIT_SCENARIOS[id]) return makeKitScenario(id, seed, opening);
  if (id === 'comeback') return makeCedarCreek(seed, opening);
  if (id === 'ratereset') return makeRateReset(HARBORVIEW_KIT, seed, opening);
  if (id === 'freightlift') return makeFreightLift(SCENARIOS.freightlift, seed, opening);
  if (id === 'campus') return makeCampus(SCENARIOS.campus, seed, opening);
  if (id === 'turnaround') {
    const sim = makeMaple(4401,{opening}); const s = sim.s;
    s.mode = 'scenario'; s.tut = { on: false, beat: 99, flags: {}, done: true }; s.open = true;
    s.cash = 7000;
    // ten tenants have left; their units need make-ready
    let r = 99; const rnd = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; };
    const leased = sim.objs('unit').filter((u) => u.lease).sort((a, b) => a.id - b.id);
    for (let k = 0; k < 10 && leased.length; k++) {
      const u = leased.splice(Math.floor(rnd() * leased.length), 1)[0]; const L = s.leases[u.lease];
      delete s.tenants[L.tenant]; delete s.leases[L.id]; u.lease = null; u.commercial = 'unready'; u.vacatedAt = s.t - 2000;
      sim.addTask({ type: 'makeready', need: 'makeready', obj: u.id, label: 'Prepare ' + u.name, work: 150 });
    }
    s.visits = s.visits.filter((v) => !v.tenant || s.tenants[v.tenant]);
    ensureCustomerAccounts(s); // CR-01: setup removed leases outside endLease; keep account lease lists equal to what a reload derives
    for (const o of sim.objs('light')) o.cond = 0.22 + rnd() * 0.3;
    for (const o of sim.objs('gate')) o.cond = 0.3;
    for (const c of s.carts) c.cond = 0.3 + rnd() * 0.3;
    if (opening) seedTurnaroundDirt(s,opening,rnd);
    else {
      for (let i = 0; i < s.ground.length; i++) if (s.ground[i] === G.LOADING || s.ground[i] === G.CONCRETE) s.dirt[0][i] = 0.5 + rnd() * 0.4;
      for (let i = 0; i < s.ground.length; i++) if (s.hall[0][i]) s.dirt[0][i] = 0.4 + rnd() * 0.4;
    }
    Object.assign(s.exp, { access: 0.62, convenience: 0.7, cleanliness: 0.5, security: 0.5, service: 0.72 });
    for (const tn of Object.values(s.tenants)) tn.sat = Math.min(tn.sat, 0.62 + rnd() * 0.1);
    // the previous owner let collections slide: three accounts are behind (GDD §36)
    { const Ls = Object.values(s.leases).sort((a, b) => a.id - b.id); const day = Math.floor(s.t / 1440) + 1;
      [[27, 'delinquent'], [18, 'delinquent'], [8, 'pastdue']].forEach(([late, st], k) => { const L = Ls[k * 3 + 1]; if (!L) return;
        L.status = st; L.dueSince = day - late; L.balance = L.rent * (late > 25 ? 2 : 1); L.fees = 20; L.feeDone = true; if (st === 'delinquent') s.objects[L.unit].overlock = true; }); }
    s.scenario = scenarioState(id,Boolean(opening));
    freshBooks(s);
    sim.markDirty(); sim.rebuild(); sim.generateTasks();
    return opening ? finishOpening(sim,opening) : sim;
  }
  if (id === 'vertical') {
    const s = newState({ mode: 'scenario', seed: 5150, market: 'urban', W: 36, H: 28 });
    s.tut = { on: false, beat: 99, flags: {}, done: true }; s.open = false;
    const built = opening ? installOpening(s,opening) : null;
    const sim = new Sim(s);
    if (!built) s.staff.push({ id: sim.id(), role: 'owner', name: 'You', wage: 0, hired: 0 });
    const y1 = s.parcel.y1;
    if (!built) prebuild(sim, [
      { tool: 'gate', a: { x: 18, y: y1 }, b: { x: 18, y: y1 } },
      { tool: 'aisle', a: { x: 17, y: 14 }, b: { x: 19, y: y1 } },
      { tool: 'parking', a: { x: 17, y: 18 }, b: { x: 17, y: 21 } },
      { tool: 'office', a: { x: 14, y: 19 }, b: { x: 14, y: 19 } },
    ]);
    s.cash = 140000; s.scenario = scenarioState(id); freshBooks(s);
    return built ? finishOpening(sim,built) : sim;
  }
  if (id === 'climate') {
    const s = newState({ mode: 'scenario', seed: 8080, market: 'blank' });
    s.tut = { on: false, beat: 99, flags: {}, done: true }; s.open = false;
    s.opts = { climateShare: 0.65, demand: 1.15 };
    const built = opening ? installOpening(s,opening) : null;
    const sim = new Sim(s);
    if (!built) s.staff.push({ id: sim.id(), role: 'owner', name: 'You', wage: 0, hired: 0 });
    const y1 = s.parcel.y1;
    if (!built) prebuild(sim, [
      { tool: 'gate', a: { x: 20, y: y1 }, b: { x: 20, y: y1 } },
      { tool: 'aisle', a: { x: 19, y: 17 }, b: { x: 21, y: y1 } },
      { tool: 'parking', a: { x: 19, y: 23 }, b: { x: 19, y: 26 } },
      { tool: 'office', a: { x: 16, y: 24 }, b: { x: 16, y: 24 } },
    ]);
    s.cash = 120000; s.scenario = scenarioState(id); freshBooks(s);
    return built ? finishOpening(sim,built) : sim;
  }
  return null;
}


export function makeComeback(seed = 4401) {
  const sim = makeMaple(seed), s = sim.s;
  s.mode = 'scenario'; s.tut = { on: false, beat: 99, flags: {}, done: true }; s.lesson = null; s.open = true; s.speed = 0;
  // Starting condition only: a working core, six turnover spaces, and normal economy coefficients.
  s.cash = 1150; s.policies.ownerChores = false;
  s.tasks = []; for (const a of s.agents) { a.task = null; a.queue = []; }
  for (const o of Object.values(s.objects)) o.cond = 1;
  for (const cart of s.carts) cart.cond = 1;
  for (const d of s.dirt) d.fill(0);
  const targets = sim.objs('unit').filter(u => u.access === 'drive' && (u.f||0)===0).sort((a,b) => a.id-b.id).slice(0,6);
  for (const u of sim.objs('unit')) if (!u.lease) u.commercial = 'ready';
  for (const u of targets) {
    const L = s.leases[u.lease]; if (L) { delete s.tenants[L.tenant]; delete s.leases[L.id]; }
    u.lease = null; u.commercial = 'unready'; u.vacatedAt = s.t;
    sim.addTask({ type: 'makeready', need: 'makeready', obj: u.id, label: 'Prepare ' + u.name, work: WORK.makeready });
  }
  s.visits = s.visits.filter(v => !v.tenant || s.tenants[v.tenant]);
  ensureCustomerAccounts(s); // CR-01: same reconciliation as load, so the running and reloaded states match
  s.scenario = { id: 'comeback', name: 'The Comeback Yard', v: 1, goals: COMEBACK_GOALS.map(g => ({ ...g })),
    targets: targets.map(u => ({ id:u.id, ids:[u.id], num:u.num, x:u.x,y:u.y,w:u.w,h:u.h,f:u.f||0, access:u.access, env:u.env, dir:[...u.dir] })),
    deadline: null, fail: null, status: 'active', ownerDone: [], staffDone: [], earned: [false,false,false], acknowledged: false };
  freshBooks(s); s.ledger = []; s.lastCommit = null;
  sim.markDirty(); sim.rebuild(); return sim;
}

// Cedar Creek Storage Yard (Comeback record v2): its own frontage, yard and goals.
// New Comeback starts use it; makeComeback above stays for v1 saves and tests.
export function makeCedarCreek(seed = 4401, opening = null) {
  const s = newState({ mode: 'scenario', seed, market: 'maple' });
  const built = opening ? installOpening(s,opening) : null;
  if (!built) s.layout = CEDAR_LAYOUT;
  let r = seed >>> 0; const rnd = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; };
  const W = s.W, F = CEDAR_FRONTAGE;
  const paint = (x0, x1, y0, y1, g) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) s.ground[y * W + x] = g; };
  const put = (o) => { const id = s.nextId++; if (built) return s.objects[id]; s.objects[id] = { id, cstate: 'operating', cond: 1, f: 0, ...o }; if (o.type === 'unit') nameUnit(s, s.objects[id]); return s.objects[id]; };
  if (built) s.nextId = Object.values(s.objects).find(o => o.type === 'unit').id;
  else {
    // Public frontage: recessed gate lanes, the street pocket, bays, office walk.
    const L = F.gate.lanes, P = F.pocket;
    paint(L.x0, L.x1, L.y0, L.y1 + 1, G.ASPHALT);
    paint(F.gate.serviceX, F.gate.serviceX, L.y0, F.gate.y, G.CONCRETE);
    paint(P.x0 + 1, F.office.door.x, P.y0, P.y0, G.CONCRETE);
    for (const b of F.bays) paint(b.x0, b.x1, b.y0, b.y1, G.PARKING);
    paint(F.office.door.x, F.office.door.x, F.office.door.y, P.y1, G.CONCRETE);
    paint(F.bays[0].x0, F.bays[F.bays.length - 1].x1, F.bays[0].y1 + 1, P.y1, G.ASPHALT);
    paint(F.throat.x0, F.throat.x1, P.y1 + 1, P.y1 + 1, G.ASPHALT);
    // Staff walk from the office's rear door to the main aisle.
    paint(P.x0, F.office.staffDoor.x, F.gate.yardRow + 1, F.gate.yardRow + 1, G.CONCRETE);
    paint(F.office.staffDoor.x, F.office.staffDoor.x, F.office.staffDoor.y, F.office.staffDoor.y, G.CONCRETE);
    // Yard loop, staging pad and the two washed-out door aprons.
    for (const a of CEDAR_AISLES) paint(a.x0, a.x1, a.y0, a.y1, G.ASPHALT);
    paint(5, 6, 4, 5, G.CONCRETE);
    for (const t of CEDAR_TARGETS) for (const [x, y] of t.apron || []) paint(x, x, y, y, G.GRASS);
    put({ type: 'gate', x: F.gate.x, y: F.gate.y, open: 0, mapleCompound: true });
    const O = F.office;
    put({ type: 'office', x: O.x, y: O.y, w: O.w, h: O.h, door: { ...O.door, dir: [...O.door.dir] }, staffDoor: { ...O.staffDoor, dir: [...O.staffDoor.dir] } });
    for (const [x, y] of [[2, 17], [14, 10], [20, 3], [31, 17]]) put({ type: 'light', x, y });
    put({ type: 'camera', x: 2, y: 19 });
  }
  // Operating core: occupied by long-time tenants at their legacy rents.
  const M = MARKETS.maple;
  for (const d of CEDAR_CORE) {
    const u = put({ type: 'unit', access: 'drive', env: 'std', size: d.size, x: d.x, y: d.y, w: d.w, h: d.h, dir: [...d.dir], commercial: 'occupied', lease: null });
    const tn = { id: s.nextId++, name: `${NAMES_FIRST[Math.floor(rnd() * NAMES_FIRST.length)]} ${NAMES_LAST[Math.floor(rnd() * NAMES_LAST.length)]}`, sat: 0.7 + rnd() * 0.1, lease: null, since: -Math.floor(200 + rnd() * 900) * 1440 };
    const Ls = { id: s.nextId++, unit: u.id, tenant: tn.id, rent: Math.round(M.rent[d.size] * d.legacy), start: 1 - Math.floor(200 + rnd() * 900), nextBill: 1 + Math.floor(rnd() * BILLING_CYCLE_DAYS), status: 'current', balance: 0, fees: 0 };
    tn.lease = Ls.id; s.tenants[tn.id] = tn; s.leases[Ls.id] = Ls; u.lease = Ls.id;
  }
  // The rear wing: six vacant units waiting for make-ready.
  const targets = CEDAR_TARGETS.map((t) => put({ type: 'unit', access: 'drive', env: 'std', size: t.size, x: t.x, y: t.y, w: t.w, h: t.h, dir: [...t.dir], commercial: 'unready', lease: null, vacatedAt: s.t - 1440 * 90 }));
  s.mode = 'scenario'; s.tut = { on: false, beat: 99, flags: {}, done: true }; s.lesson = null; s.open = true; s.speed = 0;
  s.cash = CEDAR_START.cash; s.policies.ownerChores = false;
  const sim = new Sim(s);
  s.staff.push({ id: sim.id(), role: 'owner', name: 'You', wage: 0, hired: 0 });
  sim.spawnStaffAgent(s.staff[0]);
  targets.forEach((u, k) => sim.addTask({ type: 'makeready', need: 'makeready', obj: u.id, label: 'Prepare ' + u.name, work: CEDAR_TARGETS[k].work }));
  ensureCustomerAccounts(s);
  s.scenario = { id: 'comeback', name: SCENARIOS.comeback.name, v: 2, site: CEDAR_SITE, cash0: CEDAR_START.cash, leaseGoal: CEDAR_START.leaseGoal, liquidGoal: CEDAR_START.liquidGoal,
    goals: cedarGoals(CEDAR_START),
    targets: targets.map(u => ({ id: u.id, ids: [u.id], num: u.num, x: u.x, y: u.y, w: u.w, h: u.h, f: 0, access: u.access, env: u.env, dir: [...u.dir] })),
    deadline: null, fail: null, status: 'active', ownerDone: [], staffDone: [], earned: [false, false, false], acknowledged: false };
  freshBooks(s); s.ledger = []; s.lastCommit = null;
  sim.markDirty(); sim.rebuild();
  for (const tn of Object.values(s.tenants)) if (rnd() < ROUTINE_VISIT_CHANCE) sim.schedule({ kind: 'access', tenant: tn.id, unit: s.leases[tn.lease].unit }, sim.randomTime(1, 7.2, 20));
  sim.events.length = 0; // the two washed-out aprons are the authored starting condition, not news
  return built ? finishOpening(sim,built) : sim;
}

// Sandbox with setup options (GDD §45; solidified sandbox v1).
// Business: limited cash, everything costs money and time. Free Build: unlimited funds (every cost still recorded), optional instant construction.
export const SB_PRESETS = {
  relaxed:     { label: 'Relaxed',     cash: 120000, demand: 1.3, costs: 0.8, wear: 0.5, blurb: '$120,000 to start, 30% more customers, 20% lower operating costs, gentle wear.' },
  standard:    { label: 'Standard',    cash: 60000,  demand: 1,   costs: 1,   wear: 1,   blurb: '$60,000 to start, normal demand, costs and wear.' },
  challenging: { label: 'Challenging', cash: 35000,  demand: 0.75, costs: 1.25, wear: 1.5, blurb: '$35,000 to start, 25% fewer customers, 25% higher operating costs, faster wear.' },
};
export function sbDefaults(kind = 'business') {
  return kind === 'free'
    ? { kind: 'free', start: 'empty', market: 'blank', preset: 'standard', cash: 60000, demand: 1, costs: 1, wear: 0, staff: 'owner', tiers: 'all', instant: true, goal: null }
    : { kind: 'business', start: 'empty', market: 'blank', preset: 'standard', cash: 60000, demand: 1, costs: 1, wear: 1, staff: 'owner', tiers: 'earn', instant: false, goal: null };
}
export function makeSandbox(o = {}, { unified = false, opening = null } = {}) {
  const c = { ...sbDefaults(o.kind), ...o };
  let sim, s;
  if (c.start === 'starter') { // the Maple Street layout: 23 units, existing tenants and some wear
    sim = makeMaple(5150 + Math.round(c.cash / 1000),{opening}); s = sim.s;
    s.mode = 'sandbox'; s.tut = { on: false, beat: 99, flags: {}, done: true }; s.open = true; s.lesson = null;
  } else {
    s = newState({ mode: 'sandbox', seed: 777 + Math.round(c.cash / 1000), market: c.market, unified, parcelWidth: c.parcelWidth, parcelDepth: c.parcelDepth });
    sim = new Sim(s); s.staff.push({ id: sim.id(), role: 'owner', name: 'You', wage: 0, hired: 0 });
  }
  s.cash = c.cash; s.opts = { demand: c.demand, wear: c.wear, costs: c.costs };
  if (c.plain) { // a parcel bought inside a career, not a sandbox
    s.opts = { demand: 1, wear: 1 };
    return opening && c.start === 'starter' ? finishOpening(sim,opening) : sim;
  }
  s.sb = { kind: c.kind, unlimited: c.kind === 'free', instant: !!c.instant, start: c.start, market: c.start === 'starter' ? 'maple' : c.market, preset: c.preset, tiers: c.tiers, staff: c.staff,
    cash0: c.cash, injected: 0, subsidy: 0, modified: false, log: [], goal: null };
  if (c.tiers === 'all') s.coTier = 4;
  if (c.staff === 'basic') { const r = sim.act_hire({ role: 'porter' }); if (!r.ok) s.sb.staffNote = r.msg; }
  if (c.goal) sim.act_sbSet({ k: 'goal', v: c.goal });
  sim.sbLog(`Started ${c.kind === 'free' ? 'Free Build' : 'Business sandbox'} (${c.start === 'starter' ? 'starter facility' : 'empty lot'})`);
  return opening && c.start === 'starter' ? finishOpening(sim,opening) : sim;
}

export function scenarioProgress(sim) {
  const sc = sim.s.scenario; if (!sc) return null;
  if (isComeback(sim.s)) return comebackProgress(sim).goals;
  return sc.goals.map((g) => ({ ...g, cur: sim.metric(g.k), met: sim.goalMet(g) }));
}

export function modeLabel(s) {
  if (s.mode === 'sandbox' && s.sb) { // save screen and HUD show the kind of sandbox and any overrides in effect
    const f = [s.sb.unlimited ? 'Free Build' : 'Business sandbox']; if (s.sb.instant) f.push('Instant'); if (s.sb.injected) f.push('Funds added');
    return f.join(' · ');
  }
  return s.mode === 'tutorial' ? (s.tut && s.tut.done ? 'Career' : 'Tutorial') : s.mode === 'scenario' ? 'Scenario' : s.creative ? 'Creative' : 'Sandbox'; }

export function sandboxName(s) { const B = s.sb; if (!B) return null; if (B.name) return B.name; return B.start === 'starter' ? 'Starter Facility' : B.unlimited && B.kind === 'free' ? 'Free Build Lot' : { blank: 'Suburban Lot', urban: 'Urban Lot', rural: 'Highway Lot' }[B.market] || 'Sandbox Lot'; }
