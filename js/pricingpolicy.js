// PX-02D3 Strategic pricing and operating policies.
// A property-level pricing posture (Fill, Balanced, Premium) for new-tenant asking rents, and a standing
// existing-tenant rent review instruction (Hold, Gentle, Market-aligned, Growth) carried out by an actual,
// available Manager through the existing monthly managerTick cadence and admin ledger.
// - No new economic coefficient: decisions only set the same per-product asking rents and per-lease rent
//   notices the player can already set by hand. Shopper response, satisfaction and departure pressure stay
//   the existing simulation.
// - Opt-in only. A property without s.pp behaves exactly as before (no state, no RNG, no work).
// - Everything here is deterministic and consumes no random numbers.
import { rentPromise } from './longevity.js';
import { houseBlocks } from './houserules.js';
import { MIN_PER_DAY } from './data.js';
import { careerEligibility } from './career.js';
import { rollingShopperPeriod } from './reporting.js';
import { pendingAdmin, closePendingAdmin, asActor, ADMIN_MINUTES } from './adminwork.js';
import { availableDelegate } from './delegation.js';

const pkey = (size, env) => `${size}|${env}`;
const ceil5 = (v) => Math.ceil(v / 5) * 5, floor5 = (v) => Math.floor(v / 5) * 5, round5 = (v) => Math.round(v / 5) * 5;
const RATE_MIN = 10, RATE_MAX = 2000; // act_setRent bounds
export const STEP = 0.03, FULL = 0.92, WEAK = 0.75, QUALITY_FLOOR = 0.62, HIST_MAX = 60;

// Initial experimental settings (DEVELOPMENT_SPEC D3-01). Bounds are fractions of the current market rent.
export const STRATEGIES = {
  manual: { label: 'Manual', short: 'Existing controls', text: 'You set each asking rent. A Manager’s existing monthly band review (raise 3% at 92% leased, lower 3% under 75%, within 80–130% of market) runs only if you leave it on.' },
  fill: { label: 'Fill', lo: 0.90, hi: 0.95, short: 'Lease up vacant units', text: 'Price ready vacancies at 90–95% of market to lease them faster. Only cuts where ready units sit empty and shoppers are actually coming; never cuts for units that are not rent-ready or for access or service problems.' },
  balanced: { label: 'Balanced', lo: 0.90, hi: 1.10, short: 'Follow occupancy', text: 'Raise 3% when 92% or more is leased, lower 3% under 75% when ready units sit empty and shoppers are coming, within 90–110% of market.' },
  premium: { label: 'Premium', lo: 1.00, hi: 1.10, short: 'Earn more per unit', text: 'Hold at or above market (up to 110%) while 92% or more is leased, service and access are healthy and leases are still being signed. If demand weakens it steps back toward market rather than raising.' },
};
export const STRATEGY_IDS = Object.keys(STRATEGIES);
// Existing-tenant review instructions (D3-02). target: fraction of market, never above the asking rent.
export const REVIEW_POLICIES = {
  off: { label: 'Manual only', text: 'No standing instruction. Use the +5% / +10% review buttons yourself.' },
  hold: { label: 'Hold', text: 'The Manager sends no new rent notices. Notices already sent stay scheduled.' },
  gentle: { label: 'Gentle', target: 0.90, cap: 0.05, wait: 270, text: 'Up to 5%, toward 90% of market, only after 270 days since move-in or the last increase.' },
  market: { label: 'Market-aligned', target: 0.95, cap: 0.05, wait: 180, text: 'Up to 5%, toward 95% of market, after 180 days.' },
  growth: { label: 'Growth', target: 1.00, cap: 0.10, wait: 180, text: 'Up to 10%, toward market rent, after 180 days.' },
};
export const REVIEW_IDS = Object.keys(REVIEW_POLICIES);
const TOT_KEYS = ['ask', 'notice', 'noticeOwner', 'effective', 'effectiveDelta', 'canceled', 'expired', 'retainOk', 'retainNo', 'leaving', 'leavingPrice', 'moveout'];

// ---------------------------------------------------------------- scope and state
// Career-participating business properties only (custom business starts, graduated tutorial career and
// acquired properties). Authored scenarios, the unfinished tutorial, Free Build/creative, sandbox goals and
// Designer playtests keep existing behavior and never show these controls.
export function policyScope(sim) {
  const s = sim.s;
  if (sim.unlimited()) return { ok: false, why: 'Free Build and creative lots keep manual pricing.' };
  if (s.sb && s.sb.goal) return { ok: false, why: 'Sandbox goals keep their own rules.' };
  const e = careerEligibility(s);
  return e.eligible ? { ok: true, why: '' } : { ok: false, why: e.reason };
}
const num = (v, d) => (Number.isFinite(v) ? v : d);
// Load-time defaults: anything missing or invalid falls back to the safe, inactive setting.
export function normalizePP(state) {
  const P = state.pp;
  if (!P || typeof P !== 'object' || Array.isArray(P)) { delete state.pp; return; }
  P.v = 1;
  if (!STRATEGY_IDS.includes(P.mode)) P.mode = 'manual';
  P.delegated = P.mode !== 'manual' && P.delegated === true;
  if (!REVIEW_IDS.includes(P.review)) P.review = 'off';
  const holds = {}; if (P.holds && typeof P.holds === 'object') for (const [k, v] of Object.entries(P.holds)) if (v === true && typeof k === 'string' && /^[^|]+\|(std|climate)$/.test(k)) holds[k] = true;
  P.holds = holds;
  P.since = Number.isInteger(P.since) ? P.since : 1;
  P.tot ||= {}; for (const k of TOT_KEYS) P.tot[k] = Math.max(0, num(P.tot[k], 0));
  P.hist = Array.isArray(P.hist) ? P.hist.filter(h => h && typeof h === 'object' && Number.isInteger(h.d) && typeof h.k === 'string').slice(-HIST_MAX) : [];
  for (const k of ['price', 'rev', 'cur']) if (P[k] != null && (typeof P[k] !== 'object' || !Number.isInteger(P[k].day))) P[k] = null;
  if (P.cur && !(Array.isArray(P.cur.ids) && P.cur.ids.every(Number.isFinite))) P.cur = null;
  P.revDue = Number.isInteger(P.revDue) ? P.revDue : null;
}
export function ensurePP(sim) {
  const s = sim.s;
  if (!s.pp) s.pp = { v: 1, since: sim.day, mode: 'manual', delegated: false, holds: {}, review: 'off', price: null, rev: null, cur: null, revDue: null, tot: Object.fromEntries(TOT_KEYS.map(k => [k, 0])), hist: [] };
  return s.pp;
}
// Active strategy (pricing posture other than Manual) on an in-scope property, or null.
export function activeStrategy(sim) {
  const P = sim.s.pp; return P && P.mode !== 'manual' && policyScope(sim).ok ? P : null;
}
// Whether a Manager band review should run this hour: legacy toggle, or the delegated strategy.
export function bandsOn(sim) {
  const P = activeStrategy(sim); return P ? P.delegated : sim.s.policies.managerBands !== false;
}

// ---------------------------------------------------------------- observed outcomes (only after opt-in)
// Records actual, authoritative events once. Nothing is inferred: no avoided churn, no causes.
export function ppNote(sim, k, extra = {}) {
  const P = sim.s.pp; if (!P) return;
  P.tot[k] = (P.tot[k] || 0) + 1;
  if (k === 'effective' && Number.isFinite(extra.v)) P.tot.effectiveDelta += extra.v;
  P.hist.push({ d: sim.day, k, ...extra }); if (P.hist.length > HIST_MAX) P.hist.splice(0, P.hist.length - HIST_MAX);
}

// ---------------------------------------------------------------- property facts per product
const unitStateOf = (u) => (u.lease ? 'leased' : u.blocked ? 'blocked' : u.commercial === 'ready' ? 'ready' : 'prep');
// Operating problems a price cannot fix (D2 uses the same 62% line). Security is a facility feature that a
// typical starter yard sits near 50% on; in the PX-02D3 company runs it froze Fill and Premium permanently,
// so it is shown in Prices evidence but does not block a posture.
export function qualityIssues(sim) {
  const e = sim.s.exp || {}, out = [];
  for (const [k, label] of [['access', 'access'], ['service', 'service'], ['cleanliness', 'cleanliness']]) if (Number.isFinite(e[k]) && e[k] < QUALITY_FLOOR) out.push(`${label} ${Math.round(e[k] * 100)}%`);
  return out;
}
export function productFacts(sim) {
  const s = sim.s, period = rollingShopperPeriod(sim.day, 30), rows = new Map(), turned = {};
  for (const x of (s.mkt && s.mkt.lostLog) || []) if (x.d >= period.start && x.d <= period.end && (x.r === 'price' || x.r === 'competitor')) turned[x.sz] = (turned[x.sz] || 0) + 1;
  for (const u of Object.values(s.objects)) {
    if (u.type !== 'unit' || u.cstate !== 'operating') continue;
    const k = pkey(u.size, u.env);
    if (!rows.has(k)) rows.set(k, { k, size: u.size, env: u.env, n: 0, leased: 0, ready: 0, blocked: 0, prep: 0, signed: 0, turned: turned[u.size] || 0 });
    const r = rows.get(k); r.n++; r[unitStateOf(u)]++;
    const L = u.lease && s.leases[u.lease];
    if (L && L.unit === u.id && Number.isInteger(L.start) && L.start >= period.start && L.start <= period.end) r.signed++;
  }
  for (const r of rows.values()) {
    r.ask = s.market.ask[r.k]; r.mk = Math.round(sim.marketRent({ size: r.size, env: r.env }));
    r.occ = r.n ? r.leased / r.n : 0;
  }
  return { period, rows: [...rows.values()].filter(r => Number.isFinite(r.ask)) };
}

// ---------------------------------------------------------------- new-tenant strategy decision
// A bounded step toward the target, never past it, at least $5, the existing 3%-to-nearest-$5 step.
function stepToward(cur, target, dir) {
  let nv = dir > 0 ? Math.max(round5(cur * (1 + STEP)), cur + 5) : Math.min(round5(cur * (1 - STEP)), cur - 5);
  nv = dir > 0 ? Math.min(nv, target) : Math.max(nv, target);
  nv = Math.min(RATE_MAX, Math.max(RATE_MIN, Math.round(nv)));
  return dir > 0 ? (nv > cur ? nv : cur) : (nv < cur ? nv : cur);
}
export function strategyBounds(mode, mk) {
  const S = STRATEGIES[mode]; if (!S || S.lo == null) return null;
  const lo = Math.max(RATE_MIN, ceil5(mk * S.lo)), hi = Math.max(lo, Math.min(RATE_MAX, floor5(mk * S.hi)));
  return { lo, hi };
}
export function decideProduct(sim, r, mode, { quality = qualityIssues(sim), held = !!sim.s.pp?.holds?.[r.k] } = {}) {
  const cur = r.ask, B = strategyBounds(mode, r.mk);
  const out = (nv, reason) => ({ k: r.k, size: r.size, env: r.env, from: cur, to: nv, dir: Math.sign(nv - cur), reason, lo: B?.lo ?? null, hi: B?.hi ?? null, mk: r.mk });
  if (!B) return out(cur, 'Manual pricing.');
  if (held) return out(cur, 'Held at your price.');
  if (r.n < 2) return out(cur, 'Fewer than 2 operating units: too few to judge.');
  const pctL = `${r.leased}/${r.n} leased`, q = quality.length ? quality.join(', ') : '';
  const evidence = r.signed + r.turned;
  const sample = `${r.signed} signed and still renting, ${r.turned} ${r.size} shoppers turned down the price in 30 days`;
  const notReady = r.blocked + r.prep;
  const noReadyWhy = notReady ? `${pctL}; ${notReady} vacant unit${notReady > 1 ? 's are' : ' is'} not rent-ready. Prepare ${notReady > 1 ? 'them' : 'it'}; a lower price will not fill ${notReady > 1 ? 'them' : 'it'}.` : `${pctL}; no rent-ready vacancy.`;
  if (mode === 'fill') {
    if (r.occ >= FULL || !r.ready) {
      if (r.occ >= FULL && cur < B.hi && !q) return out(stepToward(cur, B.hi, 1), `${pctL}: nothing left to fill, so the price steps up within the Fill range.`);
      return out(cur, !r.ready ? noReadyWhy : cur > B.hi ? `${pctL}: nearly full, so no cut is needed.` : `${pctL}: within Fill range.`);
    }
    if (q) return out(cur, `${r.ready} ready, but ${q}. Fix that first; a lower price does not fix it.`);
    if (cur > B.hi) {
      if (!evidence) return out(cur, `${r.ready} ready, but no ${r.size} shoppers in 30 days. A cut may go unseen; advertising reaches more shoppers.`);
      return out(stepToward(cur, B.hi, -1), `${r.ready} ready to rent; ${sample}. Stepping toward ${Math.round(STRATEGIES.fill.hi * 100)}% of market.`);
    }
    if (cur < B.lo) return out(stepToward(cur, B.lo, 1), `Below the Fill range (${Math.round(STRATEGIES.fill.lo * 100)}% of market).`);
    return out(cur, `${r.ready} ready; already in the Fill range. Leasing takes time.`);
  }
  if (mode === 'balanced') {
    if (r.occ >= FULL) {
      if (cur >= B.hi) return out(cur, `${pctL}: at the top of the Balanced range.`);
      return out(stepToward(cur, B.hi, 1), `${pctL} (92% or more): raise 3%.`);
    }
    if (r.occ < WEAK) {
      if (!r.ready) return out(cur, noReadyWhy);
      if (q) return out(cur, `${pctL}, but ${q}. Fix that first; a lower price does not fix it.`);
      if (!evidence) return out(cur, `${pctL}, but no ${r.size} shoppers in 30 days. A cut may go unseen.`);
      if (cur <= B.lo) return out(cur, `${pctL}: at the bottom of the Balanced range.`);
      return out(stepToward(cur, B.lo, -1), `${pctL} (under 75%) with ${r.ready} ready; ${sample}: lower 3%.`);
    }
    if (cur < B.lo) return out(stepToward(cur, B.lo, 1), 'Below the Balanced range (90% of market).');
    return out(cur, `${pctL}: between 75% and 92%, no change.`);
  }
  // premium
  if (r.occ >= FULL) {
    if (q) return out(cur, `${pctL}, but ${q}. Premium waits until that is fixed.`);
    if (!r.signed && r.ready) return out(cur, `${pctL}, but no lease signed at this price in 30 days. Holding.`);
    if (cur >= B.hi) return out(cur, `${pctL}: at the top of the Premium range (110% of market).`);
    return out(stepToward(cur, B.hi, 1), `${pctL}${r.signed ? `, ${r.signed} recent lease${r.signed > 1 ? 's' : ''}` : ''}: raise 3% within the Premium range.`);
  }
  if (r.occ < WEAK && r.ready) {
    if (cur > B.lo) return out(stepToward(cur, B.lo, -1), `${pctL} with ${r.ready} ready: the premium is not holding. Stepping back toward market.`);
    return out(cur, `${pctL}: at market with weak demand. Consider Balanced or Fill for this property.`);
  }
  if (cur < B.lo && r.occ >= WEAK && !q) return out(stepToward(cur, B.lo, 1), 'Below market: Premium steps up toward market.');
  return out(cur, `${pctL}: holding.`);
}
export function strategyPlan(sim, mode) {
  const F = productFacts(sim), quality = qualityIssues(sim);
  const rows = F.rows.map(r => ({ ...r, d: decideProduct(sim, r, mode, { quality }) }));
  return { mode, period: F.period, quality, rows, changes: rows.filter(r => r.d.dir !== 0).map(r => ({ k: r.k, from: r.d.from, to: r.d.to })) };
}
// The one recommended move for the strategy card (or an honest no-action explanation).
export function recommendation(sim, mode) {
  const P = strategyPlan(sim, mode);
  if (P.changes.length) {
    const c = P.rows.find(r => r.d.dir !== 0);
    return { plan: P, text: `${P.changes.length} price change${P.changes.length > 1 ? 's' : ''}, e.g. ${label(c)} ${money(c.d.from)} → ${money(c.d.to)}: ${c.d.reason}` };
  }
  const why = P.rows.find(r => r.n >= 2)?.d.reason || 'No product has 2 or more operating units yet.';
  return { plan: P, text: `No price change now. ${why}` };
}
const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
export const label = (r) => `${r.size}${r.env === 'climate' ? ' climate' : ''}`;

// Monthly Manager band review for a delegated strategy: called by managerTick's existing band loop.
export function delegatedBand(sim, k, v) {
  const F = productFacts(sim).rows.find(r => r.k === k);
  if (!F) return { nv: sim.s.market.ask[k], reason: 'No operating units.' };
  const d = decideProduct(sim, F, sim.s.pp.mode);
  return { nv: d.to, reason: d.reason };
}

// ---------------------------------------------------------------- existing-tenant review
// Eligibility and the per-lease proposal for a standing policy. The 180-day guard, current status, pending
// notice, hold and below-asking checks are the same as rentReviewCands.
export function leaseProposal(sim, L, policy) {
  const s = sim.s, P = REVIEW_POLICIES[policy], u = L && s.objects[L.unit], tn = L && s.tenants[L.tenant];
  const skip = (why) => ({ ok: false, why, L });
  if (!P || P.cap == null) return skip('No standing review.');
  if (!u || u.type !== 'unit' || u.lease !== L.id) return skip('Unit record does not match');
  if (!tn || tn.lease !== L.id) return skip('Tenant record does not match');
  if (L.status !== 'current') return skip('Behind on rent');
  if (tn.leaving) return skip('Moving out');
  if (L.rentNotice) return skip('Notice already pending');
  if (L.holdUntil && L.holdUntil > s.t) return skip('Rate held');
  const since = Math.max(L.start != null ? (L.start - 1) * MIN_PER_DAY : -1e9, L.incT ?? -1e9);
  if (s.t - since < 180 * MIN_PER_DAY) return skip('Under 180 days since move-in or last increase');
  if (s.t - since < P.wait * MIN_PER_DAY) return skip(`Under ${P.wait} days since move-in or last increase`);
  const k = pkey(u.size, u.env), ask = sim.askFor(u); // GP-11 D: upstairs leases cap at the upstairs asking rent
  if (!Number.isFinite(ask) || !(L.rent < ask)) return skip('Already at or above new-tenant rent');
  const mk = sim.marketRent(u), target = Math.min(Math.floor(mk * P.target), ask), capped = Math.floor(L.rent * (1 + P.cap));
  const nr = Math.min(capped, target);
  if (!(nr > L.rent)) return skip('Already at the policy target');
  return { ok: true, L, k, nr, pct: (nr - L.rent) / L.rent, unit: u };
}
export function reviewPreview(sim, policy) {
  const leases = Object.values(sim.s.leases).sort((a, b) => a.id - b.id), ok = [], skipped = {};
  for (const L of leases) { const p = leaseProposal(sim, L, policy); if (p.ok) ok.push(p); else skipped[p.why] = (skipped[p.why] || 0) + 1; }
  const days = ok.map(p => sim.noticeEffectiveDay(p.L));
  return { policy, n: ok.length, delta: ok.reduce((a, p) => a + p.nr - p.L.rent, 0), ok, skipped, first: days.length ? Math.min(...days) : null, last: days.length ? Math.max(...days) : null, total: leases.length };
}
// Monthly delegated review, from managerTick (office hours, Manager employed). One bounded period at a
// time; every notice is re-evaluated just before issue and charged to the available Manager.
export function policyReviewTick(sim) {
  const s = sim.s, P = s.pp; if (!P) return;
  const R = REVIEW_POLICIES[P.review], day = sim.day, h = Math.floor(sim.hour);
  const closeCur = (why) => { if (P.cur) { closePendingAdmin(sim, P.cur.key); const { ids, ...rest } = P.cur; P.rev = { ...rest, n: ids.length, end: why, endDay: day }; P.cur = null; } };
  if (R.cap == null || !policyScope(sim).ok) { closeCur(R.cap == null ? 'Policy off' : 'Out of scope'); return; }
  if (houseBlocks(sim, { type: 'rentReview' })) { closeCur('House rule'); return; }
  if (rentPromise(sim)) { closeCur('Rent promise'); return; } // a promise to tenants outranks the standing instruction
  if (h === 9 && day % 30 === 0 && P.revDue !== day) {
    P.revDue = day;
    if (P.cur) closeCur('Next monthly review started');
    const ids = Object.values(s.leases).map(L => L.id).sort((a, b) => a - b);
    P.cur = { day, key: `tenantreview:${day}`, policy: P.review, ids, at: 0, issued: 0, delta: 0, skipped: {}, waiting: false };
  }
  const C = P.cur; if (!C) return;
  if (C.policy !== P.review) { closeCur('Policy changed'); return; }
  while (C.at < C.ids.length) {
    const L = s.leases[C.ids[C.at]];
    const p = L ? leaseProposal(sim, L, P.review) : { ok: false, why: 'Lease ended' };
    if (!p.ok) { C.skipped[p.why] = (C.skipped[p.why] || 0) + 1; C.at++; continue; }
    const worker = availableDelegate(sim, 'manager', ADMIN_MINUTES.rentnotice);
    if (!worker) { C.waiting = true; pendingAdmin(sim, C.key, 'tenantreview', 'tenants', 'Tenant rent review'); return; }
    asActor(sim, worker, () => sim.issueRentNotice(p.L, p.nr, p.pct, { by: 'policy' }));
    C.issued++; C.delta += p.nr - p.L.rent; C.at++;
    ppNote(sim, 'notice', { l: p.L.id, u: p.unit.num ?? p.unit.id, v: p.nr - p.L.rent, p: Math.round(p.pct * 1000) / 10 });
  }
  closeCur('Done');
}

// ---------------------------------------------------------------- read-only summary (cards, Portfolio)
// Who controls pricing and reviews, what the last reviews did and what actually happened since tracking
// began. Counts are completed events only; nothing before opt-in is recorded (shown as "not recorded").
export function policySummary(sim) {
  const s = sim.s, P = s.pp, scope = policyScope(sim), mgr = s.staff.some(x => x.role === 'manager');
  const mode = P?.mode || 'manual', review = P?.review || 'off';
  const pendingBand = Object.values(s.adminWork?.recs || {}).filter(r => r.kind === 'band' && r.state === 'pending').length;
  const control = mode === 'manual' ? (mgr && s.policies.managerBands !== false ? 'Manual · Manager band review on' : 'Manual')
    : P.delegated ? (mgr ? 'Manager reviews monthly' : 'Waiting: no Manager employed') : 'You apply changes';
  const rev = REVIEW_POLICIES[review];
  const reviewControl = rev.cap == null ? rev.label : mgr ? `${rev.label} · Manager monthly` : `${rev.label} · waiting: no Manager employed`;
  const notices = Object.values(s.leases).filter(L => L.rentNotice);
  const hist = P?.hist || [];
  return { scope, mode, review, control, reviewControl, manager: mgr, pendingBand, waitingReview: !!P?.cur?.waiting,
    since: P?.since ?? null, tot: P?.tot || null, price: P?.price || null, rev: P?.rev || null, cur: P?.cur || null,
    pending: notices.length, pendingDelegated: notices.filter(L => L.rentNotice.by === 'policy').length,
    holds: Object.keys(P?.holds || {}), retention: s.policies.retention !== false, manualRequests: !!s.policies.manualRequests,
    recent: hist.slice(-8).reverse() };
}
export function policyLine(sim) {
  const S = policySummary(sim); if (!S.scope.ok) return '';
  if (!sim.s.pp) return 'Pricing: Manual · reviews manual only';
  return `Pricing: ${STRATEGIES[S.mode].label} (${S.control}) · Reviews: ${S.reviewControl}`;
}
