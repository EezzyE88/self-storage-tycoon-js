// MI R2 corrections (successor of 207880f): attention dismissal rules, recovery of dismissed items with nothing active,
// complete multi-unit customer accounts in Tenants, and Business compact financial triage metrics. Production
// attentionItems / stripHtml / fullListHtml / collectionsHtml / dockSummary / onClick over a Maple save with synthetic
// display set-up (late accounts, repair jobs, an owner request); DOM stubbed. Not rendered, not physical Safari.
import assert from 'node:assert/strict';
import { UI } from '../../js/ui.js';
import { makeMaple } from '../../js/maple.js';
import { Sim } from '../../js/sim.js';
import { attentionItems, stripHtml, fullListHtml } from '../../js/mgmtviews.js';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('PASS ' + name); };
function fixture({ tab = 'operate' } = {}) {
  const sim = makeMaple(32); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.speed = 0;
  const ui = Object.create(UI.prototype); let html = '';
  const box = { querySelector: () => null, querySelectorAll: () => [], firstChild: null };
  Object.defineProperty(box, 'innerHTML', { get: () => html, set: (v) => { html = v; box.firstChild = v ? { classList: { add() {} } } : null; } });
  ui.g = { sim, company: null, audio: { unlock() {}, play() {} }, rend: { view: 0, setSelection() {}, setView() {}, setOverlay() {}, setPreview() {} } };
  ui.tab = tab; ui.sel = null; ui.sheetTall = true; ui.$ = () => box; ui.root = { querySelector: () => null, querySelectorAll: () => [] };
  ui.sfx = () => {}; ui.syncFeedbackProperty = () => {}; ui.syncFloorUi = () => {}; ui.renderBadges = () => {};
  const click = (a, v) => ui.onClick({ target: { closest: () => ({ dataset: { a, v } }) } });
  return { sim, ui, click, html: () => html };
}
const jobs = (sim) => { const L = sim.objs('light'); L[0].cond = 0.1; L[1].cond = 0.4; L[2].cond = 0.4; for (const o of L.slice(0, 3)) sim.ensureRepairTask(o); };
const late = (sim, L, status, days, extra = {}) => Object.assign(L, { status, dueSince: sim.day - days }, extra);

test('urgent repair jobs are time-critical and cannot be dismissed; ordinary waiting jobs can', () => {
  const { sim, ui } = fixture(); jobs(sim);
  const items = attentionItems(ui, 'operate'), urgent = items.filter((x) => x.group === 'urgent'), waiting = items.filter((x) => x.group === 'job');
  assert.ok(urgent.length >= 1); assert.ok(urgent.every((x) => x.kind === 'critical' && x.dismissible === false));
  assert.ok(waiting.length >= 2); assert.ok(waiting.every((x) => x.kind === 'waiting' && x.dismissible));
  assert.doesNotMatch(fullListHtml(items, [], 'Today').split(urgent[0].key)[1].split('data-attn=')[0], /attnDismiss/, 'no Dismiss button on the urgent row');
});
test('owner decisions, lien-notice and auction deadlines, and bills above cash are never dismissible', () => {
  const { sim, ui } = fixture({ tab: 'business' }); const Ls = Object.values(sim.s.leases);
  late(sim, Ls[0], 'auction', 50, { auctionDay: sim.day + 3 }); late(sim, Ls[1], 'notice', 40, { noticeUntil: sim.day + 9 }); late(sim, Ls[2], 'pastdue', 6);
  sim.s.cash = -500; sim.convo({ key: 'qa', who: 'Tenant', text: 'Can I move?', sev: 'attention', actions: [{ label: 'Yes' }, { label: 'No' }], def: 1, auto: 1 });
  const biz = attentionItems(ui, 'business'), ops = attentionItems(ui, 'operate');
  for (const it of [...biz.filter((x) => x.kind !== 'waiting'), ...ops.filter((x) => x.kind === 'decision')]) assert.equal(it.dismissible, false, it.title);
  assert.ok(biz.some((x) => x.group === 'bills') || sim.financialPosition().committed === 0, 'bills item present when bills exceed cash');
  assert.ok(biz.find((x) => x.key.endsWith(':auction')) && biz.find((x) => x.key.endsWith(':notice')));
  assert.ok(ops.some((x) => x.kind === 'decision'), 'owner request listed');
});
test('the Dismiss handler refuses any non-waiting item, even if its key is sent directly', () => {
  const { sim, ui, click } = fixture(); jobs(sim); ui.setTab = () => {};
  const urgent = attentionItems(ui, 'operate').find((x) => x.group === 'urgent'); click('attnDismiss', urgent.key);
  assert.equal(ui.attnDismissedSet().has(urgent.key), false); assert.ok(ui.attnFor('operate').some((x) => x.key === urgent.key));
});
test('dismissing every waiting item leaves a path back: strip says "Nothing waiting · N dismissed · View"', () => {
  const { sim, ui, click } = fixture(); sim.s.tasks = []; sim.s.convos = []; const L = sim.objs('light'); L[1].cond = 0.4; L[2].cond = 0.4; sim.ensureRepairTask(L[1]); sim.ensureRepairTask(L[2]);
  for (const it of attentionItems(ui, 'operate')) click('attnDismiss', it.key);
  assert.equal(ui.attnFor('operate').length, 0); assert.equal(ui.attnDismissedItems('operate').length, 2);
  const strip = stripHtml(ui.attnFor('operate'), 3, ui.attnDismissedItems('operate').length);
  assert.match(strip, /data-a="attnAll">Nothing waiting · 2 dismissed · View</); assert.equal(stripHtml([], 3, 0), '', 'no strip when nothing is waiting or dismissed');
});
test('with nothing active the full list shows dismissed items openly, each with Restore; restoring brings it back', () => {
  const { sim, ui, click } = fixture(); sim.s.tasks = []; sim.s.convos = []; const L = sim.objs('light'); L[1].cond = 0.4; sim.ensureRepairTask(L[1]);
  const key = attentionItems(ui, 'operate')[0].key; click('attnDismiss', key);
  const list = fullListHtml(ui.attnFor('operate'), ui.attnDismissedItems('operate'), 'Today');
  assert.match(list, /Nothing is waiting for you here/); assert.match(list, /<h3 class="attn-dismissed-head">Dismissed · 1<\/h3>/); assert.doesNotMatch(list, /<details[^>]*attn-dismissed/, 'not behind a closed disclosure');
  assert.match(list, new RegExp(`data-a="attnRestore" data-v="${key}"`)); click('attnRestore', key); assert.equal(ui.attnFor('operate').length, 1);
});
test('with active items too, the strip always offers View all and names the dismissed count', () => {
  const { sim, ui, click } = fixture(); sim.s.tasks = []; sim.s.convos = []; jobs(sim); const w = attentionItems(ui, 'operate').find((x) => x.dismissible); click('attnDismiss', w.key);
  const strip = stripHtml(ui.attnFor('operate'), 3, ui.attnDismissedItems('operate').length); assert.match(strip, /View all 2 items waiting · 1 dismissed/);
});
test('multi-unit account with one late rental: the account lists every rental and the late row names the others', () => {
  const { sim, ui } = fixture({ tab: 'business' }); const s = sim.s, accs = Object.values(s.customerAccounts), a = accs.find((x) => x.leaseIds.length) || accs[0];
  const [L1, L2, L3] = Object.values(s.leases).filter((L) => !a.leaseIds.includes(L.id)).slice(0, 2).concat(s.leases[a.leaseIds[0]]);
  for (const o of accs) o.leaseIds = o.leaseIds.filter((id) => id !== L1.id && id !== L2.id); a.leaseIds = [L3.id, L1.id, L2.id];
  late(sim, L1, 'delinquent', 20);
  const h = ui.collectionsHtml(), num = (L) => s.objects[L.unit].num;
  const acct = h.slice(h.indexOf(`data-account="${a.id}"`)); assert.ok(h.includes(`data-account="${a.id}"`), 'account still listed although one rental is late');
  assert.equal(h.indexOf('<details class="item customer-account"'), h.indexOf(`<details class="item customer-account" data-account="${a.id}"`), 'the account with a late rental is listed first (action needed)');
  const summary = acct.slice(0, acct.indexOf('</details>'));
  assert.match(summary, /3 active rentals · 1 behind/); for (const L of [L1, L2, L3]) assert.match(summary, new RegExp(`\\b${num(L)}\\b`));
  assert.match(summary, new RegExp(`${num(L1)} \\(behind on rent\\)`));
  const row = h.slice(h.indexOf(`data-account-lease="${L1.id}"`)); const rowEnd = row.slice(0, row.indexOf('data-account-lease=', 10) > 0 ? row.indexOf('data-account-lease=', 10) : 4000);
  assert.match(rowEnd, /Same customer account/); assert.match(rowEnd, new RegExp(`Unit ${num(L2)} · current`)); assert.match(rowEnd, new RegExp(`Unit ${num(L3)} · current`));
});
test('single-rental accounts are unchanged: no "Same customer account" line', () => {
  const { sim, ui } = fixture({ tab: 'business' }); const L = Object.values(sim.s.leases).find((x) => Object.values(sim.s.customerAccounts).some((a) => a.leaseIds.length === 1 && a.leaseIds[0] === x.id));
  late(sim, L, 'pastdue', 6); assert.doesNotMatch(ui.collectionsHtml(), /Same customer account/);
});
test('Business compact dock shows financial triage: Available after bills & recommended reserve, Cash, Owed to you', () => {
  const { sim, ui } = fixture({ tab: 'business' }); late(sim, Object.values(sim.s.leases)[0], 'pastdue', 6);
  const dock = ui.dockSummary('Business'), { P, m } = ui.positionParts(), r = sim.receivables();
  assert.match(dock, /dock-metrics fin/); assert.match(dock, /<small>Available after bills &amp; recommended reserve<\/small><b>([^<]+)<\/b>/);
  assert.equal(/recommended reserve<\/small><b>([^<]+)</.exec(dock)[1], m(P.available), 'same figure as the Money position strip');
  assert.match(dock, /<small>Cash<\/small>/); assert.match(dock, new RegExp(`<small>Owed to you</small><b>[^<]*${r.n ? `· ${r.n} behind` : ''}`));
  assert.doesNotMatch(dock, /Occupied|Vacant ready/); assert.doesNotMatch(ui.dockSummary('Operate'), /Available after/, 'other docks unchanged');
});
test('none of the corrected UI state reaches a save', () => {
  const { sim, ui, click } = fixture(); jobs(sim); for (const it of attentionItems(ui, 'operate').filter((x) => x.dismissible)) click('attnDismiss', it.key);
  const re = new Sim(JSON.parse(JSON.stringify(sim.s))); for (const k of ['attnDismissed', 'attnList', 'panelViews', 'sectionChoice']) assert.equal(re.s[k], undefined, k);
});
test('a coach step whose control sits in another view (Feedback in Today while Team is chosen) rings that view\'s button, then the control itself once the view is open', () => {
  const { ui } = fixture(); ui.panelViews = { operate: 'Team' }; ui.sheetTall = false; ui.title = false; ui.modalOpen = () => false;
  const pane = { dataset: { view: 'Today' } }, ctl = { visible: false, closest: (s) => (/view-pane/.test(s) ? pane : null) }, btn = { visible: true };
  ui.root = { querySelector: (s) => (s === '[data-a="feedback"]' ? ctl : null), querySelectorAll: (s) => (s === '[data-a="feedback"]' ? [ctl] : /data-v="Today"/.test(s) ? [btn] : []) };
  ui.guideVisible = (el) => !!el?.visible; ui.revealGuideEl = () => false; ui.guideStep = { t: 'Open <b>Feedback</b>', sel: '[data-a="feedback"]' }; ui.guideKey = 'k';
  const t = ui.guideTarget(); assert.equal(t.el, btn); assert.equal(t.lbl, 'Open Today');
  // After the player chooses Today (expanded), a control below the fold is scrolled into view and ringed, never the view button again.
  ui.panelViews.operate = 'Today'; ui.sheetTall = true; pane.hidden = false; ui.revealGuideEl = (el) => { el.visible = true; return true; };
  const t2 = ui.guideTarget(); assert.equal(t2.el, ctl); assert.equal(t2.lbl, 'Tap here');
});
console.log(`${n} MI R2 correction checks passed (native production methods, DOM stubbed, not Safari)`);
