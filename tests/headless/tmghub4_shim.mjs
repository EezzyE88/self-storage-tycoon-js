// MG-HUB-4: proves the legacy shim mg0789_maint_shim.mjs (imported by the historical byte-identity / fixed-trajectory tests that trip on
// MG-HUB-4) switches off ONLY the MG-HUB-4 maintenance changes, and that MG-HUB-4 changes nothing before its first event.
// usage: node tests/headless/tmghub4_shim.mjs <export of master 721c7a4, the parent without MG-HUB-4>
import assert from 'node:assert/strict';
import { makeMaple } from '../../js/maple.js';
import { catalogueStarter } from '../../js/fo1catalogue.js';
import { sbDefaults } from '../../js/scenarios.js';
import { MAINT } from '../../js/maint.js';
import { withoutMaintService } from './mg0789_maint_shim.mjs';
const PARENT = process.argv[2]; assert.ok(PARENT, 'usage: node tests/headless/tmghub4_shim.mjs <export of master 721c7a4>');
const P = { maple: await import(PARENT + '/js/maple.js'), cat: await import(PARENT + '/js/fo1catalogue.js'), sc: await import(PARENT + '/js/scenarios.js') };
assert.equal(MAINT.on, false, 'importing the shim switches the service off'); MAINT.on = true;
let passes = 0; const test = (label, fn) => { fn(); passes++; console.log('PASS', label); };
const mk = {
  maple: (b, seed) => (b === 'parent' ? P.maple.makeMaple : makeMaple)(seed),
  starter: (b) => (b === 'parent' ? P.cat.catalogueStarter : catalogueStarter)({ ...(b === 'parent' ? P.sc.sbDefaults : sbDefaults)('business'), start: 'starter' }),
};
// identical scripted play on both builds; requests take their default (lost keys: book the service); Owner clears make-ready jobs; a Porter on day 3 for 'porter'
function play(sim, variant) {
  sim.events.length = 0;
  for (const c of [...sim.s.convos]) if (!c.staffHandling) sim.dispatch({ type: 'convo', id: c.id, i: String(c.key).startsWith('lk') ? 0 : (c.def ?? c.auto ?? 0) });
  if (sim._d !== sim.day) { sim._d = sim.day; if (sim.day === 3 && variant === 'porter') sim.dispatch({ type: 'hire', role: 'porter' });
    for (const t of sim.s.tasks.filter((t) => t.type === 'makeready' && !t.assigned).slice(0, 2)) sim.dispatch({ type: 'ownerTask', task: t.id }); }
}
function prep(sim) { if (sim.s.tut && sim.s.tut.on !== false) sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null; sim.s.speed = 1; return sim; }
const SC = [['maple', 17, 'owner', 120], ['maple', 5150, 'porter', 120], ['maple', 23, 'owner', 120], ['starter', 0, 'owner', 120]];
const key = (s) => JSON.stringify(s);
const bare = (s) => JSON.stringify(s, (k, v) => (k === 'rd' || k === 'mt' ? undefined : v)); // the MG-HUB-4 door records
test('shim on (service off): the full state is byte-identical to 721c7a4 after every scripted run', () => {
  const restore = withoutMaintService();
  for (const [k, seed, v, days] of SC) {
    const a = prep(mk[k]('parent', seed)), b = prep(mk[k]('current', seed)), end = a.s.t + days * 1440;
    while (a.s.t < end) { a.step(); play(a, v); b.step(); play(b, v); }
    assert.equal(key(b.s), key(a.s), k + ' ' + seed + ' differs from 721c7a4 with the shim on');
    assert.equal('mt' in b.s, false);
  }
  restore(); assert.equal(MAINT.on, true, 'the shim restores the switch');
});
let jams = 0;
test('shim off (service on): every run matches 721c7a4 hour by hour, door records aside, until the first MG-HUB-4 event; the door records are the only addition before it', () => {
  for (const [k, seed, v, days] of SC) {
    const a = prep(mk[k]('parent', seed)), b = prep(mk[k]('current', seed)), end = a.s.t + days * 1440;
    assert.ok(!/"(rd|mt)":/.test(key(a.s)), 'the parent has no field the comparison ignores');
    let first = null, what = null, n = 0; const on = b.emit.bind(b); b.emit = (e, d) => { if ((e === 'doorjam' || e === 'quickfix_pm') && first == null) { first = b.s.t; what = e; } return on(e, d); };
    const fin = b.finishTask.bind(b); b.finishTask = (t, ag) => { if (t && t.type === 'pm' && ag && ag.role === 'owner' && b.pressureOn() && first == null) { first = b.s.t; what = 'Owner preventive service under pressure'; } return fin(t, ag); };
    while (a.s.t < end && first == null) { a.step(); b.step(); if (first == null) { play(a, v); play(b, v); if (++n % 60 === 0) assert.equal(bare(b.s), bare(a.s), k + ' ' + seed + ' diverged before any MG-HUB-4 event (t=' + b.s.t + ')'); } }
    if (first != null) { if (what === 'doorjam') jams++; console.log('  ' + k + ' ' + seed + ': identical to 721c7a4 (door records aside) until the first MG-HUB-4 event on day ' + Math.floor(first / 1440) + ' (' + what + ')'); }
    else { assert.equal(bare(b.s), bare(a.s)); console.log('  ' + k + ' ' + seed + ': no MG-HUB-4 event in ' + days + ' days; identical to 721c7a4 (door records aside)'); }
  }
  assert.ok(jams >= 2, 'door jams do occur in these runs');
});
test('the shim changes nothing else: one exported switch, restored on request; no prototype or data patch', () => {
  const was = MAINT.on, r = withoutMaintService(); assert.equal(MAINT.on, false); r(); assert.equal(MAINT.on, was);
  assert.deepEqual(Object.keys(MAINT), ['on']);
});
console.log('ALL PASS: ' + passes + ' MG-HUB-4 shim scope checks');
