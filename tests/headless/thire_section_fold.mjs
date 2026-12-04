// Tutorial "Tap Hire Porter" (MI R2 corrections: panels use named views, no section selector). Hire lives in Operate's
// Team view. Expanded panel showing Team with Hire Porter below a short screen's fold: the coach keeps the real step and
// the ring scrolls the button into view. Compact panel (details hidden): the coach names the Team view and rings its
// switcher button. Native resolveStep/guideTarget over a stubbed DOM; rendered taps are covered by Playwright reruns.
// Not physical Safari.
import assert from 'node:assert/strict';
import { UI } from '../../js/ui.js';
import { makeMaple } from '../../js/maple.js';
import { BEATS } from '../../js/tutorial.js';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('PASS ' + name); };
globalThis.document ??= {}; // resolveStep only checks that a document exists
const hire = BEATS.find((b) => b.id === 'hire').steps[1];
const TEAM = '.sheet .view-switch [data-v="Team"]';

function fixture({ tall = true, view = 'Team', rendered = true, visible = false, laidOut = true, revealWorks = true, tab = 'operate' } = {}) {
  const sim = makeMaple(11), ui = Object.create(UI.prototype); sim.s.tut = { ...sim.s.tut, on: true };
  const teamBtn = { id: 'view:Team', visible: true };
  const control = { id: 'hirePorter', visible, getClientRects: () => (laidOut || visible ? [{}] : []) };
  const heading = { dataset: { section: 'Hire capacity' }, closest: () => ({ dataset: { view: 'Team' } }) };
  const reveals = [];
  ui.g = { sim, audio: { unlock() {}, play() {} }, rend: { view: 0 } };
  ui.title = false; ui.modalOpen = () => false; ui.tab = tab; ui.sectionMenuKey = null; ui.sel = null; ui.tool = null;
  ui.sheetTall = tall; ui.panelViews = { operate: view }; ui.sectionChoice = null;
  ui.placementMismatch = () => null; ui.timeLocked = () => false;
  ui.root = {
    querySelector: (s) => (s === TEAM ? teamBtn : s === hire.sel ? (rendered ? control : null) : null),
    querySelectorAll: (s) => (s === '.sheet h3[data-section]' && rendered ? [heading] : s === TEAM ? [teamBtn] : s === hire.sel && rendered ? [control] : []),
  };
  ui.guideVisible = (el) => !!el && el.visible !== false;
  ui.revealGuideEl = (el) => { reveals.push(el.id); if (revealWorks && el === control) { el.visible = true; return true; } return false; };
  const ring = () => { const step = ui.resolveStep(hire); ui.guideStep = step; ui.guideKey = 'hire:1' + (step.redirect || ''); return { step, target: ui.guideTarget() }; };
  return { ui, teamBtn, control, reveals, ring };
}

test('Expanded panel on Team, Hire Porter rendered below the fold: the coach keeps "Tap Hire Porter" (no view loop)', () => {
  const f = fixture(); const step = f.ui.resolveStep(hire);
  assert.equal(step.redirect, undefined, 'no view redirect');
  assert.match(step.t, /Hire Porter/); assert.equal(step.sel, hire.sel);
  assert.match(hire.d, /open <b>Team<\/b>/, 'step text names the Team view, not a section selector'); assert.doesNotMatch(hire.d, /section selector/);
});

test('the ring scrolls Hire Porter into view once and points at it', () => {
  const f = fixture(); const { target } = f.ring();
  assert.deepEqual(f.reveals, ['hirePorter']); assert.equal(target.el, f.control); assert.equal(target.lbl, 'Tap here');
});

test('Compact panel (Hire Porter has no layout box): the coach says Open Team and rings the Team view button', () => {
  for (const view of ['Today', 'Team']) {
    const f = fixture({ tall: false, view, laidOut: false, revealWorks: false }); const { step, target } = f.ring();
    assert.equal(step.redirect, 'section'); assert.match(step.t, /Open <b>Team<\/b>/); assert.match(step.d, /Tap <b>Team<\/b> at the top of the panel/);
    assert.doesNotMatch(step.d, /section selector/); assert.equal(target.el, f.teamBtn); assert.equal(target.lbl, 'Open Team');
  }
});

test('Expanded panel on another view: no redirect; the guide opens Team itself (revealGuideEl with the selector)', () => {
  const f = fixture({ view: 'Property', laidOut: false }); assert.equal(f.ui.resolveStep(hire).redirect, undefined);
});

test('Hire not rendered at all: no view to name, no redirect; a visible control is unchanged', () => {
  assert.equal(fixture({ rendered: false, tall: false }).ui.resolveStep(hire).redirect, undefined);
  const v = fixture({ visible: true, tall: false }); assert.equal(v.ui.resolveStep(hire).redirect, undefined);
});

test('evaluating the coach writes no game state', () => {
  const f = fixture({ tall: false, laidOut: false }); const before = JSON.stringify(f.ui.g.sim.s); for (let i = 0; i < 20; i++) f.ring();
  assert.equal(JSON.stringify(f.ui.g.sim.s), before);
});

console.log(`${n} hire section fold checks passed (stubbed DOM, not Safari)`);
