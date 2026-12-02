import { ensureCustomerAccounts } from './customeraccounts.js';
import { addTenant } from './kitscenarios.js';
import { MIN_PER_DAY } from './data.js';
import { catalogueMaple, cataloguePurchase, catalogueScenario, catalogueStarter } from './fo1catalogue.js';
import { SCENARIOS, scenarioProgress } from './scenarios.js';
import { Sim } from './sim.js';
import { replayLayout } from './sdk-layout.js';

const acquisitions = ['oak-ridge', 'cedar-point', 'willow-creek', 'pine-hollow', 'juniper', 'partner'];
export const catalogueIds = [...Object.keys(SCENARIOS), 'maple', 'starter', ...acquisitions];

export function openCatalogue(id, seed) {
  if (id === 'maple') return catalogueMaple(seed);
  if (id === 'starter') return catalogueStarter({ start: 'starter' });
  if (acquisitions.includes(id)) return cataloguePurchase(acquisitions.indexOf(id), seed, id === 'partner', id === 'juniper');
  if (!Object.hasOwn(SCENARIOS,id)) throw new Error('Choose a known scenario.');
  return catalogueScenario(id, seed);
}

function requireNumber(value, label, min, max, integer = false) {
  if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value)))
    throw new Error(label + ' must be from ' + min + ' through ' + max + '.');
  return value;
}

export function composeScenario(spec, seed = 4401) {
  requireNumber(seed, 'Seed', 0, 0xffffffff, true);
  if (spec?.version !== 1) throw new Error('Choose a version 1 scenario specification.');
  if (spec.layout && spec.base) throw new Error('Choose an empty-parcel layout or a catalogue opening.');
  let sim;
  if (spec.layout) {
    const result = replayLayout(spec.layout);
    sim = result.sim;
    if (sim.s.orders.some(o=>o.st==='construction')) throw new Error('Finish all construction before composing a scenario.');
    if (!result.report.securityValid || result.report.openingIssues.length || result.report.blocked.length)
      throw new Error('Resolve the facility audit before composing a scenario.');
    sim.s.creative = false;
    sim.s.orders = [];
    sim.s.lastCommit = null;
    sim.s.mode = 'scenario';
    sim.s.seed = sim.s.rngS = seed;
    sim.s.scenario = { id: 'sdk-custom', name: 'Custom facility', goals: [], deadline: null, fail: {}, status: 'active', badDays: 0 };
    sim.s.staff.push({ id: sim.id(), role: 'owner', name: 'You', wage: 0, hired: 0 });
    sim.spawnStaffAgent(sim.s.staff[0]);
    sim.s.open = true;
  } else {
    sim = openCatalogue(spec.base, seed);
  }
  const { s } = sim;
  // Catalogue factories may deliberately use a fixed seed for inherited tenants.
  // The lab seed always controls the future trajectory.
  s.rngS = seed;
  if (spec.inheritedLeases != null) {
    if (!spec.layout) throw new Error('Inherited leases are configurable on new layouts.');
    const units = sim.objs('unit').filter(u => u.cstate === 'operating');
    const count = requireNumber(spec.inheritedLeases, 'Inherited leases', 0, units.length, true);
    for (let i = 0; i < count; i++) {
      const remaining = units.length - i;
      const [unit] = units.splice(Math.floor(sim.rnd() * remaining), 1);
      addTenant(sim, unit, sim.askFor(unit), () => sim.rnd());
    }
    ensureCustomerAccounts(s);
  }
  if (spec.staff != null) {
    if (!Array.isArray(spec.staff) || spec.staff.length > 8 || spec.staff.some(role => !['porter','clerk','tech','manager'].includes(role)))
      throw new Error('Choose up to eight porters, clerks, techs or managers.');
    for (const role of spec.staff) {
      const result = sim.dispatch({type:'hire',role});
      if (!result.ok) throw new Error(result.msg);
    }
  }
  if (spec.name != null) {
    if (typeof spec.name !== 'string' || !spec.name.trim() || spec.name.length > 80 || !s.scenario)
      throw new Error('Supply a scenario name of 1 through 80 characters.');
    s.scenario.name = spec.name.trim();
  }
  if (spec.cash != null) s.cash = requireNumber(spec.cash, 'Opening cash', -1000000, 100000000, true);
  if (spec.demand != null) s.opts = { ...s.opts, demand: requireNumber(spec.demand, 'Demand multiplier', .05, 5) };
  if (spec.deadline !== undefined) {
    if (!s.scenario || s.scenario.kit || s.scenario.id === 'comeback') throw new Error('This opening does not support a configurable deadline.');
    s.scenario.deadline = spec.deadline === null ? null : requireNumber(spec.deadline, 'Deadline', 1, 3650, true);
  }
  if (spec.goals !== undefined) {
    if (!s.scenario || s.scenario.kit || s.scenario.id === 'comeback' || !Array.isArray(spec.goals) || !spec.goals.length || spec.goals.length > 6)
      throw new Error('Specify 1–6 goals for a non-kit scenario.');
    const goalTypes = { occ: ['Occupancy', 'pct', 1], roll: ['Monthly lease rent', 'money', 10000000], rep: ['Reputation', 'pct', 1] };
    s.scenario.goals = spec.goals.map(goal => {
      if (!Object.hasOwn(goalTypes, goal?.k)) throw new Error('Unknown goal metric.');
      const [label, fmt, max] = goalTypes[goal.k];
      return { k: goal.k, label, fmt, v: requireNumber(goal.v, label, 0, max) };
    });
  }
  if (spec.layout && !s.scenario.goals.length) throw new Error('Give the new scenario an objective.');
  s.speed = 0;
  sim.events.length = 0;
  return sim;
}

export function simulateScenario(spec, { seed = 4401, days = 30, rentFactor = 1, reloadDay = null, schedule = [] } = {}) {
  requireNumber(days, 'Simulation days', 1, 365, true);
  requireNumber(rentFactor, 'Rent multiplier', .25, 3);
  if (reloadDay !== null) requireNumber(reloadDay, 'Reload day', 1, days, true);
  const allowed = new Set(['setRent','hire','fire','ad','policy','scnChoice','scnProject','ownerTask','delegateTask','open','build']);
  if (!Array.isArray(schedule) || schedule.length > 200 || schedule.some(item => !Number.isInteger(item?.day) ||
      item.day < 1 || item.day > days || !allowed.has(item.action?.type)))
    throw new Error('Supply at most 200 scheduled native actions on simulation days.');
  let sim = composeScenario(spec, seed);
  const actions = [];
  for (const [k, rent] of Object.entries(sim.s.market.ask))
    if (rentFactor !== 1) sim.dispatch({ type: 'setRent', key:k, v: rent * rentFactor });
  const start = sim.s.t, samples = [snapshot(sim)];
  for (let day = 1; day <= days; day++) {
    for (const item of schedule.filter(item => item.day === day)) {
      const result = sim.dispatch(structuredClone(item.action));
      actions.push({ day, type:item.action.type, ok:result.ok, message:result.msg });
    }
    while (sim.s.t < start + day * MIN_PER_DAY) {
      sim.step();
      sim.events.length = 0;
    }
    if (day === reloadDay) sim = new Sim(JSON.parse(JSON.stringify(sim.s)));
    samples.push(snapshot(sim));
  }
  return { seed, days, rentFactor, actions, samples };
}

function snapshot(sim) {
  const { s } = sim;
  const floors = Math.max(1,...sim.objs('shell').map(shell => shell.floors));
  const tower = floors > 2 ? {
    floors: Array.from({length:floors},(_,f) => {
      const units = sim.objs('unit').filter(unit => unit.f === f);
      return { units:units.length, occupied:units.filter(unit => unit.lease).length };
    }),
    elevators: sim.objs('elevator').map(lift => ({
      queued:lift.q.flat().length, trips:lift.trips, averageWait:lift.avgWait ?? null, working:sim.works(lift),
    })),
    power: { demand:sim.D.power.demand, capacity:sim.D.power.cap },
    dailyOperatingCost: sim.dailyOpex().total,
  } : null;
  return { ...(tower ? {tower} : {}), day: sim.day, cash: s.cash, occupancy: sim.occupancy(), rentRoll: sim.rentRollPaying(),
    reputation: sim.reputation(), status: s.scenario?.status ?? null,
    goals: s.scenario ? scenarioProgress(sim) : null,
    lost: structuredClone(s.lost), leases: s.days.reduce((n,d) => n + d.leases,0), moveOuts: s.days.reduce((n,d) => n + d.moveouts,0),
  };
}
