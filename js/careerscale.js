// Career facilities with reachable operating stock can compete over a wider area.
// Empty buildings and inaccessible inventory never add reach.
const LOCAL_STOCK = 60;
const MAX_REACH = { rural: 2.6, maple: 2.9, blank: 3.2, urban: 3.4 };

export function marketReach(sim) {
  const s = sim.s;
  if (!sim.gpCareer() || sim.unlimited()) return null;
  const stock = new Map();
  for (const u of sim.objs('unit')) {
    if (u.cstate === 'operating' && !u.blocked) stock.set(u.size, (stock.get(u.size) || 0) + 1);
  }
  const units = [...stock.values()].reduce((a, b) => a + b, 0);
  if (units <= LOCAL_STOCK) return null;
  return { stock, units, factor: Math.min(MAX_REACH[s.market.id] ?? 3, (units / LOCAL_STOCK) ** 0.72) };
}

export function shopperReach(reach, weights, size) {
  if (!reach) return 1;
  const share = weights[size] / Object.values(weights).reduce((a, b) => a + b, 0);
  const coverage = Math.min(1, (reach.stock.get(size) || 0) / (share * reach.units));
  // The wider catchment contributes only where this property carries the requested size.
  return 1 + (reach.factor - 1) * coverage;
}

// Use the same coverage rules the job inspector reports for individual assignments.
export function scaleWork(sim, operations) {
  const groups = new Map();
  for (const task of operations.tasks) {
    if (task.assigned || sim.s.t - task.created < 1440) continue;
    const coverage = sim.taskDelegation(task);
    if (!coverage) continue;
    const { role } = coverage;
    const status = task.unreachable != null ? 'route' : coverage.status;
    const key = role + ':' + status;
    const row = groups.get(key) || { role, status, count: 0 };
    row.count++;
    groups.set(key, row);
  }
  return [...groups.values()].sort((a, b) => b.count - a.count || a.role.localeCompare(b.role));
}

export function capacityNeeded(target, occupancy) {
  return occupancy > 0 && occupancy <= 1 ? Math.ceil(target / occupancy) : null;
}
