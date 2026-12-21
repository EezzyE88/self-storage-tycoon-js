// PX-02D3 presentation: the property pricing strategy card in Business > Prices, its confirmations and the
// Portfolio line. Previews are read-only; only a confirmed review dispatches an action, and every action
// is revalidated by the simulation against the current property state.
import { STRATEGIES, STRATEGY_IDS, REVIEW_POLICIES, REVIEW_IDS, strategyPlan, recommendation, reviewPreview, policySummary, policyScope, qualityIssues, label, STEP } from './pricingpolicy.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const money = (v) => (v < 0 ? '-' : '') + '$' + Math.abs(Math.round(v)).toLocaleString('en-US');
const pctOf = (a, b) => (b ? Math.round((a / b) * 100) + '%' : '—');
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const KIND_TEXT = { ask: 'New-tenant price changed', notice: 'Rent notice sent (policy)', noticeOwner: 'Rent notices sent by you', effective: 'Increase took effect', canceled: 'Notice canceled', expired: 'Notice expired', retainOk: 'Retention offer accepted', retainNo: 'Retention offer declined', leaving: 'Tenant gave notice to leave', leavingPrice: 'Tenant gave notice to leave (price)', moveout: 'Move-out completed' };

function propertyName(ui) { const C = ui.g.company; return C ? C.props[C.active]?.name || 'This property' : 'This property'; }
export function ppPreviewMode(ui) {
  const sim = ui.sim, cur = sim.s.pp?.mode || 'manual';
  if (!ui.ppPreview || ui.ppPreview.sim !== sim) ui.ppPreview = { sim, mode: cur, review: sim.s.pp?.review || 'off' };
  return ui.ppPreview;
}

export function strategyCardHtml(ui) {
  const sim = ui.sim, s = sim.s; if (!policyScope(sim).ok) return '';
  const S = policySummary(sim), V = ppPreviewMode(ui), mode = V.mode, P = s.pp;
  const chosen = S.mode, rec = mode === 'manual' ? null : recommendation(sim, mode);
  let h = `<h3>Pricing strategy</h3><section class="pp-card" data-pp-card="${esc(ui.propToken ? ui.propToken(sim) : '')}">`;
  const headStatus = chosen === 'manual' ? S.control : `${STRATEGIES[chosen].label} · ${S.control}`;
  h += `<p class="pp-head"><b>${esc(propertyName(ui))}</b> · ${esc(headStatus)}</p>`;
  h += `<div class="row wrap pp-modes" role="group" aria-label="Preview a pricing posture">${STRATEGY_IDS.map(id => `<button class="btn sm${id === mode ? ' pri' : ''}" data-a="ppView" data-v="${id}" aria-pressed="${id === mode}">${STRATEGIES[id].label}${id === chosen ? ' ✓' : ''}</button>`).join('')}</div>`;
  h += `<p class="note pp-text">${esc(STRATEGIES[mode].text)}</p>`;
  if (mode === 'manual') {
    if (chosen !== 'manual') h += `<div class="row wrap"><button class="btn sm pri" data-a="ppManual">Return to manual pricing</button></div><p class="note">Prices stay where they are; monthly strategy reviews stop.</p>`;
    else h += `<p class="note">Preview a posture to see what it would change. Nothing changes until you confirm.</p>`;
  } else {
    h += `<p class="pp-rec"><b>${mode === chosen ? 'Next move' : 'If you choose ' + STRATEGIES[mode].label}:</b> ${esc(rec.text)}</p>`;
    const q = qualityIssues(sim);
    if (q.length) h += `<p class="note pp-warn">Quality first: ${esc(q.join(', '))}. Strategies will not cut prices to make up for it.</p>`;
    const acts = [];
    if (rec.plan.changes.length) acts.push(`<button class="btn sm pri" data-a="ppApply">Review ${plural(rec.plan.changes.length, 'price change')}</button>`);
    else if (mode !== chosen) acts.push(`<button class="btn sm pri" data-a="ppApply">Use ${STRATEGIES[mode].label} (no change today)</button>`);
    if (S.manager && !(mode === chosen && P?.delegated)) acts.push(`<button class="btn sm" data-a="ppDelegate">Let Manager review monthly</button>`);
    if (mode === chosen && P?.delegated) acts.push(`<button class="btn sm" data-a="ppStopDelegate">Stop monthly reviews</button>`);
    h += `<div class="row wrap pp-actions">${acts.join('')}</div>`;
    if (!S.manager) h += `<p class="note">Hire a Manager (Operate → Team) to delegate monthly reviews. Without one, you apply changes yourself.</p>`;
  }
  h += productDetailsHtml(ui, mode);
  h += reviewDetailsHtml(ui);
  h += resultsDetailsHtml(ui, S);
  return h + '</section>';
}

function productDetailsHtml(ui, mode) {
  const sim = ui.sim, s = sim.s, plan = strategyPlan(sim, mode === 'manual' ? 'balanced' : mode), cp = sim.compPrice?.();
  const holdable = s.pp && s.pp.mode !== 'manual';
  const rows = plan.rows.map(r => {
    const d = r.d, notReady = r.blocked + r.prep, held = !!s.pp?.holds?.[r.k];
    const move = mode === 'manual' ? '' : d.dir ? ` → <b>${money(d.to)}</b>` : ' · no change';
    const cut = mode !== 'manual' && d.dir < 0 ? `<small class="pp-tradeoff">Trade-off: each new tenant at ${money(d.to)} pays ${money(d.from - d.to)}/mo less than at ${money(d.from)}; ${plural(r.ready, 'ready unit')} ${r.ready === 1 ? 'earns' : 'earn'} nothing while empty. Existing tenants keep their rent.</small>` : '';
    return `<div class="item pp-product"><div class="grow"><b>${esc(label(r))}</b> <span class="num">${money(r.ask)}</span> (${pctOf(r.ask, r.mk)} of ${money(r.mk)} market)${move}
      <small>${r.leased}/${r.n} leased · ${r.ready} ready${notReady ? ` · ${notReady} not rent-ready` : ''} · last 30 days: ${r.signed} signed and still renting, ${r.turned} ${esc(r.size)} shoppers turned down the price</small>
      ${mode === 'manual' ? '' : `<small>${esc(d.reason)}</small>`}${cut}</div>
      ${holdable ? `<button class="btn sm${held ? ' pri' : ''}" data-a="ppHold" data-k="${esc(r.k)}" data-v="${held ? 0 : 1}" aria-pressed="${held}" aria-label="${held ? 'Release hold on' : 'Hold'} ${esc(label(r))} price">${held ? 'Held' : 'Hold'}</button>` : ''}</div>`;
  }).join('');
  const comp = cp != null ? ` Lowest open competitor: about ${Math.round(cp * 100)}% of market.` : ' No competitor open nearby.';
  return `<details class="explanation pp-products"><summary>Products &amp; evidence · ${plan.rows.length}</summary><div class="list">${rows || '<p class="note">No operating units yet.</p>'}</div>
    <p class="note">New-tenant rent applies to new leases only. Standard and climate units are priced separately. Shopper counts are observations from the last 30 days (turned-down counts are by size), not causes; small samples can mislead.${comp} No strategy guarantees occupancy or income.${holdable ? ' Hold keeps a product at your price when the Manager reviews.' : ''}</p></details>`;
}

function reviewDetailsHtml(ui) {
  const sim = ui.sim, s = sim.s, V = ppPreviewMode(ui), S = policySummary(sim), pol = V.review, R = REVIEW_POLICIES[pol];
  let h = `<details class="explanation pp-reviews"${ui.ppReviewOpen ? ' open' : ''}><summary>Existing-tenant reviews · ${esc(S.reviewControl)}</summary>`;
  h += `<div class="row wrap" role="group" aria-label="Preview a review instruction">${REVIEW_IDS.map(id => `<button class="btn sm${id === pol ? ' pri' : ''}" data-a="ppReviewView" data-v="${id}" aria-pressed="${id === pol}">${REVIEW_POLICIES[id].label}${id === S.review ? ' ✓' : ''}</button>`).join('')}</div>`;
  h += `<p class="note">${esc(R.text)}</p>`;
  if (R.cap != null) {
    const Pv = reviewPreview(sim, pol);
    h += `<p class="pp-rec">${Pv.n ? `Today: ${plural(Pv.n, 'tenant')} eligible, +${money(Pv.delta)}/mo proposed in total, first bills Day ${Pv.first}–${Pv.last}.` : 'Today: no tenants eligible.'}</p>`;
  }
  if (pol !== S.review) h += `<div class="row wrap"><button class="btn sm pri" data-a="ppReviewSet" data-v="${pol}">Review ${esc(R.label)} instruction</button></div>`;
  if (S.cur) h += `<p class="note">This month’s review (Day ${S.cur.day}): ${plural(S.cur.issued, 'notice')} sent${S.cur.waiting ? ' · waiting for an available Manager' : ''}.</p>`;
  else if (S.rev) h += `<p class="note">Last review Day ${S.rev.day}: ${plural(S.rev.issued, 'notice')} sent (+${money(S.rev.delta)}/mo proposed) · ${esc(S.rev.end)}${S.rev.waiting && S.rev.end !== 'Done' ? '; stopped while waiting for a Manager' : ''}.</p>`;
  h += `<p class="note">Notices change no rent or cash now. Each increase starts on the tenant’s first bill at least 30 full days later; satisfaction and 60-day departure pressure follow the actual increase. Changing the instruction never cancels notices already sent. The +5% / +10% buttons below stay available as your own one-off review.</p></details>`;
  return h;
}

function resultsDetailsHtml(ui, S) {
  const s = ui.sim.s, T = S.tot;
  const retention = S.retention ? (S.manualRequests ? 'On, but you answer every request yourself (manual requests).' : 'On: a Clerk or Manager offers 10% off, once per tenant, to tenants leaving over price. If accepted, that tenant’s rent drops 10% and any pending notice is canceled. Critical issues stay with you.') : 'Off: you decide each move-out request yourself.';
  let h = `<details class="explanation pp-results"><summary>Retention &amp; results${S.since ? ` since Day ${S.since}` : ''}</summary><p class="note"><b>Retention offers:</b> ${esc(retention)} <button class="btn sm" data-a="section" data-v="Collections">Change in Tenants</button></p>`;
  if (!T) return h + `<p class="note">Results are recorded from the day you first choose a strategy or review instruction. Earlier history: not recorded.</p></details>`;
  const kv = (a, b) => `<span>${a}</span><b>${b}</b>`;
  h += `<div class="kv">${kv('New-tenant price changes', T.ask)}${kv('Rent notices sent (policy / by you)', `${T.notice} / ${T.noticeOwner}`)}${kv('Notices pending now', `${S.pending}${S.pendingDelegated ? ` (${S.pendingDelegated} policy)` : ''}`)}${kv('Increases took effect', `${T.effective} · +${money(T.effectiveDelta)}/mo contracted`)}${kv('Notices canceled / expired', `${T.canceled} / ${T.expired}`)}${kv('Retention offers accepted / declined', `${T.retainOk} / ${T.retainNo}`)}${kv('Tenants gave notice (over price / other)', `${T.leavingPrice} / ${T.leaving}`)}${kv('Move-outs completed', T.moveout)}</div>`;
  if (S.recent.length) h += `<div class="list pp-recent">${S.recent.map(e => `<div class="item"><div class="grow"><small>Day ${e.d} · ${esc(KIND_TEXT[e.k] || e.k)}${e.key ? ` · ${esc(e.key.replace('|std', '').replace('|climate', ' climate'))} ${money(e.from)} → ${money(e.to)}` : ''}${e.k === 'effective' || e.k === 'notice' ? ` · +${money(e.v)}/mo` : ''}${e.by === 'manager' ? ' · Manager' : ''}</small></div></div>`).join('')}</div>`;
  h += `<p class="note">Counts of actual events at this property since Day ${S.since}. Contracted increases are rent agreed, not cash collected; see Performance for collected rent. Not every move-out is about price.</p></details>`;
  return h;
}

// ---------------------------------------------------------------- confirmations
function modal(ui, id, title, body, confirmLabel) {
  ui.requestPanel = false; ui.pauseForPopup('modal');
  ui.$('modal').innerHTML = `<div class="modal-bg"><div class="modal pp-modal" role="dialog" aria-modal="true" aria-labelledby="${id}"><h2 id="${id}">${title}</h2>${body}<div class="row wrap"><button class="btn" data-a="ppCancel">Cancel</button><button class="btn pri" data-a="ppConfirm">${confirmLabel}</button></div></div></div>`;
}
export function showPlanReview(ui) {
  const sim = ui.sim, mode = ppPreviewMode(ui).mode; if (mode === 'manual' || !policyScope(sim).ok) return;
  const plan = strategyPlan(sim, mode);
  ui.ppReview = { sim, kind: 'plan', mode, changes: plan.changes };
  const rows = plan.rows.filter(r => r.d.dir !== 0).map(r => `<span>${esc(label(r))}</span><b>${money(r.d.from)} → ${money(r.d.to)}</b>`).join('');
  modal(ui, 'pp-plan-title', `Use ${STRATEGIES[mode].label} at ${esc(propertyName(ui))}`,
    `${rows ? `<div class="kv">${rows}</div>` : '<p>No price changes today.</p>'}<p class="note">${plan.changes.length ? 'These new-tenant rents change now. ' : ''}Existing tenants keep their rent. Shoppers still decide; more leases or income are not guaranteed.${sim.s.pp?.delegated ? ' Your Manager keeps reviewing monthly.' : ' Later changes wait for you unless you let a Manager review monthly.'}${(sim.s.pp?.mode || 'manual') === 'manual' && sim.hasManager() && sim.s.policies.managerBands !== false ? ' The Manager’s existing 80–130% band review stops at this property while a strategy is chosen.' : ''}</p>`,
    plan.changes.length ? `Confirm ${plural(plan.changes.length, 'change')}` : `Use ${STRATEGIES[mode].label}`);
}
export function showDelegateReview(ui) {
  const sim = ui.sim, mode = ppPreviewMode(ui).mode; if (mode === 'manual') return;
  const S = STRATEGIES[mode], mgrs = sim.s.staff.filter(x => x.role === 'manager').map(x => x.name);
  ui.ppReview = { sim, kind: 'delegate', mode };
  modal(ui, 'pp-del-title', `Delegate ${S.label} pricing`, `<div class="kv"><span>Who acts</span><b>${esc(mgrs.join(', ') || 'No Manager')}</b><span>When</span><b>Monthly review (every 30th day, office hours)</b><span>Range</span><b>${Math.round(S.lo * 100)}–${Math.round(S.hi * 100)}% of market</b><span>Step</span><b>Up to ${Math.round(STEP * 100)}% per review, nearest $5</b><span>Work</span><b>3 Manager minutes per changed product</b></div>
    <p class="note">${esc(S.text)} Held products are skipped. If the Manager is busy or off shift, the review waits; it never catches up with several changes at once. New-tenant rents only; existing tenants keep their rent.${sim.s.policies.managerBands !== false ? ' Replaces the Manager’s existing 80–130% band review at this property.' : ''}</p>`, 'Delegate to Manager');
}
export function showReviewPolicyReview(ui, pol) {
  const sim = ui.sim; if (!REVIEW_IDS.includes(pol) || !policyScope(sim).ok) return;
  const R = REVIEW_POLICIES[pol], mgr = sim.hasManager();
  ui.ppReview = { sim, kind: 'review', policy: pol };
  let body = `<p>${esc(R.text)}</p>`;
  if (R.cap != null) {
    const Pv = reviewPreview(sim, pol), sk = Object.entries(Pv.skipped).sort((a, b) => b[1] - a[1]).slice(0, 5);
    body += `<div class="kv"><span>Who acts</span><b>${mgr ? 'Your Manager, at the monthly review' : 'Waiting: no Manager employed'}</b><span>Eligible today</span><b>${plural(Pv.n, 'tenant')}</b><span>Proposed in total</span><b>+${money(Pv.delta)}/mo</b><span>First eligible bills</span><b>${Pv.n ? `Day ${Pv.first}–${Pv.last}` : '—'}</b></div>`;
    if (Pv.ok.length) body += `<p class="note">${Pv.ok.slice(0, 6).map(p => `Unit ${esc(p.unit.num ?? p.unit.id)}: ${money(p.L.rent)} → ${money(p.nr)} (+${(p.pct * 100).toFixed(1)}%)`).join(' · ')}${Pv.ok.length > 6 ? ` · and ${Pv.ok.length - 6} more` : ''}</p>`;
    if (sk.length) body += `<p class="note">Skipped: ${sk.map(([w, n]) => `${n} ${esc(w.toLowerCase())}`).join(' · ')}.</p>`;
    body += `<p class="note">Today’s list is a preview; the Manager rechecks every tenant at the review. No rent, receivable or cash changes now. 3 Manager minutes per notice; never more notices than the Manager has time for.</p>`;
  } else body += `<p class="note">Notices already sent stay scheduled. You can still review rents yourself.</p>`;
  modal(ui, 'pp-rev-title', `Existing-tenant reviews: ${esc(R.label)}`, body, `Set ${esc(R.label)}`);
}
export function showManualOverride(ui, key, pct) {
  const sim = ui.sim, R = REVIEW_POLICIES[sim.s.pp?.review || 'off'];
  ui.ppReview = { sim, kind: 'manualReview', key, pct };
  modal(ui, 'pp-ovr-title', 'One-off rent review', `<p>Your standing instruction is ${esc(R.label)} (up to ${Math.round(R.cap * 100)}%). This one-off review sends +${Math.round(pct * 100)}% notices to eligible ${esc(key.replace('|std', '').replace('|climate', ' climate'))} tenants now. The usual eligibility rules still apply.</p>`, `Send +${Math.round(pct * 100)}% notices`);
}
export function confirmPP(ui) {
  const r = ui.ppReview; ui.ppReview = null;
  if (!r || r.sim !== ui.sim) { ui.closeModal(); ui.toast('Property changed. Review again.', 'bad'); ui.renderSheet(true); return; }
  let res;
  if (r.kind === 'plan') {
    res = ui.do({ type: 'pricePlan', mode: r.mode, changes: r.changes });
    if (res.ok && res.msg) { /* toast below */ }
    if (!res.ok && res.stale) { ui.toast(res.msg, 'bad'); showPlanReview(ui); ui.renderSheet(true); return; }
  } else if (r.kind === 'delegate') res = ui.do({ type: 'pricePolicy', mode: r.mode, delegate: true });
  else if (r.kind === 'review') { res = ui.do({ type: 'reviewPolicy', policy: r.policy }); if (res.ok) ui.ppPreview.review = r.policy; }
  else if (r.kind === 'manualReview') res = ui.do({ type: 'rentReview', key: r.key, pct: r.pct });
  ui.toast(res?.msg || (res?.ok ? 'Done.' : 'Nothing changed.'), res?.ok ? 'good' : 'bad');
  ui.closeModal(); ui.renderSheet(true);
}
export function ppAction(ui, a, el) {
  const v = el?.dataset?.v, P = ppPreviewMode(ui);
  switch (a) {
    case 'ppView': if (STRATEGY_IDS.includes(v)) P.mode = v; ui.renderSheet(true); return true;
    case 'ppReviewView': if (REVIEW_IDS.includes(v)) P.review = v; ui.ppReviewOpen = true; ui.renderSheet(true); return true;
    case 'ppApply': showPlanReview(ui); return true;
    case 'ppDelegate': showDelegateReview(ui); return true;
    case 'ppStopDelegate': { const r = ui.do({ type: 'pricePolicy', mode: ui.sim.s.pp?.mode || 'manual', delegate: false }, true); void r; ui.renderSheet(true); return true; }
    case 'ppManual': { ui.do({ type: 'pricePolicy', mode: 'manual', delegate: false }, true); P.mode = 'manual'; ui.renderSheet(true); return true; }
    case 'ppHold': ui.do({ type: 'priceHold', key: el.dataset.k, v: v === '1' }, true); ui.renderSheet(true); return true;
    case 'ppReviewSet': showReviewPolicyReview(ui, v); return true;
    case 'ppManualReview': { const pct = +el.dataset.pct, R = REVIEW_POLICIES[ui.sim.s.pp?.review || 'off']; if (R.cap != null && pct > R.cap + 1e-9) showManualOverride(ui, el.dataset.k, pct); else { ui.do({ type: 'rentReview', key: el.dataset.k, pct }, true); ui.renderSheet(true); } return true; }
    case 'ppConfirm': confirmPP(ui); return true;
    case 'ppCancel': ui.ppReview = null; ui.closeModal(); return true;
  }
  return false;
}
