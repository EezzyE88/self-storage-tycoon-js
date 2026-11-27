// Office Retail A1: retail core (Office Retail Rev 1.3, approved Nov 27 2026).
// A stock-keeping shop hosted by the office: catalog, supplier orders with commitments,
// receiving and restock jobs, display fixtures with backroom, three-price pricing,
// discount tiers and kits, and inventory accounting with cost of goods sold.
// A1 customers are lease signers at the counter only (walk-ins and tenant trips are A2).
// The shop is created only when the player sets it up, so a game without a shop is unchanged.
// Every number in RETAIL is a provisional placeholder (Rev 1.3 §5), not a target.
import { MARKETS, MIN_PER_DAY, OFFICE_HOURS } from './data.js';
import { retailVisitDay } from './retailvisits.js';
import { officeFrame, checkLayout, autoPlace } from './shopfloor.js';
import { toMin, fromMin } from './worktime.js';

export const RETAIL = Object.freeze({
  v: 1,
  // Maple (Vista suburban) values; other markets scale by their 5x5 street rent.
  lines: Object.freeze([
    { id: 'boxS', name: 'Small box', unit: 'box', kind: 'box', caseQty: 25, cost: 0.80, ref: 1.80, k: 1.834 },
    { id: 'boxM', name: 'Medium box', unit: 'box', kind: 'box', caseQty: 20, cost: 1.10, ref: 2.40, k: 1.834 },
    { id: 'boxL', name: 'Large box', unit: 'box', kind: 'box', caseQty: 15, cost: 1.40, ref: 3.00, k: 1.834 },
    { id: 'tape', name: 'Packing tape', unit: 'roll', kind: 'shelf', caseQty: 36, cost: 1.60, ref: 5, space: 0.1, peg: true, k: 1.834 },
    { id: 'wrap', name: 'Bubble wrap', unit: 'roll', kind: 'shelf', caseQty: 12, cost: 6.00, ref: 14, space: 0.4, k: 1.2 },
    { id: 'cover', name: 'Mattress / sofa cover', unit: 'cover', kind: 'shelf', caseQty: 24, cost: 3.50, ref: 10, space: 0.4, k: 1.2 },
    { id: 'lock', name: 'Disc lock', unit: 'lock', kind: 'peg', caseQty: 12, cost: 6.50, ref: 16, peg: true, k: 0.491 },
    { id: 'absorb', name: 'Moisture absorber (3-pack)', unit: '3-pack', kind: 'shelf', caseQty: 24, cost: 4.50, ref: 12, space: 0.3, k: 1.2 },
  ]),
  refMarket: 'maple',
  backroomCases: 12,
  fee: 25, feeWaive: 300,            // delivery fee, waived for orders of $300 or more (goods)
  cutoff: 15 * 60, arrive: 9 * 60,   // ordered before 3 PM: arrives 9 AM next day; later: the day after
  caseTier: { min: 3, off: 0.05 },   // 3+ cases of a line: -5% on that line
  backorder: { chance: 0.04, block: 3 }, // seeded occasional supplier backorders (D15 REC)
  // A4 balance: a $300 rolling budget allowed about one starter reorder a month, so default shops ran their displays
  // down (measured at Harborview: 1 order in 30 days, 54 of 81 walk-ins left with nothing). $1,000 is a cap, not spend.
  policy: { on: true, budget: 1000, reserve: 2000, rp: 1, rq: 1 },
  fixtures: Object.freeze({
    floor: { name: 'Floor stack', floor: 1, wall: 0, cases: 2, box: true },
    window: { name: 'Window display', floor: 0, wall: 0, cases: 2, box: true, space: 4, one: true },
    rack: { name: 'Wall rack', floor: 0, wall: 1, space: 12 },
    endcap: { name: 'Endcap', floor: 1, wall: 0, space: 6 },
    peg: { name: 'Peg wall', floor: 0, wall: 1, hooks: 24 },
  }),
  // A3: no fixed number of display slots. Fixtures are placed on the office sales floor (js/shopfloor.js),
  // limited only by the Cat 1 aisle and staff route and the Cat 5 footprint.
  work: { receiveBase: 20, receivePerCase: 5, restockFixture: 5, restockUnit: 1, restockBoxCase: 3, restockBelow: 0.5, orderCall: 10, clerkFirst: 30 },
  signer: { needChance: 0.7, premium: 1.05, roundUp: 0.4, substitute: 0.5 },
  checkout: { base: 3, perLine: 1, perBackLine: 2 }, // OCS Rev 1 provisional durations (minutes)
  logDays: 30,
});
export const LINES = Object.fromEntries(RETAIL.lines.map((l) => [l.id, l]));
export const LINE_IDS = RETAIL.lines.map((l) => l.id);
export const roomText = (id, r) => `Room for ${r} more ${PLURAL[id][r === 1 ? 0 : 1]}`;
const BOX_NEXT = { boxS: 'boxM', boxM: 'boxL', boxL: 'boxM' };
export const KIT_TEMPLATES = Object.freeze([
  { name: 'Studio kit', items: { boxS: 6, boxM: 4, tape: 1 } },
  { name: 'Apartment kit', items: { boxS: 8, boxM: 8, boxL: 4, tape: 2, wrap: 1 } },
  { name: 'House kit', items: { boxS: 10, boxM: 15, boxL: 10, tape: 3, wrap: 1, cover: 2 } },
]);

const C = (dollars) => Math.round(dollars * 100); // to integer cents
const D = (c) => c / 100;                          // to dollars
const sum = (o) => Object.values(o || {}).reduce((a, v) => a + v, 0);
const isBox = (id) => LINES[id]?.kind === 'box';
const PLURAL = { boxS: ['small box', 'small boxes'], boxM: ['medium box', 'medium boxes'], boxL: ['large box', 'large boxes'], tape: ['roll of tape', 'rolls of tape'], wrap: ['roll of bubble wrap', 'rolls of bubble wrap'], cover: ['cover', 'covers'], lock: ['disc lock', 'disc locks'], absorb: ['absorber pack', 'absorber packs'] };
export function unitsLabel(id, n) { return `${n} ${PLURAL[id][n === 1 ? 0 : 1]}`; }
export const fmtC = (c) => (c < 0 ? '-' : '') + '$' + (Math.abs(c) / 100).toFixed(2);

// ------------------------------------------------------------ state
export const retailBlocked = (s) => s.mode === 'tutorial' && !s.tut?.done;
export const shopOpen = (s) => !!(s.shop && s.shop.on && !retailBlocked(s));

function rng(shop) { // mulberry32 on shop.rs; separate from the main game stream
  let t = (shop.rs = (shop.rs + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const retailRand = (sim) => rng(sim.s.shop);
function hash01(a, b, c) { let h = (a * 374761393 + b * 668265263 + c * 2147483647) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
// Supplier backorders (A4 fix): 32-bit integer mixing only. hash01's float sum exceeds 2^53 for large seeds and loses the
// line and period terms, so with some seeds a line was backordered in nearly every period of the game (about 2% of lines,
// so about one game in six had a product that could never be ordered). hash01 still drives the price phase, unchanged.
function hashMix(a, b, c) { let h = Math.imul(a >>> 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }

function startingLayout() {
  return [
    { id: 1, kind: 'window', name: 'Window display', alloc: { boxM: 40 }, stock: {} },
    { id: 2, kind: 'rack', name: 'Supply wall', alloc: { tape: 24, wrap: 6, cover: 6, absorb: 8 }, stock: {} },
    { id: 3, kind: 'endcap', name: 'Endcap', alloc: { cover: 6, absorb: 6 }, stock: {} },
    { id: 4, kind: 'peg', name: 'Lock peg bar', alloc: { lock: 12, tape: 12 }, stock: {} },
  ];
}
export function newShop(sim) {
  const s = sim.s, sh = {
    v: RETAIL.v, on: true, since: sim.day, n: 4, rs: ((s.seed || 1) ^ 0x5EED5) >>> 0,
    fx: startingLayout(), back: {}, dock: [], valC: {}, orders: [], hist: [], price: {},
    auto: { on: RETAIL.policy.on, budget: RETAIL.policy.budget, reserve: RETAIL.policy.reserve, lines: {} },
    kits: KIT_TEMPLATES.map((k, i) => ({ id: i + 1, name: k.name, items: { ...k.items }, price: 0, on: false })),
    tiers: {}, daily: [], notes: [], lastRun: null, leasingFirst: true, ownerRestock: true, work: [],
    tot: { revC: 0, cogsC: 0, buyC: 0, feeC: 0, units: 0, kits: 0, refusedC: 0 },
  };
  for (const id of LINE_IDS) {
    sh.back[id] = 0; sh.valC[id] = 0; sh.price[id] = presetPrice(sim, id, 'market');
    sh.auto.lines[id] = { on: displayedIn(sh, id), rp: RETAIL.policy.rp, rq: RETAIL.policy.rq };
    if (isBox(id)) sh.tiers[id] = [];
  }
  for (const k of sh.kits) k.price = kitSinglesC(sim, sh, k.items);
  return sh;
}
// Older or hand-edited saves: fill missing fields; never invent stock or money.
export function normalizeShop(state) {
  const sh = state.shop; if (!sh || typeof sh !== 'object') { if (state.shop !== undefined) delete state.shop; return null; }
  sh.v = RETAIL.v; sh.on = sh.on !== false;
  for (const k of ['fx', 'dock', 'orders', 'hist', 'kits', 'daily', 'notes']) if (!Array.isArray(sh[k])) sh[k] = [];
  for (const k of ['back', 'valC', 'price', 'tiers']) if (!sh[k] || typeof sh[k] !== 'object') sh[k] = {};
  sh.auto ||= {}; sh.auto.lines ||= {};
  if (sh.auto.on == null) sh.auto.on = RETAIL.policy.on;
  if (!Number.isFinite(sh.auto.budget)) sh.auto.budget = RETAIL.policy.budget;
  if (!Number.isFinite(sh.auto.reserve)) sh.auto.reserve = RETAIL.policy.reserve;
  sh.tot ||= {}; for (const k of ['revC', 'cogsC', 'buyC', 'feeC', 'units', 'kits', 'refusedC']) if (!Number.isFinite(sh.tot[k])) sh.tot[k] = 0;
  for (const id of LINE_IDS) {
    if (!Number.isFinite(sh.back[id])) sh.back[id] = 0;
    if (!Number.isFinite(sh.valC[id])) sh.valC[id] = 0;
    sh.auto.lines[id] ||= { on: false, rp: RETAIL.policy.rp, rq: RETAIL.policy.rq };
    if (isBox(id) && !Array.isArray(sh.tiers[id])) sh.tiers[id] = [];
  }
  for (const f of sh.fx) { f.alloc ||= {}; f.stock ||= {}; }
  if (!Number.isFinite(sh.n)) sh.n = Math.max(0, ...sh.fx.map((f) => f.id || 0), ...sh.orders.map((o) => o.id || 0), ...sh.kits.map((k) => k.id || 0));
  if (!Number.isFinite(sh.rs)) sh.rs = 0x5EED5;
  if (sh.leasingFirst == null) sh.leasingFirst = true;
  if (sh.ownerRestock == null) sh.ownerRestock = true; // A4 CAP-5: Owner restocks displays automatically (default On)
  if (!Array.isArray(sh.work)) sh.work = [];
  sh.work = sh.work.filter((d) => d && Number.isInteger(d.day) && d.roles && typeof d.roles === 'object');
  for (const t of state.tasks || []) if (RETAIL_TASKS.includes(t.type) && t.need !== 'retail') t.need = 'retail'; // A1-A3 saves used the 'clean' class
  syncFloor(state);
  return sh;
}
// A3: give every fixture a place on the sales floor of the operating office. Positions are door-relative, so they
// survive saves; if the office was rebuilt with a different shape or door, the layout is placed again in id order.
// A fixture that cannot fit keeps at:null (not on the floor) and is shown so in the Shop screen.
export function shopOffice(state) { return Object.values(state.objects || {}).find((x) => x.type === 'office' && x.cstate === 'operating' && x.door) || null; }
export function syncFloor(state) {
  const sh = state.shop, o = sh && shopOffice(state); if (!o) return false;
  const F = officeFrame(o);
  if (sh.floorKey === F.key && sh.fx.every((f) => f.at !== undefined)) return false;
  if (sh.floorKey !== F.key) for (const f of sh.fx) f.at = undefined;
  for (const f of [...sh.fx].sort((a, b) => a.id - b.id)) if (f.at === undefined) f.at = autoPlace(F, sh.fx, f);
  sh.floorKey = F.key; return true;
}
export function shopFloor(state) { const o = state.shop && shopOffice(state); return o ? officeFrame(o) : null; }

// ------------------------------------------------------------ prices and market reference
export function marketIndex(s) {
  const r = MARKETS[s.market?.id]?.rent?.['5x5'], base = MARKETS[RETAIL.refMarket].rent['5x5'];
  return Number.isFinite(r) ? r / base : 1;
}
// Market reference drifts slowly (about +/-10% over weeks, seeded, never sudden).
export function refC(sim, id, day = sim.day) {
  const L = LINES[id], s = sim.s, ph = hash01((s.seed || 1) >>> 0, LINE_IDS.indexOf(id) + 1, 7) * Math.PI * 2;
  return C(L.ref * marketIndex(s) * (1 + 0.1 * Math.sin(day / 56 * Math.PI * 2 + ph)));
}
export function wholesaleC(sim, id) { return LINES[id].cost * marketIndex(sim.s) * 100; } // fractional cents per unit
export function presetPrice(sim, id, p) {
  const f = { low: 0.9, market: 1, up10: 1.1, up25: 1.25 }[p] ?? 1;
  return Math.max(5, Math.round(refC(sim, id) * f / 5) * 5); // nearest 5 cents
}
export function acceptance(ratio, k) { return ratio <= 0.9 ? 0.95 : 0.95 * Math.exp(-k * (ratio - 0.9)); }
export function tierOff(shop, id, q) {
  let off = 0; for (const t of shop.tiers[id] || []) if (q >= t.min && t.off > off) off = t.off; return off;
}

// ------------------------------------------------------------ stock
const fxLines = (f) => Object.keys(f.alloc).filter((id) => f.alloc[id] > 0);
export function displayedIn(sh, id) { return sh.fx.some((f) => (f.alloc[id] || 0) > 0); }
export function displayStock(sh, id) { return sh.fx.reduce((a, f) => a + (f.stock[id] || 0), 0); }
export function displayFree(sh, id) { return sh.fx.reduce((a, f) => a + Math.max(0, (f.alloc[id] || 0) - (f.stock[id] || 0)), 0); }
export function dockUnits(sh, id) { return sh.dock.reduce((a, d) => a + (d.lines[id] || 0), 0); }
export function onOrderUnits(sh, id) { return sh.orders.reduce((a, o) => a + (o.lines[id] || 0) * LINES[id].caseQty, 0); }
export function onHand(sh, id) { return displayStock(sh, id) + (sh.back[id] || 0) + dockUnits(sh, id); }
// Saleable now: boxes only from floor stacks (window stack counts as a floor stack); other lines from display then backroom.
export function saleable(sh, id) { return isBox(id) ? displayStock(sh, id) : displayStock(sh, id) + (sh.back[id] || 0); }
export function backroomUsed(sh, extra = {}) {
  let n = 0; for (const id of LINE_IDS) n += Math.ceil(((sh.back[id] || 0) + (extra[id] || 0)) / LINES[id].caseQty); return n;
}
export function inventoryC(sh) { return sum(sh.valC); }

// ---------- receiving capacity (Rev 1.3 §5.2; safeguard: no double reservation)
// Nothing is stored per order. Every check recomputes one plan from the current stock,
// every delivery still on the dock, every open order, and the lines being proposed.
// Display space assigned to a line fills first; the rest needs whole-case backroom slots.
function inbound(sh, { orders = true, extra = null } = {}) {
  const I = {}; for (const id of LINE_IDS) I[id] = dockUnits(sh, id);
  if (orders) for (const o of sh.orders) for (const [id, cs] of Object.entries(o.lines)) I[id] += cs * LINES[id].caseQty;
  if (extra) for (const [id, u] of Object.entries(extra)) I[id] += u;
  return I;
}
export function capacityPlan(sh, opts = {}) {
  const I = inbound(sh, opts), over = {}, rows = {};
  for (const id of LINE_IDS) {
    const free = displayFree(sh, id), toDisplay = Math.min(I[id], free);
    over[id] = I[id] - toDisplay; rows[id] = { inbound: I[id], displayLeft: free - toDisplay, overflow: over[id] };
  }
  const used = backroomUsed(sh, over), slotsFree = RETAIL.backroomCases - used;
  return { rows, slotsFree, ok: slotsFree >= 0 };
}
// Units of a line that still fit after everything the plan already holds.
export function roomFor(sh, id, opts = {}) {
  const P = capacityPlan(sh, opts), r = P.rows[id], q = LINES[id].caseQty;
  if (P.slotsFree < 0) return Math.max(0, r.displayLeft);
  const b = (sh.back[id] || 0) + r.overflow, partial = r.overflow > 0 || b > 0 ? Math.ceil(b / q) * q - b : 0;
  return r.displayLeft + partial + P.slotsFree * q;
}
// Fit a set of case quantities in order; returns the units that fit per line (whole order considered together).
function fitLines(sh, linesUnits, opts) {
  const extra = { ...(opts.extra || {}) }, fit = {};
  for (const [id, u] of Object.entries(linesUnits)) {
    const room = roomFor(sh, id, { ...opts, extra });
    fit[id] = Math.max(0, Math.min(u, room)); extra[id] = (extra[id] || 0) + fit[id];
  }
  return fit;
}

// ------------------------------------------------------------ purchasing
export function backordered(sim, id, day = sim.day) {
  const B = RETAIL.backorder, blk = Math.floor(day / B.block);
  return hashMix((sim.s.seed || 1) >>> 0, LINE_IDS.indexOf(id) + 11, blk) < B.chance ? (blk + 1) * B.block : 0; // returns expected day
}
export function goodsC(sim, id, cases) {
  const off = cases >= RETAIL.caseTier.min ? RETAIL.caseTier.off : 0;
  return Math.round(cases * LINES[id].caseQty * wholesaleC(sim, id) * (1 - off));
}
export function quoteOrder(sim, lines) {
  let g = 0; const rows = {};
  for (const [id, cs] of Object.entries(lines)) if (cs > 0) { rows[id] = goodsC(sim, id, cs); g += rows[id]; }
  const fee = g > 0 && g < C(RETAIL.feeWaive) ? C(RETAIL.fee) : 0;
  return { rows, goodsC: g, feeC: fee, totalC: g + fee };
}
export function commitmentsC(sh) { return sh.orders.reduce((a, o) => a + o.goodsC + o.feeC, 0); }
export function reserveFloor(sim) {
  const sh = sim.s.shop, f = sim.s.scenario?.fail?.cashBelow;
  return Math.max(sh.auto.reserve, Number.isFinite(f) ? f : -Infinity);
}
// Purchasing spend in the last 30 days: received orders at what was paid, open orders at their full commitment.
export function budgetUsedC(sim) {
  const sh = sim.s.shop, from = sim.day - 29;
  return commitmentsC(sh) + sh.hist.filter((h) => h.day >= from).reduce((a, h) => a + (h.paidC || 0), 0);
}
export function dueTime(sim, t = sim.s.t) {
  const day = Math.floor(t / MIN_PER_DAY) + 1, mod = t % MIN_PER_DAY;
  return (day + (mod < RETAIL.cutoff ? 0 : 1)) * MIN_PER_DAY + RETAIL.arrive;
}
// Everything the order screen shows, for one proposed order.
export function orderCheck(sim, lines) {
  const s = sim.s, sh = s.shop, q = quoteOrder(sim, lines), issues = [], room = {};
  const extra = {};
  for (const [id, cs] of Object.entries(lines)) {
    if (!(cs > 0)) continue;
    const units = cs * LINES[id].caseQty, r = roomFor(sh, id, { extra });
    room[id] = r;
    if (units > r) issues.push({ id, why: 'space', msg: `Room for ${r} more ${PLURAL[id][r === 1 ? 0 : 1]} (on order: ${onOrderUnits(sh, id)})` });
    const bo = backordered(sim, id); if (bo) issues.push({ id, why: 'backorder', msg: `${LINES[id].name}: backordered at supplier until Day ${bo}` });
    extra[id] = (extra[id] || 0) + units;
  }
  const commit = commitmentsC(sh), after = Math.round(s.cash * 100) - commit - q.totalC;
  const reserveBreak = after < C(reserveFloor(sim)), budgetBreak = budgetUsedC(sim) + q.totalC > C(sh.auto.budget);
  return { ...q, commitC: commit, cashAfterC: after, reserveBreak, budgetBreak, room, issues,
    blocked: !q.goodsC || issues.length > 0, due: dueTime(sim) };
}
function placeOrder(sim, lines, auto) {
  const sh = sim.s.shop, chk = orderCheck(sim, lines);
  if (chk.blocked) return { ok: false, msg: chk.goodsC ? chk.issues[0].msg : 'Choose at least one case', chk };
  const clean = {}; for (const [id, cs] of Object.entries(lines)) if (cs > 0) clean[id] = cs;
  const o = { id: ++sh.n, t: sim.s.t, day: sim.day, due: chk.due, lines: clean, rows: chk.rows, goodsC: chk.goodsC, feeC: chk.feeC, auto: !!auto };
  sh.orders.push(o);
  note(sim, `${auto ? 'Auto-order' : 'Order'} #${o.id} placed: ${describe(clean)} · ${fmtC(o.goodsC + o.feeC)} committed, arrives Day ${Math.floor(o.due / MIN_PER_DAY) + 1} 9 AM`);
  return { ok: true, order: o.id, chk, msg: `Order placed · ${fmtC(o.goodsC + o.feeC)} committed` };
}
const describe = (lines) => Object.entries(lines).map(([id, cs]) => `${cs} case${cs === 1 ? '' : 's'} ${LINES[id].name.toLowerCase()}`).join(', ');
export function retailNote(sim, msg, kind = 'info') { note(sim, msg, kind); }
function note(sim, msg, kind = 'info') {
  const sh = sim.s.shop; sh.notes.push({ t: sim.s.t, day: sim.day, msg, kind });
  if (sh.notes.length > 40) sh.notes.splice(0, sh.notes.length - 40);
}

// Automatic purchasing (Rev 1.3 §6). Once a day at counter opening.
// A line is due when display + backroom + counter + on order is at or under its reorder point. A line that already
// has an open order is not ordered again (otherwise a 1-case point with 1-case orders would reorder every day).
export function autoOrderRun(sim) {
  const s = sim.s, sh = s.shop, skips = [], lines = {}, prev = sh.lastRun?.skips || [];
  sh.lastRun = { day: sim.day, order: null, skips };
  if (!sh.auto.on || !shopOpen(s)) return sh.lastRun;
  const sold7 = soldLastDays(sh, sim.day, 7);
  const due = LINE_IDS.filter((id) => sh.auto.lines[id]?.on).map((id) => {
    const pos = onHand(sh, id) + onOrderUnits(sh, id), rp = sh.auto.lines[id].rp * LINES[id].caseQty;
    const rate = (sold7[id] || 0) / 7, cover = rate > 0 ? pos / rate : Infinity;
    return { id, pos, rp, cover };
  }).filter((x) => x.pos <= x.rp && !sh.orders.some((o) => o.lines[x.id])).sort((a, b) => a.cover - b.cover || LINE_IDS.indexOf(a.id) - LINE_IDS.indexOf(b.id));
  const extra = {}, cash = Math.round(s.cash * 100), commit = commitmentsC(sh), used = budgetUsedC(sim);
  for (const x of due) {
    const L = LINES[x.id];
    if (backordered(sim, x.id)) { skips.push({ id: x.id, why: 'Backordered at supplier' }); continue; }
    const fitCases = Math.floor(roomFor(sh, x.id, { extra }) / L.caseQty), cases = Math.min(sh.auto.lines[x.id].rq, fitCases);
    if (cases < 1) { skips.push({ id: x.id, why: 'Not ordered: no receiving space' }); continue; }
    const trial = quoteOrder(sim, { ...lines, [x.id]: cases });
    if (used + trial.totalC > C(sh.auto.budget)) { skips.push({ id: x.id, why: 'Not ordered: budget reached' }); break; }
    if (!sim.unlimited() && cash - commit - trial.totalC < C(reserveFloor(sim))) { skips.push({ id: x.id, why: 'Not ordered: cash reserve' }); break; }
    lines[x.id] = cases; extra[x.id] = (extra[x.id] || 0) + cases * L.caseQty;
  }
  if (Object.keys(lines).length) {
    // OCS-05: the supplier call takes 10 minutes of a Manager (if hired, never Owner time) or the Owner, booked only
    // when an order is actually placed. No eligible time: nothing is ordered now; the run is tried again next hour.
    const who = orderCaller(sim);
    if (!who) { sh.lastRun.deferred = true; skips.push({ id: null, why: 'Not ordered yet: no Owner time for the supplier call' }); }
    else { const r = placeOrder(sim, lines, true); if (r.ok) { sh.lastRun.order = r.order; chargeOrderCall(sim, who); } }
  }
  for (const k of skips) if (!prev.some((p) => p.id === k.id && p.why === k.why)) note(sim, k.id ? `${LINES[k.id].name}: ${k.why}` : k.why, 'skip'); // the log reports a reason when it starts; the Auto-buy tab shows every run
  return sh.lastRun;
}

function orderCaller(sim) {
  const s = sim.s;
  if (s.staff.some((x) => x.role === 'manager')) return { role: 'manager' };
  const st = s.staff.find((x) => x.role === 'owner'); if (!st) return { role: null }; // no Owner on record: no time accounting
  return toMin(sim.workRemaining(st)) >= RETAIL.work.orderCall ? { role: 'owner', st } : null;
}
function chargeOrderCall(sim, who) {
  if (who.st) { sim.syncStaffWork(who.st); who.st.workUsed = fromMin(toMin(who.st.workUsed) + RETAIL.work.orderCall); }
  recordRetailWork(sim, who.role, 'order', RETAIL.work.orderCall);
}

// ------------------------------------------------------------ delivery (safeguard: unpayable delivery)
// FIFO: a due delivery fits against current stock and the dock only (later orders do not hold it back).
// Excess that no longer fits is refused by the driver and never charged.
// If cash cannot cover what would be received plus the fee, the whole delivery is refused:
// nothing is charged, no stock arrives, the commitment is released and the Shop log says why.
export function deliver(sim, o) {
  const s = sim.s, sh = s.shop;
  sh.orders = sh.orders.filter((x) => x !== o);
  const office = sim.objs('office').find((x) => x.cstate === 'operating');
  const want = {}; for (const [id, cs] of Object.entries(o.lines)) want[id] = cs * LINES[id].caseQty;
  const fit = office ? fitLines(sh, want, { orders: false }) : {};
  const recv = {}, refused = {}; let g = 0;
  for (const id of Object.keys(want)) {
    recv[id] = fit[id] || 0; refused[id] = want[id] - recv[id];
    g += Math.round(o.rows[id] * recv[id] / want[id]);
  }
  const units = sum(recv), fee = units > 0 ? o.feeC : 0, cost = g + fee;
  const rec = { id: o.id, day: sim.day, t: s.t, auto: o.auto, lines: o.lines, recv, refused, paidC: 0, goodsC: 0, feeC: 0, st: 'received' };
  if (!units) {
    rec.st = 'refused_space'; note(sim, `Delivery #${o.id} refused: ${office ? 'no space for any of it' : 'no operating office'}. Nothing charged.`, 'bad');
  } else if (!sim.unlimited() && Math.round(s.cash * 100) < cost) {
    rec.st = 'refused_cash'; rec.needC = cost; rec.cashC = Math.round(s.cash * 100);
    note(sim, `Delivery #${o.id} refused: not enough cash (${fmtC(cost)} needed, ${fmtC(rec.cashC)} available). Nothing charged; the order is cancelled.`, 'bad');
    sim.emit('retail_refused', { order: o.id, need: D(cost) });
  } else {
    sim.money(-D(g), 'inventory', `Shop delivery #${o.id}`);
    if (fee) sim.money(-D(fee), 'retailExp', `Shop delivery fee #${o.id}`);
    rec.paidC = cost; rec.goodsC = g; rec.feeC = fee;
    sh.tot.buyC += g; sh.tot.feeC += fee; addDay(sim).feeC += fee;
    // value is booked per line in proportion to the goods cost of what arrived
    for (const id of Object.keys(recv)) if (recv[id]) sh.valC[id] += Math.round(o.rows[id] * recv[id] / want[id]);
    const fix = g - Object.keys(recv).reduce((a, id) => a + (recv[id] ? Math.round(o.rows[id] * recv[id] / want[id]) : 0), 0);
    if (fix) { const id = Object.keys(recv).find((k) => recv[k]); sh.valC[id] += fix; } // keep value == paid goods to the cent
    const pick = {}; for (const [id, u] of Object.entries(recv)) if (u) pick[id] = u;
    sh.dock.push({ order: o.id, t: s.t, lines: pick });
    const rf = Object.entries(refused).filter(([, u]) => u > 0);
    note(sim, `Delivery #${o.id} received at the counter: ${fmtC(cost)} paid${rf.length ? `. Refused, not charged: ${rf.map(([id, u]) => unitsLabel(id, u)).join(', ')} (no space)` : ''}`, rf.length ? 'warn' : 'good');
    ensureReceiveTask(sim, o.id, pick);
    sim.emit('retail_delivery', { order: o.id });
  }
  sh.hist.push(rec); sh.hist = sh.hist.filter((h) => h.day > sim.day - 60);
  return rec;
}

// ------------------------------------------------------------ jobs (today's task system; CAP-2, CAP-3)
// Retail jobs use their own work class 'retail'. Who may do them is defined here (A4, CAP-3), so the protected
// economy file (data.js ROLES) is unchanged: the Owner, a Porter and a Clerk (only when the counter is idle) receive
// and restock; a Tech keeps technical work; a Manager takes the daily supplier call for automatic purchasing.
export const RETAIL_TASKS = ['retail_receive', 'retail_restock'];
export const RETAIL_ROLES = Object.freeze({ owner: true, porter: true, clerk: true });
export const retailRoleCan = (role, t) => !!(t && t.need === 'retail' && RETAIL_TASKS.includes(t.type) && RETAIL_ROLES[role]);
function officeId(sim) { return sim.objs('office').find((x) => x.cstate === 'operating')?.id ?? null; }
function ensureReceiveTask(sim, orderId, lines) {
  const cases = Object.entries(lines).reduce((a, [id, u]) => a + Math.ceil(u / LINES[id].caseQty), 0);
  sim.addTask({ type: 'retail_receive', need: 'retail', obj: 'shopdock' + orderId, order: orderId, office: officeId(sim), label: `Receive shop delivery #${orderId} (${cases} case${cases === 1 ? '' : 's'})`, work: RETAIL.work.receiveBase + RETAIL.work.receivePerCase * cases, pri: 0 });
}
// What a restock would move now: backroom to display, for lines below the restock threshold.
export function restockPlan(sh) {
  const moves = []; let mins = 0; const back = { ...sh.back };
  for (const f of sh.fx) {
    let touched = false;
    for (const id of fxLines(f)) {
      const cap = f.alloc[id], have = f.stock[id] || 0;
      if (have >= cap * RETAIL.work.restockBelow && have > 0) continue;
      let n = Math.min(cap - have, back[id] || 0);
      if (isBox(id)) n = Math.min(n, Math.floor((back[id] || 0) / LINES[id].caseQty) * LINES[id].caseQty || (back[id] || 0)); // whole cases, or the remainder
      if (n <= 0) continue;
      back[id] -= n; moves.push({ fx: f.id, id, n }); touched = true;
      mins += isBox(id) ? RETAIL.work.restockBoxCase * Math.ceil(n / LINES[id].caseQty) : RETAIL.work.restockUnit * n;
    }
    if (touched) mins += RETAIL.work.restockFixture;
  }
  return { moves, mins };
}
// OCS-04: the job is bound to the plan its work was sized for. It never moves more than that plan, even if more
// stock arrived meanwhile (the next job takes the rest). A plan made stale by a layout change before work starts
// is withdrawn and posted again; once work has started, moves that no longer fit stay in the backroom.
function ensureRestockTask(sim) {
  const sh = sim.s.shop;
  if (sim.s.tasks.some((t) => t.type === 'retail_restock')) return;
  const P = restockPlan(sh); if (!P.moves.length) return;
  sim.addTask({ type: 'retail_restock', need: 'retail', obj: 'shoprestock', office: officeId(sim), label: `Restock shop displays (${P.moves.length} line${P.moves.length === 1 ? '' : 's'})`, work: Math.max(5, P.mins), plan: P.moves, pri: 0 });
}
function withdrawStaleRestock(sim) {
  const s = sim.s, t = s.tasks.find((x) => x.type === 'retail_restock');
  if (!t || t.prog || t.assigned != null || t.queued) return;
  s.tasks = s.tasks.filter((x) => x !== t);
}
// Where retail jobs are done: the office staff door (the counter area).
export function retailTaskCell(sim, t) {
  const o = sim.s.objects[t.office] || sim.objs('office').find((x) => x.cstate === 'operating');
  const c = o && (o.staffDoor || o.door); return c ? { f: 0, x: c.x, y: c.y } : null;
}
// Called from Sim.finishTask for a completed retail job.
export function finishRetailTask(sim, t, ag) {
  const sh = sim.s.shop; if (!sh) return false;
  recordRetailWork(sim, ag?.role, t.type === 'retail_receive' ? 'receive' : 'restock', t.total);
  if (t.type === 'retail_receive') {
    const i = sh.dock.findIndex((d) => d.order === t.order); if (i < 0) return false;
    const d = sh.dock[i]; sh.dock.splice(i, 1);
    for (const [id, u] of Object.entries(d.lines)) putAway(sh, id, u);
    note(sim, `Delivery #${d.order} put away`, 'good');
    return true;
  }
  if (t.type === 'retail_restock') {
    const plan = Array.isArray(t.plan) ? t.plan : restockPlan(sh).moves; // A1-A3 saves: the plan at finish, as before
    for (const m of plan) {
      const f = sh.fx.find((x) => x.id === m.fx); if (!f || !LINES[m.id]) continue;
      const n = Math.max(0, Math.min(m.n, sh.back[m.id] || 0, (f.alloc[m.id] || 0) - (f.stock[m.id] || 0)));
      if (n > 0) { sh.back[m.id] -= n; f.stock[m.id] = (f.stock[m.id] || 0) + n; }
    }
    return true;
  }
  return false;
}
function putAway(sh, id, u) { // display space assigned to the line first, then backroom
  for (const f of sh.fx) {
    if (u <= 0) break;
    const room = Math.max(0, (f.alloc[id] || 0) - (f.stock[id] || 0)), n = Math.min(room, u);
    if (n > 0) { f.stock[id] = (f.stock[id] || 0) + n; u -= n; }
  }
  if (u > 0) sh.back[id] = (sh.back[id] || 0) + u; // the reserved backroom space
}

// ------------------------------------------------------------ measured retail work (A4, CAP-3/CAP-4; display only)
// Minutes of retail work actually done, by role and kind, for the last 30 days. Never used to schedule or charge.
export const WORK_KINDS = ['checkout', 'receive', 'restock', 'order'];
export function recordRetailWork(sim, role, kind, minutes) {
  const sh = sim.s.shop; if (!sh || !role || !(minutes > 0)) return;
  let d = sh.work[sh.work.length - 1];
  if (!d || d.day !== sim.day) { d = { day: sim.day, roles: {} }; sh.work.push(d); sh.work = sh.work.filter((x) => x.day > sim.day - RETAIL.logDays); }
  const r = d.roles[role] ||= {}; r[kind] = (r[kind] || 0) + Math.round(minutes);
}
// Totals over the last n days (today included): { role: { kind: minutes, all } }.
export function retailWorkDays(sh, day, n = 7) {
  const out = {}; if (!sh) return out;
  for (const d of sh.work || []) if (d.day > day - n && d.day <= day) for (const [role, r] of Object.entries(d.roles)) {
    const o = out[role] ||= { all: 0 }; for (const k of WORK_KINDS) if (r[k]) { o[k] = (o[k] || 0) + r[k]; o.all += r[k]; }
  }
  return out;
}

// ------------------------------------------------------------ selling (A1: lease signers at the counter)
export function retailDay(sim) { return addDay(sim); }
function addDay(sim) {
  const sh = sim.s.shop; let d = sh.daily[sh.daily.length - 1];
  if (!d || d.day !== sim.day) {
    d = { day: sim.day, revC: 0, cogsC: 0, feeC: 0, units: 0, kits: 0, baskets: 0, lines: {} }; sh.daily.push(d);
    sh.daily = sh.daily.filter((x) => x.day > sim.day - RETAIL.logDays);
  }
  return d;
}
const dayLine = (d, id) => (d.lines[id] ||= { q: 0, revC: 0, cogsC: 0, price: 0, stock: 0, lostC: 0 });
export function soldLastDays(sh, day, n) {
  const out = {}; for (const d of sh.daily) if (d.day > day - n) for (const [id, x] of Object.entries(d.lines)) out[id] = (out[id] || 0) + x.q; return out;
}
// Placeholder need lists by unit size (Rev 1.3 §9).
const BOX_TOTAL = { '5x5': 8, '5x10': 12, '10x10': 18, '10x15': 24, '10x20': 30 };
export function signerNeeds(sh, size, env) {
  if (rng(sh) >= RETAIL.signer.needChance) return null;
  const tot = Math.round((BOX_TOTAL[size] || 30) * (0.75 + rng(sh) * 0.5));
  const split = size === '5x5' || size === '5x10' ? [0.5, 0.4, 0.1] : size === '10x10' ? [0.3, 0.45, 0.25] : [0.2, 0.45, 0.35];
  const n = { boxS: Math.round(tot * split[0]), boxM: Math.round(tot * split[1]), boxL: Math.round(tot * split[2]) };
  const big = !(size === '5x5' || size === '5x10');
  if (rng(sh) < 0.8) n.tape = 1 + (rng(sh) < 0.5 ? 1 : 0);
  if (rng(sh) < (big ? 0.4 : 0.15)) n.wrap = 1;
  if (big && rng(sh) < 0.45) n.cover = 1 + (rng(sh) < 0.4 ? 1 : 0);
  if (rng(sh) < 0.6) n.lock = 1;
  if (env !== 'climate' && rng(sh) < 0.3) n.absorb = 1;
  for (const k of Object.keys(n)) if (!(n[k] > 0)) delete n[k];
  return n;
}
function take(sh, id, q) { // floor stacks only for boxes; display then backroom for other lines
  let left = q;
  for (const f of sh.fx) { if (left <= 0) break; const n = Math.min(f.stock[id] || 0, left); if (n > 0) { f.stock[id] -= n; left -= n; } }
  if (left > 0 && !isBox(id)) { const n = Math.min(sh.back[id] || 0, left); sh.back[id] -= n; left -= n; }
  if (left > 0) throw new Error('retail take beyond saleable stock');
}
function cogsFor(sh, id, q) { // average cost over all units on hand
  const u = onHand(sh, id); return u > 0 ? (q >= u ? sh.valC[id] : Math.round(sh.valC[id] * q / u)) : 0;
}
function bookSale(sim, d, id, q, revC, who) {
  const sh = sim.s.shop, cg = cogsFor(sh, id, q);
  take(sh, id, q); sh.valC[id] -= cg;
  const x = dayLine(d, id); x.q += q; x.revC += revC; x.cogsC += cg;
  d.revC += revC; d.cogsC += cg; d.units += q; sh.tot.revC += revC; sh.tot.cogsC += cg; sh.tot.units += q;
  sim.s.today.cogs = (sim.s.today.cogs || 0) + D(cg);
  return cg;
}
export function kitSinglesC(sim, sh, items) { // what the same items cost singly, with any box tiers
  let c = 0; for (const [id, q] of Object.entries(items)) c += Math.round(q * sh.price[id] * (1 - tierOff(sh, id, q))); return c;
}
export function kitRefC(sim, items) { let c = 0; for (const [id, q] of Object.entries(items)) c += q * refC(sim, id); return c; }
export function kitCostC(sim, sh, items) { let c = 0; for (const [id, q] of Object.entries(items)) { const u = onHand(sh, id); c += u > 0 ? Math.round(sh.valC[id] * q / u) : Math.round(q * wholesaleC(sim, id)); } return c; }
export function kitAvailable(sh, items) { return Object.entries(items).every(([id, q]) => saleable(sh, id) >= q); }

// One shopper's basket in two steps (A2, OCS-03). planBasket decides what the shopper takes, at today's prices and
// stock, without moving anything: refusals are recorded as decisions. commitBasket books it once, after revalidating
// stock and price, and returns what changed. sellBasket (the A1 harness) is plan + commit with no time in between.
export function planBasket(sim, need, who = 'signer') {
  const sh = sim.s.shop, d = addDay(sim), prem = who === 'signer' ? RETAIL.signer.premium : 1;
  const want = { ...need }, used = {}, kits = [], lines = {}, refused = [];
  const avail = (id) => saleable(sh, id) - (used[id] || 0);
  const kitFree = (items) => Object.entries(items).every(([id, q]) => avail(id) >= q);
  for (const k of sh.kits.filter((k) => k.on && k.price > 0).sort((a, b) => a.price - b.price)) {
    const items = Object.entries(k.items).filter(([, q]) => q > 0); if (!items.length) continue;
    const wantedRef = items.reduce((a, [id, q]) => a + Math.min(q, want[id] || 0) * refC(sim, id), 0), allRef = kitRefC(sim, k.items);
    if (!allRef || wantedRef / allRef < 0.6 || !kitFree(k.items)) continue;
    const singles = items.reduce((a, [id, q]) => a + Math.round(Math.min(q, want[id] || 0) * sh.price[id] * (1 - tierOff(sh, id, want[id] || 0))), 0);
    if (k.price > singles * 1.05) continue; // not the better deal for this shopper
    if (rng(sh) >= acceptance(k.price / allRef / prem, RETAIL.lines[0].k)) { refused.push({ id: 'kit' + k.id, why: 'price' }); continue; }
    for (const [id, q] of items) { used[id] = (used[id] || 0) + q; want[id] = Math.max(0, (want[id] || 0) - q); }
    kits.push({ id: k.id, priceC: k.price, items: Object.fromEntries(items) });
  }
  for (const id of LINE_IDS) {
    let q = want[id] || 0; if (q <= 0) continue;
    let line = id;
    if (avail(line) <= 0) {
      const alt = isBox(id) ? BOX_NEXT[id] : null;
      if (alt && avail(alt) > 0 && rng(sh) < RETAIL.signer.substitute) line = alt;
      else { refused.push({ id, why: displayedIn(sh, id) ? 'stock' : 'display', q }); lost(sim, d, id, q); continue; }
    }
    const tiers = sh.tiers[line] || [];
    const near = tiers.find((t) => t.min > q && t.min - q <= Math.max(2, Math.ceil(t.min * 0.2)));
    if (near && avail(line) >= near.min && rng(sh) < RETAIL.signer.roundUp) q = near.min;
    q = Math.min(q, avail(line));
    const unit = sh.price[line] * (1 - tierOff(sh, line, q));
    if (rng(sh) >= acceptance(unit / refC(sim, line) / prem, LINES[line].k)) { refused.push({ id: line, why: 'price', q }); dayLine(d, line).price++; lost(sim, d, line, q, true); continue; }
    used[line] = (used[line] || 0) + q;
    if (lines[line]) { lines[line].q += q; lines[line].unit = Math.min(lines[line].unit, unit); } else lines[line] = { q, unit };
  }
  for (const x of refused) if (x.why === 'stock' || x.why === 'display') dayLine(d, x.id).stock++;
  // checkout time (OCS Rev 1): 3 min + 1 per product line + 2 per line fetched from the backroom; kits add no surcharge
  const ids = [...new Set([...kits.flatMap((k) => Object.keys(k.items)), ...Object.keys(lines)])];
  const back = ids.filter((id) => !isBox(id) && (used[id] || 0) > displayStock(sh, id)).length;
  const minutes = ids.length ? RETAIL.checkout.base + RETAIL.checkout.perLine * ids.length + RETAIL.checkout.perBackLine * back : 0;
  return { who, kits, lines, refused, minutes, nLines: ids.length, backLines: back };
}
export function commitBasket(sim, p, note2 = '') {
  const s = sim.s, sh = s.shop, d = addDay(sim), bought = {}, kitsSold = [], changed = [];
  let revC = 0;
  for (const pk of p.kits) {
    const k = sh.kits.find((x) => x.id === pk.id);
    const items = k && Object.entries(k.items).filter(([, q]) => q > 0);
    const same = k && items.length === Object.keys(pk.items).length && items.every(([id, q]) => pk.items[id] === q);
    if (!k || !k.on || !same || k.price > pk.priceC || !kitAvailable(sh, k.items)) { changed.push({ id: 'kit' + pk.id, why: !k || !k.on || !same ? 'kit' : k.price > pk.priceC ? 'price' : 'stock' }); continue; }
    for (const [id, q] of items) bookSale(sim, d, id, q, 0, p.who);
    const share = items.map(([id, q]) => q * sh.price[id]), tot = share.reduce((a, v) => a + v, 0) || 1; let given = 0;
    items.forEach(([id], i) => { const r = i === items.length - 1 ? k.price - given : Math.round(k.price * share[i] / tot); given += r; dayLine(d, id).revC += r; });
    d.revC += k.price; sh.tot.revC += k.price; revC += k.price; d.kits++; sh.tot.kits++; kitsSold.push(k.id);
    for (const [id, q] of items) bought[id] = (bought[id] || 0) + q;
  }
  for (const id of LINE_IDS) {
    const pl = p.lines[id]; if (!pl) continue;
    const q = Math.min(pl.q, saleable(sh, id));
    if (q <= 0) { changed.push({ id, why: 'stock', q: pl.q }); continue; }
    const unit = sh.price[id] * (1 - tierOff(sh, id, q));
    if (unit > pl.unit + 1e-9) { changed.push({ id, why: 'price', q }); continue; }
    if (q < pl.q) changed.push({ id, why: 'stock', q: pl.q - q });
    const r = Math.round(q * unit); bookSale(sim, d, id, q, r, p.who); revC += r; bought[id] = (bought[id] || 0) + q;
  }
  if (revC > 0) { d.baskets++; sim.money(D(revC), 'retail', `Shop sale${note2 ? ' - ' + note2 : ''}`); }
  return { bought, refused: p.refused, kits: kitsSold, revC, changed };
}
export function sellBasket(sim, need, who = 'signer', note2 = '') {
  const r = commitBasket(sim, planBasket(sim, need, who), note2); delete r.changed; return r;
}
function lost(sim, d, id, q, price) { const v = Math.round(q * sim.s.shop.price[id]); dayLine(d, id).lostC += v; sim.s.shop.tot.refusedC += v; }

// Counter hook: a lease signer may buy supplies in the same tick the lease is signed (no added time in A1).
export function retailCounterSale(sim, lease, ag) {
  const s = sim.s; if (!lease || !shopOpen(s)) return null;
  const u = s.objects[lease.unit]; if (!u) return null;
  const need = signerNeeds(s.shop, u.size, u.env); if (!need) return null;
  return sellBasket(sim, need, 'signer', u.num != null ? `Unit ${u.num}` : u.name || 'Unit');
}

// ------------------------------------------------------------ tick
export function retailTick(sim, mod) {
  const s = sim.s, sh = s.shop; if (!sh) return;
  for (const o of [...sh.orders]) if (o.due <= s.t) deliver(sim, o);
  if (mod === OFFICE_HOURS[0] * 60 && sh.lastRun?.day !== sim.day) autoOrderRun(sim);
  else if (mod % 60 === 0 && mod > OFFICE_HOURS[0] * 60 && mod < OFFICE_HOURS[1] * 60 && sh.lastRun?.day === sim.day && sh.lastRun.deferred) autoOrderRun(sim); // OCS-05 deferral
  if (mod === OFFICE_HOURS[0] * 60 - 60) retailVisitDay(sim); // A2: walk-ins and rain trips, before the office opens
  if (mod % 60 === 0) syncFloor(s); // A3: the office was rebuilt or moved
  if (mod % 30 === 0) {
    for (const d of sh.dock) if (!s.tasks.some((t) => t.type === 'retail_receive' && t.order === d.order)) ensureReceiveTask(sim, d.order, d.lines); // a dropped job is re-posted
    ensureRestockTask(sim);
  }
}

// ------------------------------------------------------------ layout (A1 data-level; A3 adds placement)
function fxCheck(f) {
  const K = RETAIL.fixtures[f.kind], ids = fxLines(f);
  for (const id of ids) {
    if (isBox(id) && !K.box) return `${LINES[id].name}es are sold only from floor stacks`;
    if (f.kind === 'peg' && !LINES[id].peg) return `${LINES[id].name} cannot hang on a peg wall`;
    if (!isBox(id) && (f.kind === 'floor')) return 'A floor stack holds boxes only';
  }
  const boxes = ids.filter(isBox);
  if ((f.kind === 'floor' || f.kind === 'window') && boxes.length > 1) return 'A floor stack holds one box size';
  if (f.kind === 'window' && ids.length > 1) return 'The window shows one line';
  if (boxes.length && f.alloc[boxes[0]] > K.cases * LINES[boxes[0]].caseQty) return `A stack holds at most ${K.cases * LINES[boxes[0]].caseQty} ${LINES[boxes[0]].name.toLowerCase()}es`;
  if (K.space && !boxes.length) { const used = ids.reduce((a, id) => a + f.alloc[id] * (LINES[id].space || 0.1), 0); if (used > (f.kind === 'window' ? K.space : K.space) + 1e-9) return `Not enough shelf space (${used.toFixed(1)} of ${K.space} sq ft)`; }
  if (K.hooks) { const used = ids.reduce((a, id) => a + f.alloc[id], 0); if (used > K.hooks) return `Not enough hooks (${used} of ${K.hooks})`; }
  for (const id of ids) if (f.alloc[id] < 0 || !Number.isInteger(f.alloc[id])) return 'Invalid amount';
  return null;
}
export function layoutUse(sh) {
  return { floor: sh.fx.reduce((a, f) => a + RETAIL.fixtures[f.kind].floor, 0), wall: sh.fx.reduce((a, f) => a + RETAIL.fixtures[f.kind].wall, 0) };
}
// Apply a layout change on a copy; stock that no longer fits its fixture goes to the backroom.
// Refused if that would overfill the backroom or leave a delivery on the counter without room.
function tryLayout(sim, mutate) {
  const sh = sim.s.shop, F = shopFloor(sim.s);
  const fx = structuredClone(sh.fx), back = { ...sh.back }, err = mutate(fx, F); if (err) return { ok: false, msg: err };
  for (const f of fx) { const e = fxCheck(f); if (e) return { ok: false, msg: e }; }
  if (fx.filter((f) => f.kind === 'window').length > 1) return { ok: false, msg: 'There is one window display' };
  if (F) { const L = checkLayout(F, fx.filter((f) => !f.gone)); if (!L.ok) return { ok: false, msg: L.msg }; }
  for (const f of fx) for (const id of Object.keys(f.stock)) {
    const over = (f.stock[id] || 0) - (f.alloc[id] || 0);
    if (over > 0) { f.stock[id] -= over; back[id] = (back[id] || 0) + over; }
    if (!f.stock[id]) delete f.stock[id];
  }
  for (let i = fx.length - 1; i >= 0; i--) if (fx[i].gone) fx.splice(i, 1);
  const trial = { ...sh, fx, back };
  if (backroomUsed(trial) > RETAIL.backroomCases) return { ok: false, msg: 'The backroom cannot hold the stock this would take off display' };
  if (!capacityPlan(trial, { orders: false }).ok) return { ok: false, msg: 'Put away the delivery at the counter first' };
  sh.fx = fx; sh.back = back; withdrawStaleRestock(sim); return { ok: true };
}
// Units of open orders that would no longer fit (the driver would refuse them).
export function ordersAtRisk(sh) {
  let n = 0; const extra = {};
  for (const o of [...sh.orders].sort((a, b) => a.due - b.due)) for (const [id, cs] of Object.entries(o.lines)) {
    const u = cs * LINES[id].caseQty, fit = Math.min(u, roomFor(sh, id, { orders: false, extra })); n += u - fit; extra[id] = (extra[id] || 0) + fit;
  }
  return n;
}

// ------------------------------------------------------------ player actions (no game time)
export function shopAction(sim, a) {
  const s = sim.s;
  if (a.op === 'setup') {
    if (retailBlocked(s)) return { ok: false, msg: 'The shop opens after the tutorial' };
    if (s.shop) { s.shop.on = true; return { ok: true }; }
    if (!sim.objs('office').some((o) => o.cstate === 'operating')) return { ok: false, msg: 'The shop needs an operating office' };
    s.shop = newShop(sim); syncFloor(s); note(sim, 'Shop set up in the office. The moving-supplies basket is replaced by the shop.', 'good');
    return { ok: true, msg: 'Shop set up' };
  }
  const sh = s.shop; if (!sh) return { ok: false, msg: 'Set up the shop first' };
  const line = a.line && LINES[a.line] ? a.line : null;
  switch (a.op) {
    case 'on': sh.on = !!a.v; return { ok: true };
    case 'leasingFirst': sh.leasingFirst = !!a.v; return { ok: true };
    case 'ownerRestock': sh.ownerRestock = !!a.v; return { ok: true }; // A4 CAP-5
    case 'price': {
      if (!line) return { ok: false };
      const p = a.preset ? presetPrice(sim, line, a.preset) : Math.round(Number(a.c));
      if (!Number.isFinite(p) || p < 0 || p > 100000) return { ok: false, msg: 'Invalid price' };
      sh.price[line] = p; return { ok: true };
    }
    case 'auto': {
      if (a.key === 'on') sh.auto.on = !!a.v;
      else if (a.key === 'budget' || a.key === 'reserve') { const v = Math.round(Number(a.v)); if (!Number.isFinite(v) || v < 0 || v > 1e7) return { ok: false }; sh.auto[a.key] = v; }
      else if (line && ['on', 'rp', 'rq'].includes(a.field)) {
        const L = sh.auto.lines[line];
        if (a.field === 'on') L.on = !!a.v; else { const v = Math.round(Number(a.v)); if (!Number.isFinite(v) || v < (a.field === 'rq' ? 1 : 0) || v > 50) return { ok: false }; L[a.field] = v; }
      } else return { ok: false };
      return { ok: true };
    }
    case 'order': {
      const lines = {};
      for (const [id, cs] of Object.entries(a.lines || {})) { if (!LINES[id]) return { ok: false, msg: 'Unknown line' }; const n = Math.round(Number(cs)); if (!Number.isFinite(n) || n < 0 || n > 50) return { ok: false, msg: 'Invalid quantity' }; if (n) lines[id] = n; }
      return placeOrder(sim, lines, false);
    }
    case 'cancel': {
      const o = sh.orders.find((x) => x.id === a.id); if (!o) return { ok: false, msg: 'Order already delivered' };
      sh.orders = sh.orders.filter((x) => x !== o); sh.hist.push({ id: o.id, day: sim.day, t: s.t, auto: o.auto, lines: o.lines, recv: {}, refused: {}, paidC: 0, goodsC: 0, feeC: 0, st: 'cancelled' });
      note(sim, `Order #${o.id} cancelled. Nothing charged.`); return { ok: true, msg: 'Order cancelled' };
    }
    case 'alloc': return tryLayout(sim, (fx) => {
      const f = fx.find((x) => x.id === a.fx); if (!f || !line) return 'Unknown display';
      const v = Math.round(Number(a.v)); if (!Number.isFinite(v) || v < 0) return 'Invalid amount';
      if (v) f.alloc[line] = v; else delete f.alloc[line]; return null;
    });
    case 'addFixture': {
      const K = RETAIL.fixtures[a.kind]; if (!K || a.kind === 'window') return { ok: false, msg: 'Unknown fixture' };
      let made = null;
      const r = tryLayout(sim, (fx, F) => {
        const f = { id: sh.n + 1, kind: a.kind, name: K.name, alloc: {}, stock: {} };
        if (a.kind === 'floor') { if (!line || !isBox(line)) return 'Choose a box size for the stack'; f.alloc[line] = K.cases * LINES[line].caseQty; f.name = `${LINES[line].name} stack`; }
        if (F) { f.at = autoPlace(F, fx, f); if (!f.at) return 'No room on the sales floor that keeps the aisle and staff route clear'; }
        fx.push(f); made = f.id; return null;
      });
      if (r.ok) { sh.n = made; r.fx = made; }
      return r;
    }
    case 'place': return tryLayout(sim, (fx, F) => { // A3: move or turn a fixture on the sales floor
      const f = fx.find((x) => x.id === a.fx); if (!f || !F) return 'Unknown display';
      const r = Math.round(Number(a.r)), c = Math.round(Number(a.c)), rot = a.rot ? 1 : 0;
      if (!Number.isInteger(r) || !Number.isInteger(c)) return 'Invalid position';
      f.at = { r, c, rot }; return null;
    });
    case 'removeFixture': return tryLayout(sim, (fx) => {
      const f = fx.find((x) => x.id === a.fx); if (!f) return 'Unknown display';
      f.alloc = {}; f.gone = true; return null; // its stock moves to the backroom in tryLayout
    });
    case 'kit': {
      let k = sh.kits.find((x) => x.id === a.id);
      if (a.new) { if (sh.kits.length >= 6) return { ok: false, msg: 'Up to 6 kits' }; const T = KIT_TEMPLATES[a.template ?? 0] || KIT_TEMPLATES[0]; k = { id: ++sh.n, name: T.name, items: { ...T.items }, price: 0, on: false }; k.price = kitSinglesC(sim, sh, k.items); sh.kits.push(k); return { ok: true, kit: k.id }; }
      if (!k) return { ok: false };
      if (a.del) { sh.kits = sh.kits.filter((x) => x !== k); return { ok: true }; }
      if (a.on != null) k.on = !!a.on;
      if (a.price != null) { const p = Math.round(Number(a.price)); if (!Number.isFinite(p) || p < 0 || p > 100000) return { ok: false }; k.price = p; }
      if (a.line) { if (!LINES[a.line]) return { ok: false }; const q = Math.round(Number(a.q)); if (!Number.isFinite(q) || q < 0 || q > 100) return { ok: false }; if (q) k.items[a.line] = q; else delete k.items[a.line]; }
      return { ok: true };
    }
    case 'tier': {
      if (!line || !isBox(line)) return { ok: false, msg: 'Discount tiers are for boxes' };
      const T = (a.tiers || []).map((t) => ({ min: Math.round(Number(t.min)), off: Math.round(Number(t.off) * 100) / 100 }));
      if (T.length > 2 || T.some((t) => !(t.min >= 2 && t.min <= 200 && t.off > 0 && t.off <= 0.5))) return { ok: false, msg: 'Up to 2 tiers, 2+ boxes, up to 50% off' };
      sh.tiers[line] = T.sort((x, y) => x.min - y.min); return { ok: true };
    }
  }
  return { ok: false, msg: 'Unknown shop action' };
}

// ------------------------------------------------------------ summaries (display only)
export function shopSummary(sim, days = 30) {
  const s = sim.s, sh = s.shop; if (!sh) return null;
  const from = sim.day - days + 1, ds = sh.daily.filter((d) => d.day >= from);
  const revC = ds.reduce((a, d) => a + d.revC, 0), cogsC = ds.reduce((a, d) => a + d.cogsC, 0), feeC = ds.reduce((a, d) => a + d.feeC, 0);
  const lines = {}; for (const id of LINE_IDS) lines[id] = { q: 0, revC: 0, cogsC: 0, price: 0, stock: 0, lostC: 0 };
  for (const d of ds) for (const [id, x] of Object.entries(d.lines)) for (const k of Object.keys(lines[id])) lines[id][k] += x[k] || 0;
  const commit = commitmentsC(sh), sold7 = soldLastDays(sh, sim.day, 7);
  return {
    on: sh.on, blocked: retailBlocked(s), revC, cogsC, feeC, marginC: revC - cogsC, units: ds.reduce((a, d) => a + d.units, 0), kits: ds.reduce((a, d) => a + d.kits, 0),
    lostC: Object.values(lines).reduce((a, x) => a + x.lostC, 0), invC: inventoryC(sh), commitC: commit, open: sh.orders.length,
    budgetC: C(sh.auto.budget), budgetUsedC: budgetUsedC(sim), cashAfterC: Math.round(s.cash * 100) - commit, reserveC: C(reserveFloor(sim)),
    lines, sold7, atRisk: ordersAtRisk(sh), backroom: backroomUsed(sh), dock: sh.dock.length,
  };
}
// Conservation checks used by tests and the qualification report.
export function audit(sim) {
  const sh = sim.s.shop, issues = [];
  if (!sh) return issues;
  if (sh.tot.buyC - sh.tot.cogsC !== inventoryC(sh)) issues.push(`inventory ${inventoryC(sh)} != purchases ${sh.tot.buyC} - cogs ${sh.tot.cogsC}`);
  for (const id of LINE_IDS) {
    if (onHand(sh, id) === 0 && sh.valC[id] !== 0) issues.push(`${id} value without units`);
    if ((sh.back[id] || 0) < 0) issues.push(`${id} negative backroom`);
    for (const f of sh.fx) if ((f.stock[id] || 0) < 0 || (f.stock[id] || 0) > (f.alloc[id] || 0)) issues.push(`${id} fixture ${f.id} stock out of range`);
  }
  for (const f of sh.fx) { const e = fxCheck(f); if (e) issues.push(`fixture ${f.id}: ${e}`); }
  if (backroomUsed(sh) > RETAIL.backroomCases) issues.push('backroom over capacity');
  const F = shopFloor(sim.s); // A3: the sales-floor layout keeps the aisle, door landing and staff route clear
  if (F && sh.floorKey === F.key) { const L = checkLayout(F, sh.fx); if (!L.ok) issues.push('layout: ' + L.msg); }
  return issues;
}
