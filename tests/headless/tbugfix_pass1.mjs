// Pass 1 bugfix regressions:
// 1) Business sandbox Goal "None" button highlights as selected when no goal is set.
// 2) Sandbox setup modal places Demonstration facilities before the sticky .sb-launch footer so nothing clips underneath.
// 3) Title choice buttons align multi-line labels left (e.g. Scenario Designer).
// 4) Desk panel allows sufficient height on phone viewports to avoid slicing the bottom Work button behind the footer.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeSandbox } from '../../js/scenarios.js';
import { UI } from '../../js/ui.js';

let passed = 0;
function check(name, fn) {
  fn();
  console.log('PASS ' + name);
  passed++;
}

const uiSrc = readFileSync(new URL('../../js/ui.js', import.meta.url), 'utf8');
const cssSrc = readFileSync(new URL('../../css/game.css', import.meta.url), 'utf8');

check('sandboxHtml highlights None goal when B.goal is null and switches highlight when a goal is set', () => {
  const sim = makeSandbox({ kind: 'business', start: 'starter', goal: null });
  const stub = Object.create(UI.prototype);
  stub.g = { sim };
  const htmlNone = stub.sandboxHtml();
  assert.match(htmlNone, /class="btn sm pri" aria-pressed="true" data-a="sbSet" data-k="goal" data-v='null'>None</);
  assert.doesNotMatch(htmlNone, /class="btn sm pri" aria-pressed="true" data-a="sbSet" data-k="goal" data-v='"occ"'>/);

  sim.dispatch({ type: 'sbSet', k: 'goal', v: 'occ' });
  const htmlOcc = stub.sandboxHtml();
  assert.match(htmlOcc, /class="btn sm " aria-pressed="false" data-a="sbSet" data-k="goal" data-v='null'>None</);
  assert.match(htmlOcc, /class="btn sm pri" aria-pressed="true" data-a="sbSet" data-k="goal" data-v='"occ"'>90% leased</);
});

check('showSandbox places fo-demos before sticky sb-launch footer', () => {
  const fnStart = uiSrc.indexOf('showSandbox() {');
  const fnEnd = uiSrc.indexOf('portfolioAttention(sim)', fnStart);
  assert.ok(fnStart > 0 && fnEnd > fnStart);
  const body = uiSrc.slice(fnStart, fnEnd);
  const demosIdx = body.indexOf('<details class="fo-demos">');
  const launchIdx = body.indexOf('<div class="row sb-launch">');
  assert.ok(demosIdx > 0 && launchIdx > 0, 'both fo-demos and sb-launch exist');
  assert.ok(demosIdx < launchIdx, 'fo-demos must appear before sticky sb-launch');
});

check('title choice buttons left-align multi-line labels with gap', () => {
  const m = cssSrc.match(/\.title \.choices \.btn \{[^}]+\}/);
  assert.ok(m, 'title choices btn rule exists');
  assert.match(m[0], /text-align:\s*left/);
  assert.match(m[0], /gap:\s*12px/);
});

check('desk-panel max-height gives phone Work tab room above sticky footer', () => {
  const m = cssSrc.match(/#ui \.desk-panel \{[^}]+\}/);
  assert.ok(m, 'desk-panel rule exists');
  assert.match(m[0], /max-height:\s*min\(72dvh,\s*620px\)/);
});

console.log(`PASS tbugfix_pass1 (${passed}/${passed})`);
