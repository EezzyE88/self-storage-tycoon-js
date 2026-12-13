// MG-HUB-4 legacy shim: historical byte-identity and fixed-trajectory comparisons predate the MG-HUB-4 Maintenance Service. Its organic
// roll-up door wear and jams (MG-07) add a per-unit door record on the first visit and, at the first jam, change what the tenant does next
// (the visit is turned away, a repair job is queued); its connected fixes also change two older behaviors (an Owner's hands-on preventive
// service under pressure is a quick service, and an unpowered but healthy gate, light or elevator no longer gets a repair job). A
// 721c7a4-era golden therefore cannot match a run in which any of these happen. Importing this module switches ONLY the MG-HUB-4
// maintenance changes off (MAINT.on = false); every other system, save field and check stays live. tmghub4_shim proves that with it
// off the full state is byte-identical to 721c7a4, and that with it on the runs match 721c7a4 exactly (door records aside) until the first
// MG-HUB-4 event. The features themselves are covered unshimmed by tmghub4_maint.
import { MAINT } from '../../js/maint.js';
export function withoutMaintService() { const was = MAINT.on; MAINT.on = false; return () => { MAINT.on = was; }; }
withoutMaintService();
