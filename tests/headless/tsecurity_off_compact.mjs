// Act III "Turn the Security overlay off" after Back to map (MI R2 corrections: named views, no section selector). The
// Operate panel is compact, so the Property view's Overlays (and the Security button) are hidden. The coach must name the
// Property view and ring its switcher button, then return to the real step once Security is reachable in the expanded
// panel. Native resolveStep/guideTarget over a stubbed DOM; rendered taps are covered by Playwright reruns.
import assert from 'node:assert/strict';
import { UI } from '../../js/ui.js';
import { makeMaple } from '../../js/maple.js';
import { BEATS, LESSONS } from '../../js/tutorial.js';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('PASS ' + name); };
globalThis.document ??= {};
const off = BEATS.find((b) => b.id === 'overlays').steps.find((st) => /Turn on the <b>Security<\/b> overlay/.test(st.t)) /* since The Art of Longevity the overlay is switched on once and clears itself; the panel guidance is the same */;
const hire = BEATS.find((b) => b.id === 'hire').steps[1];
const btnSel = (v) => `.sheet .view-switch [data-v="${v}"]`;

// laidOut: the control has a layout box (false = inside display:none, as in the compact panel's hidden details).
function fixture({ step = off, section = 'Overlays', view = 'Property', tall = false, laidOut = false, visible = false } = {}) {
  const sim = makeMaple(11), ui = Object.create(UI.prototype); sim.s.tut = { ...sim.s.tut, on: true };
  const viewBtn = { id: 'view:' + view, visible: true };
  const control = { id: 'control', visible, getClientRects: () => (laidOut || visible ? [{}] : []) };
  const heading = { dataset: { section }, closest: () => ({ dataset: { view } }) };
  ui.g = { sim, audio: { unlock() {}, play() {} }, rend: { view: 0, overlay: 'security' } };
  ui.title = false; ui.modalOpen = () => false; ui.tab = 'operate'; ui.sectionMenuKey = null; ui.sel = null; ui.tool = null;
  ui.sheetTall = tall; ui.panelViews = { operate: view }; ui.sectionChoice = null;
  ui.placementMismatch = () => null; ui.timeLocked = () => false;
  ui.root = {
    querySelector: (s) => (s === btnSel(view) ? viewBtn : s === step.sel ? control : null),
    querySelectorAll: (s) => (s === '.sheet h3[data-section]' ? [heading] : s === btnSel(view) ? [viewBtn] : s === step.sel ? [control] : []),
  };
  ui.guideVisible = (el) => !!el && el.visible !== false;
  ui.revealGuideEl = () => false;
  const ring = () => { const st = ui.resolveStep(step); ui.guideStep = st; ui.guideKey = 'k' + (st.redirect || ''); return { step: st, target: ui.guideTarget() }; };
  return { ui, viewBtn, control, ring };
}

test('compact panel hides Security: coach says Open Property, ring on the Property view button', () => {
  const f = fixture(); const { step, target } = f.ring();
  assert.equal(step.redirect, 'section'); assert.match(step.t, /Open <b>Property<\/b>/); assert.match(step.d, /Turn on the Security overlay/);
  assert.equal(target.el, f.viewBtn); assert.equal(target.lbl, 'Open Property');
});

test('the Security step text names the Property view, not a section selector', () => {
  const steps = [...BEATS, ...LESSONS].flatMap((b) => b.steps || []).filter((st) => /data-a="overlay"\]\[data-v="security"\]/.test(st.sel || '') && /In the Operate panel/.test(st.d || ''));
  assert.ok(steps.length); for (const on of steps) { assert.match(on.d, /open <b>Property<\/b>/); assert.doesNotMatch(on.d, /section selector/); }
});

test('Property shown in the expanded panel, Security visible: the real turn-off step returns, ring on Security', () => {
  const f = fixture({ tall: true, visible: true }); const { step, target } = f.ring();
  assert.equal(step.redirect, undefined); assert.match(step.t, /Security<\/b> overlay/); assert.equal(target.el, f.control);
});

test('Hire fold fix kept: a laid-out Hire Porter in the expanded Team view keeps the real step; compact asks to open Team', () => {
  const f = fixture({ step: hire, section: 'Hire capacity', view: 'Team', tall: true, laidOut: true }); const step = f.ui.resolveStep(hire);
  assert.equal(step.redirect, undefined); assert.match(step.t, /Hire Porter/);
  const h = fixture({ step: hire, section: 'Hire capacity', view: 'Team', laidOut: false }); const r = h.ui.resolveStep(hire);
  assert.equal(r.redirect, 'section', 'hidden (compact) Hire Porter asks to open Team'); assert.match(r.t, /Open <b>Team<\/b>/);
});

test('evaluating the coach writes no game state', () => {
  const f = fixture(); const before = JSON.stringify(f.ui.g.sim.s); for (let i = 0; i < 20; i++) f.ring();
  assert.equal(JSON.stringify(f.ui.g.sim.s), before);
});

console.log(`${n} security turn-off compact panel checks passed (stubbed DOM, not Safari)`);
