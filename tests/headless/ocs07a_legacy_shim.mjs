// OCS-07A attribution shim (tests only). Older identity oracles run without any player action, where the only
// effect of the 07A administrative ledger is its record set: automatic steps recorded at 0 minutes. This shim
// checks that claim on every simulated minute (any record that is not an automatic 0-minute record, or any
// unapplied charge, throws) and then removes the record set, so the original byte-identity oracles stay as they are.
// Production code is untouched; passive identity with the record set kept is measured in tocs07a_admin_ledger.
export function withoutAdminRecords(Sim) {
  const P = Sim.prototype;
  if (P.__ocs07aLegacy) return P.__ocs07aLegacy;
  const orig = { step: P.step };
  P.step = function () {
    const r = orig.step.call(this), A = this.s.adminWork;
    if (A) {
      for (const x of Object.values(A.recs || {})) if (x.state !== 'auto' || x.min !== 0 || x.due || x.role != null) throw new Error('OCS-07A shim: non-automatic administrative record ' + x.key);
      if ((A.due || []).length) throw new Error('OCS-07A shim: unapplied administrative charge');
      delete this.s.adminWork;
    }
    return r;
  };
  const restore = () => { Object.assign(P, orig); delete P.__ocs07aLegacy; };
  P.__ocs07aLegacy = restore;
  return restore;
}
