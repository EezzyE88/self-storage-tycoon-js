// GP-08: daily operations (the Manager's daily round, tenant service requests and move-out reasons) add
// records and, with a Manager, re-order jobs. Fixtures that compare whole states byte-for-byte against a
// parent commit or a recorded trace turn those hooks off; the GP-08 deltas are measured in
// tgp08_daily_ops. Move-out conversations then keep their established wording.
const HOOKS = ['opsRound', 'opsReport', 'opsRequests', 'opsLeaving'];
export function withoutDailyOps(Sim) {
  const own = Object.fromEntries(HOOKS.map((k) => [k, Object.getOwnPropertyDescriptor(Sim.prototype, k)]));
  for (const k of HOOKS) Sim.prototype[k] = function () { return null; };
  return () => { for (const k of HOOKS) Object.defineProperty(Sim.prototype, k, own[k]); };
}
