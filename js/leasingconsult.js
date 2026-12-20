// MG-HUB-5R3 The Art of Leasing: MG-03 Unit size consultation and MG-04 Unit tour and sales conversation. Simulation side, no DOM.
// The Owner takes over the counter service of one genuine prospect who is waiting at the office, or whom the Owner is already
// serving there: learn the customer's real need, show (tour) a suitable ready unit, quote its current asking rent and ask for
// the lease. The decision is made exactly once through the normal counter-service settlement (Sim.decideLease with the one
// shared conversion score, then signLease, the counter sale and the signer checkout).
// - An unattended game is unchanged: nothing here runs, draws RNG or adds state until the Owner starts a consultation.
// - Taking over books the standard counter minutes exactly as the Owner serving the counter would (or keeps the service the
//   Owner already started) and holds that service while the consultation is open, so it cannot settle underneath it.
// - Leave, or a reload, hands the customer back to the normal counter service with nothing settled.
// - Suitability, availability and the quoted price are rechecked before the customer is asked to sign.
import { OFFICE_SERVE_MIN, toMin } from './worktime.js';

export const LEASE_SIZES = ['5x5', '5x10', '10x10', '10x20'];
const RANK = { '5x5': 0, '5x10': 1, '10x10': 2, '10x20': 3 };
const ITEMS = { '5x5': 'boxes and a few small pieces', '5x10': 'a studio apartment', '10x10': 'a one-bedroom apartment', '10x20': 'a two- or three-bedroom home' };
export const CONSULT_BENEFIT = Object.freeze({ exact: 0.06, near: 0.03, cramped: 0.01 }); // bounded; never a keen override

const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const numOf = (u) => (u.num != null ? u.num : u.name || u.id);

// The customer's own need. GDD §26: a household storing a two-bedroom apartment that asked for a 10x10 needs a 10x20.
export function deriveNeeds(ag) {
  const requested = (ag && ag.size) || '10x10';
  const size = ag && ag.sizeQ ? '10x20' : requested;
  return { requested, size, climate: !!(ag && ag.climate), items: ag && ag.sizeQ ? 'a two-bedroom apartment' : ITEMS[size] || 'personal belongings' };
}

// The offered unit against that need. One size step either way is a real option with a consequence; further is refused.
export function suitability(needs, u) {
  if (!u || !(u.size in RANK) || !(needs.size in RANK)) return { ok: false, reason: 'tooSmall', label: 'not a size this customer can use' };
  const d = RANK[u.size] - RANK[needs.size];
  if (d < -1) return { ok: false, reason: 'tooSmall', label: 'too small for ' + needs.items };
  if (d > 1) return { ok: false, reason: 'tooBig', label: 'far more space than ' + needs.items + ' needs' };
  const settling = needs.climate && u.env !== 'climate', cramped = d < 0, roomy = d > 0, exact = d === 0 && !settling;
  const label = cramped ? 'one size smaller than they need' : roomy ? 'one size larger than they need' : settling ? 'right size, no climate control' : 'good fit';
  return { ok: true, settling, cramped, roomy, exact, label };
}
export function consultationBenefit(fit) {
  if (!fit || !fit.ok) return 0;
  return fit.exact ? CONSULT_BENEFIT.exact : fit.cramped ? CONSULT_BENEFIT.cramped : CONSULT_BENEFIT.near;
}
export function unitAvailable(u) { return !!u && u.type === 'unit' && u.cstate === 'operating' && u.commercial === 'ready' && !u.blocked && !u.lease; }
export function unitSnapshot(sim, u) {
  return { id: u.id, num: numOf(u), size: u.size, env: u.env, floor: u.f || 0, access: u.access || 'walk', rent: sim.askFor(u), market: sim.marketRent(u), conv: u.conv || 1 };
}
// Up to four ready, suitable units: the best fit of each kind first (exact, right size without climate, larger, smaller).
export function candidateUnits(sim, needs, max = 4) {
  const kind = (f) => (f.exact ? 0 : !f.roomy && !f.cramped ? 1 : f.roomy ? 2 : 3);
  const all = sim.objs('unit').filter(unitAvailable).map((u) => ({ u, fit: suitability(needs, u) })).filter((x) => x.fit.ok)
    .sort((a, b) => kind(a.fit) - kind(b.fit) || sim.askFor(a.u) - sim.askFor(b.u) || a.u.id - b.u.id);
  const picks = [];
  for (let k = 0; k < 4; k++) { const x = all.find((y) => kind(y.fit) === k); if (x) picks.push(x); }
  for (const x of all) if (picks.length < max && !picks.includes(x)) picks.push(x);
  return picks.slice(0, max).sort((a, b) => kind(a.fit) - kind(b.fit)).map((x) => ({ ...unitSnapshot(sim, x.u), fit: x.fit }));
}
// Recheck before every step that relies on the unit: still there, still ready, still suitable and, once quoted, still at the quoted rent.
export function revalidateUnit(sim, unitId, needs, quote = null) {
  const u = sim.s.objects[unitId];
  if (!u || u.type !== 'unit') return { ok: false, reason: 'gone', msg: 'That unit is no longer there.' };
  if (u.lease) return { ok: false, reason: 'leased', msg: 'Unit ' + numOf(u) + ' has just been leased.' };
  if (!unitAvailable(u)) return { ok: false, reason: 'unavailable', msg: 'Unit ' + numOf(u) + ' is not ready to rent right now.' };
  const fit = suitability(needs || { size: u.size, climate: false, items: 'their belongings' }, u);
  if (!fit.ok) return { ok: false, reason: fit.reason, msg: 'Unit ' + numOf(u) + ' is ' + fit.label + '.' };
  const rent = sim.askFor(u);
  if (quote && (quote.unit !== u.id || Math.abs(rent - quote.rent) > 0.005)) return { ok: false, reason: 'priceChanged', rent, msg: 'The asking rent for unit ' + numOf(u) + ' changed from ' + money(quote.rent) + ' to ' + money(rent) + ' since your quote. Quote it again.' };
  return { ok: true, unit: u, fit, rent, snapshot: unitSnapshot(sim, u) };
}

const guided = (s) => !!(s.tut && s.tut.on && !s.tut.done) || !!s.lesson;
const ownerOf = (sim) => sim.s.staff.find((x) => x.role === 'owner');
const agentOf = (sim, id) => sim.s.agents.find((x) => x.id === id);

export function leaseConsultCheck(sim, ag) {
  const s = sim.s;
  if (guided(s)) return { ok: false, msg: 'Not during the tutorial or a lesson' };
  if (!ag || ag.vt !== 'prospect' || ag.st !== 'office' || ag.retail || ag.rco) return { ok: false, msg: 'This customer is not waiting to rent at the counter' };
  if (ag.leaseClaim) return { ok: false, msg: 'You are already helping this customer' };
  const st = ownerOf(sim);
  if (!st || !s.agents.some((a) => a.sid === st.id)) return { ok: false, msg: 'The Owner is not at this property' };
  const servingThis = ag.serveT > 0;
  if (servingThis && ag.serveBy !== st.id) return { ok: false, msg: 'A clerk is already serving this customer' };
  if (!servingThis && sim.ownerServing(st)) return { ok: false, msg: 'The Owner is serving another customer at the counter' };
  if (!servingThis && toMin(sim.workRemaining(st)) < OFFICE_SERVE_MIN) return { ok: false, msg: 'The Owner needs ' + OFFICE_SERVE_MIN + ' minutes of work time left today' };
  if (!candidateUnits(sim, deriveNeeds(ag), 1).length) return { ok: false, msg: 'No suitable unit is ready to show this customer' };
  return { ok: true, owner: st };
}
export function leaseConsults(sim) { return sim.s.agents.filter((a) => a.vt === 'prospect' && a.st === 'office' && leaseConsultCheck(sim, a).ok); }

export function startLeaseConsult(sim, a) {
  const ag = agentOf(sim, a.ag), chk = leaseConsultCheck(sim, ag); if (!chk.ok) return chk;
  const st = chk.owner;
  if (!(ag.serveT > 0)) { // the Owner starts this customer's counter service now, booked exactly as serveOffice books it
    if (!sim.consumeOfficeWork(st, OFFICE_SERVE_MIN, true)) return { ok: false, msg: 'The Owner has no counter time left today' };
    ag.serveT = OFFICE_SERVE_MIN; ag.serveBy = st.id;
    if (sim.companyOwner) ag.serveWorkDay = sim.day;
  }
  const needs = deriveNeeds(ag);
  ag.leaseClaim = { token: sim.id(), needs, toured: [], unit: null, quote: null };
  return { ok: true, token: ag.leaseClaim.token, needs, options: candidateUnits(sim, needs) };
}
function claimOf(sim, a) {
  const ag = agentOf(sim, a.ag), C = ag && ag.leaseClaim;
  if (!C || C.token !== a.token || ag.st !== 'office') return { ok: false, msg: 'This consultation has ended' };
  return { ok: true, ag, C };
}
export function leaseOptions(sim, a) { const k = claimOf(sim, a); return k.ok ? candidateUnits(sim, k.C.needs) : []; }
export function tourLeaseUnit(sim, a) {
  const k = claimOf(sim, a); if (!k.ok) return k;
  const chk = revalidateUnit(sim, a.unit, k.C.needs); if (!chk.ok) return chk;
  const u = chk.unit;
  if (k.C.quote && k.C.quote.unit !== u.id) k.C.quote = null;
  k.C.unit = u.id; if (!k.C.toured.includes(u.id)) k.C.toured.push(u.id);
  sim.emit('tour', { unit: u.id, x: u.x, y: u.y, f: u.f || 0, num: chk.snapshot.num });
  return { ok: true, unit: chk.snapshot, fit: chk.fit, needs: k.C.needs };
}
export function quoteLeaseUnit(sim, a) {
  const k = claimOf(sim, a); if (!k.ok) return k;
  if (!k.C.toured.includes(a.unit)) return { ok: false, msg: 'Show the customer the unit before quoting it' };
  const chk = revalidateUnit(sim, a.unit, k.C.needs); if (!chk.ok) return chk;
  k.C.unit = a.unit; k.C.quote = { unit: a.unit, rent: chk.rent };
  return { ok: true, rent: chk.rent, unit: chk.snapshot, fit: chk.fit };
}
export function finishLeaseConsult(sim, a) {
  const k = claimOf(sim, a); if (!k.ok) return k;
  const { ag, C } = k;
  if (!C.quote) return { ok: false, msg: 'Quote a unit before asking for the lease' };
  const chk = revalidateUnit(sim, C.quote.unit, C.needs, C.quote);
  if (!chk.ok) { C.quote = null; return chk; }
  const fit = chk.fit;
  if (ag.sizeQ) { ag.sizeQ = null; ag.keen = true; sim.dropConvo('size' + ag.id); } // the GDD §26 question is answered, as the sizing request would answer it
  ag.cramped = !!fit.cramped;
  delete ag.leaseClaim;
  const L = sim.settleCounterLease(ag, { unit: chk.unit.id, rent: C.quote.rent, settling: !!fit.settling, benefit: consultationBenefit(fit) });
  const num = chk.snapshot.num;
  if(L && sim.s.tenantExperience===2){
    const s=sim.s,t=s.tenants[L.tenant];
    customerHistory(s.customerAccounts?.[t.accountId],sim.day,'consultation',
      'You · Counter tour · Signed Unit '+num+' at '+money(L.rent)+'/mo'+(fit.cramped?' · Tight fit':''),L.id,
      {minute:s.t,unitId:L.unit});
  }
  return { ok: true, signed: !!L, lease: L ? L.id : null, unit: chk.snapshot, fit,
    msg: L ? 'Signed: unit ' + num + ' at ' + money(L.rent) + '/mo.' + (fit.cramped ? ' It is a tight fit for them.' : '') : 'They decided not to sign today.' };
}
export function leaveLeaseConsult(sim, a) {
  const k = claimOf(sim, a); if (!k.ok) return k;
  delete k.ag.leaseClaim;
  return { ok: true, msg: 'Handed back: the counter service continues as usual.' };
}
// A consultation never survives a reload: the customer returns to the normal counter service.
export function recoverLeasing(sim) { for (const a of sim.s.agents || []) if (a.leaseClaim) delete a.leaseClaim; }

import {customerHistory} from './customeraccounts.js';
