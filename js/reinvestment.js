// PX-02D4 Reinvestment and Asset Development.
// Read-only derivations shared by Growth (Next step) and Growth > Portfolio (Capital decision): restore, lease,
// modernize, convert (existing renovations) or build, each with its real quote, funding property, constraint and
// an ordinary review route. Nothing here writes state, draws random numbers, saves, charges or schedules work.
// The only writes in this file are the observational development records (s.devLog), called beside existing
// player actions in sim.js; simulation logic never reads them.
import { investmentEvidence, investment, paybackText, planDailyCost, EVIDENCE_MIN } from './economics.js';
import { careerDriveOpportunity, careerDriveEligible, driveSiteSearch, reachable } from './careeropportunity.js';
import { lossesInPeriod } from './reporting.js';
import { mountedOn, upgradeEligible, upgradePower } from './unitupgrades.js';
import { toolUnlocked } from './tutorial.js';
import { OPEX, SIZES, WORK, TOOLS } from './data.js';
import { cents } from './finance.js';

// Standard drive-up products the D2 capital decision already considers (Career keeps its own three-size search).
const DRIVE = [['5x5', 'du5x5'], ['5x10', 'du5x10'], ['10x10', 'du10x10'], ['10x20', 'du10x20']];
// The simulation's own risk threshold (sim.js: break-in warnings and risk below 65% security experience).
export const SECURITY_RISK = 0.65;
// A vacant donor counts as spare when its product has another ready vacancy or it has stood vacant this long.
export const DONOR_VACANT_DAYS = 30;
const MODERNIZE_SCAN = 60, DEV_KEEP = 12, STALE_DAYS = 2;
const plural = (n, one, many = one + 's') => n === 1 ? one : many;
const productLabel = (size, env) => `${size} ${env === 'climate' ? 'climate' : 'standard'}`;
const keyOf = u => `${u.size}|${u.env || 'std'}`;
const money = v => (v < 0 ? '-$' : '$') + Math.round(Math.abs(v)).toLocaleString('en-US');
const money2 = v => (v < 0 ? '-$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// D4 scope: operating ordinary Career and Business sandbox properties, including purchases.
// Free Build, scenarios (incl. authored Cedar projects), active tutorials and lessons keep their own behavior.
export function developmentScope(sim, company = null) {
  const s = sim?.s; if (!s) return { ok: false, why: 'No property selected.' };
  const root = company?.props?.[0]?.sim?.s;
  if (s.creative || s.sb?.unlimited || root?.creative || root?.sb?.unlimited) return { ok: false, why: 'Free Build keeps its own tools; development guidance is off.' };
  if (s.scenario) return { ok: false, why: 'Scenario goals and scoring keep their own guidance.' };
  if (s.lesson || s.tut?.on || (s.mode === 'tutorial' && !s.tut?.done)) return { ok: false, why: 'Finish the tutorial or lesson first.' };
  if (!s.open) return { ok: false, why: 'Open the property first.' };
  return { ok: true };
}

// D4-01: every product's current stock and matching evidence, from investmentEvidence (same thresholds, never
// duplicated). unavailableStock is broken down here because demandSupported does not exclude it.
export function productStates(sim) {
  const E = investmentEvidence(sim), units = sim.objs('unit');
  const rows = E.products.map(p => {
    const stock = units.filter(u => keyOf(u) === p.key), vacant = stock.filter(u => !u.lease);
    const n = f => stock.filter(f).length;
    const row = { ...p, label: productLabel(p.size, p.env),
      construction: n(u => u.cstate === 'construction'),
      opening: n(u => u.cstate !== 'construction' && u.cstate !== 'operating'),
      blocked: vacant.filter(u => u.cstate === 'operating' && ((u.blocked && u.accessHold == null) || u.missing?.length)).length,
      upgrading: vacant.filter(u => u.cstate === 'operating' && !u.blocked && u.retrofitOrder).length,
      preparation: vacant.filter(u => u.cstate === 'operating' && !u.blocked && !u.missing?.length && !u.retrofitOrder && u.commercial === 'unready').length,
      reserved: n(u => u.cstate === 'operating' && u.commercial === 'reserved') };
    row.state = row.readyVacancies ? 'lease' : row.blocked || row.preparation || row.upgrading || row.opening ? 'restore'
      : row.construction ? 'pending' : !row.operatingStock ? (row.losses ? 'absent' : 'none')
      : row.demandSupported ? 'supported' : row.demandReasons.includes('low_contractual_occupancy') ? 'lowOccupancy'
      : row.losses ? 'thin' : 'none';
    return row;
  });
  return { window: E.window, period: E.period, rows };
}

// Losses that are not about missing space. A pricing or service problem is not proof that more space is needed.
export function confounders(sim, period) {
  const L = lossesInPeriod(sim.s.mkt?.lostLog || [], period);
  return { price: L.price || 0, competitor: L.competitor || 0, service: L.service || 0, convenience: L.convenience || 0, reputation: L.reputation || 0 };
}

// A vacant donor's product: losing it costs that product's capacity.
function donorFit(sim, u, states) {
  const d = states.rows.find(r => r.key === keyOf(u));
  const vacantDays = Number.isFinite(u.vacatedAt) ? Math.floor((sim.s.t - u.vacatedAt) / 1440) : null;
  const spare = !!d && d.losses === 0 && (d.readyVacancies >= 2 || (vacantDays != null && vacantDays >= DONOR_VACANT_DAYS));
  const text = !d ? 'No donor evidence.' : `${d.label}: ${d.readyVacancies} ready ${plural(d.readyVacancies, 'vacancy', 'vacancies')}, ${d.operatingStock ? Math.round(d.occupancy * 100) + '% contracted' : 'no operating comparables'}, ${d.losses} matching ${plural(d.losses, 'turnaway')}${vacantDays != null ? `; this unit vacant ${vacantDays} ${plural(vacantDays, 'day')}` : ''}.`;
  return { spare, text, vacantDays, losses: d?.losses || 0, ready: d?.readyVacancies || 0,
    why: spare ? null : d?.losses ? `${d.label} shoppers were also turned away ${d.losses} ${plural(d.losses, 'time')}` : `It is the only ready ${d?.label || 'unit'} and has not stood vacant ${DONOR_VACANT_DAYS} days` };
}

// D4-03: one renovation's live quote from Sim.renovateOptions (cost, HVAC and eligibility stay the simulation's).
// Operating-cost change uses the live cost model (planDailyCost: pressure index, tier, cost option).
export function renovationQuote(sim, unitId, kind) {
  sim.ensure();
  const s = sim.s, u = s.objects[unitId];
  if (!u || u.type !== 'unit') return { ok: false, msg: 'That unit is no longer here.' };
  const op = sim.renovateOptions(u).find(o => o.kind === kind);
  if (!op) return { ok: false, msg: 'Only vacant, unreserved operating units without work in progress can be renovated.' };
  const states = productStates(sim), from = keyOf(u), sqft = SIZES[u.size].sqft;
  const to = kind === 'climate' ? `${u.size}|climate` : '5x10|std';
  const target = states.rows.find(r => r.key === to) || null, donor = donorFit(sim, u, states);
  const extra = kind === 'climate' ? { opex: OPEX.hvacPerClimateCell * sqft / 25, creates: [] } : { opex: OPEX.perUnit, creates: [{ type: 'unit' }] };
  const daily = planDailyCost(sim, extra);
  const hv = kind === 'climate' ? sim.D.hvac[sim.D.shellAt[sim.idx(u.x, u.y)]] : null;
  const needLoad = sqft / 25;
  const pos = sim.financialPosition({ spend: op.cost, extraDaily: daily });
  const fixtures = mountedOn(sim, u.id).length;
  const units = sim.objs('unit').filter(x => x.cstate === 'operating');
  const asks = { from: sim.askFor(u), to: s.market.ask[to] };
  const q = { ok: op.ok, msg: op.ok ? '' : op.why, unit: u.id, name: u.name, num: u.num, kind, label: op.label, cost: op.cost,
    from: { key: from, label: productLabel(u.size, u.env), size: u.size, env: u.env || 'std' },
    to: { key: to, label: kind === 'climate' ? productLabel(u.size, 'climate') : productLabel('5x10', 'std'), count: kind === 'split' ? 2 : 1 },
    netUnits: kind === 'split' ? 1 : 0, footprint: u.w * u.h, daily, prepHours: (kind === 'split' ? 2 : 1) * WORK.makeready / 60,
    hvac: hv ? { cap: cents(hv.cap), load: cents(hv.load), after: cents(hv.load + needLoad) } : null,
    target, donor, asks, fixtures, operatingUnits: units.length, period: states.period,
    position: pos, short: !sim.unlimited() && s.cash < op.cost, belowCushion: pos.available < 0 };
  q.stamp = JSON.stringify([u.id, u.x, u.y, u.size, u.env || 'std', u.access, u.lease || null, u.commercial, u.retrofitOrder || null, kind, op.cost, op.ok]);
  return q;
}

// Legal renovation donors for a target product, from the simulation's own renovateOptions. Ordered so the first
// is one the simulation can renovate now (e.g. its building has HVAC room for climate), then a spare one, then by
// unit id (deterministic). A unit in an unserved building is offered only when no served donor exists.
function donorsFor(sim, kind, size, states = productStates(sim)) {
  return sim.objs('unit').filter(u => u.cstate === 'operating' && !u.lease && u.commercial === 'ready' && !u.blocked && !u.missing?.length && !u.retrofitOrder &&
    (kind === 'split' ? u.access === 'drive' && u.size === '10x10' && (u.env || 'std') === 'std' : u.access === 'interior' && (u.env || 'std') === 'std' && u.size === size))
    .map(u => ({ u, op: sim.renovateOptions(u).find(o => o.kind === kind) })).filter(x => x.op)
    .map(x => ({ u: x.u, ok: x.op.ok ? 1 : 0, spare: donorFit(sim, x.u, states).spare ? 1 : 0 }))
    .sort((a, b) => (b.ok - a.ok) || (b.spare - a.spare) || a.u.id - b.u.id).map(x => x.u);
}

// D4-04: a bounded standard drive-up site search for Business sandbox properties. Career properties keep the
// existing careerDriveOpportunity (unchanged). The planner validates footprint, parcel, access and utilities;
// only geometry is cached (by structure version); quote and evidence are recomputed every time.
export function driveExpansion(sim, company) {
  // Like the Career opportunity, placement is searched only for the property being viewed.
  if (company?.props?.length && company.props[company.active]?.sim !== sim) return null;
  if (careerDriveEligible(sim, company)) {
    const c = careerDriveOpportunity(sim, company);
    return c ? { ...c, source: 'career' } : null;
  }
  for (const [size, tool] of DRIVE) {
    if (!toolUnlocked(sim, tool)) continue;
    const e0 = investmentEvidence(sim, { creates: [{ type: 'unit', size, env: 'std' }] }), p0 = e0.products[0];
    // Expansion advice uses demandSupported; a payback estimate additionally needs comparables (shown separately).
    if (!e0.demandSupported || p0.readyVacancies || p0.unavailableStock) continue;
    const entry = driveSiteSearch(sim, tool, '_d4Frontage'); if (!entry) continue;
    const evidence = investmentEvidence(sim, entry.plan), product = evidence.products[0];
    if (!evidence.demandSupported || product?.key !== `${size}|std` || product.readyVacancies || product.unavailableStock) continue;
    // Sized to evidence (Q4 finding: one unit per offer turned growth into a weekly chore): one unit per
    // EVIDENCE_MIN.losses matching turnaways in the window, at most 4, as one run along the same frontage. Every
    // longer run is re-planned and must pass the same planner checks; otherwise the single unit stands.
    const want = Math.max(1, Math.min(4, Math.floor(product.losses / EVIDENCE_MIN.losses)));
    let pick = entry;
    const u0 = entry.plan.creates[0], ax = entry.args.axis === 'x', step = ax ? u0.w : u0.h, a0 = entry.args.a;
    for (let n = want; n > 1 && pick === entry; n--) for (const dir of [1, -1]) { // drag length is in cells
      const end = { x: a0.x + (ax ? dir * (n * step - 1) : 0), y: a0.y + (ax ? 0 : dir * (n * step - 1)) };
      const args = { ...entry.args, a: dir > 0 ? { ...a0 } : end, b: dir > 0 ? end : { ...a0 } }, plan = sim.plan(args);
      if (plan?.status === 'valid' && !plan.warn?.length && !plan.missing?.length && plan.creates?.length === n && reachable(sim, plan)) { pick = { args, plan }; break; }
    }
    const daily = sim.planDailyCost(pick.plan);
    return { size, units: pick.plan.creates.length, args: pick.args, plan: pick.plan, evidence, daily, position: sim.financialPosition({ spend: pick.plan.cost, extraDaily: daily }), source: 'business' };
  }
  return null;
}

// D4-02: optional modernization (outside wall lights and cameras) where security experience is at the simulation's
// risk level. Coverage changes come from the existing retrofit planner; a unit that is already covered, has
// nothing to mount or would only duplicate coverage produces no option. Geometry-only cache per structure + day.
function modernizeCandidate(sim) {
  const s = sim.s; if ((s.exp?.security ?? 1) >= SECURITY_RISK) return null;
  const key = s.structV + ':' + sim.day;
  if (sim._d4Modernize?.key === key) return sim._d4Modernize.v;
  let best = null, scanned = 0;
  const units = sim.objs('unit').filter(u => upgradeEligible(sim, u) && sim.unitFront(u).length).sort((a, b) => sim.unitSecurity(a) - sim.unitSecurity(b) || a.id - b.id);
  for (const u of units) {
    if (scanned++ >= MODERNIZE_SCAN) break;
    const args = { tool: 'unitRetrofit', unit: u.id, lighting: 'outside', outsideCameras: true, excludedFixtures: [] };
    const R = sim.plan(args);
    if (!R || R.status === 'invalid' || !R.creates?.length) continue;
    const cams = (R.upgrades?.options || []).filter(o => o.selected && o.fixture.type === 'camera');
    // Door fronts that gain camera coverage they lack now (this unit and neighbors), from the planner's cells.
    const covered = new Set(cams.flatMap(o => o.cells.filter(c => c.v >= 1).map(c => c.f + ':' + c.x + ':' + c.y)));
    const gain = sim.objs('unit').filter(x => x.cstate === 'operating' && sim.unitFront(x).some(c => sim.inb(c.x, c.y) && !sim.D.cam[x.f || 0][sim.idx(c.x, c.y)] && covered.has((x.f || 0) + ':' + c.x + ':' + c.y))).length;
    if (!gain) continue;
    const cand = { unit: u.id, num: u.num, name: u.name, occupied: !!R.occupied, args, cost: R.cost, daily: planDailyCost(sim, { opex: R.opex, creates: [] }), kw: upgradePower(R), minutes: R.dur, gain, counts: R.upgrades.counts };
    if (!best || cand.gain / cand.cost > best.gain / best.cost) best = cand;
  }
  sim._d4Modernize = { key, v: best };
  return best;
}

// One property's development options. k = its index in the company (for naming and routing).
// status: now (can be reviewed and done now) | conditional (shown with its exact blocker) | info.
export function developmentOptions(sim, company, k = company?.active ?? 0) {
  const scope = developmentScope(sim, company);
  if (!scope.ok) return { scope, options: [], priority: null, gates: [] };
  sim.ensure();
  const s = sim.s, name = company?.props?.[k]?.name || 'this property', states = productStates(sim), period = states.period;
  const conf = confounders(sim, period), pos = sim.financialPosition(), out = [], gates = [];
  const evidenceDays = `Days ${period.start}–${period.end}`;
  const add = o => out.push({ site: k, siteName: name, status: 'now', cost: null, ...o });

  // Live failures stay with the existing restore flow (Portfolio / Review next) and gate optional work.
  for (const type of ['gate', 'elevator', 'hvac']) {
    const obj = sim.objs(type).find(o => o.cstate === 'operating' && !sim.works(o));
    if (obj) { gates.push({ kind: 'live', text: `${{ gate: 'Gate', elevator: 'Elevator', hvac: 'HVAC' }[type]} is ${obj.unpowered ? 'without power' : 'out of service'}` }); break; }
  }
  if (sim.objs('unit').some(u => u.lease && u.cstate === 'operating' && u.blocked && u.accessHold == null)) gates.push({ kind: 'live', text: 'Leased units have no customer access' });
  if (pos.available < 0) gates.push({ kind: 'reserve', text: `${name} is ${money(-pos.available)} below its recommended cushion after bills` });

  // Restore existing capacity first: vacant units that cannot rent, by product, most matching demand first.
  // Routine turnover is operations, not development: preparation counts here only when matching shoppers were
  // turned away or the job has waited longer than the 2 days Growth readiness treats as stable.
  const stale = u => { const t = s.tasks.find(x => x.obj === u.id && x.type === 'makeready'); return !!t && s.t - (t.created ?? s.t) > STALE_DAYS * 1440; };
  const restoreRows = states.rows.filter(r => r.blocked || ((r.preparation || r.upgrading) && (r.losses > 0 ||
    sim.objs('unit').some(u => keyOf(u) === r.key && !u.lease && u.cstate === 'operating' && u.commercial === 'unready' && !u.blocked && stale(u)))))
    .sort((a, b) => b.losses - a.losses || a.key.localeCompare(b.key));
  for (const r of restoreRows) {
    const unit = sim.objs('unit').filter(u => keyOf(u) === r.key && !u.lease && u.cstate === 'operating' && (u.blocked || u.missing?.length || u.retrofitOrder || u.commercial === 'unready')).sort((a, b) => a.id - b.id)[0];
    const parts = [r.preparation ? `${r.preparation} ${plural(r.preparation, 'needs', 'need')} preparation` : '', r.blocked ? `${r.blocked} blocked by an access or operating requirement` : '', r.upgrading ? `${r.upgrading} getting equipment installed` : ''].filter(Boolean);
    const hours = r.preparation * WORK.makeready / 60;
    add({ kind: 'restore', key: r.key, title: `Restore ${r.label} units`, why: `${parts.join('; ')}. ${r.losses} matching ${plural(r.losses, 'turnaway')} on ${evidenceDays}.`,
      figures: r.preparation ? `Preparation: about ${hours}h of Owner or Porter work; no construction cost.` : 'Fix the listed requirement; no construction cost.',
      tradeoff: 'Uses work time (or vendor money for repairs) instead of capital. Restored units can rent again.',
      cta: { a: 'devReview', v: `unit:${unit?.id}`, label: unit ? `Inspect Unit ${unit.num}` : 'Review units' }, rank: 1, restore: true });
  }
  // Pending work is per product: it blocks more of the same product, not unrelated development.
  const pending = new Map(states.rows.filter(r => r.construction).map(r => [r.key, `${r.construction} ${r.label} ${plural(r.construction, 'unit')} still under construction`]));
  // Lease or price ready stock before adding more of it.
  const priceLosses = conf.price + conf.competitor;
  for (const r of states.rows.filter(r => r.readyVacancies && r.losses).sort((a, b) => b.losses - a.losses)) {
    add({ kind: 'lease', key: r.key, title: `Lease ready ${r.label} units first`, why: `${r.readyVacancies} ready now. ${r.losses} matching ${plural(r.losses, 'turnaway')} on ${evidenceDays} happened while nothing suitable was free.${priceLosses >= 3 ? ` ${priceLosses} shoppers left over price or a cheaper competitor in the same period.` : ''}`,
      figures: `Asking rent ${money(s.market.ask[r.key] || 0)}/mo.`, tradeoff: 'A lower new-tenant rent can fill units sooner but earns less per lease. Existing tenants keep their rent.',
      cta: priceLosses >= 3 || s.pp ? { a: 'devReview', v: 'prices', label: 'Review pricing strategy' } : { a: 'devReview', v: 'rents', label: 'Review asking rents' }, rank: 2, restore: true });
  }
  // Live failures and a breached cushion hold every optional move. Restoring or leasing a product, or its
  // pending construction, holds more of that same product; restore and lease still rank first overall.
  const blockers = gates.map(g => g.text);
  const sameProduct = key => { const r = out.find(o => o.restore && o.key === key); return r ? `${r.title.replace(/ first$/, '')} first` : pending.get(key) || null; };
  const optional = o => {
    const after = sim.financialPosition({ spend: o.cost, extraDaily: o.daily || 0 });
    o.cashAfter = after.cash; o.availableAfter = after.available;
    const cash = !sim.unlimited() && s.cash < o.cost ? `Needs ${money(o.cost - s.cash)} more cash at ${name}` : null;
    const blocker = blockers[0] || cash || (o.key && sameProduct(o.key)) || o.blocker || (after.available < 0 ? `Would leave ${name} ${money(-after.available)} below its cushion after bills` : null);
    add({ ...o, status: blocker ? 'conditional' : 'now', blocker, rank: 3 });
  };

  // Convert existing stock (D4-03): split a spare vacant 10x10 drive-up into two 5x10.
  const r5 = states.rows.find(r => r.key === '5x10|std');
  if (r5?.state === 'supported') {
    const donor = donorsFor(sim, 'split', null, states)[0];
    if (donor) {
      const q = renovationQuote(sim, donor.id, 'split');
      if (q.ok) optional({ kind: 'convert', key: r5.key, title: `Split Unit ${donor.num} into two 5x10 units`, why: `${r5.losses} 5x10 shoppers turned away on ${evidenceDays}; ${Math.round(r5.occupancy * 100)}% of ${r5.operatingStock} 5x10 units are leased and none is ready. Donor: ${q.donor.text}`,
        cost: q.cost, daily: q.daily, figures: `+1 unit on the same footprint (one 10x10 becomes two 5x10). Finishes immediately; both units then need preparation (about ${q.prepHours}h). Running costs +${money2(q.daily)}/day.`,
        tradeoff: 'Gives up a 10x10 to add 5x10 space. More units mean more preparation and turnover work. No payback is estimated for conversions.',
        blocker: q.donor.spare ? null : `Donor not clearly spare: ${q.donor.why}`, cta: { a: 'devReview', v: `renovate:${donor.id}:split`, label: 'Review split' }, unit: donor.id });
    } else add({ kind: 'convert', key: r5.key, status: 'info', title: 'No 10x10 drive-up to split', why: 'Splitting needs a vacant, ready, unreserved 10x10 standard drive-up unit with no work in progress.', rank: 9, cta: null });
  }
  // Convert to climate: interior standard unit of the same size, where climate demand is observed.
  for (const r of states.rows.filter(r => r.env === 'climate' && r.losses >= EVIDENCE_MIN.losses && states.window >= EVIDENCE_MIN.window && !r.readyVacancies && !r.blocked && !r.preparation && !r.upgrading)) {
    const donor = donorsFor(sim, 'climate', r.size, states)[0];
    const evidence = r.state === 'supported' ? `${r.losses} ${r.label} shoppers turned away on ${evidenceDays}; ${Math.round(r.occupancy * 100)}% of ${r.operatingStock} climate units are leased.`
      : `${r.losses} ${r.label} shoppers turned away on ${evidenceDays}. ${r.operatingStock ? `Only ${Math.round(r.occupancy * 100)}% of climate units are leased` : 'No operating climate units to compare'}, so turnaways alone do not establish demand.`;
    if (!donor) { add({ kind: 'convert', key: r.key, status: 'info', title: `No ${r.size} interior unit to convert`, why: evidence + ` Converting needs a vacant, ready ${r.size} standard interior unit.`, rank: 9, cta: null }); continue; }
    const q = renovationQuote(sim, donor.id, 'climate');
    const hvacBlock = !q.ok ? q.msg : null;
    optional({ kind: 'convert', key: r.key, title: `Convert Unit ${donor.num} to climate`, why: `${evidence} Donor: ${q.donor.text}`, cost: q.cost, daily: q.daily,
      figures: `Same unit and footprint (no added capacity). ${q.hvac ? `HVAC load ${q.hvac.load} → ${q.hvac.after} of ${q.hvac.cap}.` : 'No HVAC plant serves this building.'} Finishes immediately; then preparation (about ${q.prepHours}h). Running costs +${money2(q.daily)}/day.`,
      tradeoff: `Gives up a standard ${r.size} for a climate one. No payback is estimated for conversions.`,
      blocker: hvacBlock || (r.state !== 'supported' ? 'Not enough comparable climate evidence; review it as an experiment' : !q.donor.spare ? `Donor not clearly spare: ${q.donor.why}` : null),
      cta: hvacBlock && !q.hvac ? { a: 'tab', v: 'build', label: 'Open Build' } : { a: 'devReview', v: `renovate:${donor.id}:climate`, label: 'Review conversion' }, unit: donor.id });
  }
  // New construction (D4-04): the existing Career opportunity or a bounded Business sandbox site search.
  const supported = states.rows.filter(r => r.env === 'std' && DRIVE.some(([z]) => z === r.size) && r.state === 'supported');
  const exp = supported.length ? driveExpansion(sim, company) : null;
  if (exp) {
    const I = investment(sim, exp.plan), e = exp.evidence, nu = exp.plan.creates.length;
    optional({ kind: 'expand', key: `${exp.size}|std`, title: `Build ${nu === 1 ? 'one' : nu} ${exp.size} standard drive-up ${plural(nu, 'unit')}`, why: `${e.matchingLosses} matching shoppers turned away on Days ${e.period.start}–${e.period.end} and no matching unit was free.${nu > 1 ? ` Sized at one unit per ${EVIDENCE_MIN.losses} turnaways.` : ''}`,
      cost: exp.plan.cost, daily: exp.daily, figures: `+${nu} ${plural(nu, 'unit')} of new footprint. About ${Math.max(1, Math.round((exp.plan.dur || 0) / 60))}h of construction, then it opens automatically. Running costs +${money2(exp.daily)}/day. ${I?.range ? paybackText(I) : 'Payback: ' + paybackText(I).replace(/^Payback unavailable: /, 'unavailable, ')}`,
      tradeoff: 'Build cost leaves this property now. New units start empty; future rentals are not guaranteed.',
      cta: { a: 'devReview', v: exp.source === 'career' ? 'careerBuild' : `build:${exp.size}`, label: 'Preview build' } });
  } else for (const r of supported) {
    add({ kind: 'expand', key: r.key, status: 'conditional', title: `Consider more ${r.size} standard units`, why: `${r.losses} matching shoppers turned away on ${evidenceDays}; ${Math.round(r.occupancy * 100)}% of ${r.operatingStock} ${r.size} units are leased and none is ready.`,
      blocker: company?.props?.length && company.props[company.active]?.sim !== sim ? 'View this property to search for a placement' : 'No valid drive-up placement was found here; inspect Build for interior or upper-floor space', tradeoff: 'Cost and cash after are shown when you choose a placement in Build.', cta: { a: 'tab', v: 'build', label: 'Open Build' }, rank: 3 });
  }
  // Absent products: turnaways with no stock to compare. Investigation, never a supported payback.
  for (const r of states.rows.filter(r => r.state === 'absent' && r.losses >= EVIDENCE_MIN.losses && !out.some(o => o.key === r.key)))
    add({ kind: 'investigate', key: r.key, status: 'info', title: `Investigate ${r.label} demand`, why: `${r.losses} ${r.label} shoppers turned away on ${evidenceDays}, but there are no ${r.label} units to compare. Turnaways are not guaranteed leases.`, tradeoff: '', cta: { a: 'devReview', v: 'market', label: 'Review demand' }, rank: 8 });
  // Optional modernization where security is at risk.
  const m = modernizeCandidate(sim);
  if (m) optional({ kind: 'modernize', title: `Add outside lights and cameras at Unit ${m.num}`, why: `Security experience is ${Math.round(s.exp.security * 100)}%, below the ${Math.round(SECURITY_RISK * 100)}% level where break-ins and move-outs rise. This package gives ${m.gain} door ${plural(m.gain, 'front')} camera coverage ${m.gain === 1 ? 'it lacks' : 'they lack'} now.${m.occupied ? ' The unit is leased: outside work only, the tenant keeps access.' : ''}`,
    cost: m.cost, daily: m.daily, figures: `${[m.counts.camera ? `${m.counts.camera} ${plural(m.counts.camera, 'camera')}` : '', m.counts.light ? `${m.counts.light} wall ${plural(m.counts.light, 'light')}` : ''].filter(Boolean).join(', ')} · ${m.kw.toFixed(2)} kW · about ${m.minutes} min to install. Running costs +${money2(m.daily)}/day.`,
    tradeoff: 'An amenity, not a repair: it does not restore broken equipment. Security effect on leasing is not quoted.', cta: { a: 'devReview', v: `retrofit:${m.unit}`, label: 'Review equipment' }, unit: m.unit });

  // Price, competitor or service losses are not proof that space is missing.
  const notes = [];
  if (priceLosses >= 3) notes.push(`${priceLosses} shoppers left over price or a cheaper competitor on ${evidenceDays}; pricing, not space, may be the constraint.`);
  if (conf.service >= 3) notes.push(`${conf.service} shoppers left over service on ${evidenceDays}; staffing, not space, may be the constraint.`);
  const holdWhy = out.some(o => o.status === 'now') ? 'Every development move is optional.' : 'No supported development from current observations. Check again as shoppers visit.';
  add({ kind: 'hold', title: 'Hold cash and keep operating', why: holdWhy, tradeoff: 'Keeps a cushion and options open. Idle cash earns nothing.', cta: { a: 'devReview', v: 'market', label: 'Review demand' }, rank: 7 });
  // Deterministic priority: restore, then lease, then the optional move with the smallest capital commitment
  // that addresses observed evidence (ties: kind order, then unit id), then hold. No universal ROI ranking.
  const kindOrder = ['restore', 'lease', 'convert', 'modernize', 'expand', 'investigate', 'hold'];
  const ranked = out.filter(o => o.status !== 'info').map((o, i) => ({ o, i })).sort((a, b) => (a.o.rank - b.o.rank) ||
    ((a.o.status === 'now' ? 0 : 1) - (b.o.status === 'now' ? 0 : 1)) || ((a.o.cost ?? 0) - (b.o.cost ?? 0)) ||
    (kindOrder.indexOf(a.o.kind) - kindOrder.indexOf(b.o.kind)) || ((a.o.unit ?? 0) - (b.o.unit ?? 0)) || a.i - b.i).map(x => x.o);
  const priority = ranked.find(o => o.status === 'now') || ranked[0] || null;
  return { scope, site: k, name, period, window: states.window, gates, notes, products: states.rows,
    options: ranked.concat(out.filter(o => o.status === 'info')), priority, key: `${k}:${sim.day}:${s.structV}` };
}

// ---------------------------------------------------------------------------------------------------------
// D4-05: observational development records. Written only beside an existing player action that charges money
// (renovation, equipment retrofit) and updated only beside existing rent receipts and order cancellations.
// Never read by simulation logic; never moves cash. Bounded to DEV_KEEP entries; damaged entries are dropped.
export function normalizeDevLog(state) {
  const L = state.devLog;
  if (!Array.isArray(L)) { delete state.devLog; return; }
  const ok = r => r && typeof r === 'object' && ['split', 'climate', 'retrofit'].includes(r.k) && Number.isInteger(r.d) && Number.isFinite(r.c) &&
    Number.isFinite(r.r) && Array.isArray(r.u) && r.u.every(Number.isInteger) && (r.o == null || Number.isInteger(r.o));
  state.devLog = L.filter(ok).slice(-DEV_KEEP);
  if (!state.devLog.length) delete state.devLog;
}
export function recordDevelopment(sim, rec) {
  const s = sim.s; if (s.creative || s.sb?.unlimited) return;
  const occ = sim.occupancy();
  (s.devLog ||= []).push({ d: sim.day, c: cents(rec.c), r: 0, ...rec, roll0: cents(sim.rentRoll()), occ0: occ.occ, n0: occ.n });
  if (s.devLog.length > DEV_KEEP) s.devLog.splice(0, s.devLog.length - DEV_KEEP);
}
export function noteDevRent(sim, unit, amt) {
  const L = sim.s.devLog; if (!L || !unit || !Number.isFinite(amt) || !amt) return;
  for (const r of L) if (r.k !== 'retrofit' && r.u.includes(unit.id)) r.r = cents(r.r + amt);
}
export function noteDevCancelled(sim, ord, refund) {
  const r = sim.s.devLog?.find(x => x.k === 'retrofit' && x.o === ord.id);
  if (r) { r.x = 1; r.refund = cents(refund); }
}

const DEV_LABEL = { split: 'Split into two 5x10', climate: 'Converted to climate', retrofit: 'Lights/cameras' };
export function developmentResults(sim) {
  const L = sim.s.devLog; if (!L?.length) return null;
  const s = sim.s, rows = L.slice(-3).reverse().map(r => {
    const units = r.u.map(id => s.objects[id]).filter(u => u?.type === 'unit');
    let state, c = null;
    if (r.k === 'retrofit') {
      const fx = Object.values(s.objects).filter(o => o.order === r.o && ['light', 'camera', 'unitLight'].includes(o.type));
      state = r.x ? `Cancelled; ${money(r.refund || 0)} refunded` : fx.some(o => o.cstate === 'construction') ? 'Installing' : fx.length ? `${fx.length} ${plural(fx.length, 'fixture')} installed${fx.some(o => o.unpowered) ? ', some without power' : ''}` : 'No longer installed';
    } else {
      c = { leased: 0, ready: 0, prep: 0, other: 0 };
      for (const u of units) if (u.lease && s.leases[u.lease]) c.leased++; else if (u.cstate === 'operating' && !u.blocked && u.commercial === 'ready') c.ready++; else if (u.commercial === 'unready') c.prep++; else c.other++;
      const rent = units.reduce((a, u) => a + (u.lease && s.leases[u.lease] ? s.leases[u.lease].rent : 0), 0);
      const gone = r.u.length - units.length;
      state = [c.leased ? `${c.leased} leased (${money(rent)}/mo)` : '', c.ready ? `${c.ready} ready and vacant` : '', c.prep ? `${c.prep} needing preparation` : '', c.other ? `${c.other} unavailable` : '', gone ? `${gone} since removed` : ''].filter(Boolean).join(' · ') || 'No units remain';
    }
    const next = r.k === 'retrofit' ? (r.x ? 'Nothing to follow up.' : 'Watch security experience and break-ins; no leasing effect is attributed.')
      : c?.prep ? 'Prepare the converted units so they can rent.' : c?.ready ? (sim.day - r.d < EVIDENCE_MIN.window ? 'Observe leasing for at least two weeks before judging it.' : 'Review new-tenant rents for the converted product; leases are not guaranteed.') : c?.leased ? 'Hold and keep operating; review again at the next monthly report.' : 'Reassess before converting more.';
    const units2 = units.map(u => u.num).join(', ');
    return { day: r.d, kind: r.k, title: `${DEV_LABEL[r.k]}${units2 ? ' · Unit' + (units.length > 1 ? 's ' : ' ') + units2 : ''}`, from: r.from ? productLabel(r.from.size, r.from.env) : null,
      cost: r.c, rent: r.k === 'retrofit' ? null : r.r, state, next, before: { roll: r.roll0, occ: r.occ0, n: r.n0 } };
  });
  const occ = sim.occupancy();
  return { rows, now: { roll: cents(sim.rentRoll()), occ: occ.occ, n: occ.n }, total: L.length };
}
