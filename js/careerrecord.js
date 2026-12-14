// GP-MILESTONE-01 career recognition: one immutable record per genuinely earned operator career tier,
// including the Magnate Summit (tier 5). Acknowledgement only. It reads progression data that already exists
// (portfolioCareer, property sims, milestones, monthly reports, company goals) and writes nothing but its own
// record on the company's starting property (props[0], which can never be sold). It never changes cash, the
// ledger, RNG, tiers, perks, goals or any simulation rule, and it grants nothing.
import { TIERS } from './data.js';

export const CAREER_RECORD_V = 1;
const LIST = 6; // accomplishments listed per moment (phone-sized)

const rootOf = (company) => company?.props?.[0]?.sim?.s || null;
// Free Build and Creative lots grant construction without cost, so their tiers are not recognized as earned.
export function recognitionAllowed(s) { return !!s && !s.creative && !s.sb?.unlimited; }
// A save code is user-supplied: a record that is not the expected shape is ignored (and replaced on the next crossing).
const validEntry = (e) => !!e && typeof e === 'object' && Number.isInteger(e.tier) && e.tier >= 2 && e.tier <= TIERS.length;
const validRecord = (r) => !!r && typeof r === 'object' && Array.isArray(r.entries) && r.entries.every(validEntry);
export function careerRecord(company) { const r = rootOf(company)?.careerRecord; return validRecord(r) ? r : null; }
const ensure = (root) => validRecord(root.careerRecord) ? root.careerRecord : (root.careerRecord = { v: CAREER_RECORD_V, entries: [] });
const tierName = (n) => TIERS[n - 1]?.name || 'Tier ' + n;

// Company figures right now, from existing state only.
function standing(company, info) {
  const props = company.props.map(({ name, sim }) => {
    const o = sim.occupancy();
    return { name: name || 'Property', units: o.n, leased: o.occ };
  });
  const sims = company.props.map((p) => p.sim);
  return {
    roll: Math.round(info.roll * 100) / 100, n: info.n, props,
    cash: Math.round(sims.reduce((a, sim) => a + sim.s.cash, 0)),
    leases: props.reduce((a, p) => a + p.leased, 0), units: props.reduce((a, p) => a + p.units, 0),
  };
}

// What the company achieved since the previous recognized tier (or since founding), from records that already exist.
function accomplishments(company, sinceT, sinceDay) {
  const ms = new Map();
  company.props.forEach(({ name, sim }) => {
    for (const [k, t] of Object.entries(sim.s.milestones || {})) {
      if (typeof t !== 'number' || t <= sinceT || k.startsWith('scenario_')) continue;
      const cur = ms.get(k);
      if (!cur || t < cur.t) ms.set(k, { k, t, prop: name || 'Property' });
    }
  });
  const milestones = [...ms.values()].sort((a, b) => a.t - b.t).slice(0, LIST);
  const acquired = company.props.slice(1).map(({ name, sim }) => ({ name: name || 'Property', day: sim.s.propertyInvestment?.day ?? null }))
    .filter((p) => p.day != null && p.day > sinceDay).slice(0, LIST);
  const goalsState = rootOf(company)?.companyGoals;
  const goals = goalsState ? Object.entries(goalsState.earned || {}).filter(([, d]) => typeof d === 'number' && d > sinceDay)
    .sort((a, b) => a[1] - b[1]).slice(0, LIST).map(([id, day]) => ({ id, day })) : [];
  const grades = company.props.flatMap(({ sim }) => (sim.s.mkt?.reports || []).filter((r) => r.day == null || r.day > sinceDay).map((r) => r.grade))
    .filter((g) => ['A', 'B', 'C', 'D', 'F'].includes(g)).sort();
  return { milestones, acquired, goals, grade: grades[0] ?? null };
}

// Called from the hourly company tier sync (main.js syncTier) only when the company crosses into a higher tier.
// Every tier passed at that moment is recorded once; the highest is the one presented. Entries are immutable.
export function recordCareerMoment(company, previous, tier, info) {
  const root = rootOf(company);
  if (!root || !info || !recognitionAllowed(root) || !(tier > previous) || tier < 2 || tier > TIERS.length) return null;
  backfillCareerRecord(company, previous);
  const rec = ensure(root);
  const have = new Set(rec.entries.map((e) => e.tier));
  if (have.has(tier)) return null;
  const sim0 = company.props[0].sim, day = sim0.day, t = root.t;
  const prev = rec.entries.filter((e) => e.t != null).at(-1);
  const now = standing(company, info);
  const since = accomplishments(company, prev ? prev.t : -Infinity, prev ? prev.day : -Infinity);
  const joint = [];
  for (let n = previous + 1; n < tier; n++) if (!have.has(n)) joint.push(n);
  for (const n of joint) rec.entries.push({ tier: n, day, t, origin: 'crossing', with: tier, seen: false });
  const entry = { tier, day, t, origin: 'crossing', ...now, since, seen: false };
  if (joint.length) entry.joint = joint;
  rec.entries.push(entry);
  rec.entries.sort((a, b) => a.tier - b.tier);
  return entry;
}

// A save that already held tiers before this record existed: record them silently (no popup, no invented dates).
// Career-mode chapters and the Magnate summit already carry the real crossing figures (day, lease rent, properties, cash), so those are reused.
export function backfillCareerRecord(company, held) {
  const root = rootOf(company);
  if (!root || !recognitionAllowed(root) || held < 2) return;
  const rec = ensure(root), have = new Set(rec.entries.map((e) => e.tier));
  const goals = root.companyGoals;
  for (let n = 2; n <= Math.min(held, TIERS.length); n++) {
    if (have.has(n)) continue;
    const known = n === 5 ? goals?.summit : goals?.chapters?.[n];
    const origin = root.sb?.tiers === 'all' && n <= 4 ? 'granted' : 'earlier';
    rec.entries.push(known && origin === 'earlier'
      ? { tier: n, day: known.day ?? null, t: null, origin, roll: known.roll ?? null, n: known.properties ?? null, cash: known.cash ?? null, seen: true }
      : { tier: n, day: null, t: null, origin, seen: true });
  }
  rec.entries.sort((a, b) => a.tier - b.tier);
}

// The highest unseen recognized tier, if any (shown once, then marked seen with everything below it).
export function pendingCareerMoment(company) {
  const rec = careerRecord(company);
  const open = rec?.entries.filter((e) => !e.seen && e.origin === 'crossing');
  return open?.length ? open.at(-1) : null;
}
export function markCareerMomentSeen(company, tier) {
  const rec = careerRecord(company);
  if (!rec) return false;
  let changed = false;
  for (const e of rec.entries) if (e.tier <= tier && !e.seen) { e.seen = true; changed = true; }
  return changed;
}
export function careerEntry(company, tier) { return careerRecord(company)?.entries.find((e) => e.tier === tier) || null; }
// The full presented record of one entry: a joint tier points at the crossing that carried it.
export function careerMoment(company, tier) {
  const e = careerEntry(company, tier);
  if (!e) return null;
  const host = e.with ? careerEntry(company, e.with) : e;
  return { ...host, tier: e.tier, name: tierName(e.tier), hostTier: host.tier, magnate: e.tier === TIERS.length };
}
export function careerJourney(company) {
  const rec = careerRecord(company);
  return [{ tier: 1, name: tierName(1), day: 1, origin: 'start' }, ...(rec?.entries || []).map((e) => ({ tier: e.tier, name: tierName(e.tier), day: e.day, origin: e.origin }))];
}
