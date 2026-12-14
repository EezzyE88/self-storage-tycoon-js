// MG-HUB-5R3 carry-over of every assertion in the inherited R1 (tests/headless/tmghub5r1_leasing.mjs, cc19ca2) and R2
// (tests/headless/tmghub5r2_leasing.mjs, 373cbe2) leasing tests, one-to-one (R1.1-R1.5, R2.1-R2.6), re-expressed against the
// corrected leasing API (leasingconsult.js + Sim.leaseChance / decideConsultLease). Only R1.4's "consulted prospect is not
// counted" contradicts verified R2 behavior (every genuine prospect counted exactly once) and follows R2. Same fixture as
// tmghub5r3_leasing (real Sandbox / Business / Starter property, varied ready inventory, a prospect visit scheduled normally).
import assert from 'node:assert/strict';
import { catalogueStarter } from '../../js/fo1catalogue.js';
import { sbDefaults } from '../../js/scenarios.js';
import { deriveNeeds, candidateUnits, consultationBenefit, suitability, revalidateUnit, CONSULT_BENEFIT } from '../../js/leasingconsult.js';
let passes = 0;
const test = (label, fn) => { fn(); passes++; console.log('PASS', label); };
function game() { const sim = catalogueStarter({ ...sbDefaults('business'), start: 'starter' }); sim.s.speed = 0; return sim; }
function ready(sim, u, size, env) { if (u.lease) sim.endLease(sim.s.leases[u.lease], 'test'); sim.s.tasks = sim.s.tasks.filter((t) => t.obj !== u.id); sim.s.visits = sim.s.visits.filter((v) => v.unit !== u.id); u.lease = null; u.commercial = 'ready'; u.blocked = false; if (size) u.size = size; if (env) u.env = env; return u; }
function stock(sim) { const us = sim.objs('unit').filter((u) => u.cstate === 'operating' && (u.f || 0) === 0).sort((a, b) => a.id - b.id);
  return { a: ready(sim, us[0], '10x10', 'std'), b: ready(sim, us[1], '10x10', 'std'), big: ready(sim, us[2], '10x20', 'std'), small: ready(sim, us[3], '5x10', 'std'), tiny: ready(sim, us[4], '5x5', 'std'), clim: ready(sim, us[5], '10x10', 'climate') }; }
function prospect(sim, size = '10x10', climate = false) { sim.schedule({ kind: 'prospect', size, climate, ad: null }, sim.s.t + 1); const before = new Set(sim.s.agents.map((a) => a.id));
  for (let i = 0; i < 900; i++) { sim.step(); const a = sim.s.agents.find((x) => !before.has(x.id) && x.vt === 'prospect' && x.st === 'office'); if (a) return a; } throw new Error('fixture: no prospect reached the counter'); }
function setup(size, climate) { const sim = game(); sim.s.t = 2 * 1440 + 10 * 60; const inv = stock(sim); const ag = prospect(sim, size, climate); return { sim, inv, ag }; }
function consultTo(sim, ag, unit) { const r = sim.dispatch({ type: 'leaseStart', ag: ag.id }); assert.ok(r.ok, r.msg); const a = (type) => sim.dispatch({ type, ag: ag.id, token: r.token, unit }); assert.ok(a('leaseTour').ok); assert.ok(a('leaseQuote').ok); return () => sim.dispatch({ type: 'leaseFinish', ag: ag.id, token: r.token }); }
const kinds = (opts) => new Set(opts.map((o) => (o.fit.exact ? 'exact' : o.fit.roomy ? 'larger' : o.fit.cramped ? 'smaller' : 'near')));

test('R1.1 needs and size comparisons are stable and meaningful (need 10x10 kept; exact, larger and smaller options offered)', () => {
  const needs = deriveNeeds({ size: '10x10', climate: false }); assert.equal(needs.size, '10x10');
  const { sim } = setup(); const before = JSON.stringify(needs); const opts = candidateUnits(sim, needs);
  assert.ok(Array.isArray(opts)); const k = kinds(opts); assert.ok(k.has('exact') && k.has('larger') && k.has('smaller')); assert.equal(JSON.stringify(needs), before);
});
test('R1.2 consultation benefit is modest and fit-bound (good fit <= 0.06, tight <= 0.02, good > tight)', () => {
  const N = deriveNeeds({ size: '10x10' });
  const good = consultationBenefit(suitability(N, { size: '10x10', env: 'std' })), tight = consultationBenefit(suitability(N, { size: '5x10', env: 'std' }));
  assert.ok(good <= 0.06); assert.ok(tight <= 0.02); assert.ok(good > tight); assert.equal(good, CONSULT_BENEFIT.exact);
});
test('R1.3 revalidate rejects unavailable or leased units (ready ok; leased -> leased)', () => {
  const { sim, inv } = setup(); assert.equal(revalidateUnit(sim, inv.a.id, deriveNeeds({ size: '10x10' })).ok, true);
  inv.a.lease = 999; const bad = revalidateUnit(sim, inv.a.id, deriveNeeds({ size: '10x10' })); assert.equal(bad.ok, false); assert.equal(bad.reason, 'leased');
});
test('R1.4 recommended path uses economic scoring, not a fixed high probability; prospect counted exactly once (R2 rule)', () => {
  const { sim, inv, ag } = setup(); const fin = consultTo(sim, ag, inv.a.id); const P0 = sim.s.today.prospects;
  const p = Math.min(0.97, sim.leaseChance(inv.a, { size: ag.size, climate: ag.climate, keen: ag.keen }, false) + CONSULT_BENEFIT.exact);
  assert.ok(p < 0.97, 'not a fixed high probability: ' + p);
  const keep = sim.rnd; sim.rnd = () => p + 1e-9; const r = fin(); sim.rnd = keep; assert.ok(r.ok && !r.signed, 'a draw above the economic score does not sign');
  assert.equal(sim.s.today.prospects, P0 + 1);
});
test('R1.5 normal (non-consulted) decideLease still increments prospects', () => {
  const sim = game(); stock(sim); const before = sim.s.today.prospects || 0; sim.decideLease({ size: '10x10', climate: false }, null); assert.equal(sim.s.today.prospects, before + 1);
});
test('R2.1 every genuine prospect counted exactly once', () => {
  const sim = game(); stock(sim); const before = sim.s.today.prospects || 0;
  sim.decideLease({ size: '10x10', climate: false }, null); assert.equal(sim.s.today.prospects, before + 1);
  sim.decideLease({ size: '5x10', climate: true }, null); assert.equal(sim.s.today.prospects, before + 2);
});
test('R2.2 failed recommendation does not trigger a second conversion attempt (one draw; no lease; lost once)', () => {
  const { sim, inv, ag } = setup(); const fin = consultTo(sim, ag, inv.a.id);
  const L0 = Object.keys(sim.s.leases).length, lost0 = sim.s.today.lost || 0; let draws = 0; const keep = sim.rnd; sim.rnd = () => { draws++; return 0.999; };
  const r = fin(); sim.rnd = keep; assert.ok(r.ok && !r.signed); assert.equal(Object.keys(sim.s.leases).length, L0); assert.equal(sim.s.today.lost, lost0 + 1);
  assert.ok(draws <= 2, 'one conversion draw (plus at most the shared loss-reason draw): ' + draws);
  for (let i = 0; i < 200; i++) sim.step(); assert.equal(Object.keys(sim.s.leases).length, L0);
});
test('R2.3 original needs preserved separately from recommended inventory', () => {
  const needs = deriveNeeds({ size: '10x10', climate: false }); const { sim, inv, ag } = setup(); candidateUnits(sim, needs);
  assert.equal(needs.size, '10x10'); assert.equal(needs.climate, false);
  const fin = consultTo(sim, ag, inv.big.id); const keep = sim.rnd; sim.rnd = () => 0; const r = fin(); sim.rnd = keep; assert.ok(r.signed);
  assert.equal(ag.size, '10x10', 'the customer request is not overwritten by the signed 10x20');
});
test('R2.4 revalidate checks availability and suitability before settlement (ready ok; leased; occupied)', () => {
  const { sim, inv } = setup(); const N = deriveNeeds({ size: '10x10' });
  assert.equal(revalidateUnit(sim, inv.a.id, N).ok, true);
  inv.a.lease = 123; assert.equal(revalidateUnit(sim, inv.a.id, N).reason, 'leased');
  inv.a.lease = null; inv.a.commercial = 'occupied'; assert.equal(revalidateUnit(sim, inv.a.id, N).ok, false);
  inv.a.commercial = 'ready'; assert.equal(revalidateUnit(sim, inv.tiny.id, N).reason, 'tooSmall');
});
test('R2.5 size comparisons include larger and smaller when inventory allows', () => {
  const { sim } = setup(); const k = kinds(candidateUnits(sim, deriveNeeds({ size: '10x10', climate: false }))); assert.ok(k.has('larger') && k.has('smaller'));
});
test('R2.6 consultation benefit remains modest', () => {
  assert.ok(CONSULT_BENEFIT.exact <= 0.06); assert.ok(CONSULT_BENEFIT.cramped < CONSULT_BENEFIT.exact);
});
console.log('ALL PASS: ' + passes + ' MG-HUB-5R3 R1/R2 carry-over groups');
