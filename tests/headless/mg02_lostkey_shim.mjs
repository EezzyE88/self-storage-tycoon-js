// MG-HUB-3 legacy shim: historical byte-identity and fixed-trajectory comparisons predate MG-02 Lost-Key Service, a new organic
// event (a tenant on a routine access visit occasionally finds they lost their key). Its first occurrence changes everything that follows
// (the tenant leaves instead of visiting, later visits to that unit wait for the service, staff walk to it), so a 07a62bb-era golden can no
// longer match a run in which a lockout happens. Importing this module switches ONLY lost-key generation off (LOSTKEY.on = false); every
// other system, save field and check stays live. tmghub3_shim proves that with it off the full state is byte-identical to 07a62bb, and that
// with it on the runs match 07a62bb exactly until the first lost-key report. The feature itself is covered unshimmed by tmghub3_lostkey.
import { LOSTKEY } from '../../js/lostkey.js';
export function withoutLostKeys() { const was = LOSTKEY.on; LOSTKEY.on = false; return () => { LOSTKEY.on = was; }; }
withoutLostKeys();
