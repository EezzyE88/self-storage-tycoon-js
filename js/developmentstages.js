import { marketReach, scaleWork } from './careerscale.js';
// Read-only guidance for ordinary business development. Construction and lending
// stay in their existing reviews and simulation commands.
import { developmentScope } from './reinvestment.js';
import { EVIDENCE_MIN, investment, operations } from './economics.js';
import { MIN_PER_DAY } from './data.js';
import { served, MAX_FLOORS } from './vertical.js';

export function developmentStages(sim, company) {
  if (!developmentScope(sim, company).ok) return null;
  const s = sim.s, o = operations(sim);
  const facilities = sim.objs('shell').filter(sh => sh.cstate === 'operating');
  const freight = sim.objs('elevator').filter(e => e.cstate === 'operating');
  const gateLine = sim.objs('gate').reduce((n, gate) => n + sim.gateQueue(gate.id).length, 0);
  const freightLine = freight.reduce((n, e) => n + (e.q || []).reduce((total, q) => total + q.length, 0), 0);
  const wait = sim.elevWaitStatus();
  const checks = [];
  const add = (text, tab, section, blocks = true) => checks.push({ text, tab, section, blocks });
  if (o.leasedBlocked.length || o.critical.length)
    add('Restore customer access and repair failed access or climate equipment before adding stock.', 'operate', 'Work queue');
  if (o.makeReady > 2 || o.oldestUnassigned > 2 || o.equipmentRisk.length)
    add(`${o.makeReady} units need preparation; oldest unassigned job ${Math.max(0, Math.floor(o.oldestUnassigned))} days. Review preparation and preventive repairs.`, 'operate', 'Work queue');
  if (o.officeWaiting || o.exhausted >= 3)
    add(`${o.officeWaiting} waiting at the counter now; Owner capacity exhausted on ${o.exhausted} of ${o.capacityDays.length} measured days. Review counter coverage and job delegation.`, 'operate', 'Hire capacity');
  if (gateLine || freightLine || (wait.note == null && wait.v >= 10))
    add(`Waiting now: ${gateLine} at gates, ${freightLine} for freight.${wait.note == null ? ` Slowest recent cab average: ${Math.round(wait.v)} min.` : ''} Check loading bays, circulation and freight capacity before another phase.`, 'growth', 'What needs attention');
  const singleFreight = facilities.some(sh => sh.floors >= 3 && freight.filter(e =>
    sim.D.shellAt[sim.idx(e.x, e.y)] === sh.id && sim.works(e) && !e.extensionDrain &&
    !(e.serviceTestUntil > s.t) && served(sim, e).includes(sh.floors - 1)).length <= 1);
  if (singleFreight)
    add('An upper floor has at most one working freight route. Review a second elevator for carts and stairs as a separate pedestrian backup.', 'growth', 'What needs attention', false);
  if ((s.exp?.security ?? 1) < 0.65)
    add('Review dark or unwatched door fronts before opening more units.', 'operate', 'Overlays');

  const loanLimit = sim.loanLimit(), loanTerms = sim.loanTerms();
  const floors = facilities.flatMap(sh => {
    const pending = s.orders.find(order => order.st === 'construction' && order.vertical?.shell === sh.id);
    if (pending) return [{ id: sh.id, floor: pending.vertical.f + 1, pending: true }];
    if (sh.floors >= MAX_FLOORS) return [];
    const copy = sim.verticalPlan(sh.id, { fitout: true });
    const structure = sim.verticalPlan(sh.id, { fitout: false });
    if (!copy.ok && !structure.ok) return [{ id: sh.id, floor: sh.floors + 1, blocked: copy.msg }];
    const plan = copy.ok ? copy : structure;
    const I = investment(sim, { ...plan, status: 'valid' }, { leaseUpMonths: 2 });
    const daily = sim.planDailyCost(plan);
    const position = I?.position ?? sim.financialPosition({ spend: plan.cost, extraDaily: daily });
    const products = I?.evidence.products ?? [];
    const shortfall = products.some(p => p.readyVacancies || p.unavailableStock || p.occupancy < 0.9);
    const thin = !I?.enough || !I.evidence.demandSupported ||
      products.some(p => p.losses < p.proposedCount * EVIDENCE_MIN.losses);
    let hold = null;
    if (position.available < 0) hold = 'Keep the reserve intact. Save or separately review financing before committing this stage.';
    else if (!copy.ok) hold = copy.msg;
    else if (shortfall) hold = 'Lease or restore matching stock before copying the unit mix.';
    else if (thin) hold = 'Demand for the full fit-out is unproven. Gather more observations or compare structure only with a smaller later fit-out.';
    else if (checks.some(c => c.blocks)) hold = 'Review the operating constraints before adding a floor.';
    else if (!I.range) hold = 'Modeled rent does not cover running costs under both occupancy assumptions.';
    const gapLoan = Math.max(5000, Math.ceil(-position.available / 5000) * 5000);
    const financing = position.available < 0 && gapLoan <= loanLimit
      ? { amount: gapLoan, payment: sim.loanPmt(gapLoan, loanTerms.rate, loanTerms.months), ...loanTerms } : null;
    return [{ id: sh.id, floor: plan.f + 1, copy: copy.ok, n: plan.unitCreates.length, financing,
      cost: plan.cost, days: Math.ceil(plan.dur / MIN_PER_DAY), structureCost: structure.ok ? structure.cost : null, daily, position, hold, investment: I }];
  });
  return { floors, checks, reach: marketReach(sim), work: scaleWork(sim, o), contracted: o.open.filter(u => s.leases[u.lease]).length,
    open: o.open.length, ready: o.ready.length, debt: s.debt.reduce((n, d) => n + d.pmt, 0),
    credit: s.loan.bal, loanLimit };
}
