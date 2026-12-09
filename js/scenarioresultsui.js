// PX-02C2 presentation: the universal results screen for classic scenarios and Cedar Creek, in the kit results
// structure (kicker, title, verdict, tiles, goals, lesson, record line, career line, fixed actions).
// Reads only the stored end-of-run snapshot (s.scenario.result); never live state. Kit scenarios use kitEndHtml.
import { careerExplanation } from './progression.js';
import { WIN_TITLE, LOSS_TITLE, LOSS_TIP, recordLine, readClassicRecords, unmetText, fmtMoney as money, fmtPct as pct } from './scenarioresults.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const starRow = (n, of = 3) => `<span class="kit-stars" aria-label="${n} of ${of} stars">${'★'.repeat(n)}<i>${'★'.repeat(Math.max(0, of - n))}</i></span>`;

export function goalValue(g) {
  const v = g.cur;
  if (g.k === 'elevWait') return v >= 99 ? 'no recent riders' : v.toFixed(1) + ' min';
  if (g.k === 'elevUptime30' && v === -1) return 'needs 7 days';
  if (g.fmt === 'pct') return pct(v);
  if (g.fmt === 'money') return v === -1 ? 'needs 30 days' : money(v);
  if (g.fmt === 'min') return v >= 99 ? 'no elevator' : v.toFixed(1) + ' min';
  if (g.k === 'cedarRestored' || g.k === 'cedarLeased') return `${Math.round(v)}/${g.v}`;
  return String(Math.round(v));
}
// Final goals list: met goals green with a check; unmet goals neutral with a dash and "not reached" (an outstanding
// goal is not itself a failure; the failure reason is shown in the verdict).
export function finalGoalsHtml(goals, fmt = goalValue) {
  return `<ul class="goals kit-goals">${goals.map((g) => `<li class="${g.met ? 'met st-done' : 'st-out'}"><span class="ck" aria-hidden="true">${g.met ? '&#10003;' : '&#8211;'}</span><span>${esc(g.label)}${g.met ? '<span class="sr">met</span>' : ' <small class="st-txt">not reached</small>'}</span><b>${esc(unmetText(g, fmt(g)))}</b></li>`).join('')}</ul>`;
}

export function daysTile(r) {
  if (r.deadline == null) return `Day ${r.day}`;
  return r.day <= r.deadline ? `${r.day} of ${r.deadline}` : `Ended Day ${r.day} · deadline Day ${r.deadline}`;
}

export function scenarioEndHtml(sim, store, extra = '') { // extra: PX-02C3 next-challenge block (optional)
  const s = sim.s, sc = s.scenario, r = sc && sc.result; if (!r) return '';
  const cedar = r.family === 'cedar', won = r.won;
  const tiles = [['Days', daysTile(r)]];
  if (cedar) tiles.push(['Cash after bills and debt', r.startCash != null ? `${money(r.startCash)} → ${money(r.netLiquid)}` : money(r.netLiquid)]);
  else tiles.push(['Cash', r.startCash != null ? `${money(r.startCash)} → ${money(r.cash)}` : `${money(r.cash)} at end`]);
  tiles.push(['Occupancy', pct(r.occ)], ['Reputation', pct(r.rep)], ['Monthly rent', money(r.roll)]);
  if (cedar) tiles.push(['Restored units', `${r.restored ?? 0} of 6`]);
  else if (r.hold) tiles.push(['Days goals held', `${r.held} of ${r.hold}`]);
  const lesson = cedar ? ''
    : won ? (r.notes.length ? `<h3>Stars</h3><ul class="kit-notes">${r.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : '')
      : `<h3>What to try</h3><p>${esc(LOSS_TIP[r.id] || '')}</p>`;
  const rec = readClassicRecords(store)[r.id], line = recordLine(rec, r.of || 1, cedar);
  const verdict = won ? (cedar ? '<p class="kit-done st-done"><span aria-hidden="true">&#10003;</span> Rescued: all three goals held together.</p>' : `<div class="kit-big">${starRow(r.stars, r.of)}</div>`)
    : `<p class="kit-why st-fail"><span aria-hidden="true">&#10005;</span> ${esc(r.why || 'Scenario failed')}</p>`;
  const after = cedar ? 'Cedar Creek keeps operating after the rescue. Its card has your next steps.' : 'Keep playing this property as a sandbox if you like.';
  const lastRow = tiles.length % 2 ? ' odd' : '';
  return `<div class="modal-bg"><div class="modal kit-end scn-end" role="dialog" aria-modal="true" aria-labelledby="kit-end-title">
    <small class="kicker">${won ? 'Scenario complete' : 'Scenario failed'} · ${esc(sc.name)}</small>
    <h2 id="kit-end-title">${esc(won ? WIN_TITLE[r.id] || 'Scenario complete' : LOSS_TITLE[r.id] || 'Scenario failed')}</h2>
    ${verdict}
    <div class="kit-tiles${lastRow}">${tiles.map(([a, b]) => `<div><small>${esc(a)}</small><b>${esc(b)}</b></div>`).join('')}</div>
    <h3>Goals</h3>${finalGoalsHtml(r.goals)}
    ${lesson}
    ${line ? `<p class="kit-rec">${esc(line)}</p>` : ''}
    ${extra}
    <p class="note career-eligibility">${esc(careerExplanation(s).text)}</p>
    <p class="note">${esc(after)}</p>
    <div class="row wrap kit-end-btns"><button class="btn ${won ? '' : 'pri'}" data-a="new" data-v="sc:${esc(r.id)}">Try again</button><button class="btn ${won ? 'pri' : ''}" data-a="scnKeep">${cedar ? 'Close' : 'Keep playing'}</button><button class="btn" data-a="scenarios">Scenarios</button></div>
  </div></div>`;
}
// Results for a run that ended before this build: say so plainly rather than rebuilding numbers.
export function noResultHtml(sim) {
  const sc = sim.s.scenario;
  return `<div class="modal-bg"><div class="modal kit-end scn-end" role="dialog" aria-modal="true" aria-labelledby="kit-end-title">
    <small class="kicker">${sc.status === 'won' ? 'Scenario complete' : 'Scenario failed'} · ${esc(sc.name)}</small>
    <h2 id="kit-end-title">Results were not recorded for this run</h2>
    <p>This run ended before results were kept, so its final numbers are not available.${sc.endDay ? ` It ended on Day ${sc.endDay}.` : ''}</p>
    <div class="row wrap kit-end-btns"><button class="btn pri" data-a="scnKeep">Close</button><button class="btn" data-a="scenarios">Scenarios</button></div>
  </div></div>`;
}
export function classicMenuRecord(id, S) {
  const rec = readClassicRecords()[id]; if (!rec || !rec.plays) return '';
  const of = id === 'comeback' ? 0 : 1 + ({ turnaround: 1, vertical: 2, climate: 2, freightlift: 2, campus: 2 }[id] ?? 0);
  return `<p class="kit-rec">${esc(recordLine(rec, of, id === 'comeback'))}</p>`;
}
