// The Art of Longevity: the Town view (Growth > Town). Presentation only; every button is an ordinary command.
import { AXES, TRAITS, RANKS, PLANS, townView, planView, planOffers, knownFor, crewOf, nameEvidence, rentPromise } from './longevity.js';
import { ROLES } from './data.js';
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const money = (v) => '$' + Math.round(v).toLocaleString('en-US'), pct = (v) => Math.round(v * 100) + '%', cmd = (o) => `data-a="cmd" data-cmd='${JSON.stringify({ type: 'lg', ...o })}'`;
const days = (n) => `${n} day${n === 1 ? '' : 's'}`;

function seasonHtml(sim) {
  const lg = sim.s.lg, p = planView(sim), O = planOffers(sim), R = lg.result; let h = '<h3>This season</h3>';
  if (p) return h + `<section class="lg-card lg-plan${p.met ? ' met' : ''}"><b>${esc(p.P.name)}</b><p>${esc(p.text)}</p><div class="bar"><i style="width:${Math.round(p.k * 100)}%"></i></div><small>${esc(p.show)} · ${p.left ? days(p.left) + ' left' : 'last day'}${p.met ? ' · on track' : ''}</small><p class="note">${esc(p.P.catch)}</p><button class="btn sm" ${cmd({ op: 'dropplan' })}>Set this plan aside</button></section>`;
  if (R) h += `<section class="lg-card"><b>${esc(PLANS[R.id].name)}: ${R.met ? 'you did it' : R.near ? 'close' : 'not this time'}</b><p>${esc(R.text)} You finished at ${esc(R.show)}.</p>${R.tree ? '<p class="note">A tree has been planted out front to mark it.</p>' : ''}</section>`;
  if (O.length) return h + `<p class="note">Choose one thing to be good at for the next 90 days, or keep running it your own way. Missing a plan costs nothing.</p>${O.map((x) => `<section class="lg-card lg-choice"><b>${esc(x.P.name)}</b><p>${esc(x.P.goal(x))}</p><small>${esc(x.P.catch)}</small><small class="gain">Builds ${Object.keys(x.P.reward).map((k) => AXES[k].name).join(' and ')}</small><button class="btn" ${cmd({ op: 'plan', id: x.id })}>Make this the plan</button></section>`).join('')}<button class="btn sm" ${cmd({ op: 'noplan' })}>No plan this season</button>`;
  return h + (R ? '' : '<p class="note">No plan running. A few ideas will be ready soon.</p>');
}
const opts = (c) => c.opts.map((o) => `<div class="lg-opt"><p>${esc(o.text)}</p><button class="btn sm" ${cmd({ op: 'town', k: c.k, id: o.id })}>${esc(o.label)}${o.cost ? ' · ' + money(o.cost) : ''}</button></div>`).join('');
function townHtml(sim) {
  const V = townView(sim); if (!V.length) return '<h3>In town</h3><p class="note">Nothing much is changing right now.</p>';
  const lead = V.find((x) => x.opts.length)?.k; // the first open decision shows its choices without a tap
  return '<h3>In town</h3>' + V.map((c) => {
    const when = c.phase === 'rumor' ? `Expected in about ${days(Math.max(1, Math.round(c.days / 5) * 5))}` : c.phase === 'now' ? `Lasts about ${days(Math.max(5, Math.round(c.days / 10) * 10))} more` : 'It will not happen';
    const t = c.taken, kept = t?.promise ? (t.broken ? 'You broke the promise.' : 'Promise kept so far. Raising any tenant\u2019s rent breaks it.') : '';
    return `<section class="lg-card town ${c.phase} ${c.C.mood > 0 ? 'up' : 'down'}"><span class="tag">${c.phase === 'rumor' ? 'Heard in town' : c.phase === 'now' ? 'Happening now' : 'Called off'}</span><b>${esc(c.title)}</b><p>${esc(c.phase === 'gone' ? 'Plans change. Nothing more to do here.' : c.C.why)}</p>${c.here ? `<small>${esc(c.here)}</small>` : ''}<small>${esc(when)}${c.sure ? ' · ' + esc(c.sure) : ''}</small>${t ? `<p class="note"><b>${esc(t.label)}</b>${t.cost ? ' · ' + money(t.cost) : ''}${kept ? ' · ' + kept : ''}</p>` : ''}${c.opts.length ? (c.k === lead ? `<b class="lg-ask">What will you do?</b>${opts(c)}` : `<details class="explanation" data-yard-detail="lg-town-${c.k}"><summary>What you could do</summary>${opts(c)}</details>`) : ''}</section>`;
  }).join('');
}
function nameHtml(sim) {
  const lg = sim.s.lg, K = knownFor(lg), E = nameEvidence(sim);
  return `<h3>What you are known for</h3><section class="lg-card"><b>${K ? `“${esc(K.title)}”` : 'Still making a name'}</b>${Object.entries(AXES).map(([k, A]) => { const v = lg.name[k], d = E[k] - v; return `<div class="lg-axis"><span>${A.name}</span><div class="bar"><i style="width:${Math.round(v)}%"></i><u></u></div><em class="${d > 4 ? 'up' : d < -4 ? 'dn' : ''}">${d > 4 ? 'rising' : d < -4 ? 'slipping' : 'steady'}</em><small>${v >= 50 ? A.does : k === 'care' ? 'Below the middle: tenants leave sooner.' : k === 'craft' ? 'Below the middle: shoppers expect a lower rent.' : 'Below the middle: fewer shoppers come.'}</small></div>`; }).join('')}<details class="explanation" data-yard-detail="lg-name"><summary>How this moves</summary><p>It follows how the property is really run, a little each day, so turning it around takes months. Care comes from ${AXES.care.from} (now ${pct(E.sat)}). Craft comes from ${AXES.craft.from} (now ${pct(E.kept)}). Fair price comes from ${AXES.value.from} (now ${pct(E.ratio)} of market).</p></details></section>`;
}
function crewHtml(sim) {
  const P = sim.s.staff.filter((x) => x.role !== 'owner'); if (!P.length) return '';
  return `<h3>Your crew</h3><div class="list">${P.map((st) => { const c = crewOf(sim, st), T = c && TRAITS[c.trait]; return `<div class="item"><div class="grow"><b>${esc(st.name)} · ${esc(ROLES[st.role].name)}</b><small>${c ? `${RANKS[c.r]} · ${days(c.n)} with you` : 'Just started'}</small>${T ? `<small>${esc(T.name)}. ${esc(T.text)}</small>` : ''}</div><span class="pips" aria-label="${c ? RANKS[c.r] : 'New'}">${[1, 2, 3, 4].map((i) => `<i class="${c && c.r >= i ? 'on' : ''}"></i>`).join('')}</span></div>`; }).join('')}</div>`;
}
const logHtml = (sim) => { const L = [...sim.s.lg.log].reverse(); if (!L.length) return ''; const row = (x) => `<li class="${x.k}"><small>Day ${x.d}</small> ${esc(x.t)}</li>`; return `<h3>The story so far</h3><ol class="lg-log">${L.slice(0, 5).map(row).join('')}</ol>${L.length > 5 ? `<details class="explanation" data-yard-detail="lg-log"><summary>Earlier</summary><ol class="lg-log">${L.slice(5).map(row).join('')}</ol></details>` : ''}`; };
export function longevityHtml(sim, company = null) {
  if (!sim.s.lg) return '';
  const others = (company?.props || []).filter((p) => p.sim !== sim && p.sim.s.lg).map((p, _, a) => { const c = townView(p.sim).find((x) => x.phase !== 'gone'); return `<div class="item"><div class="grow"><b>${esc(p.name)}</b><small>${c ? esc(c.title) : 'Quiet in town'}</small></div><button class="btn sm" data-a="switchProp" data-v="${company.props.indexOf(p)}">Go there</button></div>`; });
  return seasonHtml(sim) + townHtml(sim) + nameHtml(sim) + crewHtml(sim) + (others.length ? `<h3>Your other towns</h3><div class="list">${others.join('')}</div>` : '') + logHtml(sim);
}
// One line for a rent review: a standing promise is named before anything is sent.
export const promiseLine = (sim) => { const m = rentPromise(sim); return m ? `You promised no increases until Day ${m.until} (${m.name}). Sending this breaks the promise and costs you Care.` : ''; };
