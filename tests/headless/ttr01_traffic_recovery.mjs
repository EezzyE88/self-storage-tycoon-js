// TR-01 traffic self-recovery. Saves recorded on 2ddcf97 (the PX-02D4 review successor; released 550fbf2 locks the same
// way) where customer vehicles hold each other forever: the Custom Business Starter Day 93 public-drive lock (four
// departing cars south of the 15 ft gate, locked since 3:09 PM) and two one-way entry/exit gate layouts where an
// arriving and a leaving office visitor meet nose-to-nose on the public drive (captured 120 minutes before the lock).
// Plain Sim, one step per game minute; time only advances through sim.step().
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { Sim } from '../../js/sim.js';
import { RECOVER_MIN, recovering, vehicleStepAllowed, laneNear } from '../../js/security.js';
import { vehicleFootprint, overlapArea } from '../../js/vehiclegeometry.js';

let n = 0;
const ok = (name, fn) => { fn(); n++; console.log('PASS ' + name); };
const load = name => {
  const code = fs.readFileSync(new URL('./fixtures/' + name, import.meta.url), 'utf8').trim();
  const save = JSON.parse(zlib.gunzipSync(Buffer.from(code.slice(5), 'base64')).toString());
  const sim = new Sim(save.props[0].s); sim.ensure(); sim.events.length = 0; sim.s.speed = 1; return sim;
};
const LOCKED = 'tr01_2ddcf97_starter15_day93_locked.sst';
const PAIRS = [['tr01_2ddcf97_pair15_d5_s7_prelock.sst', [330, 334]], ['tr01_2ddcf97_mixedpair15_d3_s7_prelock.sst', [74, 78]]];

// Drive `minutes`, checking continuous movement (at most one 0.34-cell step a minute) and money only through the ledger.
function drive(sim, minutes, watch = () => {}) {
  const s = sim.s, still = new Map(), out = { maxStill: 0, recover: 0, events: {}, ledger: 0 };
  const cash0 = s.cash, money = sim.money.bind(sim);
  sim.money = (amt, ...r) => { out.ledger += amt; return money(amt, ...r); };
  for (let m = 0; m < minutes; m++) {
    const prev = new Map(s.vehicles.map(v => [v.id, [v.x, v.y]]));
    sim.step();
    for (const e of sim.events) { out.events[e.type] = (out.events[e.type] || 0) + 1; if (e.type === 'traffic_recover') out.recover++; }
    sim.events.length = 0;
    for (const v of s.vehicles) {
      const p = prev.get(v.id); if (p) assert.ok(Math.hypot(v.x - p[0], v.y - p[1]) <= .340001, 'no teleportation');
      const q = still.get(v.id), same = q && Math.abs(q.x - v.x) < 1e-6 && Math.abs(q.y - v.y) < 1e-6;
      const k = same && v.parked == null ? q.n + 1 : 0; still.set(v.id, { x: v.x, y: v.y, n: k }); out.maxStill = Math.max(out.maxStill, k);
    }
    watch(m);
  }
  delete sim.money;
  assert.ok(Math.abs(s.cash - cash0 - out.ledger) < 0.005, 'every cash change is a ledger entry');
  return out;
}

ok('TR-01 the Day 93 Starter public-drive lock clears by ordinary driving and traffic keeps flowing', () => {
  const sim = load(LOCKED), s = sim.s, four = [706, 708, 710, 712];
  assert.deepEqual(s.vehicles.map(v => v.id).sort(), four, 'the recorded lock: four departing customer cars');
  const r = drive(sim, 1440);
  assert.ok(r.maxStill <= RECOVER_MIN, 'no vehicle stands still longer than the recovery wait (' + r.maxStill + ')');
  for (const id of four) assert.ok(!s.vehicles.some(v => v.id === id), 'car ' + id + ' left the property');
  assert.ok(r.recover >= 1 && r.recover <= 4, 'recovery used only by the locked cars');
  if (process.env.TR01_DEBUG) console.log(r.events);
  assert.ok((r.events.arrive || 0) >= 2 && (r.events.keypad_ok || 0) >= 2, 'customers keep arriving and are let through the gate');
  assert.ok(s.vehicles.every(v => !v.recover), 'recovery ends once each car is clear');
});

ok('TR-01 waits shorter than the recovery threshold keep their hold (no early easing through other vehicles)', () => {
  const sim = load(LOCKED), s = sim.s, at = new Map(s.vehicles.map(v => [v.id, [v.x, v.y]]));
  drive(sim, RECOVER_MIN - 1, () => assert.ok(s.vehicles.every(v => !recovering(sim, v)), 'nobody recovers before ' + RECOVER_MIN + ' min'));
  for (const v of s.vehicles) assert.deepEqual([v.x, v.y], at.get(v.id), 'locked car ' + v.id + ' still waiting');
  drive(sim, 3);
  assert.ok(s.vehicles.some(v => { const p = at.get(v.id); return Math.hypot(v.x - p[0], v.y - p[1]) > .01; }), 'after the threshold a locked car moves');
});

ok('TR-01 an easing vehicle still obeys a closed gate and one-way lanes', () => {
  const sim = load(LOCKED), s = sim.s, gate = sim.objs('gate')[0], lane = sim.D.security.lanes.find(l => l.gate === gate);
  const c = lane.row[1] ?? lane.row[0], veh = s.vehicles[0];
  veh.x = c.ox + .5; veh.y = c.oy + .5; veh.hx = -gate.out[0]; veh.hy = -gate.out[1]; veh.parked = null;
  Object.defineProperty(veh, 'stall', { value: s.t - 10 * RECOVER_MIN, writable: true, configurable: true, enumerable: false });
  for (const o of s.vehicles) if (o !== veh) { o.x = 40.5; o.y = 31.5 - o.id % 3; } // nothing else in the way
  assert.ok(recovering(sim, veh));
  gate.open[lane.panel] = 0;
  assert.equal(vehicleStepAllowed(sim, veh, c.x + .5, c.y + .5, c.inside, .34), false, 'closed gate holds an easing vehicle');
  gate.open[lane.panel] = 1;
  assert.equal(vehicleStepAllowed(sim, veh, c.x + .5, c.y + .5, c.inside, .34), true, 'open gate admits it');
  assert.equal(JSON.stringify(veh).includes('recover') || JSON.stringify(veh).includes('stall'), false, 'marks are never saved');
  // One-way entry gate: an easing vehicle may not leave through it.
  const p = load(PAIRS[0][0]), entry = p.objs('gate').find(g => g.lanes === 'in'), L = p.D.security.lanes.find(l => l.gate === entry);
  const e = L.row[1], car = p.s.vehicles[0];
  car.x = e.x + .5; car.y = e.y + .5; car.hx = entry.out[0]; car.hy = entry.out[1]; car.parked = null; entry.open[L.panel] = 1;
  for (const o of p.s.vehicles) if (o !== car) { o.x = 1.5; o.y = 31.5; }
  Object.defineProperty(car, 'stall', { value: p.s.t - 10 * RECOVER_MIN, writable: true, configurable: true, enumerable: false });
  assert.ok(recovering(p, car));
  assert.equal(vehicleStepAllowed(p, car, e.ox + .5, e.oy + .5, e.outside, .34), false, 'no wrong-way exit through an entry-only gate');
});

ok('TR-01 save and load during recovery: marks are not saved, the load is exact and the lock still clears', () => {
  const sim = load(LOCKED);
  drive(sim, RECOVER_MIN + 2);
  assert.ok(sim.s.vehicles.some(v => v.recover), 'a car is easing through at the save');
  const json = JSON.stringify(sim.s);
  assert.equal(/"(recover|stall)"/.test(json), false, 'transient marks are not in the save');
  const again = new Sim(JSON.parse(json)); again.ensure(); again.events.length = 0; again.s.speed = 1;
  assert.equal(JSON.stringify(again.s), json, 'loaded state is identical');
  const r = drive(again, 600);
  assert.ok(r.maxStill <= RECOVER_MIN, 'the reloaded run clears too (' + r.maxStill + ')');
  for (const id of [706, 708, 710, 712]) assert.ok(!again.s.vehicles.some(v => v.id === id), 'car ' + id + ' left after reload');
});

ok('TR-01 one-way entry/exit gates: office visitors meeting nose-to-nose on the public drive both get through', () => {
  for (const [name, pair] of PAIRS) {
    const sim = load(name), s = sim.s;
    assert.deepEqual(sim.objs('gate').map(g => g.lanes).sort(), ['in', 'out']);
    const r = drive(sim, 720, () => {
      // No moving overlap inside the gate lanes: recovery happens on the public drive, never through a gate.
      const V = s.vehicles.filter(v => v.parked == null), lanes = sim.D.security.lanes;
      for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++)
        if (overlapArea(vehicleFootprint(V[i]), vehicleFootprint(V[j])) > 1e-8)
          assert.ok(!lanes.some(l => laneNear(l, V[i].x, V[i].y, 1) && laneNear(l, V[j].x, V[j].y, 1)), name + ': no overlap in a gate lane');
    });
    assert.ok(r.maxStill <= RECOVER_MIN, name + ': longest hold ' + r.maxStill);
    for (const id of pair) assert.ok(!s.vehicles.some(v => v.id === id), name + ': visitor car ' + id + ' left');
    assert.ok(r.recover >= 1, name + ': the head-on pair needed recovery');
  }
});

console.log('ALL PASS: ' + n + ' TR-01 traffic recovery groups');
