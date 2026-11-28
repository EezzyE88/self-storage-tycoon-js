// Office Retail A2: shoppers and routing (Office Retail Rev 1.3 §§8–9, OCS Rev 1 OCS-02/OCS-03; authorized Nov 27 2026).
// - Walk-in shoppers (retail only) and tenant shop trips tied to real tenant events, at public and frontage offices only.
//   A legacy yard office gets no shop trips (OR-17); its lease signers still buy at the counter.
// - Every shop trip carries an ordered stop list (OR-16). Existing visit kinds keep their implicit single stop, so games
//   without a shop save exactly as before.
// - Checkout takes 3 min + 1 per product line + 2 per backroom line (OCS Rev 1). A lease signer's checkout is added once
//   to the 25-minute rental service, after the lease is signed; a retail failure never reverses the lease.
// - A basket is planned at the counter and committed exactly once when the service ends (OCS-03): stock and price are
//   revalidated, changes are disclosed, and cash, inventory and COGS move together.
// - Leasing first (default On): prospects are served before shop-only customers. Shop-only customers leave after 30
//   minutes in line, counted as a retail wait loss, never as a leasing service loss. No reputation effect (D16).
// All randomness here uses the shop's own stream, so rental randomness is not consumed by shop trips.
// Every number in VISITS is a provisional placeholder, not a target.
import { MIN_PER_DAY, OFFICE_HOURS } from './data.js';
import { RETAIL, LINES, LINE_IDS, shopOpen, planBasket, commitBasket, retailRand, signerNeeds, fmtC, unitsLabel, retailDay, retailNote, recordRetailWork } from './retail.js';

export const VISITS = Object.freeze({
  walkinsPerDay: 3,               // base daily walk-in arrivals at a public office, scaled by reputation and moving season
  patience: 30,                   // minutes a shop-only customer waits in line
  parkingTries: 6,                // full public lot: retry every 5 minutes, then the trip is lost as "no parking"
  trip: { moveout: 0.35, bigaccess: 0.25, movein: 0.4, lock: 0.6, rain: 0.02 },
});
export const RETAIL_KINDS = Object.freeze(['shop', 'tshop']);   // walk-in shopper, tenant shop trip
export const isRetailKind = (k) => k === 'shop' || k === 'tshop';
export const officeBound = (k) => k === 'prospect' || isRetailKind(k);
const EVENT_LABEL = { moveout: 'move-out', bigaccess: 'big access visit', movein: 'online move-in', lock: 'replacement lock', rain: 'rainy weather' };
export const eventLabel = (e) => EVENT_LABEL[e] || e;

// The stops of any visit. Shop trips store theirs; existing kinds have one implicit stop.
export function visitStops(v) {
  if (Array.isArray(v.stops)) return v.stops;
  if (v.kind === 'online') return [];
  return v.kind === 'prospect' ? [{ k: 'office' }] : [{ k: 'unit', unit: v.unit }];
}
// A public or frontage office can take shop trips; a legacy yard office cannot (OR-17).
export const publicShop = (sim) => !!(sim.frontage() || sim.publicOffice());
export const retailOn = (sim) => shopOpen(sim.s) && publicShop(sim);

function stats(sim) {
  const sh = sim.s.shop;
  sh.trips ||= { walkin: 0, tenant: 0 };
  sh.lost2 ||= { wait: 0, parking: 0, access: 0, closed: 0, nothing: 0, cancelled: 0 };
  return sh;
}
function dayBy(sim, key) { const d = retailDay(sim); d.by ||= {}; return (d.by[key] ||= { visits: 0, baskets: 0, revC: 0, units: 0 }); }
const officeTime = (sim, day, r) => day * MIN_PER_DAY + OFFICE_HOURS[0] * 60 + Math.floor(r * ((OFFICE_HOURS[1] - OFFICE_HOURS[0]) * 60 - 45));

// Need lists (placeholders, Rev 1.3 §§8–9).
const BOX_TOTAL = { '5x5': 8, '5x10': 12, '10x10': 18, '10x15': 24, '10x20': 30 };
function eventNeeds(sim, ev, size, env) {
  const r = () => retailRand(sim), n = {};
  if (ev === 'lock') { n.lock = 1; return n; }
  if (ev === 'rain') { n.absorb = 1 + (r() < 0.3 ? 1 : 0); if (r() < 0.4) n.cover = 1; return n; }
  if (ev === 'movein') return signerNeedsForced(sim, size, env);
  const big = ev === 'moveout' ? 1 : 0.35, tot = Math.max(2, Math.round((BOX_TOTAL[size] || 30) * big * (0.7 + r() * 0.6)));
  n.boxL = Math.round(tot * 0.35); n.boxM = Math.round(tot * 0.45); n.boxS = tot - n.boxL - n.boxM;
  if (r() < 0.85) n.tape = 1 + (r() < 0.5 ? 1 : 0);
  if (r() < (ev === 'moveout' ? 0.5 : 0.25)) n.wrap = 1;
  if (ev === 'bigaccess' && r() < 0.4) n.cover = 1;
  for (const k of Object.keys(n)) if (!(n[k] > 0)) delete n[k];
  return n;
}
function signerNeedsForced(sim, size, env) { // an online lease's move-in list: like a counter signer's, always non-empty
  const sh = sim.s.shop; let n = null;
  for (let i = 0; i < 4 && !n; i++) n = signerNeeds(sh, size, env);
  return n || { lock: 1, tape: 1 };
}
function walkinNeeds(sim) {
  const s = sim.s, r = () => retailRand(sim), season = sim.season(sim.day), n = {};
  const k = 1 + Math.floor(r() * 3);
  const w = { box: 3 * season, tape: 2 * season, wrap: 1, cover: 1, lock: 1.5, absorb: s.weather === 'rain' ? 2 : 0.5 };
  for (let i = 0; i < k; i++) {
    let x = r() * Object.values(w).reduce((a, v) => a + v, 0), pick = 'box';
    for (const [key, v] of Object.entries(w)) { if ((x -= v) <= 0) { pick = key; break; } }
    if (pick === 'box') { const b = ['boxS', 'boxM', 'boxL'][Math.floor(r() * 3)]; n[b] = (n[b] || 0) + 4 + Math.floor(r() * 9); }
    else n[pick] = (n[pick] || 0) + 1;
  }
  return n;
}
function trip(v) { return { ...v, stops: [{ k: 'office' }], tries: 0 }; }

// Daily: walk-ins and rain trips, before the office opens. Shop stream only.
export function retailVisitDay(sim) {
  const s = sim.s, sh = s.shop; if (!sh || sh.visitDay === sim.day) return;
  sh.visitDay = sim.day;
  if (!retailOn(sim)) return;
  stats(sim);
  const rate = VISITS.walkinsPerDay * (0.5 + sim.reputation()) * sim.season(sim.day);
  let n = Math.floor(rate); if (retailRand(sim) < rate - n) n++;
  for (let i = 0; i < n; i++) sim.schedule(trip({ kind: 'shop', ev: 'walkin', need: walkinNeeds(sim) }), officeTime(sim, sim.day, retailRand(sim)));
  if (s.weather === 'rain') for (const tn of Object.values(s.tenants)) {
    const L = s.leases[tn.lease], u = L && s.objects[L.unit];
    if (!u || u.env === 'climate' || u.commercial !== 'occupied' || tn.leaving) continue;
    if (retailRand(sim) < VISITS.trip.rain) tenantTrip(sim, 'rain', tn, u, officeTime(sim, sim.day, retailRand(sim)));
  }
}
function tenantTrip(sim, ev, tn, u, t) {
  const s = sim.s; if (t <= s.t + 10) return false;
  const m = t % MIN_PER_DAY; if (m < OFFICE_HOURS[0] * 60 || m > OFFICE_HOURS[1] * 60 - 45) return false;
  sim.schedule(trip({ kind: 'tshop', ev, tenant: tn.id, forUnit: u.id, need: eventNeeds(sim, ev, u.size, u.env) }), t);
  return true;
}
// Hook for tenant events (called only when a shop exists). Each scheduled visit is considered once (v.rx).
export function retailTenantEvent(sim, v, t) {
  const s = sim.s; if (!retailOn(sim) || v.rx) return;
  const ev = v.kind === 'moveout' ? 'moveout' : v.kind === 'bigaccess' ? 'bigaccess' : v.kind === 'movein' && v.online ? 'movein' : v.kind === 'lock' ? 'lock' : null;
  if (!ev) return;
  v.rx = 1;
  const tn = s.tenants[v.tenant], u = s.objects[v.unit]; if (!tn || !u) return;
  if (retailRand(sim) >= VISITS.trip[ev]) return;
  const day = Math.floor(t / MIN_PER_DAY);
  if (ev === 'moveout') { // a day or two before the move-out, during office hours
    for (const back of [1 + Math.floor(retailRand(sim) * 2), 1, 0]) { const tt = officeTime(sim, day - back, retailRand(sim)); if (tt < t - 60 && tenantTrip(sim, ev, tn, u, tt)) return; }
    return;
  }
  if (ev === 'lock') { tenantTrip(sim, ev, tn, u, officeTime(sim, sim.day + 1, retailRand(sim))); return; }
  // big access and online move-in: earlier the same day, before the visit
  const from = Math.max(s.t + 30, day * MIN_PER_DAY + OFFICE_HOURS[0] * 60), to = Math.min(t - 45, day * MIN_PER_DAY + OFFICE_HOURS[1] * 60 - 45);
  if (to > from) tenantTrip(sim, ev, tn, u, from + Math.floor(retailRand(sim) * (to - from)));
}

// A shop trip could not start or gave up. Recorded under its retail reason; never a leasing loss.
export function retailLoss(sim, why, v) {
  const s = sim.s; if (!s.shop) return; const sh = stats(sim);
  sh.lost2[why] = (sh.lost2[why] || 0) + 1;
  const d = retailDay(sim); d.lost2 ||= {}; d.lost2[why] = (d.lost2[why] || 0) + 1;
  if (v) dayBy(sim, groupOf(v));
}
const groupOf = (v) => v.kind === 'shop' || v.vt === 'shop' ? 'walkin' : v.kind === 'tshop' || v.vt === 'tshop' ? 'tenant:' + v.ev : 'signer';
// startVisit gate for shop trips. Returns 'go', 'later' (rescheduled) or 'drop'.
export function shopTripStart(sim, v) {
  const s = sim.s, mod = sim.mod;
  if (!shopOpen(s)) { retailLoss(sim, 'closed'); return 'drop'; }
  if (!publicShop(sim)) { retailLoss(sim, 'access'); return 'drop'; }
  if (mod < OFFICE_HOURS[0] * 60 || mod > OFFICE_HOURS[1] * 60 - 30) { retailLoss(sim, 'closed'); return 'drop'; }
  if (v.kind === 'tshop') { const tn = s.tenants[v.tenant]; if (!tn || !s.leases[tn.lease]) { retailLoss(sim, 'cancelled'); return 'drop'; } }
  return 'go';
}
export function parkingFull(sim, v) {
  if ((v.tries = (v.tries || 0) + 1) > VISITS.parkingTries) { retailLoss(sim, 'parking'); return 'drop'; }
  sim.schedule(v, sim.s.t + 5); return 'later';
}

// ------------------------------------------------------------ counter
const txSeq = (sh) => (sh.tx = (sh.tx || 0) + 1);
// Plan a shop-only customer's basket at the counter (once per visit; the plan is saved with the customer).
export function planShopper(sim, ag) {
  const sh = stats(sim), p = planBasket(sim, ag.need || {}, ag.ev === 'movein' || ag.ev === 'moveout' ? 'mover' : 'shopper'); // A5: movers value kits
  p.tx = txSeq(sh); p.group = groupOf(ag); p.ev = ag.ev || null;
  const g = dayBy(sim, p.group); g.visits++;
  if (ag.vt === 'shop') sh.trips.walkin++; else sh.trips.tenant++;
  return p;
}
// A lease signer's checkout after signing; null when they want nothing the shop has at an accepted price.
export function planSigner(sim, lease, ag) {
  const s = sim.s; if (!lease || !shopOpen(s)) return null;
  const u = s.objects[lease.unit]; if (!u) return null;
  const need = signerNeeds(s.shop, u.size, u.env); if (!need) return null;
  const p = planBasket(sim, need, 'signer'); if (!p.minutes) return null;
  p.tx = txSeq(stats(sim)); p.group = 'signer'; p.note = u.num != null ? `Unit ${u.num}` : u.name || 'Unit';
  dayBy(sim, 'signer').visits++;
  return p;
}
// Commit exactly once at the end of the checkout service. The plan is removed from the customer before any effect.
export function commitCheckout(sim, ag) {
  const p = ag.rco; if (!p || p.done) return null;
  ag.rco = null;
  const s = sim.s; if (!s.shop) return null;
  recordRetailWork(sim, s.staff.find((x) => x.id === ag.serveBy)?.role, 'checkout', p.minutes); // A4: measured, display only
  const label = p.group === 'signer' ? p.note : p.group === 'walkin' ? 'walk-in' : 'tenant, ' + eventLabel(p.ev);
  const r = commitBasket(sim, p, `${label} #T${p.tx}`);
  const g = dayBy(sim, p.group), units = Object.values(r.bought).reduce((a, v) => a + v, 0);
  if (r.revC > 0) { g.baskets++; g.revC += r.revC; g.units += units; }
  if (r.changed.length) {
    const what = r.changed.map((c) => c.id.startsWith('kit') ? 'a kit' : LINES[c.id] ? LINES[c.id].name.toLowerCase() : c.id).join(', ');
    sim.thought(ag, r.changed.some((c) => c.why === 'price') ? `The price changed at the till, so I skipped the ${what}.` : `The ${what} sold out while I waited.`, 'bad');
    retailNote(sim, `Checkout #T${p.tx}: ${r.changed.length} item${r.changed.length === 1 ? '' : 's'} changed at the till (${what}); not charged.`);
  }
  if (r.revC > 0) { sim.thought(ag, `Bought ${fmtC(r.revC)} of supplies.`, 'good'); ag.bought = true; sim.emit('sale', { revC: r.revC }); } // A3: carries a box out; till sound
  return r;
}
export function shopperLeaveWithNothing(sim, ag, p) {
  const ref = p.refused.find((x) => x.why === 'price'), out = p.refused.find((x) => x.why === 'stock' || x.why === 'display');
  const L = (id) => LINES[id] ? LINES[id].name.toLowerCase() : 'kit';
  sim.thought(ag, out ? `No ${L(out.id)}${out.id.startsWith('box') ? 'es' : 's'}?` : ref ? `${fmtC(Math.round((sim.s.shop.price[ref.id] || 0)))} for a ${L(ref.id)}? I'll try the hardware store.` : 'Nothing I need today.', 'bad');
  retailLoss(sim, 'nothing');
}
export function shopperGaveUp(sim, ag) { sim.thought(ag, "Line's too long.", 'bad'); retailLoss(sim, 'wait', ag); }

// Display only.
export function visitSummary(sim, days = 7) {
  const sh = sim.s.shop; if (!sh) return null;
  const from = sim.day - days + 1, by = {}, lost = {};
  for (const d of sh.daily.filter((x) => x.day >= from)) {
    for (const [k, x] of Object.entries(d.by || {})) { const t = (by[k] ||= { visits: 0, baskets: 0, revC: 0, units: 0 }); for (const f of Object.keys(t)) t[f] += x[f] || 0; }
    for (const [k, v] of Object.entries(d.lost2 || {})) lost[k] = (lost[k] || 0) + v;
  }
  return { by, lost, public: publicShop(sim), leasingFirst: sh.leasingFirst !== false };
}
export { unitsLabel, LINE_IDS, RETAIL };
