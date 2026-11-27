// CAP-1 attribution shim (tests only). Restores the pre-CAP-1 Owner office accounting on a Sim class:
// a 30-minute charge per Owner service and no "busy while serving" guard. Everything else stays production code.
// A candidate run under this shim must be byte-identical to its original pre-CAP-1 baseline. That proves every
// remaining difference comes from the two CAP-1 changes, and lets the original oracles stay as they are.
export function legacyOfficeAccounting(Sim) {
  const P = Sim.prototype;
  if (P.__cap1Legacy) return P.__cap1Legacy;
  const orig = { consumeOfficeWork: P.consumeOfficeWork, ownerServing: P.ownerServing };
  P.consumeOfficeWork = function (st) { return orig.consumeOfficeWork.call(this, st, 30); };
  P.ownerServing = function () { return false; };
  const restore = () => { Object.assign(P, orig); delete P.__cap1Legacy; };
  P.__cap1Legacy = restore;
  return restore;
}
