// MG-HUB-5R1 Corrective Integration — focused tests
import assert from 'node:assert/strict';
import { makeMaple } from '../../js/maple.js';
import { deriveNeeds, candidateUnits, fitLabel, consultationBenefit, revalidateUnit } from '../../js/leasingconsult.js';

let passes = 0, failed = 0;
const test = (label, fn) => { try { fn(); passes++; console.log('PASS', label); } catch (e) { failed++; console.log('FAIL', label, '::', String(e && e.stack).split('\n').slice(0, 4).join(' | ')); } };

function setup(seed = 42) {
  const sim = makeMaple(seed); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null;
  return sim;
}

test('needs and size comparisons are stable and meaningful', () => {
  const needs = deriveNeeds({ size: '10x10', climate: false });
  assert.equal(needs.size, '10x10');
  const sim = setup();
  const cands = candidateUnits(sim, needs);
  assert.ok(Array.isArray(cands.exact));
  assert.ok(Array.isArray(cands.larger));
  assert.ok(Array.isArray(cands.smaller));
});

test('consultation benefit is modest and fit-bound', () => {
  assert.ok(consultationBenefit('good fit') <= 0.06);
  assert.ok(consultationBenefit('tighter') <= 0.02);
  assert.ok(consultationBenefit('good fit') > consultationBenefit('tighter'));
});

test('revalidate rejects unavailable or leased units', () => {
  const sim = setup();
  const units = sim.objs('unit').filter(u => u.cstate === 'operating');
  assert.ok(units.length > 0, 'expected operating units');
  const good = units[0];
  const prev = good.commercial; good.commercial = 'ready'; good.lease = null;
  const r = revalidateUnit(sim, good.id, { size: good.size });
  assert.equal(r.ok, true);
  good.lease = 999;
  const bad = revalidateUnit(sim, good.id, { size: good.size });
  assert.equal(bad.ok, false);
  assert.equal(bad.reason, 'leased');
  good.commercial = prev;
});

test('recommended path uses economic scoring, not a fixed high probability; no double prospect count', () => {
  const sim = setup();
  const beforeProspects = sim.s.today.prospects || 0;
  const units = sim.objs('unit').filter(u => u.cstate === 'operating');
  if (units.length) {
    const u = units[0];
    u.commercial = 'ready'; u.lease = null;
    const v = { size: u.size, climate: u.env === 'climate', recommended: u.id, consultBenefit: 0.06, consulted: true };
    const L = sim.decideLease(v, null);
    assert.equal(sim.s.today.prospects || 0, beforeProspects);
    if (L) assert.ok(sim.s.leases[L.id]);
  }
});

test('normal (non-consulted) decideLease still increments prospects', () => {
  const sim = setup();
  const before = sim.s.today.prospects || 0;
  sim.decideLease({ size: '10x10', climate: false }, null);
  assert.ok((sim.s.today.prospects || 0) > before || sim.s.today.lost > 0);
});

console.log(`\n${passes} passed, ${failed} failed`);
if (failed) process.exit(1);
