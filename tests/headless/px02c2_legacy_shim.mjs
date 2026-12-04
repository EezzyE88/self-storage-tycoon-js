// PX-02C2 result-snapshot shim (tests only). Byte-identity oracles generated before PX-02C2 hash the whole state
// every day; the only PX-02C2 delta in a run with no player action is the ending snapshot scenario.result, written
// once at the batch where a classic scenario ends. This shim checks that claim on every simulated minute (the
// snapshot must be valid, unscored-or-scored as the approved matrix says, and taken on the existing end day) and
// then removes it, so the original oracles stay as they are. Production code is untouched; capture and
// immutability are measured in tpx02c2_results.
import { validScenarioResult } from '../../js/scenarioresults.js';
export function withoutScenarioResult(Sim) {
  const P = Sim.prototype;
  if (P.__px02c2Legacy) return P.__px02c2Legacy;
  const orig = { step: P.step };
  P.step = function () {
    const r = orig.step.call(this), sc = this.s.scenario;
    if (sc && sc.result) {
      if (!validScenarioResult(sc.result)) throw new Error('PX-02C2 shim: invalid scenario result');
      if (sc.result.day !== sc.endDay || sc.result.id !== sc.id || !['won', 'lost'].includes(sc.status)) throw new Error('PX-02C2 shim: result does not match the existing ending');
      delete sc.result;
    }
    return r;
  };
  const restore = () => { Object.assign(P, orig); delete P.__px02c2Legacy; };
  P.__px02c2Legacy = restore;
  return restore;
}
