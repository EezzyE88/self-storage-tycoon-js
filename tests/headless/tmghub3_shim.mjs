// MG-HUB-3: proves the legacy shim mg02_lostkey_shim.mjs (imported by 26 historical byte-identity / fixed-trajectory tests) switches off
// ONLY lost-key generation, and that MG-02 changes nothing before the first lost-key report.
// usage: node tests/headless/tmghub3_shim.mjs <export of master 07a62bb, the parent without MG-02>
import assert from 'node:assert/strict';
import { makeMaple } from '../../js/maple.js';
import { catalogueStarter } from '../../js/fo1catalogue.js';
import { sbDefaults } from '../../js/scenarios.js';
import { LOSTKEY } from '../../js/lostkey.js';
import { withoutLostKeys } from './mg02_lostkey_shim.mjs';
import './mg0789_maint_shim.mjs'; // MG-HUB-4: this comparison predates MG-07/08/09 maintenance; only those changes are switched off (proof: tmghub4_shim; feature: tmghub4_maint)
const PARENT = process.argv[2]; assert.ok(PARENT, 'usage: node tests/headless/tmghub3_shim.mjs <export of master 07a62bb>');
const P = { maple: await import(PARENT + '/js/maple.js'), cat: await import(PARENT + '/js/fo1catalogue.js'), sc: await import(PARENT + '/js/scenarios.js') };
assert.equal(LOSTKEY.on, false, 'importing the shim switches generation off'); LOSTKEY.on = true;
let passes = 0; const test = (label, fn) => { fn(); passes++; console.log('PASS', label); };
const mk = {
  maple: (b, seed) => (b === 'parent' ? P.maple.makeMaple : makeMaple)(seed),
  starter: (b) => (b === 'parent' ? P.cat.catalogueStarter : catalogueStarter)({ ...(b === 'parent' ? P.sc.sbDefaults : sbDefaults)('business'), start: 'starter' }),
};
// identical scripted play on both builds; requests are answered with their default; Owner clears make-ready jobs; a Porter on day 3 for 'porter'
function play(sim, variant) {
  sim.events.length = 0;
  for (const c of [...sim.s.convos]) if (!c.staffHandling) sim.dispatch({ type: 'convo', id: c.id, i: String(c.key).startsWith('lk') ? 0 : (c.def ?? c.auto ?? 0) });
  if (sim._d !== sim.day) { sim._d = sim.day; if (sim.day === 3 && variant === 'porter') sim.dispatch({ type: 'hire', role: 'porter' });
    for (const t of sim.s.tasks.filter((t) => t.type === 'makeready' && !t.assigned).slice(0, 2)) sim.dispatch({ type: 'ownerTask', task: t.id }); }
}
function prep(sim) { if (sim.s.tut && sim.s.tut.on !== false) sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null; sim.s.speed = 1; return sim; }
const SC = [['maple', 17, 'owner', 60], ['maple', 5150, 'porter', 60], ['maple', 23, 'owner', 60], ['starter', 0, 'owner', 45]];
const key = (s) => JSON.stringify(s);
test('shim on (generation off): the full state is byte-identical to 07a62bb after every scripted run', () => {
  const restore = withoutLostKeys();
  for (const [k, seed, v, days] of SC) {
    const a = prep(mk[k]('parent', seed)), b = prep(mk[k]('current', seed)), end = a.s.t + days * 1440;
    while (a.s.t < end) { a.step(); play(a, v); b.step(); play(b, v); }
    assert.equal(key(b.s), key(a.s), k + ' ' + seed + ' differs from 07a62bb with the shim on');
    assert.equal('lk' in b.s, false);
  }
  restore(); assert.equal(LOSTKEY.on, true, 'the shim restores the switch');
});
let reports = 0;
test('shim off (generation on): every run matches 07a62bb hour by hour until the first lost-key report, and only lost-key events start the difference', () => {
  for (const [k, seed, v, days] of SC) {
    const a = prep(mk[k]('parent', seed)), b = prep(mk[k]('current', seed)), end = a.s.t + days * 1440;
    let first = null, n = 0; const on = b.emit.bind(b); b.emit = (e, d) => { if (e === 'lostkey' && first == null) first = b.s.t; return on(e, d); };
    while (a.s.t < end && first == null) { a.step(); b.step(); if (first == null) { play(a, v); play(b, v); if (++n % 60 === 0) assert.equal(key(b.s), key(a.s), k + ' ' + seed + ' diverged before any lost-key report (t=' + b.s.t + ')'); } }
    if (first != null) { reports++; assert.ok(b.s.lk && b.s.lk.req.length === 1); console.log('  ' + k + ' ' + seed + ': identical to 07a62bb until the first lost-key report on day ' + Math.floor(first / 1440)); }
    else { assert.equal(key(b.s), key(a.s)); console.log('  ' + k + ' ' + seed + ': no lost-key report in ' + days + ' days; identical to 07a62bb'); }
  }
  assert.ok(reports >= 2, 'lost keys do occur in these runs');
});
test('the shim changes nothing else: one exported switch, restored on request; no prototype or data patch', () => {
  const was = LOSTKEY.on, r = withoutLostKeys(); assert.equal(LOSTKEY.on, false); r(); assert.equal(LOSTKEY.on, was);
  assert.deepEqual(Object.keys(LOSTKEY), ['on']);
});
console.log('ALL PASS: ' + passes + ' MG-HUB-3 shim scope checks');
