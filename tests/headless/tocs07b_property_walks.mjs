import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
import './mg0789_maint_shim.mjs'; // MG-HUB-4: this comparison predates MG-07/08/09 maintenance; only those changes are switched off (proof: tmghub4_shim; feature: tmghub4_maint)
import { behaviorJSON } from './fo1-behavior.mjs';
// OCS-07 Stage 07B (Design Rev 1 section 5.3, OQ-07B-1..4, PB-11; inspection rounds as chosen for 07B):
// degraded equipment (condition 0.2 to 0.45) and dirt are found by a property walk that a real, available worker
// performs, one checkpoint at a time, instead of the instant they occur. Faults below 0.2 and the other critical
// events stay immediate in every walk policy. Walk minutes are the minutes the walker actually spent, charged one
// minute at a time to the walker's day; unreachable checkpoints are skipped with a reason and never counted;
// interruptions pause and resume at the stored index; nothing doubles into the next day; saves continue exactly.
// Against 07A 151da2e (argument 1, exported tree): with instant detection the successor is identical.
// Native Node only; rendered phone checks are separate and physical Safari is not tested.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { resolve } from 'node:path';
import { Sim, fmtTime } from '../../js/sim.js';
import { withoutLeaseStart } from './mg01_lease_start_shim.mjs'; withoutLeaseStart(Sim); // MG-HUB-2T: parent comparisons predate the lease start day recorded on move-out closes (tested in tmghub2t_lease)
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H } from '../../js/data.js';
import { makeScenario, SCENARIOS, modeLabel, sandboxName } from '../../js/scenarios.js';
import * as WK from '../../js/walks.js';
import { toMin, fromMin } from '../../js/worktime.js';
import { instantDetection, withoutWorkCategories } from './ocs07b_legacy_shim.mjs';
import { withoutDailyOps } from './gp08_legacy_shim.mjs';
import { withoutGp11 } from './gp11_legacy_shim.mjs'; // GP-11: parent comparisons predate floor-sensitive pricing and the monthly money review

const PARENT = process.argv[2] ? resolve(process.argv[2]) : null;
let n = 0; const test = async (name, f) => { await f(); console.log('PASS ' + name); n++; };
function harness() {
  const main = readFileSync('js/main.js', 'utf8');
  const context = vm.createContext({ Sim, SCENARIOS, Audio: class {}, fmtTime, modeLabel, sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, BUILD: { name: 'test' }, localsave: { ok: false }, savearchive: {}, cloud: { ok: false },
    CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, console: { warn() {} } });
  vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', context);
  return (sim) => { const g = context.game; g.sim = sim; g.company = { props: [{ name: 'Lot', sim }], active: 0, feed: [] }; return g; };
}
const here = harness();
const reload = async (sim) => { const g = here(sim); const p = await g.prepareLoad(await g.saveCode()); assert.equal(p.ok, true, p.reason); return p.company.props[p.company.active].sim; };
const step = (sim) => { sim.step(); sim.events.length = 0; };
const run = (sim, mins) => { for (let i = 0; i < mins; i++) step(sim); };
const owner = (sim) => sim.s.staff.find((x) => x.role === 'owner');
const used = (sim) => { const o = owner(sim); sim.syncStaffWork(o); return toMin(o.workUsed); };
const toMinute = (sim, m) => { while (sim.s.t % MIN_PER_DAY !== m) step(sim); };
const items = (sim) => Object.values(sim.s.objects).filter((o) => o.cstate === 'operating' && (WK.WALK_ITEM_TYPES.includes(o.type) || (o.type === 'door' && o.kind === 'auto')));
const lightOf = (sim) => items(sim).find((o) => o.type === 'light' && !sim.s.tasks.some((t) => t.obj === o.id));
const taskFor = (sim, o) => sim.s.tasks.find((t) => t.obj === o.id && (t.type === 'repair' || t.type === 'pm'));
// Harborview two days in, at 7 AM: tenants, the office open, the Owner on duty, before the day's walk.
function lot(seed = 21, id = 'ratereset', days = 2) { const sim = makeScenario(id, seed); run(sim, days * MIN_PER_DAY); toMinute(sim, 7 * 60); return sim; }
const walkThrough = (sim, limit = MIN_PER_DAY) => { for (let k = 0; k < limit && !(sim.s.walk == null && sim.s.t % MIN_PER_DAY > WK.WALK_START_MIN); k++) step(sim); return (sim.s.walkLog || []).at(-1); };

await test('OQ-07B-1 detection only on arrival; walk minutes are the walker\'s minutes (1 per checkpoint plus 1 per find) charged to the Owner\'s day; the walk grows with the facility', async () => {
  const sim = lot(31); const L = lightOf(sim); L.cond = 0.3; // degraded, not failed
  run(sim, 59); assert.equal(taskFor(sim, L), undefined, 'no instant task for a degraded light (7 AM generateTasks passes)');
  toMinute(sim, WK.WALK_START_MIN - 1); assert.equal(sim.s.walk ?? null, null); step(sim); assert.ok(['waiting', 'active'].includes(sim.s.walk?.state), 'created at 8 AM'); assert.equal(sim.s.walk.key, `walk:${sim.day}:0`);
  let charged = sim.s.walk.min, seenAt = null, cpAt = null;
  for (let k = 0; k < 600 && sim.s.walk; k++) {
    const w = sim.s.walk, m0 = w.min, u0 = used(sim), i0 = w.i;
    step(sim);
    const w2 = sim.s.walk || sim.s.walkLog.at(-1), dm = w2.min - m0;
    assert.ok(dm === 0 || dm === 1, 'one minute at a time');
    if (dm === 1) { charged++; assert.ok(used(sim) - u0 >= 1, 'the walk minute is charged to the Owner'); }
    if (taskFor(sim, L) && seenAt == null) { seenAt = sim.s.t; cpAt = i0; assert.equal(w2.cps[i0].obj, L.id, 'found exactly at its own checkpoint'); assert.equal(taskFor(sim, L).found, 'walk'); }
    const li = w2.cps ? w2.cps.findIndex((c) => c.obj === L.id) : -1; if (seenAt == null && li >= 0 && w2.i > li) assert.fail('passed the light without finding it');
  }
  const last = sim.s.walkLog.at(-1); assert.equal(last.state, 'done');
  assert.ok(seenAt != null && cpAt > 0, 'found on the walk, not at walk start');
  assert.equal(last.min, charged); assert.equal(last.min, last.checked + last.found, 'minutes = checkpoints checked + problems found');
  assert.equal(last.checked + last.skipped.length, last.total, 'every checkpoint either checked or listed as skipped');
  // the walk grows with the facility: one checkpoint per operating item plus one per 8x8 block of walkable ground inside the parcel
  const count = (s) => { const D = s.D, b = new Set(); for (let f = 0; f < D.walk.length; f++) for (let i = 0; i < s.s.W * s.s.H; i++) { const x = i % s.s.W, y = (i / s.s.W) | 0, P = s.s.parcel; if (D.walk[f][i] && x >= P.x0 && x <= P.x1 && y >= P.y0 && y <= P.y1) b.add(f + ':' + (x >> 3) + ':' + (y >> 3)); } return items(s).length + b.size; };
  const big = lot(31, 'chainnextdoor', 3);
  assert.equal(WK.walkCheckpoints(sim).length, count(sim)); assert.equal(WK.walkCheckpoints(big).length, count(big));
  assert.ok(WK.walkCheckpoints(big).length > WK.walkCheckpoints(sim).length, 'a bigger facility has a longer walk');
  console.log(`  Harborview walk: ${last.checked}/${last.total} checked, ${last.found} found, ${last.min} min; Chain checkpoints ${WK.walkCheckpoints(big).length}`);
});

await test('Walks Off and the other frequencies: Off records no walk and no walk minutes and leaves degraded items to faults and complaints; every-2-days and weekly walk only on their days; switching Off closes an open walk', async () => {
  const sim = lot(32); sim.dispatch({ type: 'policy', key: 'walk', v: 'off' }); const L = lightOf(sim); L.cond = 0.3;
  const n0 = (sim.s.walkLog || []).length; run(sim, 3 * MIN_PER_DAY);
  assert.equal(sim.s.walk ?? null, null); assert.equal((sim.s.walkLog || []).length, n0, 'no walk while Off'); assert.equal(taskFor(sim, L), undefined, 'not found without a walk');
  L.cond = 0.15; const t0 = sim.s.t; let at = null; for (let k = 0; k < 60 && at == null; k++) { step(sim); if (taskFor(sim, L)) at = sim.s.t; }
  assert.ok(at != null && at - t0 <= 30, 'a fault is still reported at the next check'); assert.equal(taskFor(sim, L).pri, 2);
  for (const [freq, days] of [['every2', [0]], ['weekly', [1]]]) {
    const x = lot(33); x.dispatch({ type: 'policy', key: 'walk', v: freq }); const seen = new Set();
    for (let k = 0; k < 15 * MIN_PER_DAY; k++) { step(x); if (x.s.walk && x.s.t % MIN_PER_DAY === WK.WALK_START_MIN) seen.add(x.day); }
    const mod = freq === 'every2' ? 2 : 7; assert.ok(seen.size >= 2); for (const d of seen) assert.ok(days.includes(d % mod), `${freq} walk on day ${d}`);
  }
  const y = lot(34); toMinute(y, WK.WALK_START_MIN); run(y, 5); assert.equal(y.s.walk.state, 'active');
  y.dispatch({ type: 'policy', key: 'walk', v: 'off' }); step(y); assert.equal(y.s.walk, null); assert.equal(y.s.walkLog.at(-1).why, 'walks turned off');
});

await test('Interruptions: counter priority and a used-up day pause the walk at its index with no minutes charged; the walk resumes there, never restarts, and never doubles into the next day; a walk nobody starts closes at 6 PM at 0 minutes', async () => {
  // counter priority
  const sim = lot(35); toMinute(sim, WK.WALK_START_MIN); run(sim, 6); assert.equal(sim.s.walk.state, 'active');
  sim.counterWaiting = () => true; const i0 = sim.s.walk.i, m0 = sim.s.walk.min; run(sim, 20);
  assert.equal(sim.s.walk.state, 'paused'); assert.equal(sim.s.walk.why, 'at the counter'); assert.equal(sim.s.walk.i, i0); assert.equal(sim.s.walk.min, m0, 'no minutes while serving');
  delete sim.counterWaiting; step(sim); assert.equal(sim.s.walk.state, 'active'); assert.ok(sim.s.walk.i >= i0 && sim.s.walk.min === m0 + 1, 'resumes at the stored index');
  // a used-up day: paused overnight, the same walk continues next morning, no second walk that day
  const o = owner(sim); sim.syncStaffWork(o); o.workUsed = ROLES.owner.workHours; const key = sim.s.walk.key, i1 = sim.s.walk.i;
  step(sim); assert.equal(sim.s.walk.why, 'work hours used today'); assert.equal(sim.s.walk.state, 'paused');
  toMinute(sim, WK.WALK_START_MIN - 1); assert.equal(sim.s.walk.key, key, 'still open after 6 PM'); assert.equal(sim.s.walk.i, i1, 'index kept overnight');
  step(sim); step(sim); assert.equal(sim.s.walk.key, key, 'no new walk while one is open'); assert.ok(sim.s.walk.i >= i1 && sim.s.walk.i <= i1 + 2, 'continues from the stored index');
  const end = walkThrough(sim); assert.equal(end.key, key); assert.equal(end.state, 'done'); assert.equal(sim.s.walkLog.filter((x) => x.key === key).length, 1);
  // nobody available all day: closes at 6 PM, 0 minutes, and the next day has its own walk
  const z = lot(36); const oz = owner(z); toMinute(z, WK.WALK_START_MIN - 1);
  for (let k = 0; k < 11 * 60; k++) { z.syncStaffWork(oz); oz.workUsed = ROLES.owner.workHours; step(z); }
  const c = z.s.walkLog.at(-1); assert.equal(c.state, 'closed'); assert.equal(c.why, 'not started today'); assert.equal(c.min, 0);
  toMinute(z, WK.WALK_START_MIN); step(z); assert.equal(z.s.walk.key, `walk:${z.day}:0`);
  // Porter chosen but none employed: reported, never silently done by someone else
  const p = lot(37); p.s.staff = p.s.staff.filter((x) => x.role !== 'porter'); p.dispatch({ type: 'policy', key: 'walker', v: 'porter' });
  toMinute(p, WK.WALK_CLOSE_MIN); step(p); assert.equal(p.s.walkLog.at(-1).why, 'no Porter employed'); assert.equal(p.s.walkLog.at(-1).min, 0);
});

await test('Unreachable checkpoints are skipped with a reason and never counted; with the elevator out staff use the stairs; with no stairs the upper floor is reported "elevator out"; the elevator fault itself is immediate', async () => {
  // a light with no service point (test edit: its walk cell is withheld) is skipped, stays undetected by walking, and its fault is still immediate
  const t = lot(38); const LT = lightOf(t); LT.cond = 0.3; t.taskCell = (q, w) => q.obj === LT.id ? null : Sim.prototype.taskCell.call(t, q, w);
  toMinute(t, WK.WALK_START_MIN); const lt = walkThrough(t);
  assert.deepEqual(lt.skipped.map((x) => x.why), ['no route']); assert.equal(lt.skipped[0].label, t.objName(LT)); assert.equal(lt.checked + lt.skipped.length, lt.total);
  assert.equal(taskFor(t, LT), undefined, 'not counted as inspected, not found'); LT.cond = 0.15; run(t, 30); assert.ok(taskFor(t, LT), 'its fault is still reported at once');
  // the public sidewalk outside the parcel is not part of the walk
  for (const cp of WK.walkCheckpoints(t)) if (cp.kind === 'area') assert.ok(cp.x >= t.s.parcel.x0 && cp.x <= t.s.parcel.x1 && cp.y >= t.s.parcel.y0 && cp.y <= t.s.parcel.y1);
  const c = lot(39, 'chainnextdoor', 3); const el = c.objs('elevator')[0]; el.cond = 0.1; let ft = null;
  for (let k = 0; k < 31 && ft == null; k++) { step(c); if (taskFor(c, el)) ft = c.s.t; }
  assert.ok(ft != null, 'elevator failure reported at once (P-10)');
  toMinute(c, WK.WALK_START_MIN); const l1 = walkThrough(c);
  const upper = l1.total - l1.checked - l1.skipped.length; assert.equal(upper, 0);
  assert.ok(!l1.skipped.some((x) => x.why === 'elevator out'), 'stairs used while the elevator is out');
  for (const st of c.objs('stairs')) st.cstate = 'construction'; c.markDirty(); c.ensure();
  toMinute(c, WK.WALK_START_MIN); const l2 = walkThrough(c);
  assert.ok(l2.skipped.some((x) => x.why === 'elevator out'), 'upper floor reported, not walked'); assert.equal(l2.checked + l2.skipped.length, l2.total);
  console.log(`  no service point: skipped ${lt.skipped.length} (no route); Chain with no stairs and the elevator out skipped ${l2.skipped.filter((x) => x.why === 'elevator out').length} (elevator out)`);
});

await test('OQ-07B-3 the five save points continue identically: mid-route, at a checkpoint with finds, paused, interrupted at the counter, and with the elevator out mid-walk; old saves without walk state load', async () => {
  const same = async (sim, label, after = 400) => {
    const r = await reload(sim); const a = JSON.parse(JSON.stringify(sim.s)); assert.equal(JSON.stringify(r.s.walk), JSON.stringify(a.walk), label + ' walk saved');
    run(sim, after); run(r, after);
    assert.equal(JSON.stringify(r.s.walk), JSON.stringify(sim.s.walk), label + ' walk continues');
    assert.equal(JSON.stringify(r.s.walkLog), JSON.stringify(sim.s.walkLog), label + ' walk log');
    assert.equal(JSON.stringify(r.s.tasks), JSON.stringify(sim.s.tasks), label + ' tasks'); assert.equal(used(r), used(sim), label + ' Owner minutes');
    // whole state, both passed through the same save normalization (07A already rewrites quote marks in old thoughts)
    const [ns, nr] = [await reload(sim), await reload(r)];
    const diff = Object.keys({ ...ns.s, ...nr.s }).filter((k) => JSON.stringify(ns.s[k]) !== JSON.stringify(nr.s[k]));
    assert.deepEqual(diff, [], label + ' whole state differs in ' + diff.join(', '));
  };
  const a = lot(41); toMinute(a, WK.WALK_START_MIN); run(a, 4); assert.equal(a.s.walk.state, 'active'); await same(a, 'mid-route');
  const b = lot(42); const L = lightOf(b); L.cond = 0.3; toMinute(b, WK.WALK_START_MIN); const li = () => b.s.walk?.cps?.findIndex((c) => c.obj === L.id);
  while (!(b.s.walk && b.s.walk.cps && b.s.walk.i === li() && b.s.walk.need > 0 && b.s.walk.done)) step(b); await same(b, 'at a checkpoint with a find');
  const c = lot(43); toMinute(c, WK.WALK_START_MIN); run(c, 4); const o = owner(c); c.syncStaffWork(o); o.workUsed = ROLES.owner.workHours; step(c); assert.equal(c.s.walk.state, 'paused'); await same(c, 'paused', 1500);
  // a real counter interruption: find one in normal play
  let d = makeScenario('turnaround', 44); for (let k = 0; k < 6 * MIN_PER_DAY && d.s.walk?.why !== 'at the counter'; k++) step(d); if (d.s.walk?.why !== 'at the counter') d = null;
  assert.ok(d, 'a counter interruption during a walk in normal play'); await same(d, 'interrupted at the counter');
  const e = lot(50, 'chainnextdoor', 3); const eo = e.objs('elevator')[0]; e.wear(eo, eo.cond - 0.1); assert.equal(e.works(eo), false); toMinute(e, WK.WALK_START_MIN); run(e, 3); await same(e, 'elevator out mid-walk', 600);
  const f = lot(51); delete f.s.walk; delete f.s.walkLog; const r = await reload(f); assert.equal(r.s.walk, undefined); run(r, MIN_PER_DAY); assert.ok(r.s.walkLog.length >= 1, 'an older save starts walking normally');
  const g = lot(52); g.s.walk = { state: 'bogus' }; run(g, 2); assert.equal(g.s.walk ?? null, null, 'a damaged walk record is dropped, not crashed on');
});

await test('OQ-07B-4 / PB-11 critical failures are never delayed: fault-to-task time is identical to the 07A base in every walk policy (daily, every 2 days, weekly, Off) and for each kind of equipment', async () => {
  assert.ok(PARENT, 'base export argument required');
  const Base = await import(PARENT + '/js/scenarios.js');
  const timeTo = (sim, o) => { o.cond = 0.15; const t0 = sim.s.t; for (let k = 0; k < 120; k++) { sim.step(); const e = sim.events.find((x) => x.type === 'task_new'); sim.events.length = 0; if (e && sim.s.tasks.some((t) => t.id === e.task && t.obj === o.id)) return sim.s.t - t0; } return null; };
  const restore = instantDetection(Sim), restoreOps = withoutDailyOps(Sim), restoreGp11 = withoutGp11(Sim); let b, xs; // GP-08: only the parent comparisons here predate daily operations
  try { b = Base.makeScenario('chainnextdoor', 61); xs = WK.WALK_FREQ.map(() => makeScenario('chainnextdoor', 61)); for (const s of [b, ...xs]) { run(s, 3 * MIN_PER_DAY + 9 * 60 + 7); } } finally { restore(); restoreOps(); restoreGp11(); }
  for (let k = 0; k < xs.length; k++) assert.equal(behaviorJSON(xs[k].s), behaviorJSON(b.s), 'start from the same state as the base');
  WK.WALK_FREQ.forEach((f, k) => xs[k].dispatch({ type: 'policy', key: 'walk', v: f }));
  const kinds = ['light', 'camera', 'gate', 'elevator', 'hvac'];
  for (const kind of kinds) {
    const pick = (s) => Object.values(s.s.objects).find((o) => o.type === kind && o.cstate === 'operating' && !s.s.tasks.some((t) => t.obj === o.id));
    const ob = pick(b); if (!ob) continue; const tb = timeTo(b, ob);
    for (let k = 0; k < xs.length; k++) { const ox = xs[k].s.objects[ob.id]; assert.equal(timeTo(xs[k], ox), tb, `${kind} fault with walks ${WK.WALK_FREQ[k]}`); }
    console.log(`  ${kind}: fault to task ${tb} min in base and in all four walk policies`);
  }
});

await test('Against 07A 151da2e: with instant detection (as in Creative and the tutorial) the successor is identical minute by minute; with the default daily walk the first difference is a degraded-equipment or dirt task held for the walk', async () => {
  assert.ok(PARENT, 'base export argument required');
  const Base = await import(PARENT + '/js/scenarios.js');
  const restore = instantDetection(Sim), restoreOps = withoutDailyOps(Sim), restoreGp11 = withoutGp11(Sim); // GP-08: only the parent comparisons here predate daily operations
  try {
    for (const [id, seed] of [['ratereset', 71], ['chainnextdoor', 72]]) {
      const b = Base.makeScenario(id, seed), x = makeScenario(id, seed);
      for (let m = 0; m < 20 * MIN_PER_DAY; m++) {
        b.step(); x.step(); assert.equal(JSON.stringify(x.events), JSON.stringify(b.events), `${id} events at ${x.s.t}`); b.events.length = x.events.length = 0;
        if (x.s.t % 30 === 0) assert.equal(behaviorJSON(x.s), behaviorJSON(b.s), `${id} state at ${x.s.t}`);
      }
      assert.equal(x.s.walk, undefined);
    }
  } finally { restore(); restoreOps(); restoreGp11(); }
  const b = Base.makeScenario('ratereset', 73), x = makeScenario('ratereset', 73); let first = null, fields = [], held = [];
  for (let m = 0; m < 3 * MIN_PER_DAY && first == null; m++) { b.step(); x.step(); b.events.length = x.events.length = 0; const cb = behaviorJSON(b.s), cx = behaviorJSON(withoutWorkCategories(x.s)); if (cb !== cx) { first = x.s.t; const B0 = JSON.parse(cb), X0 = JSON.parse(cx); fields = Object.keys({ ...X0, ...B0 }).filter((k) => JSON.stringify(X0[k]) !== JSON.stringify(B0[k])); held = B0.tasks.filter((t) => !X0.tasks.some((u) => u.id === t.id)); } }
  assert.ok(first != null);
  assert.ok(fields.every((k) => ['walk', 'walkLog', 'tasks', 'nextId', 'staff'].includes(k)), 'only detection and walk fields differ first: ' + fields.join(','));
  for (const t of held) { const o = x.s.objects[t.obj]; assert.ok(t.type === 'clean' || t.type === 'cleanroom' || (t.type === 'repair' && o && o.cond >= 0.2), 'only a degraded or dirt task is held for the walk: ' + t.label); }
  console.log(`  default daily walk: first difference at minute ${first} (${fmtTime(first)}), fields ${fields.join(', ')}; held for the walk: ${held.map((t) => t.label).join(', ') || 'none'}`);
});

await test('Policy, modes and protected behavior: only valid walk settings are accepted; no policy is written to new games; Creative and the tutorial keep instant detection and create no walk; protected files unchanged; the Operate sheet shows the walk', async () => {
  const sim = lot(81);
  assert.equal(sim.dispatch({ type: 'policy', key: 'walk', v: 'hourly' }).ok, false); assert.equal(sim.dispatch({ type: 'policy', key: 'walker', v: 'clerk' }).ok, false);
  assert.equal(sim.s.policies.walk, undefined); assert.equal(WK.walkFreq(sim.s), 'daily'); assert.equal(WK.walkWho(sim.s), 'owner');
  for (const v of WK.WALK_FREQ) assert.equal(sim.dispatch({ type: 'policy', key: 'walk', v }).ok, true);
  const fresh = makeScenario('ratereset', 82); assert.equal(fresh.s.policies.walk, undefined); assert.equal(fresh.s.policies.walker, undefined);
  const cr = new Sim({ ...makeScenario('ratereset', 83).s, creative: true }); assert.equal(cr.walkDetection(), false); run(cr, 2 * MIN_PER_DAY); assert.equal(cr.s.walk, undefined);
  const tu = makeScenario('ratereset', 84); tu.s.tut = { on: true, done: false, beat: 0, flags: {} }; assert.equal(tu.walkDetection(), false);
  const prot = JSON.parse(readFileSync('tests/headless/protected-files.json', 'utf8')).files;
  for (const [f, v] of Object.entries(prot)) assert.equal(createHash('sha256').update(readFileSync(f)).digest('hex'), v.sha256, f);
  const mod = readFileSync('js/walks.js', 'utf8'); assert.ok(!/Math\.random|Date\.now/.test(mod), 'deterministic');
  assert.ok(!/^let |^var /m.test(mod), 'no module-level state');
  const ui = readFileSync('js/ui.js', 'utf8'); assert.ok(ui.includes('aria-label="Property walk"')); assert.ok(ui.includes('${this.walkPolicyItem()}'));
});

console.log(`ALL PASS: ${n} OCS-07B property walk groups; native headless only, rendered checks separate, physical Safari NOT TESTED`);
