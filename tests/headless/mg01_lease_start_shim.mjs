// MG-HUB-2T legacy shim: parent comparisons predate the 'start' day that a move-out's lease_closed customer-history event now carries
// (the lease's own start day, used by the MG-01 reputation reward to establish tenancy). The shim removes only that one field from the event
// endLease writes, so every historical byte-identity comparison still checks all other state. The new field itself is covered by tmghub2t_lease.
export function withoutLeaseStart(Sim) {
  const original = Sim.prototype.endLease;
  Sim.prototype.endLease = function endLeaseWithoutStart(L, why) {
    const tn = this.s.tenants[L.tenant], account = tn && this.s.customerAccounts?.[tn.accountId];
    const result = original.call(this, L, why);
    const ev = account && Array.isArray(account.events) ? account.events : [];
    for (let i = ev.length - 1; i >= 0; i--) if (ev[i] && ev[i].kind === 'lease_closed' && ev[i].leaseId === L.id) { delete ev[i].start; break; }
    return result;
  };
  return () => { Sim.prototype.endLease = original; };
}
