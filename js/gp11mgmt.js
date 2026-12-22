// GP-11 Meaningful Management Decisions, Player Guidance & Gameplay Pacing.
//  B  monthReviewExtras: what the month did to cash (as opposed to profit), what is genuinely available after
//     bills and the reserve, debt, and why monthly lease rent changed (new leases, move-outs, rent changes).
//     Computed once at the existing monthly report and saved with it; no RNG, no other state.
//  A  managementDecisions: up to three live, optional decisions for an established property, each grounded
//     in the simulation's own numbers and stating both sides of the trade-off. Read-only (Pause-safe); nothing
//     is forced, nothing expires, nothing holds time.
//  C  demandNote: why shopper numbers are what they are (settled local demand, scenario markets).
//  E  move-out standing answer: an Owner without a Clerk or Manager can set how routine move-out requests are
//     answered, instead of every move-out holding time until answered (121 a year at Maple on 708aa0d).
import { MIN_PER_DAY, MARKETS } from './data.js';
import { leavingSummary } from './dailyops.js';
import { REVIEW_POLICIES } from './pricingpolicy.js';
import { upperPricingSummary } from './upperfloor.js';

const money = (v) => (v < 0 ? '-' : '') + '$' + Math.abs(Math.round(v)).toLocaleString('en-US');
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const pctTxt = (v) => `${Math.round(v * 100)}%`;
const AVAIL_LOSS = new Set(['noReady', 'noSize', 'noClimate']);

// ------------------------------------------------------------------ B: the month in money and rent
export function rollSnapshot(s) {
  const out = {};
  for (const L of Object.values(s.leases || {})) if (s.objects[L.unit]) out[L.id] = Math.round(L.rent * 100) / 100;
  return out;
}
export function monthReviewExtras(sim, period) {
  const s = sim.s, P = sim.financialPosition(), W = sim.cashWindow(Math.max(1, period.end - period.start + 1));
  const now = rollSnapshot(s), prev = s.mkt.rollSnap || null;
  let roll = null;
  if (prev) {
    let added = 0, lost = 0, changed = 0, nIn = 0, nOut = 0, nChg = 0;
    for (const [id, r] of Object.entries(now)) { if (!(id in prev)) { added += r; nIn++; } else if (Math.abs(r - prev[id]) >= 0.5) { changed += r - prev[id]; nChg++; } }
    for (const [id, r] of Object.entries(prev)) if (!(id in now)) { lost += r; nOut++; }
    roll = { added: Math.round(added), lost: Math.round(lost), changed: Math.round(changed), nIn, nOut, nChg };
  }
  s.mkt.rollSnap = now; // the next month's comparison point (saved with the property)
  const term = (s.debt || []).reduce((a, d) => a + (d.bal || 0), 0);
  const cats = W.categories || {};
  const pick = (k) => Math.round(cats[k] || 0);
  return {
    cash: { in: Math.round(W.incoming), out: Math.round(W.outgoing), net: Math.round(W.net), complete: !!W.complete,
      build: Math.abs(pick('capex')), debt: Math.abs(pick('debt') + pick('interest')), borrowed: Math.abs(pick('loan')) },
    pos: { cash: Math.round(P.cash), committed: Math.round(P.committed), reserve: Math.round(P.reserve), available: Math.round(P.available), netLiquid: Math.round(P.netLiquid) },
    debt: Math.round((s.loan?.bal || 0) + term),
    roll,
    leaving: leavingSummary(sim, period.end - period.start + 1).text || '',
    decisions: decisionDigest(sim), // GP-12B: open decisions and how many are new since the last review
  };
}

// ------------------------------------------------------------------ A: decisions for an established property
const sinceIncrease = (L) => Math.max(L.start != null ? (L.start - 1) * MIN_PER_DAY : -1e9, L.incT ?? -1e9);
function turnedAway(sim, days) {
  const out = {};
  for (const x of sim.s.mkt?.lostLog || []) if (x.d > sim.day - days && AVAIL_LOSS.has(x.r)) out[x.sz] = (out[x.sz] || 0) + 1;
  return out;
}
function rawDecisions(sim) {
  const s = sim.s;
  if (!sim.pressureOn() || !s.open || s.creative || (s.mode === 'tutorial' && !(s.tut && s.tut.done))) return [];
  const units = sim.objs('unit').filter((u) => u.cstate === 'operating');
  if (!units.length) return [];
  const out = [], oc = sim.occupancy();

  // 1. Existing tenants well under market for six months or more: a rent review is the main lever of a full yard.
  const standing = s.pp && REVIEW_POLICIES[s.pp.review]?.cap != null && sim.hasManager();
  if (!standing) {
    const under = Object.values(s.leases).filter((L) => {
      const u = s.objects[L.unit]; if (!u || L.status !== 'current' || L.rentNotice || (L.holdUntil && L.holdUntil > s.t)) return false;
      return s.t - sinceIncrease(L) >= 180 * MIN_PER_DAY && L.rent < 0.9 * sim.marketRent(u) && L.rent < sim.askFor(u);
    });
    if (under.length >= 3) {
      const keys = [...new Set(under.map((L) => { const u = s.objects[L.unit]; return `${u.size}|${u.env}`; }))];
      const gain = keys.reduce((a, k) => a + sim.rentReviewPreview(k, 0.1).delta, 0);
      const unhappy = under.filter((L) => (s.tenants[L.tenant]?.sat ?? 1) < 0.45).length;
      if (gain >= 20) out.push({ key: 'review', rank: 2, sub: 'review', mag: under.length, magTxt: plural(under.length, 'tenant'), title: `${plural(under.length, 'tenant')} pay well under market`,
        why: `They have paid at least 10% under today's market for six months or more. A +10% notice would add about ${money(gain)}/mo once it takes effect (30 days' notice).`,
        tradeoff: `Higher rent raises move-out pressure${unhappy ? `: ${plural(unhappy, 'of them is', 'of them are')} already unhappy` : ''}. Each move-out costs a vacancy and a clean-out; a +5% notice is gentler. Doing nothing keeps them settled.`,
        act: { label: 'Review rents', section: ['business', 'New-tenant rents'] } });
    }
  }

  // 2. Full with shoppers turned away: grow, or stay as you are.
  const asked = turnedAway(sim, 30), vacant = {};
  for (const u of units) if (!u.lease && u.commercial !== 'reserved') vacant[u.size] = (vacant[u.size] || 0) + 1;
  const sold = Object.entries(asked).filter(([sz, n]) => n >= 6 && !vacant[sz] && units.some((u) => u.size === sz)).sort((a, b) => b[1] - a[1]);
  if (oc.pct >= 0.9 && sold.length) {
    const [sz, n] = sold[0], u = units.find((x) => x.size === sz), ask = sim.askFor(u);
    const P = sim.financialPosition();
    out.push({ key: 'grow', rank: 3, sub: sz, subs: sold.map(([k]) => k), mag: n, magTxt: `${plural(n, 'shopper')} turned away`, title: `Full: ${plural(n, 'shopper')} wanted a ${sz} this month`,
      why: `Every ${sz} is leased. At your ${money(ask)} asking rent, each extra ${sz} you could fill would add about that much a month. Cash available after bills and the reserve: ${money(P.available)}.`,
      tradeoff: 'Building more means construction cost and time before rent; demand can also fall back. Staying as you are is a fair choice: a full property is earning.',
      act: { label: 'Develop this property', section: ['growth', 'Develop this property'] } });
  }

  // 3. Credit-line interest while cash sits above the reserve.
  const P = sim.financialPosition(), line = s.loan?.bal || 0;
  if (line >= 500 && P.available >= 500) {
    const amt = Math.floor(Math.min(line, P.available) / 100) * 100, save = Math.round(amt * 0.012);
    if (amt >= 500) out.push({ key: 'debt', rank: 4, sub: 'debt', mag: line, magTxt: `${money(line)} owed`, title: `Repay ${money(amt)} of the credit line?`,
      why: `You owe ${money(line)} on the credit line at about 1.2% a month. Repaying ${money(amt)} saves about ${money(save)} a month in interest and still leaves the reserve covered.`,
      tradeoff: 'Cash you repay is no longer on hand for building or surprises; you can draw on the line again later, with interest.',
      act: { label: 'Financing', section: ['business', 'Financing'] } });
  }

  // 4. Upper-floor pricing: the D trade-off, shown only when the evidence points one way.
  const U = upperPricingSummary(sim);
  if (U) {
    if (U.mode === 'same' && U.vacant >= 2 && U.walked >= 4) out.push({ key: 'upper', rank: 5, sub: 'same', mag: U.walked, magTxt: `${plural(U.walked, 'shopper')} left`, title: `${plural(U.vacant, 'upstairs unit')} empty: price upstairs ${U.pct}% lower?`,
      why: `${plural(U.walked, 'shopper')} for those sizes left without renting this month while ${U.vacant === 1 ? 'an upstairs unit sat' : 'upstairs units sat'} empty. Upstairs units ask the ground-floor rent, but stairs and lifts make them less convenient; the local market rents them for about ${U.pct}% less.`,
      tradeoff: `Asking ${U.pct}% less upstairs helps those units fill, but every new upstairs lease then brings ${U.pct}% less. Existing leases keep their rent either way.`,
      act: { label: 'New-tenant rents', section: ['business', 'New-tenant rents'] } });
    else if (U.mode === 'market' && U.vacant === 0 && U.turned >= 4) out.push({ key: 'upper', rank: 5, sub: 'market', mag: U.turned, magTxt: `${plural(U.turned, 'shopper')} turned away`, title: 'Upstairs is full: go back to the ground-floor rent?',
      why: `All ${U.units} upstairs units are leased and ${plural(U.turned, 'shopper')} were turned away for those sizes this month. Upstairs units ask ${U.pct}% less than the ground floor.`,
      tradeoff: `The ground-floor rent earns ${U.pct}% more on each new upstairs lease, but upstairs units then fill more slowly when they come free.`,
      act: { label: 'New-tenant rents', section: ['business', 'New-tenant rents'] } });
  }
  out.sort((a, b) => a.rank - b.rank);
  return out;
}

// ------------------------------------------------------------------ GP-12B: the decision lifecycle
// A decision the player sets aside ("Not now") or acts on stays out of the list for REVIEW_DAYS, then returns only if its
// evidence still holds. A set-aside decision comes back sooner when its evidence changes materially: a new
// variant (another size sells out, the other upstairs mode) or its measure at least doubles. Acting on a decision is
// recognised (Rent review sent, building started, credit repaid, upstairs pricing changed) and shown for the same
// interval. State lives in s.decisions (saved with the property). The monthly toast counts only decisions that were not
// open at the previous monthly review.
export const REVIEW_DAYS = 30;
export const DECISION_NAMES = { review: 'Rent review', grow: 'Growth', debt: 'Credit line', upper: 'Upstairs pricing' };
const subsOf = (x) => x.subs || [x.sub];
const material = (d, e) => subsOf(d).some((k) => !subsOf(e).includes(k)) || (e.st === 'defer' && d.mag >= 2 * e.mag && d.mag - e.mag >= 2);
function held(sim, d) { // the lifecycle entry still holding decision d back, or null
  const e = sim.s.decisions?.[d.key];
  return e && sim.s.t < e.until && !material(d, e) ? e : null;
}
export function managementDecisions(sim) { return rawDecisions(sim).filter((d) => !held(sim, d)).slice(0, 3); }
// Everything the Performance list shows: open decisions, the ones set aside, and the ones recently acted on.
export function decisionLifecycle(sim) {
  const s = sim.s, open = managementDecisions(sim), out = { open, deferred: [], done: [] };
  for (const [key, e] of Object.entries(s.decisions || {})) {
    if (!(s.t < e.until) || open.some((d) => d.key === key)) continue;
    const row = { key, name: DECISION_NAMES[key] || key, ...e, untilDay: Math.floor(e.until / MIN_PER_DAY) + 1 };
    (e.st === 'done' ? out.done : out.deferred).push(row);
  }
  return out;
}
export function act_decision(sim, a) {
  const s = sim.s;
  if (a.op === 'restore') { if (!s.decisions?.[a.key]) return { ok: false }; delete s.decisions[a.key]; return { ok: true, msg: `${DECISION_NAMES[a.key] || 'Decision'} is back on the list.` }; }
  if (a.op !== 'defer') return { ok: false };
  const d = managementDecisions(sim).find((x) => x.key === a.key); if (!d) return { ok: false, msg: 'That decision is no longer open.' };
  prune(s); (s.decisions ||= {})[d.key] = { st: 'defer', t: s.t, until: s.t + REVIEW_DAYS * MIN_PER_DAY, sub: d.sub, subs: subsOf(d), mag: d.mag, magTxt: d.magTxt, title: d.title };
  return { ok: true, msg: `Set aside for ${REVIEW_DAYS} days. It comes back sooner if the numbers change a lot.` };
}
function prune(s) { for (const [k, e] of Object.entries(s.decisions || {})) if (!(s.t < e.until)) delete s.decisions[k]; }
// Which open decision an action answers (checked before the action runs).
const ACTS = { rentReview: 'review', repay: 'debt', payoff: 'debt', upperPricing: 'upper', build: 'grow', verticalUpgrade: 'grow' };
export function decisionBefore(sim, a) {
  const key = ACTS[a.type]; if (!key || !sim.s.open) return null;
  const d = managementDecisions(sim).find((x) => x.key === key); if (!d) return null;
  return { key, d, ids: key === 'grow' ? new Set(Object.keys(sim.s.objects)) : null, upper: sim.s.market.upper };
}
export function decisionAfter(sim, pre, a, r) {
  if (!pre || !r || r.ok === false) return;
  const s = sim.s, { key, d } = pre;
  if (key === 'grow' && a.type === 'build' && !Object.keys(s.objects).some((id) => !pre.ids.has(id) && s.objects[id]?.type === 'unit')) return; // only building rentable units counts
  if (key === 'upper' && (a.v || 'same') === (pre.upper || 'same')) return; // choosing the mode already in force is not an answer
  const what = { review: 'Rent review sent', grow: 'Building started', debt: 'Credit line repaid', upper: 'Upstairs pricing changed' }[key];
  prune(s); (s.decisions ||= {})[key] = { st: 'done', t: s.t, day: sim.day, until: s.t + REVIEW_DAYS * MIN_PER_DAY, sub: d.sub, subs: subsOf(d), mag: d.mag, magTxt: d.magTxt, title: d.title, what };
}
// Monthly review: how many decisions are open, and how many are new since the last review.
export function decisionDigest(sim) {
  const s = sim.s, open = managementDecisions(sim), ids = open.map((d) => `${d.key}|${d.sub}`);
  const prev = new Set(s.mkt.decSeen || []);
  s.mkt.decSeen = ids;
  return { open: open.length, fresh: ids.filter((x) => !prev.has(x)).length };
}

// ------------------------------------------------------------------ C: market demand, explained
export function demandNote(sim) {
  const s = sim.s; if (!sim.pressureOn()) return null;
  if (s.scenario) return 'Scenario market: shopper numbers follow this scenario\'s own setting, the seasons, competitors, your reputation and advertising.';
  const f = sim.settledDemand(), M = MARKETS[s.market.id];
  if (!(f < 1)) return null;
  const maple = s.market.id === 'maple';
  return `${maple ? (s.mode === 'tutorial' ? 'Maple Street' : 'Local') : M.name} demand has settled: the street now sends about ${pctTxt(f)} of the shoppers it did while the opening backlog lasted.` +
    ' This is the normal level for this market, not a fault. Seasons, a strong reputation and advertising raise it; competitors and weak reviews lower it.';
}

// ------------------------------------------------------------------ E: the Owner's standing answer to move-outs
export const MOVEOUT_RULES = {
  ask: { label: 'Ask me each time', text: 'Every move-out request waits for your answer, and holds time until you answer.' },
  vacancy: { label: 'Keep tenants when I have vacancy', text: 'Offer 10% off to stay when that size has empty units; otherwise explain the move-out steps. Answered at once, without holding time.' },
  steps: { label: 'Let them go', text: 'Explain the move-out steps. A vacancy re-lets at today\'s asking rent. Answered at once, without holding time.' },
};
export const moveoutRule = (s) => (s.policies && MOVEOUT_RULES[s.policies.moveoutRule] ? s.policies.moveoutRule : 'ask');
// The answer index the standing rule gives a move-out request, or null to leave it with the Owner.
export function standingMoveoutAnswer(sim, c) {
  const s = sim.s, rule = moveoutRule(s);
  if (rule === 'ask' || !String(c.key || '').startsWith('mo') || c.ownerReview || s.policies.manualRequests) return null;
  const iRetain = c.actions?.findIndex((a) => a.action?.op === 'retain'), iSteps = c.actions?.findIndex((a) => a.action?.op === 'moveoutOk');
  if (iSteps < 0) return null;
  const tn = s.tenants[c.actions[iRetain >= 0 ? iRetain : iSteps]?.action?.tenant];
  if (rule === 'steps' || iRetain < 0 || sim.requestActionDisabled(c.actions[iRetain]) || !tn || tn.retainTried) return iSteps; // one offer per tenant
  const u = s.objects[c.obj]; if (!u) return iSteps;
  const vacant = sim.objs('unit').some((x) => x.cstate === 'operating' && x.size === u.size && x.id !== u.id && !x.lease && x.commercial !== 'reserved');
  return vacant ? iRetain : iSteps;
}
// Sizing questions at the counter ("Is a 10x10 enough for a two-bedroom?") hold time the same way.
export const SIZE_RULES = {
  ask: { label: 'Ask me each time', text: 'Each sizing question waits for your answer, and holds time until you answer.' },
  advise: { label: 'Recommend the size they need', text: 'A shopper storing a two-bedroom home is told a ready 10x20 fits. Answered at once, without holding time.' },
};
export const sizeRule = (s) => (s.policies && SIZE_RULES[s.policies.sizeRule] ? s.policies.sizeRule : 'ask');
export function standingAnswer(sim, c) {
  const key = String(c.key || '');
  if (key.startsWith('mo')) return standingMoveoutAnswer(sim, c);
  if (key.startsWith('size') && sizeRule(sim.s) === 'advise' && !sim.s.policies.manualRequests) { const i = c.actions?.findIndex((a) => a.action?.op === 'sizeUp'); return i >= 0 ? i : null; }
  return null;
}
// What the Owner needs to decide a move-out well: is that size easy to re-let?
export function moveoutContext(sim, c) {
  const s = sim.s, u = s.objects[c.obj]; if (!u || u.type !== 'unit') return '';
  const same = sim.objs('unit').filter((x) => x.cstate === 'operating' && x.size === u.size && x.id !== u.id);
  const vac = same.filter((x) => !x.lease && x.commercial !== 'reserved').length, want = turnedAway(sim, 30)[u.size] || 0;
  const L = u.lease && s.leases[u.lease], ask = sim.askFor(u);
  const rentLine = L ? ` They pay ${money(L.rent)}; a new tenant would pay ${money(ask)}.` : '';
  return vac ? `${plural(vac, `other ${u.size}`)} already empty.${rentLine}` : `No other ${u.size} is empty${want ? ` and ${plural(want, 'shopper')} ${want === 1 ? 'was' : 'were'} turned away for one this month` : ''}.${rentLine}`;
}
