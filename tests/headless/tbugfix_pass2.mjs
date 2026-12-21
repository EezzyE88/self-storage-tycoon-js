// Pass 2 bugfix regressions:
// 1) Operating-facility acquisition cards stack description and .acq-facts on separate block lines (no inline collision).
// 2) Pricing strategy card header does not duplicate "Manual · Manual" in manual mode (with or without Manager).
// 3) Staffing hire evidence and pricing trade-off copy use proper singular/plural grammar for counts of 1.
// 4) Request settings modal toggle button has top margin separation from the status card above it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeSandbox } from '../../js/scenarios.js';
import { strategyCardHtml } from '../../js/pricingpolicyui.js';
import { staffingEvidence } from '../../js/economics.js';

let passed = 0;
function check(name, fn) {
  fn();
  console.log('PASS ' + name);
  passed++;
}

const cssSrc = readFileSync(new URL('../../css/game.css', import.meta.url), 'utf8');
const ppuiSrc = readFileSync(new URL('../../js/pricingpolicyui.js', import.meta.url), 'utf8');

check('acq-facility small elements are styled as block so badge, description and facts do not collide inline', () => {
  assert.match(cssSrc, /\.item\.acq-facility\s+small\s*\{[^}]*display\s*:\s*block/);
});

check('strategyCardHtml avoids duplicate Manual · Manual header with and without Manager', () => {
  const sim = makeSandbox({ kind: 'business', start: 'starter', goal: null });
  const uiStub = { sim, g: { company: { active: 0, props: [{ name: 'Starter Facility' }] } }, propToken: () => 'tok' };
  const htmlNoMgr = strategyCardHtml(uiStub);
  assert.match(htmlNoMgr, /<p class="pp-head"><b>Starter Facility<\/b> · Manual<\/p>/);
  assert.doesNotMatch(htmlNoMgr, /Manual · Manual/);

  sim.s.staff.push({ id: 99, role: 'manager', name: 'Alex' });
  const htmlWithMgr = strategyCardHtml(uiStub);
  assert.match(htmlWithMgr, /<p class="pp-head"><b>Starter Facility<\/b> · Manual · Manager band review on<\/p>/);
  assert.doesNotMatch(htmlWithMgr, /Manual · Manual/);
});

check('staffingEvidence and pricing trade-off copy use proper singular/plural grammar', () => {
  const sim = makeSandbox({ kind: 'business', start: 'starter', goal: null });
  // Starter facility begins with 1 unit awaiting preparation (Unit 1007).
  const porterEv = staffingEvidence(sim, 'porter');
  assert.match(porterEv.evidence, /\b1 unit awaits preparation\./);
  assert.doesNotMatch(porterEv.evidence, /\b1 units await preparation\./);
  assert.match(porterEv.evidence, /\$\d+\/mo of new-tenant rent/);

  // Manager with 0 open repairs uses plural; with 1 open repair uses singular.
  const mgrZero = staffingEvidence(sim, 'manager');
  assert.match(mgrZero.evidence, /\b0 repairs await assignment\./);
  sim.s.tasks.push({ id: 9999, type: 'repair', assigned: null, queued: null, hrs: 2 });
  const mgrOne = staffingEvidence(sim, 'manager');
  assert.match(mgrOne.evidence, /\b1 repair awaits assignment\./);
  assert.doesNotMatch(mgrOne.evidence, /\b1 repairs await assignment\./);

  // Pricing trade-off verb agreement for singular ready unit.
  assert.match(ppuiSrc, /r\.ready === 1 \? 'earns' : 'earn'/);
});

check('Request settings modal toggle button has top margin separation from the status card', () => {
  assert.match(cssSrc, /#modal\s+\.modal\s+\[data-a="requestMode"\]\s*\{[^}]*margin-top\s*:\s*8px/);
});

console.log(`PASS tbugfix_pass2 (${passed}/4)`);
