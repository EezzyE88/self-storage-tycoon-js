// The Art of Longevity: what makes year three different from month three.
// Three slow systems sit on the established simulation and feed each other:
//   the town    changes, and is heard about before it changes (townlife.js)
//   the crew    are people who learn the work and ask for something in return
//   the name    a property earns from how it is actually run, and which decides who comes and who stays
// One optional season plan ties them together. Everything reads real operating records. Nothing here draws the game's
// dice, creates rent or adds a clock; a property without a longevity record (scenarios, the tutorial, older tests)
// behaves exactly as before.
import { MIN_PER_DAY, ROLES } from './data.js';
import { hash, townNow, townEffect, townFor, townSites, chapterAt } from './townlife.js';

export const LG_V = 1, SEASON = 90;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), round = Math.round, money = (v) => '$' + round(v).toLocaleString('en-US'), first = (n) => String(n || '').split(' ')[0];
export const AXES = {
  care: { name: 'Care', title: 'The place that looks after people', does: 'Tenants stay longer.', from: 'tenant satisfaction and how you treat people when it counts' },
  craft: { name: 'Craft', title: 'The best-kept storage in town', does: 'Shoppers accept a slightly higher rent.', from: 'clean, bright, working buildings' },
  value: { name: 'Fair price', title: 'An honest price', does: 'More shoppers come to you first.', from: 'what you charge against the local market' },
};
export const TRAITS = {
  quick: { name: 'Quick hands', text: 'Fits an extra half hour of work into every day.' },
  loyal: { name: 'Here for the long run', text: 'Never leaves over pay.' },
  warm: { name: 'Good with people', text: 'Tenants remember them. Your Care grows faster.' },
  tidy: { name: 'Takes pride in it', text: 'Leaves places better than they found them. Your Craft grows faster.' },
};
export const RANKS = ['', 'New', 'Settled in', 'Skilled', 'Lead'];
const RANK_AT = [0, 0, 24, 80, 190]; // working days of real, recorded work

// ---------------------------------------------------------------- record
export const longevityEligible = (s) => !s.creative && !s.scenario && !(s.mode === 'tutorial' && !s.tut?.done) && !(s.opts && s.opts.competition === false);
export function startLongevity(sim, { name = null, day0 = null } = {}) {
  const s = sim.s; if (s.lg || !longevityEligible(s)) return s.lg || null;
  s.lg = { v: LG_V, day0: day0 ?? sim.day, began: sim.day, town: townFor(name || s.siteName || s.market.id, s.market.id, day0 ?? sim.day), name: { care: 50, craft: 50, value: 50 }, moves: {}, crew: {}, plan: null, offer: null, met: 0, trees: 0, log: [], seen: {} };
  if (s.mode === 'tutorial') { // Maple graduates straight into a first choice, and remembers how it began
    const f = s.tut?.first; if (f) note(sim, 'town', `${f.name} was the first person you rented to.`); if (f?.helped) lift(s.lg, 'care', 3); openOffer(sim);
  }
  return s.lg;
}
const note = (sim, k, text) => { const L = sim.s.lg.log; L.push({ d: sim.day, k, t: text }); if (L.length > 48) { const i = L.findIndex((x) => x.k !== 'year' && x.k !== 'plan'); L.splice(Math.max(0, i), 1); } };

// ---------------------------------------------------------------- effects read by the simulation
const today = (sim) => { const lg = sim.s.lg; if (!lg) return null; const k = sim.day + ':' + Object.keys(lg.moves).length + ':' + lg.town.seed; if (sim._lgK !== k) { sim._lgK = k; sim._lgE = townEffect(lg.town, sim.day, lg.moves); } return sim._lgE; };
export const lgDemand = (sim, size) => { const e = today(sim); return e ? e.demand[size] * (1 + (sim.s.lg.name.value - 50) * 0.003) : 1; };
export const lgClimate = (sim) => today(sim)?.climate || 0;
export const lgStay = (sim) => { const e = today(sim); return e ? e.stay * (1 - (sim.s.lg.name.care - 50) * 0.006) : 1; };
export const lgTolerance = (sim) => sim.s.lg ? 1 + (sim.s.lg.name.craft - 50) * 0.0012 : 1;
export function lgCrewHours(sim, st) { const c = sim.s.lg?.crew[st?.id]; return c ? (c.r - 1) * 0.5 + (c.trait === 'quick' ? 0.5 : 0) : 0; }
export const crewOf = (sim, st) => sim.s.lg?.crew[st?.id] || null;

// ---------------------------------------------------------------- the town: one choice per chapter
// Every choice names its price and its catch. Doing nothing is always allowed and never punished.
// Priced to the property: about four percent of a month's rent.
const reachCost = (sim) => Math.max(80, Math.min(1500, round(sim.rentRoll() * 0.04 / 10) * 10));
const MOVES = {
  boom: (c, cost) => [
    { id: 'early', when: 'rumor', label: 'Get in early', cost, fx: { lift: 2 }, name: { care: 2 }, text: `Welcome packs and a named contact before ${c.name} opens. People remember who came first, so Care rises a little. If it never opens, the money is gone.` },
    { id: 'wait', when: 'now', label: 'Welcome them now', cost, fx: { lift: 1.4 }, text: 'The plan is certain now, but others have introduced themselves too. Less effect than going early.' },
    { id: 'price', when: 'now', label: 'Keep the price where it is', cost: 0, fx: {}, name: { value: 5 }, text: 'Promise no rent increases for existing tenants while it is busy. You give up the easy raise; people notice. Raising anyone breaks the promise.', promise: true },
  ],
  strain: (c, cost) => [
    { id: 'promise', when: 'any', label: 'Freeze rents through it', cost: 0, fx: { stay: 0.72 }, name: { care: 6 }, promise: true, text: 'Tell tenants their rent will not go up until this passes. Far fewer leave. Raising anyone breaks the promise and costs you Care.' },
    { id: 'reach', when: 'now', label: 'Advertise further out', cost, fx: { shield: 0.65 }, text: 'Find customers beyond the slow part of town. Recovers about two thirds of the missing shoppers.' },
  ],
};
export function townView(sim) {
  const lg = sim.s.lg; if (!lg) return []; const units = sim.objs('unit').filter((u) => u.cstate === 'operating');
  return townNow(lg.town, sim.day).map((c) => {
    const mgr = sim.s.staff.find((x) => x.role === 'manager' && (lg.crew[x.id]?.r || 0) >= 2), sizes = Object.entries(c.C.demand).filter(([, v]) => c.C.mood > 0 ? v >= 1.3 : v < 0.8).map(([z]) => z);
    const have = units.filter((u) => sizes.includes(u.size)), vac = have.filter((u) => !u.lease && u.commercial !== 'reserved').length;
    const title = c.phase === 'rumor' ? c.C.rumor(c.name) : c.phase === 'now' ? c.C.now(c.name) : c.C.gone(c.name);
    const sure = c.phase !== 'rumor' ? null : mgr ? (c.real ? `${mgr.name} has asked around: it is going ahead.` : `${mgr.name} has asked around and does not think it will happen.`) : c.C.odds >= 0.9 ? 'Very likely.' : `Likely, but plans like this do fall through.${townSites(sim).some((x) => x && x.k === c.k) ? ' If they break ground across the street, it is real.' : ''}`;
    const here = !c.C || c.phase === 'gone' ? '' : c.C.mood > 0 ? (have.length ? `You have ${have.length} unit${have.length === 1 ? '' : 's'} in those sizes, ${vac} empty.${vac < 2 && c.phase !== 'gone' ? ' With so little room, spending to bring more people here would mostly turn them away.' : ''}` : 'You have no units in those sizes, so these people will rent elsewhere unless you build.') : (() => { const e = units.filter((u) => !u.lease).length; return `You have ${e} empty unit${e === 1 ? '' : 's'} to carry through it.`; })();
    const taken = lg.moves[c.k], opts = c.phase === 'gone' || taken ? [] : MOVES[c.C.mood > 0 ? 'boom' : 'strain'](c, reachCost(sim)).filter((o) => o.when === 'any' || o.when === c.phase);
    return { ...c, title, sure, here, taken, opts, sizes, days: c.phase === 'rumor' ? c.start - sim.day : c.end - sim.day };
  });
}
function townMove(sim, a) {
  const s = sim.s, lg = s.lg, c = townView(sim).find((x) => x.k === a.k), o = c?.opts.find((x) => x.id === a.id); if (!o) return { ok: false, msg: 'That choice has passed.' };
  if (o.cost && !sim.unlimited() && s.cash < o.cost) return { ok: false, msg: `This costs ${money(o.cost)}. You have ${money(s.cash)}.` };
  if (o.cost) sim.money(-o.cost, 'marketing', 'In town - ' + c.name);
  lg.moves[c.k] = { id: o.id, label: o.label, t: s.t, until: c.end, fx: o.fx, ...(o.promise ? { promise: true } : {}), cost: o.cost, name: c.name };
  for (const k in o.name || {}) lift(lg, k, o.name[k]); sim._lgK = null; note(sim, 'town', `${o.label}: ${c.name}.`);
  return { ok: true, msg: o.promise ? 'Promise made. Tenants have been told.' : `${o.label}: done.` };
}
const lift = (lg, k, v) => { lg.name[k] = clamp(round((lg.name[k] + v) * 10) / 10, 0, 100); };
// A promise is kept or broken by what the player actually does with rents.
export function lgRentRaised(sim) {
  const lg = sim.s.lg; if (!lg) return; let broke = null;
  for (const m of Object.values(lg.moves)) if (m.promise && !m.broken && sim.day <= m.until) { m.broken = sim.day; m.fx = {}; broke = m; }
  if (!broke) return; lift(lg, 'care', -14); lift(lg, 'value', -6); sim._lgK = null; note(sim, 'name', 'You raised rents after promising not to. People talked about it.'); sim.emit('lg_promise', { name: broke.name });
}
export const rentPromise = (sim) => { const lg = sim.s.lg; return lg ? Object.values(lg.moves).find((m) => m.promise && !m.broken && sim.day <= m.until) || null : null; };

// ---------------------------------------------------------------- the crew
export function lgShift(sim) { const lg = sim.s.lg; if (lg) for (const st of sim.s.staff) { const c = lg.crew[st.id]; if (c) c.y = st.workUsed || 0; } }
function crewDay(sim) {
  const s = sim.s, lg = s.lg;
  for (const id of Object.keys(lg.crew)) if (!s.staff.some((x) => String(x.id) === id)) { const c = lg.crew[id]; if (c.r >= 3 && !c.gone) note(sim, 'crew', `${c.name} moved on after ${c.n} days.`); delete lg.crew[id]; }
  for (const st of s.staff) {
    if (st.role === 'owner') continue; const T = Object.keys(TRAITS);
    const c = lg.crew[st.id] ||= { name: st.name, r: 1, w: 0, n: 0, trait: T[Math.floor(hash(lg.town.seed, 'trait', st.id) * T.length)] };
    c.n++; const cap = sim.workCapacity(st); c.w = round((c.w + (cap ? clamp((c.y || 0) / cap, 0.35, 1) : 0.7)) * 100) / 100;
    if (c.leave && sim.day >= c.leave) { c.gone = true; note(sim, 'crew', `${c.name} left for a job that paid more.`); sim.emit('lg_left', { name: c.name, role: st.role }); sim.dispatch({ type: 'fire', id: st.id }); delete lg.crew[st.id]; continue; }
    if (c.r < 4 && c.w >= RANK_AT[c.r + 1] && sim.day >= (c.ask || 0) && !s.convos.some((x) => x.key === 'lgc' + st.id)) crewTalk(sim, st, c);
  }
}
export function crewTerms(sim, st, c) { const wage = Math.max(1, round(st.wage * 0.1 * 2) / 2); return { wage, train: 180 + 120 * c.r, next: RANKS[c.r + 1] }; }
function crewTalk(sim, st, c) {
  const q = crewTerms(sim, st, c), R = ROLES[st.role].name.toLowerCase(), cap = sim.workCapacity(st); c.ask = sim.day + 45;
  const gain = cap ? 'Another half hour of work a day' : 'Hears about town plans before they are certain';
  sim.convo({ key: 'lgc' + st.id, who: st.name, sev: 'attention', ttl: 4 * MIN_PER_DAY, def: 2,
    text: `I have been your ${R} for ${c.n} days and I know this place now. I would like to take on more. ${c.r + 1 === 4 ? 'I am ready to lead.' : 'I would like it to count for something.'}`,
    actions: [
      { label: `Raise: +$${q.wage}/day. ${gain}`, action: { type: 'lg', op: 'crew', id: st.id, c: 'raise' } },
      { label: `Pay for training: ${money(q.train)} once. Same skill, may ask again`, action: { type: 'lg', op: 'crew', id: st.id, c: 'train' } },
      { label: 'Not now. They may look elsewhere', action: { type: 'lg', op: 'crew', id: st.id, c: 'no' } }] });
}
function crewAnswer(sim, a) {
  const s = sim.s, lg = s.lg, st = s.staff.find((x) => x.id === a.id), c = lg.crew[a.id]; if (!st || !c || c.r >= 4) return { ok: false, msg: 'They no longer work here.' };
  const q = crewTerms(sim, st, c);
  if (a.c === 'no') { const risk = c.trait === 'loyal' ? 0 : 0.45; if (hash(lg.town.seed, 'leave', st.id, c.r, c.n) < risk) c.leave = sim.day + 9 + Math.floor(hash(st.id, c.n) * 12); return { ok: true, msg: `${st.name} understands. For now.` }; }
  if (a.c === 'train') { if (!sim.unlimited() && s.cash < q.train) return { ok: false, msg: `Training costs ${money(q.train)}.` }; sim.money(-q.train, 'other', `Training - ${st.name}`); c.ask = sim.day + 75; c.w = Math.min(c.w, RANK_AT[c.r + 1]); }
  else st.wage = round((st.wage + q.wage) * 100) / 100;
  c.r++; delete c.leave; lift(lg, 'care', 1); note(sim, 'crew', `${st.name} is now ${c.r === 4 ? 'lead ' + ROLES[st.role].name.toLowerCase() : RANKS[c.r].toLowerCase()}.`); sim.emit('lg_rank', { name: st.name, rank: RANKS[c.r] });
  return { ok: true, msg: `${st.name}: ${RANKS[c.r]}` };
}

// ---------------------------------------------------------------- the name
export function nameEvidence(sim) {
  const s = sim.s, T = Object.values(s.tenants).filter((t) => s.leases[t.lease]), e = s.exp;
  const sat = T.length ? T.reduce((n, t) => n + (t.sat ?? 0.7), 0) / T.length : 0.72;
  let r = 0, n = 0; for (const u of sim.objs('unit')) if (u.cstate === 'operating') { r += sim.askFor(u) / sim.marketRent(u); n++; } for (const L of Object.values(s.leases)) { const u = s.objects[L.unit]; if (u) { r += L.rent / sim.marketRent(u); n++; } }
  const ratio = n ? r / n : 1, kept = (e.cleanliness + e.security + e.convenience) / 3;
  return { sat, kept, ratio, care: clamp(50 + (sat - 0.78) * 260, 5, 95), craft: clamp(50 + (kept - 0.80) * 260, 5, 95), value: clamp(50 + (1 - ratio) * 260, 5, 95) };
}
export function knownFor(lg) { const [k, v] = Object.entries(lg.name).sort((a, b) => b[1] - a[1])[0]; return v >= 62 ? { key: k, ...AXES[k], v } : null; }
function nameDay(sim) { // about four months to turn a name around
  const lg = sim.s.lg, E = nameEvidence(sim), was = knownFor(lg)?.key, has = (t) => Object.values(lg.crew).some((c) => c.trait === t);
  for (const k in AXES) { const gap = E[k] - lg.name[k], boost = gap > 0 && (k === 'care' && has('warm') || k === 'craft' && has('tidy')) ? 1.5 : 1; lg.name[k] = clamp(round((lg.name[k] + clamp(gap * 0.02 * boost, -0.45, 0.45)) * 100) / 100, 0, 100); }
  const now = knownFor(lg); if (now && now.key !== was && lg.known !== now.key) { lg.known = now.key; note(sim, 'name', `Known in town as “${now.title.toLowerCase()}”.`); sim.emit('lg_known', { title: now.title }); }
}

// ---------------------------------------------------------------- the season plan: one promise to yourself
const unitsUp = (sim) => sim.objs('unit').filter((u) => u.cstate === 'operating'), leasedN = (sim) => unitsUp(sim).filter((u) => u.lease).length;
const mean = (sim) => { const e = sim.s.exp; return (e.cleanliness + e.security) / 2; };
export const PLANS = {
  fill: { name: 'Fill the house', reward: { value: 5 }, make: (sim) => { const n = unitsUp(sim).length, l = leasedN(sim), k = Math.max(2, Math.ceil(n * 0.08)); return n - l >= k ? { base: l, target: Math.min(n, l + k) } : null; },
    goal: (p) => `Finish the season with ${p.target} units leased (now ${p.base}).`, catch: 'Lower asking rents fill faster and earn less from every new lease.', now: leasedN, show: (v) => `${v} leased` },
  keep: { name: 'Keep your people', reward: { care: 7 }, make: (sim) => { const l = leasedN(sim); return l >= 10 ? { base: 0, target: Math.max(1, Math.round(l * 90 / 230 * 0.75)), out0: sim.s.lg.outs || 0, less: true } : null; },
    goal: (p) => `Lose no more than ${p.target} tenant${p.target === 1 ? '' : 's'} this season.`, catch: 'Rent increases work against it. So do slow repairs and dark corners.', now: (sim, p) => (sim.s.lg.outs || 0) - p.out0, show: (v) => `${v} left so far` },
  earn: { name: 'Earn more from what you have', reward: { craft: 3 }, make: (sim) => { const r = round(sim.rentRoll()); return r >= 1500 ? { base: r, target: round(r * 1.07 / 10) * 10 } : null; },
    goal: (p) => `Reach ${money(p.target)} a month in lease rent (now ${money(p.base)}).`, catch: 'Every notice risks a goodbye. Filling empty units counts just as much.', now: (sim) => round(sim.rentRoll()), show: (v) => `${money(v)}/mo` },
  shine: { name: 'Best-kept on the road', reward: { craft: 7 }, make: (sim) => { const m = mean(sim); return m < 0.93 ? { base: m, target: Math.min(0.94, round((m + 0.07) * 100) / 100) } : null; },
    goal: (p) => `Bring cleanliness and security to ${round(p.target * 100)}% (now ${round(p.base * 100)}%).`, catch: 'Cameras, lights and cleaning hours cost money before anyone notices.', now: mean, show: (v) => `${round(v * 100)}%` },
  build: { name: 'Build for what is coming', reward: { value: 3, craft: 3 }, make: (sim) => { const c = townView(sim).find((x) => x.C.mood > 0 && x.phase !== 'gone' && x.sizes.length); return c && sim.financialPosition().available > 2000 ? { base: 0, target: 3, sizes: c.sizes, from: sim.s.nextId, why: c.name } : null; },
    goal: (p) => `Open and lease 3 new units (${p.sizes.join(' or ')}) for ${p.why}.`, catch: 'If the plans in town change, you own the units anyway.', now: (sim, p) => unitsUp(sim).filter((u) => u.id >= p.from && p.sizes.includes(u.size) && u.lease).length, show: (v) => `${v} leased` },
  cushion: { name: 'Build a cushion', reward: { value: 2, care: 3 }, make: (sim) => { const need = round(sim.dailyOpex().total * 90 + sim.s.staff.reduce((n, x) => n + x.wage, 0) * 90), c = round(sim.s.cash); return c < need * 2 && need > 500 ? { base: c, target: c + round(need * 0.45 / 50) * 50, debt0: owedNow(sim) } : null; },
    goal: (p) => `Hold ${money(p.target)} in cash with no new borrowing (now ${money(p.base)}).`, catch: 'Money in the bank is not building anything.', now: (sim, p) => owedNow(sim) > p.debt0 + 1 ? 0 : round(sim.s.cash), show: (v) => v ? money(v) : 'New borrowing' },
};
const owedNow = (sim) => (sim.s.loan?.bal || 0) + (sim.s.debt || []).reduce((n, d) => n + d.bal, 0);
export function planOffers(sim) { const o = sim.s.lg?.offer; return o ? o.list.map((x) => ({ ...x, P: PLANS[x.id] })) : []; }
export function planView(sim) {
  const p = sim.s.lg?.plan; if (!p) return null; const P = PLANS[p.id], v = P.now(sim, p), left = Math.max(0, p.end - sim.day);
  const met = p.less ? v <= p.target : v >= p.target, k = p.less ? clamp(1 - v / (p.target + 1), 0, 1) : clamp((v - p.base) / Math.max(1e-6, p.target - p.base), 0, 1); return { ...p, P, v, left, met, k, text: P.goal(p), show: P.show(v) };
}
function openOffer(sim) {
  const lg = sim.s.lg, all = Object.keys(PLANS).map((id) => { const q = PLANS[id].make(sim); return q ? { id, ...q } : null; }).filter(Boolean).filter((x) => x.id !== lg.lastPlan);
  const order = all.map((x) => [(x.id === 'build' ? 0.35 : 0) + hash(lg.town.seed, 'plan', sim.day, x.id), x]).sort((a, b) => b[0] - a[0]).slice(0, 3).map((x) => x[1]);
  if (!order.length) return; lg.offer = { day: sim.day, list: order }; sim.emit('lg_offer', { n: order.length });
}
function planDay(sim) {
  const lg = sim.s.lg, p = lg.plan;
  if (p && sim.day >= p.end) {
    const V = planView(sim), near = !V.met && (p.less ? V.v <= p.target + 1 : V.k >= 0.7); lg.plan = null; lg.lastPlan = p.id; lg.nextOffer = sim.day + 2;
    if (V.met) { lg.met++; lg.trees = Math.min(8, lg.trees + 1); for (const k in V.P.reward) lift(lg, k, V.P.reward[k]); } else if (near) for (const k in V.P.reward) lift(lg, k, V.P.reward[k] * 0.4);
    note(sim, 'plan', `${V.P.name}: ${V.met ? 'done' : near ? 'close' : 'not this time'} (${V.show}).`); lg.result = { id: p.id, met: V.met, near, show: V.show, text: V.text, d: sim.day, tree: V.met }; sim.emit('lg_plan', { name: V.P.name, met: V.met, near });
  }
  if (!lg.plan && !lg.offer && sim.day >= (lg.nextOffer ?? lg.began + 4)) openOffer(sim);
  if (lg.offer && sim.day - lg.offer.day > 25) { lg.offer = null; lg.nextOffer = sim.day + 45; } // running it your own way is fine
}
// ---------------------------------------------------------------- the year
function yearDay(sim) {
  const s = sim.s, lg = s.lg, n = sim.day - lg.began; if (n <= 0 || n % 360) return; const y = n / 360, prev = lg.year || {}, K = knownFor(lg);
  const old = Object.values(s.tenants).filter((t) => s.leases[t.lease] && s.t - t.since >= 360 * MIN_PER_DAY).length, roll = round(sim.rentRoll());
  const Y = { y, d: sim.day, roll, rollPrev: prev.roll ?? null, occ: sim.occupancy().occ, n: sim.occupancy().n, old, met: lg.met, title: K?.title || null, crew: s.staff.filter((x) => (lg.crew[x.id]?.r || 0) >= 3).map((x) => x.name) };
  lg.year = Y; note(sim, 'year', `Year ${y}: ${money(roll)} a month, ${Y.occ} of ${Y.n} leased, ${old} tenant${old === 1 ? '' : 's'} here over a year.`); sim.emit('lg_year', Y);
}
// ---------------------------------------------------------------- once a day, after the established day has run
export function lgDay(sim) {
  const s = sim.s, lg = s.lg; if (!lg) return;
  for (const c of townNow(lg.town, sim.day)) {
    const mark = c.k + c.phase; if (lg.seen[mark]) continue; lg.seen[mark] = sim.day; const C = c.C;
    const title = c.phase === 'rumor' ? C.rumor(c.name) : c.phase === 'now' ? C.now(c.name) : C.gone(c.name); note(sim, 'town', title + '.'); sim.emit('lg_town', { k: c.k, phase: c.phase, title, mood: C.mood });
    const m = lg.moves[c.k]; if (c.phase === 'gone' && m) { m.until = sim.day; sim._lgK = null; }
  }
  crewDay(sim); nameDay(sim); planDay(sim); yearDay(sim);
}
export const lgMovedOut = (sim) => { if (sim.s.lg) sim.s.lg.outs = (sim.s.lg.outs || 0) + 1; };
export function act_longevity(sim, a) {
  const lg = sim.s.lg; if (!lg) return { ok: false, msg: 'Not available here.' };
  if (a.op === 'crew') return crewAnswer(sim, a);
  if (a.op === 'town') return townMove(sim, a);
  if (a.op === 'plan') { const q = lg.offer?.list.find((x) => x.id === a.id); if (!q) return { ok: false, msg: 'That plan is no longer on offer.' }; lg.plan = { ...q, start: sim.day, end: sim.day + SEASON }; lg.offer = null; delete lg.result; return { ok: true, msg: `${PLANS[a.id].name}: 90 days from today` }; }
  if (a.op === 'noplan') { lg.offer = null; lg.nextOffer = sim.day + 45; return { ok: true, msg: 'No plan this season. You will be asked again later.' }; }
  if (a.op === 'dropplan') { if (!lg.plan) return { ok: false }; lg.lastPlan = lg.plan.id; lg.plan = null; lg.nextOffer = sim.day + 30; return { ok: true, msg: 'Plan set aside.' }; }
  return { ok: false };
}
// The county a purchase sits in, before you own it: the same town it will have afterwards.
export const previewTown = (name, market, day) => { const T = townFor(name, market, 1); return { T, now: townNow(T, day), effect: townEffect(T, day) }; };
export { chapterAt };

// Joins the running game: career and business properties live in a town of their own; scenarios and the tutorial never do.
export function installTowns(game) {
  if (!game || game.startTowns) return;
  game.startTowns = () => { (game.company?.props || []).forEach((p, i) => { if (!p.sim.s.lg) startLongevity(p.sim, { name: p.name, day0: i ? 1 : null }); }); };
  // A listing costs what its own town makes it worth, once this company's own town is alive.
  game.townPrices = (out, day) => { if (!game.company?.props[0]?.sim.s.lg) return; for (const o of out) if (o.kind === 'facility') { const t = previewTown(o.fac, 'maple', day), c = t.now.find((x) => x.phase !== 'gone'); o.price *= t.effect.price; if (c) { o.town = (c.phase === 'rumor' ? c.C.rumor(c.name) : c.C.now(c.name)) + (t.effect.price < 0.97 ? '. Sellers there are accepting less.' : t.effect.price > 1.02 ? '. Sellers there want more.' : '.'); o.desc += ' In town: ' + o.town; } } };
}
