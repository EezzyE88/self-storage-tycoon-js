// MG-HUB-5R2 Leasing Integrity & Completion — behavioral assertions
import assert from 'node:assert/strict';
import { makeMaple } from '../../js/maple.js';
import { deriveNeeds, candidateUnits, fitLabel, consultationBenefit, revalidateUnit } from '../../js/leasingconsult.js';

let passes = 0, failed = 0;
const test = (label, fn) => { try { fn(); passes++; console.log('PASS', label); } catch (e) { failed++; console.log('FAIL', label, '::', String(e && e.stack).split('\n').slice(0, 4).join(' | ')); } };

function setup(seed = 42) {
  const sim = makeMaple(seed); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null;
  sim.s.today = sim.s.today || { prospects: 0, lost: 0 };
  return sim;
}

test('every genuine prospect counted exactly once', () => {
  const sim = setup();
  const before = sim.s.today.prospects || 0;
  sim.decideLease({ size: '10x10', climate: false }, null);
  assert.equal(sim.s.today.prospects, before + 1);
  sim.decideLease({ size: '5x10', climate: true }, null);
  assert.equal(sim.s.today.prospects, before + 2);
});

test('failed recommendation does not trigger a second conversion attempt', () => {
  const sim = setup();
  const units = sim.objs('unit').filter(u => u.cstate === 'operating');
  assert.ok(units.length);
  const u = units[0];
  u.commercial = 'ready'; u.lease = null;
  const beforeLeases = Object.keys(sim.s.leases).length;
  const beforeLost = sim.s.today.lost || 0;
  const v = { size: u.size, climate: u.env === 'climate', recommended: u.id, consultBenefit: 0.06 };
  const L = sim.decideLease(v, null);
  const afterLeases = Object.keys(sim.s.leases).length;
  if (L) {
    assert.equal(afterLeases, beforeLeases + 1);
  } else {
    assert.equal(afterLeases, beforeLeases);
    assert.ok((sim.s.today.lost || 0) > beforeLost);
  }
});

test('original needs preserved separately from recommended inventory', () => {
  const needs = deriveNeeds({ size: '10x10', climate: false });
  assert.equal(needs.size, '10x10');
  const sim = setup();
  candidateUnits(sim, needs);
  assert.equal(needs.size, '10x10');
  assert.equal(needs.climate, false);
});

test('revalidate checks availability and suitability before settlement', () => {
  const sim = setup();
  const units = sim.objs('unit').filter(u => u.cstate === 'operating');
  const u = units[0];
  u.commercial = 'ready'; u.lease = null;
  const r = revalidateUnit(sim, u.id, { size: u.size });
  assert.equal(r.ok, true);
  u.lease = 123;
  const leased = revalidateUnit(sim, u.id, { size: u.size });
  assert.equal(leased.ok, false);
  assert.equal(leased.reason, 'leased');
  u.lease = null; u.commercial = 'occupied';
  const unavail = revalidateUnit(sim, u.id, { size: u.size });
  assert.equal(unavail.ok, false);
});

test('size comparisons include larger and smaller when inventory allows', () => {
  const sim = setup();
  const needs = deriveNeeds({ size: '10x10', climate: false });
  const cands = candidateUnits(sim, needs);
  assert.ok(Array.isArray(cands.exact) && Array.isArray(cands.larger) && Array.isArray(cands.smaller));
});

test('consultation benefit remains modest', () => {
  assert.ok(consultationBenefit('good fit') <= 0.06);
  assert.ok(consultationBenefit('tighter') < consultationBenefit('good fit'));
});

console.log(`\n${passes} passed, ${failed} failed`);
if (failed) process.exit(1);
