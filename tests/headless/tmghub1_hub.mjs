// MG-HUB-1 Activity Hub (native Sim): registry of all 25 catalogue IDs; MG-10 Cart Roundup claims only genuine,
// available stray-cart jobs; exclusive Owner claim (Send Owner, delegation, vendors and Porters cannot take it);
// leave refunds the hours and returns the job unchanged; a reload releases any claim; completion settles exactly once
// through finishTask; stale, wrong-property and repeated tokens are refused; money, rent, RNG, reputation and the
// clock are untouched; save/reload continues identically; every stray cart and corral is reachable on SST's own
// walk graph with a cart. MG-01 keeps its own contract (tmg01_* unchanged). No rendered claim here.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeMaple } from '../../js/maple.js';
import { Sim } from '../../js/sim.js';
import { WORK } from '../../js/data.js';
import { toMin } from '../../js/worktime.js';
import { HUB_CATALOGUE, HUB_ACTIVITIES, hubActivityFor, cartJobCheck, cartJobs, cartForJob } from '../../js/hub.js';
import { moveOutCheck } from '../../js/moveout.js';
let passes = 0;
const test = (label, fn) => { fn(); passes++; console.log('PASS', label); };
const owner = (sim) => sim.s.staff.find((x) => x.role === 'owner');
const econ = (s) => JSON.stringify({ cash: s.cash, ledger: s.ledger.length, rng: s.rngS, rep: s.rep, reputation: s.reputation, speed: s.speed, t: s.t, leases: Object.keys(s.leases).length, finance: s.finance });
function setup(seed = 17) {
  const sim = makeMaple(seed); sim.s.tut = { on: false, done: true, flags: {} }; sim.s.lesson = null; sim.s.speed = 0;
  sim.s.t = 40 * 1440 + 9 * 60; sim.s.tasks = [];
  return sim;
}
// Leave n corral carts loose on walkable ground some steps from their corral, as a shopper would, and let the
// simulation raise its own recovery jobs.
function strand(sim, n = 2, damaged = 0) {
  const s = sim.s, corral = sim.objs('corral')[0], start = sim.taskCell({ type: 'x', obj: corral.id });
  const d = sim.distField([sim.node(start.f, start.x, start.y)], (m) => sim.pedNbr(m));
  const far = [...d].filter(([m, k]) => k >= 6 && ((m / (s.W * s.H)) | 0) === 0).map(([m]) => sim.unnode(m));
  const out = [];
  for (const c of s.carts.filter((c) => c.st === 'corral').slice(0, n)) {
    const cell = far[(out.length * 7) % far.length];
    c.st = out.length < damaged ? 'damaged' : 'stranded'; if (c.st === 'damaged') c.cond = 0.1; c.corral = null; c.f = 0; c.x = cell.x + 0.5; c.y = cell.y + 0.5; c.since = s.t - 60;
    out.push(c);
  }
  sim.generateTasks();
  return out.map((c) => s.tasks.find((t) => t.type === 'carts' && t.cart === c.id));
}

test('registry: all 25 catalogue IDs, unique and in order, matching the D-03 catalogue names; MG-01, MG-02 and MG-10 live', () => {
  assert.equal(HUB_CATALOGUE.length, 25);
  assert.deepEqual(HUB_CATALOGUE.map((x) => x.id), Array.from({ length: 25 }, (_, i) => `MG-${String(i + 1).padStart(2, '0')}`));
  assert.deepEqual(HUB_CATALOGUE.filter((x) => x.status === 'live').map((x) => x.id), ['MG-01', 'MG-02', 'MG-03', 'MG-04', 'MG-06', 'MG-07', 'MG-08', 'MG-09', 'MG-10', 'MG-11', 'MG-12', 'MG-13', 'MG-14', 'MG-15', 'MG-16', 'MG-17', 'MG-18', 'MG-19', 'MG-20', 'MG-21', 'MG-22', 'MG-25']); // MG-HUB-5R3: MG-03/MG-04 live as the leasing consultation and tour; // MG-HUB-3 made MG-02 (Lost-Key Service) live; MG-HUB-4 made MG-07/08/09 (Maintenance Service) live; the other 19 stay planned
  assert.ok(Object.isFrozen(HUB_CATALOGUE[0]));
  const csv = new URL('../fixtures/mghub1/catalogue_names.txt', import.meta.url);
  const names = readFileSync(csv, 'utf8').trim().split('\n');
  const norm = (x) => x.toLowerCase().replace(/[^a-z]/g, '');
  assert.deepEqual(HUB_CATALOGUE.map((x) => norm(x.title)), names.map(norm));
  assert.equal(hubActivityFor({ type: 'makeready' }).id, 'MG-01'); assert.equal(hubActivityFor({ type: 'carts' }).id, 'MG-10'); assert.equal(hubActivityFor({ type: 'repair' }), null);
  assert.equal(HUB_ACTIVITIES['MG-01'].start, 'mg01Start');
});
test('legacy state: constructor creates no hub state and changes nothing', () => {
  const sim = setup(); strand(sim, 2); const before = JSON.stringify(sim.s); const again = new Sim(JSON.parse(before));
  assert.equal(again.s.hub, undefined); assert.equal(JSON.stringify(again.s.tasks), JSON.stringify(JSON.parse(before).tasks));
  const bad = JSON.parse(before); bad.hub = { v: 1, sessions: -1, done: 'x' }; assert.deepEqual(new Sim(bad).s.hub, { v: 1, sessions: 0, done: 0 });
  const junk = JSON.parse(before); junk.hub = [2]; assert.equal(new Sim(junk).s.hub, undefined);
});
test('eligibility: only genuine, available, unclaimed stray-cart jobs with Owner hours and a route', () => {
  const sim = setup(), [t] = strand(sim, 1);
  assert.equal(t.label.startsWith('Recover cart'), true); assert.equal(cartJobCheck(sim, t).ok, true); assert.equal(cartJobs(sim).length, 1);
  for (const [k, v] of [['assigned', owner(sim).id], ['queued', true], ['vendor', 99], ['prog', 0.2], ['unreachable', sim.s.t]]) { const old = t[k]; t[k] = v; assert.equal(cartJobCheck(sim, t).ok, false, k); t[k] = old; }
  t.phase = 2; assert.equal(cartJobCheck(sim, t).why, 'job'); t.phase = 1;
  const c = sim.cartById(t.cart); c.st = 'inuse'; assert.equal(cartJobCheck(sim, t).why, 'cart'); c.st = 'stranded';
  sim.s.agents[0].cart = c.id; assert.equal(cartJobCheck(sim, t).why, 'cart'); delete sim.s.agents[0].cart;
  owner(sim).workDay = sim.day; owner(sim).workUsed = 7.9; assert.equal(cartJobCheck(sim, t).why, 'hours'); assert.equal(sim.dispatch({ type: 'hubCartStart', task: t.id }).ok, false); owner(sim).workUsed = 0;
  sim.s.tut = { on: true, done: false, beat: 2, flags: {} }; assert.equal(cartJobCheck(sim, t).why, 'guided'); sim.s.tut = { on: false, done: true, flags: {} };
  sim.s.lesson = { id: 'x' }; assert.equal(cartJobCheck(sim, t).why, 'guided'); sim.s.lesson = null;
  assert.equal(cartJobCheck(sim, { ...t }).why, 'job'); assert.equal(cartJobCheck(sim, t).ok, true);
});
test('claim: exclusive to the Owner; Send Owner, delegation, vendors and Porters cannot take it; hours booked as Send Owner', () => {
  const sim = setup(), [t] = strand(sim, 1), o = owner(sim);
  sim.dispatch({ type: 'hire', role: 'porter' }); const e0 = econ(sim.s);
  const left0 = toMin(sim.workRemaining(o)), need = toMin(sim.taskHours(t));
  const r = sim.dispatch({ type: 'hubCartStart', task: t.id }); assert.equal(r.ok, true, r.msg); assert.equal(r.cart, t.cart);
  assert.equal(t.assigned, o.id); assert.equal(t.hubClaim.token, r.token); assert.equal(toMin(sim.workRemaining(o)), left0 - need);
  assert.equal(sim.dispatch({ type: 'ownerTask', task: t.id, forceOwner: true }).ok, false);
  assert.equal(sim.dispatch({ type: 'delegateTask', task: t.id }).ok, false);
  assert.equal(sim.dispatch({ type: 'callVendor', task: t.id }).ok, false);
  assert.equal(sim.dispatch({ type: 'hubCartStart', task: t.id }).ok, false); // double tap
  assert.equal(moveOutCheck(sim, t).ok, false);
  const ag = sim.s.agents.find((a) => a.role === 'porter'); assert.ok(ag); assert.equal(sim.pickTask(ag, false), false);
  assert.ok(!sim.s.agents.some((a) => a.task === t.id));
  assert.equal(econ(sim.s), e0);
});
test('leave: the job returns unchanged, hours refunded, cart untouched; stale tokens refused', () => {
  const sim = setup(), [t] = strand(sim, 1), o = owner(sim);
  const tBefore = JSON.stringify(t), cBefore = JSON.stringify(sim.cartById(t.cart)), used0 = o.workUsed, e0 = econ(sim.s);
  const r = sim.dispatch({ type: 'hubCartStart', task: t.id });
  assert.equal(sim.dispatch({ type: 'hubCartLeave', token: r.token }).ok, true);
  const now = sim.s.tasks.find((x) => x.id === t.id); const a = JSON.parse(JSON.stringify(now)), b = JSON.parse(tBefore);
  for (const k of ['workBooked', 'workBookedDay', 'workBookedProg', 'workHours']) { delete a[k]; delete b[k]; }
  assert.equal(a.queued, false); delete a.queued; // released claims are explicitly not queued (as MG-01)
  assert.deepEqual(a, b); assert.equal(now.assigned, null); assert.equal(JSON.stringify(sim.cartById(t.cart)), cBefore);
  assert.equal(toMin(o.workUsed || 0), toMin(used0 || 0)); assert.equal(econ(sim.s), e0);
  assert.equal(sim.dispatch({ type: 'hubCartLeave', token: r.token }).ok, false);
  assert.equal(sim.dispatch({ type: 'hubCartFinish', token: r.token }).ok, false);
  assert.equal(cartJobCheck(sim, now).ok, true);
});
test('finish: settles exactly once through finishTask (cart home, condition, Owner hours and work report); repeats refused', () => {
  for (const seed of [17, 23, 31]) {
    const sim = setup(seed), [a, b] = strand(sim, 2, 1), o = owner(sim), e0 = econ(sim.s);
    const ca = sim.cartById(a.cart); assert.equal(ca.st, 'damaged'); assert.equal(a.label, 'Repair damaged cart');
    const rep0 = JSON.stringify(sim.s.workReport), left0 = toMin(sim.workRemaining(o)), need = toMin(sim.taskHours(a));
    const r = sim.dispatch({ type: 'hubCartStart', task: a.id }); const f = sim.dispatch({ type: 'hubCartFinish', token: r.token });
    assert.equal(f.ok, true, f.msg); assert.ok(!sim.s.tasks.includes(a));
    assert.equal(ca.st, 'corral'); assert.equal(ca.corral, ca.home); assert.equal(ca.cond, 1); assert.equal(ca.x, sim.s.objects[ca.home].x);
    assert.equal(toMin(sim.workRemaining(o)), left0 - need); assert.notEqual(JSON.stringify(sim.s.workReport), rep0);
    assert.equal(sim.s.hub.done, 1); assert.equal(sim.dispatch({ type: 'hubCartFinish', token: r.token }).ok, false);
    assert.equal(sim.s.hub.done, 1); assert.equal(econ(sim.s), e0);
    assert.ok(sim.s.tasks.includes(b)); assert.equal(cartJobCheck(sim, b).ok, true); // the other job is untouched
    const ev = sim.events || []; void ev;
  }
});
test('reload and owner leaving: a saved claim is released on load with hours refunded; detaching the Owner releases it', () => {
  const sim = setup(), [t] = strand(sim, 1), o = owner(sim), used0 = toMin(o.workUsed || 0);
  const r = sim.dispatch({ type: 'hubCartStart', task: t.id }); assert.ok(r.ok);
  const back = new Sim(JSON.parse(JSON.stringify(sim.s))), bt = back.s.tasks.find((x) => x.id === t.id);
  assert.equal(bt.hubClaim, undefined); assert.equal(bt.assigned, null); assert.equal(toMin(owner(back).workUsed || 0), used0);
  assert.equal(back.dispatch({ type: 'hubCartFinish', token: r.token }).ok, false); assert.equal(cartJobCheck(back, bt).ok, true);
  sim.detachCompanyOwner(); const st = sim.s.tasks.find((x) => x.id === t.id); assert.equal(st.hubClaim, undefined); assert.equal(st.assigned, null);
});
test('wrong property: a token from one property never settles another property\'s job', () => {
  const a = setup(17), b = setup(17), [ta] = strand(a, 1), [tb] = strand(b, 1);
  const ra = a.dispatch({ type: 'hubCartStart', task: ta.id }); assert.ok(ra.ok);
  assert.equal(b.dispatch({ type: 'hubCartFinish', token: ra.token }).ok, false); assert.ok(b.s.tasks.includes(tb)); assert.equal(b.s.hub, undefined);
  assert.equal(a.dispatch({ type: 'hubCartFinish', token: ra.token }).ok, true);
});
test('save/reload continues identically after a settled cart job, and the clock never moved', () => {
  const sim = setup(), [t] = strand(sim, 2), t0 = sim.s.t;
  const r = sim.dispatch({ type: 'hubCartStart', task: t.id }); sim.dispatch({ type: 'hubCartFinish', token: r.token });
  assert.equal(sim.s.t, t0); assert.equal(sim.s.speed, 0);
  const json = JSON.stringify(sim.s), back = new Sim(JSON.parse(json)); assert.equal(JSON.stringify(back.s), json);
  for (let i = 0; i < 600; i++) { sim.step(); back.step(); sim.events.length = 0; back.events.length = 0; }
  const strip = (s) => { const x = JSON.parse(JSON.stringify(s)); delete x.workReport; return JSON.stringify(x); }; // known pre-existing lazy 30-day trim
  assert.equal(strip(back.s), strip(sim.s));
});
test('Porter cart recovery and its policy are unchanged: unclaimed jobs still go to Porters, policy off still holds them', () => {
  const sim = setup(), [t] = strand(sim, 1); sim.dispatch({ type: 'hire', role: 'porter' });
  const ag = sim.s.agents.find((a) => a.role === 'porter');
  sim.s.policies.porterCarts = false; assert.equal(sim.pickTask(ag, false), false); sim.s.policies.porterCarts = true;
  assert.ok(sim.pickTask(ag, false)); assert.equal(ag.task, t.id); assert.equal(cartJobCheck(sim, t).ok, false);
});
test('walk graph: every stray cart and its corral are reachable on SST\'s pedestrian graph, with a cart, from the Owner', () => {
  const sim = setup(), tasks = strand(sim, 3), o = owner(sim), ag = sim.s.agents.find((a) => a.sid === o.id);
  const WH = sim.s.W * sim.s.H, nbr = (cart) => (n) => { sim.navCart = cart; try { return sim.pedNbr(n, { kind: 'staff' }); } finally { sim.navCart = false; } };
  for (const t of tasks) {
    const c = cartForJob(sim, t), cell = sim.taskCell(t); assert.ok(c && cell);
    const from = sim.node(ag.f || 0, Math.floor(ag.x), Math.floor(ag.y));
    assert.ok(sim.bfs([from], (n) => n === sim.node(cell.f, cell.x, cell.y), nbr(false)), 'walk to cart');
    const home = sim.taskCell({ ...t, phase: 2 }); assert.ok(sim.bfs([sim.node(cell.f, cell.x, cell.y)], (n) => n === sim.node(home.f, home.x, home.y), nbr(true)), 'push to corral');
    assert.ok(((sim.node(home.f, home.x, home.y) / WH) | 0) === (sim.s.objects[c.home].f || 0));
  }
});
{
  const mem = new Map(); globalThis.localStorage = { getItem: (k) => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  const P = await import('../../js/hubprefs.js');
  const d = P.hubSettings(); assert.equal(d.haptics, true); assert.equal(d.stick, true); assert.equal(d.turn, 'steer'); assert.equal(d.offers, true);
  P.saveHubSettings({ haptics: false }); assert.equal(P.hubSettings().haptics, false); assert.equal(P.hubSettings().stick, true);
  mem.set('sst.hub.settings.v1', JSON.stringify({ haptics: 'yes', sens: 99 })); assert.equal(P.hubSettings().haptics, true); assert.equal(P.hubSettings().sens, 2);
  const sim = setup(); assert.equal(JSON.stringify(sim.s).includes('haptics'), false);
}
test('R1 preferences: vibration on bumps defaults on and can be turned off; device-only, never in a save; other settings unchanged', () => {});
test('R1 stall fix: a cart job the Owner picked up but has not started can be taken over by hand (the player is the Owner); hours booked once; Leave frees it; Porter and started jobs stay refused', () => {
  let porterChecked = 0;
  for (const seed of [17, 23, 31]) {
    const sim = setup(seed), [t] = strand(sim, 1), o = owner(sim), ag = sim.s.agents.find((a) => a.sid === o.id), e0 = econ(sim.s);
    const left0 = toMin(sim.workRemaining(o)), need = toMin(sim.taskHours(t));
    // the sim's own automatic Owner chore picks the job up
    assert.equal(sim.pickTask(ag, true), true); assert.equal(ag.task, t.id); assert.equal(t.assigned, o.id); assert.equal(toMin(sim.workRemaining(o)), left0 - need);
    const chk = cartJobCheck(sim, t); assert.equal(chk.ok, true, chk.why); assert.equal(chk.takeover, true); assert.equal(cartJobs(sim).length, 1);
    const r = sim.dispatch({ type: 'hubCartStart', task: t.id }); assert.equal(r.ok, true, r.msg);
    assert.equal(ag.task, null); assert.equal(t.hubClaim.token, r.token); assert.equal(t.assigned, o.id); assert.equal(toMin(sim.workRemaining(o)), left0 - need); // booked once
    assert.ok(!sim.s.agents.some((a) => a.task === t.id || (a.queue || []).includes(t.id)));
    assert.equal(sim.dispatch({ type: 'hubCartLeave', token: r.token }).ok, true);
    assert.equal(t.assigned, null); assert.equal(toMin(sim.workRemaining(o)), left0); assert.equal(cartJobCheck(sim, t).ok, true);
    // queued for the Owner (Send Owner while busy): taken over the same way, and finished exactly once
    assert.equal(sim.pickTask(ag, true), true); const [u] = strand(sim, 1); ag.queue = [u.id]; sim.reserveTaskWork(o, u); u.assigned = o.id; u.queued = true;
    const cu = cartJobCheck(sim, u); assert.equal(cu.ok, true, cu.why); assert.equal(cu.takeover, true);
    const ru = sim.dispatch({ type: 'hubCartStart', task: u.id }); assert.equal(ru.ok, true, ru.msg); assert.deepEqual(ag.queue, []); assert.equal(ag.task, t.id);
    assert.equal(sim.dispatch({ type: 'hubCartFinish', token: ru.token }).ok, true); assert.equal(sim.dispatch({ type: 'hubCartFinish', token: ru.token }).ok, false);
    assert.equal(sim.s.hub.done, 1);
    // started work, or a Porter's job, is never taken over
    t.prog = 0.1; assert.equal(cartJobCheck(sim, t).ok, false); t.prog = 0;
    sim.releaseTask(ag); sim.dispatch({ type: 'hire', role: 'porter' }); const pg = sim.s.agents.find((a) => a.role === 'porter');
    if (pg && sim.startTask(pg, t)) { const cp = cartJobCheck(sim, t); assert.equal(cp.ok, false); assert.equal(cp.why, 'claimed'); porterChecked++; }
    void e0;
  }
  assert.ok(porterChecked > 0, 'a Porter-held job was checked');
});
console.log(`ALL PASS: ${passes} MG-HUB-1 hub groups`);
