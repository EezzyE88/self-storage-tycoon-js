import {useHistoricalDemand} from './gp01_legacy_demand.mjs';
// Real-graduation baseline (Nov 22 prototypes, challenge 6): completes the current 20-beat Maple tutorial with
// ordinary dispatches (tests/headless/gradrun.mjs) and pins the graduated state to digests recorded on master
// 8d19cf4a34746a26b651091b80047675b83d4b5d. If the new scenario rules leaked into Maple, the tutorial, the economy
// or career progression, these digests would move. Native headless only; physical Safari NOT TESTED.
import { createHash } from 'node:crypto';
import { makeMaple } from '../../js/maple.js';
import { graduate } from './gradrun.mjs';
// Re-pinned for The Art of Longevity: Maple Street's own pacing changed on purpose (daytime visits, a hello, no 15-day wait),
// so graduation arrives days earlier. Career economics after graduation stay pinned to the old master by tmghub3_shim/tmghub6.
const EXPECTED = JSON.parse(process.env.GRAD_EXPECTED || 'null') || {
  '11': '65fff0b5ef53dc73', '12': '8190f84d9e4a3eff',
};
let fails = 0;
const digest = (sim) => { const s = sim.s; const u = sim.objs('unit');
  const core = { day: sim.day, t: s.t, cash: Math.round(s.cash * 100), units: u.length, operating: u.filter((x) => x.cstate === 'operating').length,
    roll: Math.round(sim.rentRoll() * 100), staff: s.staff.map((x) => x.role).join('+'), gradDay: s.tut.gradDay ?? null, coTier: s.coTier ?? null,
    leases: Object.values(s.leases).map((L) => [L.unit, L.rent]).sort((a, b) => a[0] - b[0]), rng: s.rngS, scenario: s.scenario ?? null };
  return { core, hash: createHash('sha256').update(JSON.stringify(core)).digest('hex').slice(0, 16) }; };
for (const seed of [11, 12]) {
  const sim = makeMaple(seed); const ok = await graduate(sim);
  useHistoricalDemand(sim); // only the original post-graduation replay is normalized
  for (let i = 0; i < 4 * 1440; i++) { sim.step(); sim.events.length = 0; } // four ordinary post-graduation days
  const D = digest(sim);
  const good = ok && sim.s.tut.done && !sim.s.scenario && (EXPECTED[seed] === D.hash);
  if (!good) fails++;
  console.log(`${good ? 'PASS' : 'FAIL'} seed ${seed} graduates through the real tutorial (day ${D.core.day}, ${D.core.units} units, roll $${D.core.roll / 100}, ${D.core.staff}) and matches the pinned digest ${EXPECTED[seed]} (got ${D.hash})`);
}
if (fails) { console.log(`FAIL: ${fails} graduation baseline check(s) failed`); process.exit(1); }
console.log('ALL PASS: 2 real-graduation baseline checks; physical Safari NOT TESTED');
