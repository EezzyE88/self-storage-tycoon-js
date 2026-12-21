// Pass 3 bugfix regressions:
// 1) Growth Operational stability uses proper singular/plural grammar for 1 unit, 1 asset, and 1 day.
// 2) View a floor and vertical-review modals set flex:1 on their header <h2> so the close button sits flush-right.
// 3) Menu list action buttons stack title and <small> subtitle cleanly left-aligned with flexible min-height.
// 4) Bottom Desk bar #liveLook and #flowAction do not shrink-crush their labels when Watching · Advance is active.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeSandbox } from '../../js/scenarios.js';
import { growthReadiness } from '../../js/economics.js';

let passed = 0;
function check(name, fn) {
  fn();
  console.log('PASS ' + name);
  passed++;
}

const cssSrc = readFileSync(new URL('../../css/game.css', import.meta.url), 'utf8');
const uiSrc = readFileSync(new URL('../../js/ui.js', import.meta.url), 'utf8');

check('growthReadiness Operational stability uses singular/plural grammar for units, assets, and days', () => {
  const sim = makeSandbox({ kind: 'business', start: 'starter', goal: null });
  // Starter facility begins with 1 unit to prepare (Unit 1007), 0 failed assets, 0 days oldest unassigned.
  const r0 = growthReadiness(sim);
  const op0 = r0.checks.find(c => c.label === 'Operational stability');
  assert.ok(op0, 'Operational stability check present');
  assert.match(op0.detail, /\b1 unit to prepare;/);
  assert.doesNotMatch(op0.detail, /\b1 units to prepare;/);
  assert.match(op0.detail, /\b0 failed\/unreliable access or climate assets;/);
  assert.match(op0.detail, /\b0 days\./);

  // Set oldest unassigned task age to 1 day and fail 1 gate/access asset.
  const t0 = sim.s.tasks.find(t => !t.assigned && !t.queued);
  assert.ok(t0, 'unassigned task present');
  t0.created = sim.s.t - 1440;
  const gate = sim.objs('gate')[0];
  assert.ok(gate, 'gate object present');
  gate.cond = 0;
  const r1 = growthReadiness(sim);
  const op1 = r1.checks.find(c => c.label === 'Operational stability');
  assert.match(op1.detail, /\b1 failed\/unreliable access or climate asset;/);
  assert.doesNotMatch(op1.detail, /\b1 failed\/unreliable access or climate assets;/);
  assert.match(op1.detail, /\b1 day\./);
  assert.doesNotMatch(op1.detail, /\b1 days\./);
});

check('View a floor and vertical-review modal headers flex-grow <h2> so close button aligns flush-right', () => {
  assert.match(uiSrc, /<div class="modal floors"><div class="row"><h2 style="flex:1">View a floor<\/h2>/);
  assert.match(uiSrc, /<div class="row"><h2 id="fin-title" style="flex:1">Upper-floor project/);
  assert.match(uiSrc, /<div class="row"><h2 id="vr-title" style="flex:1">Building \$\{id\}/);
});

check('Menu list action buttons stack left-aligned with min-height and block <small> subtitles', () => {
  assert.match(cssSrc, /\.menu-list \.btn\s*\{[^}]*flex-direction:\s*column[^}]*align-items:\s*flex-start[^}]*text-align:\s*left[^}]*min-height:\s*48px/);
  assert.match(cssSrc, /\.menu-list \.btn small\s*\{[^}]*display:\s*block/);
});

check('Bottom Desk bar #liveLook and #flowAction keep flex-shrink:0 and horizontal padding', () => {
  assert.match(cssSrc, /#rhythm #liveLook\s*\{[^}]*flex-shrink:\s*0[^}]*padding-inline:\s*10px/);
  assert.match(cssSrc, /#rhythm #flowAction\s*\{[^}]*flex-shrink:\s*0[^}]*padding-inline:\s*10px/);
  assert.match(cssSrc, /#rhythm #desk:not\(\[hidden\]\)\s*\{[^}]*flex:\s*1 1 auto/);
});

console.log(`PASS tbugfix_pass3 (${passed}/4)`);
