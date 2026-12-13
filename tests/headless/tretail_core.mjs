import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
import './mg0789_maint_shim.mjs'; // MG-HUB-4: this comparison predates MG-07/08/09 maintenance; only those changes are switched off (proof: tmghub4_shim; feature: tmghub4_maint)
import {useHistoricalDemand} from './gp01_legacy_demand.mjs';
import {withoutSeasons} from './gp07_legacy_shim.mjs';
import { behaviorJSON } from './fo1-behavior.mjs';
// Office Retail A1: retail core (Office Retail Rev 1.3, approved by the owner Nov 27 2026, A1 authorized the same day).
// Stock-keeping shop at the office: catalog, supplier orders with commitments, receiving and restock jobs, displays and
// backroom, three-price pricing, discount tiers and kits, inventory accounting with COGS, Shop and Order screens.
// A1 customers are lease signers at the counter only. Numbers are provisional placeholders, not targets.
// Safeguards checked here: no double reservation of shared receiving capacity; unpayable deliveries refused whole,
// uncharged and logged; boxes sold only from floor stacks; the basket replaced (D4) only once a shop is set up.
// usage: node tests/headless/tretail_core.mjs <export of master 2603974, the parent without retail>
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Sim, fmtTime } from '../../js/sim.js';
import { withoutLeaseStart } from './mg01_lease_start_shim.mjs'; withoutLeaseStart(Sim); // MG-HUB-2T: parent comparisons predate the lease start day recorded on move-out closes (tested in tmghub2t_lease)
withoutSeasons(Sim); // GP-07: these retail fixtures' seeded paths and reload continuations predate seasonal customers
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H } from '../../js/data.js';
import { makeScenario, makeSandbox, SCENARIOS, modeLabel, sandboxName } from '../../js/scenarios.js';
import { makeMaple, makeEmptyLot } from '../../js/maple.js';
import { ensureCustomerAccounts } from '../../js/customeraccounts.js';
import { UI } from '../../js/ui.js';
import * as R from '../../js/retail.js';
import { shopModalHtml, SHOP_TABS } from '../../js/shopui.js';
import { legacyOfficeAccounting } from './cap1_legacy_shim.mjs'; // CAP-1: master 2603974 predates minute office time
import { withoutAdminRecords } from './ocs07a_legacy_shim.mjs'; // OCS-07A: automatic 0-minute records are the only delta here
import { instantDetection } from './ocs07b_legacy_shim.mjs'; // OCS-07B: these oracles predate walk detection
import { withoutDailyOps } from './gp08_legacy_shim.mjs';
import { withoutGp11 } from './gp11_legacy_shim.mjs'; // GP-11: parent comparisons predate floor-sensitive pricing and the monthly money review

const PARENT = process.argv[2];
assert.ok(PARENT, 'usage: node tests/headless/tretail_core.mjs <export of master 2603974>');
let n = 0; const test = async (name, f) => { await f(); console.log('PASS ' + name); n++; };
const C = (d) => Math.round(d * 100);
const { LINES, RETAIL } = R;

function harnessFor(root, mods) {
  const main = readFileSync(root + '/js/main.js', 'utf8');
  const context = vm.createContext({ Sim: mods.Sim, SCENARIOS: mods.SCENARIOS, Audio: class {}, fmtTime: mods.fmtTime, modeLabel: mods.modeLabel, sandboxName: mods.sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, BUILD: { name: 'test' }, localsave: { ok: false }, savearchive: {}, cloud: { ok: false },
    CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, console: { warn() {} } });
  vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', context);
  return (sim) => { const g = context.game; g.sim = sim; g.company = { props: [{ name: 'Lot', sim }], active: 0, feed: [] }; return g; };
}
const here = harnessFor('.', { Sim, SCENARIOS, fmtTime, modeLabel, sandboxName });
const reload = async (sim) => { const g = here(sim); const p = await g.prepareLoad(await g.saveCode()); assert.equal(p.ok, true, p.reason); return p.company.props[p.company.active].sim; };

// A graduated Maple (career) with a third of the units vacant and ready, so prospects sign at the counter.
// A4: the supplier backorder hash was fixed (it lost its line and period terms for large seeds). These tests pin exact
// lines and cents, so seeded backorders are off except in the part that tests them (search BO).
const BO = R.RETAIL.backorder.chance; R.RETAIL.backorder.chance = 0;
function career(seed = 4242) {
  const sim = makeMaple(seed), s = sim.s;
  Object.assign(s.tut, { on: false, done: true }); s.open = true;
  const leased = sim.objs('unit').filter((u) => u.lease).sort((a, b) => a.id - b.id);
  for (const u of leased.filter((_, i) => i % 3 === 0)) { const L = s.leases[u.lease]; delete s.tenants[L.tenant]; delete s.leases[L.id]; u.lease = null; u.commercial = 'ready'; }
  s.visits = s.visits.filter((v) => !v.tenant || s.tenants[v.tenant]); ensureCustomerAccounts(s);
  sim.rebuild(); return sim;
}
function play(sim, mins, answer = true) {
  const s = sim.s;
  for (let i = 0; i < mins; i++) {
    sim.step(); sim.events.length = 0;
    if (answer && sim.mod % 30 === 0) for (const c of [...s.convos]) { if (sim.reviewHeld?.(c) || c.staffHandling) continue; const k = c.def ?? c.auto ?? 0; if (c.actions && c.actions[k]) sim.dispatch({ type: 'convo', id: c.id, i: k }); }
  }
}
const days = (sim, d, answer) => play(sim, d * MIN_PER_DAY, answer);
const until = (sim, t) => { while (sim.s.t < t) { sim.step(); sim.events.length = 0; } };
// A5 changed the shop defaults (box stacks in the starting layout, reserve scaled to cash, combined orders, budget that
// follows demand). These A1 tests pin exact lines and cents of the A1 defaults, so shop() restores them; the A5 defaults
// are asserted in the setup test below and in tretail_a5.
const setupRaw = (sim) => { const r = sim.dispatch({ type: 'shop', op: 'setup' }); assert.equal(r.ok, true, r.msg); return sim.s.shop; };
const shop = (sim) => { const sh = setupRaw(sim); sh.fx = sh.fx.filter((f) => f.id <= 4); sh.n = 4; for (const id of R.LINE_IDS) sh.auto.lines[id].on = sh.fx.some((f) => (f.alloc[id] || 0) > 0); Object.assign(sh.auto, { reserve: 2000, combine: false, follow: false }); for (const id of R.LINE_IDS) sh.auto.lines[id].mode = 'fixed'; sh.since = sim.day - R.RETAIL.cover.learn; return sh; }; // A6: fixed cases, past the opening days
const order = (sim, lines) => sim.dispatch({ type: 'shop', op: 'order', lines });
const cashC = (sim) => Math.round(sim.s.cash * 100);
const ledgerC = (sim, cat) => sim.s.ledger.filter((r) => r.cat === cat).reduce((a, r) => a + Math.round(r.amt * 100), 0);
const noAuto = (sh) => { sh.auto.on = false; };
const pick = (sim, ids) => ids.find((id) => !R.backordered(sim, id)); // seeded supplier backorders are real; tests choose an available line
const finishJobs = (sim) => { for (const t of [...sim.s.tasks]) if (t.type.startsWith('retail_')) sim.finishTask(t, null); };

await test('catalog: 8 lines, provisional placeholders, prices scale by market like rents; presets round to 5 cents', async () => {
  assert.deepEqual(R.LINE_IDS, ['boxS', 'boxM', 'boxL', 'tape', 'wrap', 'cover', 'lock', 'absorb']);
  assert.deepEqual(RETAIL.lines.map((l) => [l.caseQty, l.cost, l.ref]), [[25, 0.8, 1.8], [20, 1.1, 2.4], [15, 1.4, 3], [36, 1.6, 5], [12, 6, 14], [24, 3.5, 10], [12, 6.5, 16], [24, 4.5, 12]]);
  assert.equal(RETAIL.backroomCases, 12); assert.equal(RETAIL.fee, 25); assert.equal(RETAIL.feeWaive, 300);
  for (const id of Object.keys(MARKETS)) {
    const s = makeSandbox({ start: 'empty', cash: 100000, market: id }); s.ensure();
    const k = MARKETS[id].rent['5x5'] / MARKETS.maple.rent['5x5']; assert.equal(R.marketIndex(s.s), k);
    for (const L of RETAIL.lines) {
      const ref = R.refC(s, L.id), base = L.ref * k * 100; assert.ok(ref >= base * 0.9 - 1 && ref <= base * 1.1 + 1, `${id} ${L.id} drift within 10%`);
      const p = R.presetPrice(s, L.id, 'up25'); assert.equal(p % 5, 0); assert.ok(Math.abs(p - ref * 1.25) <= 2.5);
    }
  }
  const sim = career(); for (const L of RETAIL.lines) { let prev = null; for (let d = 1; d <= 120; d++) { const r = R.refC(sim, L.id, d); if (prev != null) assert.ok(Math.abs(r - prev) <= prev * 0.0125 + 1, 'never sudden'); prev = r; } }
  for (let r = 0.5; r < 3; r += 0.05) for (const k of [0.491, 1.2, 1.834]) assert.ok(R.acceptance(r, k) >= R.acceptance(r + 0.05, k), 'acceptance falls with price');
  assert.ok(Math.abs(R.acceptance(1.25, LINES.boxM.k) - 0.5) < 0.01 && Math.abs(R.acceptance(1.25, LINES.lock.k) - 0.8) < 0.01, 'boxes ~50%, locks ~80% at +25%');
});

await test('no shop set up: every mode (and the tutorial) runs 10 days byte-identical to master 2603974; no shop field appears', async () => {
  const P = { ...(await import(PARENT + '/js/scenarios.js')), ...(await import(PARENT + '/js/maple.js')) };
  const LOCAL = { makeScenario, makeSandbox, makeMaple, makeEmptyLot };
  const careerM = (M) => { const s = M.makeMaple(); s.dispatch({ type: 'tutSkip' }); return s; };
  const MODES = [['Tutorial', (M) => M.makeMaple()], ['Career', careerM], ['Sandbox business', (M) => M.makeSandbox({ start: 'starter', cash: 100000 })],
    ['Free Build', (M) => M.makeSandbox({ kind: 'free', start: 'starter' })], ['Creative lot', (M) => M.makeEmptyLot({ creative: true })],
    ...Object.keys(SCENARIOS).map((id) => ['Scenario ' + id, (M) => M.makeScenario(id, 11)])];
  const restore = legacyOfficeAccounting(Sim); // CAP-1 deltas are measured in tcap1_office_minutes
  const restoreAdmin = withoutAdminRecords(Sim), restoreWalk = instantDetection(Sim), restoreOps = withoutDailyOps(Sim), restoreGp11 = withoutGp11(Sim); /* GP-08: only the parent comparisons below predate daily operations */ // OCS-07A deltas are measured in tocs07a_admin_ledger
  try { for (const [name, mk] of MODES) {
    const a = useHistoricalDemand(mk(LOCAL)), b = mk(P); a.s.speed = 1; b.s.speed = 1;
    for (let i = 0; i < 10 * MIN_PER_DAY; i++) { a.step(); a.events.length = 0; b.step(); b.events.length = 0; }
    assert.equal(a.s.shop, undefined, name); assert.equal(behaviorJSON(a.s), behaviorJSON(b.s), name);
  } } finally { restore(); restoreAdmin(); restoreWalk(); restoreOps(); restoreGp11(); }
});

await test('setup: refused during the tutorial and without an operating office; replaces the basket (D4); old basket totals kept', async () => {
  const t = makeMaple(); t.ensure(); assert.equal(t.dispatch({ type: 'shop', op: 'setup' }).ok, false); assert.equal(t.s.shop, undefined);
  const sim = career(77), s = sim.s; for (let d = 0; d < 20 && !s.supplies.sold; d++) days(sim, 1);
  const basket = JSON.stringify(s.supplies); assert.ok(s.supplies.sold > 0, 'basket sold before the shop');
  const cash0 = s.cash, sh = setupRaw(sim);
  assert.deepEqual(sh.fx.map((f) => [f.kind, f.alloc]), [['window', { boxM: 40 }], ['rack', { tape: 24, wrap: 6, cover: 6, absorb: 8 }], ['endcap', { cover: 6, absorb: 6 }], ['peg', { lock: 12, tape: 12 }], ['floor', { boxS: 50 }], ['floor', { boxL: 30 }]], 'A5: small and large box stacks in the starting layout');
  assert.ok(sh.fx.every((f) => f.at), 'every starting fixture is on the floor');
  assert.deepEqual(Object.entries(sh.auto.lines).filter(([, x]) => x.on).map(([k]) => k), R.LINE_IDS, 'auto-order on for displayed lines');
  assert.equal(sh.auto.reserve, Math.min(2000, Math.floor(cash0 * 0.25 / 50) * 50), 'A5: reserve is a quarter of cash at setup, at most $2,000'); assert.equal(sh.auto.combine, true); assert.equal(sh.auto.follow, true);
  assert.equal(sh.kits.length, 3); assert.ok(sh.kits.every((k) => !k.on), 'kit templates offered, none switched on');
  assert.ok(Object.values(sh.tiers).every((x) => x.length === 0), 'discount tiers off');
  days(sim, 6); assert.equal(JSON.stringify(s.supplies), basket, 'basket no longer sells once the shop exists');
  assert.equal(s.ledger.filter((r) => /^(Moving supplies|Supplies cost) - /.test(r.note || '') && r.t > sh.since * MIN_PER_DAY).length, 0);
  sim.dispatch({ type: 'shop', op: 'on', v: false }); const S = JSON.stringify(s.supplies); days(sim, 3); assert.equal(JSON.stringify(s.supplies), S, 'Shop Off does not bring the basket back');
});

await test('receiving capacity (safeguard): open orders reserve shared display and backroom space with no double reservation', async () => {
  const sim = career(5), s = sim.s, sh = shop(sim); noAuto(sh); s.cash = 50000;
  // medium boxes: 40 on the window stack + 12 backroom cases shared by every line
  assert.equal(R.roomFor(sh, 'boxM'), 40 + 12 * 20);
  let r = order(sim, { boxM: 14 }); assert.equal(r.ok, true, r.msg); // 280 units: 40 display + 12 cases (all backroom)
  assert.equal(R.roomFor(sh, 'boxM'), 0); assert.equal(R.roomFor(sh, 'tape'), 24 + 12, 'shelf space for tape is still free, backroom is not');
  r = order(sim, { tape: 2 }); assert.equal(r.ok, false); assert.match(r.msg, /Room for 36 more rolls of tape \(on order: 0\)/);
  r = order(sim, { tape: 1 }); assert.equal(r.ok, true);
  assert.equal(R.roomFor(sh, 'tape'), 0); assert.equal(order(sim, { boxM: 1 }).ok, false);
  // within one order, lines share space too
  const sim2 = career(6), sh2 = shop(sim2); noAuto(sh2); sim2.s.cash = 50000;
  const chk = R.orderCheck(sim2, { boxM: 8, boxS: 8 }); assert.equal(chk.blocked, true, 'two lines cannot claim the same backroom cases');
  assert.equal(R.orderCheck(sim2, { boxM: 8, boxS: 6 }).blocked, false);
  // the auto run uses the same plan: with the backroom reserved it orders nothing and says why
  for (const id of R.LINE_IDS) sh.auto.lines[id] = { on: true, rp: 5, rq: 3 }; sh.auto.on = true; sh.auto.budget = 100000; sh.auto.reserve = 0;
  // only the lock case still fits (its empty peg space); everything else is skipped for space, and the plan still holds
  const run = R.autoOrderRun(sim); assert.deepEqual(sh.orders.find((o) => o.id === run.order).lines, { lock: 1 });
  assert.ok(run.skips.some((k) => k.id === 'lock' && /^Ordered 1 of 3 cases: no receiving space$/.test(k.why)), 'A6: the space cut is reported'); run.skips = run.skips.filter((k) => !/^Ordered/.test(k.why));
  assert.deepEqual(run.skips.map((k) => k.id).sort(), ['absorb', 'boxS', 'boxL', 'cover', 'wrap'].sort()); assert.ok(run.skips.every((k) => k.why === (R.backordered(sim, k.id) ? 'Backordered at supplier' : 'Not ordered: no receiving space')), JSON.stringify(run.skips)); // a seeded supplier backorder takes precedence
  assert.ok(R.capacityPlan(sh).ok); assert.equal(R.autoOrderRun(sim).order, null, 'the next run sees the open lock order: nothing more');
  // cancelling releases the reservation, nothing is charged
  const c0 = s.cash; assert.equal(sim.dispatch({ type: 'shop', op: 'cancel', id: sh.orders[0].id }).ok, true); assert.equal(s.cash, c0);
  assert.equal(R.roomFor(sh, 'boxM'), 40 + 12 * 20, 'tape and lock orders fit their own display space');
  // repeated runs never over-reserve: total inbound always fits
  for (let k = 0; k < 5; k++) { R.autoOrderRun(sim); assert.ok(R.capacityPlan(sh).ok, 'plan holds after run ' + k); }
});

await test('delivery: paid on delivery; fee waived at $300; excess refused and not charged after a layout change; unpayable delivery refused whole', async () => {
  const sim = career(8), s = sim.s, sh = shop(sim); noAuto(sh); s.cash = 20000;
  let r = order(sim, { tape: 1 }); const o1 = sh.orders[0]; assert.equal(o1.feeC, 2500); assert.equal(o1.goodsC, Math.round(36 * 160));
  assert.equal(R.commitmentsC(sh), o1.goodsC + o1.feeC); play(sim, 10); // nothing is charged before delivery
  assert.equal(ledgerC(sim, 'inventory'), 0);
  until(sim, o1.due); assert.equal(sh.orders.length, 0); assert.equal(ledgerC(sim, 'inventory'), -o1.goodsC); assert.equal(ledgerC(sim, 'retailExp'), -2500);
  assert.equal(sh.dock.length, 1); assert.ok(s.tasks.some((t) => t.type === 'retail_receive'));
  // a $300+ order has no fee
  r = order(sim, { cover: 4 }); assert.equal(r.ok, true); assert.equal(sh.orders[0].goodsC, Math.round(4 * 24 * 350 * 0.95)); assert.equal(sh.orders[0].feeC, 0, 'fee waived, 3+ case tier applied');
  sim.dispatch({ type: 'shop', op: 'cancel', id: sh.orders[0].id });
  // layout change after ordering: the driver takes the excess back, uncharged
  finishJobs(sim);
  r = order(sim, { boxM: 3 }); assert.equal(r.ok, true); const o2 = sh.orders[0];
  for (let i = 0; i < 11; i++) { const ok = order(sim, { absorb: 1 }); if (!ok.ok) break; }
  const rm = sim.dispatch({ type: 'shop', op: 'alloc', fx: 1, line: 'boxM', v: 0 }); assert.equal(rm.ok, true, rm.msg);
  assert.ok(R.ordersAtRisk(sh) > 0, 'the Shop screen warns before delivery');
  const atRisk = R.ordersAtRisk(sh), placed = sh.orders.map((o) => ({ ...o })); until(sim, o2.due + 1);
  const hs = placed.map((o) => sh.hist.find((x) => x.id === o.id)), refusedUnits = hs.reduce((a, h) => a + Object.values(h.refused).reduce((x, v) => x + v, 0), 0);
  assert.equal(refusedUnits, atRisk, 'exactly the units the Shop screen warned about are refused (FIFO)');
  for (const [i, h] of hs.entries()) { const o = placed[i]; let g = 0; for (const id of Object.keys(o.lines)) { const want = o.lines[id] * LINES[id].caseQty; assert.equal(h.recv[id] + h.refused[id], want); g += Math.round(o.rows[id] * h.recv[id] / want); } if (h.st === 'received') assert.equal(h.goodsC, g, 'charged only for what was received'); else assert.equal(h.paidC, 0); }
  assert.ok(sh.notes.some((x) => /Refused, not charged: .+ \(no space\)|refused: no space for any of it\. Nothing charged\./.test(x.msg)));
  for (const o of [...sh.orders]) sim.dispatch({ type: 'shop', op: 'cancel', id: o.id });
  // unpayable: whole delivery refused, nothing charged, commitment released, logged
  const sim3 = career(9), s3 = sim3.s, sh3 = shop(sim3); noAuto(sh3); s3.cash = 1000;
  assert.equal(order(sim3, { lock: 3 }).ok, true); const o3 = sh3.orders[0];
  until(sim3, o3.due - 1); s3.cash = 100; const before = { inv: ledgerC(sim3, 'inventory'), fee: ledgerC(sim3, 'retailExp'), val: R.inventoryC(sh3) };
  until(sim3, o3.due); assert.ok(s3.cash >= 0, 'retail never pushes cash negative');
  const h3 = sh3.hist.find((x) => x.id === o3.id); assert.equal(h3.st, 'refused_cash'); assert.equal(h3.paidC, 0);
  assert.equal(ledgerC(sim3, 'inventory'), before.inv); assert.equal(ledgerC(sim3, 'retailExp'), before.fee); assert.equal(R.inventoryC(sh3), before.val);
  assert.equal(sh3.orders.length, 0); assert.equal(sh3.dock.length, 0); assert.equal(R.commitmentsC(sh3), 0);
  assert.ok(sh3.notes.some((x) => /Delivery #\d+ refused: not enough cash \(\$\d+\.\d\d needed, \$\d+\.\d\d available\)\. Nothing charged; the order is cancelled\./.test(x.msg)));
  // Free Build funds cover the gap, so a delivery there is never refused for cash
  const fb = makeSandbox({ kind: 'free', start: 'starter' }); fb.ensure(); const shf = shop(fb); noAuto(shf); fb.s.cash = 0;
  assert.equal(order(fb, { lock: 1 }).ok, true); until(fb, shf.orders[0].due); assert.equal(shf.hist[0].st, 'received');
});

await test('automatic purchasing: budget and reserve include commitments and fees; stops at the first break; skips report reasons', async () => {
  const sim = career(10), s = sim.s, sh = shop(sim); s.cash = 10000; sh.auto.reserve = 0; sh.auto.budget = 300; // the A1 default; A4 raised the default to $1,000
  // budget $300: boxM 22 + tape 57.60 + wrap 72 + cover 84 + fee 25 = 260.60; locks would take it to 313.60 (fee waived) > 300
  const run = R.autoOrderRun(sim); const o = sh.orders[0];
  assert.deepEqual(o.lines, { boxM: 1, tape: 1, wrap: 1, cover: 1 }); assert.equal(o.goodsC + o.feeC, 26060);
  assert.deepEqual(run.skips, [{ id: 'lock', why: 'Not ordered: budget reached' }], 'stops at the first line over budget');
  // next day: the open order counts against the budget, and on-order stock against the reorder point
  const run2 = R.autoOrderRun(sim); assert.equal(run2.order, null); assert.equal(sh.orders.length, 1);
  assert.equal(run2.skips[0].why, 'Not ordered: budget reached');
  // reserve: cash - commitments - order (with fee) must stay at or above the reserve
  sh.auto.budget = 100000; sh.auto.reserve = 10000 - 260.60 - 78 - 25 + 1; // one cent short for the lock case + fee
  const run3 = R.autoOrderRun(sim); assert.equal(run3.order, null); assert.equal(run3.skips.at(-1).why, 'Not ordered: cash reserve');
  sh.auto.reserve = 10000 - 260.60 - 78 - 25; const run4 = R.autoOrderRun(sim); assert.ok(run4.order, 'exactly at the reserve is allowed');
  // reasons appear in the Shop log once when they start
  assert.ok(sh.notes.some((x) => x.msg === 'Disc lock: Not ordered: budget reached'));
  // a long run with sales: auto spend in any 30 days never exceeds the budget; cash never goes below the reserve because of an auto order
  R.RETAIL.backorder.chance = BO; // seeded supplier backorders on for the long run and the backorder checks
  const sim2 = career(11), sh2 = shop(sim2); sim2.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxS' }); sh2.auto.lines.boxS.on = true;
  sh2.auto.budget = 250; sh2.auto.reserve = 0;
  for (let d = 0; d < 45; d++) {
    days(sim2, 1);
    const from = sim2.day - 29, spent = sh2.hist.filter((h) => h.day >= from && h.auto).reduce((a, h) => a + h.paidC, 0) + sh2.orders.filter((x) => x.auto).reduce((a, x) => a + x.goodsC + x.feeC, 0);
    assert.ok(spent <= 25000, `day ${sim2.day}: auto spend ${spent}`);
  }
  assert.ok(sh2.hist.some((h) => h.auto && h.st === 'received'), 'auto orders were received');
  // backordered lines are skipped with the supplier reason and the run continues
  let day = 2; while (!R.backordered(sim2, 'tape', day) && day < 400) day++;
  assert.ok(day < 400, 'a seeded backorder occurs');
  const sim4 = career(11), sh4 = shop(sim4); sim4.s.cash = 10000; sh4.auto.reserve = 0; sim4.s.t = (day - 1) * MIN_PER_DAY + 600;
  assert.ok(R.orderCheck(sim4, { tape: 1 }).issues.some((i) => i.why === 'backorder' && /backordered at supplier until Day \d+/.test(i.msg)));
  const run5 = R.autoOrderRun(sim4); assert.ok(run5.skips.some((k) => k.id === 'tape' && k.why === 'Backordered at supplier')); assert.ok(!sh4.orders[0] || !sh4.orders[0].lines.tape);
  // A4 fix: across 2,000 large 32-bit seeds, no line is backordered for (nearly) the whole game and the share stays near 4%
  { let x = 2463534242, dead = 0, share = 0, n = 0;
    for (let i = 0; i < 2000; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; const fake = { s: { seed: x >>> 0 }, day: 0 };
      for (const id of R.LINE_IDS) { let b = 0; for (let d = 0; d < 120; d += 3) if (R.backordered(fake, id, d)) b++; n++; share += b / 40; if (b >= 30) dead++; } }
    assert.equal(dead, 0, 'no line backordered in 30+ of 40 periods'); assert.ok(share / n > 0.03 && share / n < 0.05, String(share / n)); }
  R.RETAIL.backorder.chance = 0;
});

await test('boxes are sold only from floor stacks (safeguard): never from shelves, pegs or the backroom', async () => {
  const sim = career(12), s = sim.s, sh = shop(sim); noAuto(sh); s.cash = 20000;
  for (const [fx, kind] of [[2, 'rack'], [3, 'endcap'], [4, 'peg']]) { const r = sim.dispatch({ type: 'shop', op: 'alloc', fx, line: 'boxS', v: 5 }); assert.equal(r.ok, false, kind); assert.match(r.msg, /Small boxes are sold only from floor stacks/); }
  assert.equal(sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'tape' }).ok, false);
  assert.equal(sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor' }).ok, false, 'a floor stack needs a box size');
  // medium boxes in the backroom are not for sale
  assert.equal(order(sim, { boxM: 4 }).ok, true); until(sim, sh.orders[0].due); finishJobs(sim);
  assert.equal(R.displayStock(sh, 'boxM'), 40); assert.equal(sh.back.boxM, 40);
  const sold = R.sellBasket(sim, { boxM: 60 }, 'signer'); const q = sold.bought.boxM || 0;
  assert.ok(q <= 40, 'at most the floor stack'); assert.equal(sh.back.boxM, 40, 'backroom untouched'); assert.equal(R.saleable(sh, 'boxM'), 40 - q);
  // with no floor stack for small boxes they are not sold (reason: not on display), even with backroom stock
  sh.back.boxS = 25; sh.valC.boxS = 2000; sh.tot.buyC += 2000;
  for (let i = 0; i < 20; i++) { const x = R.sellBasket(sim, { boxS: 5 }, 'signer'); assert.equal(x.bought.boxS || 0, 0); }
  assert.equal(sh.back.boxS, 25);
  // A5: a kit is packed at the counter, so its boxes may come from the backroom (single boxes still may not)
  const k = sh.kits[0]; k.on = true; k.items = { boxS: 2 }; k.price = 300; assert.equal(R.kitAvailable(sh, k.items), true);
  let kb = null; for (let i = 0; i < 40 && !(kb && kb.kits.length); i++) kb = R.sellBasket(sim, { boxS: 2 }, 'signer');
  assert.equal(kb.kits.length, 1, 'a kit sold'); assert.equal(sh.back.boxS, 23, 'kit boxes from the backroom'); assert.equal(kb.bought.boxS, 2);
  k.on = false;
  assert.deepEqual(R.audit(sim), []);
});

await test('accounting: inventory = purchases - COGS to the cent; cash moves by sales - goods paid - fees; operating result includes retail; netLiquid unchanged by stock', async () => {
  const sim = career(13), s = sim.s, sh = shop(sim);
  sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxS' }); sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxL' });
  sh.auto.lines.boxS.on = true; sh.auto.lines.boxL.on = true; sh.auto.budget = 600; sh.kits[1].on = true; sim.dispatch({ type: 'shop', op: 'tier', line: 'boxM', tiers: [{ min: 10, off: 0.1 }] });
  const L0 = s.ledger.length, rev0 = ledgerC(sim, 'retail');
  days(sim, 40);
  assert.ok(sh.tot.revC > 0 && sh.tot.cogsC > 0 && sh.tot.buyC > 0, JSON.stringify(sh.tot));
  assert.deepEqual(R.audit(sim), []);
  assert.equal(sh.tot.buyC - sh.tot.cogsC, R.inventoryC(sh), 'inventory value = purchases - COGS');
  assert.equal(-ledgerC(sim, 'inventory'), sh.tot.buyC); assert.equal(-ledgerC(sim, 'retailExp'), sh.tot.feeC); assert.equal(ledgerC(sim, 'retail') - rev0, sh.tot.revC);
  // per received delivery: goods + fee == what was paid
  for (const h of sh.hist.filter((x) => x.st === 'received')) assert.equal(h.paidC, h.goodsC + h.feeC);
  // day records: retail, cogs, retailExp, inv; operating result includes retail and excludes inventory purchases
  const ds = s.days.slice(-30), sumk = (k) => ds.reduce((a, d) => a + (d[k] || 0), 0);
  const base = Math.round(ds.reduce((a, d) => a + (d.rent || 0) + (d.anc || 0) - (d.opex || 0) - (d.payroll || 0) - (d.service || 0) - (d.marketing || 0) - (d.interest || 0), 0));
  assert.equal(sim.opResult(30).amt, Math.round(ds.reduce((a, d) => a + (d.rent || 0) + (d.anc || 0) - (d.opex || 0) - (d.payroll || 0) - (d.service || 0) - (d.marketing || 0) - (d.interest || 0) + (d.retail || 0) - (d.cogs || 0) - (d.retailExp || 0), 0)));
  assert.ok(sumk('retail') > 0 && sumk('cogs') > 0); assert.ok(sumk('inv') > 0, 'inventory purchases recorded'); assert.ok(sim.opResult(30).amt !== base);
  assert.equal(Math.round(sumk('other') * 100), Math.round(ds.reduce((a, d) => a + d.other, 0) * 100)); // retail never lands in Other
  // netLiquid formula is unchanged: stock is not counted as cash, commitments are not a bill
  const P = sim.financialPosition(); assert.equal(P.netLiquid, Math.round((s.cash - P.committed - s.loan.bal) * 100) / 100);
  const before = sim.financialPosition().netLiquid; assert.equal(order(sim, { tape: 1 }).ok, true); assert.equal(sim.financialPosition().netLiquid, before, 'an order changes nothing until delivery');
});

await test('selling options: tier prices exact; kits consume exactly their items at the kit price; kits and tiers change what is bought (Q-10 evidence)', async () => {
  const mk = (seed) => { const sim = career(seed), sh = shop(sim); noAuto(sh); sim.s.cash = 50000;
    sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxS' }); sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxL' });
    for (const id of R.LINE_IDS) { sh.back[id] = 0; }
    const fill = () => { for (const f of sh.fx) for (const id of Object.keys(f.alloc)) { const add = f.alloc[id] - (f.stock[id] || 0); if (add > 0) { f.stock[id] = f.alloc[id]; const v = Math.round(add * R.wholesaleC(sim, id)); sh.valC[id] += v; sh.tot.buyC += v; } } };
    fill(); return { sim, sh, fill }; };
  const { sim, sh, fill } = mk(14);
  assert.equal(sim.dispatch({ type: 'shop', op: 'tier', line: 'tape', tiers: [] }).ok, false, 'tiers are for boxes');
  assert.equal(sim.dispatch({ type: 'shop', op: 'tier', line: 'boxM', tiers: [{ min: 10, off: 0.1 }, { min: 25, off: 0.15 }] }).ok, true);
  assert.equal(R.tierOff(sh, 'boxM', 9), 0); assert.equal(R.tierOff(sh, 'boxM', 10), 0.1); assert.equal(R.tierOff(sh, 'boxM', 25), 0.15);
  sh.price.boxM = 200; let got = null; for (let i = 0; i < 40 && !got; i++) { fill(); const x = R.sellBasket(sim, { boxM: 12 }, 'signer'); if (x.bought.boxM === 12) got = x; }
  assert.ok(got); assert.equal(got.revC, 12 * 180, '12 boxes at $2.00 with 10% off');
  // kit: one Studio kit consumes exactly its items, revenue = kit price, COGS from average cost
  const k = sh.kits[0]; k.on = true; k.price = 1500; const items = { ...k.items };
  let sale = null; for (let i = 0; i < 60 && !sale; i++) { fill(); const st = Object.fromEntries(R.LINE_IDS.map((id) => [id, R.saleable(sh, id)])); const rc = sh.tot.revC; const x = R.sellBasket(sim, { ...items }, 'signer'); if (x.kits.length) { sale = x; for (const [id, q] of Object.entries(items)) assert.equal(st[id] - R.saleable(sh, id), q, id); assert.equal(sh.tot.revC - rc, 1500); } }
  assert.ok(sale, 'a kit sold'); assert.deepEqual(R.audit(sim), []);
  // Q-10 evidence (measured, no threshold): the same 200 signers with no options, with a cheap kit, and with deep tiers
  const runFor = (setup) => { const { sim, sh, fill } = mk(15); setup(sh); const need = []; for (let i = 0; i < 200; i++) need.push(R.signerNeeds(sh, ['5x5', '5x10', '10x10', '10x20'][i % 4], 'std'));
    let rev = 0, units = 0, kits = 0, boxes = 0; for (const nd of need) { if (!nd) continue; fill(); const x = R.sellBasket(sim, nd, 'signer'); rev += x.revC; kits += x.kits.length; for (const [id, q] of Object.entries(x.bought)) { units += q; if (LINES[id].kind === 'box') boxes += q; } }
    return { rev, units, kits, boxes, margin: sh.tot.revC - sh.tot.cogsC }; };
  const plain = runFor(() => {}), kit = runFor((sh) => { const k = sh.kits[1]; k.on = true; k.price = Math.round(R.kitSinglesC(null, sh, k.items) * 0.85); }), tier = runFor((sh) => { for (const id of ['boxS', 'boxM', 'boxL']) sh.tiers[id] = [{ min: 10, off: 0.2 }]; });
  console.log('  Q-10 evidence (200 signers, same seed):', JSON.stringify({ plain, kit, tier }));
  assert.equal(plain.kits, 0); assert.ok(kit.kits > 0, 'a better-value kit is bought'); assert.notEqual(kit.margin, plain.margin); assert.notEqual(tier.boxes, plain.boxes, 'tiers change how many boxes are bought');
});

await test('price response is monotonic: higher prices sell fewer units and record more price refusals (same shoppers)', async () => {
  const res = [];
  for (const f of [0.8, 1, 1.25, 1.6, 2.5]) {
    const sim = career(16), sh = shop(sim); noAuto(sh);
    for (const id of R.LINE_IDS) sh.price[id] = Math.round(R.refC(sim, id) * f);
    sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxS' }); sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxL' });
    let units = 0, refused = 0;
    for (let i = 0; i < 300; i++) {
      for (const fx of sh.fx) for (const id of Object.keys(fx.alloc)) { const add = fx.alloc[id] - (fx.stock[id] || 0); if (add > 0) { fx.stock[id] = fx.alloc[id]; const v = Math.round(add * R.wholesaleC(sim, id)); sh.valC[id] += v; sh.tot.buyC += v; } }
      sh.rs = 1000 + i; const nd = R.signerNeeds(sh, '10x10', 'std'); if (!nd) continue; sh.rs = 5000 + i;
      const x = R.sellBasket(sim, nd, 'signer'); units += Object.values(x.bought).reduce((a, v) => a + v, 0); refused += x.refused.filter((r) => r.why === 'price').length;
    }
    res.push({ f, units, refused }); assert.deepEqual(R.audit(sim), []);
  }
  console.log('  price response:', JSON.stringify(res));
  for (let i = 1; i < res.length; i++) { assert.ok(res[i].units <= res[i - 1].units, 'units fall'); assert.ok(res[i].refused >= res[i - 1].refused, 'refusals rise'); }
  assert.ok(res[0].units > res.at(-1).units);
});

await test('jobs: the Owner receives and restocks under Owner chores; a Porter takes them when hired; with chores Off they wait without blocking leasing', async () => {
  const sim = career(17), s = sim.s, sh = shop(sim); s.cash = 20000; noAuto(sh);
  assert.equal(order(sim, { tape: 1, lock: 1 }).ok, true); const o = sh.orders[0]; until(sim, o.due);
  const job = s.tasks.find((t) => t.type === 'retail_receive'); assert.ok(job); assert.equal(job.total, 20 + 5 * 2);
  play(sim, 600); assert.equal(sh.dock.length, 0, 'received'); assert.equal(R.displayStock(sh, 'tape'), 36); assert.equal(R.displayStock(sh, 'lock'), 12);
  assert.ok(Object.values(s.workReport.days.at(-1).roles).some((x) => x.jobs > 0));
  // restock after sales: sell down the tape, order more into the backroom, a restock job moves it out
  sh.price.tape = 5; for (let i = 0; i < 200 && R.saleable(sh, 'tape'); i++) R.sellBasket(sim, { tape: 2 }, 'signer'); assert.equal(R.saleable(sh, 'tape'), 0); assert.deepEqual(R.audit(sim), []);
  sh.back.tape = 0; assert.equal(order(sim, { tape: 2 }).ok, true); until(sim, sh.orders[0].due); play(sim, 900);
  assert.equal(R.displayStock(sh, 'tape'), 36, 'restocked to the display allocation'); assert.equal(sh.back.tape, 36);
  // Porter hired: retail jobs go to the Porter
  const sim2 = career(18), s2 = sim2.s, sh2 = shop(sim2); s2.cash = 20000; noAuto(sh2);
  assert.equal(sim2.dispatch({ type: 'hire', role: 'porter' }).ok !== false, true); sim2.ensure();
  assert.equal(order(sim2, { wrap: 1 }).ok, true); until(sim2, sh2.orders[0].due);
  const before = JSON.stringify(s2.workReport.days.at(-1).roles);
  play(sim2, 600); assert.equal(sh2.dock.length, 0); const roles = s2.workReport.days.at(-1).roles; assert.ok(roles.porter?.jobs > 0, before + ' -> ' + JSON.stringify(roles));
  // Owner chores Off and no staff: the job waits; leasing goes on; nothing blocks
  const sim3 = career(19), s3 = sim3.s, sh3 = shop(sim3); s3.cash = 20000; noAuto(sh3); s3.policies.ownerChores = false;
  { const r0 = order(sim3, { [pick(sim3, ['wrap', 'cover', 'absorb'])]: 1 }); assert.equal(r0.ok, true, r0.msg); } until(sim3, sh3.orders[0].due); const leases0 = Object.keys(s3.leases).length;
  days(sim3, 2); assert.equal(sh3.dock.length, 1, 'still waiting at the counter'); assert.ok(s3.tasks.some((t) => t.type === 'retail_receive' && !t.assigned));
  assert.ok(Object.keys(s3.leases).length >= leases0, 'leasing continues'); assert.equal(s3.convos.filter((c) => /shop|delivery/i.test(c.text || '')).length, 0, 'no blocking cards');
  // the Owner can still be sent to it by hand
  const t3 = s3.tasks.find((t) => t.type === 'retail_receive'); const r = sim3.dispatch({ type: 'ownerTask', task: t3.id }); assert.equal(r.ok, true, r.msg);
  play(sim3, 600); assert.equal(sh3.dock.length, 0);
  // a dropped job is re-posted
  assert.equal(order(sim3, { [pick(sim3, ['wrap', 'cover', 'absorb'])]: 1 }).ok, true); until(sim3, sh3.orders[0].due); s3.tasks = s3.tasks.filter((t) => t.type !== 'retail_receive'); play(sim3, 31);
  assert.ok(s3.tasks.some((t) => t.type === 'retail_receive'), 're-posted');
});

await test('save and reload are exact mid-order, with a delivery at the counter and with a retail job under way; both copies continue identically', async () => {
  const sim = career(20), s = sim.s, sh = shop(sim); s.cash = 20000;
  sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxS' }); sh.auto.lines.boxS.on = true; sh.auto.budget = 800; sh.kits[0].on = true;
  days(sim, 3);
  const diff = (a, b, p = '') => { if (JSON.stringify(a) === JSON.stringify(b)) return null; if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = diff(a[k], b[k], p + '.' + k); if (d) return d; } } return p + ': ' + JSON.stringify(a)?.slice(0, 200) + ' vs ' + JSON.stringify(b)?.slice(0, 200); };
  // save text sanitizing (quotes in transient thought bubbles) is existing behaviour; compared the same way as tunit_upgrades_modes
  const clean = (v) => typeof v === 'string' ? v.replace(/[<>"`]/g, '').replace(/'/g, '’').slice(0, 2000) : Array.isArray(v) ? v.map(clean) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) : v;
  const check = async (label) => { const b = await reload(sim); assert.equal(diff(clean(JSON.parse(JSON.stringify(b.s))), clean(JSON.parse(JSON.stringify(sim.s)))), null, label + ': exact'); assert.equal(JSON.stringify(b.s.shop), JSON.stringify(sim.s.shop), label + ': shop byte-exact');
    const a2 = await reload(sim); play(sim, 3 * MIN_PER_DAY, false); play(a2, 3 * MIN_PER_DAY, false); assert.equal(diff(clean(JSON.parse(JSON.stringify(a2.s))), clean(JSON.parse(JSON.stringify(sim.s)))), null, label + ': continues identically'); };
  noAuto(sh); assert.equal(order(sim, { tape: 1, [pick(sim, ['wrap', 'cover'])]: 1 }).ok, true); assert.ok(sh.orders.length); await check('open order');
  assert.equal(order(sim, { [pick(sim, ['cover', 'absorb'])]: 1 }).ok, true); until(sim, sh.orders[0].due); assert.ok(sh.dock.length, 'delivery waiting'); await check('delivery at the counter');
  assert.equal(order(sim, { [pick(sim, ['absorb', 'cover', 'wrap'])]: 1 }).ok, true); until(sim, sh.orders[0].due);
  for (let i = 0; i < 4000 && !s.tasks.some((t) => t.type.startsWith('retail_') && t.prog > 0); i++) { sim.step(); sim.events.length = 0; }
  assert.ok(s.tasks.some((t) => t.type.startsWith('retail_') && t.prog > 0), 'a retail job under way'); await check('job under way');
  // a damaged save field is healed, not invented
  const st = JSON.parse(JSON.stringify(s)); delete st.shop.tot; st.shop.back = null; st.shop.fx[0].stock = null;
  const healed = new Sim(st); assert.ok(healed.s.shop.tot && healed.s.shop.back && healed.s.shop.fx[0].stock);
  assert.equal(new Sim(JSON.parse(JSON.stringify({ ...s, shop: 'x' }))).s.shop, undefined);
});

await test('manual Pause: no retail progress without game steps; Shop screen actions take no game time; tutorial blocks retail', async () => {
  const sim = career(21), s = sim.s, sh = shop(sim); s.speed = 0; s.cash = 20000;
  assert.equal(order(sim, { tape: 1 }).ok, true);
  const ui = Object.create(UI.prototype); ui.g = { sim, rend: { view: 'ext', setSelection() {} }, audio: { unlock() {} } };
  ui.title = false; ui.sfx = () => {}; ui.toast = () => {}; ui.holdNotice = () => {}; ui.renderSheet = () => {}; ui.root = { querySelectorAll: () => [] };
  let modal = ''; ui.$ = (id) => ({ set innerHTML(v) { modal = v; }, get innerHTML() { return modal; }, querySelector: () => (modal.includes('shop-modal') ? { scrollTop: 0 } : null) });
  const click = (dataset) => ui.onClick({ target: { closest: () => ({ dataset, closest: () => null }) } });
  const t = s.t, frozen = () => JSON.stringify({ t: s.t, orders: sh.orders, dock: sh.dock, tasks: s.tasks, daily: sh.daily, cash: s.cash });
  const F = frozen();
  click({ a: 'shopOpen' }); for (const [k] of SHOP_TABS) click({ a: 'shopTab', v: k });
  assert.equal(frozen(), F); assert.equal(s.t, t); assert.equal(s.speed, 0, 'Pause kept');
  click({ a: 'shopDo', v: JSON.stringify({ op: 'price', line: 'tape', preset: 'up10' }) }); assert.equal(sh.price.tape, R.presetPrice(sim, 'tape', 'up10'));
  click({ a: 'shopTab', v: 'order' }); click({ a: 'shopCart', line: 'lock', v: '1' }); click({ a: 'shopOrder' }); assert.equal(sh.orders.length, 2, 'a paused order is placed');
  assert.equal(s.t, t); assert.equal(sh.dock.length, 0); assert.equal(sh.daily.length, 0, 'no sales without game time');
  // Pause = main.js does not call step() at speed 0; the only time-driven retail entry is retailTick inside step()
  const src = readFileSync('js/sim.js', 'utf8'); assert.equal((src.match(/retailTick\(/g) || []).length, 1); assert.match(src, /if \(s\.shop\) retailTick\(this, mod\);/);
  // tutorial: no setup, no sales, no auto orders
  const tut = makeMaple(); tut.ensure(); assert.equal(R.shopOpen(tut.s), false); assert.equal(tut.dispatch({ type: 'shop', op: 'setup' }).ok, false);
  s.tut.done = false; s.mode = 'tutorial'; assert.equal(R.shopOpen(s), false); const run = R.autoOrderRun(sim); assert.equal(run.order, null); assert.equal(R.retailCounterSale(sim, Object.values(s.leases)[0], null), null);
});

await test('no exploit: zero and extreme prices, order and cancel spam, layout churn and save/reload cycling print no cash or stock', async () => {
  const sim = career(22), s = sim.s, sh = shop(sim); s.cash = 30000; sh.auto.budget = 2000;
  sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxS' }); sh.auto.lines.boxS.on = true;
  for (const id of R.LINE_IDS) sh.price[id] = 0;
  days(sim, 5);
  for (const id of R.LINE_IDS) assert.equal(sim.dispatch({ type: 'shop', op: 'price', line: id, c: 100000 }).ok, true);
  assert.equal(sim.dispatch({ type: 'shop', op: 'price', line: 'tape', c: -5 }).ok, false); assert.equal(sim.dispatch({ type: 'shop', op: 'price', line: 'tape', c: 'x' }).ok, false);
  days(sim, 3);
  for (let i = 0; i < 30; i++) { const r = order(sim, { tape: 1 }); if (r.ok) sim.dispatch({ type: 'shop', op: 'cancel', id: r.order }); }
  for (let i = 0; i < 10; i++) { sim.dispatch({ type: 'shop', op: 'alloc', fx: 2, line: 'tape', v: 0 }); sim.dispatch({ type: 'shop', op: 'alloc', fx: 2, line: 'tape', v: 24 }); }
  let cur = sim; for (let i = 0; i < 3; i++) { cur = await reload(cur); play(cur, 300, false); }
  const S = cur.s, H = S.shop;
  assert.deepEqual(R.audit(cur), []);
  assert.equal(H.tot.buyC - H.tot.cogsC, R.inventoryC(H));
  const cashFromRetail = ledgerC(cur, 'retail') + ledgerC(cur, 'inventory') + ledgerC(cur, 'retailExp');
  assert.equal(cashFromRetail, H.tot.revC - H.tot.buyC - H.tot.feeC, 'retail cash = sales - goods paid - fees');
  const units = R.LINE_IDS.reduce((a, id) => a + R.onHand(H, id), 0), recv = H.hist.reduce((a, h) => a + Object.values(h.recv || {}).reduce((x, v) => x + v, 0), 0);
  assert.equal(units + H.tot.units, recv, 'units on hand + sold = units received');
  for (const h of H.hist) for (const id of Object.keys(h.lines)) assert.equal((h.recv[id] || 0) + (h.refused[id] || 0), h.st === 'cancelled' ? 0 : h.lines[id] * LINES[id].caseQty);
});

await test('Office row and Shop screens: five Office rows before and after setup; every Shop tab renders without changing state; statements show retail', async () => {
  const sim = career(23), s = sim.s;
  const ui = Object.create(UI.prototype); ui.g = { sim, rend: { view: 'ext', setSelection() {} }, audio: { unlock() {} } }; ui.title = false; ui.sfx = () => {}; ui.toast = () => {}; ui.holdNotice = () => {}; ui.renderSheet = () => {}; ui.root = { querySelectorAll: () => [] };
  const rows = () => (ui.officePanelHtml().match(/<section class="office-row"/g) || []).length;
  assert.equal(rows(), 5); assert.match(ui.officePanelHtml(), /data-a="shopSetup"/); assert.match(ui.officePanelHtml(), /aria-label="Moving supplies"/);
  shop(sim); s.cash = 20000; days(sim, 6);
  assert.equal(rows(), 5); const h = ui.officePanelHtml(); assert.match(h, /aria-label="Shop"><b>Shop · On<\/b>/); assert.match(h, /data-a="shopOpen"/); assert.doesNotMatch(h, /aria-label="Moving supplies"/);
  const F = JSON.stringify(s);
  for (const [k] of SHOP_TABS) { ui.shopTab = k; const m = shopModalHtml(ui, sim, 'x'); assert.match(m, /class="modal shop-modal"/); assert.match(m, /Committed, not yet received/); }
  ui.shopTab = 'order'; ui.shopCart = { tape: 1, boxM: 2 }; assert.match(shopModalHtml(ui, sim, 'x'), /Place order · \$/);
  assert.equal(JSON.stringify(s), F, 'rendering writes nothing');
  ui.$ = () => ({ innerHTML: '', querySelector: () => null });
  const biz = ui.businessSheet(); assert.match(biz, /Retail sales/); assert.match(biz, /Cost of goods sold/); assert.match(biz, /Inventory purchases/);
  assert.match(ui.financialHtml(), /Shop stock at cost \(not counted as cash\)/);
  assert.match(ui.shopReportHtml(), /Shop, last 30 days:<\/b> \$[\d.]+ sales/, 'monthly report retail section (display only)');
  const plain = career(24); ui.g.sim = plain; assert.doesNotMatch(ui.businessSheet(), /Retail sales/); assert.doesNotMatch(ui.financialHtml(), /Shop stock/); assert.equal(ui.shopReportHtml(), '');
});

console.log(`ALL PASS: ${n} retail core groups; native headless only, rendered checks separate, physical Safari NOT TESTED`);
