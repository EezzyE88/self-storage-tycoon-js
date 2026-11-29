// OCS-07B attribution shim (tests only). Older identity oracles compare against builds where degraded equipment
// and dirt became tasks the instant they occurred. With this shim the successor takes that same instant path
// (walkDetection() returns false, exactly as Creative and the tutorial do in production): no walk state is created
// and generateTasks runs its original branches. Production code is untouched; the effect of walks is measured in
// tocs07b_property_walks.
// Historical identity fixtures predate the 07C display-only category breakdown. Retain the
// original payroll and role totals and compare the full remaining state as before.
export function withoutWorkCategories(state) {
  const report = state.workReport;
  if (!report?.days.some(d => d.categories)) return state;
  return {...state, workReport: {...report, days: report.days.map(({ categories, ...day }) => day)}};
}
export function instantDetection(Sim) {
  const P = Sim.prototype;
  if (P.__ocs07bLegacy) return P.__ocs07bLegacy;
  const orig = { walkDetection: P.walkDetection, step: P.step };
  P.walkDetection = function () { return false; };
  const step = function () {
    const result = orig.step.call(this);
    this.s.workReport = withoutWorkCategories(this.s).workReport;
    return result;
  };
  P.step = step;
  const restore = () => {
    P.walkDetection = orig.walkDetection;
    if (P.step === step) P.step = orig.step;
    delete P.__ocs07bLegacy;
  };
  P.__ocs07bLegacy = restore;
  return restore;
}
