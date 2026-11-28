// Office Retail A6 (Stage A bounded demand-aware purchasing correction): product-specific replenishment from observed
// demand and days of stock, no slow-stock padding to dodge the delivery fee, opening stock outside the purchasing
// budget, partial orders instead of starving a popular line, and accurate purchasing and pricing feedback.
// Nothing here raises demand or requires staff; every rule is a default the player can change per line.
// Native Node only; rendered phone checks are separate and physical Safari is not tested.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Sim, fmtTime } from '../../js/sim.js';
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, OFFICE_HOURS } from '../../js/data.js';
import { makeScenario, SCENARIOS, modeLabel, sandboxName } from '../../js/scenarios.js';
import * as R from '../../js/retail.js';
import { shopModalHtml } from '../../js/shopui.js';

let n = 0; const test = async (name, f) => { await f(); console.log('PASS ' + name); n++; };
const main = readFileSync('js/main.js', 'utf8');
const ctx = vm.createContext({ Sim, SCENARIOS, Audio: class {}, fmtTime, modeLabel, sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, BUILD: { name: 'test' }, localsave: { ok: false }, savearchive: {}, cloud: { ok: false },
  CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, console: { warn() {} } });
vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', ctx);
const reload = async (sim) => { const g = ctx.game; g.sim = sim; g.company = { props: [{ name: 'Lot', sim }], active: 0, feed: [] }; const p = await g.prepareLoad(await g.saveCode()); assert.equal(p.ok, true, p.reason); return p.company.props[0].sim; };
const J = (x) => JSON.stringify(x, (k, v) => k === 'complaintKeys' && Array.isArray(v) ? v.map((e) => String(e).replace(/[<>"`]/g, '')) : v).replace(/’/g, "'");
const step = (sim) => { sim.step(); sim.events.length = 0; };
const run = (sim, mins) => { for (let i = 0; i < mins; i++) step(sim); };
function lot(id = 'ratereset', seed = 12) { const sim = makeScenario(id, seed); run(sim, 2 * MIN_PER_DAY); assert.equal(sim.dispatch({ type: 'shop', op: 'setup' }).ok, true); return sim; }
// Put a known stock level on hand (backroom, at wholesale; accounting stays consistent) and nothing on order.
function setStock(sim, id, units) {
  const sh = sim.s.shop; for (const f of sh.fx) if (f.stock[id]) f.stock[id] = 0; sh.back[id] = units; sh.valC[id] = Math.round(units * R.wholesaleC(sim, id)); sh.tot.buyC = sh.tot.cogsC + R.inventoryC(sh);
}
// Record observed demand: `perDay` units sold of each line on each of the last `days` complete days (record only).
function history(sim, perDay, days = 14) {
  const sh = sim.s.shop; sh.since = sim.day - days; sh.daily = sh.daily.filter((d) => d.day >= sim.day);
  for (let k = days; k >= 1; k--) { const d = { day: sim.day - k, revC: 0, cogsC: 0, feeC: 0, units: 0, kits: 0, baskets: 0, lines: {} }; for (const [id, q] of Object.entries(perDay)) d.lines[id] = { q, revC: 0, cogsC: 0, price: 0, stock: 0, lostC: 0 }; sh.daily.push(d); }
  sh.daily.sort((a, b) => a.day - b.day);
}
const quiet = (sim) => { const sh = sim.s.shop; sim.s.cash += 50000; Object.assign(sh.auto, { budget: 100000, reserve: 0, combine: false }); for (const id of R.LINE_IDS) setStock(sim, id, 0); sh.orders.length = 0; };

await test('defaults and migration: every line uses days of stock (below 7, up to 14); A5 lines at the default points migrate, lines the player set stay fixed; settings validated; reload exact', async () => {
  const sim = lot(); const sh = sim.s.shop;
  assert.equal(sh.auto.coverMin, 7); assert.equal(sh.auto.coverTarget, 14); for (const id of R.LINE_IDS) assert.equal(sh.auto.lines[id].mode, 'cover', id);
  const old = JSON.parse(JSON.stringify(sim.s)); delete old.shop.auto.coverMin; delete old.shop.auto.coverTarget;
  for (const id of R.LINE_IDS) delete old.shop.auto.lines[id].mode; old.shop.auto.lines.tape.rp = 3;
  const b = new Sim(old); assert.equal(b.s.shop.auto.coverMin, 7); assert.equal(b.s.shop.auto.coverTarget, 14);
  assert.equal(b.s.shop.auto.lines.tape.mode, 'fixed', 'a point the player set stays fixed'); assert.equal(b.s.shop.auto.lines.boxM.mode, 'cover');
  const ok = (a) => sim.dispatch({ type: 'shop', op: 'auto', ...a }).ok;
  assert.equal(ok({ key: 'coverMin', v: 1 }), false); assert.equal(ok({ key: 'coverMin', v: 31 }), false); assert.equal(ok({ key: 'coverMin', v: 12 }), true); assert.equal(sh.auto.coverTarget, 15, 'target kept 3+ days above');
  assert.equal(ok({ key: 'coverTarget', v: 14 }), false); assert.equal(ok({ key: 'coverTarget', v: 61 }), false); assert.equal(ok({ key: 'coverTarget', v: 30 }), true);
  assert.equal(ok({ line: 'lock', field: 'mode', v: 'fixed' }), true); assert.equal(sh.auto.lines.lock.mode, 'fixed'); assert.equal(ok({ line: 'lock', field: 'mode', v: 'other' }), false);
  const t0 = sim.s.t; assert.equal(sim.s.t, t0, 'settings take no game time');
  const c = await reload(sim); assert.equal(J(c.s), J(sim.s), 'exact');
});

await test('replenishment from observed demand: a fast line orders enough cases for 14 days; a slow or unsold line with stock is left alone; sold-out demand counts; fixed lines keep their points', async () => {
  const sim = lot(); const sh = sim.s.shop; quiet(sim);
  history(sim, { boxM: 6, cover: 0.2, tape: 1 }); // 6 medium boxes a day, a cover every 5 days, a roll of tape a day
  setStock(sim, 'boxM', 30); setStock(sim, 'cover', 20); setStock(sim, 'tape', 20); setStock(sim, 'lock', 5); setStock(sim, 'wrap', 0);
  for (const id of ['boxS', 'boxL', 'absorb']) sh.auto.lines[id].on = false;
  const st = Object.fromEntries(R.LINE_IDS.map((id) => [id, R.autoLineState(sim, id)]));
  assert.equal(st.boxM.rate, 6); assert.equal(st.boxM.due, true, '30 boxes = 5 days < 7'); assert.equal(st.boxM.want, Math.ceil((14 * 6 - 30) / 20), 'cases to reach 14 days');
  assert.equal(st.cover.due, false, '100 days of covers'); assert.equal(st.cover.soon, false); assert.equal(st.tape.due, false, '20 days of tape');
  assert.equal(st.lock.rate, 0); assert.equal(st.lock.due, false, 'no demand, stock on hand: not ordered'); assert.equal(st.wrap.due, true, 'no demand and sold out: one case to keep it on sale'); assert.equal(st.wrap.want, 1);
  const r = R.autoOrderRun(sim); assert.ok(r.order); assert.deepEqual(sh.orders[0].lines, { boxM: 3, wrap: 1 });
  // wanted while sold out is demand too
  sh.orders.length = 0; for (const d of sh.daily) if (d.day < sim.day) d.lines.lock = { q: 0, outQ: 1, revC: 0, cogsC: 0, price: 0, stock: 0, lostC: 0 };
  setStock(sim, 'lock', 0); const L = R.autoLineState(sim, 'lock'); assert.equal(L.rate, 1); assert.equal(L.due, true); assert.equal(L.want, Math.ceil(14 / 12));
  // fixed cases: the A5 rule
  sh.auto.lines.cover.mode = 'fixed'; sh.auto.lines.cover.rp = 1; setStock(sim, 'cover', 23); assert.equal(R.autoLineState(sim, 'cover').due, true); assert.equal(R.autoLineState(sim, 'cover').want, 1);
  assert.deepEqual(R.audit(sim), []);
});

await test('opening stock: one first case per line, then only a line that sold out or is selling fast, never padded; opening orders are not counted in the 30-day budget; afterwards orders count', async () => {
  const sim = lot(); const sh = sim.s.shop; sim.s.cash += 5000; sh.auto.reserve = 0; sh.auto.budget = 50; sh.auto.follow = false;
  assert.ok(R.shopAge(sim) < R.RETAIL.cover.learn);
  const st = R.autoLineState(sim, 'boxM'); assert.equal(st.learned, false); assert.equal(st.due, st.pos < 20); assert.equal(st.want, 1);
  const r = R.autoOrderRun(sim); assert.ok(r.order, 'opening order placed although the budget is $50'); const o = sh.orders[0]; assert.equal(o.opening, true);
  assert.ok(o.goodsC > 5000); assert.equal(R.budgetUsedC(sim), 0, 'not counted'); assert.equal(R.openingSpendC(sim), o.goodsC + o.feeC);
  assert.match(sh.notes.at(-1).msg, /opening stock, not counted in the budget/);
  assert.equal(R.orderCheck(sim, { tape: 1 }).budgetBreak, false, 'a manual opening order is not over budget either');
  { // evaluator finding: the opening rule reordered a full case of slow lines after one sale
    const t = makeScenario('ratereset', 12); run(t, 2 * MIN_PER_DAY); t.dispatch({ type: 'shop', op: 'setup' }); const th = t.s.shop; t.s.cash += 5000; th.auto.reserve = 0;
    R.autoOrderRun(t); assert.ok(th.orders[0]?.lines.lock, 'first case of locks'); th.orders.length = 0; th.hist.push({ id: 99, day: t.day - 2, recv: { lock: 12, cover: 24, tape: 36 }, lines: {}, paidC: 0, st: 'received', opening: true });
    setStock(t, 'lock', 11); setStock(t, 'cover', 23); setStock(t, 'tape', 10); th.since = t.day - 2;
    th.daily = [{ day: t.day - 2, revC: 0, cogsC: 0, feeC: 0, units: 0, kits: 0, baskets: 0, lines: { lock: { q: 1 }, cover: { q: 1 }, tape: { q: 13 } } }, { day: t.day - 1, revC: 0, cogsC: 0, feeC: 0, units: 0, kits: 0, baskets: 0, lines: { tape: { q: 13 } } }];
    const lk = R.autoLineState(t, 'lock'), cv = R.autoLineState(t, 'cover'), tp = R.autoLineState(t, 'tape');
    assert.equal(lk.due, false, `lock: 11 on hand after one sale (${lk.cover} days) is not reordered`); assert.equal(cv.due, false); assert.equal(tp.due, true, 'tape selling 13 a day with 10 left is');
    for (const id of R.LINE_IDS) assert.equal(R.autoLineState(t, id).soon, false, `${id}: no padding while demand is unknown`);
    th.auto.lines.cover = { ...th.auto.lines.cover, mode: 'fixed', rp: 0, rq: 1 }; assert.equal(R.autoLineState(t, 'cover').soon, false, 'fixed, point 0: never padded');
  }
  run(sim, R.RETAIL.cover.learn * MIN_PER_DAY); assert.equal(sh.hist.find((h) => h.id === o.id)?.opening, true, 'the delivery keeps the flag'); assert.equal(R.budgetUsedC(sim) >= 0, true);
  const used = R.budgetUsedC(sim); assert.equal(R.orderCheck(sim, { tape: 1 }).budgetBreak, used + R.quoteOrder(sim, { tape: 1 }).totalC > R.budgetCapC(sim), 'after the opening days orders count');
  const b = await reload(sim); assert.equal(J(b.s), J(sim.s)); assert.equal(R.openingSpendC(b), R.openingSpendC(sim));
  assert.deepEqual(R.audit(sim), []);
});

await test('delivery fee: combining adds only lines due within a week (one case, never past 35 days) and extra cases within 21 days; lines with weeks of stock are not bought to save the fee', async () => {
  const sim = lot(); const sh = sim.s.shop; quiet(sim); sh.auto.combine = true;
  history(sim, { tape: 4, cover: 0.3, absorb: 1, wrap: 1 }); for (const id of ['boxS', 'boxM', 'boxL', 'lock']) sh.auto.lines[id].on = false;
  setStock(sim, 'tape', 10); setStock(sim, 'cover', 20); setStock(sim, 'absorb', 10); setStock(sim, 'wrap', 30);
  // tape 2.5 days (due), cover 67 days, absorb 10 days (due within a week), wrap 30 days
  const s0 = Object.fromEntries(['tape', 'cover', 'absorb', 'wrap'].map((id) => [id, R.autoLineState(sim, id)]));
  assert.equal(s0.tape.due, true); assert.equal(s0.cover.soon, false); assert.equal(s0.absorb.soon, true); assert.equal(s0.wrap.soon, false);
  const r = R.autoOrderRun(sim); const o = sh.orders[0] || null; const lines = o ? o.lines : {};
  assert.equal(lines.cover, undefined, 'covers with 67 days are never added'); assert.equal(lines.wrap, undefined, 'wrap with 30 days is never added');
  for (const [id, cs] of Object.entries(lines)) { const x = s0[id]; assert.ok((x.pos + cs * R.LINES[id].caseQty) / x.rate <= (x.due ? 21 : 35) || cs === x.want, `${id} stays within 21 days (35 for a line joining) unless its own order needs more`); }
  if (!o) assert.match(r.skips.at(-1).why, /^Waiting to combine/); else assert.ok(lines.tape >= 1);
  // fixed lines with weeks of stock are not padded either (A5 padded them)
  sh.orders.length = 0; sh.auto.holdSince = null; sh.auto.lines.cover.mode = 'fixed'; sh.auto.lines.cover.rp = 0; sh.auto.lines.cover.rq = 1;
  assert.equal(R.autoLineState(sim, 'cover').soon, false, 'fixed line with 67 days is not "soon"');
  assert.deepEqual(R.audit(sim), []);
});

await test('budget: a popular line gets the cases that fit rather than nothing, lowest days of stock first, with the reason shown; reserve still holds', async () => {
  const sim = lot(); const sh = sim.s.shop; quiet(sim); sh.since = sim.day - 20;
  history(sim, { boxM: 10, tape: 2 }, 20); for (const id of R.LINE_IDS) if (!['boxM', 'tape'].includes(id)) sh.auto.lines[id].on = false;
  setStock(sim, 'boxM', 10); setStock(sim, 'tape', 10); // boxM 1 day (wants 7 cases), tape 5 days
  sh.auto.follow = false; sh.auto.budget = Math.ceil((R.goodsC(sim, 'boxM', 3) + 2500) / 100);
  const st = R.autoLineState(sim, 'boxM'); assert.equal(st.want, 7);
  const r = R.autoOrderRun(sim); assert.ok(r.order); const o = sh.orders[0];
  assert.ok(o.lines.boxM >= 1 && o.lines.boxM < 7, `medium boxes ordered ${o.lines.boxM} of 7`); assert.equal(o.lines.tape, undefined, 'the next line waits');
  assert.ok(r.skips.some((k) => k.id === 'boxM' && /^Ordered \d of 7 cases: budget or reserve$/.test(k.why)));
  assert.ok(r.skips.some((k) => k.id === 'tape' && k.why === 'Not ordered: budget reached'));
  assert.ok(R.budgetUsedC(sim) <= R.budgetCapC(sim));
  // reserve: never below it
  sh.orders.length = 0; sh.auto.budget = 100000; sh.auto.reserve = Math.floor(sim.s.cash) - 20; const r2 = R.autoOrderRun(sim);
  if (r2.order) assert.ok(Math.round(sim.s.cash * 100) - R.commitmentsC(sh) >= sh.auto.reserve * 100); else assert.ok(r2.skips.some((k) => /cash reserve/.test(k.why)));
  assert.deepEqual(R.audit(sim), []);
});

await test('feedback: price refusals at or under market are not a limit; over market says by how much; sold-out days come from the closing check; kits over singles are flagged; fee shown in the log; display only', async () => {
  const sim = lot(); const sh = sim.s.shop; run(sim, 6 * MIN_PER_DAY);
  const d0 = sh.daily.at(-2); d0.lines.tape = { ...(d0.lines.tape || { q: 0, revC: 0, cogsC: 0, stock: 0, lostC: 0 }), price: 4, lostC: 2000 };
  sh.price.tape = R.refC(sim, 'tape'); let L = R.salesLimits(sim, 7); assert.ok(!L.some((x) => x.k === 'price' && x.id === 'tape'), 'at market: not a limit');
  sh.price.tape = Math.round(R.refC(sim, 'tape') * 1.15); L = R.salesLimits(sim, 7);
  const p = L.find((x) => x.k === 'price' && x.id === 'tape'); assert.ok(p); assert.match(p.text, /^Packing tape is 1[45]% over market \(\$\d+\.\d\d vs \$\d+\.\d\d\): \d+ shoppers? turned it down$/);
  const h = shopModalHtml({ shopTab: 'stock' }, sim, 'x'); assert.match(h, /\(\+1[45]% vs market\)/);
  // sold-out days: empty a displayed line and let the shop close
  for (const f of sh.fx) if (f.stock.lock) { sh.valC.lock -= Math.round(f.stock.lock * sh.valC.lock / Math.max(1, R.onHand(sh, 'lock'))); f.stock.lock = 0; }
  sh.back.lock = 0; sh.valC.lock = R.onHand(sh, 'lock') ? sh.valC.lock : 0; sh.tot.buyC = sh.tot.cogsC + R.inventoryC(sh); sh.auto.on = false; sh.orders.length = 0;
  const mod = sim.s.t % MIN_PER_DAY; run(sim, (OFFICE_HOURS[1] * 60 - mod + MIN_PER_DAY) % MIN_PER_DAY + 1);
  assert.equal(sh.daily.find((d) => d.day === sim.day).lines.lock.endOut, 1); L = R.salesLimits(sim, 7);
  const out = L.find((x) => x.k === 'out' && x.id === 'lock'); assert.ok(out); const nOut = sh.daily.filter((d) => d.day > sim.day - 7).reduce((a, d) => a + (d.lines.lock?.endOut || 0), 0); assert.ok(nOut >= 1); assert.match(out.text, new RegExp(`^Disc lock sold out on ${nOut} of 7 days`));
  { // evaluator finding: before the first delivery a line is not 'sold out'
    const f = makeScenario('ratereset', 12); run(f, 2 * MIN_PER_DAY); f.dispatch({ type: 'shop', op: 'setup' }); f.s.shop.auto.on = false;
    const m2 = f.s.t % MIN_PER_DAY; run(f, (OFFICE_HOURS[1] * 60 - m2 + MIN_PER_DAY) % MIN_PER_DAY + 1);
    assert.ok(!Object.values(f.s.shop.daily.at(-1).lines).some((x) => x.endOut), 'nothing delivered yet: no sold-out day');
  }
  sh.price.cover = Math.round(R.refC(sim, 'cover') * 0.8); L = R.salesLimits(sim, 7); assert.ok(L.some((x) => x.k === 'under' && /^Mattress \/ sofa cover is 20% under market .*margin given away$/.test(x.text)));
  sh.lastRun = { day: sim.day, order: null, skips: [{ id: 'boxS', why: 'Ordered 1 of 3 cases: no receiving space' }] }; L = R.salesLimits(sim, 7);
  assert.match(L[0].text, /^Small box: auto-buy could not fit a full order \(backroom \d+ of 12 case spaces used or held for deliveries(; most held by [^)]+\(\d+ days of stock\)|; most held by .+)?\)$/, 'space cut is a top limit');
  // a kit priced over its items singly
  const k = sh.kits[0]; sim.dispatch({ type: 'shop', op: 'kit', id: k.id, on: true, price: R.kitSinglesC(sim, sh, k.items) + 100 });
  L = R.salesLimits(sim, 7); assert.ok(L.some((x) => x.k === 'kit' && /^Studio kit costs more than its items singly/.test(x.text)));
  assert.match(shopModalHtml({ shopTab: 'deals' }, sim, 'x'), /Costs more than its items singly/);
  const before = J(sim.s); R.salesLimits(sim, 7); shopModalHtml({ shopTab: 'auto' }, sim, 'x'); assert.equal(J(sim.s), before, 'reading changes nothing');
  // the log shows the fee apart from the goods
  sim.s.cash += 5000; sh.auto.reserve = 0; sh.auto.budget = 100000; assert.equal(sim.dispatch({ type: 'shop', op: 'order', lines: { lock: 1 } }).ok, true);
  assert.match(sh.notes.at(-1).msg, /committed \(\$\d+\.\d\d goods \+ \$25\.00 delivery fee\)/);
  assert.deepEqual(R.audit(sim), []);
});

await test('second evaluation: space goes to one case per due line, then best sellers; a line due within a week joins only within 35 days of stock; restocking gaps are not sell-outs; sell-outs and under-market prices always show', async () => {
  { // receiving space shared by demand
    const sim = lot(); const sh = sim.s.shop; quiet(sim);
    history(sim, { boxM: 10, tape: 3, boxL: 0.2 }); for (const id of R.LINE_IDS) sh.auto.lines[id].on = ['boxM', 'tape'].includes(id);
    setStock(sim, 'boxL', 15 * 9); setStock(sim, 'boxM', 5); setStock(sim, 'tape', 0);
    const a = R.autoLineState(sim, 'boxM'), b = R.autoLineState(sim, 'tape'); assert.ok(a.due && b.due && b.cover < a.cover && a.want > 1 && b.want > 1);
    const r = R.autoOrderRun(sim); const o = sh.orders[0]; assert.ok(o, JSON.stringify(r.skips));
    assert.ok(o.lines.boxM >= 1 && o.lines.tape >= 1, 'every due line gets a case first');
    if (o.lines.tape > 1) assert.equal(o.lines.boxM, a.want, 'the best seller fills before the slower line grows');
    for (const id of ['boxM', 'tape']) if (o.lines[id] < R.autoLineState(sim, id).want + o.lines[id] && o.lines[id] < (id === 'boxM' ? a.want : b.want)) assert.ok(r.skips.some((k) => k.id === id && /^Ordered \d+ of \d+ cases: no receiving space$/.test(k.why)), id + ' cut is reported');
    sh.lastRun = { day: sim.day, skips: [{ id: 'tape', why: 'Ordered 1 of 2 cases: no receiving space' }] };
    const sp = R.salesLimits(sim, 7).find((x) => x.k === 'space'); assert.match(sp.text, /used or held for deliveries; most held by Large box 9 \(\d+ days of stock\)/);
    assert.deepEqual(R.audit(sim), []);
  }
  { // a line due within a week joins only while one case keeps it within 35 days
    const sim = lot(); const sh = sim.s.shop; quiet(sim); sh.auto.combine = true;
    history(sim, { boxM: 10, absorb: 0.6, lock: 1 }); for (const id of R.LINE_IDS) sh.auto.lines[id].on = ['boxM', 'absorb', 'lock'].includes(id);
    setStock(sim, 'boxM', 10); setStock(sim, 'absorb', 7); setStock(sim, 'lock', 8); // boxM 1 day; absorb 11.7 days (+24 = 51.7), lock 8 days (+12 = 20)
    assert.equal(R.autoLineState(sim, 'absorb').soon, true); assert.equal(R.autoLineState(sim, 'lock').soon, true);
    R.autoOrderRun(sim); const o = sh.orders[0]; assert.ok(o, 'shelf under 2 days: ordered at once');
    assert.equal(o.lines.absorb, undefined, 'absorber would pass 35 days: never added');
    for (const [id, cs] of Object.entries(o.lines)) if (id !== 'boxM') { const x = R.autoLineState(sim, id); assert.ok((R.onHand(sh, id) + cs * R.LINES[id].caseQty) / x.rate <= 35, id); }
  }
  { // restocking gap vs sell-out at the closing check; the summary always shows sell-outs and under-market prices
    const sim = lot(); const sh = sim.s.shop; run(sim, 4 * MIN_PER_DAY); sh.auto.on = false;
    const mod = sim.s.t % MIN_PER_DAY; run(sim, (OFFICE_HOURS[1] * 60 - mod + MIN_PER_DAY - 1) % MIN_PER_DAY);
    setStock(sim, 'boxM', 20);
    const gone = R.LINE_IDS.find((id) => id !== 'boxM' && R.displayedIn(sh, id) && sh.hist.some((x) => (x.recv?.[id] || 0) > 0)); assert.ok(gone); setStock(sim, gone, 0);
    run(sim, 1); const d = sh.daily.find((x) => x.day === sim.day);
    assert.equal(d.lines.boxM.endBack, 1); assert.ok(!d.lines.boxM.endOut, 'backroom stock: not sold out'); assert.equal(d.lines[gone].endOut, 1);
    let L = R.salesLimits(sim, 7); assert.ok(L.some((x) => x.k === 'restock' && /^Medium box display empty on 1 of 7 days with stock in the backroom \(restocking\)/.test(x.text)));
    d.lost2 = { parking: 40, wait: 40, closed: 40 }; sh.price.cover = Math.round(R.refC(sim, 'cover') * 0.8); L = R.salesLimits(sim, 7);
    assert.ok(L.findIndex((x) => x.k === 'out') >= 3 && L.findIndex((x) => x.k === 'under') >= 3, 'premise: both are outside the top three');
    const h = shopModalHtml({ shopTab: 'stock' }, sim, 'x'); assert.ok(h.includes(`${R.LINES[gone].name} sold out on 1 of 7 days`) && /What limited sales[^<]*<\/b>[^<]* sold out on 1 of 7 days/.test(h)); assert.match(h, /What limited sales[^<]*<\/b>[^<]*Mattress \/ sofa cover is 20% under market/); assert.match(h, /What limited sales[^<]*<\/b>[^<]*Medium box display empty/);
    assert.deepEqual(R.audit(sim), []);
  }
});

await test('third evaluation: demand counts from the first delivery in a new shop; no hold when stock would not last the hold and the delivery at the faster rate; a held order reports no cuts; the largest under-market gap shows', async () => {
  { // demand from the first delivery
    const sim = lot(); const sh = sim.s.shop; quiet(sim); history(sim, { tape: 4 }, 10);
    for (const d of sh.daily) if (d.day < sim.day - 6) d.lines.tape.q = 0; // the first 4 recorded days had no stock
    assert.equal(R.demandRate(sim, 'tape').rate, 24 / 10, 'no delivery on record: whole window');
    sh.hist.push({ id: 999, day: sim.day - 6, t: 0, auto: true, lines: { tape: 1 }, recv: { tape: 36 }, refused: {}, paidC: 0, goodsC: 0, feeC: 0, st: 'received' });
    assert.equal(R.demandRate(sim, 'tape').rate, 4, 'counted from the first delivery');
    sh.since = sim.day - 70; assert.equal(R.demandRate(sim, 'tape').days, 14, 'an established shop uses the full window');
  }
  { // hold at the faster rate, and a held order reports no cuts
    const sim = lot(); const sh = sim.s.shop; quiet(sim); sh.auto.combine = true;
    history(sim, { tape: 2 }); for (const d of sh.daily.slice(-7)) d.lines.tape.q = 5; // 14-day 3.5/day, 7-day 5/day
    for (const id of R.LINE_IDS) sh.auto.lines[id].on = id === 'tape';
    setStock(sim, 'tape', 14); // 4 days at 3.5, 2.8 days at 5
    let r = R.autoOrderRun(sim); assert.ok(r.order, 'under 3 days at the 7-day rate: ordered at once');
    sh.orders.length = 0; sh.auto.holdSince = null; setStock(sim, 'tape', 16); r = R.autoOrderRun(sim); // 3.2 days at 5
    assert.ok(!r.order && /^Waiting to combine: .*stock still lasts 3\+ days$/.test(r.skips.at(-1).why), r.skips.at(-1)?.why);
    assert.ok(!r.skips.some((k) => /^Ordered \d+ of/.test(k.why)), 'nothing ordered: no "Ordered N of M"');
  }
  { // under-market: the largest gap first
    const sim = lot(); const sh = sim.s.shop; run(sim, 3 * MIN_PER_DAY);
    const ds = R.LINE_IDS.filter((id) => R.displayedIn(sh, id)); assert.ok(ds.length >= 2);
    sh.price[ds[0]] = Math.round(R.refC(sim, ds[0]) * 0.88); sh.price[ds[1]] = Math.round(R.refC(sim, ds[1]) * 0.8);
    const L = R.salesLimits(sim, 7).filter((x) => x.k === 'under'); assert.equal(L[0].id, ds[1]);
    assert.match(shopModalHtml({ shopTab: 'stock' }, sim, 'x'), new RegExp(`What limited sales[^<]*</b>[^<]*${R.LINES[ds[1]].name.replace(/[/()]/g, '.')} is 20% under market`));
  }
});

await test('Auto-buy screen: each line says what it sells a day, its days of stock and the rule; mode and day settings are visible controls; the last run explains itself', async () => {
  const sim = lot(); run(sim, 8 * MIN_PER_DAY); const sh = sim.s.shop;
  const h = shopModalHtml({ shopTab: 'auto' }, sim, 'x');
  assert.match(h, /Reorder below \(days of stock\)/); assert.match(h, /Order up to \(days of stock\)/); assert.match(h, /aria-label="More days before reordering"/);
  for (const id of R.LINE_IDS) { const x = R.autoLineState(sim, id); assert.match(h, new RegExp(`data-auto-line="${id}"`)); if (x.mode === 'cover') assert.match(h, new RegExp(`${R.LINES[id].name.replace(/[/()]/g, '.')} · Days of stock`)); }
  assert.match(h, /Sells \d+\.\d\/day \(last \d+ days, incl\. wanted while sold out\)/); assert.match(h, /aria-label="Small box: use fixed cases"/);
  if (R.openingSpendC(sim)) assert.match(h, /Opening stock \(first 5 days\)/);
  assert.equal(sim.dispatch({ type: 'shop', op: 'auto', line: 'boxS', field: 'mode', v: 'fixed' }).ok, true);
  assert.match(shopModalHtml({ shopTab: 'auto' }, sim, 'x'), /Small box · Fixed cases[\s\S]*Point −/);
  assert.ok(sh.lastRun);
});

await test('60 days in three shops: every auto order is for lines due or due within a week, stock conserved, save/reload mid-run continues identically, Pause', async () => {
  for (const [id, seed] of [['ratereset', 41], ['chainnextdoor', 42], ['comeback', 43]]) {
    const sim = lot(id, seed); sim.s.policies.ownerChores = true; const sh = sim.s.shop; let checked = 0;
    for (let d = 0; d < 60; d++) {
      for (let m = 0; m < MIN_PER_DAY; m++) {
        const last = sh.n; const pre = {}; if ((sim.s.t + 1) % 60 === 0) for (const l of R.LINE_IDS) pre[l] = R.autoLineState(sim, l);
        step(sim);
        for (const o of sh.orders.filter((x) => x.id > last && x.auto)) for (const [l, cs] of Object.entries(o.lines)) {
          const x = pre[l]; if (!x || !x.learned || x.mode !== 'cover') continue; checked++;
          assert.ok(x.due || x.soon, `${id} day ${sim.day}: ${l} ordered with ${x.cover.toFixed(1)} days of stock`);
          assert.ok(cs <= Math.max(x.want, 1) || (x.pos + cs * R.LINES[l].caseQty) / x.rate <= R.RETAIL.cover.padMax, `${id}: ${l} ${cs} cases, wanted ${x.want}, past ${R.RETAIL.cover.padMax} days`);
        }
      }
      assert.deepEqual(R.audit(sim), [], `${id} day ${sim.day}`);
      if (d === 20) { const b = await reload(sim); assert.equal(J(b.s), J(sim.s)); for (let i = 0; i < 2 * MIN_PER_DAY; i++) { step(sim); step(b); } assert.equal(J(b.s), J(sim.s), `${id}: identical 2-day continuation`); }
    }
    assert.ok(checked > 0, `${id}: ${checked} learned order lines checked`);
  }
  const sim = lot(); sim.s.speed = 0; const t0 = sim.s.t; sim.dispatch({ type: 'shop', op: 'auto', key: 'coverMin', v: 8 }); assert.equal(sim.s.t, t0, 'Pause: settings take no time');
});

console.log(`ALL PASS: ${n} retail A6 groups; native headless only, rendered checks separate, physical Safari NOT TESTED`);
