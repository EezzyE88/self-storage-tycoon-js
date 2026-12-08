// Planning figures only. The property accounts, approvals and ambition counters stay authoritative.
import { cents, outlook, position } from './finance.js';
import { capacityNeeded } from './careerscale.js';

const PORTFOLIO_LIMIT = 5;
const PLANNING_OCCUPANCY = 0.85;
const REFERENCE_SITE_CAPACITY = 275;

export function recurringPosition(sim) {
  const schedule = outlook(sim);
  // Include newly accrued costs even when settlement falls outside the window.
  const costs = cents(schedule.futureCosts + schedule.terms.reduce((sum, payment) => sum + payment.amount, 0));
  const upkeep = cents(sim.s.days.slice(-30).reduce((sum, day) => sum + (day.service || 0) + (day.marketing || 0), 0));
  const total = cents(costs + upkeep);
  return {
    inflow: schedule.inflow, costs: total, upkeep,
    margin: cents(schedule.inflow - total),
    downside: cents(schedule.inflow * 0.9 - total),
    available: position(sim).available,
  };
}

export function sustainableGrowth(company, goals, operating) {
  const built = goals.rows.find(r => r.id === 'built-750');
  const leases = goals.rows.find(r => r.id === 'leased-750');
  const slots = Math.max(0, PORTFOLIO_LIMIT - company.props.length);
  const required = capacityNeeded(leases.target, PLANNING_OCCUPANCY);
  const capacityGap = Math.max(0, required - operating);
  const builtGap = Math.max(0, built.target - built.current);
  const reference = slots * REFERENCE_SITE_CAPACITY;
  return {
    slots, required, capacityGap, builtGap, reference,
    activeGap: Math.max(0, leases.target - leases.current),
    improveOwned: Math.max(0, Math.max(capacityGap, builtGap) - reference),
  };
}
