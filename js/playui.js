// SST The Art of Play: the screens for property rounds (js/yardwork.js) and the hosted auction (js/auctionhost.js).
// Markup and small flows only; every change goes through sim.dispatch and every number shown is read from the simulation.
import { YARD, LEAKS, yardOffers, yardCheck, yardToday, yardWhy, lightDays, visitorDirt } from './yardwork.js';
import { auctionPreview, CALL } from './auctionhost.js';
import { planned, planForecast, planCheck, inPlan, prepWaiting, longText } from './ownerplan.js';
import { cedarOutlook, CEDAR_HORIZON, climateOutlook, climateLines, siteCover } from './outlook.js';
import { hubSettings } from './hubprefs.js';
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
const pc = (v) => Math.round(v * 100) + '%';
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const X = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const frame = (cls, title, body) => `<div class="modal-bg"><div class="modal ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}">${body(`<div class="row"><h2 style="flex:1">${esc(title)}</h2><button class="x" data-a="modalClose" aria-label="Close">${X}</button></div>`)}</div></div>`;
// Replace only the panel's content while it is open, so the backdrop never fades in again.
function paint(ui, cls, html) { const box = ui.$('modal'), old = box.querySelector('.modal.' + cls); if (!old) { box.innerHTML = html; return; } const t = document.createElement('div'); t.innerHTML = html; old.innerHTML = t.querySelector('.modal').innerHTML; }

// Offers are read often by the HUD and need the walk graph, so they are kept for ten game minutes or until something changes.
const memo = new WeakMap();
export function offersNow(sim) {
  const s = sim.s, o = s.staff.find((x) => x.role === 'owner'), key = [Math.floor(s.t / 10), s.structV, s.tasks.length, s.tasks.filter((t) => t.assigned || t.hubClaim).length, o?.workUsed, sim.day, s.open, s.hub?.done].join('|'), m = memo.get(sim);
  if (m?.key === key) return m.v; const v = yardOffers(sim); memo.set(sim, { key, v }); return v;
}
export const timedOffers = (sim) => offersNow(sim).filter((x) => x.ok && (x.timed || x.kind === 'leaks'));

// ---------------------------------------------------------------- round planner
export function openPlan(ui, kind) {
  if (ui.hub || ui.mg01 || ui.lease || ui.title) return false;
  const c = yardCheck(ui.sim, kind); if (!c.ok) { ui.toast(yardWhy(c), 'bad'); return false; }
  ui.pauseForPopup('modal'); ui.yardPlan = { kind, kit: false, pick: c.stops.map((_, n) => n).slice(0, c.fit), sim: ui.sim }; renderPlan(ui); return true;
}
export function planAct(ui, a, v) {
  const P = ui.yardPlan; if (!P || P.sim !== ui.sim) return; const c = yardCheck(ui.sim, P.kind);
  if (a === 'yardPick') { const n = +v, i = P.pick.indexOf(n); if (i >= 0) P.pick.splice(i, 1); else { if (P.pick.length >= c.fit) P.pick.shift(); P.pick.push(n); } renderPlan(ui); }
  else if (a === 'yardKit') { P.kit = v === '1'; renderPlan(ui); }
  else if (a === 'yardQueue') { ui.yardPlan = null; const r = ui.do({ type: 'yardQueue' }); ui.closeModal(); ui.toast(r.msg, r.ok ? 'good' : 'bad'); ui.renderSheet(true); }
  else if (a === 'yardGo') { const { kind, pick, kit } = P; ui.yardPlan = null; openRound(ui, kind, pick, kit); }
}
function renderPlan(ui) {
  const P = ui.yardPlan, sim = ui.sim, k = P.kind, c = yardCheck(sim, k), offer = yardOffers(sim).find((x) => x.kind === k); if (!c.ok || !offer) { ui.yardPlan = null; ui.closeModal(); return; }
  const n = P.pick.length, cost = k === 'bags' ? n * YARD.bagCost : k === 'lights' && P.kit ? n * YARD.kitCost : 0, all = k === 'drains';
  const line = (x) => k === 'bags' ? `${x.leased} of ${x.units.length} rented · ${money(x.rent)} a month` : k === 'lights' ? `${pc(x.cond)} now · dims in about ${plural(lightDays(sim, x.cond), 'day')}` : k === 'leaks' ? `${x.leased ? 'Tenant’s belongings inside' : 'Empty'} · ${x.state === 'crew' ? 'crew booked' : x.state === 'patch' ? 'waiting for your patch' : 'no repair booked'}` : k === 'curb' || k === 'debris' ? `${pc(x.dirt)} dirty` : '';
  const about = {
    bags: `Protected rows usually stay dry. A severe storm gets past bags more often (${pc(1 - YARD.bagHoldSevere)} of the time, against ${pc(1 - YARD.bagHold)}). They last for this storm only and add to whatever storm preparation you chose.`,
    drains: 'Clearing all of them cuts how many units this storm floods by about 30%. It does not reduce roof, door or equipment damage.',
    leaks: `A tarp stops the tenant losing patience for up to ${YARD.tarpDays} days, or until the next storm tears it off. The unit still counts as damaged and still needs a repair.`,
    debris: 'The same result as sending staff: the area is clean and the job closes.',
    lights: 'Working lights look the same until they dim. This is about avoiding the breakdown.',
    curb: 'Visitors notice clean loading areas and halls. It does not bring extra shoppers or promise a lease.' }[k];
  const alt = k === 'bags' ? '' : k === 'drains' ? 'The Drainage regrade project does this for good.' : k === 'leaks' ? 'Repair crews and patches carry on as booked.' : k === 'debris' ? 'Leave it and staff will clear it as usual.' : k === 'lights' ? 'Leave it and a Tech or vendor repairs each light after it dims.' : '';
  ui.$('modal').querySelector('.play-modal') || (ui.$('modal').innerHTML = '');
  paint(ui, 'play-modal', frame('play-modal', offer.title, (head) => `${head}<p>${esc(offer.why)}${k !== 'bags' && c.total > c.stops.length ? ` A round covers up to ${c.stops.length}.` : ''}</p>
    <div class="play-list">${c.stops.map((x, i) => `<button class="play-stop${P.pick.includes(i) ? ' on' : ''}" data-a="yardPick" data-v="${i}" aria-pressed="${P.pick.includes(i)}" ${all ? 'disabled' : ''}><i aria-hidden="true"></i><span><b>${esc(x.name)}</b><small>${esc(line(x))}</small></span></button>`).join('')}</div>
    ${k === 'lights' ? `<div class="play-choice"><button class="${P.kit ? '' : 'on'}" data-a="yardKit" data-v="0" aria-pressed="${!P.kit}"><b>Clean and re-seat</b><small>Free · up to ${pc(YARD.quick)}<br>about ${lightDays(sim, YARD.quick)} days</small></button><button class="${P.kit ? 'on' : ''}" data-a="yardKit" data-v="1" aria-pressed="${P.kit}"><b>New lamp kits</b><small>${money(YARD.kitCost)} each · ${pc(YARD.kitLevel)}<br>about ${lightDays(sim, YARD.kitLevel)} days</small></button></div>` : ''}
    <p class="note">${esc(about)}</p>
    <div class="play-sum"><b>${fmtH(n * c.hours)} of Owner time${cost ? ` · ${money(cost)}` : ''}</b><small>${fmtH(c.left)} left today · ${money(sim.s.cash)} cash</small></div>
    <div class="row wrap"><button class="btn pri" data-a="yardGo" ${n ? '' : 'disabled'}>Start the round</button>${k === 'curb' ? '<button class="btn" data-a="yardQueue">Send it to the work queue</button>' : ''}</div>${alt ? `<p class="note">${alt}</p>` : ''}`));
}
const fmtH = (h) => `${Math.round(h * 10) / 10}h`;
export function openRound(ui, kind, pick, kit) {
  if (ui.hub || ui.mg01 || ui.title) return false; const sim = ui.sim; ui.hub = { loading: true };
  Promise.all([import('./hubplay.js'), import('./yardfp.js')]).then(([m, y]) => {
    ui.hub = null; if (ui.sim !== sim || ui.title) return; if (ui.modalOpen()) ui.closeModal(); ui.pauseForPopup('hub');
    const r = ui.do({ type: 'yardStart', kind, pick, kit }); if (!r.ok) { ui.resumePopup('hub'); ui.toast(r.msg, 'bad'); return; }
    const session = ui.hub = { sim, mode: 'yard' }, title = { debris: 'Storm debris', drains: 'Storm drains', bags: 'Sandbags', leaks: 'Leak hunt', lights: 'Light round', curb: 'Curb appeal' }[kind];
    const settle = (done) => { const x = sim.dispatch({ type: 'yardFinish', token: r.token, done }); ui.g.autosavePaused?.(); return x; };
    session.play = m.enterFirstPerson({ game: ui.g, sim, mode: 'yard', activity: y.yardActivity({ sim, kind, title, stops: r.stops, kit: r.kit, hours: r.hours, leakText: LEAKS,
      onFinish: (done) => { const x = settle(done); if (x.ok) ui.toast(x.msg, 'good'); return x; }, onLeave: (done) => { const x = settle(done); ui.toast(x.ok ? `${x.msg} The rest went back with its hours.` : x.msg, x.ok ? 'good' : ''); return x; } }),
      onClose: () => { if (ui.hub === session) ui.hub = null; if (ui.sim === sim) ui.resumePopup('hub'); ui.renderSheet(true); ui.hWalkKey = null; ui.syncHubWalk(); } });
    ui.hWalkKey = null; ui.syncHubWalk();
  }, () => { ui.hub = null; ui.toast('The round could not load.', 'bad'); });
  return true;
}
// Today: what was done by hand, and what the last curb round really changed.
export function todayByHand(sim) {
  const L = yardToday(sim), c = sim.s.yard?.curb, out = [];
  if (L.length) out.push('By hand today: ' + L.map((x) => x.text).join(' '));
  if (c && sim.day - c.day >= 1 && sim.day - c.day <= 3) out.push(`Curb round on Day ${c.day}: the visitor route went from ${pc(c.before)} to ${pc(c.after)} dirty. It is ${pc(visitorDirt(sim))} now.`);
  return out.map((x) => `<p class="note brief-hand">${esc(x)}</p>`).join('');
}
export function roundsHubHtml(sim) {
  const all = offersNow(sim), A = auctionPreview(sim);
  const row = (t, sub, btn = '') => `<div class="item"><div class="grow"><b>${esc(t)}</b><small>${esc(sub)}</small></div>${btn}</div>`;
  return (A ? row(A.live ? 'The auction is on' : 'Auction preview', `${plural(A.lots.length, 'lot')}${A.later ? `, ${A.later} more for the next sale` : ''} · ${A.live ? 'in progress now' : `Day ${A.day}, 10 AM`}`, `<button class="btn sm${A.live ? ' pri' : ''}" data-a="auctionShow">${A.live ? 'Go to the sale' : 'View lots'}</button>`) : '') +
    all.map((x) => row(x.title, x.ok ? x.why : yardWhy(x.c), `<button class="btn sm${x.timed ? ' pri' : ''}" data-a="yardPlan" data-v="${x.kind}" ${x.ok ? '' : 'disabled'}>Plan it</button>`)).join('') +
    (all.length || A ? '' : row('Property rounds', 'Lights, curb appeal, storm work and auctions appear here when the property needs them. Nothing does right now.'));
}

// ---------------------------------------------------------------- MG-12 preview and MG-11 sale
export function showAuction(ui) {
  if (ui.hub || ui.mg01 || ui.lease || ui.title) return false; const P = auctionPreview(ui.sim); if (!P) { ui.toast('There is no sale coming up.'); return false; }
  ui.pauseForPopup('modal'); ui.auctionRoom = { sim: ui.sim, call: null, last: null, day: P.day }; if (P.live && P.sale && ui.sim.s.auction.live.call) ui.auctionRoom.call = ui.sim.dispatch({ type: 'auctionOpen', lease: ui.sim.s.auction.live.call.lease }).call; renderAuction(ui); return true;
}
export function auctionAct(ui, a, v) {
  const R = ui.auctionRoom, sim = ui.sim; if (!R || R.sim !== sim) return; let r;
  if (a === 'auctionHost') { r = sim.dispatch({ type: 'auctionHost', on: v === '1' }); if (!r.ok) ui.toast(r.msg, 'bad'); }
  else if (a === 'auctionPull') { r = ui.do({ type: 'collect', op: 'hold', lease: +v }); ui.toast(r.msg, r.ok ? 'good' : 'bad'); if (!auctionPreview(sim)) { ui.closeModal(); return; } }
  else if (a === 'auctionLot') { r = sim.dispatch({ type: 'auctionOpen', lease: +v }); if (r.ok) { R.call = r.call; R.last = null; ui.sfx('rollup'); } else ui.toast(r.msg, 'bad'); }
  else if (a === 'auctionAsk' && R.call) { r = sim.dispatch({ type: 'auctionAsk', lease: R.call.lease, big: v === 'big' }); if (r.ok) { R.call = r.call; ui.sfx(r.taken ? 'click' : 'refuse'); } }
  else if (a === 'auctionSold' && R.call) { r = sim.dispatch({ type: 'auctionHammer', lease: R.call.lease }); R.call = null; if (r.ok) { R.last = r; ui.sfx('rent'); ui.g.autosavePaused?.(); ui.renderSheet(true); } else ui.toast(r.msg, 'bad'); }
  renderAuction(ui);
}
const crowd = (hands) => { const tone = ['#c98f6b', '#8d5a3c', '#e0b08a', '#6f4a35', '#d7a27c', '#a56d4a', '#f0c9a4'], coat = ['#3f6c8c', '#a3543f', '#5a7f4e', '#7a5f96', '#b08a35', '#456', '#8a4f66'];
  return `<svg class="auction-room" viewBox="0 0 320 92" role="img" aria-label="${plural(hands, 'bidder')} still in">${coat.map((c, i) => { const x = 26 + i * 44.6, up = i < hands, y = 48 + (i % 2) * 6; return `<g class="${up ? 'up' : ''}"><path d="M${x - 15} 92v-14a15 15 0 0 1 30 0v14z" fill="${c}"/><circle cx="${x}" cy="${y}" r="10" fill="${tone[i]}"/>${up ? `<path d="M${x + 11} 76L${x + 15} 34" stroke="${c}" stroke-width="7" stroke-linecap="round"/><rect x="${x + 6}" y="8" width="18" height="24" rx="4" fill="#fff8e8" stroke="#294b57" stroke-width="2"/><text x="${x + 15}" y="25" font-size="12" font-weight="800" text-anchor="middle" fill="#294b57">${i + 1}</text>` : ''}</g>`; }).join('')}</svg>`; };
function renderAuction(ui) {
  const R = ui.auctionRoom, sim = ui.sim, P = auctionPreview(sim), C = R.call;
  let title = 'Auction preview', body = '';
  if (C) {
    const L = sim.s.leases[C.lease], u = sim.s.objects[L.unit]; title = `${u.name} is open`;
    const say = C.note === 'quiet' ? 'No takers at that. The last bid stands.' : C.calls <= 0 ? 'The room is done. Take the bid.' : C.hands >= 5 ? 'Paddles all over the room.' : C.hands >= 3 ? 'A few are still in.' : C.hands ? 'Just a couple left, and they are thinking.' : 'Nobody else is moving.';
    body = `<p class="auction-what">Inside: <b>${esc(C.what)}</b></p>${crowd(C.hands)}<div class="auction-bid" role="status"><small>Standing bid</small><b>${money(C.bid)}</b><span>${say}</span></div>
      <p class="note">Owed on the account: ${money(sim.owed(L))}. The room will take ${plural(C.calls, 'more call')}. Ask too much and a call is wasted.</p>
      <div class="auction-ask"><button class="btn" data-a="auctionAsk" data-v="small" ${C.calls > 0 ? '' : 'disabled'}>Ask ${money(C.bid + C.small)}</button><button class="btn" data-a="auctionAsk" data-v="big" ${C.calls > 0 ? '' : 'disabled'}>Ask ${money(C.bid + C.big)}</button></div>
      <button class="btn pri auction-sold" data-a="auctionSold">Sold at ${money(C.bid)}</button>`;
  } else if (R.last?.over || !P) {
    const sold = sim.s.auction?.result?.sold || sim.s.auction?.prev?.sold || []; title = 'Sale closed';
    body = `<div class="play-list">${sold.map((x) => `<div class="play-lot"><span><b>Unit ${x.num}</b><small>${esc(x.what || 'Cleared out')}${x.tier === 'junk' ? ' · $80 haul-away' : ''} · owed ${money(x.owed || 0)}</small></span><b>${money(x.price)}</b></div>`).join('')}</div><div class="play-sum"><b>${money(R.last?.total || 0)} raised</b><small>Each unit needs a clean-out before it rents again.</small></div><button class="btn pri" data-a="modalClose">Done</button>`;
  } else {
    const live = P.live && P.sale && P.canHost, late = P.later ? `<p class="note">${plural(P.later, 'more account')} came in after the doors opened. ${P.later === 1 ? 'It goes' : 'They go'} to the next sale.</p>` : ''; title = P.live ? 'The sale is on' : 'Auction preview';
    body = `${R.last ? `<div class="play-sum"><b>Unit ${R.last.sale.num} sold for ${money(R.last.sale.price)}</b><small>${esc(R.last.sale.what)}</small></div>` : ''}<p>${P.live ? (live ? 'Open each door when you are ready. The clock is held.' : 'The sale is running on its own.') : `${plural(P.lots.length, 'locked unit')} up for sale on <b>Day ${P.day} at 10 AM</b>. Nobody knows what is inside until the door opens.`}</p>
      <div class="play-list">${P.lots.map((x) => `<div class="play-lot"><span><b>${esc(x.name)} · ${esc(x.size)}</b><small>Owes ${money(x.owed)} · most lots bring ${money(x.low)} to ${money(x.high)}</small></span>${live ? `<button class="btn sm pri" data-a="auctionLot" data-v="${x.lease}">Open door</button>` : P.live ? '' : `<button class="btn sm" data-a="auctionPull" data-v="${x.lease}" aria-label="Pull ${esc(x.name)} for 14 days">Pull 14 days</button>`}</div>`).join('')}</div>
      ${late}${P.live ? `<p class="note">Each lot you open takes ${CALL.minutes} minutes of Owner time. Leave any time: lots you have not sold finish at the ordinary price.</p>` : `<p class="note">Now and then a lot is junk and costs $80 to haul away, or starts a bidding war. Pulling a lot gives the tenant 14 more days to pay.</p>${P.sale && P.canHost ? `<div class="play-choice"><button class="${P.host ? '' : 'on'}" data-a="auctionHost" data-v="0" aria-pressed="${!P.host}"><b>Let it run</b><small>Settles on its own</small></button><button class="${P.host ? 'on' : ''}" data-a="auctionHost" data-v="1" aria-pressed="${P.host}"><b>I’ll call it</b><small>10 AM · ${CALL.minutes} Owner min a lot</small></button></div>` : ''}`}`;
  }
  paint(ui, 'auction-modal', frame('play-modal auction-modal', title, (head) => head + body));
}
// Called when a sale opens. It only takes the screen if the player asked to call this sale and nothing else is open.
export function auctionStarted(ui) {
  const A = ui.sim.s.auction; if (!A?.host || !A.live) return false;
  if (ui.modalOpen() || ui.hub || ui.mg01 || ui.lease || ui.tool || ui.title) { ui.toast('Your auction is starting. Open the Activity Hub to call it.'); return false; }
  return showAuction(ui);
}
export const auctionLive = (sim) => !!(hubSettings().offers && sim.s.auction?.live && sim.s.policies.resolution === 'auction');

// ---------------------------------------------------------------- the Owner's plan
const jobName = (sim, t) => { const u = sim.s.objects[t.obj]; return t.type === 'makeready' && u ? `Prepare ${u.name}` : t.label; };
export function planButton(ui, t, cls = '') {
  const sim = ui.sim; if (inPlan(sim, t)) return ui.cmdBtn('In the plan · remove', { type: 'ownerPlan', op: 'drop', task: t.id });
  const c = planCheck(sim, t); return c.ok ? ui.cmdBtn('Plan for Owner', { type: 'ownerPlan', op: 'add', task: t.id }, cls) : c.long ? `<small class="plan-long">${esc(c.msg)}</small>` : '';
}
export function planCardHtml(ui) {
  const sim = ui.sim, rows = planForecast(sim), wait = prepWaiting(sim), here = sim.s.staff.some((x) => x.role === 'owner');
  if (!rows.length && wait.length < (here ? 1 : 2)) return '';
  const when = (r) => r.staff ? 'With your staff' : r.blocked ? 'Waiting for access' : r.t.assigned ? 'Working on it now' : !here ? 'When you work here' : r.long ? 'Too long for one Owner day' : r.day == null ? 'No day yet' : r.day === sim.day ? 'Today' : r.day === sim.day + 1 ? 'Tomorrow' : `About Day ${r.day}`;
  const list = rows.map((r, i) => `<div class="item plan-job"><div class="grow"><b>${esc(jobName(sim, r.t))}</b><small>${when(r)} · ${r.t.prog ? `${pc(r.t.prog)} done, ` : ''}${fmtH(sim.taskHours(r.t))}${r.t.prog ? ' left' : ''}</small>${r.long ? `<small class="plan-long">${esc(longText(sim, r.t))} The jobs behind it carry on.</small>` : ''}</div><div class="row">${i ? ui.cmdBtn('First', { type: 'ownerPlan', op: 'first', task: r.t.id }) : ''}${ui.cmdBtn('Remove', { type: 'ownerPlan', op: 'drop', task: r.t.id })}</div></div>`).join('');
  return `<h3>Owner’s plan</h3><section class="owner-plan">${rows.length ? `<div class="list">${list}</div>` : ''}${wait.length ? ui.cmdBtn(`Plan ${wait.length === 1 ? 'the waiting unit' : `all ${wait.length} waiting units`}`, { type: 'ownerPlan', op: 'prep' }, 'pri') : ''}
    <p class="note">${here ? 'The Owner works through this in order whenever the office is quiet, stops for customers, and picks up where they left off tomorrow. Free staff take planned jobs first.' : 'These start when you choose Work Here for this property. Local staff can take them before then.'}</p></section>`;
}
export function cedarEstimateHtml(sim) {
  const o = cedarOutlook(sim); if (!o) return '';
  const tips = [o.ready ? `${plural(o.ready, 'unit')} ready and empty: a new rental brings its first month’s rent straight away.` : '', o.wages && !o.prep ? `Nothing is waiting for preparation. Without the $${o.wages.toFixed(2)} a day in wages${o.dayNoWages && o.day && o.dayNoWages < o.day ? ` this estimate becomes Day ${o.dayNoWages}` : ' you keep a little more'}.` : '', o.next ? `Next rent due: ${money(o.next.amt)} on Day ${o.next.day}.` : ''].filter(Boolean);
  return `<div class="cedar-recovery cedar-estimate"><p><b>${o.day ? `On rent already signed: about Day ${o.day}.` : `Rent already signed won’t reach the goal within ${CEDAR_HORIZON} days.`}</b> A cautious estimate, not a deadline.</p><p>It counts today’s leases paid on time and today’s running costs of about $${o.cost.toFixed(2)} a day. It leaves out new rentals, which bring it forward, and repairs, move-outs or late rent, which push it back.</p>${tips.length ? `<ul class="cedar-tips">${tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
}
export function climateHtml(sim, unit, size = null) { return `<div class="note climate-lines">${climateLines(climateOutlook(sim, unit, size)).map((x) => `<p>${esc(x)}</p>`).join('')}</div>`; }
export function siteCoverHtml(sim) {
  const c = siteCover(sim), role = { porter: 'Porter', tech: 'Tech' }, out = [];
  if (c.n) out.push(`Nobody here can take ${plural(c.n, 'job')}. ${c.gaps.map((g) => `A ${role[g.role]} ($${g.wage.toFixed(2)} a day) would cover ${g.n === c.n ? (g.n === 1 ? 'it' : 'them') : g.n}.`).join(' ')}`);
  if (c.waits) out.push(`${plural(c.waits, 'planned job')} ${c.waits === 1 ? 'starts' : 'start'} when the Owner works here.`);
  return out.length ? `<small class="portfolio-cover">${esc(out.join(' '))}</small>` : '';
}
export function securityParts(sim, u) { // the exact parts of sim.unitSecurity, in words
  const f = u.f || 0, c = sim.unitFront(u)[0], i = c ? sim.idx(c.x, c.y) : sim.idx(u.x, u.y), light = Math.round(Math.min(1, sim.unitLit(u)) * 12), cam = !!sim.D.cam[f][i], sh = u.access === 'interior' ? sim.D.shellAt[sim.idx(u.x, u.y)] : null;
  const pad = !!sh && sim.objs('door').some((d) => d.keypad && sim.D.shellAt[sim.idx(d.x, d.y)] === sh), gate = Math.round(sim.unitSecurity(u) * 100) - 35 - (cam ? 30 : 0) - light - (pad ? 10 : 0) >= 14;
  return `Starts at 35%. ${gate ? 'Secured gate +15.' : 'No working secured gate (+15).'} ${cam ? 'Camera on the door +30.' : 'No camera on the door (+30).'} Light ${light ? '+' + light : 'none'} of 12.${sh ? (pad ? ' Building keypad +10.' : ' No building keypad (+10).') : ''}`;
}
