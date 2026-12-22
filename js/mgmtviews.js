// Management Interface Revision 2: named views inside Operate, Business and Growth, and the
// Needs You attention list. Presentation only: nothing here changes simulation state, time or saves.
import { dayOf } from './sim.js';
import { walkAdvice } from './walks.js';
import { propertyPulse } from './dailyops.js';

// Fixed view names (MI R2 §8): identical at every phone size, in headings, switcher, badges and links.
export const PANEL_VIEWS = {
  operate: ['Today', 'Team', 'Property'],
  business: ['Money', 'Tenants', 'Prices', 'Performance'],
  growth: ['Next step', 'Progress', 'Portfolio', 'Town'],
};
export const PANEL_OF_TITLE = { Operate: 'operate', Business: 'business', Growth: 'growth' };

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const money = (v) => (v < 0 ? '-' : '') + '$' + Math.abs(Math.round(v)).toLocaleString();
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const ageText = (days) => days <= 0 ? 'today' : plural(days, 'day');
const RANK = { decision: 0, critical: 1, waiting: 2 };

// One list per panel; the tab badge, the strip and the full list are three renderings of it (MI R2 §4).
// rank: owner decisions first, then time-critical, then waiting work. Mandatory decisions and
// deadlines are never dismissible, so dismissal cannot hide them.
export function attentionItems(ui, tab) {
  const sim = ui.sim, s = sim.s, out = [];
  // Only waiting work can be dismissed. Decisions and time-critical items cannot, whatever an item says.
  const add = (kind, item) => out.push({ ...item, rank: RANK[kind], kind, dismissible: kind === 'waiting' && item.dismissible !== false });
  if (tab === 'operate') {
    for (const c of s.convos) {
      if (sim.reviewHeld(c) || c.staffHandling) continue;
      add('decision', { key: 'req:' + c.id, group: 'req:' + c.id, title: `Tenant request waiting: ${c.who || 'Tenant'}`, detail: c.text ? `"${c.text}"` : 'Waiting for your decision.', btn: 'Review', a: 'requests', dismissible: false });
    }
    const walk = walkAdvice(sim); // OPS-01: walks that can never start are waiting work the player can fix in Policies
    if (walk) add('waiting', { key: 'walks:' + walk.who, group: 'walks', title: `Property walks not happening: ${walk.why}`, detail: walk.next, btn: 'Choose walker', a: 'section', v: 'Policies', dismissible: true });
    const jobs = [...s.tasks].filter((t) => !t.assigned).sort((a, b) => a.created - b.created);
    for (const t of jobs) {
      const urgent = t.pri >= 2, age = Math.max(0, sim.day - dayOf(t.created));
      add(urgent ? 'critical' : 'waiting', { key: 'job:' + t.id, group: urgent ? 'urgent' : 'job', age, title: `${urgent ? 'Urgent job' : 'Job waiting'}: ${t.label}`, detail: `Unassigned · ${sim.taskHours(t)}h work · waiting ${ageText(age)}`, btn: 'Open', a: 'section', v: 'Work queue' }); // urgent jobs are time-critical: never dismissible
    }
  } else if (tab === 'business') {
    const P = sim.financialPosition();
    if (P.committed > 0 && P.cash < P.committed)
      add('critical', { key: 'bills:' + sim.nextSettlementDay(), group: 'bills', title: `Bills ${money(P.committed)} due Day ${sim.nextSettlementDay()} · cash ${money(P.cash)}`, detail: 'Bills owed settle at the weekly settlement whatever the cash balance. Cash is below the amount owed.', btn: 'Money', a: 'panelView', v: 'Money', dismissible: false });
    const late = Object.values(s.leases).filter((L) => L.status !== 'current').sort((a, b) => a.dueSince - b.dueSince);
    for (const L of late) {
      const u = s.objects[L.unit]; if (!u) continue;
      const name = u.name || `Unit ${u.num ?? L.unit}`, owes = sim.owed(L);
      if (L.status === 'auction') add('critical', { key: `acct:${L.id}:auction`, group: 'acct:' + L.id, title: `${name}: auction Day ${L.auctionDay}, 10 AM`, detail: `Owes ${money(owes)}. Pull from auction removes the lot from the next auction.`, btn: 'Collections', a: 'section', v: 'Collections', dismissible: false });
      else if (L.status === 'notice') add('critical', { key: `acct:${L.id}:notice`, group: 'acct:' + L.id, title: `${name}: lien notice · auction eligible Day ${L.noticeUntil}`, detail: `Owes ${money(owes)}.`, btn: 'Collections', a: 'section', v: 'Collections', dismissible: false });
      else add('waiting', { key: `acct:${L.id}:${L.status}`, group: 'late', owes, title: `${name}: ${sim.stageOf(L)} · owes ${money(owes)}`, detail: `${Math.max(0, sim.day - L.dueSince)} days late.`, btn: 'Collections', a: 'section', v: 'Collections', dismissible: true });
    }
  } else if (tab === 'growth') {
    if (!s.open) {
      const n = sim.openingIssues().length;
      add('decision', { key: 'open', group: 'open', title: n ? `Not open yet: ${plural(n, 'requirement')} before opening` : 'Ready to open the property', detail: n ? 'The opening checklist lists each requirement and the tool that fixes it.' : 'Everything needed is in place. Opening is your decision.', btn: 'Checklist', a: 'section', v: 'Open for business', dismissible: false });
    }
    if (s.lg?.offer) add('waiting', { key: 'lgplan:' + s.lg.offer.day, group: 'lgplan', title: 'Choose a plan for the season', detail: 'Three ideas for the next 90 days, drawn from how this property is doing.', btn: 'See plans', a: 'section', v: 'This season', dismissible: true });
    const C = ui.g?.company;
    if (C && C.props.length > 1) C.props.forEach((p, k) => {
      if (k === C.active) return;
      const sm = p.sim, waiting = sm.s.convos.filter((c) => !c.staffHandling && !sm.reviewHeld(c)).length;
      if (waiting) add('decision', { key: `prop:${k}:req`, group: `prop:${k}:req`, title: `${p.name}: ${plural(waiting, 'request')} to review`, detail: 'Owner decisions wait at that property.', btn: 'View', a: 'switchProp', v: k, dismissible: false });
      const pulse = sm.pressureOn() && sm.s.open ? propertyPulse(sm) : null; // GP-08 U4: only failures and legal deadlines reach you from other properties
      if (pulse?.top && (pulse.top.kind === 'fault' || pulse.top.key === 'legal')) add('critical', { key: `prop:${k}:${pulse.top.key}`, group: `prop:${k}:pulse`, title: `${p.name}: ${pulse.top.title}`, detail: pulse.top.why, btn: 'View', a: 'switchProp', v: k, dismissible: false });
      const pr = ui.portfolioAttention(sm);
      if (pr) add('waiting', { key: `prop:${k}:${pr.cause}`, group: `prop:${k}:attn`, title: `${p.name}: ${pr.cause}`, detail: 'Needs attention at that property.', btn: pr.label || 'Review', a: 'portfolioAttention', v: k, dismissible: true });
    });
  }
  out.forEach((x, i) => { x.order = i; });
  return out.sort((a, b) => a.rank - b.rank || a.order - b.order);
}

// Rows for the strip: same-kind waiting work folds into one row; every row has a path to its items.
function groupRows(items) {
  const rows = [], at = new Map();
  for (const it of items) {
    if (!at.has(it.group)) { at.set(it.group, rows.length); rows.push([]); }
    rows[at.get(it.group)].push(it);
  }
  return rows.map((list) => {
    const it = list[0], n = list.length;
    if (n === 1) return { ...it, n };
    if (it.group === 'job' || it.group === 'urgent') return { ...it, n, title: `${n} ${it.group === 'urgent' ? 'urgent jobs' : 'jobs'} waiting · oldest ${ageText(Math.max(...list.map((x) => x.age)))}` };
    if (it.group === 'late') return { ...it, n, title: `${n} accounts behind · ${money(list.reduce((a, x) => a + x.owes, 0))} owed` };
    return { ...it, n, title: `${it.title} (+${n - 1})` };
  });
}
const actAttrs = (it) => `data-a="${esc(it.a)}"${it.v != null ? ` data-v="${esc(String(it.v))}"` : ''}`;

export function stripHtml(items, cap, dismissedN = 0) {
  const hid = dismissedN ? `${dismissedN} dismissed` : '';
  // Nothing active but some items dismissed: keep a path back to them (restore lives in the full list).
  if (!items.length) return dismissedN ? `<section class="needs-you quiet" aria-label="Needs you · nothing waiting · ${hid}"><button class="ny-all" data-a="attnAll">Nothing waiting · ${hid} · View</button></section>` : '';
  const rows = groupRows(items), shown = rows.slice(0, cap), N = items.length;
  const listed = shown.reduce((a, r) => a + r.n, 0), folded = shown.some((r) => r.n > 1);
  return `<section class="needs-you" aria-label="Needs you · ${N} item${N === 1 ? '' : 's'} waiting">${shown.map((r) => `<div class="ny-row r${r.rank}"><span class="ny-mark" aria-hidden="true">!</span><b class="ny-t">${esc(r.title)}</b><button class="btn sm" ${actAttrs(r)}>${esc(r.btn)}</button></div>`).join('')}${listed < N || folded || rows.length > shown.length || dismissedN ? `<button class="ny-all" data-a="attnAll">View all ${N} item${N === 1 ? '' : 's'} waiting${hid ? ' · ' + hid : ''}</button>` : ''}</section>`;
}

export function fullListHtml(items, dismissed, view) {
  const N = items.length;
  const row = (it) => `<div class="item attn-item r${it.rank}" data-attn="${esc(it.key)}"><div class="grow"><b>${esc(it.title)}</b><small>${esc(it.detail || '')}</small><small>${it.rank === 0 ? 'Owner decision' : it.rank === 1 ? 'Time-critical' : 'Waiting work'}${it.dismissible ? '' : ' · stays here until resolved'}</small></div><div class="row wrap"><button class="btn sm pri" ${actAttrs(it)}>${esc(it.btn)}</button>${it.dismissible ? `<button class="btn sm" data-a="attnDismiss" data-v="${esc(it.key)}">Dismiss</button>` : ''}</div></div>`;
  return `<section class="attn-list"><div class="attn-head"><h3>Needs you · ${N} item${N === 1 ? '' : 's'} waiting</h3><button class="btn sm" data-a="attnClose">Back to ${esc(view)}</button></div>${N ? `<div class="list">${items.map(row).join('')}</div>` : '<p class="note">Nothing is waiting for you here.</p>'}${dismissed.length ? (() => { const note = '<p class="note">Dismissed items stay dismissed until they change or you restore them. Decisions and deadlines cannot be dismissed.</p>', list = `<div class="list">${dismissed.map((it) => `<div class="item"><div class="grow"><b>${esc(it.title)}</b></div><button class="btn sm" data-a="attnRestore" data-v="${esc(it.key)}">Restore</button></div>`).join('')}</div>`;
    // With nothing active the dismissed items are the whole list: shown open, never behind a closed disclosure.
    return N ? `<details class="explanation" data-yard-detail="attn-dismissed"><summary>Dismissed · ${dismissed.length}</summary>${note}${list}</details>` : `<h3 class="attn-dismissed-head">Dismissed · ${dismissed.length}</h3>${note}${list}`; })() : ''}</section>`;
}

export function switcherHtml(tab, view, counts = {}, hidden = []) {
  const views = PANEL_VIEWS[tab]?.filter((v) => !hidden.includes(v)); if (!views) return '';
  return `<nav class="view-switch" role="tablist" aria-label="${tab === 'operate' ? 'Operate' : tab === 'business' ? 'Business' : 'Growth'} views">${views.map((v) => `<button role="tab" data-a="panelView" data-v="${esc(v)}" class="${v === view ? 'on' : ''}" aria-selected="${v === view}">${esc(v)}${counts[v] ? `<span class="vbadge" aria-label="${counts[v]} waiting">${counts[v]}</span>` : ''}</button>`).join('')}</nav>`;
}

// Wrap each view's content in a pane; only the selected pane is displayed. Unselected panes stay in the
// document (hidden) so section jumps, diagnostic links and tutorial targets can find and open their view.
export function panesHtml(tab, view, chunks) {
  return PANEL_VIEWS[tab].map((v) => {
    const body = chunks.filter((c) => c.view === v).map((c) => c.html).join('');
    return `<div class="view-pane" data-view="${esc(v)}"${v === view ? '' : ' hidden'}>${body || `<p class="note view-empty">${esc(EMPTY[v] || 'Nothing here yet.')}</p>`}</div>`;
  }).join('');
}
const EMPTY = {
  Team: 'No staff decisions yet.',
  Property: 'Property tools appear once the property has buildings.',
  Tenants: 'No tenants yet. Accounts, collections and rent notices appear here once units are leased.',
  Prices: 'Prices appear once the property has units.',
  Performance: 'Results appear once the property operates.',
  Progress: 'Progress appears as the property operates.',
  Portfolio: 'Portfolio and acquisitions appear after the tutorial, in a company game.',
  Town: 'Town life belongs to career and business play.',
  'Next step': 'No recommended next step yet.',
};
