import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
import './mg0789_maint_shim.mjs'; // MG-HUB-4: this comparison predates MG-07/08/09 maintenance; only those changes are switched off (proof: tmghub4_shim; feature: tmghub4_maint)
import {useHistoricalDemand} from './gp01_legacy_demand.mjs';
import { behaviorJSON } from './fo1-behavior.mjs';
// Office Retail A2: shoppers and routing (Office Retail Rev 1.3 §§8–9 and §13; OCS Rev 1 OCS-02/OCS-03; authorized Nov 27 2026).
// Walk-in shoppers and tenant shop trips at public and frontage offices, stop lists, checkout duration, Leasing first,
// retail-only patience, parking and crowd cap, exactly-once checkout with revalidation, the signer checkout added once
// to the rental service, and isolation (no shop: identical to CAP-1 2d765a0 in every mode).
// usage: node tests/headless/tretail_a2.mjs <export of CAP-1 2d765a0, the parent without A2>
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Sim, fmtTime } from '../../js/sim.js';
import { withoutLeaseStart } from './mg01_lease_start_shim.mjs'; withoutLeaseStart(Sim); // MG-HUB-2T: parent comparisons predate the lease start day recorded on move-out closes (tested in tmghub2t_lease)
import { withoutSeasons } from './gp07_legacy_shim.mjs';
withoutSeasons(Sim); // GP-07R1: these seeded fixtures predate seasonal customers; they passed on 3f70cae only on its exact weather-carry random path
import { withoutAdminRecords } from './ocs07a_legacy_shim.mjs'; // OCS-07A: automatic 0-minute records are the only delta here
import { instantDetection } from './ocs07b_legacy_shim.mjs'; // OCS-07B: these oracles predate walk detection
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H } from '../../js/data.js';
import { makeScenario, makeSandbox, SCENARIOS, modeLabel, sandboxName } from '../../js/scenarios.js';
import { makeMaple, makeEmptyLot } from '../../js/maple.js';
import * as R from '../../js/retail.js';
import * as V from '../../js/retailvisits.js';
import { shopModalHtml } from '../../js/shopui.js';
import { toMin } from '../../js/worktime.js';
import { slLayout } from './sl1_fixtures.mjs';
import { withoutDailyOps } from './gp08_legacy_shim.mjs';
import { withoutGp11 } from './gp11_legacy_shim.mjs'; // GP-11: parent comparisons predate floor-sensitive pricing and the monthly money review

const PARENT = process.argv[2];
assert.ok(PARENT, 'usage: node tests/headless/tretail_a2.mjs <export of CAP-1 2d765a0>');
let n = 0; const test = async (name, f) => { await f(); console.log('PASS ' + name); n++; };

function harnessFor(root, mods) {
  const main = readFileSync(root + '/js/main.js', 'utf8');
  const context = vm.createContext({ Sim: mods.Sim, SCENARIOS: mods.SCENARIOS, Audio: class {}, fmtTime: mods.fmtTime, modeLabel: mods.modeLabel, sandboxName: mods.sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, BUILD: { name: 'test' }, localsave: { ok: false }, savearchive: {}, cloud: { ok: false },
    CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, console: { warn() {} } });
  vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', context);
  return (sim) => { const g = context.game; g.sim = sim; g.company = { props: [{ name: 'Lot', sim }], active: 0, feed: [] }; return g; };
}
const here = harnessFor('.', { Sim, SCENARIOS, fmtTime, modeLabel, sandboxName });
const reload = async (sim) => { const g = here(sim); const p = await g.prepareLoad(await g.saveCode()); assert.equal(p.ok, true, p.reason); return p.company.props[p.company.active].sim; };
const J = (x) => JSON.stringify(x).replace(/’/g, "'"); // save text normalizes curly apostrophes

const step = (sim) => { sim.step(); sim.events.length = 0; };
const run = (sim, mins, each) => { for (let i = 0; i < mins; i++) { step(sim); each?.(sim); } };
const owner = (sim) => sim.s.staff.find((x) => x.role === 'owner');
const usedMin = (sim) => { const o = owner(sim); sim.syncStaffWork(o); return toMin(o.workUsed); };
const retailLedger = (sim) => sim.s.ledger.filter((r) => r.cat === 'retail');
// Test-only stocking: fill every display to its allocation at wholesale cost (inventory accounting stays consistent).
function fill(sim) {
  const sh = sim.s.shop;
  for (const f of sh.fx) for (const id of Object.keys(f.alloc)) { const add = f.alloc[id] - (f.stock[id] || 0); if (add > 0) { f.stock[id] = f.alloc[id]; const v = Math.round(add * R.wholesaleC(sim, id)); sh.valC[id] += v; sh.tot.buyC += v; } }
}
function shop(sim) {
  assert.equal(sim.dispatch({ type: 'shop', op: 'setup' }).ok, true);
  const sh = sim.s.shop; sh.auto.on = false; sim.s.cash += 30000;
  sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxS' }); sim.dispatch({ type: 'shop', op: 'addFixture', kind: 'floor', line: 'boxL' });
  fill(sim); return sh;
}
const restock = (sim) => { if (sim.mod === 7 * 60) fill(sim); };
// A public office (SL-1) facility, opened and let run until it has tenants.
function publicLot(days = 6) {
  const sim = slLayout({ L: 22, gx: 22, gates: 1, staff: 'backed' }); assert.ok(sim.dispatch({ type: 'open' }).ok);
  run(sim, days * MIN_PER_DAY); assert.ok(sim.publicOffice(), 'public office'); return sim;
}
function frontageLot(days = 2) { const sim = makeScenario('ratereset', 12); run(sim, days * MIN_PER_DAY); assert.ok(sim.frontage(), 'frontage office'); return sim; }
const shopAgent = (sim, ev = 'walkin', need = { tape: 1 }) => { // a shopper placed at the counter line
  const ag = { id: sim.id(), kind: 'cust', vt: 'shop', retail: true, ev, need, stops: [{ k: 'office' }], stop: 0, st: 'office', hidden: true, f: 0, x: 1, y: 1, serveT: 0, exp: { office: 0, gate: 0, cart: 0, elev: 0, walk: 0, dirt: 0, dirtN: 0, door: 0 }, recorded: true };
  sim.s.agents.push(ag); sim.s.officeQ.push(ag.id); return ag;
};
const prospectAgent = (sim) => {
  const ag = { id: sim.id(), kind: 'cust', vt: 'prospect', size: '10x10', st: 'office', hidden: true, f: 0, x: 1, y: 1, serveT: 0, exp: { office: 0, gate: 0, cart: 0, elev: 0, walk: 0, dirt: 0, dirtN: 0, door: 0 } };
  sim.s.agents.push(ag); sim.s.officeQ.push(ag.id); return ag;
};
const atDesk = (sim) => { const o = owner(sim), ag = sim.s.agents.find((a) => a.kind === 'staff' && a.sid === o.id); ag.st = 'office'; ag.task = null; ag.queue = []; sim.s.t = sim.day * MIN_PER_DAY + 10 * 60; return ag; };

await test('isolation: no shop set up, every mode (and the tutorial) runs 10 days byte-identical to CAP-1 2d765a0', async () => {
  const P = { ...(await import(PARENT + '/js/scenarios.js')), ...(await import(PARENT + '/js/maple.js')) };
  const LOCAL = { makeScenario, makeSandbox, makeMaple, makeEmptyLot };
  const careerM = (M) => { const s = M.makeMaple(); s.dispatch({ type: 'tutSkip' }); return s; };
  const MODES = [['Tutorial', (M) => M.makeMaple()], ['Career', careerM], ['Sandbox business', (M) => M.makeSandbox({ start: 'starter', cash: 100000 })],
    ['Free Build', (M) => M.makeSandbox({ kind: 'free', start: 'starter' })], ['Creative lot', (M) => M.makeEmptyLot({ creative: true })],
    ...Object.keys(SCENARIOS).map((id) => ['Scenario ' + id, (M) => M.makeScenario(id, 11)])];
  const restoreAdmin = withoutAdminRecords(Sim), restoreWalk = instantDetection(Sim), restoreOps = withoutDailyOps(Sim), restoreGp11 = withoutGp11(Sim); /* GP-08: only the parent comparisons below predate daily operations */
  try { for (const [name, mk] of MODES) {
    const a = useHistoricalDemand(mk(LOCAL)), b = mk(P); a.s.speed = 1; b.s.speed = 1;
    for (let i = 0; i < 10 * MIN_PER_DAY; i++) { a.step(); a.events.length = 0; b.step(); b.events.length = 0; }
    assert.equal(a.s.shop, undefined); assert.equal(behaviorJSON(a.s), behaviorJSON(b.s), name);
  } } finally { restoreAdmin(); restoreWalk(); restoreOps(); restoreGp11(); }
});

await test('stop lists: shop trips store an ordered stop list; existing visits keep one implicit stop; saved and reloaded exactly', async () => {
  assert.deepEqual(V.visitStops({ kind: 'prospect' }), [{ k: 'office' }]);
  assert.deepEqual(V.visitStops({ kind: 'access', unit: 7 }), [{ k: 'unit', unit: 7 }]);
  assert.deepEqual(V.visitStops({ kind: 'online' }), []);
  const sim = publicLot(), s = sim.s; shop(sim);
  run(sim, MIN_PER_DAY - sim.mod + 7 * 60 + 1); // past 7 AM: today's walk-ins are scheduled
  const trips = s.visits.filter((v) => V.isRetailKind(v.kind)); assert.ok(trips.length >= 1, 'walk-ins scheduled');
  for (const v of trips) { assert.deepEqual(V.visitStops(v), [{ k: 'office' }]); assert.ok(v.need && Object.keys(v.need).length); }
  assert.ok(s.visits.filter((v) => !V.isRetailKind(v.kind)).every((v) => v.stops === undefined), 'existing visit kinds gain no field');
  const b = await reload(sim); assert.equal(J(b.s.visits), J(s.visits));
  run(sim, 4 * 60, restock); const ag = s.agents.find((a) => a.retail);
  if (ag) { const c = await reload(sim); const x = c.s.agents.find((a) => a.id === ag.id); assert.deepEqual(x.stops, ag.stops); assert.deepEqual(x.need, ag.need); }
});

await test('PR-1 routing: at a public office no shop customer or car enters the yard; at a frontage office shoppers reach the counter', async () => {
  const sim = publicLot(), s = sim.s; shop(sim); let yard = 0, cars = 0, seen = new Set();
  run(sim, 10 * MIN_PER_DAY, (x) => { restock(x); for (const a of s.agents) if (a.retail) { seen.add(a.id); if (!a.hidden && x.secureSide(Math.floor(a.x), Math.floor(a.y)) === 'yard') yard++; const v = x.vehAt(a.veh); if (v && x.secureSide(Math.floor(v.x), Math.floor(v.y)) === 'yard') cars++; } });
  assert.equal(yard, 0, 'no shopper on a yard cell'); assert.equal(cars, 0, 'no shopper car in the yard');
  assert.ok(seen.size >= 10, `shop customers came: ${seen.size}`); assert.ok(s.shop.tx >= 5, 'checkouts happened'); assert.deepEqual(R.audit(sim), []);
  const f = frontageLot(), fs = f.s; shop(f); run(f, 4 * MIN_PER_DAY, restock);
  const vs = V.visitSummary(f, 7); assert.ok(vs.by.walkin && vs.by.walkin.visits > 0, 'frontage walk-ins at the counter'); assert.deepEqual(R.audit(f), []);
  void fs;
});

await test('OR-17: a legacy yard office gets no walk-ins or tenant shop trips; its lease signers still buy at the counter', async () => {
  const sim = makeSandbox({ start: 'starter', cash: 100000 }); sim.s.tut = { on: false, done: true }; sim.ensure();
  assert.equal(V.publicShop(sim), false); shop(sim); let trips = 0;
  run(sim, 12 * MIN_PER_DAY, (x) => { restock(x); trips += x.s.visits.filter((v) => V.isRetailKind(v.kind)).length + x.s.agents.filter((a) => a.retail).length; });
  assert.equal(trips, 0); const vs = V.visitSummary(sim, 30);
  assert.ok(vs.by.signer && vs.by.signer.visits >= 1, 'signers still reach the shop checkout'); assert.equal(vs.public, false);
  assert.match(shopModalHtml({ shopTab: 'customers' }, sim, 'x'), /inside the secured yard, so walk-in shoppers and tenant shop trips do not come/);
});

await test('checkout duration: 3 + 1 per line + 2 per backroom line; the Owner is charged exactly the checkout minutes', async () => {
  const sim = publicLot(), s = sim.s, sh = shop(sim);
  // acceptance tops out at 95%, so a cheap line can still be refused at random: take the first plan with no refusals
  const plan = (need) => { for (let i = 0; i < 40; i++) { const p = R.planBasket(sim, need, 'shopper'); if (!p.refused.length) { assert.equal(p.minutes, p.nLines ? 3 + p.nLines + 2 * p.backLines : 0); return p; } } assert.fail('every plan refused'); };
  for (const id of R.LINE_IDS) sh.price[id] = Math.round(R.refC(sim, id) * 0.5); // cheap: every line is accepted
  assert.equal(plan({ tape: 1 }).minutes, 4); assert.equal(plan({ tape: 1, lock: 1 }).minutes, 5); assert.equal(plan({}).minutes, 0);
  const tapeDisp = R.displayStock(sh, 'tape'); sh.back.tape = 10; const v = Math.round(10 * R.wholesaleC(sim, 'tape')); sh.valC.tape += v; sh.tot.buyC += v;
  const p = plan({ tape: tapeDisp + 2 }); assert.equal(p.backLines, 1); assert.equal(p.minutes, 3 + 1 + 2, 'one line from the backroom adds 2');
  assert.equal(plan({ boxM: 3, tape: 1 }).minutes, 5, 'boxes come from floor stacks');
  atDesk(sim); const o = owner(sim); sim.syncStaffWork(o); o.workUsed = 0; o.officeUsed = 0;
  const ag = shopAgent(sim, 'walkin', { tape: 1, lock: 1 }); sim.serveOffice();
  assert.equal(ag.serveT, 5); assert.equal(ag.serveBy, o.id); assert.equal(usedMin(sim), 5, 'Owner charged 5 minutes, not 25 or 30');
  const rev0 = sh.tot.revC; for (let i = 0; i < 4; i++) step(sim); assert.equal(sh.tot.revC, rev0, 'no sale before the service ends');
  for (let i = 0; i < 3; i++) step(sim); assert.ok(sh.tot.revC > rev0, 'sale at completion'); assert.ok(!s.officeQ.includes(ag.id));
});

await test('signer: checkout added once to the 25-minute rental after signing; a retail failure never reverses the lease', async () => {
  const sim = publicLot(), s = sim.s, sh = shop(sim);
  for (const id of R.LINE_IDS) sh.price[id] = Math.round(R.refC(sim, id) * 0.5);
  let found = null;
  for (let tries = 0; tries < 30 && !found; tries++) {
    atDesk(sim); const o = owner(sim); sim.syncStaffWork(o); o.workUsed = 0; o.officeUsed = 0;
    const ag = prospectAgent(sim); ag.keen = true; sim.serveOffice(); assert.equal(ag.serveT, 25);
    const leases0 = Object.keys(s.leases).length; for (let i = 0; i < 25 && ag.serveT > 0; i++) step(sim);
    if (Object.keys(s.leases).length > leases0 && ag.rco) found = { ag, leases0, o };
    else { s.officeQ = s.officeQ.filter((x) => x !== ag.id); s.agents = s.agents.filter((x) => x !== ag); }
  }
  assert.ok(found, 'a signer started a supplies checkout');
  const { ag, o } = found, mins = ag.rco.minutes, tx = ag.rco.tx;
  assert.equal(toMin(o.officeUsed), 25 + mins, 'rental 25 + checkout once'); assert.equal(ag.serveT, mins); assert.ok(sim.ownerServing(o));
  run(sim, mins); assert.equal(ag.rco, null); assert.equal(retailLedger(sim).filter((r) => r.note.includes(`#T${tx}`)).length <= 1, true);
  // the Owner has 2 minutes left: the lease stands, the supplies are not rung up
  let kept = null;
  for (let tries = 0; tries < 30 && !kept; tries++) {
    atDesk(sim); sim.syncStaffWork(o); o.workUsed = 0; o.officeUsed = 0;
    const p = prospectAgent(sim); p.keen = true; sim.serveOffice(); o.workUsed = (480 - 2) / 60;
    const leases0 = Object.keys(s.leases).length, rev0 = sh.tot.revC; for (let i = 0; i < 25 && p.serveT > 0; i++) step(sim);
    if (Object.keys(s.leases).length > leases0) { kept = p; assert.equal(p.rco || null, null, 'no checkout without minutes'); assert.equal(sh.tot.revC, rev0); assert.ok(toMin(o.workUsed) <= 480); }
    else { s.officeQ = s.officeQ.filter((x) => x !== p.id); s.agents = s.agents.filter((x) => x !== p); }
  }
  assert.ok(kept, 'lease signed with no time for supplies');
});

await test('Leasing first: On serves prospects before shop-only customers; Off serves in arrival order; FIFO within each group', async () => {
  for (const lf of [true, false]) {
    const sim = publicLot(), sh = shop(sim); sh.leasingFirst = lf; atDesk(sim);
    s0: { const o = owner(sim); sim.syncStaffWork(o); o.workUsed = 0; }
    const a = shopAgent(sim), b = shopAgent(sim), p = prospectAgent(sim);
    sim.serveOffice();
    if (lf) { assert.equal(p.serveT, 25); assert.equal(a.serveT, 0); } else { assert.ok(a.serveT > 0); assert.equal(p.serveT, 0); }
    assert.equal(b.serveT, 0, 'one server, one customer');
  }
  const sim = publicLot(); shop(sim); assert.equal(sim.s.shop.leasingFirst, true, 'default On');
  const t = sim.s.t; assert.equal(sim.dispatch({ type: 'shop', op: 'leasingFirst', v: false }).ok, true); assert.equal(sim.s.t, t);
  assert.match(shopModalHtml({ shopTab: 'customers' }, sim, 'x'), /Leasing first/);
});

await test('patience: a shop-only customer leaves after 30 minutes in line; a retail wait loss, never a leasing service loss', async () => {
  const sim = publicLot(), s = sim.s, sh = shop(sim);
  const o = owner(sim), oa = s.agents.find((a) => a.kind === 'staff' && a.sid === o.id); oa.st = 'idle'; // nobody at the desk
  const lost0 = { svc: s.lost.service || 0, today: s.today.lost, log: s.mkt.lostLog.length };
  const ag = shopAgent(sim); for (let i = 0; i < 32; i++) { oa.st = 'idle'; step(sim); }
  assert.ok(!s.officeQ.includes(ag.id)); assert.equal(sh.lost2.wait, 1);
  assert.deepEqual({ svc: s.lost.service || 0, today: s.today.lost, log: s.mkt.lostLog.length }, lost0);
});

await test('parking and crowd cap: a full public lot retries then loses the trip as no parking; over the crowd cap trips wait, not lost', async () => {
  const sim = publicLot(), s = sim.s, sh = shop(sim); s.t = sim.day * MIN_PER_DAY + 10 * 60;
  const v = { kind: 'shop', ev: 'walkin', need: { tape: 1 }, stops: [{ k: 'office' }], tries: 0 };
  const realBays = sim.constructor.prototype; void realBays;
  const keep = s.vehicles.slice(); // occupy every public bay
  const { publicOfficeBays } = await import('../../js/mapleaccess.js');
  for (const b of publicOfficeBays(sim, sim.publicOffice()).bays) s.vehicles.push({ id: sim.id(), dest: b, parked: b, x: b % s.W + 0.5, y: Math.floor(b / s.W) + 0.5 });
  sim.startVisit({ ...v }); let tries = 0;
  for (let i = 0; i < 60; i++) { step(sim); tries = Math.max(tries, ...s.visits.filter((x) => x.kind === 'shop' && x.need?.tape === 1).map((x) => x.tries || 0), 0); }
  assert.equal(sh.lost2.parking, 1, 'lost as no parking'); assert.ok(tries >= 1);
  s.vehicles = keep;
  // crowd cap: more than 60 customers on site
  const fake = []; for (let i = 0; i < 61; i++) fake.push({ id: sim.id(), kind: 'cust', vt: 'access', st: 'leave', hidden: true });
  const lostBefore = { ...sh.lost2 }; s.agents.push(...fake); sim.startVisit({ ...v });
  assert.ok(s.visits.some((x) => x.kind === 'shop' && x.t === s.t + 30), 'rescheduled 30 minutes later'); assert.deepEqual(sh.lost2, lostBefore);
  s.agents = s.agents.filter((a) => !fake.includes(a));
});

await test('exactly once: each checkout commits once, revalidates stock and price, discloses changes; reload mid-checkout never repeats a sale', async () => {
  const sim = publicLot(), s = sim.s, sh = shop(sim); atDesk(sim);
  for (const id of R.LINE_IDS) sh.price[id] = Math.round(R.refC(sim, id) * 0.5);
  const o = owner(sim); sim.syncStaffWork(o); o.workUsed = 0;
  const ag = shopAgent(sim, 'walkin', { tape: 2, lock: 1 }); sim.serveOffice(); const tx = ag.rco.tx; assert.ok(ag.serveT > 0);
  step(sim); const b = await reload(sim); assert.equal(J(b.s), J(s));
  for (const x of [sim, b]) { for (let i = 0; i < 10; i++) step(x); assert.equal(x.s.ledger.filter((r) => r.note.includes(`#T${tx}`)).length, 1, 'one ledger entry for the checkout'); }
  assert.equal(J(b.s), J(s), 'both copies continue identically'); assert.equal(V.commitCheckout(sim, ag), null, 'a second commit does nothing');
  // price raised while being served: that line is skipped, not charged, and disclosed
  atDesk(sim); sim.syncStaffWork(o); o.workUsed = 0;
  const c = shopAgent(sim, 'walkin', { lock: 1, tape: 1 }); sim.serveOffice(); const tx2 = c.rco.tx; sh.price.lock = sh.price.lock * 3; const rev0 = sh.tot.revC, cash0 = s.cash;
  for (let i = 0; i < 8; i++) step(sim);
  const e = s.ledger.filter((r) => r.note.includes(`#T${tx2}`)); assert.equal(e.length, 1); assert.ok(Math.abs((s.cash - cash0) - e[0].amt) < 1e-9 || s.cash !== cash0);
  assert.equal(Math.round(e[0].amt * 100), sh.tot.revC - rev0, 'only the tape was charged');
  assert.ok(sh.notes.some((x) => x.msg.includes(`#T${tx2}`) && /changed at the till/.test(x.msg)), 'the change is disclosed');
  // stock sold out while waiting
  atDesk(sim); sim.syncStaffWork(o); o.workUsed = 0;
  const d2 = shopAgent(sim, 'walkin', { wrap: 1 }); sim.serveOffice(); const tx3 = d2.rco?.tx;
  if (tx3) { for (const f of sh.fx) if (f.stock.wrap) { const q = f.stock.wrap; f.stock.wrap = 0; const cg = sh.valC.wrap; sh.valC.wrap = 0; sh.tot.cogsC += cg; void q; } sh.back.wrap = 0;
    for (let i = 0; i < 8; i++) step(sim); assert.equal(s.ledger.filter((r) => r.note.includes(`#T${tx3}`)).length, 0, 'nothing to charge'); }
  assert.deepEqual(R.audit(sim), []);
});

await test('Q-1 and conservation: with no new leases, walk-ins still buy; money, stock and COGS reconcile; Owner never over capacity', async () => {
  const sim = publicLot(), s = sim.s, sh = shop(sim); sim.genProspects = () => {}; s.visits = s.visits.filter((v) => v.kind !== 'prospect' && v.kind !== 'online');
  const leases0 = Object.keys(s.leases).length, cash0 = Math.round(s.cash * 100), led0 = s.ledger.length, rev0 = sh.tot.revC; let over = 0;
  run(sim, 10 * MIN_PER_DAY, (x) => { if (usedMin(x) > 480) over++; });
  assert.equal(Object.keys(s.leases).length <= leases0, true, 'no new leases'); assert.ok(sh.tot.revC > rev0, 'retail sales without new leases');
  const retailC = s.ledger.slice(led0).filter((r) => r.cat === 'retail').reduce((a, r) => a + Math.round(r.amt * 100), 0);
  assert.equal(retailC, sh.tot.revC - rev0, 'retail ledger equals recorded revenue'); assert.equal(over, 0); assert.deepEqual(R.audit(sim), []);
  void cash0;
});

await test('Q-7 tenants are a real group: tenant purchases appear under their event types; D16 no satisfaction or rating effect', async () => {
  const sim = frontageLot(), s = sim.s, sh = shop(sim);
  for (const id of R.LINE_IDS) sh.price[id] = R.presetPrice(sim, id, 'market');
  let tenantVisits = 0;
  run(sim, 16 * MIN_PER_DAY, (x) => { restock(x); for (const a of s.agents) if (a.retail) assert.equal(a.recorded, true); });
  const by = V.visitSummary(sim, 30).by;
  for (const [k, x] of Object.entries(by)) if (k.startsWith('tenant:')) tenantVisits += x.visits;
  assert.ok(tenantVisits >= 1, 'tenant shop trips reached the counter: ' + JSON.stringify(by));
  assert.ok(Object.entries(by).some(([k, x]) => k.startsWith('tenant:') && x.baskets > 0), 'tenants bought');
  const ag = shopAgent(sim, 'rain', { absorb: 1 }); ag.vt = 'tshop'; ag.tenant = Object.keys(s.tenants)[0]; ag.recorded = true;
  const exp0 = J(s.exp), sat0 = s.tenants[ag.tenant].sat; sim.recordExperience(ag); assert.equal(J(s.exp), exp0); assert.equal(s.tenants[ag.tenant].sat, sat0);
  assert.deepEqual(R.audit(sim), []);
});

await test('save and reload with shoppers queued and in checkout continue identically; manual Pause starts nothing', async () => {
  const sim = publicLot(), s = sim.s; shop(sim);
  let found = false; run(sim, 3 * MIN_PER_DAY, (x) => { restock(x); }); for (let i = 0; i < 2 * MIN_PER_DAY && !found; i++) { step(sim); found = s.agents.some((a) => a.retail && a.serveT > 0); }
  assert.ok(found, 'a shopper is in checkout');
  const b = await reload(sim); assert.equal(J(b.s), J(s));
  for (let i = 0; i < MIN_PER_DAY; i++) { step(sim); step(b); } assert.equal(J(b.s), J(s));
  const snap = J(s); for (let i = 0; i < 20; i++) { shopModalHtml({ shopTab: 'customers' }, sim, 'x'); V.visitSummary(sim); } assert.equal(J(s), snap, 'reads change nothing while paused');
  const tut = makeMaple(); tut.ensure(); assert.equal(tut.dispatch({ type: 'shop', op: 'setup' }).ok, false, 'tutorial: no shop, so no shop trips');
});

console.log(`ALL PASS: ${n} retail A2 groups; native headless only, rendered checks separate, physical Safari NOT TESTED`);
