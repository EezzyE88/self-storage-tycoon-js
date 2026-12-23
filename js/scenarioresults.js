// PX-02C2: universal scenario results for the classic scenarios (Maple Turnaround, Go Vertical, Climate Boom,
// Ironworks Lofts, Campus Crunch) and Cedar Creek. Kit scenarios keep their own record (scenariokit.js endKit).
// - stampScenarioStart: the run's honest starting cash and a run id, captured once when a scenario is created.
// - ensureScenarioResult: an immutable end-of-run snapshot, captured once at the batch where the run ends.
//   Only the call in which the run ended captures; a save that ended before this build gets no snapshot later.
// - Star criteria (owner-approved Dec 4, 2026): one star for the win plus one per criterion; Cedar Creek is unscored.
// - Per-device records under their own key; the kit records key is untouched.
// Presentation and record-keeping only: no goal, deadline, fail rule, reward or economy changes.
import { isKit, runSeed } from './scenariokit.js';
import { isComeback, comebackProgress } from './comeback.js';
import { deviceStore } from './devicestore.js';

export const RESULT_VERSION = 1;
const money = (v) => (v < 0 ? '-' : '') + '$' + Math.abs(Math.round(v)).toLocaleString('en-US');
const pct = (v) => Math.round(v * 100) + '%';

export function stampScenarioStart(sim) {
  const s = sim?.s, sc = s?.scenario;
  if (!sc || isKit(s) || sc.start || sc.status !== 'active') return;
  sc.start = { cash: Math.round(s.cash), day: sim.day };
  sc.run = runSeed();
}

// ---------------------------------------------------------------- star criteria (classic scored scenarios)
// Each criterion is one existing metric with a printed threshold; the note is written whether earned or not.
const crit = (ok, yes, no) => ({ ok, note: ok ? yes : no });
export const SCORE = {
  turnaround: (sim) => { const nl = sim.financialPosition().netLiquid;
    return [crit(nl >= 7000, `${money(nl)} cash after bills and debt (star: ${money(7000)}, your start, or more).`, `${money(nl)} cash after bills and debt; ${money(7000)} (your start) earns a star.`)]; },
  vertical: (sim) => { const sc = sim.s.scenario; if (sc.hold !== 7) return []; const roll = sim.rentRoll(), c = sim.metric('contrib30');
    return [crit(roll >= 11000, `Monthly lease rent ${money(roll)} (star: ${money(11000)} or more).`, `Monthly lease rent ${money(roll)}; ${money(11000)} earns a star.`),
      crit(c >= 9500, `Rent less operating costs and payroll ${money(c)} over 30 days (star: ${money(9500)} or more).`, `Rent less operating costs and payroll ${money(c)} over 30 days; ${money(9500)} earns a star.`)]; },
  climate: (sim) => { const sc = sim.s.scenario; if (sc.hold !== 7) return []; const roll = sim.rentRoll(), c = sim.metric('contrib30');
    return [crit(roll >= 6200, `Monthly lease rent ${money(roll)} (star: ${money(6200)} or more).`, `Monthly lease rent ${money(roll)}; ${money(6200)} earns a star.`),
      crit(c >= 4750, `Rent less operating costs and payroll ${money(c)} over 30 days (star: ${money(4750)} or more).`, `Rent less operating costs and payroll ${money(c)} over 30 days; ${money(4750)} earns a star.`)]; },
  freightlift: (sim) => { const sc = sim.s.scenario, up = sim.metric('upperRoll'), base = Math.round(sc.upper0 || 0), gain = up - base, op = sim.metric('op30');
    return [crit(gain >= 2500, `Upper-floor rent up ${money(gain)} from your ${money(base)} start (star: up ${money(2500)} or more).`, `Upper-floor rent up ${money(gain)} from your ${money(base)} start; up ${money(2500)} earns a star.`),
      crit(op >= 8500, `Operating result ${money(op)} over 30 days (star: ${money(8500)} or more).`, `Operating result ${money(op)} over 30 days; ${money(8500)} earns a star.`)]; },
  campus: (sim) => { const sc = sim.s.scenario, op = sim.metric('op30');
    return [crit(sc.endDay <= 48, `Finished on Day ${sc.endDay} (star: by Day 48).`, `Finished on Day ${sc.endDay}; by Day 48 earns a star.`),
      crit(op >= 3300, `Operating result ${money(op)} over 30 days (star: ${money(3300)} or more).`, `Operating result ${money(op)} over 30 days; ${money(3300)} earns a star.`)]; },
};
export function scoreCount(id, sc) { if (id === 'comeback') return 0; if (!SCORE[id]) return 0; if ((id === 'vertical' || id === 'climate') && sc && sc.hold !== 7) return 0; return { turnaround: 1 }[id] ?? 2; }

// ---------------------------------------------------------------- snapshot
export function resultCheck(r) {
  const body = ['c' + r.v, r.id, r.won ? 1 : 0, r.day, r.run ?? '', r.stars, r.goals.map((g) => g.met ? 1 : 0).join(''), r.held ?? '', r.cash, r.netLiquid].join('|');
  let h = 2166136261; for (let i = 0; i < body.length; i++) { h ^= body.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16);
}
export function validScenarioResult(r) {
  if (!r || r.v !== RESULT_VERSION || typeof r.id !== 'string' || !Array.isArray(r.goals)) return false;
  if (r.check !== resultCheck(r)) return false;
  if (r.won && r.of && !(r.stars >= 1 && r.stars <= r.of)) return false;
  return true;
}
// Absent optional fields are left out rather than stored as null, so the snapshot is byte-identical after a save/load.
const goalRow = (g, cur, met) => { const o = { k: g.k, label: g.label, v: g.v }; if (g.cmp) o.cmp = g.cmp; if (g.fmt) o.fmt = g.fmt; o.cur = +cur.toFixed(3); o.met = met; return o; };
// `was` is the status before the check that just ran: a snapshot is taken only by the call in which the run ended.
export function ensureScenarioResult(sim, was) {
  const s = sim?.s, sc = s?.scenario;
  if (was !== 'active' || !sc || isKit(s) || sc.result || !['won', 'lost'].includes(sc.status)) return null;
  if (sc.endDay == null || sim.day !== sc.endDay) return null; // ended before this build or earlier: never reconstruct
  const cedar = isComeback(s);
  const fp = sim.financialPosition();
  let goals, restored = null;
  if (cedar) { const p = comebackProgress(sim); restored = p.restored; goals = p.goals.map((g) => goalRow(g, +g.cur, !!g.met)); }
  else goals = sc.goals.map((g) => goalRow(g, +sim.metric(g.k), sim.goalMet(g)));
  const won = sc.status === 'won', criteria = !cedar && won && SCORE[sc.id] ? SCORE[sc.id](sim) : [];
  const of = cedar ? 0 : 1 + scoreCount(sc.id, sc);
  const r = { v: RESULT_VERSION, id: sc.id, family: cedar ? 'cedar' : 'classic', won, why: sc.why || null, day: sc.endDay, deadline: sc.deadline ?? null, run: sc.run ?? null,
    stars: cedar ? 0 : won ? 1 + criteria.filter((c) => c.ok).length : 0, of, notes: criteria.map((c) => c.note), goals,
    startCash: sc.start ? sc.start.cash : cedar && Number.isFinite(sc.cash0) ? sc.cash0 : null,
    cash: Math.round(s.cash), netLiquid: Math.round(cedar && Number.isFinite(sc.endCash) ? sc.endCash : fp.netLiquid),
    occ: +sim.occupancy().pct.toFixed(3), rep: +sim.reputation().toFixed(3), roll: Math.round(sim.rentRoll()),
    held: sc.hold ? sc.held || 0 : null, hold: sc.hold || null, restored, t: s.t };
  r.check = resultCheck(r);
  sc.result = r;
  return r;
}

// ---------------------------------------------------------------- per-device records (classic + Cedar), never required
export const CLASSIC_REC_KEY = 'sst.scenarioRecords.classic.v1';
const SEEN_MAX = 50;
export function readClassicRecords(store = deviceStore()) { try { const o = JSON.parse(store.getItem(CLASSIC_REC_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; } }
export function resultKey(r) { return `${r.id}:${r.run ?? 'x'}:${r.t}`; }
export function recordScenarioResult(r, store = deviceStore()) {
  if (!validScenarioResult(r)) return false;
  try {
    const all = readClassicRecords(store), cur = all[r.id] || { plays: 0, wins: 0, best: 0, bestDay: null, seen: [] };
    if (!Array.isArray(cur.seen)) cur.seen = [];
    const key = resultKey(r); if (cur.seen.includes(key)) return false; // reopen, reload and repeated views count once
    cur.plays++; cur.seen.push(key); if (cur.seen.length > SEEN_MAX) cur.seen.splice(0, cur.seen.length - SEEN_MAX);
    if (r.won) { cur.wins++; if (r.of) cur.best = Math.max(cur.best || 0, r.stars); cur.bestDay = cur.bestDay == null ? r.day : Math.min(cur.bestDay, r.day); }
    all[r.id] = cur; store.setItem(CLASSIC_REC_KEY, JSON.stringify(all)); return true;
  } catch { return false; }
}

// ---------------------------------------------------------------- authored content (titles and loss tips)
export const WIN_TITLE = { turnaround: 'Maple Street pays its way again.', vertical: 'The second floor is earning.', climate: 'The cool rooms are full.',
  freightlift: 'The old lift carried the loft.', campus: 'You rode the rush.', comeback: 'Cedar Creek is back.' };
export const LOSS_TITLE = { turnaround: 'The turnaround ran out of time.', vertical: 'The upstairs never paid off.', climate: 'The climate boom passed you by.',
  freightlift: 'The freight lift won.', campus: 'The rush came and went.' };
export const LOSS_TIP = {
  turnaround: 'Legacy rents are low, and the original units alone, even full at market rent, fall short of the rent goal. Clear the make-ready backlog and the three late accounts and keep reputation up. Then close the rent gap: ask above market rent for new leases in Business › Prices, add units early enough to fill them before Day 150, or both.',
  vertical: 'The goals need upstairs units leased, a short average elevator wait for passengers over the last three days and a positive 30-day result, held for seven mornings. Fit out the second floor early so the 30-day result has time to build, and keep the lift working.',
  climate: 'Climate tenants judge the cooling: keep HVAC capacity and power ahead of the units you add, and fill climate units early enough for 30 days of rent to count before the deadline.',
  freightlift: 'The lift is the binding constraint: keep it maintained and repaired fast, because ten mornings out of service ends the run. Upper-floor rent only grows if the empty rows are fitted out and leased.',
  campus: 'The graduation clean-outs have to be finished before the short fall rush. Bring on help for the wave, let it go when the work is done, and have units ready while shoppers are around.',
};

// ---------------------------------------------------------------- record line text (kit menu wording)
export function recordLine(rec, of = 3, cedar = false) {
  if (!rec || !rec.plays) return '';
  if (cedar) return `Rescued · ${rec.plays} run${rec.plays > 1 ? 's' : ''}`;
  if (!rec.wins) return `${rec.plays} run${rec.plays > 1 ? 's' : ''}, no win yet`;
  return `Best ${rec.best || 1} of ${of} stars · ${rec.wins} win${rec.wins > 1 ? 's' : ''} in ${rec.plays} run${rec.plays > 1 ? 's' : ''}${rec.bestDay ? ` · fastest Day ${rec.bestDay}` : ''}`;
}
export { money as fmtMoney, pct as fmtPct };
// GP-09 U3 (playtest CH1): an unmet goal never displays as its own target. When whole-number rounding would show
// the target (91.7% as "92%", $3,549.60 as "$3,550"), show one decimal place or cents, rounded down.
export function unmetText(g, text) {
  const v = g.cur, t = g.v;
  if (g.met || !Number.isFinite(v) || !Number.isFinite(t) || g.cmp === '<') return text;
  if (g.fmt === 'pct' && Math.round(v * 100) >= Math.round(t * 100)) return (Math.floor(v * 1000) / 10).toFixed(1) + '%';
  if (g.fmt === 'money' && v !== -1 && Math.round(v) >= Math.round(t)) return (v < 0 ? '-' : '') + '$' + (Math.floor(Math.abs(v) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if ((g.fmt === 'n' || !g.fmt) && Math.round(v) >= t) return (Math.floor(v * 10) / 10).toFixed(1);
  return text;
}
