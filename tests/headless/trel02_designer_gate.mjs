// REL-02: Scenario Designer Demolish journal (REL-02A) and compact 10 ft gate visitor/arrival deadlock (REL-02B).
// REL-02A: a Designer Demolish (or gate removal) was journaled with its live removal review stamp. That stamp carries a
// transient per-session review identity, so any later replay (Menu audit, Save, Playtest, Resume) refused the command
// and the Menu that holds Undo, Save, Playtest and Exit could not open.
// REL-02B: a public (office) visitor leaving across a compact two-way gate throat and a customer arriving for that gate
// met nose-to-nose on the shared drive cell and never moved again. The four captured states were recorded on released
// 78b9b16 (Grok's compact-gate harness spec) two hours before the vehicles stopped; on 78b9b16 each locks within six
// hours (same vehicle ids as Grok's lock saves). They are loaded unchanged.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { Designer } from '../../js/designer.js';
import { replayLayout, fiveFloorLayout } from '../../js/sdk-layout.js';
import { composeScenario } from '../../js/sdk-scenarios.js';
import { Sim } from '../../js/sim.js';
import { vehicleFootprint, overlapArea } from '../../js/vehiclegeometry.js';
import { laneNear } from '../../js/security.js';
let passes = 0;
const ok = (name, fn) => { fn(); passes++; console.log('PASS ' + name); };

globalThis.document ??= { createElement: () => ({ setAttribute() {}, set textContent(v) {}, className: '' }) };
const stored = new Map(); globalThis.localStorage = { getItem: k => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, v) }; globalThis.confirm = () => true;
const modal = { innerHTML: '', querySelector: () => null };
const ui = { modal, title: true, toasts: [], root: { classList: { toggle() {}, remove() {} }, querySelector() { return null; } }, $() { return modal; },
  closeModal() { modal.innerHTML = ''; }, popupBlocks: new Set(), setMeta() {}, renderActionBar() {}, toast(m) { this.toasts.push(m); }, showTitle() { this.title = true; }, pauseForPopup() {} };
const demo = replayLayout({ width: 40, depth: 28, market: 'maple', commands: [] }).sim;
const g = { sim: demo, demo, company: null, ui, attach(sim) { this.sim = sim; } };
const sig = sim => JSON.stringify(Object.values(sim.s.objects).map(o => [o.type, o.x, o.y, o.f || 0, o.w, o.h, o.floors, o.cstate, o.size]).sort()) + '|' + sim.s.ground.join('');
const demolishArgs = o => ({ tool: 'demolish', a: { x: o.x, y: o.y }, b: { x: o.x, y: o.y }, f: o.f || 0, targetId: o.id });
// What the UI sends on Confirm (ui.js replan): the reviewed target, its review stamp and its removal descriptor.
const uiDemolish = (sim, o) => { const a = demolishArgs(o), q = sim.plan(a); return { type: 'build', ...a, quoteStamp: q.operation?.stamp, removalTarget: q.operation?.descriptor }; };

const d = new Designer(g);
ok('REL-02A Designer Demolish journals the exact target without the transient review stamp', () => {
  d.begin(fiveFloorLayout(), { name: 'Five-floor storage', cash: 80000, inheritedLeases: 0, demand: 1, deadline: 60, goals: [{ k: 'occ', v: .8 }], staff: [] });
  const n = d.layout.commands.length, light = g.sim.objs('light')[0];
  assert.equal(g.sim.dispatch(uiDemolish(g.sim, light)).ok, true);
  const last = d.layout.commands.at(-1);
  assert.equal(d.layout.commands.length, n + 1);
  assert.equal(last.tool, 'demolish'); assert.equal(last.targetId, light.id);
  assert.deepEqual(last.removalTarget, { kind: 'object', id: light.id });
  assert.equal('quoteStamp' in last, false);
  assert.ok(JSON.stringify(stored.get('sst-designer-sdk01-v1')).length < 200000, 'draft no longer carries a full-state stamp per removal');
});
ok('REL-02A Menu audit, repeated replays and draft reload reproduce the demolished design', () => {
  for (let k = 0; k < 3; k++) assert.equal(sig(replayLayout(d.layout, { finish: false }).sim), sig(g.sim));
  assert.doesNotThrow(() => d.panel());
  assert.match(modal.innerHTML, /data-a="designerUndo"/); assert.match(modal.innerHTML, /data-a="designerSave"/);
  assert.match(modal.innerHTML, /data-a="designerTest"/); assert.match(modal.innerHTML, /data-a="designerExit"/);
  const rec = JSON.parse(stored.get('sst-designer-sdk01-v1')).draft;
  assert.equal(sig(replayLayout(rec.layout, { finish: false }).sim), sig(g.sim));
});
ok('REL-02A gate-removal-shaped Demolish (target id + stamp, no descriptor) journals and replays; a blocked gate removal is refused', () => {
  const e = new Designer(g); e.begin(fiveFloorLayout()); const n = e.layout.commands.length;
  const gate = g.sim.objs('gate')[0], gq = g.sim.plan(demolishArgs(gate));
  assert.equal(g.sim.dispatch({ type: 'build', ...demolishArgs(gate), quoteStamp: gq.operation?.stamp }).ok, false, 'retained units still need this gate');
  assert.equal(e.layout.commands.length, n);
  const cam = g.sim.objs('camera')[0] || g.sim.objs('light')[0], q = g.sim.plan(demolishArgs(cam));
  const r = g.sim.dispatch({ type: 'build', ...demolishArgs(cam), quoteStamp: q.operation?.stamp });
  assert.equal(r.ok, true, r.msg);
  assert.equal('quoteStamp' in e.layout.commands.at(-1), false);
  assert.equal(sig(replayLayout(e.layout, { finish: false }).sim), sig(g.sim));
  assert.doesNotThrow(() => e.panel()); assert.match(modal.innerHTML, /data-a="designerUndo"/);
  e.action('designerUndo'); assert.equal(e.layout.commands.length, n); e.exit();
});
ok('REL-02A a 78b9b16 draft with a stale journaled stamp resumes, audits, saves and plays', () => {
  // On 78b9b16 the stamp was journaled; its identity belonged to the session that made it, never to a replay.
  const other = replayLayout(fiveFloorLayout(), { finish: false }).sim, light = other.objs('light')[0];
  const stale = uiDemolish(other, light);
  const layout = { ...fiveFloorLayout(), nativeEdits: true, commands: [...fiveFloorLayout().commands, stale] };
  for (let k = 0; k < 3; k++) assert.doesNotThrow(() => replayLayout(layout, { finish: false }));
  const e = new Designer(g); e.begin(layout); assert.equal(e.layout.commands.length, layout.commands.length);
  assert.doesNotThrow(() => e.panel()); assert.match(modal.innerHTML, /data-a="designerUndo"/);
  e.action('designerUndo'); assert.equal(e.layout.commands.length, layout.commands.length - 1); e.exit();
});
ok('REL-02A live construction validation still refuses missing, forged, other-session and reused review stamps', () => {
  const sim = replayLayout(fiveFloorLayout(), { finish: false }).sim, light = sim.objs('light')[0], a = demolishArgs(light);
  const q = sim.plan(a), refused = /Removal review changed/;
  assert.match(sim.dispatch({ type: 'build', ...a }).msg, refused);
  assert.match(sim.dispatch({ type: 'build', ...a, quoteStamp: 'forged' }).msg, refused);
  const elsewhere = replayLayout(fiveFloorLayout(), { finish: false }).sim;
  assert.match(sim.dispatch({ type: 'build', ...a, quoteStamp: elsewhere.plan(a).operation.stamp }).msg, refused);
  assert.equal(sim.dispatch({ type: 'build', ...a, quoteStamp: q.operation.stamp }).ok, true);
  assert.match(sim.dispatch({ type: 'build', ...a, quoteStamp: q.operation.stamp }).msg, refused);
  // A journal whose target no longer matches the replayed facility is refused, not silently re-targeted.
  const bad = { ...fiveFloorLayout(), nativeEdits: true, commands: [...fiveFloorLayout().commands, { type: 'build', ...a, targetId: 99999, removalTarget: { kind: 'object', id: 99999 } }] };
  assert.throws(() => replayLayout(bad, { finish: false }), /Command \d+ \(demolish\)/);
});
ok('REL-02A a design command that no longer replays keeps Menu, Undo, Save refusal and Exit reachable', () => {
  const e = new Designer(g); e.begin(fiveFloorLayout());
  const at = g.sim.objs('light')[0]; e.layout.commands.push({ type: 'build', ...demolishArgs(at), targetId: 99999, removalTarget: { kind: 'object', id: 99999 } });
  assert.doesNotThrow(() => e.panel());
  assert.match(modal.innerHTML, /Needs work/); assert.match(modal.innerHTML, /role="alert"/);
  for (const a of ['designerUndo', 'designerSave', 'designerTest', 'designerExit']) assert.match(modal.innerHTML, new RegExp(`data-a="${a}"`));
  e.action('designerSave'); assert.match(ui.toasts.at(-1), /Command \d+ \(demolish\)/); assert.equal(e.active, true);
  e.action('designerUndo'); assert.doesNotThrow(() => e.panel()); assert.doesNotMatch(modal.innerHTML, /role="alert"/);
  e.action('designerExit'); assert.equal(e.active, false);
});

const load = name => {
  const code = fs.readFileSync(new URL('./fixtures/' + name, import.meta.url), 'utf8').trim();
  const save = JSON.parse(zlib.gunzipSync(Buffer.from(code.slice(5), 'base64')).toString());
  assert.equal(save.saveGeneration, Sim.saveGeneration);
  const sim = new Sim(save.props[0].s); sim.ensure(); sim.events.length = 0; sim.s.speed = 1; return sim;
};
// Continuous driving from a captured state: every vehicle step is ordinary movement (at most one 0.34-cell drive step),
// no hull overlap appears, no two vehicles stand still together for 240 minutes, and the pair that locked on 78b9b16 leave.
function drive(sim, minutes, pair) {
  const s = sim.s, t0 = s.t, still = new Map(), entered = new Set(); let trips = 0; const act = new Set(s.agents.filter(a => a.kind === 'cust').map(a => a.id));
  while (s.t < t0 + minutes) {
    for (const v of s.vehicles) if (pair.includes(v.id) && s.secure[sim.idx(Math.floor(v.x), Math.floor(v.y))]) entered.add(v.id);
    const prev = new Map(s.vehicles.map(v => [v.id, [v.x, v.y]]));
    sim.step(); sim.events.length = 0;
    for (const v of s.vehicles) {
      const p = prev.get(v.id); if (p) assert.ok(Math.hypot(v.x - p[0], v.y - p[1]) <= .340001, 'no teleportation');
      const q = still.get(v.id), same = q && Math.abs(q.x - v.x) < 1e-6 && Math.abs(q.y - v.y) < 1e-6;
      still.set(v.id, { x: v.x, y: v.y, n: same && v.parked == null ? q.n + 1 : 0 });
    }
    assert.ok(s.vehicles.filter(v => still.get(v.id).n >= 240).length < 2, 'no two vehicles held for 240 minutes (day ' + sim.day + ')');
    // Hull overlap: none between the pair that locked on 78b9b16 (it overlapped nose-to-nose there), and none between moving
    // vehicles at the gate (Grok's 2.5-cell gate zone). Parked-bay and public-street following overlaps are pre-existing
    // and measured separately in qualification. Not map(vehicleFootprint): map passes (index, array) as x, y.
    const V = s.vehicles, H = V.map(v => vehicleFootprint(v)), lanes = sim.D.security.lanes;
    for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) {
      if (!(overlapArea(H[i], H[j]) > 1e-8)) continue;
      assert.ok(!(pair.includes(V[i].id) && pair.includes(V[j].id)), 'captured pair does not overlap');
      assert.ok(V[i].parked != null || V[j].parked != null || !lanes.some(l => laneNear(l, V[i].x, V[i].y, 2.5) || laneNear(l, V[j].x, V[j].y, 2.5)), 'no moving hull overlap at the gate');
    }
    const ids = new Set(s.agents.filter(a => a.kind === 'cust').map(a => a.id)); for (const i of act) if (!ids.has(i)) { trips++; act.delete(i); } for (const i of ids) act.add(i);
  }
  // The visitor has left; the arriving customer has passed the gate into the yard (and may be on its way out again).
  for (const id of pair) assert.ok(!s.vehicles.some(v => v.id === id) || entered.has(id), 'vehicle ' + id + ' cleared the gate approach');
  return trips;
}
const captured = [
  ['rel02_78b9b16_d2_s7_prelock.sst', [407, 415], '2x seed 7 Day 23'],
  ['rel02_78b9b16_d5_s5_prelock.sst', [683, 689], '5x seed 5 Day 8'],
  ['rel02_78b9b16_d5_s7_prelock.sst', [1746, 1754], '5x seed 7 Day 20'],
  ['rel02_78b9b16_tbf01_d3_s19_prelock.sst', [808, 812], 'BF-01 config 3x seed 19 Day 24'],
];
for (const [file, pair, label] of captured) ok(`REL-02B captured ${label}: visitor and arriving customer pass the compact gate without a deadlock`, () => {
  const sim = load(file);
  const roles = pair.map(id => sim.s.agents.find(a => a.veh === id)).map(a => a && (a.publicVisit ? 'public' : a.gateId != null ? 'gate' : '?'));
  assert.ok(roles.includes('public') || roles.includes('gate'), 'captured pair present');
  assert.ok(drive(sim, 12 * 60, pair) >= 2, 'trips continue');
});
ok('REL-02B save/load during the captured approach continues identically', () => {
  const a = load('rel02_78b9b16_d2_s7_prelock.sst');
  for (let k = 0; k < 150; k++) { a.step(); a.events.length = 0; }
  const b = new Sim(JSON.parse(JSON.stringify(a.s))); b.ensure(); b.events.length = 0;
  for (let k = 0; k < 600; k++) { a.step(); a.events.length = 0; b.step(); b.events.length = 0; }
  assert.equal(JSON.stringify(b.s.vehicles), JSON.stringify(a.s.vehicles));
  assert.equal(JSON.stringify(b.s.agents), JSON.stringify(a.s.agents));
});
ok('REL-02B arbitration: visitor departure and gate arrival hold for each other only across a compact two-way throat', () => {
  const setup = feet => {
    const layout = fiveFloorLayout(); layout.commands.find(c => c.tool === 'gate').gateFeet = feet;
    const sim = composeScenario({ version: 1, layout, name: 'Gate ' + feet, cash: 50000, goals: [{ k: 'occ', v: 1 }], deadline: null, demand: 1 }, 7);
    const s = sim.s, gate = sim.objs('gate')[0]; s.vehicles = []; s.agents = [];
    const row = xs => xs.map(x => sim.idx(x, 24)), col = ys => ys.map(y => sim.idx(16, y));
    const visitor = { id: -1, type: 'sedan', x: 12.5, y: 24.5, hx: 1, hy: 0, path: null, pi: 0, parked: null };
    const arrival = { id: -3, type: 'suv', x: 16.5, y: 27.5, hx: 0, hy: -1, path: col([27, 26, 25, 24, 23, 22, 21, 20]), pi: 0, parked: null };
    s.vehicles.push(visitor, arrival);
    s.agents.push({ id: -2, kind: 'cust', veh: -1, st: 'leave', publicVisit: true }, { id: -4, kind: 'cust', veh: -3, st: 'arrive', gateId: gate.id });
    return { sim, gate, visitor, arrival, across: row([12, 13, 14, 15, 16, 17, 18]), short: row([9, 10, 11, 12]) };
  };
  const c = setup(10); assert.equal(c.gate.w, 2);
  assert.equal(c.sim.opposedAtGate(c.across, c.visitor), true, 'visitor holds at its bay for the arriving customer');
  assert.equal(c.sim.opposedAtGate(c.short, c.visitor), false, 'a visitor route clear of the throat is not held');
  c.visitor.path = c.across; c.arrival.path = null;
  assert.equal(c.sim.opposedAtGate([27, 26, 25, 24, 23, 22, 21, 20].map(y => c.sim.idx(16, y)), c.arrival), true, 'arrival waits at the street while the visitor crosses');
  c.visitor.pi = 6; // the visitor is past the shared cell
  assert.equal(c.sim.opposedAtGate([27, 26, 25, 24, 23, 22, 21, 20].map(y => c.sim.idx(16, y)), c.arrival), false, 'arrival proceeds once the visitor is clear');
  const w = setup(15); assert.equal(w.gate.w, 3);
  assert.equal(w.sim.opposedAtGate(w.across, w.visitor), false, '15 ft gate keeps 78b9b16 behavior');
});
assert.equal(passes, 12);
console.log(`ALL PASS: ${passes} REL-02 Designer journal and compact gate groups`);
