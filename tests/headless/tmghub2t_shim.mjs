// MG-HUB-2T: proves the legacy shim mg01_lease_start_shim.mjs (used by 13 historical byte-identity tests) removes ONLY the new lease-start field.
// usage: node tests/headless/tmghub2t_shim.mjs <export of master df40703, the parent without the lease-start field>
import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
import './mg0789_maint_shim.mjs'; // MG-HUB-4: this comparison predates MG-07/08/09 maintenance; only those changes are switched off (proof: tmghub4_shim; feature: tmghub4_maint)
import assert from 'node:assert/strict';
import { Sim } from '../../js/sim.js';
import { makeMaple } from '../../js/maple.js';
import { withoutLeaseStart } from './mg01_lease_start_shim.mjs';
const PARENT = process.argv[2]; assert.ok(PARENT, 'usage: node tests/headless/tmghub2t_shim.mjs <export of master df40703>');
const P = await import(PARENT + '/js/maple.js');
let passes = 0; const test = (label, fn) => { fn(); passes++; console.log('PASS', label); };
const diffs = (x, y, p, out) => { if (JSON.stringify(x) === JSON.stringify(y)) return out; if (x && y && typeof x === 'object' && typeof y === 'object' && Array.isArray(x) === Array.isArray(y)) { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) diffs(x[k], y[k], p + '.' + k, out); return out; } out.push(p); return out; };
// identical scripted play on both builds: 60 days, Owner clears make-ready jobs, a Porter is hired, and one lease is auctioned on day 5 (an auction close must never carry the field)
function run(mk, seed, variant) {
  const sim = mk(seed); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null; sim.s.speed = 1;
  const end = sim.s.t + 60 * 1440; let last = sim.day, auctioned = false;
  while (sim.s.t < end) { sim.step(); sim.events.length = 0; if (sim.day !== last) { last = sim.day;
    if (sim.day === 3 && variant === 'porter') sim.dispatch({ type: 'hire', role: 'porter' });
    if (sim.day === 5 && !auctioned) { const L = Object.values(sim.s.leases).find((L) => sim.s.objects[L.unit]); sim.endLease(L, 'auction'); auctioned = true; }
    for (const t of sim.s.tasks.filter((t) => t.type === 'makeready' && !t.assigned).slice(0, 2)) sim.dispatch({ type: 'ownerTask', task: t.id }); } }
  return sim.s;
}
const SC = [[17, 'owner'], [5150, 'porter'], [23, 'owner']];
const parent = SC.map(([sd, v]) => JSON.parse(JSON.stringify(run(P.makeMaple, sd, v))));
test('shim off: the ONLY differences from df40703 are events[].start on non-auction lease_closed records (and every such record differs)', () => {
  let startDiffs = 0, closes = 0, nonAuction = 0;
  SC.forEach(([sd, v], i) => {
    const cur = JSON.parse(JSON.stringify(run(makeMaple, sd, v))), out = diffs(cur, parent[i], 's', []);
    for (const p of out) { assert.match(p, /^s\.customerAccounts\.[^.]+\.events\.\d+\.start$/, 'unexpected difference: ' + p); const m = p.match(/^s\.customerAccounts\.([^.]+)\.events\.(\d+)\.start$/), e = cur.customerAccounts[m[1]].events[+m[2]]; assert.equal(e.kind, 'lease_closed'); assert.match(e.note, /\(moveout\)$/, 'only a move-out close carries it'); assert.equal(parent[i].customerAccounts[m[1]].events[+m[2]].start, undefined); startDiffs++; }
    for (const a of Object.values(cur.customerAccounts)) for (const e of a.events) if (e.kind === 'lease_closed') { closes++; if (/\(auction\)$/.test(e.note)) assert.equal('start' in e, false, 'an auction close never carries the field'); else { nonAuction++; assert.equal(Number.isInteger(e.start), true); } }
  });
  assert.ok(startDiffs > 0 && startDiffs === nonAuction, 'every non-auction close differs by the field, and there were real move-out closes');
  console.log('  (move-out closes differing only by start: ' + startDiffs + '; lease_closed records seen: ' + closes + ')');
});
test('shim on: the full state is byte-identical to df40703 (the shim is a no-op against parent output apart from that one field)', () => {
  const restore = withoutLeaseStart(Sim);
  try { SC.forEach(([sd, v], i) => assert.equal(JSON.stringify(run(makeMaple, sd, v)), JSON.stringify(parent[i]), 'seed ' + sd)); } finally { restore(); }
});
test('shim on vs off: removing the field after the fact from the unshimmed state gives exactly the shimmed state; the shim touches nothing else', () => {
  SC.forEach(([sd, v]) => {
    const off = JSON.parse(JSON.stringify(run(makeMaple, sd, v))); for (const a of Object.values(off.customerAccounts)) for (const e of a.events) if (e.kind === 'lease_closed') delete e.start;
    const restore = withoutLeaseStart(Sim); let on; try { on = JSON.parse(JSON.stringify(run(makeMaple, sd, v))); } finally { restore(); }
    assert.equal(JSON.stringify(on), JSON.stringify(off));
  });
});
test('the shim restores the real endLease when removed, and returns the original result', () => {
  const orig = Sim.prototype.endLease, restore = withoutLeaseStart(Sim); assert.notEqual(Sim.prototype.endLease, orig); restore(); assert.equal(Sim.prototype.endLease, orig);
});
console.log('ALL PASS: ' + passes + ' MG-HUB-2T shim scope checks');
