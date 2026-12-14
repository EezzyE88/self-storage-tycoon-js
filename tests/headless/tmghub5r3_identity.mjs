// MG-HUB-5R3 unattended identity: with the leasing consultation and tour in the build but never started by the Owner, a game
// plays byte-identically to released master 5b15471 (the inherited R1/R2 candidate did not: it posted a consultation request for
// every prospect, removed the GDD §26 sizing question and changed RNG use). Whole saved state compared every day.
import assert from 'node:assert/strict';
const PARENT = process.argv[2]; assert.ok(PARENT, 'usage: node tests/headless/tmghub5r3_identity.mjs <export of master 5b15471>');
const P = { maple: await import(PARENT + '/js/maple.js'), cat: await import(PARENT + '/js/fo1catalogue.js'), sc: await import(PARENT + '/js/scenarios.js') };
const C = { maple: await import('../../js/maple.js'), cat: await import('../../js/fo1catalogue.js'), sc: await import('../../js/scenarios.js') };
let passes = 0;
const test = (label, fn) => { fn(); passes++; console.log('PASS', label); };
function both(make, days, label) {
  const a = make(P), b = make(C);
  for (let d = 0; d < days; d++) {
    for (let i = 0; i < 1440; i++) { a.step(); b.step(); }
    const ja = JSON.stringify(a.s), jb = JSON.stringify(b.s);
    if (ja !== jb) { let k = 0; while (k < ja.length && ja[k] === jb[k]) k++; assert.fail(label + ': state differs on day ' + (d + 1) + ' near ' + JSON.stringify(ja.slice(Math.max(0, k - 80), k + 60))); }
  }
  return b;
}
test('Sandbox / Business / Starter, 45 days unattended: byte-identical to 5b15471 (prospects, sizing questions, leases)', () => {
  const b = both((M) => M.cat.catalogueStarter({ ...M.sc.sbDefaults('business'), start: 'starter' }), 45, 'starter');
  assert.ok(Object.keys(b.s.leases).length > 0);
});
test('Maple default seed, 30 days unattended: byte-identical to 5b15471', () => { both((M) => M.maple.makeMaple(20260929), 30, 'maple'); });
test('Maple seed 7, 30 days unattended with the tutorial off: byte-identical to 5b15471', () => {
  both((M) => { const s = M.maple.makeMaple(7); s.s.tut = { on: false, done: true, flags: {} }; s.s.lesson = null; return s; }, 30, 'maple7');
});
console.log('ALL PASS: ' + passes + ' MG-HUB-5R3 identity groups');
