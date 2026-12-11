// GP-11: the saved month-in-money review (and, when a fixture opts into it, the upstairs discount) change whole
// states. Fixtures that compare whole states byte-for-byte against a parent commit or a recorded
// trace turn those hooks off ONLY around those comparisons (call it, then the returned restore in a finally);
// every other check in those files runs with GP-11 active. The GP-11 deltas are measured in tgp11_management.
// Standing answers to requests and the read-only guidance need no opt-out: by default they change nothing.
const LEGACY = {
  upperAskOf(u, ask) { return ask; },
  gp11Review() { return undefined; },
};
export function withoutGp11(Sim) {
  const own = Object.fromEntries(Object.keys(LEGACY).map((k) => [k, Object.getOwnPropertyDescriptor(Sim.prototype, k)]));
  for (const [k, f] of Object.entries(LEGACY)) Sim.prototype[k] = f;
  return () => { for (const k of Object.keys(LEGACY)) Object.defineProperty(Sim.prototype, k, own[k]); };
}
