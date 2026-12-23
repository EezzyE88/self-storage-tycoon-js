// The Art of Play: MG-18/19/20/21/25 property rounds. Conditions arise from ordinary seeded play; no claim about organic frequency.
import assert from 'node:assert/strict';
import { makeScenario, makeSandbox } from '../../js/scenarios.js';
import { Sim } from '../../js/sim.js';
import { HUB_CATALOGUE } from '../../js/hub.js';
import { YARD, YARD_KINDS, yardCheck, yardOffers, stormAhead, leakCause, tarped, visitorDirt, unitRows, recoverYard } from '../../js/yardwork.js';
import { dailyBrief } from '../../js/dailyops.js';
import { yardActivity } from '../../js/yardfp.js';
import { toMin } from '../../js/worktime.js';
const step = (sim, n = 1) => { for (let i = 0; i < n; i++) { sim.step(); sim.events.length = 0; } };
const owner = (sim) => sim.s.staff.find((x) => x.role === 'owner'), left = (sim) => toMin(sim.workRemaining(owner(sim)));
const clone = (sim) => new Sim(JSON.parse(JSON.stringify(sim.s)));
const money = (sim) => JSON.stringify([sim.s.cash, sim.s.ledger.length, sim.s.rngS, sim.s.scenario?.kit?.r, sim.s.t, sim.s.speed]);
const until = (sim, kind, max = 120) => { sim.s.open = true; sim.s.speed = 1; for (let i = 0; i < max * 48 && !(yardCheck(sim, kind).ok && sim.hour >= 9 && sim.hour < 15); i++) step(sim, 30); sim.s.speed = 0; assert.ok(yardCheck(sim, kind).ok, kind + ' arises in ordinary play'); return sim; };
const start = (sim, kind, x = {}) => sim.dispatch({ type: 'yardStart', kind, ...x }), finish = (sim, r, done = r.stops.map((s) => s.id)) => sim.dispatch({ type: 'yardFinish', token: r.token, done });
const storm = (seed = 11) => makeScenario('stormseason', seed);
{ // registry
  for (const k of Object.values(YARD_KINDS)) assert.equal(HUB_CATALOGUE.find((x) => x.id === k.id).status, 'live');
  assert.deepEqual(HUB_CATALOGUE.filter((x) => x.status === 'planned').map((x) => x.id), ['MG-05', 'MG-23', 'MG-24']);
  console.log('PASS registry: rounds live, MG-05/23/24 honestly planned');
}
{ // the shared contract on every kind: exact hours, exclusive claim, refund, once-only, stale token, reload
  const make = { bags: () => until(storm(), 'bags'), drains: () => until(storm(), 'drains'), leaks: () => { const s = storm(); s.s.policies.ownerChores = false; return until(s, 'leaks'); }, debris: () => { const s = storm(); s.s.policies.ownerChores = false; return until(s, 'debris'); }, lights: () => until(makeScenario('ratereset', 12), 'lights'), curb: () => until(makeSandbox({ kind: 'business', start: 'starter', seed: 777 }), 'curb') };
  for (const [kind, f] of Object.entries(make)) {
    const sim = f(), hours = left(sim), before = money(sim), jobs = sim.s.tasks.map((t) => t.id), r = start(sim, kind);
    assert.ok(r.ok, kind + ' ' + r.msg);
    assert.equal(left(sim), hours - r.stops.length * toMin(r.hours), kind + ' books standard hours');
    assert.equal(money(sim), before, kind + ' start moves no money, RNG or clock');
    assert.equal(start(sim, kind).ok, false, 'one round at a time');
    for (const s of r.stops) { assert.equal(sim.dispatch({ type: 'ownerTask', task: s.id, forceOwner: true }).ok, false); assert.equal(sim.dispatch({ type: 'delegateTask', task: s.id }).ok, false); }
    const re = clone(sim); assert.equal(re.s.tasks.some((t) => t.hubClaim || t.yardStop), false, kind + ' claim never survives a reload'); assert.equal(left(re), hours); assert.equal(finish(re, r).ok, false);
    assert.deepEqual(re.s.tasks.map((t) => t.id), jobs, kind + ' reload keeps exactly the genuine jobs');
    assert.equal(finish(sim, r, []).ok, false); assert.equal(left(sim), hours, kind + ' leaving refunds'); assert.equal(money(sim), before); assert.deepEqual(sim.s.tasks.map((t) => t.id).sort(), [...jobs].sort());
    const r2 = start(sim, kind), out = finish(sim, r2); assert.ok(out.ok, kind + ' ' + out.msg); assert.equal(out.n, r2.stops.length);
    assert.equal(finish(sim, r2).ok, false, 'settles once'); assert.equal(finish(sim, r).ok, false, 'old token refused'); assert.equal(left(sim), hours - out.n * toMin(r2.hours));
    assert.equal(sim.s.tasks.some((t) => t.yardStop || t.type === 'yard'), false); new Sim(JSON.parse(JSON.stringify(sim.s)));
  }
  console.log('PASS shared contract on all six rounds: hours, exclusivity, reload, refund, once-only settlement');
}
{ // leaving early keeps finished stops, except drains
  const sim = storm(); sim.s.policies.ownerChores = false; until(sim, 'leaks'); const h = left(sim), r = start(sim, 'leaks'); assert.ok(r.stops.length > 1);
  const out = finish(sim, r, [r.stops[0].id]); assert.ok(out.ok); assert.equal(out.n, 1); assert.equal(left(sim), h - toMin(r.hours));
  const d = until(storm(), 'drains'), q = start(d, 'drains'), h2 = left(d); assert.equal(finish(d, q, [q.stops[0].id]).ok, false); assert.ok(left(d) > h2); assert.equal(stormAhead(d).drains, undefined);
  console.log('PASS partial rounds keep finished stops; drains are all or nothing');
}
{ // storm effects and limits
  const sim = until(storm(), 'bags'), c = yardCheck(sim, 'bags'); assert.equal(c.fit, YARD.bagRows); assert.equal(start(sim, 'bags', { pick: [0, 1, 2] }).ok, false);
  assert.ok(unitRows(sim).every((r) => r.units.length <= YARD.bagUnits));
  const cash = sim.s.cash, r = start(sim, 'bags', { pick: [2] }); assert.equal(sim.s.cash, cash); assert.ok(finish(sim, r).ok); assert.equal(sim.s.cash, cash - YARD.bagCost);
  assert.equal(yardCheck(sim, 'bags').fit, 1, 'the two-row limit is per storm'); const r1 = start(sim, 'bags', { pick: [0] }); finish(sim, r1); assert.equal(yardCheck(sim, 'bags').ok, false);
  const poor = until(storm(), 'bags'); poor.s.cash = 10; assert.equal(start(poor, 'bags', { pick: [0] }).ok, false); assert.equal(poor.s.tasks.some((t) => t.yardStop), false);
  let plain = 0, ready = 0;
  for (let seed = 11; seed < 19; seed++) { const a = until(storm(seed), 'drains'), b = clone(a); for (const k of ['bags', 'drains']) finish(b, start(b, k)); const n = stormAhead(a).n; for (const x of [a, b]) { x.s.speed = 1; while (!x.s.scenario.kit.storms[n].hit) step(x, 60); } plain += a.s.scenario.kit.storms[n].claims; ready += b.s.scenario.kit.storms[n].claims; }
  assert.ok(ready < plain && ready > 0, `prepared by hand floods fewer units, not none (${ready} against ${plain})`);
  console.log('PASS sandbag limit, cost and cash check; preparation lowers flooding without invincibility');
}
{ // a tarp pauses the daily loss, does not repair, and is torn off by the next storm
  const sim = storm(); sim.s.policies.ownerChores = false; until(sim, 'leaks'); const other = clone(sim), r = start(sim, 'leaks'), stop = r.stops.find((x) => x.leased); assert.ok(stop); finish(sim, r);
  const k = sim.s.scenario.kit, d = k.damage.find((x) => x.unit === stop.unit); assert.ok(tarped(d, sim.day)); assert.notEqual(d.state, 'fixed'); assert.ok(sim.s.objects[stop.unit].kitDamaged);
  assert.equal(yardCheck(sim, 'leaks').stops.some((x) => x.unit === stop.unit), false);
  const sat = (x) => x.s.tenants[x.s.leases[x.s.objects[stop.unit].lease]?.tenant]?.sat; const b0 = sat(sim); assert.equal(b0, sat(other)); for (const x of [sim, other]) { x.s.speed = 1; step(x, 2 * 1440); }
  if (sat(sim) != null && sat(other) != null) assert.ok(sat(sim) > sat(other)); const n = k.storms.findIndex((x) => !x.hit); while (!k.storms[n].hit) step(sim, 60); assert.equal(k.damage.some((x) => x.day < k.storms[n].day && x.tarp), false);
  const causes = new Set(); for (let u = 1; u < 40; u++) causes.add(leakCause(u, 17)); assert.equal(causes.size, 3); assert.equal(leakCause(5, 17), leakCause(5, 17));
  console.log('PASS tarps pause the loss of patience, leave the repair owed and end at the next storm');
}
{ // lights: honest levels, cost only for the kit, never beside a repair; curb: real dirt, no demand
  const sim = until(makeScenario('ratereset', 12), 'lights'), alt = clone(sim), cash = sim.s.cash; let r = start(sim, 'lights'); finish(sim, r); assert.equal(sim.s.cash, cash); for (const s of r.stops) assert.equal(sim.s.objects[s.obj].cond, YARD.quick);
  r = start(alt, 'lights', { kit: true }); const o = alt.s.objects[r.stops[0].obj], job = alt.ensureRepairTask(o); assert.ok(job); const out = finish(alt, r); assert.equal(out.n, r.stops.length - 1, 'a light that got a repair job is left to it'); assert.equal(alt.s.cash, cash - out.n * YARD.kitCost); assert.ok(o.cond < YARD.lightWorn);
  const c = until(makeSandbox({ kind: 'business', start: 'starter', seed: 777 }), 'curb'), d0 = visitorDirt(c), offers = c.s.offers?.length; r = start(c, 'curb'); finish(c, r); assert.ok(visitorDirt(c) < d0); assert.equal(c.s.offers?.length, offers); assert.ok(c.s.yard.curb.after < c.s.yard.curb.before);
  const q = until(makeSandbox({ kind: 'business', start: 'starter', seed: 777 }), 'curb'); assert.ok(q.dispatch({ type: 'yardQueue' }).ok); assert.ok(q.s.tasks.some((t) => t.type === 'clean' && !t.yardStop && !t.assigned)); assert.equal(yardCheck(q, 'curb').stops.length, 0);
  console.log('PASS lights and curb appeal: truthful levels, real cost, no double repair, delegation to the ordinary queue');
}
{ // calm: optional work is never a priority; after a round Today goes quiet for a few days; bad requests are harmless
  const sim = until(makeScenario('ratereset', 12), 'lights'), it = dailyBrief(sim).items.find((x) => x.kind === 'round'); assert.equal(it.rank, 7); finish(sim, start(sim, 'lights')); assert.equal(dailyBrief(sim).items.some((x) => x.kind === 'round'), false);
  const s0 = JSON.stringify(sim.s); for (const kind of ['nope', undefined, '__proto__']) assert.equal(start(sim, kind).ok, false); assert.equal(sim.dispatch({ type: 'yardFinish', token: 9999, done: [1] }).ok, false); yardOffers(sim); assert.equal(JSON.stringify(sim.s), s0);
  for (const bad of [null, 7, [], { v: 2 }, { v: 1, log: [{}, { day: 3, text: 'x' }], curb: { day: 'x' } }]) { sim.s.yard = bad; recoverYard(sim); assert.ok(sim.s.yard === undefined || (sim.s.yard.log.length <= 1 && !sim.s.yard.curb)); }
  const fresh = makeScenario('comeback', 4401); step(fresh, 1440); assert.equal(fresh.s.yard, undefined, 'no state until a round is played');
  assert.equal(typeof yardActivity, 'function');
  console.log('PASS optional rounds stay quiet, invalid requests change nothing, malformed state heals');
}
console.log('ALL 7 ART OF PLAY ROUND CHECKS PASSED');
