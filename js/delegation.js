import { OFFICE_HOURS } from './data.js';
import { fromMin, toMin } from './worktime.js';

export const DELEGATED_HOURS = { manager: 8, clerk: OFFICE_HOURS[1] - OFFICE_HOURS[0] };
export const POLICY_MINUTES = { cart: 5, band: 3 };

export function availableDelegate(sim, role, minutes, { deadline = false } = {}) {
  if ((!deadline || role === 'clerk') && (sim.hour < OFFICE_HOURS[0] || sim.hour >= OFFICE_HOURS[1])) return null;
  return sim.s.staff.find(st => {
    if (st.role !== role || toMin(sim.workRemaining(st)) < minutes) return false;
    const agent = sim.s.agents.find(a => a.kind === 'staff' && a.sid === st.id);
    if (agent?.st !== 'office' || agent.task || sim.ownerServing(st)) return false;
    if (sim.inspectionWorker?.t === sim.s.t && sim.inspectionWorker.sid === st.id) return false;
    return role === 'manager' || !sim.counterWaiting();
  }) || null;
}

export function chargeStaffMinutes(sim, st, minutes) {
  sim.syncStaffWork(st);
  st.workUsed = fromMin(toMin(st.workUsed) + minutes);
}
