// OCS-07B attribution shim (tests only). Older identity oracles compare against builds where degraded equipment
// and dirt became tasks the instant they occurred. With this shim the successor takes that same instant path
// (walkDetection() returns false, exactly as Creative and the tutorial do in production): no walk state is created
// and generateTasks runs its original branches. Production code is untouched; the effect of walks is measured in
// tocs07b_property_walks.
export function instantDetection(Sim) {
  const P = Sim.prototype;
  if (P.__ocs07bLegacy) return P.__ocs07bLegacy;
  const orig = { walkDetection: P.walkDetection };
  P.walkDetection = function () { return false; };
  const restore = () => { Object.assign(P, orig); delete P.__ocs07bLegacy; };
  P.__ocs07bLegacy = restore;
  return restore;
}
