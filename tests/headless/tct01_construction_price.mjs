// PX-02B-CT01 construction cost transparency: native checks on production methods (no browser).
// Optional argument: a checkout/export of the released base 1cc84cf, used to prove prices and charges are unchanged.
import assert from 'node:assert/strict';
import { Sim, newState } from '../../js/sim.js';
import { makeMaple } from '../../js/maple.js';
import { TOOLS, CLIMATE_COST_MULT } from '../../js/data.js';
import { UPGRADE } from '../../js/unitupgrades.js';
import { GATE_BUILD_PRICES } from '../../js/security.js';
import { UI } from '../../js/ui.js';
import { graduate } from './gradrun.mjs';
const BASE = process.argv[2] || null;
const Base = BASE ? await import(BASE + '/js/sim.js') : null;
let n = 0; const test = async (name, f) => { await f(); console.log('PASS ' + name); n++; };
const sum = (R) => (R.price || []).reduce((t, p) => t + p.amt, 0);
const clone = (sim) => new Sim(JSON.parse(JSON.stringify(sim.s)));
const capex = (sim, t0) => sim.s.ledger.filter((l) => l.cat === 'capex' && l.t >= t0 && l.i0 === undefined);
// Build through the real dispatcher and return what was charged (cash delta), the quote and the payable total.
function buildAndCharge(sim, a) {
  const R = sim.plan(a), pay = sim.payable(R, a), cash = sim.s.cash, L = sim.s.ledger.length;
  const r = sim.dispatch({ type: 'build', ...a });
  return { r, R, pay, charged: Math.round((cash - sim.s.cash) * 100) / 100, ledger: sim.s.ledger.slice(L).filter((l) => l.cat === 'capex') };
}

// ---- 1. Muse's reported total, reproduced through the real tutorial build of seven climate interior units.
const maple = makeMaple(3); const quotes = [];
const dispatch0 = maple.dispatch.bind(maple);
maple.dispatch = (a) => {
  if (a.type !== 'build') return dispatch0(a);
  const R = maple.plan(a), pay = maple.payable(R, a), cash = maple.s.cash, r = dispatch0(a);
  if (r.ok) quotes.push({ a, R, pay, charged: Math.round((cash - maple.s.cash) * 100) / 100 });
  return r;
};
await graduate(maple);
await test('tutorial: the seven climate Interior 5x5 units quote and charge exactly $2,183 = 7 × $231 + 35% climate premium ($566)', () => {
  const row = quotes.find((q) => q.a.tool === 'iu5x5' && q.a.climate && q.R.count === 7);
  assert.ok(row, 'the tutorial climate row was built');
  assert.equal(TOOLS.iu5x5.cost, 231); assert.equal(CLIMATE_COST_MULT, 1.35);
  assert.deepEqual(row.R.price.map((p) => [p.k, p.amt]), [['units', 1617], ['climate', 566]]);
  assert.equal(row.R.cost, 2183); assert.equal(row.pay.total, 2183); assert.equal(row.charged, 2183);
});
await test('tutorial: every build in the 20-beat tutorial charged exactly its itemised quote (lines add up to the total)', () => {
  assert.ok(quotes.length >= 8, 'builds seen: ' + quotes.length);
  for (const q of quotes) { assert.equal(sum(q.R), q.R.cost, q.R.label); assert.equal(q.charged, q.pay.total, q.R.label); }
});

// ---- 2. Every priced tool family itemises to exactly the native total, and the total equals the released planner.
const post = maple; post.dispatch = dispatch0; // graduated Maple: buildings, hallways, HVAC, equipment enabled
function findRow(sim, tool, n, opts = {}) {
  const T = TOOLS[tool], s = sim.s, p = s.parcel, sz = { w: +T.size.split('x')[0] / 5, d: +T.size.split('x')[1] / 5 };
  for (let f = 0; f < (T.access === 'interior' ? sim.s.hall.length : 1); f++) for (let y = p.y0; y <= p.y1; y++) for (let x = p.x0; x <= p.x1; x++) for (const ax of [1, 0]) {
    const a = { tool, a: { x, y }, b: ax ? { x: x + (n - 1) * sz.w, y } : { x, y: y + (n - 1) * sz.w }, f, climate: !!opts.climate, ...opts.extra };
    const R = sim.plan(a); if (R.status !== 'invalid' && R.count === n) return a;
  }
  return null;
}
const samples = [];
for (const [tool, k, o] of [['du5x5', 2, {}], ['du10x20', 1, {}], ['iu5x5', 2, {}], ['iu5x5', 2, { climate: true }], ['iu5x10', 1, { climate: true }],
  ['du5x10', 2, { extra: { lighting: 'both', outsideCameras: true } }], ['iu5x5', 2, { climate: true, extra: { lighting: 'interior' } }]]) {
  const a = findRow(post, tool, k, o); if (a) samples.push(a); else if (process.env.CTDBG) console.log("no placement", tool, k, JSON.stringify(o));
}
await test('units: base, climate premium and selected equipment are separate lines that add up to the native quote', () => {
  assert.ok(samples.length >= 6, 'unit samples found: ' + samples.length);
  let sawEquip = false, sawClimate = false;
  for (const a of samples) {
    const R = post.plan(a), T = TOOLS[a.tool];
    assert.equal(sum(R), R.cost, a.tool);
    assert.deepEqual(R.price[0], { k: 'units', n: R.count, each: T.cost, amt: T.cost * R.count });
    const cl = R.price.find((p) => p.k === 'climate'); if (a.climate) { sawClimate = true; assert.equal(cl.amt, Math.round(T.cost * CLIMATE_COST_MULT * R.count) - T.cost * R.count); } else assert.equal(cl, undefined);
    for (const p of R.price.filter((p) => p.k === 'equip')) { sawEquip = true; assert.equal(p.each, UPGRADE[p.type].build); assert.equal(p.amt, p.n * p.each); }
    assert.equal(R.price.filter((p) => p.k === 'equip').reduce((t, p) => t + p.amt, 0), R.upgrades?.cost || 0);
  }
  assert.ok(sawEquip && sawClimate);
});
// Sandbox lot for site-scale tools: shells by floor count, office sizes, gates by width, paving.
const sb = new Sim(newState({ mode: 'sandbox', unified: true, seed: 5 })); sb.s.cash = 1e7;
const P = sb.s.parcel;
const siteSamples = [
  { tool: 'aisle', a: { x: P.x0 + 2, y: P.y0 + 2 }, b: { x: P.x0 + 6, y: P.y0 + 2 } },
  { tool: 'walk', a: { x: P.x0 + 2, y: P.y0 + 4 }, b: { x: P.x0 + 4, y: P.y0 + 5 } },
  ...[1, 2, 3, 5].map((fl) => ({ tool: fl === 1 ? 'shell1' : 'shell2', a: { x: P.x0 + 8, y: P.y0 + 8 }, b: { x: P.x0 + 13, y: P.y0 + 12 }, shellFloors: fl === 1 ? undefined : fl })),
];
await test('site tools: paving per cell, building shells by floor count, each itemised to the native total', () => {
  let floorsLine = 0;
  for (const a of siteSamples) {
    const R = sb.plan(a); assert.notEqual(R.status, 'invalid', a.tool + ' ' + R.reasons?.[0]); assert.equal(sum(R), R.cost, a.tool);
    const T = TOOLS[a.tool]; assert.equal(R.price[0].each, T.costPerCell);
    const fl = R.price.find((p) => p.k === 'floors'); if (fl) { floorsLine++; assert.equal(fl.each, 26 * (a.shellFloors - T.floors)); }
  }
  assert.equal(floorsLine, 2, '3- and 5-floor shells show the extra-floor line; 1 and 2 floors do not');
});
await test('offices by size and gates by width: one labelled line equal to the native price', () => {
  const office = { tool: 'office', a: { x: P.x0 + 3, y: P.y1 - 6 }, b: { x: P.x0 + 3, y: P.y1 - 6 }, dir: [0, 1] };
  let saw = 0;
  for (const fp of [null, { w: 5, h: 4 }, { w: 8, h: 5 }, { w: 3, h: 4 }]) {
    const R = sb.plan({ ...office, ...(fp ? { officeFootprint: { ...fp } } : {}) }); if (R.status === 'invalid') continue; saw++;
    assert.equal(R.price.length, 1); assert.equal(R.price[0].k, 'office'); assert.equal(R.price[0].amt, R.cost);
    if (fp && sb.s.secure) assert.equal(R.cost, Math.round(TOOLS.office.cost * fp.w * fp.h / 20));
  }
  assert.ok(saw >= 1, 'an office quote was produced');
  assert.deepEqual(GATE_BUILD_PRICES, { 10: 3500, 15: 4500, 30: 8000 });
  for (const [lanes, feet] of [['two-way', 10], ['two-way', 15], ['split', 30]]) {
    const R = sb.plan({ tool: 'gate', a: { x: P.x0 + 2, y: P.y1 }, b: { x: P.x0 + 2, y: P.y1 }, lanes, gateFeet: feet });
    assert.notEqual(R.status, 'invalid', feet + ' ft ' + R.reasons?.[0]); assert.deepEqual(R.price, [{ k: 'gate', feet, amt: GATE_BUILD_PRICES[feet] }]); assert.equal(R.cost, GATE_BUILD_PRICES[feet]);
  }
});

// ---- 3. Rush and creative: what Confirm charges is sim.payable(), unchanged from the released arithmetic.
await test('rush: the review total (quote + 25% premium) is exactly what Confirm charges; without tier 2 there is no premium', () => {
  for (const tier of [1, 2]) {
    const sim = clone(post); sim.s.coTier = tier; const a = { ...samples[0], rush: true };
    const { r, R, pay, charged } = buildAndCharge(sim, a); assert.equal(r.ok, true, r.msg);
    assert.equal(pay.rush, tier >= 2); assert.equal(pay.total, tier >= 2 ? Math.round(R.cost * 1.25) : R.cost); assert.equal(charged, pay.total);
    assert.equal(sim.s.orders.at(-1).cost, pay.total);
  }
});
await test('creative mode: the review says payable $0 and Confirm charges nothing', () => {
  const sim = clone(post); sim.s.creative = true; const { r, pay, charged } = buildAndCharge(sim, { ...samples[1] });
  assert.equal(r.ok, true); assert.equal(pay.charged, 0); assert.equal(charged, 0);
});
await test('cancel and undo refunds are unchanged: full refund within 30 minutes, 60% of the unbuilt share later', () => {
  const sim = clone(post); sim.s.coTier = 2; const { r, pay } = buildAndCharge(sim, { ...samples[2], rush: true }); assert.equal(r.ok, true);
  const cash = sim.s.cash, u = sim.dispatch({ type: 'cancelOrder', id: r.order }); assert.equal(u.ok, true); assert.equal(u.refund, pay.total); assert.equal(sim.s.cash - cash, pay.total);
  const s2 = clone(post); const b = buildAndCharge(s2, { ...samples[3] }); for (let i = 0; i < 90; i++) s2.step();
  const ord = s2.s.orders.find((o) => o.id === b.r.order); const want = Math.round(ord.cost * (1 - ord.prog) * 0.6), c2 = s2.s.cash;
  const r2 = s2.dispatch({ type: 'cancelOrder', id: ord.id }); assert.equal(r2.refund, want); assert.equal(Math.round((s2.s.cash - c2) * 100) / 100, want);
});
await test('saved state: a reloaded game gives the same itemised quote and payable total', () => {
  for (const a of samples) { const R = post.plan(a), R2 = clone(post).plan(a); assert.deepEqual(R2.price, R.price); assert.equal(R2.cost, R.cost); }
});

// ---- 4. Display: the review table shows the native lines and the exact total; running costs are separate.
await test('review table: labelled base price, quantity and subtotal, climate premium, equipment, rush, total and separate running costs', () => {
  const ui = Object.create(UI.prototype); ui.g = { sim: post };
  const a = samples.find((x) => x.climate && x.lighting === 'interior') || samples.find((x) => x.climate);
  const R0 = post.plan(a), pay = post.payable(R0, { rush: true }); const R = { ...R0, cost: Math.round(R0.cost * 1.25), rushPremium: Math.round(R0.cost * 1.25) - R0.cost };
  const h = ui.priceHtml(R, { daily: 1, isUnit: true });
  assert.match(h, new RegExp(`${R0.count} × ${TOOLS[a.tool].name}`)); assert.match(h, /base each/); assert.match(h, /Climate construction premium/); assert.match(h, /\+35% of the unit base price/);
  assert.match(h, /Rush contractors/); assert.match(h, new RegExp('Total payable on Confirm</th><td>\\$' + R.cost.toLocaleString()));
  assert.match(h, /Running costs, not part of this charge/);
  assert.equal(pay.rush, false, 'tier 1: payable() adds no rush premium');
  // A line set that does not reconcile is never shown: only the native total remains.
  const bad = { ...R0, price: [{ k: 'units', n: 1, each: 1, amt: 1 }] }; assert.deepEqual(ui.priceLines(bad), [[R0.label, '', R0.cost]]);
});

// ---- 5. Released prices unchanged: identical states quote and charge the same in 1cc84cf.
await test('released base: every sampled quote and every charge is identical to 1cc84cf' + (Base ? '' : ' (SKIPPED: no base path given)'), () => {
  if (!Base) return;
  const extra = [{ tool: 'gate', a: { x: P.x0 + 2, y: P.y1 }, b: { x: P.x0 + 2, y: P.y1 }, lanes: 'split', gateFeet: 30 },
    { tool: 'office', a: { x: P.x0 + 3, y: P.y1 - 6 }, b: { x: P.x0 + 3, y: P.y1 - 6 }, dir: [0, 1], officeFootprint: { w: 8, h: 5 } }];
  for (const a of [...samples, ...[...siteSamples, ...extra].map((x) => ({ ...x, _sb: 1 }))]) {
    const src = a._sb ? sb : post, A = { ...a }; delete A._sb;
    const mine = new Sim(JSON.parse(JSON.stringify(src.s))), base = new Base.Sim(JSON.parse(JSON.stringify(src.s)));
    assert.equal(mine.plan(A).cost, base.plan(A).cost, A.tool);
    for (const rush of [false, true]) {
      const m = new Sim(JSON.parse(JSON.stringify(src.s))), b = new Base.Sim(JSON.parse(JSON.stringify(src.s))); m.s.coTier = b.s.coTier = 2;
      const cm = m.s.cash, cb = b.s.cash; const rm = m.dispatch({ type: 'build', ...A, rush }), rb = b.dispatch({ type: 'build', ...A, rush });
      assert.equal(rm.ok, rb.ok); assert.equal(cm - m.s.cash, cb - b.s.cash, A.tool + ' rush ' + rush);
    }
  }
});
console.log(`ALL PASS: ${n} CT-01 construction price checks`);
