// MI R2 corrections: panels have no visible section selector, section menu or shortcut row; the named view switcher is
// the only visible navigation. Section keys stay on the headings for internal routing (jumps, links, diagnostics,
// tutorial). Tutorial Pricing/Jobs steps ring the owning view's switcher button, and choosing the view records the same
// read-only flags the section selector used to. Native UI methods (renderSheet, onClick, guideTarget, stepState) over a
// stubbed DOM plus stylesheet source; rendered taps are covered by the Playwright reruns. Not physical Safari.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { UI } from '../../js/ui.js';
import { makeMaple } from '../../js/maple.js';
import { BEATS, stepState, curBeat } from '../../js/tutorial.js';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('PASS ' + name); };
const pricing = BEATS.find((b) => b.id === 'pricing').steps[1];
const jobs = BEATS.find((b) => b.id === 'repair').steps.find((st) => st.section);

// Production renderSheet over a stub box that keeps the last HTML; querySelector understands the few selectors the
// view handler asks for (the body, and the first section heading of a view pane).
function panel(tab, { tut = false, tall = true } = {}) {
  const sim = makeMaple(32); sim.s.tut = tut ? { ...sim.s.tut, on: true, flags: {} } : { on: false, done: true, flags: {} };
  let html = ''; const ui = Object.create(UI.prototype), done = [];
  const firstSection = (view) => { const i = html.indexOf(`data-view="${view}"`); if (i < 0) return null; const m = /<h3 data-section="([^"]+)"/.exec(html.slice(i)); return m ? { dataset: { section: m[1] } } : null; };
  const bodyEl = { scrollTop: 0, querySelector: (s) => { const m = /data-view="([^"]+)"\] h3\[data-section\]/.exec(s); return m ? firstSection(m[1]) : null; } };
  const box = { querySelector: (s) => (s === '.body' ? bodyEl : null), querySelectorAll: () => [], firstChild: null };
  Object.defineProperty(box, 'innerHTML', { get: () => html, set: (v) => { html = v; box.firstChild = v ? { classList: { add() {} } } : null; } });
  ui.g = { sim, company: null, audio: { unlock() {}, play() {} }, rend: { view: 0, setSelection() {}, setView() {}, setOverlay() {}, setPreview() {} } };
  ui.tab = tab; ui.sel = null; ui.sheetTall = tall; ui.$ = () => box; ui.root = { querySelector: () => null, querySelectorAll: () => [] };
  ui.sfx = () => {}; ui.syncFeedbackProperty = () => {}; ui.syncFloorUi = () => {}; ui.do = (cmd) => { done.push(cmd); if (cmd.type === 'tutFlag') sim.s.tut.flags[cmd.flag] = true; };
  ui.renderSheet(true);
  const click = (a, v) => ui.onClick({ target: { closest: () => ({ dataset: { a, v } }) } });
  return { ui, sim, html: () => html, click, done };
}

test('no visible section selector, section menu or shortcut row in Operate, Business or Growth (compact and expanded)', () => {
  for (const tab of ['operate', 'business', 'growth']) for (const tall of [true, false]) {
    const h = panel(tab, { tall }).html();
    assert.doesNotMatch(h, /data-section-picker|section-shortcuts|data-section-menu|Choose section/, `${tab} ${tall ? 'expanded' : 'compact'}`);
    assert.match(h, /<nav class="view-switch"/, `${tab} keeps the view switcher ${tall ? 'expanded' : 'compact'}`);
  }
});
test('internal routing kept: section keys stay on headings, in the views the spec names', () => {
  const want = { operate: { 'Work queue': 'Today', 'Hire capacity': 'Team', 'Manager log': null, Overlays: 'Property', Carts: 'Property', Policies: 'Property', Staff: 'Team' },
    business: { 'Bills &amp; reserve': 'Money', Financing: 'Money', Collections: 'Tenants', 'New-tenant rents': 'Prices', 'Your market': 'Prices', 'Operating performance': 'Performance' },
    growth: { 'Growth Readiness': 'Next step', 'Customer experience': 'Progress', Lessons: 'Progress', 'What needs attention': 'Progress' } };
  for (const [tab, keys] of Object.entries(want)) {
    const h = panel(tab).html();
    for (const [key, view] of Object.entries(keys)) {
      if (view === null) continue; const at = h.indexOf(`<h3 data-section="${key}"`); assert.ok(at > 0, `${tab}: ${key} tagged`);
      const pane = h.lastIndexOf('data-view="', at); assert.equal(h.slice(pane + 11, h.indexOf('"', pane + 11)), view, `${key} in ${view}`);
    }
  }
});
test('the attention and diagnostic jump handler (data-a="section") still opens the owning view', () => {
  const p = panel('business'); p.ui.panelViews = { business: 'Money' }; p.ui.renderSheet(true);
  p.ui.$ = () => ({ querySelector: (s) => (s === '.body' ? { querySelectorAll: () => [], getBoundingClientRect: () => ({ top: 0 }) } : null), querySelectorAll: () => [] });
  assert.doesNotThrow(() => p.click('section', 'Collections')); assert.equal(p.ui.sectionChoice.label, 'Collections');
});
test('tutorial Pricing step rings the Prices view button and names the view', () => {
  assert.equal(pricing.sel, '.sheet .view-switch [data-v="Prices"]'); assert.equal(pricing.lbl, 'Choose Prices'); assert.match(pricing.d, /tap <b>Prices<\/b> at the top/); assert.doesNotMatch(pricing.d, /section selector/);
  assert.deepEqual(pricing.section, ['business', 'New-tenant rents', 'Prices']);
  const sim = makeMaple(11), ui = Object.create(UI.prototype), btn = { id: 'Prices', visible: true }; sim.s.tut = { ...sim.s.tut, on: true };
  ui.g = { sim, audio: { unlock() {}, play() {} }, rend: { view: 0 } }; ui.title = false; ui.modalOpen = () => false; ui.tab = 'business'; ui.sel = null; ui.tool = null; ui.sectionMenuKey = null;
  ui.root = { querySelector: (s) => (s === pricing.sel ? btn : null), querySelectorAll: (s) => (s === pricing.sel ? [btn] : []) }; ui.guideVisible = (el) => !!el?.visible; ui.revealGuideEl = () => false;
  ui.guideStep = pricing; ui.guideKey = 'k'; const t = ui.guideTarget(); assert.equal(t.el, btn); assert.equal(t.lbl, 'Choose Prices');
});
test('choosing Prices records the chosen section and pricingSeen (tutorial on); not recorded outside the tutorial', () => {
  const p = panel('business', { tut: true, tall: false }); p.click('panelView', 'Prices');
  assert.equal(p.ui.panelViews.business, 'Prices'); assert.equal(p.ui.sheetTall, true, 'choosing a view expands the panel');
  assert.deepEqual(p.ui.sectionChoice, { tab: 'business', label: 'New-tenant rents' }); assert.equal(p.sim.s.tut.flags.pricingSeen, true);
  const q = panel('business'); q.click('panelView', 'Prices'); assert.deepEqual(q.done.filter((c) => c.type === 'tutFlag'), [], 'no tutorial flag outside the tutorial');
});
test('tutorial Jobs step rings the Today view button; choosing Today records jobsSeen', () => {
  assert.ok(jobs); assert.equal(jobs.sel, '.sheet .view-switch [data-v="Today"]'); assert.match(jobs.d, /tap <b>Today<\/b> at the top/); assert.doesNotMatch(jobs.d, /section selector/);
  const p = panel('operate', { tut: true, tall: false }); p.click('panelView', 'Today');
  assert.deepEqual(p.ui.sectionChoice, { tab: 'operate', label: 'Work queue' }); assert.equal(p.sim.s.tut.flags.jobsSeen, true);
});
test('step done() and beat order are unchanged: the Pricing beat completes from the chosen section and its flags', () => {
  const beat = BEATS.find((b) => b.id === 'pricing'); assert.equal(BEATS.indexOf(beat), 4); assert.equal(beat.steps.length, 3);
  const sim = makeMaple(20260929); sim.s.tut.beat = 4;
  assert.equal(curBeat(sim).id, 'pricing'); assert.equal(stepState(sim, { tab: 'business', sel: null, sectionChoice: { tab: 'business', label: 'New-tenant rents' } }).cur, 2);
  assert.equal(beat.check(sim), false); sim.s.tut.flags.pricingSeen = true; sim.s.tut.flags.pricingAck = true; assert.equal(beat.check(sim), true);
});
test('no tutorial or lesson step text still points at a section selector', () => {
  const src = readFileSync('js/tutorial.js', 'utf8'); assert.doesNotMatch(src, /section selector/); assert.doesNotMatch(src, /data-section-picker/);
});
test('view switching writes no game state outside the read-only tutorial flags', () => {
  const p = panel('operate'); const before = JSON.stringify(p.sim.s); for (const v of ['Team', 'Property', 'Today']) p.click('panelView', v);
  assert.equal(JSON.stringify(p.sim.s), before);
});
test('stylesheet: the switcher shows in the compact panel too (no compact rule hides it)', () => {
  const css = readFileSync('css/game.css', 'utf8'); assert.doesNotMatch(css, /\.sheet\.compact \.view-switch \{ display:none/);
  assert.match(css, /#ui \.view-switch \{[^}]*overflow-x:auto/, 'one row that scrolls if it cannot fit (labels never shortened)');
});
console.log(`${n} view-switch ring checks passed (stubbed DOM + stylesheet source, not Safari)`);
