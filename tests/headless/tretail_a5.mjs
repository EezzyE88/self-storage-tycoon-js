// Office Retail A5 (Stage A gameplay tuning; Rev 1.3 Q-4, Q-10; OCS Rev 1 OQ-04/06/07/08): realistic automatic purchasing
// and replenishment, the delivery-fee trade-off, cash reserves scaled to the business, a full starting assortment, kits
// packed at the counter for movers, actionable lost-sales feedback and floor-plan placement feedback.
// Nothing here raises demand, requires staff or guarantees profit: every new behaviour is a default the player can change.
// Native Node only; rendered phone checks are separate and physical Safari is not tested.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Sim, fmtTime } from '../../js/sim.js';
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H } from '../../js/data.js';
import { makeScenario, SCENARIOS, modeLabel, sandboxName } from '../../js/scenarios.js';
import * as R from '../../js/retail.js';
import { shopModalHtml } from '../../js/shopui.js';
import { shopFloor } from '../../js/retail.js';

let n = 0; const test = async (name, f) => { await f(); console.log('PASS ' + name); n++; };
const main = readFileSync('js/main.js', 'utf8');
const ctx = vm.createContext({ Sim, SCENARIOS, Audio: class {}, fmtTime, modeLabel, sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, BUILD: { name: 'test' }, localsave: { ok: false }, savearchive: {}, cloud: { ok: false },
  CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, console: { warn() {} } });
vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', ctx);
const reload = async (sim) => { const g = ctx.game; g.sim = sim; g.company = { props: [{ name: 'Lot', sim }], active: 0, feed: [] }; const p = await g.prepareLoad(await g.saveCode()); assert.equal(p.ok, true, p.reason); return p.company.props[0].sim; };
const J = (x) => JSON.stringify(x, (k, v) => k === 'complaintKeys' && Array.isArray(v) ? v.map((e) => String(e).replace(/[<>"`]/g, '')) : v).replace(/’/g, "'");
const step = (sim) => { sim.step(); sim.events.length = 0; };
const run = (sim, mins) => { for (let i = 0; i < mins; i++) step(sim); };
const day8 = (sim) => { const mod = sim.s.t % MIN_PER_DAY; run(sim, (8 * 60 - mod + MIN_PER_DAY) % MIN_PER_DAY || MIN_PER_DAY); };
function lot(id = 'ratereset', seed = 12) { const sim = makeScenario(id, seed); run(sim, 2 * MIN_PER_DAY); assert.equal(sim.dispatch({ type: 'shop', op: 'setup' }).ok, true); return sim; }
// Fill every display from stock bought at wholesale (accounting stays consistent); nothing on order.
function fillDisplays(sim, frac = 1) {
  const sh = sim.s.shop;
  for (const f of sh.fx) for (const [id, a] of Object.entries(f.alloc)) { const q = Math.floor(a * frac) - (f.stock[id] || 0); if (q > 0) { f.stock[id] = (f.stock[id] || 0) + q; const v = Math.round(q * R.wholesaleC(sim, id)); sh.valC[id] += v; sh.tot.buyC += v; } }
}

await test('defaults: starting layout carries small, medium and large boxes; reserve scales with cash; combining and demand budget on; A4 saves migrate', async () => {
  const sim = makeScenario('ratereset', 12); run(sim, 2 * MIN_PER_DAY); const cash = sim.s.cash; sim.dispatch({ type: 'shop', op: 'setup' }); const sh = sim.s.shop;
  assert.deepEqual(sh.fx.map((f) => f.kind), ['window', 'rack', 'endcap', 'peg', 'floor', 'floor']); assert.ok(sh.fx.every((f) => f.at), 'all placed');
  for (const id of ['boxS', 'boxM', 'boxL']) { assert.ok(R.displayedIn(sh, id), id); assert.equal(sh.auto.lines[id].on, true); }
  assert.equal(sh.auto.reserve, Math.min(2000, Math.floor(cash * 0.25 / 50) * 50)); assert.ok(sh.auto.reserve < 2000 && sh.auto.reserve > 0, `Harborview reserve ${sh.auto.reserve}`);
  assert.equal(sh.auto.combine, true); assert.equal(sh.auto.follow, true); assert.equal(sh.auto.holdSince, null);
  for (const [c, want] of [[0, 0], [1150, 250], [2500, 600], [7246, 1800], [120000, 2000]]) { sim.s.cash = c; assert.equal(R.defaultReserve(sim), want, `cash ${c}`); }
  // an A4-era save (no combine/follow/holdSince) loads with the defaults
  const old = JSON.parse(JSON.stringify(sim.s)); delete old.shop.auto.combine; delete old.shop.auto.follow; delete old.shop.auto.holdSince;
  const b = new Sim(old); assert.equal(b.s.shop.auto.combine, true); assert.equal(b.s.shop.auto.follow, true); assert.equal(b.s.shop.auto.holdSince, null);
  // the player can turn each off
  for (const key of ['combine', 'follow']) { assert.equal(sim.dispatch({ type: 'shop', op: 'auto', key, v: false }).ok, true); assert.equal(sh.auto[key], false); }
});

await test('replenishment: a fresh delivery is not reordered before anything sells; a line below its point is; a point of 0 waits for sold out', async () => {
  const sim = lot(); const sh = sim.s.shop; sim.s.cash += 30000; Object.assign(sh.auto, { combine: false, budget: 100000, reserve: 0 });
  for (const id of R.LINE_IDS) sh.auto.lines[id] = { on: id === 'tape', rp: 1, rq: 1 };
  sh.back.tape = 0; for (const f of sh.fx) f.stock.tape = 0; sh.valC.tape = 0; sh.tot.buyC = sh.tot.cogsC + R.inventoryC(sh);
  // exactly one case of tape in the shop: not due (A4 reordered it here every morning)
  sh.back.tape = 36; sh.valC.tape = Math.round(36 * R.wholesaleC(sim, 'tape')); sh.tot.buyC += sh.valC.tape;
  assert.equal(R.autoOrderRun(sim).order, null, 'one case on hand, point 1 case: not below');
  sh.back.tape = 35; sh.valC.tape = Math.round(35 * R.wholesaleC(sim, 'tape')); sh.tot.buyC = sh.tot.cogsC + R.inventoryC(sh);
  const r = R.autoOrderRun(sim); assert.ok(r.order, 'below one case: ordered'); assert.deepEqual(sh.orders[0].lines, { tape: 1 });
  sh.orders.length = 0; sh.auto.lines.tape.rp = 0; assert.equal(R.autoOrderRun(sim).order, null, 'point 0: not while any is left');
  assert.deepEqual(R.audit(sim), []);
});

await test('delivery fee: small orders are topped up to the waiver, else wait (reason shown) while shelves hold 2+ days, at most 3 days; urgent or Off orders at once', async () => {
  const mk = () => { const sim = lot(); const sh = sim.s.shop; sim.s.cash += 30000; Object.assign(sh.auto, { budget: 100000, reserve: 0 }); fillDisplays(sim); for (const id of R.LINE_IDS) sh.auto.lines[id] = { on: true, rp: 0, rq: 1 }; return sim; };
  // one line sold out, others full and far from their point: a $50 order waits (shelves of the due line are empty -> urgent)
  let sim = mk(), sh = sim.s.shop; for (const f of sh.fx) if (f.stock.lock) { sh.valC.lock -= Math.round(f.stock.lock * R.wholesaleC(sim, 'lock')); sh.tot.cogsC += 0; f.stock.lock = 0; } sh.tot.buyC = sh.tot.cogsC + R.inventoryC(sh);
  for (const id of R.LINE_IDS) if (id !== 'lock') sh.auto.lines[id].on = false; // nothing else can join
  let r = R.autoOrderRun(sim); assert.ok(r.order, 'sold out = urgent: ordered now even under the waiver'); assert.ok(sh.orders[0].feeC > 0, 'and pays the fee');
  // a line due but still with 2+ days on display (rate 0 -> shelves last): waits with a reason, then orders on day 3
  sim = mk(); sh = sim.s.shop; sh.auto.lines.tape.rp = 3; for (const id of R.LINE_IDS) if (id !== 'tape' && id !== 'wrap') sh.auto.lines[id].on = false;
  // A6: a hold needs a line that could join; bubble wrap sells a roll a day with under 10 days on hand (fixed, point 0: not due itself)
  sh.auto.lines.wrap.rp = 0; sh.since = sim.day - 14; for (let k = 14; k >= 1; k--) sh.daily.push({ day: sim.day - k, revC: 0, cogsC: 0, feeC: 0, units: 0, kits: 0, baskets: 0, lines: { wrap: { q: 1, revC: 0, cogsC: 0, price: 0, stock: 0, lostC: 0 } } }); sh.daily.sort((a, b) => a.day - b.day); // 2 cases of tape on hand (36 on displays + 0 back) < 3 cases
  r = R.autoOrderRun(sim); assert.equal(r.order, null); assert.match(r.skips.at(-1).why, /^Waiting to combine: today's order \(\$\d+\.\d\d\) is under \$300 and would pay the \$25 delivery fee/);
  assert.equal(sh.auto.holdSince, sim.day); assert.ok(sh.notes.some((x) => /^Waiting to combine/.test(x.msg)), 'logged once');
  { // the Auto-buy tab shows the wait (a run reason without a line) and both new switches; Off is one tap away
    const h = shopModalHtml({ shopTab: 'auto' }, sim, 'x'); assert.match(h, /Last run Day \d+:<\/b> no order placed · Waiting to combine/);
    assert.match(h, /aria-label="Combine small orders"/); assert.match(h, /aria-label="Budget follows demand"/); assert.match(h, /Budget now/); assert.ok(!/at or under/.test(h)); }
  const notes = sh.notes.length; for (let d = 1; d <= 3; d++) { sim.s.t += MIN_PER_DAY; r = R.autoOrderRun(sim); if (d < 3) { assert.equal(r.order, null, `day +${d} still waits`); assert.equal(sh.notes.length, notes, 'not logged again'); } }
  assert.ok(r.order, 'third day: ordered anyway'); assert.equal(sh.auto.holdSince, null);
  // combining Off: ordered at once with the fee
  sim = mk(); sh = sim.s.shop; sh.auto.lines.tape.rp = 3; for (const id of R.LINE_IDS) if (id !== 'tape') sh.auto.lines[id].on = false; sh.auto.combine = false; r = R.autoOrderRun(sim); assert.ok(r.order); assert.equal(sh.orders[0].feeC, 2500);
  // top-up: lines within one order of their point join to reach the waiver; budget and reserve still hold
  sim = mk(); sh = sim.s.shop; for (const id of R.LINE_IDS) sh.auto.lines[id].rp = id === 'tape' ? 3 : 2; // tape due; others "soon" (1 case short of point+order)
  r = R.autoOrderRun(sim); const o = sh.orders[0]; assert.ok(o, 'ordered'); assert.ok(Object.keys(o.lines).length > 1, 'other lines joined'); assert.equal(o.feeC, o.goodsC >= 30000 ? 0 : 2500);
  sim = mk(); sh = sim.s.shop; for (const id of R.LINE_IDS) sh.auto.lines[id].rp = id === 'tape' ? 3 : 2; sh.auto.budget = 60; sh.auto.follow = false;
  R.autoOrderRun(sim); assert.ok(R.budgetUsedC(sim) <= 6000, 'top-up never passes the budget');
  assert.deepEqual(R.audit(sim), []);
});

await test('budget follows demand: the set amount or 150% of 30-day goods sold plus sold-out demand at cost; Off = set amount; never exceeded over 60 days', async () => {
  const sim = lot('ratereset', 21); const sh = sim.s.shop; sim.s.cash += 5000;
  assert.equal(R.budgetCapC(sim), sh.auto.budget * 100, 'no sales yet: the set amount');
  let placed = 0;
  for (let d = 0; d < 60; d++) {
    // the cap is a rolling figure that can fall below past spend when demand drops; what it rules is each new order
    for (let m = 0; m < MIN_PER_DAY; m++) {
      const last = sh.n; step(sim);
      if (sh.orders.some((o) => o.id > last && o.auto)) { const cap = R.budgetCapC(sim); assert.ok(R.budgetUsedC(sim) <= cap + 1, `day ${sim.day}: an order took spend to ${R.budgetUsedC(sim)} over cap ${cap}`); placed++; }
    }
    const cap = R.budgetCapC(sim);
    { const from = sim.day - 29, open = sim.day - sh.since + 1; let raw = 0; for (const x of sh.daily) if (x.day >= from) { raw += x.cogsC || 0; for (const [id, y] of Object.entries(x.lines || {})) if (y.outQ) raw += Math.round(y.outQ * R.wholesaleC(sim, id)); }
      assert.equal(R.demand30C(sim), open < 30 ? Math.round(raw * 30 / Math.max(7, open)) : raw, 'a new shop projects its daily rate to 30 days'); }
    assert.ok(cap >= sh.auto.budget * 100); assert.equal(cap, Math.max(sh.auto.budget * 100, Math.round(R.demand30C(sim) * 1.5)));
    assert.deepEqual(R.audit(sim), []);
  }
  assert.ok(placed > 3, `auto-buy placed ${placed} orders`);
  sh.auto.follow = false; assert.equal(R.budgetCapC(sim), sh.auto.budget * 100);
  assert.ok(R.demand30C(sim) > 0);
});

await test('kits for movers: packed at the counter from the backroom; a mover takes a kit that is a visible deal; other shoppers only near their list; conservation', async () => {
  const sim = lot(); const sh = sim.s.shop; sh.auto.on = false;
  for (const f of sh.fx) for (const id of Object.keys(f.stock)) f.stock[id] = 0;
  for (const id of R.LINE_IDS) { sh.back[id] = 0; sh.valC[id] = 0; } sh.tot.buyC = sh.tot.cogsC;
  const put = (id, q) => { sh.back[id] += q; const v = Math.round(q * R.wholesaleC(sim, id)); sh.valC[id] += v; sh.tot.buyC += v; };
  put('boxS', 25); put('boxM', 20); put('tape', 36);
  const k = sh.kits[0]; // Studio kit: 6 small, 4 medium, 1 tape
  assert.equal(R.kitAvailable(sh, k.items), true, 'backroom stock can be packed');
  const full = R.kitSinglesC(sim, sh, k.items); sim.dispatch({ type: 'shop', op: 'kit', id: k.id, on: true, price: Math.round(full * 0.9) });
  const need = { boxS: 5, boxM: 2 }; // 54% of the kit by value: over a mover's 50%, under a walk-in's 60%
  let mover = 0, shopper = 0; for (let i = 0; i < 200; i++) { if (R.planBasket(sim, need, 'mover').kits.length) mover++; if (R.planBasket(sim, need, 'shopper').kits.length) shopper++; }
  assert.ok(mover > 100, `movers take the deal (${mover}/200)`); assert.equal(shopper, 0, 'a walk-in with a partial list does not');
  sim.dispatch({ type: 'shop', op: 'kit', id: k.id, price: full }); let m2 = 0; for (let i = 0; i < 200; i++) if (R.planBasket(sim, need, 'mover').kits.length) m2++;
  assert.equal(m2, 0, 'at full singles price it is no deal for a partial list');
  sim.dispatch({ type: 'shop', op: 'kit', id: k.id, price: Math.round(full * 0.9) });
  let p = null; for (let i = 0; i < 50 && !(p && p.kits.length); i++) p = R.planBasket(sim, need, 'mover');
  assert.ok(p.kits.length); assert.ok(p.backLines >= 2, 'packing from the backroom adds checkout time');
  const before = { S: sh.back.boxS, M: sh.back.boxM }; const c = R.commitBasket(sim, p);
  assert.deepEqual(c.kits, [k.id]); assert.equal(sh.back.boxS, before.S - 6); assert.equal(sh.back.boxM, before.M - 4);
  assert.deepEqual(R.audit(sim), []);
  // single boxes are still sold only from floor stacks
  const single = R.planBasket(sim, { boxS: 3 }, 'shopper'); assert.equal(single.lines.boxS, undefined); assert.equal(single.refused[0].why, 'stock');
});

await test('what limited sales: sold-out, not-on-display, price, walk-outs and fees measured from shop days; root causes first; display only', async () => {
  const sim = lot('comeback', 5); const s = sim.s; s.policies.ownerChores = false; run(sim, 6 * MIN_PER_DAY);
  const before = J(s); const L = R.salesLimits(sim, 7); assert.equal(J(s), before, 'reading changes nothing');
  assert.ok(L.length > 0); if (s.shop.dock.length) assert.match(L[0].text, /delivery is waiting at the counter: Owner chores are Off and nobody else receives/, 'root cause first');
  assert.ok(L.some((x) => /sold out on \d+ of 7 days|display empty on \d+ of 7 days with stock in the backroom or at the counter|wanted while sold out|wanted, not on display/.test(x.text))); // A6 wording: sold-out days from the closing check; a delivery waiting at the counter is a receiving gap
  for (const x of L.filter((y) => y.k === 'out')) {
    const ds = s.shop.daily.filter((d) => d.day > sim.day - 7), q = ds.reduce((a, d) => a + (d.lines[x.id]?.outQ || 0), 0), days = ds.reduce((a, d) => a + (d.lines[x.id]?.endOut || 0), 0), m = x.text.match(/sold out on (\d+) of 7 days(?: \((\d+) wanted\))?/);
    if (m) { assert.equal(+m[1], days, x.text); assert.equal(+(m[2] || 0), q, x.text); } else assert.equal(Number(x.text.split(' ')[0]), q, x.text);
  }
  const h = shopModalHtml({ shopTab: 'stock' }, sim, 'x'); assert.match(h, /What limited sales \(7 days\):/);
  const S = R.shopSummary(sim); assert.deepEqual(S.limits.map((x) => x.text).slice(0, 3), L.map((x) => x.text).slice(0, 3));
});

await test('floor plan: with a fixture selected each free square says whether it takes it, matching the move exactly; nothing changes', async () => {
  const sim = lot(); const sh = sim.s.shop, F = shopFloor(sim.s); const f = sh.fx.find((x) => x.kind === 'endcap');
  const before = J(sh); let can = 0, cannot = 0;
  const h = shopModalHtml({ shopTab: 'displays', shopSel: f.id }, sim, 'x');
  for (let r = 0; r < F.R; r++) for (let c = 0; c < F.C; c++) {
    const m = h.match(new RegExp(`<button class="([^"]*)" data-a="shopCell" data-r="${r}" data-c="${c}" aria-label="([^"]*)"`)); assert.ok(m, `cell ${r},${c}`);
    if (!/\b(can|cannot)\b/.test(m[1])) continue;
    const chk = R.placeCheck(sim, f.id, r, c, f.at.rot);
    const real = new Sim(JSON.parse(JSON.stringify(sim.s))); const res = real.dispatch({ type: 'shop', op: 'place', fx: f.id, r, c, rot: f.at.rot });
    assert.equal(chk.ok, !!res.ok, `square ${r},${c}: preview ${chk.ok} vs move ${res.ok}`);
    if (chk.ok) { can++; assert.match(m[1], /\bcan\b/); assert.match(m[2], /^Move Endcap here$/); } else { cannot++; assert.match(m[1], /\bcannot\b/); assert.equal(m[2], `Not here: ${res.msg}`.replace(/'/g, '&#39;').replace(/"/g, '&quot;')); }
  }
  assert.ok(can > 0 && cannot > 0, `${can} can, ${cannot} cannot`); assert.equal(J(sh), before, 'previewing changes nothing');
  const plain = shopModalHtml({ shopTab: 'displays' }, sim, 'x'); assert.ok(!/\bcannot\b/.test(plain), 'no marks without a selection');
});

await test('save/reload while an order waits to combine is exact and continues identically; manual Pause holds; 60-day conservation in three shops', async () => {
  const sim = lot(); const sh = sim.s.shop; sim.s.cash += 30000; Object.assign(sh.auto, { budget: 100000, reserve: 0 }); fillDisplays(sim);
  for (const id of R.LINE_IDS) sh.auto.lines[id] = { on: id === 'tape', mode: 'fixed', rp: id === 'tape' ? 3 : 0, rq: 1 }; // only tape can order, so nothing tops it up
  sh.auto.lines.wrap.on = true; sh.since = sim.day - 14; for (let k = 14; k >= 1; k--) sh.daily.push({ day: sim.day - k, revC: 0, cogsC: 0, feeC: 0, units: 0, kits: 0, baskets: 0, lines: { wrap: { q: 1, revC: 0, cogsC: 0, price: 0, stock: 0, lostC: 0 } } }); sh.daily.sort((a, b) => a.day - b.day); // A6: a line that could join keeps the hold
  R.autoOrderRun(sim); assert.equal(sh.auto.holdSince, sim.day, 'holding');
  const b = await reload(sim); assert.equal(J(b.s), J(sim.s), 'exact'); assert.equal(b.s.shop.auto.holdSince, sim.day);
  for (let i = 0; i < 2 * MIN_PER_DAY; i++) { step(sim); step(b); } assert.equal(J(b.s), J(sim.s), 'identical continuation over 2 days');
  sim.s.speed = 0; const t0 = sim.s.t, h0 = J(sim.s.shop);
  sim.dispatch({ type: 'shop', op: 'auto', key: 'combine', v: false }); sim.dispatch({ type: 'shop', op: 'auto', key: 'combine', v: true });
  assert.equal(sim.s.t, t0, 'shop settings do not advance time');
  for (const [id, seed] of [['ratereset', 31], ['chainnextdoor', 32], ['comeback', 33]]) {
    const x = lot(id, seed); x.s.policies.ownerChores = true; const c0 = x.s.cash;
    for (let d = 0; d < 60; d++) { run(x, MIN_PER_DAY); assert.deepEqual(R.audit(x), [], `${id} day ${x.day}`); }
    assert.ok(x.s.shop.tot.revC >= 0 && Number.isFinite(x.s.cash - c0));
  }
  void h0;
});

console.log(`ALL PASS: ${n} retail A5 groups; native headless only, rendered checks separate, physical Safari NOT TESTED`);
