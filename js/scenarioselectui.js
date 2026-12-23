// PX-02C3 scenario selection: grouped compact list, detail sheet with a fixed Start, and the next-challenge block
// for results screens. Presentation only: goals, rules and deadlines are read verbatim from PLAYABLE_SCENARIOS,
// records are read (never written) from the existing kit and classic stores, and Start uses the existing
// data-a="new" path (guardNew asks before replacing a game).
import { rulesFor, readHouse } from './houserules.js';
import { PLAYABLE_SCENARIOS } from './scenarios.js';
import { readKitRecords, kitRecordLine } from './kitui.js';
import { readClassicRecords, recordLine } from './scenarioresults.js';
import { CATALOG, GROUPS, LEVELS, LEVEL_NOTE, eachRunLine, maxStars, nextChallenge, warmUp, suggestedNext } from './scenariocatalog.js';
import { deviceStore } from './devicestore.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (v) => (v < 0 ? '-' : '') + '$' + Math.abs(Math.round(v)).toLocaleString('en-US');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const stars = (n, of) => `<span class="kit-stars" aria-label="${n} of ${of} stars">${'★'.repeat(n)}<i>${'★'.repeat(Math.max(0, of - n))}</i></span>`;
const FAIL = /^Fail:?\s*/;

// One merged, read-only view of both record stores: { id: { plays, wins, best, bestDay } }.
export function allRecords(store = deviceStore()) {
  const out = {}, kit = (() => { try { return readKitRecords(); } catch { return {}; } })(), classic = readClassicRecords(store);
  for (const id of Object.keys(PLAYABLE_SCENARIOS)) { const r = (PLAYABLE_SCENARIOS[id].kit ? kit : classic)[id]; if (r && r.plays) out[id] = { plays: +r.plays || 0, wins: +r.wins || 0, best: +r.best || 0, bestDay: r.bestDay ?? null }; }
  return out;
}

// The rule lines exactly as the old cards built them, with the "Fail:" prefix taken off.
export function ruleLines(id, S = PLAYABLE_SCENARIOS[id]) {
  if (id === 'comeback') return [];
  if (S.kit) return S.failText ? [S.failText] : [];
  const out = [`Cash after unpaid bills and credit-line balance below ${money(S.fail.cashBelow)} for ${S.fail.cashDays} days`];
  for (const x of S.extra || []) if (FAIL.test(x)) { const t = x.replace(FAIL, ''); out.push(t.charAt(0).toUpperCase() + t.slice(1)); }
  return out;
}
// Non-rule lines the old card listed under the goals (hold requirements), verbatim.
export function holdLines(id, S = PLAYABLE_SCENARIOS[id]) {
  if (S.kit) return [`Goals count from Day ${S.winFrom} and must all hold ${S.hold} mornings in a row`];
  return (S.extra || []).filter((x) => !FAIL.test(x));
}
const deadlineText = (S) => S.deadline == null ? 'No deadline' : `Deadline Day ${S.deadline}`;

function shortRecord(id, rec) {
  if (!rec || !rec.plays) return 'Not tried yet';
  if (id === 'comeback') return rec.wins ? 'Rescued' : `${plural(rec.plays, 'run')}, not rescued yet`;
  if (!rec.wins) return `${plural(rec.plays, 'run')}, no win yet`;
  return `Best ${stars(rec.best || 1, maxStars(id))} · ${plural(rec.wins, 'win')}`;
}
function fullRecord(id, rec) {
  if (!rec || !rec.plays) return 'Not tried yet.';
  const S = PLAYABLE_SCENARIOS[id];
  return S.kit ? kitRecordLine(rec) : recordLine(rec, id === 'comeback' ? 0 : maxStars(id), id === 'comeback');
}
const levelChip = (L) => `<span class="scn-level" aria-label="Suggested level ${esc(L.name)}"><i aria-hidden="true">${'◆'.repeat(L.pips)}${'◇'.repeat(4 - L.pips)}</i> ${esc(L.name)}</span>`;

// Optional handicaps for a replay. Off unless picked; the scenario itself is untouched.
function houseHtml(id, rule) {
  const R = rulesFor(id); if (!R.length) return ''; const done = readHouse()[id] || {};
  return `<h3>House rules (optional)</h3><p class="note">Know this one already? Pick one handicap. They are meant to be harder, and not every pairing has been proven winnable.</p><div class="house-rules" role="radiogroup" aria-label="House rules">${[{ id: '', name: 'As written', text: 'The scenario exactly as designed.' }, ...R].map((x) => `<button class="btn house ${(rule || '') === x.id ? 'on' : ''}" role="radio" aria-checked="${(rule || '') === x.id}" data-a="houseRule" data-v="${id}:${x.id}"><b>${esc(x.name)}${done[x.id] ? ' · won' : ''}</b><small>${esc(x.text)}</small></button>`).join('')}</div>`;
}
export function scenarioListHtml(records = allRecords(), closeBtn = '<button class="x" data-a="modalClose" aria-label="Close">✕</button>') {
  const pick = suggestedNext(records);
  const tile = (id) => {
    const S = PLAYABLE_SCENARIOS[id], C = CATALOG[id], L = LEVELS[C.level];
    return `<button class="scn-tile" data-a="scnDetail" data-v="${id}" aria-label="${esc(S.name)}. Suggested level ${esc(L.name)}. ${esc(deadlineText(S))}.${id === pick ? ' Suggested next.' : ''}">
      <span class="scn-top"><b>${esc(S.name)}</b>${levelChip(L)}</span>
      <span class="scn-hook">${esc(C.hook)}</span>
      <span class="scn-meta">${esc(deadlineText(S))} · ${esc(C.focus)}</span>
      <span class="scn-rec">${shortRecord(id, records[id])}${id === pick ? ' <em class="scn-sugg">Suggested next</em>' : ''}<span class="scn-go" aria-hidden="true">›</span></span>
    </button>`;
  };
  return `<div class="modal-bg"><div class="modal scn-sel"><div class="row"><h2 style="flex:1">Scenarios</h2>${closeBtn}</div>
    ${GROUPS.map((g) => `<section class="scn-group" aria-label="${esc(g.title)}"><h3>${esc(g.title)}</h3>${g.ids.filter((id) => PLAYABLE_SCENARIOS[id]).map(tile).join('')}</section>`).join('')}
  </div></div>`;
}

export function scenarioDetailHtml(id, records = allRecords(), closeBtn = '<button class="x" data-a="modalClose" aria-label="Close">✕</button>', rule = null) {
  const S = PLAYABLE_SCENARIOS[id], C = CATALOG[id]; if (!S || !C) return '';
  const L = LEVELS[C.level], rules = ruleLines(id, S), holds = holdLines(id, S), cedar = id === 'comeback';
  const starList = C.stars ? `<ul class="scn-stars"><li><span aria-hidden="true">★</span> Win the scenario</li>${C.stars.map((x) => `<li><span aria-hidden="true">★</span> ${esc(x.text)}</li>`).join('')}</ul>${C.starsNote ? `<p class="note">${esc(C.starsNote)}</p>` : ''}`
    : '<p>Unscored: the rescue is the result.</p>';
  return `<div class="modal-bg"><div class="modal scn-sheet" role="dialog" aria-modal="true" aria-labelledby="scn-sheet-title">
    <div class="row scn-head"><button class="btn sm scn-back" data-a="scnBack">‹ Scenarios</button><span style="flex:1"></span>${closeBtn}</div>
    <h2 id="scn-sheet-title">${esc(S.name)}</h2>
    <p class="scn-meta">${levelChip(L)} · ${esc(C.focus)}</p>
    <p class="scn-hook">${esc(C.hook)}</p>
    ${C.fact ? `<p class="note scn-fact">${esc(C.fact)}</p>` : ''}
    <h3>You start with</h3><ul class="scn-facts">${C.start.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <h3>To win</h3><ul class="scn-goals">${S.goals.map((g) => `<li><span class="ck" aria-hidden="true">○</span>${esc(g.label)}</li>`).join('')}${holds.map((x) => `<li class="scn-hold">${esc(x)}</li>`).join('')}</ul>
    <h3>Time</h3><dl class="scn-time">
      <dt>Deadline</dt><dd>${cedar ? 'None. Cedar Creek completes the moment all its goals hold together; keep playing after the rescue.' : `Day ${S.deadline}. The run ends if the goals are not met by then.`}</dd>
      <dt>Expected finish</dt><dd>${esc(C.finish)} <small>(guidance)</small></dd>
    </dl>${cedar ? '' : '<p class="note">Goals and limits are checked at each morning checkpoint.</p>'}
    <h3>Ends the run if</h3>${rules.length ? `<ul class="scn-rules">${rules.map((x) => `<li class="f">${esc(x)}</li>`).join('')}</ul>` : '<p>Nothing ends the run.</p>'}
    <h3>Stars</h3>${starList}
    <h3>Suggested level</h3><p>${levelChip(L)}. ${esc(L.basis)}</p><p class="note">${esc(LEVEL_NOTE)}</p>
    <h3>Each run</h3><p>${esc(eachRunLine(id))}</p>
    ${houseHtml(id, rule)}
    <h3>Your record</h3><p class="kit-rec">${esc(fullRecord(id, records[id]))}</p>
    <details class="scn-about"><summary>About this property</summary><p>${esc(S.blurb)}</p></details>
    <div class="scn-foot"><button class="btn pri" data-a="new" data-v="sc:${id}">Start ${esc(S.name)}</button></div>
  </div></div>`;
}

// Results-screen block: the next challenge after a win, or a warm-up after repeated losses. Never saved.
export function nextChallengeHtml(id, won, records = allRecords()) {
  const n = won ? nextChallenge(id, records) : warmUp(id, records); if (!n) return '';
  const label = n.kind === 'warmup' ? 'Warm-up idea' : n.kind === 'stars' ? 'Chase stars' : 'Next challenge';
  return `<div class="scn-next"><small>${label}</small><p><b>${esc(PLAYABLE_SCENARIOS[n.id].name)}</b> ${esc(n.why)}</p><button class="btn sm" data-a="scnDetail" data-v="${n.id}">View</button></div>`;
}
