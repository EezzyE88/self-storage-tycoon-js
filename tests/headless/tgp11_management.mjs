// GP-11 Meaningful Management Decisions, Player Guidance & Gameplay Pacing. Native Sim only.
// D floor-sensitive pricing; C guidance (unreachable units, local demand); B the month in money and rent;
// A optional management decisions; E the Owner's standing answers to routine requests. Read-only parts are
// Pause-safe (no state change); default policies leave requests exactly as before.
import './mg02_lostkey_shim.mjs'; // MG-HUB-3: this comparison predates MG-02 lost-key events; only their generation is switched off (proof: tmghub3_shim; feature: tmghub3_lostkey)
import assert from 'node:assert/strict';
import { Sim } from '../../js/sim.js';
import { makeMaple } from '../../js/maple.js';
import { MIN_PER_DAY, MARKETS } from '../../js/data.js';
import { openCatalogue } from '../../js/sdk-scenarios.js';
import { dailyBrief } from '../../js/dailyops.js';
import { upperFloorDiscount, upperPricingSummary, upperMode } from '../../js/upperfloor.js';
import { managementDecisions, demandNote, monthReviewExtras, standingAnswer, moveoutContext, MOVEOUT_RULES, SIZE_RULES } from '../../js/gp11mgmt.js';
import { leaseProposal } from '../../js/pricingpolicy.js';
import { withoutGp11 } from './gp11_legacy_shim.mjs';

let n = 0;
const test = async (name, f) => { await f(); n++; console.log('PASS ' + name); };
const career = (seed = 20260929) => { const sim = makeMaple(seed); const s = sim.s; s.tut = { on: false, beat: 99, flags: {}, done: true }; s.open = true; return sim; };
const step = (sim, mins) => { for (let m = 0; m < mins; m++) sim.step(); sim.events.length = 0; };
const units = (sim) => sim.objs('unit').filter((u) => u.cstate === 'operating');
const reload = (sim) => new Sim(JSON.parse(JSON.stringify(sim.s)));
// Vertical start with an upstairs row built instantly (setup only, the same way scenario prebuilds work).
function vertical(seed = 4401) {
  const sim = openCatalogue('vertical', seed), s = sim.s, cre = s.creative; s.creative = true;
  const r = sim.dispatch({ type: 'build', tool: 'iu5x10', a: { x: 5, y: 6 }, b: { x: 12, y: 6 }, f: 1, rotation: 2 });
  s.creative = cre; sim.rebuild(); assert.ok(r.ok, r.msg); s.speed = 1; step(sim, 60);
  assert.ok(units(sim).some((u) => u.f > 0), 'upstairs units operating');
  return sim;
}

await test('D: by default upstairs units keep the accepted ground-floor rent; the local discount is an opt-in', () => {
  const sim = vertical(), s = sim.s, d = upperFloorDiscount(s);
  assert.ok(d < 1 && d === MARKETS[s.market.id].upperFloorDiscount, 'the market data discount is read');
  const up = units(sim).find((u) => u.f > 0), k = `${up.size}|${up.env}`;
  assert.equal(upperMode(s), 'same'); assert.equal(s.market.upper, undefined, 'nothing saved until the player chooses');
  assert.equal(sim.askFor(up), s.market.ask[k], 'default: upstairs asks the ground-floor rent (708aa0d)');
  assert.equal(sim.marketRent(up), sim.marketRent({ ...up, f: 0 }), 'market rent is never discounted a second time');
  assert.equal(sim.dispatch({ type: 'upperPricing', v: 'nonsense' }).ok, false);
  const r = sim.dispatch({ type: 'upperPricing', v: 'market' }); assert.ok(r.ok && /less, like the local market/.test(r.msg), r.msg);
  assert.equal(sim.askFor(up), Math.round(s.market.ask[k] * d)); assert.equal(sim.askFor({ ...up, f: 0 }), s.market.ask[k], 'ground floor unchanged');
  assert.equal(sim.marketRent(up), sim.marketRent({ ...up, f: 0 }));
  const S = upperPricingSummary(sim); assert.equal(S.mode, 'market'); assert.equal(S.units, units(sim).filter((u) => u.f > 0).length); assert.equal(S.pct, Math.round((1 - d) * 100));
  assert.equal(upperMode(reload(sim).s), 'market', 'survives save/load');
  sim.dispatch({ type: 'upperPricing', v: 'same' }); assert.equal(sim.askFor(up), s.market.ask[k]);
});

await test('D: the accepted upstairs convenience factor is unchanged; the discount works through the price ratio', () => {
  const sim = vertical(), ups = units(sim).filter((x) => x.f > 0);
  assert.ok(ups.length > 0, 'the fixture has upstairs units');
  for (const u of ups) { const base = Math.min(1, Math.max(0.55, 1.04 - u.dist * 0.011)); assert.ok(Math.abs(u.conv - base * 0.93) < 1e-9 || Math.abs(u.conv - base * 0.93 * 0.9) < 1e-9, `unit ${u.num} conv ${u.conv}`); }
  const u = ups[0]; assert.equal(sim.askFor(u) / sim.marketRent(u), sim.s.market.ask[`${u.size}|${u.env}`] / sim.marketRent(u));
  sim.dispatch({ type: 'upperPricing', v: 'market' });
  assert.ok(sim.askFor(u) / sim.marketRent(u) < sim.s.market.ask[`${u.size}|${u.env}`] / sim.marketRent(u) - 0.03, 'discounted upstairs ask is a better deal against the same market');
});

await test('D: with the discount on, leases, owner rent reviews and delegated reviews cap upstairs tenants at the upstairs asking rent', () => {
  const sim = vertical(), s = sim.s, d = upperFloorDiscount(s); sim.dispatch({ type: 'upperPricing', v: 'market' });
  const up = units(sim).find((u) => u.f > 0 && !u.lease), k = `${up.size}|${up.env}`;
  const L = sim.signLease(up, { size: up.size, climate: up.env === 'climate' }); assert.ok(L);
  assert.equal(L.rent, Math.round(s.market.ask[k] * d), 'new upstairs lease signs at the upstairs asking rent');
  // an old, cheap upstairs lease: the review never takes it above the upstairs asking rent
  L.rent = Math.round(sim.askFor(up) * 0.95); L.start = sim.day - 400; L.incT = null;
  const P = sim.rentReviewPreview(k, 0.15);
  assert.ok(P.n >= 1 && P.delta >= sim.askFor(up) - L.rent);
  const r = sim.dispatch({ type: 'rentReview', key: k, pct: 0.15 }); assert.ok(r.ok, r.msg);
  assert.equal(L.rentNotice.rent, sim.askFor(up), 'capped at upstairs ask, not the ground-floor ask');
  delete L.rentNotice;
  const p = leaseProposal(sim, L, 'growth');
  assert.ok(p.ok && p.nr <= sim.askFor(up), JSON.stringify({ ok: p.ok, nr: p.nr, why: p.why }));
});

await test('C: a unit customers cannot reach is an access priority, never "prepare first" (Cedar Creek driveway)', () => {
  const sim = openCatalogue('comeback', 4401); sim.s.speed = 1;
  for (let d = 0; d < 12; d++) {
    step(sim, MIN_PER_DAY);
    for (const t of sim.s.tasks.filter((t) => !t.assigned && !t.vendor)) sim.dispatch({ type: 'ownerTask', task: t.id });
    for (const c of [...sim.s.convos]) sim.dispatch({ type: 'convo', id: c.id, i: 0 });
  }
  const before = JSON.stringify(sim.s); const B = dailyBrief(sim); assert.equal(JSON.stringify(sim.s), before, 'read-only');
  const blocked = units(sim).filter((u) => u.blocked || u.missing?.length); assert.ok(blocked.length >= 1, 'the authored driveway units are unreachable');
  for (const u of blocked) assert.ok(!B.items.some((x) => x.kind === 'prep' && x.obj === u.id), 'no prepare-first priority for unit ' + u.num);
  const acc = B.items.filter((x) => x.kind === 'access'); assert.ok(acc.length >= 1 && acc.length <= 2);
  assert.ok(/can't rent until customers can reach it/.test(acc[0].title) && /Damaged Driveway/.test(acc[0].why) && /Preparing it will not help/.test(acc[0].why), acc[0].why);
  assert.deepEqual(acc[0].act, { label: 'Show unit', obj: acc[0].obj });
});

await test('C: local demand is explained honestly (Maple career 65%, starter 40%, scenarios, Free Build)', () => {
  const c = career(); step(c, 10);
  assert.equal(c.settledDemand(), 0.65); assert.match(demandNote(c), /Maple Street demand has settled: .*about 65%/);
  const sc = openCatalogue('turnaround', 4401); assert.match(demandNote(sc), /^Scenario market/);
  const st = openCatalogue('starter', 4401);
  if (st.pressureOn() && st.settledDemand() < 1) assert.match(demandNote(st), new RegExp(`about ${Math.round(st.settledDemand() * 100)}%`));
  const fresh = career(); fresh.s.creative = false; const save = fresh.s.market.id; fresh.s.market.id = 'urban';
  assert.equal(demandNote(fresh), null, 'markets without a settled level say nothing'); fresh.s.market.id = save;
});

await test('B: the monthly review separates cash, operating result and what is available, and explains the rent change exactly', () => {
  const sim = career(); step(sim, 65 * MIN_PER_DAY);
  const Rs = sim.s.mkt.reports; assert.ok(Rs.length >= 2);
  const R1 = Rs[Rs.length - 2], R2 = Rs[Rs.length - 1];
  for (const R of [R1, R2]) {
    const X = R.gp11; assert.ok(X && X.cash && X.pos);
    assert.ok(Math.abs(X.cash.in - X.cash.out - X.cash.net) <= 1, JSON.stringify(X.cash));
    assert.ok(Math.abs(X.pos.cash - X.pos.committed - X.pos.reserve - X.pos.available) <= 2, JSON.stringify(X.pos));
  }
  assert.equal(R1.gp11.roll === null || typeof R1.gp11.roll === 'object', true);
  const r = R2.gp11.roll; assert.ok(r, 'second review compares lease by lease');
  assert.ok(Math.abs((r.added - r.lost + r.changed) - (R2.roll - R1.roll)) <= 3, JSON.stringify({ r, roll: R2.roll, prev: R1.roll }));
  // survives save/load and the next review still compares
  const b = reload(sim); assert.deepEqual(b.s.mkt.rollSnap, sim.s.mkt.rollSnap); assert.deepEqual(b.s.mkt.reports.at(-1).gp11, R2.gp11);
});

await test('A: decisions are optional, read-only, at most three, grounded, and each states both sides', () => {
  const sim = career(); step(sim, 40 * MIN_PER_DAY); const s = sim.s;
  const before = JSON.stringify(s); const D0 = managementDecisions(sim); assert.equal(JSON.stringify(s), before, 'read-only (Pause-safe)');
  assert.ok(D0.length <= 3);
  for (const d of D0) assert.ok(d.title && d.why && d.tradeoff && d.act && d.act.label, JSON.stringify(d));
  // rent review: three long-standing tenants well under market
  const Ls = Object.values(s.leases).filter((L) => L.status === 'current').slice(0, 4);
  for (const L of Ls) { L.rent = Math.round(sim.marketRent(s.objects[L.unit]) * 0.75); L.start = sim.day - 300; L.incT = null; delete L.rentNotice; L.holdUntil = null; }
  let rv = managementDecisions(sim).find((x) => x.key === 'review');
  assert.ok(rv && /pay well under market/.test(rv.title) && /\+10% notice would add about \$/.test(rv.why) && /move-out pressure/.test(rv.tradeoff), JSON.stringify(rv));
  assert.deepEqual(rv.act.section, ['business', 'New-tenant rents']);
  // a Manager with a standing review instruction already handles it
  assert.ok(sim.dispatch({ type: 'hire', role: 'manager' }).ok);
  s.pp = { v: 1, since: sim.day, mode: 'manual', delegated: false, holds: {}, review: 'market', price: null, rev: null, cur: null, revDue: null, tot: {}, hist: [] };
  assert.ok(!managementDecisions(sim).some((x) => x.key === 'review')); delete s.pp;
  // credit line with cash above the reserve
  s.loan.bal = 4000; const dbt = managementDecisions(sim).find((x) => x.key === 'debt');
  assert.ok(dbt && /Repay \$[\d,]+ of the credit line/.test(dbt.title) && /saves about \$/.test(dbt.why), JSON.stringify(dbt));
  s.loan.bal = 0; assert.ok(!managementDecisions(sim).some((x) => x.key === 'debt'));
  // nothing during the tutorial, in Free Build, or before opening
  const t = career(); t.s.tut.done = false; t.s.mode = 'tutorial'; assert.deepEqual(managementDecisions(t), []);
  const cr = career(); cr.s.creative = true; assert.deepEqual(managementDecisions(cr), []);
});

await test('A: full with shoppers turned away offers growth or staying put; upstairs pricing decision follows the evidence', () => {
  const sim = career(); step(sim, 20 * MIN_PER_DAY); const s = sim.s;
  const sz = units(sim)[0].size; for (const u of units(sim)) if (!u.lease) u.lease = 'x';
  s.mkt.lostLog = []; for (let i = 0; i < 7; i++) s.mkt.lostLog.push({ d: sim.day, r: 'noSize', sz, climate: false });
  const g = managementDecisions(sim).find((x) => x.key === 'grow');
  assert.ok(g && g.title.includes(`wanted a ${sz}`) && /Staying as you are is a fair choice/.test(g.tradeoff), JSON.stringify(g));
  for (const u of units(sim)) if (u.lease === 'x') u.lease = null;
  const v = vertical(); v.s.open = true; const vs = v.s;
  const ups = units(v).filter((u) => u.f > 0); for (const u of ups) u.lease = 'x';
  vs.mkt.lostLog = []; for (let i = 0; i < 5; i++) vs.mkt.lostLog.push({ d: v.day, r: 'noSize', sz: ups[0].size, climate: false });
  assert.ok(v.pressureOn(), 'Go Vertical runs with pressure on');
  assert.equal(managementDecisions(v).find((x) => x.key === 'upper'), undefined, 'full at the default rent: nothing to decide about upstairs');
  v.dispatch({ type: 'upperPricing', v: 'market' });
  let u = managementDecisions(v).find((x) => x.key === 'upper'); assert.ok(u && /go back to the ground-floor rent/.test(u.title) && u.why && u.tradeoff, JSON.stringify(managementDecisions(v)));
  for (const x of ups) x.lease = null; v.dispatch({ type: 'upperPricing', v: 'same' });
  assert.equal(managementDecisions(v).find((x) => x.key === 'upper'), undefined, 'empty but nobody walked away: no prompt');
  vs.mkt.lostLog = []; for (let i = 0; i < 4; i++) vs.mkt.lostLog.push({ d: v.day, r: 'convenience', sz: ups[0].size, climate: false });
  u = managementDecisions(v).find((x) => x.key === 'upper'); assert.ok(u && /empty: price upstairs \d+% lower\?/.test(u.title) && /less per|brings/.test(u.tradeoff), JSON.stringify(u));
});

await test('E: default policies leave move-out requests with the Owner exactly as before', () => {
  const sim = career(); const s = sim.s; step(sim, 5 * MIN_PER_DAY);
  assert.equal(s.policies.moveoutRule, undefined);
  const L = Object.values(s.leases).find((x) => x.status === 'current'), tn = s.tenants[L.tenant], u = s.objects[L.unit];
  tn.leaving = true; sim.moveoutConvo(tn, L, u, false, null);
  const c = s.convos.find((x) => x.key === 'mo' + tn.id); assert.ok(c, 'request waits for the Owner');
  assert.equal(standingAnswer(sim, c), null);
  assert.ok(moveoutContext(sim, c).length > 0);
});

await test('E: standing answers resolve routine move-outs at once, without holding time, using the same actions', () => {
  for (const rule of ['vacancy', 'steps']) {
    const sim = career(11); const s = sim.s; step(sim, 5 * MIN_PER_DAY);
    assert.ok(MOVEOUT_RULES[rule]); assert.ok(sim.dispatch({ type: 'policy', key: 'moveoutRule', v: rule }).ok);
    const L = Object.values(s.leases).find((x) => x.status === 'current'), tn = s.tenants[L.tenant], u = s.objects[L.unit];
    const vac = units(sim).find((x) => x.size === u.size && x.id !== u.id && !x.lease);
    if (vac && rule === 'vacancy') { /* vacancy present: retention offer */ } else if (rule === 'vacancy') for (const x of units(sim)) if (x.size === u.size && x.id !== u.id && !x.lease) x.lease = 'x';
    tn.leaving = true; const log0 = s.mgrLog.length;
    sim.moveoutConvo(tn, L, u, false, null);
    assert.ok(!s.convos.some((x) => x.key === 'mo' + tn.id), rule + ': no request held for the Owner');
    const m = s.mgrLog[0]; assert.ok(s.mgrLog.length === Math.min(20, log0 + 1) && m.standing && /^Standing answer to /.test(m.msg), JSON.stringify(m));
    if (rule === 'steps') assert.match(m.msg, /Explain move-out steps/);
    else if (vac) { assert.match(m.msg, /Offer 10% off/); assert.ok(tn.retainTried || !s.tenants[tn.id]); }
    else assert.match(m.msg, /Explain move-out steps/);
    for (const x of units(sim)) if (x.lease === 'x') x.lease = null;
  }
});

await test('E: one retention offer per tenant; staffed properties keep the Clerk/Manager path; sizing advice', () => {
  const sim = career(12); const s = sim.s; step(sim, 5 * MIN_PER_DAY);
  sim.dispatch({ type: 'policy', key: 'moveoutRule', v: 'vacancy' });
  const L = Object.values(s.leases).find((x) => x.status === 'current'), tn = s.tenants[L.tenant], u = s.objects[L.unit];
  tn.leaving = true; tn.retainTried = true;
  const c = { key: 'mo' + tn.id, obj: u.id, actions: [{ label: 'Offer', action: { type: 'cv', op: 'retain', tenant: tn.id } }, { label: 'Explain move-out steps', action: { type: 'cv', op: 'moveoutOk', tenant: tn.id } }] };
  assert.equal(standingAnswer(sim, c), 1, 'already offered once: explain the steps');
  assert.ok(sim.dispatch({ type: 'hire', role: 'clerk' }).ok);
  sim.moveoutConvo(tn, L, u, false, null);
  assert.ok(s.convos.some((x) => x.key === 'mo' + tn.id), 'a Clerk keeps handling requests as before');
  // sizing questions
  assert.ok(SIZE_RULES.advise); const sz = { key: 'size99', actions: [{ label: 'Recommend a 10x20', action: { type: 'cv', op: 'sizeUp', ag: 99, size: '10x20' } }, { label: 'A 10x10 will do', action: { type: 'cv', op: 'sizeKeep', ag: 99 } }] };
  assert.equal(standingAnswer(sim, sz), null); sim.dispatch({ type: 'policy', key: 'sizeRule', v: 'advise' }); assert.equal(standingAnswer(sim, sz), 0);
  s.policies.manualRequests = true; assert.equal(standingAnswer(sim, sz), null, 'manual review of every request wins'); s.policies.manualRequests = false;
});

await test('E/Save: standing answers keep a whole year deterministic across save/load and cut Owner time holds', () => {
  const run = (rule, reloadAt = null) => {
    let sim = career(4401); if (rule) sim.dispatch({ type: 'policy', key: 'moveoutRule', v: rule });
    let held = 0;
    for (let d = 1; d <= 120; d++) {
      for (let q = 0; q < 4; q++) { step(sim, 360); for (const t of sim.s.tasks.filter((t) => !t.assigned && !t.vendor)) sim.dispatch({ type: 'ownerTask', task: t.id }); for (const c of [...sim.s.convos]) if (!c.staffHandling) { held++; sim.dispatch({ type: 'convo', id: c.id, i: 0 }); } }
      if (d === reloadAt) sim = reload(sim);
    }
    return { held, cash: Math.round(sim.s.cash * 100), roll: sim.rentRoll(), occ: sim.occupancy().occ, log: sim.s.mgrLog.filter((m) => m.standing).length };
  };
  const ask = run(null), vac = run('vacancy'), vacR = run('vacancy', 60);
  assert.deepEqual(vacR, vac, 'save/reload mid-run continues identically');
  assert.ok(vac.held < ask.held / 2, JSON.stringify({ ask, vac }));
  assert.ok(vac.log > 0);
});

console.log(`ALL PASS: ${n} GP-11 management groups`);
