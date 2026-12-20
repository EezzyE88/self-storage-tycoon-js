import assert from 'node:assert/strict';
import { MIN_PER_DAY, TICKS_PER_SEC_1X } from '../../js/data.js';
import { makeMaple } from '../../js/maple.js';
import { readFileSync } from 'node:fs';
assert.equal(TICKS_PER_SEC_1X, 6, "six minutes per second");
for (const [speed, seconds] of [[1,240],[2,120],[4,60]]) {
  const sim = makeMaple(4242), start = sim.s.t;
  const ticks = seconds * TICKS_PER_SEC_1X * speed;
  for (let n=0;n<ticks;n++) sim.step();
  assert.equal(sim.s.t-start, MIN_PER_DAY, `${speed}x advances exactly one day in ${seconds}s`);
}
const ui = readFileSync('js/ui.js','utf8');
for (const seconds of [240,120,60]) assert.ok(ui.includes(`${seconds}-second day`));
console.log('PASS 240/120/60-second days, unchanged one-minute simulation ticks, and speed guidance');
