// The Art of Play: the Owner's plan, Cedar Creek pacing, climate and cover readings, and hosted-sale corrections.
import assert from 'node:assert/strict';
import { makeScenario, makeSandbox } from '../../js/scenarios.js';
import { Sim } from '../../js/sim.js';
import { CEDAR_TARGETS } from '../../js/cedarcreek.js';
import { cedarCash, comebackProgress } from '../../js/comeback.js';
import { PLAN, planned, planForecast, prepWaiting, inPlan, recoverPlan, planTooLong } from '../../js/ownerplan.js';
import { cedarOutlook, climateOutlook, climateLines, siteCover } from '../../js/outlook.js';
import { securityParts } from '../../js/playui.js';
import { auctionPreview, CALL } from '../../js/auctionhost.js';
import { dailyBrief } from '../../js/dailyops.js';
import { yardOffers } from '../../js/yardwork.js';
import { planCardHtml, planButton, cedarEstimateHtml } from '../../js/playui.js';
import { backordered } from '../../js/retail.js';
import { toMin } from '../../js/worktime.js';
const step = (sim, n = 1) => { for (let i = 0; i < n; i++) { sim.step(); sim.events.length = 0; } }, clone = (sim) => new Sim(JSON.parse(JSON.stringify(sim.s)));
const cedar = (seed = 4401) => { const sim = makeScenario('comeback', seed); sim.s.speed = 1; return sim; }, own = (sim) => sim.s.staff.find((x) => x.role === 'owner'), ag = (sim) => sim.s.agents.find((x) => x.role === 'owner');
const roads = (sim) => { for (const t of CEDAR_TARGETS) if (t.apron) assert.ok(sim.dispatch({ type: 'build', tool: 'aisle', f: 0, a: { x: t.apron[0][0], y: t.apron[0][1] }, b: { x: t.apron[1][0], y: t.apron[1][1] } }).ok); };
const plan = (sim, op, task) => sim.dispatch({ type: 'ownerPlan', op, task });
{ // the defect this replaces, and the fix
  const sim = cedar(); step(sim, 1); while (sim.hour < 8) step(sim); const big = sim.s.tasks.find((t) => t.work === 480), r = sim.dispatch({ type: 'ownerTask', task: big.id }); assert.equal(r.ok, false); assert.match(r.msg, /plan it/i);
  assert.ok(plan(sim, 'add', big.id).ok); assert.equal(plan(sim, 'add', big.id).ok, false); let over = 0, days = new Set(); const u = sim.s.objects[big.obj];
  for (let m = 0; m < 6 * 1440 && u.commercial === 'unready'; m++) { step(sim); over = Math.max(over, toMin(own(sim).workUsed)); if (ag(sim).task === big.id && ag(sim).st === 'work') { days.add(sim.day); assert.ok(sim.hour < PLAN.lastHour + 0.1); } }
  assert.equal(u.commercial, 'ready'); assert.ok(days.size >= 2, 'worked across days'); assert.ok(over <= 480, `never more than 8 h a day (${over})`); assert.equal(planned(sim).length, 0); assert.equal(sim.s.tasks.includes(big), false);
  console.log('PASS an eight-hour preparation runs across days inside real Owner hours');
}
{ // conservation: every minute worked is booked once, whatever interrupts it
  for (const seed of [4401, 4418, 4435]) {
    const sim = cedar(seed), t = sim.s.tasks.find((x) => x.type === 'makeready' && x.work === 360 && !sim.s.objects[x.obj].blocked) || sim.s.tasks.find((x) => x.type === 'makeready' && !sim.s.objects[x.obj].blocked); plan(sim, 'add', t.id); let worked = 0, stops = 0, prev = false;
    for (let m = 0; m < 8 * 1440 && sim.s.tasks.includes(t); m++) { step(sim); const on = ag(sim)?.task === t.id && ag(sim).st === 'work'; if (on) worked++; if (prev && !on && sim.s.tasks.includes(t)) { stops++; assert.equal(t.workBooked, null); assert.equal(t.assigned, null); assert.equal(t.planStop, undefined); assert.ok(t.prog > 0 && t.resumeRemainder); } prev = on; }
    assert.equal(sim.s.tasks.includes(t), false); assert.ok(Math.abs(worked - t.total) <= stops + 2, `${worked} minutes worked for a ${t.total}-minute job, ${stops} stops`);
    const cats = sim.s.workReport.days.reduce((a, d) => a + (d.categories?.owner?.['make-ready'] || 0), 0); assert.ok(Math.abs(cats - t.total) <= stops + 2, `reported ${cats}`);
  }
  console.log('PASS interrupted work keeps its progress and is recorded once');
}
{ // customers first; staff first; order; removal; reload
  const sim = cedar(); plan(sim, 'prep'); let served = false; for (let m = 0; m < 3 * 1440; m++) { step(sim); if (sim.counterWaiting() && ag(sim).st === 'work') { step(sim, 1); assert.notEqual(ag(sim).st, 'work', 'puts the unit down for a waiting customer'); served = true; break; } } assert.ok(served);
  const s2 = cedar(); plan(s2, 'prep'); assert.ok(s2.dispatch({ type: 'hire', role: 'porter' }).ok); while (s2.hour < 12) step(s2); const p = s2.s.staff.find((x) => x.role === 'porter'); assert.ok(s2.s.tasks.some((t) => t.assigned === p.id)); assert.equal(s2.s.agents.filter((a) => a.task).length, new Set(s2.s.agents.filter((a) => a.task).map((a) => a.task)).size);
  const s3 = cedar(), w = prepWaiting(s3); assert.equal(w.length, 6); assert.ok(w.slice(0, 4).every((t) => !s3.s.objects[t.obj].blocked) && w.slice(4).every((t) => s3.s.objects[t.obj].blocked), 'units without access wait at the end'); assert.ok(planForecast(s3).length === 0); plan(s3, 'prep'); const ids = planned(s3).map((t) => t.id); assert.ok(plan(s3, 'first', ids[2]).ok); assert.equal(planned(s3)[0].id, ids[2]); assert.ok(plan(s3, 'drop', ids[0]).ok); assert.equal(inPlan(s3, { id: ids[0] }), false); assert.equal(plan(s3, 'drop', 99999).ok, false); assert.equal(plan(s3, 'zz', ids[1]).ok, false);
  while (ag(s3).st !== 'work') step(s3); step(s3, 45); const re = clone(s3), cur = ag(s3).task, a = toMin(own(s3).workUsed); assert.ok(cur); assert.equal(JSON.stringify(re.s.ownerPlan), JSON.stringify(s3.s.ownerPlan)); for (const x of [s3, re]) step(x, 2 * 1440); assert.equal(JSON.stringify(re.s.tasks), JSON.stringify(s3.s.tasks), 'reload mid-job continues identically');
  const s4 = cedar(); plan(s4, 'prep'); while (ag(s4).st !== 'work') step(s4); step(s4, 40); const id = ag(s4).task, t = s4.s.tasks.find((x) => x.id === id), used = toMin(own(s4).workUsed); plan(s4, 'drop', id); assert.ok(toMin(own(s4).workUsed) < used); assert.ok(t.prog > 0); assert.equal(t.assigned, null);
  for (const bad of [null, [], 5, { v: 2, q: [] }, { v: 1, q: ['x', 1, 1, null] }]) { s4.s.ownerPlan = bad; recoverPlan(s4); assert.ok(!s4.s.ownerPlan || s4.s.ownerPlan.q.length === 0); }
  const quiet = cedar(); step(quiet, 2 * 1440); assert.equal(quiet.s.ownerPlan, undefined); assert.equal(ag(quiet).task, null, 'no plan, no automatic work: the existing Cedar setting stands');
  console.log('PASS customers and staff come first; order, removal, reload and malformed state behave');
}
{ // Cedar can be finished by the Owner alone; the goals and their values are untouched
  const g = makeScenario('comeback', 4401).s.scenario; assert.deepEqual(g.goals.map((x) => [x.k, x.v]), [['cedarRestored', 6], ['cedarLeased', 3], ['cedarCash', 2150]]);
  for (const seed of [4401, 4418, 4435]) { const sim = cedar(seed); let road = false; for (let m = 0; m < 60 * 1440 && sim.s.scenario.status === 'active'; m++) { step(sim); if (!road && m === 700) { roads(sim); road = true; } if (sim.s.t % 720 === 0) plan(sim, 'prep'); } assert.equal(sim.s.scenario.status, 'won', 'seed ' + seed); }
  console.log('PASS Cedar Creek is winnable by the Owner alone with the established goals');
}
{ // the estimate uses the real running cost, and is a latest date while nobody else rents
  const sim = cedar(); sim.s.visits = []; const o = cedarOutlook(sim), before = JSON.stringify(sim.s); cedarOutlook(sim); assert.equal(JSON.stringify(sim.s), before); step(sim, 1440); const c0 = cedarCash(sim), n = sim.s.ledger.length; for (let i = 0; i < 1440; i++) { step(sim); sim.s.visits = sim.s.visits.filter((v) => v.tenant); }
  const rent = sim.s.ledger.slice(n).filter((x) => x.cat === 'rent').reduce((a, x) => a + x.amt, 0); assert.ok(Math.abs(c0 + rent - cedarCash(sim) - cedarOutlook(sim).cost) < 0.5); assert.ok(o.next.day > 1);
  sim.dispatch({ type: 'hire', role: 'porter' }); assert.equal(cedarOutlook(sim).wages, 12.5);
  console.log('PASS the Cedar estimate matches the ledger’s daily cost');
}
{ // climate and security readings are pure and add up; cover names only real gaps
  const sim = makeScenario('chainnextdoor', 21); sim.s.speed = 1; step(sim, 20 * 1440); const st = JSON.stringify(sim.s), R = climateOutlook(sim), L = climateLines(R); assert.ok(L.length <= 3 && L.every((x) => x.length < 260)); assert.equal(R.asked, R.signed + R.none + Object.values(R.said).reduce((a, b) => a + b, 0)); assert.match(L.at(-1), /not a promised lease|waiting for someone/);
  for (const u of sim.objs('unit').filter((x) => x.cstate === 'operating')) { const t = securityParts(sim, u), sum = 35 + (/Secured gate \+15/.test(t) ? 15 : 0) + (/Camera on the door \+30/.test(t) ? 30 : 0) + +(/Light \+(\d+)/.exec(t)?.[1] || 0) + (/ Building keypad \+10/.test(t) ? 10 : 0); assert.ok(Math.abs(Math.min(100, sum) - Math.round(sim.unitSecurity(u) * 100)) <= 1, t); }
  siteCover(sim); yardOffers(sim); planForecast(sim); prepWaiting(sim); dailyBrief(sim); assert.equal(JSON.stringify(sim.s), st);
  const dawn = cedar(); plan(dawn, 'prep'); step(dawn, 1440 - dawn.s.t % 1440 + 5); own(dawn).workDay = dawn.day - 1; const at = JSON.stringify(dawn.s); planForecast(dawn); dailyBrief(dawn); yardOffers(dawn); assert.equal(JSON.stringify(dawn.s), at, 'readings do not roll the Owner’s day'); assert.equal(dawn.workLeft(own(dawn)), dawn.workRemaining(own(dawn)));
  const away = cedar(); assert.equal(siteCover(away).n, 0, 'the Owner on site can take preparation'); away.detachCompanyOwner(); const c = siteCover(away); assert.equal(c.n, 6); assert.deepEqual(c.gaps[0], { role: 'porter', n: 6, wage: 12.5 }); away.dispatch({ type: 'hire', role: 'porter' }); assert.equal(siteCover(away).n, 0);
  console.log('PASS climate, security and cover readings are pure and add up');
}
{ // hosted sale: late accounts belong to the next sale; each opened lot costs Owner minutes once; unattended costs none
  const sim = makeScenario('ratereset', 12), Ls = Object.values(sim.s.leases); for (const L of Ls.slice(2, 4)) { L.balance = L.rent * 2; L.dueSince = sim.day - 45; L.status = 'notice'; L.noticeUntil = sim.day; }
  sim.s.speed = 1; while (!sim.s.auction?.live) sim.step(); sim.events.length = 0; const quiet = clone(sim), l = Ls[6]; l.balance = 200; l.dueSince = sim.day - 45; sim.scheduleAuction(l); const P = auctionPreview(sim);
  assert.deepEqual(P.lots.map((x) => x.lease), sim.s.auction.live.lots); assert.equal(P.later, 1); assert.equal(sim.dispatch({ type: 'auctionOpen', lease: l.id }).ok, false); assert.ok(l.auctionDay > sim.day); const next = l.auctionDay;
  const mins = (x) => Object.values(x.s.adminWork?.recs || {}).filter((r) => r.kind === 'auction').reduce((a, r) => a + r.min, 0), m0 = mins(sim); for (const x of P.lots) { sim.dispatch({ type: 'auctionOpen', lease: x.lease }); sim.dispatch({ type: 'auctionOpen', lease: x.lease }); sim.dispatch({ type: 'auctionHammer', lease: x.lease }); } assert.equal(mins(sim) - m0, 2 * CALL.minutes);
  const used = toMin(own(sim).workUsed); step(sim, 2); assert.equal(toMin(own(sim).workUsed) - used, 2 * CALL.minutes); assert.equal(l.status, 'auction'); assert.equal(sim.s.auction.day, next); assert.equal(auctionPreview(sim).lots.length, 1); assert.equal(auctionPreview(sim).later, 0);
  const q0 = mins(quiet); while (quiet.s.auction.live) step(quiet); assert.equal(mins(quiet), q0);
  console.log('PASS late accounts wait for the next sale; calling lots uses Owner minutes once; an unattended sale uses none');
}
{ // Today offers planning, not a refusal, and stops repeating a unit that is planned
  const sim = cedar(); step(sim, 2 * 1440); while (sim.hour < 10) step(sim); const items = dailyBrief(sim).items.filter((x) => x.kind === 'prep'); assert.ok(items.length); for (const x of items) { const t = sim.s.tasks.find((y) => y.id === x.task); if (sim.taskHours(t) > sim.workRemaining(own(sim))) assert.equal(x.act.cmd.type, 'ownerPlan'); else assert.equal(x.act.cmd.type, 'ownerTask'); }
  plan(sim, 'prep'); assert.equal(dailyBrief(sim).items.some((x) => x.kind === 'prep'), false); const all = planForecast(sim), F = all.filter((x) => !x.blocked); assert.equal(all.length, planned(sim).length); assert.ok(F.length >= 2); for (let i = 1; i < F.length; i++) assert.ok(F[i].day >= F[i - 1].day);
  const b = makeSandbox({ kind: 'business', start: 'starter', seed: 777 }); b.s.open = true; b.s.speed = 1; step(b, 5 * 1440); assert.equal(b.s.ownerPlan, undefined);
  console.log('PASS Today plans what does not fit and goes quiet about planned units');
}
// A real shop delivery whose length is then set by hand (SYNTHETIC length; the order, arrival, job and settlement are the game's own).
function bigDelivery(minutes, { clerk = false, ownerOnly = true } = {}) {
  const sim = makeScenario('ratereset', 12); const go = (n = 1) => { for (let i = 0; i < n; i++) { sim.step(); sim.events.length = 0; sim.s.convos = []; } }; go(2880);
  assert.ok(sim.dispatch({ type: 'shop', op: 'setup' }).ok); sim.s.shop.auto.on = false; sim.s.cash += 30000; sim.s.policies.ownerChores = false; if (clerk) assert.ok(sim.dispatch({ type: 'hire', role: 'clerk' }).ok);
  const ids = ['tape', 'lock', 'cover', 'wrap'].filter((id) => !backordered(sim, id)).slice(0, 2); assert.ok(sim.dispatch({ type: 'shop', op: 'order', lines: Object.fromEntries(ids.map((id) => [id, 1])) }).ok);
  const due = sim.s.shop.orders[0].due; while (sim.s.t < due) go(); const t = sim.s.tasks.find((x) => x.type === 'retail_receive'); assert.ok(t); t.work = t.total = minutes;
  if (ownerOnly) { const can = sim.roleCan.bind(sim); sim.roleCan = (r, x) => (x === t && r !== 'owner' ? false : can(r, x)); }
  return { sim, t, go };
}
const cards = (sim) => ({ sim, cmdBtn: (label, cmd) => `[${label}|${cmd.op}]` });
{ // a whole job longer than any Owner day: refused honestly, never dated, never loops, never blocks the queue
  const { sim, t, go } = bigDelivery(480), r = plan(sim, 'add', t.id); assert.equal(r.ok, false); assert.match(r.msg, /takes 8h in one go.*at most 7h 10m a day.*Clerk/); assert.equal(inPlan(sim, t), false); assert.equal(planTooLong(sim, t), true); assert.match(planButton(cards(sim), t), /takes 8h in one go/);
  sim.addTask({ type: 'clean', need: 'clean', obj: null, f: 0, x: ag(sim).x | 0, y: ag(sim).y | 0, label: 'Clean loading area', work: 45 }); const small = sim.s.tasks.at(-1);
  sim.s.ownerPlan = { v: 1, q: [t.id, small.id] }; // as a save from f15f103 could hold it, long job first
  const used = JSON.stringify(sim.s), f = planForecast(sim); assert.equal(JSON.stringify(sim.s), used); assert.equal(f[0].long, true); assert.equal(f[0].day, undefined); assert.ok(f[1].day >= sim.day);
  const html = planCardHtml(cards(sim)); assert.match(html, /Too long for one Owner day/); assert.doesNotMatch(html, /undefined|NaN/); assert.match(html, /\[Remove\|drop\]/);
  for (let m = 0; m < 3 * 1440 && sim.s.tasks.includes(small); m++) { go(); assert.notEqual(ag(sim)?.task, t.id); } assert.equal(sim.s.tasks.includes(small), false, 'the job behind it was done'); assert.ok(inPlan(sim, t), 'the long job stays listed for the player to decide'); assert.ok(toMin(own(sim).workUsed) <= 480);
  const back = clone(sim); assert.equal(planForecast(back)[0].long, true, 'reload keeps the same honest reading'); assert.ok(plan(sim, 'drop', t.id).ok);
  // the limit follows existing rules only: a Clerk covers the counter, so the same job then fits, on the day the card says
  const k = bigDelivery(480, { clerk: true }); assert.ok(plan(k.sim, 'add', k.t.id).ok); const said = planForecast(k.sim)[0].day; let ran = null; for (let m = 0; m < 4 * 1440 && ran === null; m++) { k.go(); if (k.t.assigned === own(k.sim).id) ran = k.sim.day; } assert.equal(ran, said);
  k.sim.s.staff = k.sim.s.staff.filter((x) => x.role !== 'clerk'); const u = bigDelivery(480, { clerk: true }); assert.ok(plan(u.sim, 'add', u.t.id).ok); u.sim.s.staff = u.sim.s.staff.filter((x) => x.role !== 'clerk'); assert.equal(planForecast(u.sim)[0].long, true, 'losing the Clerk after planning is shown, not looped on');
  assert.equal(plan(bigDelivery(510, { clerk: true }).sim, 'add', 0).ok, false); const over = bigDelivery(510, { clerk: true }), o = plan(over.sim, 'add', over.t.id); assert.equal(o.ok, false); assert.doesNotMatch(o.msg, /Clerk/);
  // a free Porter still takes a long job straight from the plan
  const p = bigDelivery(480, { ownerOnly: false }); p.sim.s.ownerPlan = { v: 1, q: [p.t.id] }; p.sim.s.shop.leasingFirst = false; assert.ok(p.sim.dispatch({ type: 'hire', role: 'porter' }).ok); const porter = p.sim.s.staff.find((x) => x.role === 'porter'); let took = false; for (let m = 0; m < 3 * 1440 && !took; m++) { p.go(); took = p.t.assigned === porter.id; } assert.ok(took); assert.equal(planForecast(p.sim)[0].staff, porter.id);
  console.log('PASS a job too long for any Owner day is refused, never dated and never holds up the queue');
}
{ // a long job that fits only a fresh day waits for it, and today's leftover hours go to the job behind; every forecast ends
  const { sim, t, go } = bigDelivery(420); assert.ok(plan(sim, 'add', t.id).ok); sim.addTask({ type: 'clean', need: 'clean', obj: null, f: 0, x: ag(sim).x | 0, y: ag(sim).y | 0, label: 'Clean loading area', work: 30 }); const small = sim.s.tasks.at(-1); assert.ok(plan(sim, 'add', small.id).ok);
  const F = planForecast(sim); assert.equal(F[0].day, sim.day + 1); assert.equal(F[1].day, sim.day); const d = sim.day; let first = null, next = null; for (let m = 0; m < 3 * 1440 && (first === null || next === null); m++) { go(); if (next === null && !sim.s.tasks.includes(small)) next = sim.day; if (first === null && t.assigned === own(sim).id) first = sim.day; } assert.equal(first, d + 1); assert.equal(next, d);
  for (const clerk of [false, true]) for (const min of [1, 30, 31, 360, 420, 430, 431, 480, 481, 5000]) for (const type of ['retail_receive', 'makeready']) { const x = bigDelivery(min, { clerk }); x.t.type = type; x.sim.s.ownerPlan = { v: 1, q: [x.t.id] }; const [r] = planForecast(x.sim); assert.ok(r.long || Number.isInteger(r.day) || r.blocked, `${type} ${min}`); assert.equal(!!r.long, type === 'retail_receive' && toMin(x.sim.taskHours(x.t)) > (clerk ? 480 : 430)); }
  console.log('PASS a job needing a fresh day waits without idling the Owner, and every forecast ends');
}
{ // the Cedar estimate says what it counts and what it leaves out; one date, no range, and the date itself is unchanged
  const { sim } = { sim: cedar() }; sim.s.tasks = sim.s.tasks.filter((t) => t.type !== 'makeready'); const html = cedarEstimateHtml(sim), o = cedarOutlook(sim); assert.match(html, /A cautious estimate, not a deadline/); assert.match(html, /today’s leases paid on time/); assert.match(html, /leaves out new rentals.*repairs, move-outs or late rent/); assert.doesNotMatch(html, /Day \d+ (to|-|–)/); assert.equal(html.includes(`about Day ${o.day}.`), !!o.day);
  console.log('PASS the Cedar estimate states its assumptions and gives one date');
}
console.log('ALL 11 ART OF PLAY OPERATIONS CHECKS PASSED');
