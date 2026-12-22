import { propertyPulse, roundOn } from './dailyops.js';
// PX-02D2 company management: read-only derivations for Growth > Portfolio.
// Every figure comes from an existing authoritative source (property books, finance.js, career.js,
// propertysales.js, growthreview.js, economics.js, monthly reports). Nothing here writes state,
// draws random numbers, saves, charges or schedules anything.
import { cents, committed, reserve, firstFinancialDay } from './finance.js';
import { portfolioCareer, careerEligibility } from './career.js';
import { investmentSummary, saleBlock, propertyCondition } from './propertysales.js';
import { growthReview } from './growthreview.js';
import { careerDriveOpportunity } from './careeropportunity.js';
import { investmentEvidence } from './economics.js';
import { lossesInPeriod, rollingShopperPeriod } from './reporting.js';
import { developmentOptions, renovationQuote, confounders } from './reinvestment.js';

const DRIVE_SIZES = ['5x5', '5x10', '10x10', '10x20'];
const OP_DAYS = 30;
const SALE_HISTORY = 90, SALE_PHASE_IN = 180;

// Live failures that stop customers or service now. Same works() checks as diagnostics and growthReview.
export function liveIssue(sim) {
  for (const type of ['gate', 'elevator', 'hvac']) {
    const obj = sim.objs(type).find(o => o.cstate === 'operating' && !sim.works(o));
    if (obj) return { kind: 'equipment', obj, text: `${{ gate: 'Gate', elevator: 'Elevator', hvac: 'HVAC' }[type]} is ${obj.unpowered ? 'without power' : 'out of service'}` };
  }
  const blocked = sim.objs('unit').filter(u => u.lease && u.cstate === 'operating' && u.blocked);
  if (blocked.length) return { kind: 'access', obj: blocked[0], text: `${blocked.length} leased unit${blocked.length > 1 ? 's have' : ' has'} no customer access` };
  return null;
}

// One property's books, read from its own Sim at the current company minute.
export function propertyFacts(company, k) {
  const p = company.props[k], sim = p.sim, s = sim.s, o = sim.occupancy();
  const bills = committed(sim), cushion = reserve(sim);
  const op = sim.opResult(OP_DAYS);
  const principal = cents(s.days.slice(-OP_DAYS).reduce((total, day) => total + (day.debt || 0), 0));
  const late = Object.values(s.leases).filter(L => L.status !== 'current' && L.status !== 'plan').length;
  const inv = s.propertyInvestment;
  return {
    k, name: p.name, sim, viewing: k === company.active, ownerHere: company.props.length > 1 && k === (company.ownerSite ?? 0),
    units: o.n, leased: o.occ, late, roll: cents(sim.rentRoll()), cash: cents(s.cash), committed: bills, reserve: cushion,
    available: cents(s.cash - bills - cushion), credit: cents(s.loan.bal), term: cents(s.debt.reduce((a, d) => a + d.bal, 0)),
    termPayment: cents(s.debt.reduce((a, d) => a + d.pmt, 0)), op: { amt: op.amt, days: op.n, principal, afterPrincipal: cents(op.amt - principal) },
    open: !!s.open, career: careerEligibility(s), condition: propertyCondition(s),
    acquired: inv ? { day: inv.day, price: inv.price, observed: inv.lastDay == null ? 0 : inv.lastDay - inv.firstDay + 1 } : null,
    live: liveIssue(sim),
    operations: {
      openJobs: s.tasks.filter(t => !t.assigned && !t.vendor).length,
      waitingForFreight: sim.objs('elevator').reduce((n, el) => n + (el.q || []).reduce((total, floor) => total + floor.length, 0), 0),
      preventive: s.policies.preventive && s.staff.some(st => st.role === 'tech'),
    },
  };
}

// Company totals from one completed company-clock snapshot. Cash is counted once per property;
// transfers between properties net to zero here. Operating result is the existing opResult, not NOI.
export function companyPosition(company) {
  const facts = company.props.map((_, k) => propertyFacts(company, k));
  const sum = key => cents(facts.reduce((a, f) => a + f[key], 0));
  const units = facts.reduce((a, f) => a + f.units, 0), leased = facts.reduce((a, f) => a + f.leased, 0);
  const comparable = facts.every(f => f.op.days >= OP_DAYS);
  const times = new Set(company.props.map(p => p.sim.s.t));
  return {
    facts, n: facts.length, t: company.props[0].sim.s.t, sameMinute: times.size === 1,
    cash: sum('cash'), committed: sum('committed'), reserve: sum('reserve'), available: sum('available'),
    credit: sum('credit'), term: sum('term'), termPayment: sum('termPayment'), roll: sum('roll'),
    units, leased, occupancy: units ? leased / units : null, late: facts.reduce((a, f) => a + f.late, 0),
    op: { amt: facts.reduce((a, f) => a + f.op.amt, 0), afterPrincipal: cents(facts.reduce((a, f) => a + f.op.afterPrincipal, 0)), comparable, minDays: Math.min(...facts.map(f => f.op.days)), maxDays: Math.max(...facts.map(f => f.op.days)) },
    short: facts.filter(f => f.available < 0).map(f => f.name),
    career: portfolioCareer(company.props),
  };
}

// The sending account keeps its full scheduled reserve and bills.
export function transferableSurplus(sim) {
  const position = sim.financialPosition();
  return Math.max(0, Math.min(position.cash, position.available));
}

// An internal transfer can close all or part of the destination's shortfall.
export function reserveSupport(source, destination) {
  return cents(Math.max(0, Math.min(source.available, source.cash, -destination.available)));
}

// Display order only. Never reorders company.props or changes the active index.
export const SORTS = { attention: 'Attention', result: 'Operating result', occupancy: 'Occupancy', cash: 'Cash' };
export function sortOrder(facts, key = 'attention', attention = () => null) {
  if (key === 'result') return [...facts].sort((a, b) =>
    Number(b.op.days >= OP_DAYS) - Number(a.op.days >= OP_DAYS) || b.op.amt - a.op.amt || a.k - b.k).map(f => f.k);
  const rank = f => {
    if (key === 'occupancy') return f.units ? -(f.leased / f.units) : 1;
    if (key === 'cash') return -f.cash;
    return f.live ? 0 : attention(f) ? 1 : 2;
  };
  return facts.map(f => ({ k: f.k, r: rank(f) })).sort((a, b) => a.r - b.r || a.k - b.k).map(x => x.k);
}

// Monthly report suggestions are saved as text. Recheck each one against the property's facts now.
const FOCUS = [
  { kind: 'build', re: /wanted an? (\S+) and found none/, check(sim, m) { const e = investmentEvidence(sim).products.filter(p => p.size === m[1] && p.env === 'std'); const ready = e.reduce((a, p) => a + p.readyVacancies, 0), lost = e.reduce((a, p) => a + p.losses, 0); return ready ? { current: false, now: `${ready} ${m[1]} ready to rent now` } : { current: lost > 0, now: `${lost} matching turnaways in the last 30 days` }; }, route: ['growth', 'Growth Readiness', 'Review demand'] },
  { kind: 'climate', re: /climate/i, check(sim) { const n = lossesInPeriod(sim.s.mkt.lostLog, rollingShopperPeriod(sim.day)).noClimate || 0; return { current: n >= 2, now: `${n} climate turnaways in the last 30 days` }; }, route: ['business', 'Your market', 'Review demand'] },
  { kind: 'price', re: /left over price/, check(sim) { const L = lossesInPeriod(sim.s.mkt.lostLog, rollingShopperPeriod(sim.day)); const n = (L.price || 0) + (L.competitor || 0); return { current: n >= 3, now: `${n} price or competitor losses in the last 30 days` }; }, route: ['business', 'New-tenant rents', 'Review prices'] },
  { kind: 'staff', re: /jobs are waiting in Operate/, check(sim) { const n = sim.s.tasks.filter(t => !t.assigned).length; return { current: n >= 3, now: `${n} job${n === 1 ? '' : 's'} waiting now` }; }, route: ['operate', 'Work queue', 'Review jobs'] },
  { kind: 'security', re: /^Security is weak/, exp: 'security', route: ['operate', 'Overlays', 'Review security'] },
  { kind: 'cleanliness', re: /^Cleanliness is slipping/, exp: 'cleanliness', route: ['operate', 'Work queue', 'Review jobs'] },
  { kind: 'convenience', re: /^Interior convenience is low/, exp: 'convenience', route: ['operate', 'Carts', 'Review carts'] },
  { kind: 'access', re: /^Access problems/, exp: 'access', route: ['operate', 'Work queue', 'Review jobs'] },
  { kind: 'reviews', re: /^Reviews average/, check(sim) { const r = sim.rating(); return { current: r != null && r < 3.6, now: r == null ? 'Too few recent reviews to rate' : `Reviews average ${r.toFixed(1)} stars now` }; }, route: ['growth', 'Customer experience', 'Review experience'] },
  { kind: 'rent', re: /pay well under market/, check(sim) { const n = Object.values(sim.s.leases).filter(L => sim.s.objects[L.unit] && L.status === 'current' && L.rent < 0.9 * sim.marketRent(sim.s.objects[L.unit])).length; return { current: n >= 3, now: `${n} tenant${n === 1 ? '' : 's'} under 90% of market now` }; }, route: ['business', 'New-tenant rents', 'Review rent'] },
  { kind: 'collect', re: /seriously behind/, check(sim) { const n = Object.values(sim.s.leases).filter(L => ['delinquent', 'lien', 'notice'].includes(L.status)).length; return { current: n >= 2, now: `${n} account${n === 1 ? '' : 's'} seriously behind now` }; }, route: ['business', 'Collections', 'Review collections'] },
  { kind: 'repair', re: /need(s)? repair/, check(sim) { const n = Object.values(sim.s.objects).filter(o => o.cstate === 'operating' && o.cond < 0.45 && (['light', 'camera', 'hvac', 'elevator', 'gate', 'fountain'].includes(o.type) || (o.type === 'door' && o.kind === 'auto'))).length; return { current: n > 0, now: n ? `${n} piece${n > 1 ? 's' : ''} of equipment below repair condition now` : 'No equipment below repair condition now' }; }, route: ['operate', 'Work queue', 'Review jobs'] },
  { kind: 'comp', re: /competitor is open nearby/, check(sim) { const n = sim.openComps().length; return { current: n > 0, now: n ? `${n} competitor${n > 1 ? 's' : ''} open now` : 'No competitor open now' }; }, route: ['business', 'Your market', 'Review market'] },
];
export function monthlyFocus(sim) {
  const R = sim.s.mkt?.reports?.at(-1);
  if (!R || !Array.isArray(R.sug)) return null;
  const items = R.sug.map(text => {
    const f = FOCUS.find(x => x.re.test(text));
    if (!f) return { text, kind: 'other', current: null, now: 'Not rechecked automatically' };
    const r = f.exp ? (v => ({ current: v < 0.62, now: `${f.exp[0].toUpperCase() + f.exp.slice(1)} ${Math.round(v * 100)}% now` }))(sim.s.exp[f.exp]) : f.check(sim, text.match(f.re));
    return { text, kind: f.kind, route: f.route, ...r };
  });
  return { month: R.month, day: R.day, age: sim.day - R.day, roll: R.roll, occN: R.occN, units: R.units, items };
}

// PX-02D2 stewardship: current operating problems at any property, from the same checks the monthly
// recheck uses, plus an acquired property's income against its own purchase estimate and its condition.
const NEED_KINDS = ['repair', 'cleanliness', 'staff', 'collect'];
export const UNDERPERFORM = 0.75, CONDITION_DROP = 0.10, LOSS_SALE_DAYS = 90;
export function propertyNeeds(company, k) {
  const p = company.props[k], sim = p.sim, s = sim.s, items = [];
  for (const f of FOCUS.filter(x => NEED_KINDS.includes(x.kind))) {
    const r = f.exp ? { current: s.exp[f.exp] < 0.62, now: `${f.exp[0].toUpperCase() + f.exp.slice(1)} ${Math.round(s.exp[f.exp] * 100)}% now` } : f.check(sim, null);
    if (r.current) items.push({ kind: f.kind, now: r.now });
  }
  const service = lossesInPeriod(s.mkt?.lostLog || [], rollingShopperPeriod(sim.day)).service || 0;
  if (s.exp.service < 0.62 && service >= 3) items.push({ kind: 'service', now: `Service ${Math.round(s.exp.service * 100)}% now; ${service} shoppers left over service in the last 30 days` });
  const inv = s.propertyInvestment, v = inv ? investmentSummary(company, k)?.valuation : null;
  const closed = inv && inv.lastDay != null ? inv.lastDay - inv.firstDay + 1 : 0;
  const under = v && closed >= OP_DAYS && Number.isFinite(inv.openingNOI) && inv.openingNOI > 0 && v.noi < UNDERPERFORM * inv.openingNOI
    ? { noi: cents(v.noi), opening: inv.openingNOI, days: Math.min(SALE_HISTORY, inv.days.length) } : null;
  const cond = propertyCondition(s);
  const worn = inv && cond != null && Number.isFinite(inv.condition) && cond <= inv.condition - CONDITION_DROP ? { now: cond, purchase: inv.condition } : null;
  const tech = s.staff.some(x => x.role === 'tech');
  return { k, name: p.name, items, under, worn, preventive: !!(s.policies.preventive && tech), closed, acquired: !!inv };
}
// Any of these is a management need: current operating problems, income under its purchase estimate,
// or condition fallen CONDITION_DROP or more below purchase.
export const needsAttention = n => !!(n && (n.items.length || n.under || n.worn));

// The capital decision: one recommended move plus other supported options. Each option names its
// funding property, status (now / conditional / locked) and exact blocker, and routes to an existing
// review or view. No return estimates, no automatic spending.
export function capitalOptions(game, { attention = () => null, preview = null } = {}) {
  const C = game.company; if (!C?.props?.length) return null;
  const P = companyPosition(C), active = C.active, sim = C.props[active].sim, s = sim.s;
  const F = P.facts[active], out = [];
  const excluded = s.creative || s.sb?.unlimited || (s.mode === 'tutorial' && !s.tut?.done) || !!s.scenario;
  const add = o => out.push({ site: active, status: 'now', ...o });

  // Live problems anywhere in the company come first: they cost rent and customers now.
  for (const f of P.facts) if (f.live) add({ kind: 'restore', site: f.k, title: `Restore service at ${f.name}`, why: f.live.text + '.', tradeoff: 'Uses Owner time, staff or vendor money now. Customers who cannot get in or get climate service can move out.', cta: { a: 'portfolioAttention', v: f.k, label: f.k === active ? 'Review problem' : `Go to ${f.name}` }, priority: 0 });

  // Operating problems at any property, including ones not being viewed, come before new spending.
  const needs = P.facts.map(f => propertyNeeds(C, f.k));
  for (const n of needs) {
    if (P.facts[n.k].live || !needsAttention(n)) continue;
    const facts = n.items.slice(0, 3).map(i => i.kind === 'repair' ? `${i.now} (inspect it to assign a Tech or call a vendor)` : i.now);
    if (n.under) facts.push(`operating income ${money(n.under.noi)}/mo over its last ${n.under.days} closed days, against ${money(n.under.opening)}/mo estimated at purchase`);
    if (n.worn) facts.push(`condition ${Math.round(n.worn.now * 100)}% (${Math.round(n.worn.purchase * 100)}% at purchase), which lowers its sale value`);
    const remedy = n.worn && !n.preventive ? ' Repair jobs appear only when equipment drops below 45%; with a Tech and Preventive maintenance on (Operate › Policies), service starts below 68%.' : '';
    add({ kind: 'manage', site: n.k, title: `Fix operations at ${n.name}`, why: facts.join('; ').replace(/^./, c => c.toUpperCase()) + '.' + remedy,
      tradeoff: 'Repairs, cleaning, staff or vendor work cost money and Owner time now. Neglected service and upkeep lose tenants and lower sale value.',
      cta: { a: n.k === active ? 'portfolioAttention' : 'switchProp', v: n.k, label: n.k === active ? 'Review problem' : `Go to ${n.name}` }, priority: 2 });
  }
  // PX-02D4 development options for every eligible property (each funded by its own cash).
  const dev = P.facts.map(f => developmentOptions(f.sim, C, f.k));
  const careerOffer = careerDriveOpportunity(sim, C);
  const review = !excluded ? growthReview(sim, C, careerOffer) : null;
  if (review && /^(Restore existing stock|Review repair|Check power)$/.test(review.title) && !F.live) add({ kind: 'restore', title: review.title, why: review.why, tradeoff: 'Restoring units you already own costs work or repair money, not construction.', cta: { a: review.action, v: review.value, section: review.heading, label: review.label }, priority: 2 });
  if (F.available < 0) add({ kind: 'hold', title: 'Hold cash: bills and reserve come first', why: `${F.name} is ${money(-F.available)} below its recommended cushion after bills already owed.`, tradeoff: 'Optional spending waits. Filling ready units or trimming future costs rebuilds the cushion.', cta: { a: 'officeSection', v: 'business', section: 'Bills &amp; reserve', label: 'Review money' }, priority: 1 });

  // Leasing what exists comes before building more of it.
  if (review?.title === 'Lease existing space first') add({ kind: 'lease', title: review.title, why: review.why, tradeoff: 'A lower new-tenant rent can fill units sooner but earns less per lease. Existing tenants keep their rent.', cta: { a: review.action, v: review.value, section: review.heading, label: review.label }, priority: 3 });

  // Expansion: the Career opportunity when it exists, otherwise the demand evidence that supports one.
  // The same holds as every other development move (developmentOptions): a live failure or a breached cushion
  // at this property first, then restoring, leasing or still-building the same product.
  const D0 = dev[active], gate0 = D0?.gates?.[0]?.text || null;
  const heldBy = key => { const r = D0?.products?.find(x => x.key === key); return !r ? null : r.state === 'lease' ? `Lease ready ${r.label} units first`
    : r.state === 'restore' ? `Restore ${r.label} units first` : r.state === 'pending' ? `${r.construction} ${r.label} ${r.construction === 1 ? 'unit' : 'units'} still under construction` : null; };
  if (!excluded && s.open) {
    if (careerOffer) {
      const after = sim.financialPosition({ spend: careerOffer.plan.cost, extraDaily: careerOffer.daily });
      const e = careerOffer.evidence;
      add({ kind: 'expand', title: `Build one ${careerOffer.size} standard drive-up unit`, why: `${e.matchingLosses} matching shoppers turned away on Days ${e.period.start}–${e.period.end} and no matching unit was free.`, evidence: { start: e.period.start, end: e.period.end }, cost: careerOffer.plan.cost, cashAfter: after.cash, availableAfter: after.available, tradeoff: 'Build cost leaves this property now. New units start empty; future rentals are not guaranteed.', cta: { a: 'careerDrivePreview', label: 'Preview build' }, priority: devPriority(careerOffer.plan.cost), ...(b => ({ status: b ? 'conditional' : 'now', blocker: b }))(gate0 || (after.available >= 0 ? null : s.cash >= careerOffer.plan.cost ? `Would leave ${F.name} ${money(-after.available)} below its cushion after bills` : `Needs ${money(careerOffer.plan.cost - s.cash)} more cash here`)) });
    } else {
      const e = investmentEvidence(sim);
      const p = e.products.filter(x => x.env === 'std' && DRIVE_SIZES.includes(x.size) && x.demandSupported).sort((a, b) => b.losses - a.losses)[0];
      // PX-02D4: a Business sandbox property with a valid drive-up site gets the exact quote and a build preview.
      const dx = p && dev[active]?.options.find(o => o.kind === 'expand' && o.cost != null);
      if (dx) add(devOption(dx, active));
      else if (p) add({ kind: 'expand', title: `Consider more ${p.size} standard units`, why: `${p.losses} matching shoppers turned away on Days ${e.period.start}–${e.period.end}; ${Math.round(p.occupancy * 100)}% of ${p.operatingStock} ${p.size} units are leased and none is ready.`, evidence: { start: e.period.start, end: e.period.end }, cost: null, tradeoff: 'Cost and cash after are shown when you choose a placement in Build. New units start empty; future rentals are not guaranteed.', cta: { a: 'tab', v: 'build', label: 'Open Build' }, priority: F.available >= 0 ? 4 : 6, status: 'conditional', blocker: gate0 || heldBy(p.key) || 'Choose a valid placement to see its exact cost' });
    }
  }

  // PX-02D4: restore and lease at properties the Career review does not cover, then optional conversion and
  // modernization at every eligible property. Cheapest optional commitment first within the development tier.
  for (const D of dev) for (const o of D.options) {
    if (o.status === 'info' || o.kind === 'hold' || o.kind === 'investigate' || o.kind === 'expand') continue;
    if ((o.kind === 'restore' || o.kind === 'lease') && out.some(x => x.site === D.site && (x.kind === 'restore' || x.kind === 'lease' || x.kind === 'manage'))) continue;
    if (D.site === active && (o.kind === 'restore' || o.kind === 'lease') && review) continue;
    add(devOption(o, D.site));
  }

  // Debt: quote the actual balances. Credit-line interest accrues daily on the balance.
  if (F.credit > 0) {
    const amt = Math.min(F.credit, Math.floor(Math.max(0, F.available)));
    const after = sim.financialPosition({ spend: amt });
    add({ kind: 'repay', title: amt > 0 && amt < F.credit ? `Repay ${money(amt)} of the credit line at ${F.name}` : `Repay the credit line at ${F.name}`, why: `${money(F.credit)} owed${amt > 0 && amt < F.credit ? `; ${money(amt)} is the cash above the cushion` : ''}. Interest accrues on the balance every day (about ${money(cents(F.credit * 0.0004), true)}/day now).`, cost: amt, cashAfter: after.cash, availableAfter: after.available, tradeoff: 'Lowers interest cost. That cash is no longer available for building or buying.', cta: { a: 'officeSection', v: 'business', section: 'Financing', label: 'Open Financing' }, priority: 5, status: amt > 0 ? 'now' : 'conditional', blocker: amt > 0 ? null : `No cash above ${F.name}'s cushion after bills` });
  }
  for (const d of s.debt.filter(d => d.bal > 0)) {
    const after = sim.financialPosition({ spend: d.bal });
    add({ kind: 'repay', title: `Pay off a term loan at ${F.name}`, why: `Payoff today ${money(d.bal, true)} (${(d.rate * 100).toFixed(1)}%, ${money(d.pmt, true)}/mo payment).`, cost: cents(d.bal), cashAfter: after.cash, availableAfter: after.available, tradeoff: 'Ends the monthly payment and future interest. Uses cash that could fund other moves.', cta: { a: 'officeSection', v: 'business', section: 'Financing', label: 'Open Financing' }, priority: 9, status: after.available >= 0 ? 'now' : 'conditional', blocker: after.available >= 0 ? null : s.cash >= d.bal ? `Would leave ${F.name} ${money(-after.available)} below its cushion after bills` : `Needs ${money(d.bal - s.cash, true)} more cash here` });
  }

  // Acquisition: paid from the viewed property's cash. A transfer or loan stays a separate decision.
  if (!excluded) {
    // GP-09 U2: every ordinary listing is a separate choice. The decision is judged from the lowest-priced one
    // (can the company buy anything yet?) and sends the player to compare them all; it never picks a property.
    const listings = C.props.length < 5 ? game.offers().filter(o => o.kind === 'facility' && o.market === 'maple') : [];
    const offer = listings.length ? listings.reduce((a, o) => o.price < a.price ? o : a) : null;
    if (C.props.length >= 5) add({ kind: 'acquire', title: 'Buy another property', why: 'The company already owns 5 properties, the limit.', tradeoff: '', status: 'locked', blocker: 'Portfolio is limited to 5 properties', cta: null, priority: 99 });
    else if (offer) {
      const short = cents(offer.price - s.cash), after = sim.financialPosition({ spend: offer.price });
      const elsewhere = P.facts.filter(f => f.k !== active && f.available > 0).reduce((a, f) => a + f.available, 0);
      const lim = sim.loanLimit();
      const ways = short > 0 ? [elsewhere >= short ? `other properties hold ${money(elsewhere)} above their own cushions (transfers are separate)` : '', lim >= short ? `Financing approves up to ${money(lim)} here (a loan is a separate decision)` : ''].filter(Boolean) : [];
      const nextTier = P.career.next, careerProps = nextTier && P.career.eligible.length && nextTier.props > P.career.n;
      // An acquisition is recommended only from an established, positive operating record at the funding property.
      const record = F.op.days >= 30 && F.op.amt > 0;
      const many = listings.length > 1;
      const look = o => preview && preview.name === o.fac ? preview : game.facilityPreview?.('maple', o.site ?? null) || null;
      const pvc = listings.length === 1 ? look(offer)?.career : null;
      // Affordability (cash and cushion) is separate from attractiveness: the company's own results with
      // properties it already bought, its open operating problems, and any recent loss-making sale.
      const affordable = short <= 0 && after.available >= 0, wait = [];
      if (record && F.op.afterPrincipal < 0) wait.push(`${F.name} did not cover recorded principal repayments over the last 30 days`);
      if (!record) wait.push(`${F.name} has ${F.op.days < 30 ? `only ${F.op.days} completed day${F.op.days === 1 ? '' : 's'} of results` : 'a negative 30-day operating result'}`);
      for (const n of needs) {
        if (n.items.length || n.under) wait.push(`${n.name} needs operating attention first`);
        else if (n.worn) wait.push(`${n.name} condition is ${Math.round(n.worn.now * 100)}%, down from ${Math.round(n.worn.purchase * 100)}% at purchase`);
        else if (n.acquired && n.closed < OP_DAYS) wait.push(`${n.name} has only ${n.closed} closed day${n.closed === 1 ? '' : 's'} of results since purchase`);
      }
      const lost = (C.propertySales?.archive || []).filter(x => x.saleGain < 0 && sim.day - x.saleDay < LOSS_SALE_DAYS).at(-1);
      if (lost) wait.push(`${lost.name} sold on Day ${lost.saleDay} with a ${money(-lost.saleGain)} sale loss`);
      const seen = listings.map(o => [o, look(o)]).filter(([, p]) => p), same = new Set(seen.map(([, p]) => money(30 * p.opexDay))).size === 1;
      const costs = p => `operating costs about ${money(30 * p.opexDay)} per 30 days`;
      const facts = seen.map(([o, p]) => `${many ? `${o.fac} ${money(o.price)}: ` : ''}${p.leased} of ${p.units} units leased, lease rent ${money(p.roll)}/mo${many && same ? '' : ', ' + costs(p)}`);
      const listing = facts.length ? ` Listing${many ? 's' : ''}: ${facts.join('; ')}${many && same ? `; ${costs(seen[0][1])} each` : ''} (before staff, repairs and loan payments).` : '';
      const bought = needs.filter(n => n.acquired && n.closed >= OP_DAYS).map(n => { const v = investmentSummary(C, n.k)?.valuation, inv = C.props[n.k].sim.s.propertyInvestment; return v && Number.isFinite(inv.openingNOI) ? `${n.name} ${money(v.noi)}/mo vs ${money(inv.openingNOI)}/mo estimated at purchase` : null; }).filter(Boolean);
      const track = bought.length ? ` Your purchases so far (operating income): ${bought.join('; ')}.` : '';
      add({ kind: 'acquire', title: many ? `Buy another property · ${listings.length} for sale from ${money(offer.price)}` : `Buy ${offer.fac}`, why: `${many ? 'Each listing has its own price, tenants, rents and condition.' : offer.desc} Price${many ? 's include' : ` ${money(offer.price)} includes`} ${money(5000)} opening cash for the new property.${pvc?.next && P.career.eligible.length ? ` Career after purchase (current rules): ${pvc.next.name} needs ${money(pvc.next.roll)}/mo lease rent and ${pvc.next.props} propert${pvc.next.props === 1 ? 'y' : 'ies'}; you would have ${money(pvc.roll)}/mo and ${pvc.n}.` : careerProps ? ` Career properties after purchase: ${P.career.n + 1} of ${nextTier.props} for ${nextTier.name}.` : ''}${listing}${track}${affordable ? (wait.length ? ` Affordable now, but not recommended yet: ${wait.join('; ')}.` : '') : ''}`, cost: offer.price, cashAfter: short > 0 ? null : after.cash, availableAfter: short > 0 ? null : after.available,
        tradeoff: `Uses ${F.name}'s cash. Adds another property's rent, costs and work; its future results are not guaranteed.`, cta: short > 0 ? null : many ? { a: 'seeAcquisitions', label: `Compare ${listings.length} listings` } : { a: 'acquire', v: 'facility', m: 'maple', s: offer.site, label: `Review ${money(offer.price)}` },
        status: affordable ? 'now' : 'conditional', blocker: short > 0 ? `Needs ${money(short)} more cash at ${F.name}${ways.length ? '; ' + ways.join('; ') : ''}` : affordable ? null : `Would leave ${F.name} ${money(-after.available)} below its cushion after bills`, priority: short > 0 ? 50 : affordable && !wait.length ? 7 : 40, attractive: !wait.length, wait });
    }
  }

  // Sale review for each eligible acquired facility. Never recommended by default.
  if (C.props.length > 1) for (const f of P.facts) {
    if (saleBlock(C, f.k)) continue;
    const v = investmentSummary(C, f.k)?.valuation; if (!v) continue;
    add({ kind: 'sale', site: f.k, title: `Review sale of ${f.name}`, why: `Indicative net sale proceeds ${money(v.net)} plus its ${money(v.cash)} cash. Sale gain after basis and improvements ${money(v.saleGain)}.`, cost: null, tradeoff: 'Converts the property to cash once. The company gives up its future rent.', cta: { a: 'propertyInvestment', v: f.k, label: 'Investment &amp; Sale' }, priority: 90 });
  }

  // Holding cash is always a valid move.
  if (!out.some(o => o.kind === 'hold')) {
    const thin = !out.some(o => ['expand', 'restore', 'lease', 'manage', 'convert', 'modernize'].includes(o.kind));
    add({ kind: 'hold', title: 'Hold cash and keep operating', why: thin ? 'No supported expansion or restoration from current observations. Check again as shoppers visit.' : 'Every listed move is optional.', tradeoff: 'Keeps a cushion and options open. Idle cash earns nothing.', cta: { a: 'officeSection', v: 'business', section: 'Your market', label: 'Review demand' }, priority: 30 });
  }
  const ranked = out.filter(o => o.status !== 'locked').sort((a, b) => a.priority - b.priority);
  const recommended = ranked.find(o => o.status === 'now') || ranked[0];
  return { position: P, funding: F, recommended, others: out.filter(o => o !== recommended), excluded, focus: monthlyFocus(sim) };
}

// PX-02D4: development options in the capital-decision shape. Restore 2 and lease 3 as in D2; conversion
// shares the expansion tier (4), ordered by its direct cost (deterministic, no ROI claim).
const devPriority = cost => 4 + Math.min(0.99, (cost || 0) / 1e7);
function devOption(o, site) {
  // Modernization is an amenity with no quoted leasing effect: it ranks after an attractive purchase (7).
  const priority = o.kind === 'restore' ? 2 : o.kind === 'lease' ? 3 : o.kind === 'modernize' ? 8 : devPriority(o.cost);
  return { kind: o.kind, site, title: o.title, why: o.why, figures: o.figures, cost: o.cost ?? null, cashAfter: o.cashAfter, availableAfter: o.availableAfter,
    tradeoff: o.tradeoff, cta: o.cta ? { ...o.cta } : null, priority, status: o.status, blocker: o.blocker || null, dev: true };
}

// D2-04: valuation story from the existing sale record. Unavailable is not zero.
export function valuationStory(company, k) {
  const summary = investmentSummary(company, k); if (!summary) return null;
  const s = company.props[k].sim.s, inv = s.propertyInvestment, v = summary.valuation;
  if (!v) return { available: false, reason: k === 0 ? 'The starting property has no purchase record, so no valuation is shown. It is not worth zero.' : 'No verified acquisition record or condition is available, so no valuation is shown.', blocked: summary.reason };
  const closed = inv.lastDay == null ? 0 : inv.lastDay - inv.firstDay + 1;
  return { available: true, v, closed, summary, blocked: summary.reason,
    weightDay: Math.min(SALE_HISTORY, closed), premiumFrom: SALE_HISTORY, premiumFull: SALE_HISTORY + SALE_PHASE_IN,
    premiumShare: Math.max(0, Math.min(1, (closed - SALE_HISTORY) / SALE_PHASE_IN)) };
}

// Weekly bill settlement opens the only window in which accrued bills are zero (existing sale rule).
export function saleWindow(company, k) {
  const p = company?.props[k]; if (!p || saleBlock(company, k) !== 'Wait until the property’s accrued bills are settled.') return null;
  const sim = p.sim, day = firstFinancialDay(sim) + Math.max(0, 6 - (sim.s.finance.cycle || 0));
  return `Bills here settle weekly at 7:00 AM. The next settlement is Day ${day}; a sale can be reviewed from then until 7:00 AM on Day ${day + 1}.`;
}

export function money(v, cents2 = false) {
  const n = Number(v) || 0, a = Math.abs(n);
  return (n < 0 ? '-$' : '$') + (cents2 ? a.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(a).toLocaleString('en-US'));
}

// On-demand comparison for the viewed site. Nothing in this snapshot can authorize a transaction.
export function ownershipReview(company) {
  const k = company?.active, sim = company?.props[k]?.sim;
  if (!sim) return null;
  const d = developmentOptions(sim, company, k);
  if (!d.scope.ok) return null;
  const site = propertyFacts(company, k), sale = investmentSummary(company, k);
  const mix = d.products.slice().sort((a,b) => b.losses - a.losses || b.unavailableStock - a.unavailableStock);
  const other = confounders(sim, d.period);
  const options = d.options.filter(o => o.kind !== 'hold').map(o => {
    if (o.kind !== 'convert' || !o.unit) return o;
    const q = renovationQuote(sim, o.unit, o.cta.v.split(':')[2]);
    // Compare the two uses of the same footprint at full lease. Neither is contracted income.
    if (!q.ok) return o;
    const delta = Number.isFinite(q.asks.to) && Number.isFinite(q.asks.from)
      ? cents(q.to.count * q.asks.to - q.asks.from) : null;
    return { ...o, delta, oldAsk: q.asks.from, newAsk: q.asks.to, count: q.to.count };
  });
  const hold = site.available < 0 ? 'Rebuild the cushion before funding improvements.'
    : d.gates[0]?.text || (mix.some(r => r.losses && r.readyVacancies) ? 'Try leasing ready space before adding more.'
    : options.some(o => o.cost != null && o.status === 'now') ? 'Waiting protects cash but more requests may go unfilled.'
    : 'Wait for stronger demand or a workable site before committing cash.');
  return { site, options, mix, other, period: d.period, window: d.window, hold,
    sale, timing: saleWindow(company,k) };
}

// Enterprise multi-property leadership digest: executive overview without multiplying repetitive work (read-only, zero RNG).
export function companyLeadershipDigest(company) {
  if (!company?.props?.length) return null;
  const pos = companyPosition(company);
  let managerLed = 0, urgentProps = 0, attentionProps = 0, focusIndex = null, focusLabel = null, focusStatus = null;
  for (let k = 0; k < company.props.length; k++) {
    const sm = company.props[k].sim;
    if (sm.hasManager() && roundOn(sm)) managerLed++;
    const pulse = sm.pressureOn() && sm.s.open ? propertyPulse(sm) : { status: 'clear', text: 'All clear', top: null, n: 0 };
    if (pulse.status === 'urgent') {
      urgentProps++;
      if (k !== company.active && focusStatus !== 'urgent') { focusIndex = k; focusLabel = company.props[k].name; focusStatus = 'urgent'; }
    } else if (pulse.status === 'attention') {
      attentionProps++;
      if (k !== company.active && focusIndex == null) { focusIndex = k; focusLabel = company.props[k].name; focusStatus = 'attention'; }
    }
  }
  const needsOwner = urgentProps + attentionProps;
  const headline = needsOwner === 0
    ? `All ${pos.n} propert${pos.n === 1 ? 'y' : 'ies'} running smoothly`
    : `${needsOwner} of ${pos.n} propert${pos.n === 1 ? 'y needs' : 'ies need'} attention`;
  return {
    n: pos.n,
    managerLed,
    urgentProps,
    attentionProps,
    needsOwner,
    availableReinvest: pos.available,
    cash: pos.cash,
    occupancy: pos.occupancy,
    roll: pos.roll,
    focusIndex,
    focusLabel,
    focusStatus,
    headline,
  };
}
