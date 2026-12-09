// GP-08 Management Depth & Daily Operations: today's priorities, team load, the Manager's daily round,
// tenant service requests, move-out reasons and the per-property pulse. Native Sim only.
import assert from 'node:assert/strict';
import { Sim } from '../../js/sim.js';
import { makeMaple } from '../../js/maple.js';
import { MIN_PER_DAY } from '../../js/data.js';
import { dailyBrief, teamLoad, managerRound, noteServiceIssue, serviceRequestTick, propertyPulse, leavingReason, LEAVING_TEXT, leavingSummary, noteLeaving, bookService, SERVICE_WEAR, validOps } from '../../js/dailyops.js';
import { attentionItems } from '../../js/mgmtviews.js';

let n = 0;
const test = async (name, f) => { await f(); n++; console.log('PASS ' + name); };
const career = (seed = 20260929) => { const sim = makeMaple(seed); const s = sim.s; s.tut = { on: false, beat: 99, flags: {}, done: true }; s.open = true; return sim; };
const step = (sim, mins) => { for (let m = 0; m < mins; m++) sim.step(); sim.events.length = 0; };
const toHour = (sim, h) => { while (Math.floor(sim.hour) !== h || sim.s.t % 60 !== 0) sim.step(); sim.events.length = 0; };
const gateOf = (sim) => sim.objs('gate')[0];
const units = (sim) => sim.objs('unit').filter((u) => u.cstate === 'operating');

await test('reading priorities, team load and pulse never changes the simulation (Pause-safe)', () => {
  const sim = career(); step(sim, 3 * MIN_PER_DAY + 600);
  const before = JSON.stringify(sim.s);
  dailyBrief(sim); teamLoad(sim); propertyPulse(sim); leavingSummary(sim); attentionItems({ sim, g: null }, 'operate');
  assert.equal(JSON.stringify(sim.s), before);
});

await test('a quiet day is all clear; real problems become ranked priorities with one action each', () => {
  const sim = career(); step(sim, 2 * MIN_PER_DAY + 600);
  const s = sim.s; s.tasks.length = 0; for (const L of Object.values(s.leases)) L.status = 'current'; s.convos.length = 0; s.mkt.lostLog = [];
  for (const o of Object.values(s.objects)) if (o.cond != null) o.cond = 1;
  let B = dailyBrief(sim); assert.ok(B.clear, JSON.stringify(B.items)); assert.equal(B.items.length, 0);
  // failed gate with its repair waiting
  const g = gateOf(sim); g.cond = 0.1; const t = sim.ensureRepairTask(g);
  // a vacant unit needing preparation that shoppers asked for
  const u = units(sim).find((x) => x.lease) || units(sim)[0];
  const L = s.leases[u.lease]; if (L) { delete s.tenants[L.tenant]; delete s.leases[u.lease]; u.lease = null; }
  u.commercial = 'unready'; const prep = sim.addTask({ type: 'makeready', need: 'makeready', obj: u.id, label: 'Prepare ' + u.name, work: 60 });
  for (let i = 0; i < 3; i++) s.mkt.lostLog.push({ d: sim.day, r: 'noReady', sz: u.size, climate: false });
  B = dailyBrief(sim);
  assert.ok(!B.clear);
  assert.equal(B.items[0].kind, 'fault'); assert.equal(B.items[0].rank, 0); assert.deepEqual(B.items[0].act.cmd, { type: 'ownerTask', task: t.id });
  const p = B.items.find((x) => x.kind === 'prep'); assert.ok(p && p.rank === 3 && p.task === prep.id && /3 shoppers wanted/.test(p.why), JSON.stringify(p));
  assert.deepEqual(p.act.cmd, { type: 'ownerTask', task: prep.id });
  // assigned work leaves the list
  t.assigned = 'vendor'; assert.ok(!dailyBrief(sim).items.some((x) => x.kind === 'fault'));
});

await test('service before failure: wear priority, Owner-coverable booking without a Tech, Tech-only HVAC/elevator', () => {
  const sim = career(); step(sim, MIN_PER_DAY + 600); const s = sim.s; s.tasks.length = 0;
  for (const o of Object.values(s.objects)) if (o.cond != null) o.cond = 1;
  const g = gateOf(sim); g.cond = SERVICE_WEAR - 0.02;
  let it = dailyBrief(sim).items.find((x) => x.kind === 'wear'); assert.ok(it && it.bookable && it.act.cmd.type === 'bookService');
  const r = sim.dispatch(it.act.cmd); assert.ok(r.ok, r.msg);
  const job = s.tasks.find((x) => x.obj === g.id); assert.ok(job && job.type === 'repair' && job.need === 'repair_simple' && job.pri === 0, 'no Tech: the ordinary simple repair the Owner covers');
  assert.ok(sim.ownerAutoRepairCovered(job)); assert.ok(!dailyBrief(sim).items.some((x) => x.kind === 'wear'));
  assert.ok(sim.dispatch({ type: 'bookService', obj: g.id }).already, 'booking twice changes nothing');
  // HVAC-type equipment: no Tech -> not bookable, points at Team; with a Tech -> preventive pm job (never vendor-escalated)
  const hv = { id: 'hvtest', type: 'hvac', cstate: 'operating', cond: SERVICE_WEAR - 0.05, x: g.x, y: g.y, f: 0, name: 'Test HVAC' };
  s.objects[hv.id] = hv; it = dailyBrief(sim).items.find((x) => x.obj === hv.id);
  assert.ok(it && !it.bookable && it.act.view === 'Team');
  assert.equal(bookService(sim, hv.id).ok, false); assert.ok(!s.tasks.some((x) => x.obj === hv.id));
  s.staff.push({ id: 'techT', role: 'tech', name: 'Tess', wage: 20, hired: s.t });
  assert.ok(bookService(sim, hv.id).ok); const pm = s.tasks.find((x) => x.obj === hv.id); assert.equal(pm.type, 'pm');
  delete s.objects[hv.id];
});

await test('sold-out size: a priority only when priced well under market and nobody else prices; quiet at market', () => {
  const sim = career(); step(sim, MIN_PER_DAY + 600); const s = sim.s; s.tasks.length = 0; s.mkt.lostLog = [];
  const sz = units(sim)[0].size; for (const u of units(sim).filter((x) => x.size === sz && !x.lease)) { u.lease = 'x'; }
  for (let i = 0; i < 5; i++) s.mkt.lostLog.push({ d: sim.day, r: 'noSize', sz, climate: false });
  const u = units(sim).find((x) => x.size === sz), k = `${sz}|${u.env}`;
  const has = () => dailyBrief(sim).items.some((x) => x.kind === 'soldout');
  s.market.ask[k] = Math.round(sim.marketRent(u)); assert.ok(!has(), 'full at market rent is not a problem'); // GP-08 follow-up: raising above market cost occupancy in play
  s.market.ask[k] = Math.round(sim.marketRent(u) * 0.92); assert.ok(!has(), 'a few percent under market is not flagged');
  s.market.ask[k] = Math.round(sim.marketRent(u) * 0.85);
  const it = dailyBrief(sim).items.find((x) => x.kind === 'soldout');
  assert.ok(it && /priced under market/.test(it.title) && /5 shoppers turned away in 14 days/.test(it.why) && it.act.section[1] === 'New-tenant rents', JSON.stringify(it));
  s.market.ask[k] = Math.round(sim.marketRent(u) * 1.2); assert.ok(!has());
  s.market.ask[k] = Math.round(sim.marketRent(u) * 0.85);
  s.pp = { v: 1, since: sim.day, mode: 'balanced', delegated: false, holds: {}, review: 'off', price: null, rev: null, cur: null, revDue: null, tot: {}, hist: [] };
  assert.ok(!has(), 'a chosen pricing strategy already covers new-tenant rents'); s.pp.mode = 'manual'; assert.ok(has()); s.pp.holds[k] = true; assert.ok(!has(), 'a held price is the player\'s decision'); delete s.pp;
  assert.ok(has()); assert.ok(sim.dispatch({ type: 'hire', role: 'manager' }).ok); assert.ok(!has(), "the Manager's monthly band review covers it");
  s.policies.managerBands = false; assert.ok(has(), 'with band reviews off it is the Owner\'s call again');
});

await test("Manager's daily round: acts inside its remit at 9 AM and 2 PM, charges its own minutes, once per round; off when the policy is off", () => {
  const sim = career(); step(sim, MIN_PER_DAY); const s = sim.s;
  assert.ok(sim.dispatch({ type: 'hire', role: 'manager' }).ok); step(sim, MIN_PER_DAY); toHour(sim, 8);
  s.tasks.length = 0; s.mkt.lostLog = [];
  const u = units(sim).find((x) => x.lease); const L = s.leases[u.lease]; delete s.tenants[L.tenant]; delete s.leases[u.lease]; u.lease = null; u.commercial = 'unready';
  const prep = sim.addTask({ type: 'makeready', need: 'makeready', obj: u.id, label: 'Prepare ' + u.name, work: 60 });
  prep.unreachable = 1e12; // keep it waiting so the round, not a worker, is what changes it
  for (let i = 0; i < 2; i++) s.mkt.lostLog.push({ d: sim.day, r: 'noReady', sz: u.size, climate: false });
  prep.unreachable = null;
  const mgr = s.staff.find((x) => x.role === 'manager'); const used0 = mgr.workUsed || 0;
  // run the round directly at 9 AM
  toHour(sim, 9); s.t += 20; const t0 = s.t;
  const keep = prep.assigned; prep.assigned = null; prep.pri = 0;
  managerRound(sim);
  assert.equal(prep.pri, 2, 'demanded preparation goes first');
  assert.ok((mgr.workUsed || 0) > used0, 'manager minutes charged');
  assert.ok(/^Daily round: put .* preparation first/.test(s.mgrLog[0].msg), s.mgrLog[0]?.msg);
  const n0 = s.ops.rounds.length; managerRound(sim); assert.equal(s.ops.rounds.length, n0, 'one round per scheduled hour');
  assert.equal(s.t, t0);
  prep.assigned = keep;
  // policy off: no round
  const sim2 = career(); step(sim2, MIN_PER_DAY); sim2.dispatch({ type: 'hire', role: 'manager' }); sim2.dispatch({ type: 'policy', key: 'mgrRound', v: false });
  toHour(sim2, 9); s.t; managerRound(sim2); assert.ok(!sim2.s.ops?.rounds?.length);
  // Owner only: no round at all
  const sim3 = career(); toHour(sim3, 9); managerRound(sim3); assert.ok(!sim3.s.ops?.rounds?.length);
});

await test('tenant service request: only for a real fixable fault; answers set job priority and the tenant’s view; staff can answer', () => {
  const sim = career(); step(sim, MIN_PER_DAY); toHour(sim, 10); const s = sim.s;
  const u = units(sim).find((x) => x.lease); const tn = s.tenants[s.leases[u.lease].tenant];
  const light = sim.objs('light')[0]; assert.ok(light, 'Maple has hallway/yard lights');
  for (const o of sim.objs('light')) o.cond = 1;
  const at = { f: light.f || 0, x: light.x, y: light.y };
  // no dim light nearby -> nothing to report
  const ag = { kind: 'cust', tenant: tn.id, unit: u.id };
  noteServiceIssue(sim, ag, { kind: 'bad', complaint: 'dark', ...at, location: { obj: u.id } });
  serviceRequestTick(sim); assert.ok(!s.convos.some((c) => String(c.key).startsWith('sr')), 'no fault behind it: no request');
  light.cond = 0.3; s.ops.lastSr = -99;
  serviceRequestTick(sim);
  const c = s.convos.find((x) => x.key === 'sr' + light.id); assert.ok(c, 'request filed');
  assert.equal(c.actions.length, 3); assert.equal(c.def, 1); assert.equal(c.auto, 0); assert.match(c.text, /hallway light/);
  const sat0 = tn.sat; assert.ok(sim.dispatch({ type: 'convo', id: c.id, i: 0 }).ok);
  const job = s.tasks.find((x) => x.obj === light.id); assert.ok(job && job.pri === 2, 'fixed first'); assert.ok(Math.abs(tn.sat - Math.min(1, sat0 + 0.04)) < 1e-9);
  // cooldown: a second report the same day files nothing
  noteServiceIssue(sim, { ...ag, tenant: Object.keys(s.tenants).find((k) => k !== tn.id) }, { kind: 'bad', complaint: 'dark', ...at, location: { obj: u.id } });
  job.assigned = null; job.pri = 0; serviceRequestTick(sim); assert.ok(!s.convos.some((x) => String(x.key).startsWith('sr')));
  // a Clerk on duty answers it with the staff response (fix first)
  s.ops.lastSr = -99; sim.dispatch({ type: 'hire', role: 'clerk' }); step(sim, 30);
  serviceRequestTick(sim); const c2 = s.convos.find((x) => String(x.key).startsWith('sr'));
  assert.ok(c2, "second request filed after the cooldown"); sim.syncRequestHandling(); assert.equal(c2.staffHandling, 'Clerk', "a Clerk on duty answers routine service requests");
  light.cond = 1;
  // tutorial: nothing reported
  const tut = makeMaple(5); noteServiceIssue(tut, ag, { kind: 'bad', complaint: 'dark' }); assert.ok(!tut.s.ops);
});

await test('move-out reasons follow the real hazard factors, without a random draw', () => {
  const sim = career(); step(sim, MIN_PER_DAY); const s = sim.s;
  const L = Object.values(s.leases)[0], tn = s.tenants[L.tenant], u = s.objects[L.unit], mk = sim.marketRent(u);
  const rng0 = s.rngS;
  tn.sat = 0.8; L.rent = mk; L.incT = null; assert.equal(leavingReason(sim, tn, L, mk, null), 'life');
  L.rent = mk * 1.3; assert.equal(leavingReason(sim, tn, L, mk, null), 'price');
  L.rent = mk; L.incT = s.t; assert.equal(leavingReason(sim, tn, L, mk, null), 'increase');
  L.incT = null; tn.sat = 0.4; tn.last = { cleanliness: 0.2, access: 0.9 }; assert.equal(leavingReason(sim, tn, L, mk, null), 'unhappy:cleanliness');
  assert.match(LEAVING_TEXT['unhappy:cleanliness'](7), /how clean it is/);
  assert.equal(s.rngS, rng0, 'no RNG used');
  noteLeaving(sim, u, 'price'); noteLeaving(sim, u, 'life'); noteLeaving(sim, u, 'price');
  const sum = leavingSummary(sim); assert.equal(sum.n, 3); assert.equal(sum.text, '2 price · 1 moving away');
});

await test('team load: measured minutes against paid hours; idle paid staff become a staffing decision, the Owner never does', () => {
  const sim = career(); step(sim, MIN_PER_DAY); sim.dispatch({ type: 'hire', role: 'manager' });
  step(sim, 7 * MIN_PER_DAY);
  const T = teamLoad(sim), m = T.rows.find((r) => r.role === 'manager'), o = T.rows.find((r) => r.role === 'owner');
  assert.ok(T.days >= 5); assert.ok(m && m.cap === 480 && m.days >= 5);
  assert.equal(o.idle, false);
  if (m.share < 0.1) assert.ok(dailyBrief(sim).items.some((x) => x.kind === 'idle' && x.act.view === 'Team'));
});

await test('property pulse and company attention: exceptions only (failures and legal deadlines)', () => {
  const sim = career(); step(sim, MIN_PER_DAY + 600); const s = sim.s; s.tasks.length = 0; s.convos.length = 0; s.mkt.lostLog = [];
  for (const L of Object.values(s.leases)) L.status = 'current';
  for (const o of Object.values(s.objects)) if (o.cond != null) o.cond = 1;
  assert.equal(propertyPulse(sim).status, 'clear');
  const g = gateOf(sim); g.cond = 0.1; sim.ensureRepairTask(g);
  const P = propertyPulse(sim); assert.equal(P.status, 'urgent'); assert.equal(P.top.kind, 'fault');
  const other = career(7);
  const ui = { sim: other, g: { company: { active: 0, props: [{ name: 'Here', sim: other }, { name: 'Elm', sim }] } }, portfolioAttention: () => null };
  const items = attentionItems(ui, 'growth'); const it = items.find((x) => x.key.startsWith('prop:1:fault'));
  assert.ok(it && it.rank === 1 && it.dismissible === false && it.a === 'switchProp');
});

await test('save/reload with daily-operations state continues identically', () => {
  const sim = career(); step(sim, MIN_PER_DAY); sim.dispatch({ type: 'hire', role: 'manager' }); step(sim, 3 * MIN_PER_DAY + 500);
  const O = sim.s.ops || (sim.s.ops = { v: 1, rounds: [], reports: [], lastSr: -99 }); assert.ok(validOps(O));
  const twin = new Sim(JSON.parse(JSON.stringify(sim.s)));
  for (let m = 0; m < 2 * MIN_PER_DAY; m++) { sim.step(); twin.step(); } sim.events.length = 0; twin.events.length = 0;
  assert.equal(JSON.stringify(twin.s), JSON.stringify(sim.s));
  assert.ok(!validOps({ v: 1, rounds: 'x', reports: [], lastSr: 0 }));
});

console.log(`ALL PASS: ${n} GP-08 daily operations groups`);
