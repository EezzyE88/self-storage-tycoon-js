// VT-01: the Vertical tutorial (Act IV Beat 13) upstairs Interior 5x10 must produce a working unit, and the coach must
// never wait forever at "Let the upstairs unit open". Defect (since 74519d4, released in f8616de): the live new-game Maple
// has a secured yard (catalogueMaple, SL-1), where an interior unit whose door faces no hallway is amber unfinished
// construction. The coach counted any upstairs unit as placed, so a confirmed wrong-facing unit left it waiting forever.
// Fixture: the live new-game Maple driven by gradrun's ordinary dispatches up to the Beat 13 (or Act III climate) unit step.
import assert from 'node:assert/strict';
import { catalogueMaple } from '../../js/fo1catalogue.js';
import { Sim } from '../../js/sim.js';
import { graduate } from './gradrun.mjs';
import { curBeat, stepState, installTutorial, upstairsReady, tutorialTick } from '../../js/tutorial.js';

globalThis.innerWidth = 390; globalThis.innerHeight = 844;
let passed = 0;
const test = async (name, fn) => { await fn(); passed++; console.log('PASS', name); };
const ui = { tab: null, cat: null, sel: null, tool: null, plan: null, rend: { view: 'ext' } };
const run = (sim, min) => { for (let i = 0; i < min; i++) { sim.step(); sim.events.length = 0; sim.s.convos = sim.s.convos.filter((c) => c.held); } };
const idle = (sim) => !sim.s.orders.some((o) => o.st === 'construction');
const clone = (sim) => { const c = new Sim(JSON.parse(JSON.stringify(sim.s))); c.ensure(); installTutorial(c); return c; };
const stepTitle = (sim) => { const b = curBeat(sim); return b.steps[stepState(sim, ui).cur].t; };
async function fixture(stopTool) { // the live new-game Maple, stopped just before the coached unit build
  const sim = catalogueMaple(); const real = sim.dispatch.bind(sim);
  sim.dispatch = (a) => { if (a.type === 'build' && a.tool === stopTool) throw new Error('STOP'); return real(a); };
  try { await graduate(sim); } catch (e) { if (e.message !== 'STOP') throw e; }
  delete sim.dispatch; for (let i = 0; i < 3000 && !idle(sim); i++) { sim.step(); sim.events.length = 0; }
  return sim;
}
const UP = await fixture('iu5x10'), CL = await fixture('iu5x5');
const COACHED = { tool: 'iu5x10', a: { x: 18, y: 5 }, b: { x: 18, y: 5 }, f: 1, axis: 'y' }; // the step's own placement
const WRONG = [{ rotation: 0 }, { rotation: 1 }, { rotation: 2 }, {}, { flip: true }].map((x) => ({ tool: 'iu5x10', a: { x: 18, y: 5 }, b: { x: 18, y: 5 }, f: 1, ...x }));
const doorOnHall = (sim, u) => sim.unitFront(u).some((c) => !!sim.s.hall[u.f][sim.idx(c.x, c.y)]);

const _t0 = Date.now();
await test('fixture: live new-game Maple is a secured yard, at the Beat 13 unit step with hallway and light built', () => {
  assert.ok(UP.s.secure, 'secured yard'); assert.equal(UP.s.mode, 'tutorial'); assert.equal(curBeat(UP).id, 'vertical'); assert.equal(UP.s.tut.beatId, 'vertical');
  assert.match(stepTitle(UP), /Open <b>Build<\/b> again \(unit\)/); assert.equal(UP.objs('unit').filter((u) => u.f >= 1).length, 0); assert.equal(idle(UP), true);
});

await test('Beat 13: a 5x10 whose door misses the F2 hallway is refused (red), nothing is charged; the coached placement and Rotate to West stay green', () => {
  const sim = clone(UP);
  for (const a of WRONG) {
    const p = sim.plan(a), cash = sim.s.cash, r = sim.dispatch({ type: 'build', ...a });
    if (p.units.every((u) => doorOnHall(sim, u))) continue; // a variant that happens to face the hallway is not a wrong placement
    assert.equal(p.status, 'invalid', JSON.stringify(a)); assert.ok(p.reasons.includes('Unit door must face a hallway (build the hallway first)'), JSON.stringify(p.reasons));
    assert.equal(r.ok, false); assert.equal(sim.s.cash, cash, 'no charge'); assert.equal(sim.objs('unit').filter((u) => u.f >= 1).length, 0);
  }
  assert.equal(sim.plan(COACHED).status, 'valid'); assert.equal(sim.plan({ ...COACHED, axis: undefined, rotation: 3 }).status, 'valid', 'Rotate until West faces the hallway');
});

await test('Beat 13: the coached placement opens the unit and the beat completes (no stall)', () => {
  const sim = clone(UP), p = sim.plan(COACHED), cash = sim.s.cash; sim.s.speed = 1;
  assert.equal(sim.dispatch({ type: 'build', ...COACHED }).ok, true); assert.equal(Math.round((cash - sim.s.cash) * 100) / 100, p.cost, 'charged its quote');
  assert.equal(stepTitle(sim), 'Let the upstairs unit open');
  for (let d = 0; d < 6 * 1440 && curBeat(sim).id === 'vertical'; d++) run(sim, 1);
  assert.notEqual(curBeat(sim).id, 'vertical', 'beat completed'); assert.equal(upstairsReady(sim), true);
});

for (const bad of [{ x: 18, y: 5 }, { x: 19, y: 4 }]) await test(`defect state (unit confirmed before this correction at ${bad.x},${bad.y}, door north into a wall): the coach does not wait to open it, names it, points at a free spot; the beat then completes`, () => {
  const sim = clone(UP); const tut = sim.s.tut; tut.on = false; // emulate the unit confirmed on f8616de (e.g. an older save); (18,5) is the spot the browser run used
  const a = { tool: 'iu5x10', a: bad, b: bad, f: 1, rotation: 0 };
  assert.equal(sim.plan(a).status, 'incomplete', 'amber outside the coached beats'); assert.equal(sim.dispatch({ type: 'build', ...a }).ok, true); tut.on = true;
  sim.s.speed = 1; run(sim, 600); assert.ok(idle(sim));
  const u = sim.objs('unit').find((x) => x.f >= 1); assert.equal(u.missing[0], 'Unit door must face a hallway');
  assert.match(stepTitle(sim), /Open <b>Build<\/b> again \(unit\)/, 'coach is back at the unit build, not "Let the upstairs unit open"');
  const place = curBeat(sim).steps.find((s) => s.placement && s.placement.tool === 'iu5x10');
  assert.match(place.d, /has its door facing a wall<\/b>, so it can never open/); assert.match(place.d, /if the preview turns red, tap <b>Use suggested placement<\/b>/);
  assert.equal(sim.plan(COACHED).status, 'invalid', 'the authored spot is blocked by the kept unit');
  const P = place.placement; assert.notDeepEqual(P.a, COACHED.a, 'the highlighted spot moved'); assert.equal(sim.plan(P).status, 'valid'); assert.deepEqual(place.cell, P.a);
  const saved = clone(sim); assert.equal(stepTitle(saved), stepTitle(sim), 'save/reload keeps the same coach step'); assert.deepEqual(curBeat(saved).steps.find((s) => s.placement?.tool === 'iu5x10').placement, P);
  const cash = sim.s.cash, q = sim.plan(P); assert.equal(sim.dispatch({ type: 'build', ...P }).ok, true); assert.equal(Math.round((cash - sim.s.cash) * 100) / 100, q.cost);
  assert.equal(stepTitle(sim), 'Let the upstairs unit open');
  for (let d = 0; d < 6 * 1440 && curBeat(sim).id === 'vertical'; d++) run(sim, 1);
  assert.notEqual(curBeat(sim).id, 'vertical'); assert.equal(sim.s.objects[u.id].cstate, 'built', 'the player\'s unfinished unit is kept, not removed');
});

await test('safety net: placed and nothing building, but the unit cannot open: the wait step names the live reason; Pause is untouched', () => {
  const sim = clone(UP); assert.equal(sim.dispatch({ type: 'build', ...COACHED }).ok, true);
  const el = sim.objs('elevator').sort((a, b) => b.id - a.id)[0]; el.cond = 0.1; // a broken elevator after placement (no construction left)
  sim.s.speed = 1; run(sim, 600); sim.s.speed = 0; assert.ok(idle(sim)); assert.equal(upstairsReady(sim), false);
  const b = curBeat(sim), cur = stepState(sim, ui).cur, st = b.steps[cur]; assert.equal(st.t, 'Let the upstairs unit open');
  const pre = st.prereq(sim); assert.equal(pre.state, 'fix'); assert.match(pre.d, /can't open yet: /); assert.match(pre.d, /elevator/i);
  tutorialTick(sim); assert.equal(sim.s.speed, 0, 'manual Pause kept');
  const job = sim.s.tasks.find((t) => t.obj === el.id); assert.ok(job, 'a repair job exists for the elevator'); const r = job.assigned ? { ok: true } : sim.dispatch({ type: 'callVendor', task: job.id }); assert.equal(r.ok, true, r.msg); sim.s.speed = 1; // the player's own fix
  for (let d = 0; d < 6 * 1440 && curBeat(sim).id === 'vertical'; d++) run(sim, 1);
  assert.notEqual(curBeat(sim).id, 'vertical', 'recovers once the cause is fixed: ' + JSON.stringify(sim.objs('unit').filter((u) => u.f >= 1).map((u) => [u.cstate, u.commercial, u.missing, u.blocked])) + JSON.stringify(el) + JSON.stringify(sim.s.tasks.filter((t) => t.obj === el.id)) + ' cash ' + sim.s.cash + ' day ' + sim.day);
});

await test('outside the coached beats the secured-yard rule is unchanged: amber "Install a hallway at the unit door before opening"', () => {
  for (const mut of [(s) => { s.tut.on = false; s.tut.done = true; }, (s) => { s.tut.beatId = 'collections'; }, (s) => { s.mode = 'sandbox'; }]) {
    const sim = clone(UP); mut(sim.s); const p = sim.plan(WRONG[0]);
    assert.equal(p.status, 'incomplete'); assert.ok(p.missing.includes('Install a hallway at the unit door before opening.'), JSON.stringify(p.missing));
    assert.equal(sim.dispatch({ type: 'build', ...WRONG[0] }).ok, true, 'legitimate unfinished construction still allowed');
  }
});

await test('Act III climate units (same coached wait): a west-facing row is refused; the coached row stays green and opens', () => {
  const sim = clone(CL); assert.equal(curBeat(sim).id, 'climate'); assert.ok(sim.s.secure);
  const coached = { tool: 'iu5x5', a: { x: 16, y: 5 }, b: { x: 16, y: 11 }, f: 0, axis: 'y', climate: true };
  const p = sim.plan({ ...coached, axis: undefined, rotation: 3 }); assert.equal(p.status, 'invalid'); assert.ok(p.reasons.includes('Unit door must face a hallway (build the hallway first)'));
  assert.equal(sim.plan(coached).status, 'valid'); assert.equal(sim.dispatch({ type: 'build', ...coached }).ok, true); sim.s.speed = 1;
  for (let d = 0; d < 6 * 1440 && curBeat(sim).id === 'climate'; d++) run(sim, 1);
  assert.notEqual(curBeat(sim).id, 'climate', 'climate beat completed');
});

console.log(`ALL ${passed} VT-01 CHECKS PASSED`);
