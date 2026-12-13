import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
import './mg0789_maint_shim.mjs'; // MG-HUB-4: this comparison predates MG-07/08/09 maintenance; only those changes are switched off (proof: tmghub4_shim; feature: tmghub4_maint)
import { behaviorJSON } from './fo1-behavior.mjs';
// SL-1 I6 / Q2 legacy equivalence: with the security line unset or at L = y1, every routing graph
// (vehNbr for all gates, each gate and publicDrive; pedNbr for customers and staff) and a 30-day daily
// state trace match abaf108 exactly. Expected values come from tests/fixtures/sl1/abaf108_equiv.json.gz,
// generated from the abaf108 tree by tests/fixtures/sl1/gen_abaf108_equiv.mjs (same recipes and helpers).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Sim } from '../../js/sim.js';
import { withoutLeaseStart } from './mg01_lease_start_shim.mjs'; withoutLeaseStart(Sim); // MG-HUB-2T: parent comparisons predate the lease start day recorded on move-out closes (tested in tmghub2t_lease)
import { makeSandbox, makeScenario } from '../../js/scenarios.js';
import { publicDrive } from '../../js/mapleaccess.js';
import { graphDigests, trace, fixtures } from '../fixtures/sl1/equiv_lib.mjs';
import { legacyOfficeAccounting } from './cap1_legacy_shim.mjs'; // CAP-1: abaf108 predates minute office time
import { withoutAdminRecords } from './ocs07a_legacy_shim.mjs'; // OCS-07A: automatic 0-minute records are the only delta here
import { instantDetection } from './ocs07b_legacy_shim.mjs'; // OCS-07B: these oracles predate walk detection
import { withoutScenarioResult } from './px02c2_legacy_shim.mjs'; // PX-02C2: the ending snapshot is the only delta here
import { withoutSeasons } from './gp07_legacy_shim.mjs'; // GP-07: abaf108 predates seasonal customers
import { withoutDailyOps } from './gp08_legacy_shim.mjs';
import { withoutGp11 } from './gp11_legacy_shim.mjs'; // GP-11: parent comparisons predate floor-sensitive pricing and the monthly money review

const ref = JSON.parse(gunzipSync(readFileSync(new URL('../fixtures/sl1/abaf108_equiv.json.gz', import.meta.url))));
assert.equal(ref.source, 'abaf10888f57c8d8e0fc920240f203d959d5c93b');
const recipes = fixtures({ makeSandbox, makeScenario });
assert.deepEqual(Object.keys(recipes), Object.keys(ref.fixtures));
let n = 0;
for (const [id, want] of Object.entries(ref.fixtures)) {
  const a = new Sim(JSON.parse(want.save)); a.ensure();
  assert.ok(a.frontage() || !Number.isInteger(a.s.secLine), `${id}: legacy save has no secLine`);
  assert.deepEqual(graphDigests(a, publicDrive), want.graphs, `${id}: routing graphs differ from abaf108`);
  const restoreGp11 = withoutGp11(Sim); // installed before ensure() so the whole replay uses the parent rules
  const b = new Sim(JSON.parse(want.save)); b.ensure();
  const restore = legacyOfficeAccounting(Sim), restoreAdmin = withoutAdminRecords(Sim), restoreWalk = instantDetection(Sim), restoreResult = withoutScenarioResult(Sim), restoreSeasons = withoutSeasons(Sim), restoreOps = withoutDailyOps(Sim); let got; try { got = trace(b, ref.days); } finally { restore(); restoreAdmin(); restoreWalk(); restoreResult(); restoreSeasons(); restoreOps(); restoreGp11(); } const day = got.findIndex((h, k) => h !== want.trace[k]);
  assert.equal(day, -1, `${id}: state diverges from abaf108 on day ${day + 1}`);
  if (!id.includes('legacy')) { const restoreWalk2 = instantDetection(Sim), restoreGp11b = withoutGp11(Sim); let made; try { made = behaviorJSON(recipes[id]().s); } finally { restoreWalk2(); restoreGp11b(); } assert.equal(made, behaviorJSON(JSON.parse(want.save)), `${id}: the current build creates a different starting save`); } // OCS-07B: recipes that run minutes predate walk detection
  else assert.throws(() => recipes[id](), /front row, so there is no public lot|Face the office door into the public lot/, `${id}: a NEW yard office must be refused (legacy exception not exploitable)`);
  n++; console.log(`PASS ${id}: graphs edge-for-edge and ${ref.days}-day trace identical to abaf108${id.includes('legacy') ? '; a new yard office is refused' : '; same starting save'}`);
}
console.log(`${n} legacy equivalence fixtures passed`);
