// PX-02C1 progression visibility. Presentation only: reads company goals, career and milestones that already exist.
// Nothing here writes simulation state, rewards or saves. The notice identities live only in the UI session.
import { careerEligibility, portfolioCareer } from './career.js';
import { validComeback } from './comeback.js';

// What each milestone actually requires, read from the place in sim.js / tutorial.js that records it.
export const MILESTONE_REQUIREMENTS = {
  first_makeready: 'Finish preparing a vacant unit so it is ready to rent.',
  first_lease_after_turnover: 'Lease a unit again after its previous tenant moved out.',
  first_expansion: 'Have units you built finish construction and open.',
  first_cart_trip: 'A customer uses a cart to reach an interior unit.',
  first_repair: 'Finish a repair or preventive maintenance job on equipment.',
  first_delegated: 'A staff member other than the Owner finishes a job.',
  first_climate: 'Have climate-controlled units you built finish construction and open.',
  first_upper: 'Have units you built on an upper floor finish construction and open.',
  graduated: 'Finish the Maple Street tutorial.',
  first_retention: 'Convince a tenant who is moving out to stay.',
  first_auction: 'Complete a lien auction.',
  first_loan: 'Take out a term loan.',
};

// A scenario win is recorded as `scenario_<id>`; the player sees the scenario's name, never the id.
export function scenarioMilestoneLabel(key, s, names = {}) {
  const id = String(key).slice('scenario_'.length);
  const name = s?.scenario?.id === id && s.scenario.name ? s.scenario.name : names[id];
  return name ? `Scenario complete: ${name}` : 'Scenario complete';
}

// Rows that are earned, unclaimed and carry a reward the player can claim.
export function claimableGoals(view) {
  return (view?.rows || []).filter((row) => row.earned != null && row.claimed == null && row.rewards.length > 0);
}
export function goalNoticeName(row) {
  const ladder = /^(built|leased)-[0-9]+$/.test(row.id);
  const name = ladder ? `${row.label}: ${row.target.toLocaleString('en-US')}` : row.label;
  return row.scope && row.scope !== 'Company' ? `${name} at ${row.scope}` : name;
}

// Career context: the earned tier (portfolioCareer's cur) and each eligible property's own earned tier.
export function careerSnapshot(props) {
  const info = portfolioCareer(props);
  return { tier: info.cur ? info.cur.n : null, eligible: new Map(info.eligible.map((p) => [p.sim, p.sim.s.coTier || 1])) };
}

// Player-facing career participation, in the same order as careerEligibility. `eligible` always equals
// careerEligibility(s).eligible; the text never promises participation the rules would refuse.
export function careerExplanation(s) {
  const eligible = careerEligibility(s).eligible;
  if (s.creative) return { eligible, text: 'Creative properties do not count toward your operator career.' };
  if (s.mode === 'tutorial' && !s.tut?.done) return { eligible, text: 'This property counts toward your operator career after you finish the tutorial.' };
  const c = s.scenario;
  if (!c || eligible) return { eligible, text: eligible ? 'This property counts toward your operator career.' : 'This property does not count toward your operator career.' };
  if (c.id !== 'comeback') return { eligible, text: 'Scenarios do not count toward your operator career.' };
  if (c.status === 'unavailable' || !validComeback(s)) return { eligible, text: `${c.name || 'Comeback'} progress could not be read, so this property does not count toward your operator career.` };
  // Would acknowledging the win make it eligible? Checked on a copy; the real record is untouched.
  const joins = careerEligibility({ ...s, scenario: { ...c, status: 'won', acknowledged: true } }).eligible;
  if (c.status === 'won' && !c.acknowledged) return { eligible, pending: joins, text: joins ? 'Tap Keep operating this property to add it to your operator career.' : 'This property does not count toward your operator career.' };
  if (c.status === 'active') return { eligible, text: 'This property joins your operator career after all its goals are met and you keep operating it.' };
  return { eligible, text: 'This property does not count toward your operator career.' };
}

// Notice identities for one UI session: goal:<row id>, career:<tier>, milestone:<key>.
// Hydration seeds what already exists, so loading, switching property or starting a game announces nothing.
export class ProgressNotices {
  constructor() { this.reset(); }
  reset() { this.seen = new Set(); this.tier = null; this.eligible = new Map(); }
  // Everything already earned is seeded at the session boundary itself, before any minute can run, so nothing
  // earned in play is ever mistaken for initial state (and nothing initial is ever announced).
  hydrate({ props, s, goals }) {
    this.reset();
    for (const row of goals?.rows || []) if (row.earned != null) this.seen.add('goal:' + row.id);
    for (const k of Object.keys(s?.milestones || {})) this.seen.add('milestone:' + k);
    const snap = careerSnapshot(props);
    this.tier = snap.tier; this.eligible = snap.eligible;
    if (snap.tier != null) this.seen.add('career:' + snap.tier);
  }
  // Fixed order: goals, then career. Returns the notices to show, each identity at most once.
  poll({ goals, props }) {
    const out = [];
    if (goals) {
      for (const row of goals.rows) {
        if (row.earned == null) continue;
        const id = 'goal:' + row.id; if (this.seen.has(id)) continue;
        this.seen.add(id);
        if (row.claimed == null && row.rewards.length) out.push({ id, kind: 'goal', text: `Goal ready: ${goalNoticeName(row)} · Claim in Company goals` });
      }
    }
    const snap = careerSnapshot(props);
    // Genuine advancement only: the earned tier rose because a property that was already counting was promoted.
    // A property joining with its own earlier tier, a switch, a load or regained eligibility is not a promotion.
    if (snap.tier != null && this.tier != null && snap.tier > this.tier) {
      const promoted = [...snap.eligible].some(([sim, n]) => this.eligible.has(sim) && n > this.eligible.get(sim) && n === snap.tier);
      const id = 'career:' + snap.tier;
      if (promoted && !this.seen.has(id)) { this.seen.add(id); out.push({ id, kind: 'career', tier: snap.tier }); }
    }
    this.tier = snap.tier; this.eligible = snap.eligible;
    return out;
  }
  // A milestone event announces once per identity in this session.
  milestone(k) { const id = 'milestone:' + k; if (this.seen.has(id)) return false; this.seen.add(id); return true; }
}
