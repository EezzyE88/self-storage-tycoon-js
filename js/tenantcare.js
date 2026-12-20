// Owner calls borrow an existing request for one paused instant. No claims in saves,
// no extra clock, inbox, random arrival, or automatic change to staff policy.
import { outcome } from './connection.js';
import { customerHistory } from './customeraccounts.js';
import { LEAVING_TEXT } from './dailyops.js';

const calls = new WeakMap();
const fail = msg => ({ ok: false, msg });
const stale = () => fail('The request or terms changed. Review the current request.');
const repairTypes = { access: ['gate', 'elevator'], security: ['gate', 'light'], climate: ['hvac'], comfort: ['restroom'] };

function departure(sim, c, L, tn, u) {
  const s = sim.s;
  const visit = s.visits.find(v => v.kind === 'moveout' && v.tenant === tn.id && v.unit === u.id && v.t > s.t);
  if (!visit || !tn.leaving || c.key !== 'mo' + tn.id) return null;
  // GP-08 records the dominant cause. Use the actual spoken price complaint
  // when that was what the customer asked about, even if another factor contributed.
  const reason = Object.keys(LEAVING_TEXT).find(k => LEAVING_TEXT[k](u.num) === c.text);
  const away = !reason || reason === 'life';
  const price = ['price','competitor','increase','unhappy:value'].includes(reason);
  const types = repairTypes[reason?.split(':').pop()] || [];
  const task = !away && !price && s.tasks.find(t =>
    (t.pri || 0) < 2 && ['repair','cleanroom'].includes(t.type) &&
    (t.obj === u.id || types.includes(s.objects[t.obj]?.type)));
  const choices = {};
  if (!away && !tn.retainTried && s.policies.retention && L.rent >= 10) {
    if (task && !L.rentNotice) choices.fix = ['Prioritize ' + task.label,
      'Move this job up the work queue and ask them to stay at the current rent. Work still needs doing, even if they leave.'];
    const next = Math.round(L.rent * .9);
    if (next < L.rent) choices.save = ['Offer $' + next + '/mo',
      'If accepted, lose $' + (L.rent - next) + '/mo from current rent' +
      (L.rentNotice ? ' and cancel the pending $' + L.rentNotice.rent + '/mo notice' : '') +
      '. One attempt. A lower price may not solve their problem.'];
  }
  choices.exit = ['Respect departure', 'Explain move-out steps. Keep the scheduled visit and release the unit after move-out.'];
  return { kind: 'Retention call', priority: away ? 1 : 3, choices, task: task || null, deadline: visit.t,
    insight: away ? 'Plan for vacancy. There is no offer to make here.' : price ? 'Cost is driving this decision. Compare a lower rent with downtime.' :
      'Service matters here. A discount alone will not fix a poor experience.' };
}

// Negotiate only a real advance notice. Keep both existing endpoints and
// allow one whole-dollar midpoint inside the original review and local cap.
function negotiation(sim,c,L,tn,u) {
  const N = L.rentNotice;
  if (c.key !== 'rate' + L.id || tn.leaving || !N || !N.asked || N.previousRent !== L.rent ||
      N.issuedAt > c.t || sim.day > N.expiresDay || !(N.rent > L.rent) ||
      L.holdUntil > sim.s.t || !c.text.includes(sim.fmtMoney(N.rent))) return null;
  const delta = N.rent - L.rent, half = Math.floor(delta / 2), mid = L.rent + half;
  const choices = {
    explain:['Keep $' + N.rent + '/mo', 'Explain the full increase. Gain $' + delta + '/mo from the eligible bill. Satisfaction will take a hit and they may leave.']
  };
  if (half > 0 && mid <= sim.askFor(u) && mid <= Math.round(L.rent * 1.15)) {
    choices.split = ['Meet halfway · $' + mid + '/mo', 'If accepted, gain $' + half + '/mo and give up $' +
      (N.rent-mid) + '/mo against the notice. Same billing date. If declined, the original notice stands. One attempt.'];
  }
  choices.hold = ['Hold $' + L.rent + ' · 6 months', 'Cancel the increase. No change to current rent. Forgo $' +
    delta + '/mo against the notice and protect this rate for 180 days. Improves satisfaction without guaranteeing a renewal.'];
  return {kind:'Rent negotiation',priority:2,choices,mid,deadline:N.effectiveDay,
    insight:'Notice: $' + N.rent + '/mo from the first eligible bill on or after Day ' + N.effectiveDay +
      '. Current bills stay unchanged. ' + (tn.sat < .65 ? 'They are already dissatisfied.' : 'They have some goodwill.')};
}

function review(sim, c) {
  const s = sim.s, u = s.objects[c.obj], L = u && s.leases[u.lease], tn = L && s.tenants[L.tenant];
  if (!tn || !s.staff.some(st => st.role === 'owner' && s.agents.some(a => a.sid === st.id)) ||
      L.unit !== u.id || tn.lease !== L.id || L.status !== 'current' || L.balance > 0 || L.fees > 0 ||
      sim.reviewHeld(c) || sim.convoAge(c) >= c.ttl || s.lesson || (s.tut?.on && !s.tut.done)) return null;
  const details = departure(sim, c, L, tn, u) || negotiation(sim,c,L,tn,u);
  if (!details) return null;
  const market = Math.round(sim.marketRent(u)), ask = sim.askFor(u);
  const account = s.customerAccounts?.[tn.accountId];
  const prior = account?.events?.filter(e => e.leaseId === L.id).at(-1);
  const last = tn.last && Object.entries(tn.last).filter(([,v]) => Number.isFinite(v)).sort((a,b) => a[1]-b[1])[0];
  const history = [prior && 'Day ' + prior.day + ' · ' + prior.note,
    last && 'Last visit low point: ' + last[0] + ' ' + Math.round(100 * last[1]) + '%'].filter(Boolean);
  const terms = JSON.stringify([c.actions,c.id,c.text,c.t,L.id,L.start,tn.id,u.id,L.rent,L.rentNotice,L.prevRent,L.holdUntil,
    tn.sat,tn.leaving,tn.retainTried,market,ask,details.deadline,details.task?.id,details.choices]);
  return { ...details, id:c.id, name:tn.name, unit:u.num, text:c.text, days:Math.max(0,sim.day-L.start),
    rent:L.rent, market, ask, history, terms, staff:sim.requestHandler(c), minutes:c.ttl-sim.convoAge(c) };
}

export function tenantCalls(sim) {
  return sim.s.convos.filter(c => /^(mo|rate)\d+$/.test(c.key)).map(c => review(sim,c)).filter(Boolean)
    .sort((a,b) => b.priority-a.priority || a.minutes-b.minutes || b.rent-a.rent);
}
export function onCall(sim, id) {
  const claim = calls.get(sim);
  return !!claim && claim.time === sim.s.t && claim.card.id === id;
}
export function blocksReply(sim,a) {
  const claim = calls.get(sim);
  if (!claim || !onCall(sim,claim.card.id)) return false;
  const L = sim.s.leases[sim.s.objects[claim.request.obj]?.lease];
  return !!L && ((['retain','moveoutOk'].includes(a.op) && a.tenant === L.tenant) ||
    (['rateHold','rateExplain','rateIgnore'].includes(a.op) && a.lease === L.id));
}
export function openCall(sim, id) {
  const c = sim.s.convos.find(x => x.id === id);
  const card = c && review(sim,c);
  if (!card || calls.get(sim)?.time === sim.s.t || sim.s.speed !== 0) return null;
  const claim = { card, time:sim.s.t, token:{}, request:c };
  calls.set(sim,claim);
  return { card:structuredClone(card), token:claim.token };
}
export function releaseCall(sim, token) {
  if (token && calls.get(sim)?.token === token) calls.delete(sim);
}
export function finishCall(sim, {token, choice}) {
  const claim = calls.get(sim);
  if (!claim || claim.token !== token) return stale();
  releaseCall(sim,token);
  const {request:c,card} = claim, s = sim.s;
  const now = s.convos.includes(c) && review(sim,c);
  if (claim.time !== s.t || s.speed !== 0 || !now || now.terms !== card.terms || !Object.hasOwn(now.choices,choice)) return stale();
  const L = s.leases[s.objects[c.obj].lease], tn = s.tenants[L.tenant];
  const before=tn.sat;
  let result;
  if (choice === 'split') {
    // Market pressure and experience drive willingness. One draw, consumed
    // only at confirmation. A failed compromise is the ordinary explanation.
    const chance = Math.max(.15, Math.min(.85, .15 + .65*tn.sat + (1-now.mid/Math.max(1,now.market))));
    if (sim.rnd() < chance) {
      const N = L.rentNotice;
      N.rent = now.mid;
      N.pct = (now.mid-L.rent)/L.rent;
      result = {ok:true,msg:'Agreed to $' + now.mid + '/mo at the eligible bill. Current rent stays $' + L.rent + ' until then. Future move-out risk remains.'};
    } else {
      sim.act_cv({op:'rateExplain',lease:L.id});
      result = {ok:false,resolved:true,msg:'They declined. The $' + L.rentNotice.rent + '/mo notice stands. Satisfaction slipped.'};
    }
  } else if (choice === 'hold' || choice === 'explain') {
    result = sim.act_cv({op:choice === 'hold' ? 'rateHold' : 'rateExplain',lease:L.id});
  } else if (choice === 'fix') {
    sim.act_taskPri({task:now.task.id,pri:2});
    result = sim.tryRetention(tn,L,true);
    result.msg = 'Job prioritized. ' + result.msg;
  } else {
    const op = choice === 'save' ? 'retain' : 'moveoutOk';
    result = sim.act_cv({op,tenant:tn.id});
  }
  if (!result.ok && !result.resolved) return result;
  outcome(sim,L,before,'Service call · '+choice);
  s.convos = s.convos.filter(x => x !== c);
  customerHistory(s.customerAccounts?.[tn.accountId], sim.day, 'tenant_call', result.msg, L.id);
  sim.mgr(card.name + ' · ' + result.msg, {request:true});
  return { ...result, requestId:c.id, key:c.key, op:choice, ok:true, declined:!!result.resolved && !result.ok };
}
