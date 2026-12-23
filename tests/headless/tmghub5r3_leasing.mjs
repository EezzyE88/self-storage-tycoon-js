// MG-HUB-5R3 The Art of Leasing (MG-03 Unit size consultation, MG-04 Unit tour and sales conversation), native Sim.
// The Owner takes over one genuine prospect's counter service: real need (GDD §26), suitable options compared with that need,
// a tour that must precede the quote, the quoted price rechecked before signing, one shared conversion score, one settlement
// through the normal counter path. Unattended play is unchanged (see tmghub5r3_identity). No rendered claim here.
import assert from 'node:assert/strict';
import { Sim } from '../../js/sim.js';
import { catalogueStarter } from '../../js/fo1catalogue.js';
import { sbDefaults } from '../../js/scenarios.js';
import { toMin, OFFICE_SERVE_MIN } from '../../js/worktime.js';
import { HUB_CATALOGUE } from '../../js/hub.js';
import { deriveNeeds, suitability, candidateUnits, consultationBenefit, revalidateUnit, leaseConsults, leaseConsultCheck, CONSULT_BENEFIT } from '../../js/leasingconsult.js';
import { readFileSync } from 'node:fs';
let passes = 0;
const test = (label, fn) => { fn(); passes++; console.log('PASS', label); };
const owner = (sim) => sim.s.staff.find((x) => x.role === 'owner');
const hours = (sim) => toMin(sim.workRemaining(owner(sim)));
function game() { const sim = catalogueStarter({ ...sbDefaults('business'), start: 'starter' }); sim.s.speed = 0; return sim; }
function ready(sim, u, size, env) {
  if (u.lease) sim.endLease(sim.s.leases[u.lease], 'test');
  sim.s.tasks = sim.s.tasks.filter((t) => t.obj !== u.id); sim.s.visits = sim.s.visits.filter((v) => v.unit !== u.id);
  u.lease = null; u.commercial = 'ready'; u.blocked = false; if (size) u.size = size; if (env) u.env = env; return u;
}
// A small, varied ready inventory on the real starter property: sizes either side of the need and one climate unit.
function stock(sim) {
  const us = sim.objs('unit').filter((u) => u.cstate === 'operating' && (u.f || 0) === 0).sort((a, b) => a.id - b.id);
  const inv = { a: ready(sim, us[0], '10x10', 'std'), b: ready(sim, us[1], '10x10', 'std'), big: ready(sim, us[2], '10x20', 'std'), small: ready(sim, us[3], '5x10', 'std'), tiny: ready(sim, us[4], '5x5', 'std'), clim: ready(sim, us[5], '10x10', 'climate') };
  for (const k of Object.keys(sim.s.market.ask)) sim.s.market.ask[k] = sim.s.market.ask[k]; // untouched
  return inv;
}
// A genuine prospect visit scheduled through the normal visit path; returns the shopper once they are at the office counter.
function prospect(sim, size = '10x10', climate = false) {
  sim.schedule({ kind: 'prospect', size, climate, ad: null }, sim.s.t + 1);
  const before = new Set(sim.s.agents.map((a) => a.id));
  for (let i = 0; i < 900; i++) { sim.step(); const a = sim.s.agents.find((x) => !before.has(x.id) && x.vt === 'prospect' && x.st === 'office'); if (a) return a; }
  throw new Error('fixture: no prospect reached the counter');
}
function setup(size, climate) { const sim = game(); sim.s.t = 2 * 1440 + 10 * 60; const inv = stock(sim); const ag = prospect(sim, size, climate); return { sim, inv, ag }; }
const start = (sim, ag) => { const r = sim.dispatch({ type: 'leaseStart', ag: ag.id }); assert.ok(r.ok, 'start: ' + r.msg); return r; };
const act = (sim, ag, r, type, unit) => sim.dispatch({ type, ag: ag.id, token: r.token, ...(unit != null ? { unit } : {}) });
const signAs = (sim, val, fn) => { const keep = sim.rnd; sim.rnd = () => val; try { return fn(); } finally { sim.rnd = keep; } };

test('registry: 25 catalogue IDs unchanged; MG-03 and MG-04 live as the leasing consultation and tour', () => {
  assert.equal(HUB_CATALOGUE.length, 25);
  assert.deepEqual(HUB_CATALOGUE.map((x) => x.id), Array.from({ length: 25 }, (_, i) => 'MG-' + String(i + 1).padStart(2, '0')));
  assert.deepEqual(HUB_CATALOGUE.filter((x) => x.status === 'live').map((x) => x.id), ['MG-01', 'MG-02', 'MG-03', 'MG-04', 'MG-06', 'MG-07', 'MG-08', 'MG-09', 'MG-10', 'MG-11', 'MG-12', 'MG-13', 'MG-14', 'MG-15', 'MG-16', 'MG-17', 'MG-18', 'MG-19', 'MG-20', 'MG-21', 'MG-22', 'MG-25']);
  assert.equal(HUB_CATALOGUE[2].title, 'Unit size consultation'); assert.equal(HUB_CATALOGUE[3].title, 'Unit tour and sales conversation');
});
test('(a) quoted price: a changed asking rent between quote and signing is refused, nothing settles; a fresh quote signs at exactly that price', () => {
  const { sim, inv, ag } = setup(); const r = start(sim, ag);
  assert.ok(act(sim, ag, r, 'leaseTour', inv.a.id).ok); const q = act(sim, ag, r, 'leaseQuote', inv.a.id); assert.ok(q.ok); assert.equal(q.rent, sim.askFor(inv.a));
  const key = Object.keys(sim.s.market.ask).find((k) => sim.askFor(inv.a) === sim.s.market.ask[k]) || Object.keys(sim.s.market.ask)[0];
  for (const k of Object.keys(sim.s.market.ask)) sim.s.market.ask[k] = Math.round(sim.s.market.ask[k] * 1.2);
  const L0 = Object.keys(sim.s.leases).length, P0 = sim.s.today.prospects, rng0 = sim.s.rngS;
  const f = act(sim, ag, r, 'leaseFinish'); assert.equal(f.ok, false); assert.equal(f.reason, 'priceChanged'); assert.match(f.msg, /changed from \$\d[\d,]* to \$\d/);
  assert.equal(Object.keys(sim.s.leases).length, L0); assert.equal(sim.s.today.prospects, P0); assert.equal(sim.s.rngS, rng0, 'no decision was drawn');
  assert.ok(ag.leaseClaim && ag.leaseClaim.quote === null, 'the stale quote is cleared; the consultation stays open');
  assert.equal(act(sim, ag, r, 'leaseFinish').ok, false, 'cannot sign without a new quote');
  const q2 = act(sim, ag, r, 'leaseQuote', inv.a.id); assert.ok(q2.ok); assert.ok(q2.rent > q.rent);
  const done = signAs(sim, 0, () => act(sim, ag, r, 'leaseFinish')); assert.ok(done.ok && done.signed);
  assert.equal(sim.s.leases[done.lease].rent, q2.rent, 'signed at exactly the quoted rent'); void key;
  assert.equal(revalidateUnit(sim, inv.b.id, deriveNeeds(ag), { unit: inv.b.id, rent: sim.askFor(inv.b) - 5 }).reason, 'priceChanged');
});
test('(b) one conversion score: the counter decision and the consultation use Sim.leaseChance; settling and competition apply to both', () => {
  const src = readFileSync(new URL('../../js/sim.js', import.meta.url), 'utf8');
  assert.equal(src.split('Math.exp(-4.2').length - 1, 1, 'exactly one copy of the price-response formula');
  const { sim, inv, ag } = setup('10x10', true); // a climate customer
  let calls = 0; const orig = sim.leaseChance; sim.leaseChance = function (...a) { calls++; return orig.apply(this, a); };
  const v = { size: '10x10', climate: true, keen: false };
  const pStd = sim.leaseChance(inv.a, v, true), pClim = sim.leaseChance(inv.clim, v, false);
  assert.ok(pStd < pClim * 0.5, 'settling for standard keeps the 0.35 penalty');
  const r = start(sim, ag); act(sim, ag, r, 'leaseTour', inv.a.id); act(sim, ag, r, 'leaseQuote', inv.a.id);
  const fit = suitability(deriveNeeds(ag), inv.a); assert.equal(fit.settling, true); assert.equal(fit.label, 'right size, no climate control');
  const expectP = Math.min(0.97, orig.call(sim, inv.a, { ...v, keen: ag.keen }, true) + consultationBenefit(fit));
  calls = 0; const just = expectP - 1e-9;
  const out = signAs(sim, just, () => act(sim, ag, r, 'leaseFinish')); assert.ok(out.ok && out.signed, 'a draw just under the shared score signs'); assert.equal(calls, 1, 'scored once');
  const s2 = setup('10x10', true); const r2 = start(s2.sim, s2.ag); act(s2.sim, s2.ag, r2, 'leaseTour', s2.inv.a.id); act(s2.sim, s2.ag, r2, 'leaseQuote', s2.inv.a.id);
  const out2 = signAs(s2.sim, expectP + 1e-9, () => act(s2.sim, s2.ag, r2, 'leaseFinish')); assert.ok(out2.ok && !out2.signed, 'a draw just over it does not');
  // the counter path uses the same function
  const s3 = game(); stock(s3); let n = 0; const o3 = s3.leaseChance; s3.leaseChance = function (...a) { n++; return o3.apply(this, a); }; s3.decideLease({ size: '10x10', climate: false }, null); assert.ok(n >= 1);
});
test('(c) suitability: options and every step accept only a ready unit within one size of the need; leased or unready units are refused', () => {
  const { sim, inv, ag } = setup('10x10', false); const r = start(sim, ag);
  const ids = r.options.map((o) => o.id); assert.ok(ids.includes(inv.a.id) && ids.includes(inv.big.id) && ids.includes(inv.small.id)); assert.ok(!ids.includes(inv.tiny.id));
  assert.ok(r.options.every((o) => o.fit.ok)); assert.equal(r.options[0].fit.label, 'good fit');
  const t = act(sim, ag, r, 'leaseTour', inv.tiny.id); assert.equal(t.ok, false); assert.equal(t.reason, 'tooSmall');
  assert.equal(act(sim, ag, r, 'leaseQuote', inv.tiny.id).ok, false);
  const s2 = setup('5x5', false); const r2 = start(s2.sim, s2.ag); const t2 = act(s2.sim, s2.ag, r2, 'leaseTour', s2.inv.big.id); assert.equal(t2.reason, 'tooBig');
  act(sim, ag, r, 'leaseTour', inv.b.id); act(sim, ag, r, 'leaseQuote', inv.b.id);
  inv.b.lease = 999999; const f = act(sim, ag, r, 'leaseFinish'); assert.equal(f.ok, false); assert.equal(f.reason, 'leased'); inv.b.lease = null;
  inv.b.commercial = 'makeready'; assert.equal(act(sim, ag, r, 'leaseTour', inv.b.id).reason, 'unavailable'); inv.b.commercial = 'ready';
  assert.equal(revalidateUnit(sim, 987654321, deriveNeeds(ag)).reason, 'gone');
});
test('(d) size comparison: a two-bedroom household that asked for a 10x10 needs a 10x20; a 10x10 is a tight fit with the cramped consequence, a 10x20 is not', () => {
  const N = deriveNeeds({ size: '10x10', climate: false, sizeQ: true }); assert.equal(N.size, '10x20'); assert.equal(N.requested, '10x10'); assert.match(N.items, /two-bedroom/);
  assert.equal(suitability(N, { size: '10x10', env: 'std' }).label, 'one size smaller than they need');
  assert.equal(suitability(N, { size: '10x20', env: 'std' }).exact, true);
  assert.equal(suitability(N, { size: '5x10', env: 'std' }).ok, false);
  assert.ok(CONSULT_BENEFIT.exact <= 0.06 && CONSULT_BENEFIT.cramped < CONSULT_BENEFIT.near && CONSULT_BENEFIT.near < CONSULT_BENEFIT.exact);
  for (const [unitKey, cramped] of [['a', true], ['big', false]]) {
    const { sim, inv, ag } = setup('10x10', false);
    ag.sizeQ = true; sim.convo({ key: 'size' + ag.id, who: 'A prospect', sev: 'attention', ttl: 40, auto: 0, text: 'x', actions: [{ label: 'up', action: { type: 'cv', op: 'sizeUp', ag: ag.id, size: '10x20' } }] });
    const r = start(sim, ag); assert.equal(r.needs.size, '10x20'); assert.equal(r.options[0].size, '10x20');
    act(sim, ag, r, 'leaseTour', inv[unitKey].id); act(sim, ag, r, 'leaseQuote', inv[unitKey].id);
    const f = signAs(sim, 0, () => act(sim, ag, r, 'leaseFinish')); assert.ok(f.signed);
    const L = sim.s.leases[f.lease], tn = sim.s.tenants[L.tenant];
    assert.equal(!!tn.cramped, cramped); if (cramped) assert.equal(tn.sat, 0.64);
    assert.equal(ag.size, '10x10', 'the customer\'s own request is kept'); assert.equal(sim.s.objects[L.unit].size, inv[unitKey].size);
    assert.ok(!sim.s.convos.some((c) => c.key === 'size' + ag.id), 'the sizing question is answered by the consultation');
  }
  // GDD §26 still reaches unattended play: over 60 days with a ready 10x20, some 10x10 prospects ask the sizing question.
  const sim = game(); const us = sim.objs('unit').filter((u) => u.size === '10x20'); for (const u of us) ready(sim, u); let asked = 0; const seen = new Set();
  for (let i = 0; i < 60 * 1440 && !asked; i++) { sim.step(); for (const a of sim.s.agents) if (a.sizeQ && !seen.has(a.id)) { seen.add(a.id); asked++; } }
  assert.ok(asked > 0, 'the GDD §26 sizing question appears in unattended play');
});
test('(e) takeover: the Owner may take over before service starts or while serving; the open consultation holds the service; hours are booked once', () => {
  const { sim, inv, ag } = setup(); const served = ag.serveT > 0, by = ag.serveBy, h0 = hours(sim);
  assert.ok(leaseConsults(sim).some((a) => a.id === ag.id));
  const r = start(sim, ag); assert.equal(h0 - hours(sim), served ? 0 : OFFICE_SERVE_MIN, 'counter minutes booked exactly once');
  assert.equal(ag.serveBy, owner(sim).id); if (served) assert.equal(by, owner(sim).id);
  const T0 = ag.serveT, P0 = sim.s.today.prospects, L0 = Object.keys(sim.s.leases).length, h1 = hours(sim);
  for (let i = 0; i < 400; i++) sim.step();
  assert.equal(ag.st, 'office'); assert.equal(ag.serveT, T0, 'service held'); assert.equal(sim.s.today.prospects, P0); assert.equal(Object.keys(sim.s.leases).length, L0);
  assert.equal(act(sim, ag, r, 'leaseTour', inv.a.id).ok, true);
  assert.equal(sim.dispatch({ type: 'leaseStart', ag: ag.id }).ok, false, 'one consultation per customer');
  const lv = act(sim, ag, r, 'leaseLeave'); assert.ok(lv.ok); assert.ok(!ag.leaseClaim);
  assert.equal(act(sim, ag, r, 'leaseTour', inv.a.id).msg, 'This consultation has ended');
  for (let i = 0; i < OFFICE_SERVE_MIN + 2; i++) sim.step();
  assert.equal(sim.s.today.prospects, P0 + 1, 'handed back: the normal counter service settled it once'); void h1;
  // refusals: a clerk already serving, guided play, a non-prospect, the Owner busy with another customer
  const s2 = setup(); s2.ag.serveT = 10; s2.ag.serveBy = 'clerk-x'; assert.match(leaseConsultCheck(s2.sim, s2.ag).msg, /clerk/);
  const s3 = setup(); s3.sim.s.lesson = { id: 'x' }; assert.match(leaseConsultCheck(s3.sim, s3.ag).msg, /tutorial or a lesson/);
  assert.equal(leaseConsultCheck(s3.sim, { vt: 'tenant', st: 'office' }).ok, false);
});
test('(f) tour: the customer must be shown a unit before it is quoted; touring another unit drops the earlier quote; the tour event names the unit', () => {
  const { sim, inv, ag } = setup(); const r = start(sim, ag);
  const q = act(sim, ag, r, 'leaseQuote', inv.a.id); assert.equal(q.ok, false); assert.match(q.msg, /before quoting/);
  assert.equal(act(sim, ag, r, 'leaseFinish').ok, false, 'no signing without a quote');
  sim.events.length = 0; const t = act(sim, ag, r, 'leaseTour', inv.a.id); assert.ok(t.ok); assert.equal(t.unit.id, inv.a.id); assert.equal(t.fit.label, 'good fit');
  const ev = sim.events.find((e) => e.type === 'tour'); assert.ok(ev && ev.unit === inv.a.id);
  assert.ok(act(sim, ag, r, 'leaseQuote', inv.a.id).ok); assert.ok(ag.leaseClaim.quote);
  assert.ok(act(sim, ag, r, 'leaseTour', inv.big.id).ok); assert.equal(ag.leaseClaim.quote, null, 'showing another unit withdraws the quote');
  assert.deepEqual(ag.leaseClaim.toured, [inv.a.id, inv.big.id]);
});
test('exactly-once settlement: one decision through the normal counter path (prospect counted once, one lease, first month once, no second draw)', () => {
  const { sim, inv, ag } = setup(); const r = start(sim, ag); act(sim, ag, r, 'leaseTour', inv.a.id); act(sim, ag, r, 'leaseQuote', inv.a.id);
  const P0 = sim.s.today.prospects, L0 = Object.keys(sim.s.leases).length, led0 = sim.s.ledger.length, h0 = hours(sim);
  const f = signAs(sim, 0, () => act(sim, ag, r, 'leaseFinish')); assert.ok(f.ok && f.signed);
  assert.equal(sim.s.today.prospects, P0 + 1); assert.equal(Object.keys(sim.s.leases).length, L0 + 1); assert.equal(inv.a.lease, f.lease); assert.equal(inv.a.commercial, 'reserved');
  assert.equal(sim.s.ledger.slice(led0).filter((x) => x.cat === 'rent').length, 1, 'first month booked once');
  assert.equal(hours(sim), h0, 'no extra Owner minutes at settlement');
  assert.equal(act(sim, ag, r, 'leaseFinish').ok, false, 'the same consultation cannot settle twice');
  for (let i = 0; i < 300; i++) sim.step();
  assert.equal(sim.s.today.prospects, P0 + 1); assert.equal(Object.keys(sim.s.leases).filter((id) => sim.s.leases[id].unit === inv.a.id).length, 1);
  // a no is final: lost once, no lease, prospect counted once
  const s2 = setup(); const r2 = start(s2.sim, s2.ag); act(s2.sim, s2.ag, r2, 'leaseTour', s2.inv.a.id); act(s2.sim, s2.ag, r2, 'leaseQuote', s2.inv.a.id);
  const lost0 = s2.sim.s.today.lost, Lb = Object.keys(s2.sim.s.leases).length, Pb = s2.sim.s.today.prospects;
  const no = signAs(s2.sim, 0.999, () => act(s2.sim, s2.ag, r2, 'leaseFinish')); assert.ok(no.ok && !no.signed);
  assert.equal(s2.sim.s.today.lost, lost0 + 1); assert.equal(Object.keys(s2.sim.s.leases).length, Lb); assert.equal(s2.sim.s.today.prospects, Pb + 1);
  for (let i = 0; i < 300; i++) s2.sim.step(); assert.equal(s2.sim.s.today.prospects, Pb + 1);
});
test('save/load mid-flow: a reload drops the open consultation (customer back to normal service, settled once); a settled lease persists', () => {
  const { sim, inv, ag } = setup(); const r = start(sim, ag); act(sim, ag, r, 'leaseTour', inv.a.id); act(sim, ag, r, 'leaseQuote', inv.a.id);
  const mid = new Sim(JSON.parse(JSON.stringify(sim.s))); const a2 = mid.s.agents.find((x) => x.id === ag.id);
  assert.ok(a2 && !a2.leaseClaim && a2.st === 'office' && a2.serveT > 0);
  assert.equal(mid.dispatch({ type: 'leaseFinish', ag: ag.id, token: r.token }).ok, false, 'an old token is refused after reload');
  const P0 = mid.s.today.prospects; for (let i = 0; i < OFFICE_SERVE_MIN + 2; i++) mid.step(); assert.equal(mid.s.today.prospects, P0 + 1);
  for (let i = 0; i < 200; i++) mid.step(); assert.equal(mid.s.today.prospects, P0 + 1);
  const f = signAs(sim, 0, () => act(sim, ag, r, 'leaseFinish')); assert.ok(f.signed);
  const after = new Sim(JSON.parse(JSON.stringify(sim.s))); assert.equal(after.s.leases[f.lease].unit, inv.a.id); assert.equal(Object.keys(after.s.leases).length, Object.keys(sim.s.leases).length);
  const j1 = JSON.stringify(sim.s); for (let i = 0; i < 600; i++) { sim.step(); after.step(); } assert.equal(JSON.stringify(after.s), JSON.stringify(sim.s), 'reload continues identically'); void j1;
});
test('Pause: the consultation works with the game paused and never changes speed; the clock does not move while it is open', () => {
  const { sim, inv, ag } = setup(); sim.s.speed = 0; const t0 = sim.s.t;
  const r = start(sim, ag); act(sim, ag, r, 'leaseTour', inv.a.id); act(sim, ag, r, 'leaseQuote', inv.a.id); const f = signAs(sim, 0, () => act(sim, ag, r, 'leaseFinish'));
  assert.ok(f.ok); assert.equal(sim.s.speed, 0); assert.equal(sim.s.t, t0);
  const s2 = setup(); s2.sim.s.speed = 4; const r2 = start(s2.sim, s2.ag); act(s2.sim, s2.ag, r2, 'leaseLeave'); assert.equal(s2.sim.s.speed, 4);
});
console.log('ALL PASS: ' + passes + ' MG-HUB-5R3 leasing groups');
