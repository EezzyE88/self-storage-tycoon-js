// SST The Art of Play: MG-12 Auction preview and MG-11 Lien auction auctioneer, simulation side. No DOM.
// Works only on the property's own scheduled sale (sim.scheduleAuction) and the accounts already in it. Eligibility, the notice
// period, the Saturday date, pulling a lot and the clean-out are the existing rules and paths; nothing here creates a lot.
// - Preview: the real lots, what each owes and what ordinary contents bring. Contents are unknown until a door opens.
// - Auctioneer: the Owner may call the sale during its real window. Opening a lot draws its result once, in the same way and order
//   as an unattended sale, and stores it: leaving or reloading cannot redraw it, and an opened lot nobody hammers settles at the
//   ordinary price. The room will go a little above that price and the caller can stop short of it, so hosting is judgment, not
//   extra income for tapping. Calling a lot takes 10 Owner minutes through the existing administrative ledger (the same as
//   arranging a payment plan; past a full day it counts as after-hours work). A sale left alone still costs the Owner nothing. Each lot settles once through settleLot, the same function the unattended sale uses.
import { MIN_PER_DAY } from './data.js';
import { adminRecord } from './adminwork.js';

export const CALL = Object.freeze({ patience: 6, small: 0.1, big: 0.3, room: 1.1, open: 0.5, minutes: 10 });
const five = (v) => Math.max(5, Math.round(v / 5) * 5);
const ownerHere = (s) => { const o = s.staff.find((x) => x.role === 'owner'); return !!o && s.agents.some((a) => a.kind === 'staff' && a.sid === o.id); };
const guided = (s) => !!(s.tut && s.tut.on && !s.tut.done) || !!s.lesson;

// ---------------------------------------------------------------- the sale itself (unattended and hosted)
// what's inside is a surprise: most lots are ordinary, some are junk, a few start a bidding war
export function drawLot(sim, L) {
  const roll = sim.rnd(), tier = roll < 0.08 ? 'treasure' : roll < 0.22 ? 'junk' : 'normal', war = tier === 'treasure';
  const what = tier === 'treasure' ? sim.pick(['a restored 1968 motorcycle', 'a vintage arcade cabinet', 'sealed comic book boxes', 'a coin collection', 'a classic guitar and amp', 'antique oak furniture'])
    : tier === 'junk' ? sim.pick(['old mattresses and broken chairs', 'boxes of tax papers', 'a sofa nobody wants', 'mystery bags of clothes']) : sim.pick(['household furniture', 'tools and a lawn mower', 'boxed kitchenware', 'sports gear and bikes', 'holiday decorations']);
  const price = Math.round(L.rent * (war ? 4 + sim.rnd() * 5 : tier === 'junk' ? 0.15 + sim.rnd() * 0.3 : 0.5 + sim.rnd() * 2) / 5) * 5;
  return { tier, war, what, price };
}
export function settleLot(sim, L, d) {
  const s = sim.s, A = s.auction, u = s.objects[L.unit], sold = (A.live.sold ||= []);
  if (d) {
    const { tier, war, what, price } = d;
    if (tier === 'junk') sim.money(-80, 'service', `Haul-away after auction - Unit ${u.num}`);
    const credit = Math.min(price, sim.owed(L));
    sim.money(price, 'anc', `Lien auction - Unit ${u.num}${war ? ' (bidding war)' : ''}`);
    sold.push({ unit: u.id, num: u.num, price, war, what, tier, owed: sim.owed(L), credit });
    sim.emit('auction_sold', { unit: u.id, price, war, what, tier, x: u.x, y: u.y, f: u.f || 0 });
  } else {
    sim.money(-120, 'service', `Clean-out and donation - Unit ${u.num}`);
    sold.push({ unit: u.id, num: u.num, price: 0 });
  }
  sim.endLease(L, 'auction');
}
export function closeAuction(sim) {
  const s = sim.s, A = s.auction, sold = A.live?.sold || [], total = sold.reduce((a, x) => a + x.price, 0), mode = s.policies.resolution;
  A.done = true; A.live = null; A.result = { total, sold, mode };
  const left = Object.values(s.leases).filter((L) => L.status === 'auction'); // lots that arrived during the sale roll to the next one
  if (left.length) { const nx = { day: sim.nextAuctionDay(sim.day + 2), done: false, prev: A.result }; s.auction = nx; for (const L of left) L.auctionDay = nx.day; }
  sim.milestone('first_auction');
  sim.emit('auction_end', { total, n: sold.length, mode });
}

// ---------------------------------------------------------------- MG-12 preview (read only) and the choice to host
export function auctionPreview(sim) {
  const s = sim.s, A = s.auction; if (!A || A.done || guided(s)) return null;
  // Once the doors open, the sale is the lots it opened with. An account that arrives later belongs to the next sale.
  const due = Object.values(s.leases).filter((L) => L.status === 'auction' && s.objects[L.unit]), later = A.live ? due.filter((L) => !A.live.lots.includes(L.id)).length : 0;
  const lots = due.filter((L) => !A.live || A.live.lots.includes(L.id)).map((L) => {
    const u = s.objects[L.unit]; return { lease: L.id, unit: u.id, num: u.num, name: u.name, size: u.size, f: u.f || 0, x: u.x, y: u.y, rent: L.rent, owed: sim.owed(L), low: five(L.rent * 0.5), high: five(L.rent * 2.5), late: L.dueSince ? sim.day - L.dueSince : null, drawn: !!A.live?.drawn?.[L.id] };
  });
  if (!lots.length && !later) return null;
  return { day: A.day, today: A.day === sim.day, live: !!A.live, host: !!A.host, sale: s.policies.resolution === 'auction', canHost: ownerHere(s), lots, later, sold: A.live?.sold || [], minutes: A.live ? A.live.until - s.t : (A.day - 1) * MIN_PER_DAY + 600 - s.t };
}
export function hostAuction(sim, a) {
  const P = auctionPreview(sim); if (!P) return { ok: false, msg: 'There is no sale coming up.' };
  if (a.on && !P.sale) return { ok: false, msg: 'Collections is set to clean out and donate, so there is no bidding.' };
  if (a.on && !P.canHost) return { ok: false, msg: 'The Owner is not on site.' };
  if (a.on) sim.s.auction.host = true; else delete sim.s.auction.host;
  return { ok: true, msg: a.on ? 'You’ll call this sale yourself.' : 'The sale will run on its own.' };
}

// ---------------------------------------------------------------- MG-11 auctioneer
const callable = (sim) => { const A = sim.s.auction; return !!(A && !A.done && A.live && sim.s.t < A.live.until && sim.s.policies.resolution === 'auction' && ownerHere(sim.s) && !guided(sim.s)); };
// How many bidders are visibly still in: read from the room's own limit, so the signal is always true.
const hands = (c) => (c.bid >= c.top ? 0 : Math.max(1, Math.ceil((1 - c.bid / c.top) * 7)));
const seen = (sim, c) => ({ lease: c.lease, what: c.what, tier: c.tier, bid: c.bid, calls: c.calls, hands: hands(c), note: c.note, small: five(c.bid * CALL.small), big: five(c.bid * CALL.big) });
export function openLot(sim, a) {
  if (!callable(sim)) return { ok: false, msg: 'The sale is not open.' };
  const s = sim.s, live = s.auction.live, L = s.leases[a.lease];
  if (live.call) return live.call.lease === a.lease ? { ok: true, call: seen(sim, live.call) } : { ok: false, msg: 'Finish the open lot first.' };
  if (!L || L.status !== 'auction' || !live.lots.includes(L.id)) return { ok: false, msg: 'This lot is no longer in the sale.' };
  if (!live.drawn?.[L.id]) adminRecord(sim, `auction:${L.id}:${s.auction.day}:host`, 'auction', CALL.minutes, { subject: L.id, op: 'host' }); // the Owner's own time, charged like any account work
  const d = ((live.drawn ||= {})[L.id] ||= drawLot(sim, L));
  live.call = { lease: L.id, what: d.what, tier: d.tier, top: Math.max(d.price, Math.floor(d.price * CALL.room / 5) * 5), bid: Math.min(d.price, five(d.price * CALL.open)), calls: CALL.patience, note: 'open' };
  return { ok: true, call: seen(sim, live.call) };
}
export function askLot(sim, a) {
  const c = callable(sim) && sim.s.auction.live.call; if (!c || c.lease !== a.lease) return { ok: false, msg: 'This lot is not open.' };
  if (c.calls <= 0) return { ok: false, msg: 'The room is done. Take the bid.' };
  const ask = c.bid + five(c.bid * (a.big ? CALL.big : CALL.small)); c.calls--;
  if (ask <= c.top) { c.bid = ask; c.note = 'bid'; } else c.note = 'quiet';
  return { ok: true, taken: c.note === 'bid', call: seen(sim, c) };
}
export function hammerLot(sim, a) {
  const s = sim.s, c = callable(sim) && s.auction.live.call; if (!c || c.lease !== a.lease) return { ok: false, msg: 'This lot is not open.' };
  const A = s.auction, L = s.leases[c.lease], d = A.live.drawn?.[c.lease];
  A.live.call = null;
  if (!L || L.status !== 'auction' || !d) return { ok: false, msg: 'This lot left the sale.' };
  settleLot(sim, L, { ...d, price: c.bid });
  const sale = A.live.sold.at(-1), left = A.live.lots.filter((id) => s.leases[id]?.status === 'auction');
  if (!left.length) closeAuction(sim);
  return { ok: true, sale, usual: d.price, left: left.length, over: !left.length, total: (A.result?.total ?? A.live.sold.reduce((x, y) => x + y.price, 0)) };
}
