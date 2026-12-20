// Presentation only: all opportunities come from current authoritative state.
export function matchingOffer(offers, actor, declined = () => false) {
  return actor && offers.find(q => q.key.split('-')[0] === String(actor.id) && !declined(q));
}

// Remember slow sites during a session, not in saves. Background gaps and
// paused/inspection frames never train the active-yard controller.
export class YardPacing {
  constructor() { this.sites = new WeakMap(); this.site = null; }
  update(site, active, interval) {
    let record = this.sites.get(site);
    if (!record) this.sites.set(site, record = { slow: false, count: 0, ms: 0 });
    const switched = this.site !== site;
    this.site = site;
    if (!active || switched || interval <= 0 || interval > 5000) {
      record.count = record.ms = 0;
      return active && record.slow ? .78 : 1;
    }
    record.ms += interval;
    record.count++;
    // Severe stalls must not be discarded as if they were healthy draws.
    if ((record.count >= 3 && record.ms >= 1500 && record.ms / record.count > 100) ||
        (record.count >= 35 && record.ms / record.count < 40) || record.count >= 60) {
      const mean = record.ms / record.count;
      if (mean > 100) record.slow = true;
      else if (mean < 40) record.slow = false;
      record.count = record.ms = 0;
    }
    return record.slow ? .78 : 1;
  }
}
