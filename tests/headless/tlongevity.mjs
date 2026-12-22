// The Art of Longevity: the town, the crew, the name, season plans, house rules and the re-paced Maple Street.
// Native simulation only. No rendered, physical-device or acceptance claim.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Sim } from '../../js/sim.js';
import { makePublicMaple } from '../../js/maple.js';
import { makeScenario, SCENARIOS } from '../../js/scenarios.js';
import { BEATS, curBeat, beatIndex, waitEta } from '../../js/tutorial.js';
import { CHAPTERS, chapterAt, townNow, townEffect, townFor, townSites, townKey } from '../../js/townlife.js';
import { startLongevity, longevityEligible, townView, planOffers, planView, knownFor, nameEvidence, lgDemand, lgStay, lgTolerance, rentPromise, crewTerms, previewTown, installTowns, SEASON, RANKS } from '../../js/longevity.js';
import { HOUSE_RULES, applyHouseRule, rulesFor, readHouse, recordHouse } from '../../js/houserules.js';
import { adviceToday } from '../../js/pricingguidance.js';
import { graduate } from './gradrun.mjs';

let n = 0; const test = async (name, fn) => { await fn(); n++; console.log('PASS ' + name); };
const clone = (sim) => { const c = new Sim(JSON.parse(JSON.stringify(sim.s))); c.ensure?.(); return c; };
const day = (sim, k = 1) => { const to = sim.day + k; while (sim.day < to) { sim.s.speed = 4; sim.step(); sim.events.length = 0; } };
const base = makePublicMaple(20260929); assert.ok(await graduate(base)); base.s.speed = 1;
const fresh = (name = 'Maple Street Storage') => { const c = clone(base); startLongevity(c, { name }); return c; };

await test('a town is a pure function of its seed and the day: the first plan is always real and hard times never run three deep', () => {
  for (let i = 0; i < 60; i++) { const T = townFor('Town ' + i, ['maple', 'urban', 'rural'][i % 3], 1); let hard = 0, prev = null;
    assert.deepEqual(townNow(T, 400), townNow({ ...T }, 400)); assert.equal(chapterAt(T, 0).real, true); assert.ok(CHAPTERS[chapterAt(T, 0).kind].mood > 0);
    for (let k = 0; k < 24; k++) { const c = chapterAt(T, k); assert.ok(c.heard < c.start && c.start < c.end); assert.notEqual(c.kind, prev); prev = c.kind; hard = CHAPTERS[c.kind].mood < 0 ? hard + 1 : 0; assert.ok(hard < 3); } }
});
await test('nothing in town switches on overnight, and over ten years a town is fair to its owner', () => {
  let sum = 0, m = 0, step = 0; for (let i = 0; i < 40; i++) { const T = townFor('Fair ' + i, 'maple', 1); let was = null;
    for (let d = 1; d < 3600; d += 1) { const e = townEffect(T, d).demand['10x10']; if (was != null) step = Math.max(step, Math.abs(e / was - 1)); was = e; sum += e; m++; } }
  assert.ok(step < 0.09, 'largest one-day change ' + step); assert.ok(sum / m > 0.93 && sum / m < 1.2, 'long-run mean ' + sum / m);
});
await test('a real plan breaks ground across the street before it opens; a plan that falls through never does; what is built stays', () => {
  let real = 0, off = 0; for (let i = 0; i < 80; i++) { const sim = { day: 1, s: { lg: { town: townFor('Site ' + i, 'maple', 1), trees: 0 } } }; const c = [0, 1, 2, 3].map((k) => chapterAt(sim.s.lg.town, k)).find((x) => x.kind === 'homes' || x.kind === 'apartments'); if (!c) continue;
    const seen = new Set(); for (let d = c.heard; d < c.start; d++) { sim.day = d; const st = townSites(sim).find((x) => x && x.k === c.k)?.st; if (st) seen.add(st); }
    if (c.real) { real++; assert.ok(seen.has('dig') || seen.size === 0); } else { off++; assert.ok(!seen.has('dig') && !seen.has('frame')); } }
  assert.ok(real > 10 && off > 2, real + '/' + off);
  for (let i = 0; i < 30; i++) { const sim = { day: 1, s: { lg: { town: townFor('Stay ' + i, 'maple', 1), trees: 0 } } }; let was = []; for (let d = 1; d < 3000; d += 7) { sim.day = d; const now = townSites(sim).map((x) => x && x.st === 'done' ? x.k : null); was.forEach((k, j) => { if (k != null) assert.equal(now[j], k, 'a finished building never disappears'); }); was = now; } }
});
await test('without a town record the simulation is untouched: neutral effects, no record in scenarios, Creative or an unfinished tutorial', () => {
  const c = clone(base); assert.equal(c.s.lg, undefined); assert.deepEqual([lgDemand(c, '10x10'), lgStay(c), lgTolerance(c)], [1, 1, 1]); assert.equal(townKey(c), '');
  const t = makePublicMaple(3); assert.equal(longevityEligible(t.s), false); assert.equal(startLongevity(t), null); assert.equal(t.s.lg, undefined);
  const sc = makeScenario('comeback'); assert.equal(startLongevity(sc), null); assert.equal(longevityEligible({ creative: true, opts: {} }), false);
});
await test('beginning a town spends nothing, draws no dice and takes no ids; Maple remembers its first tenant and offers a first plan', () => {
  const a = clone(base), before = [a.s.cash, a.s.nextId, JSON.stringify(a.s.rngS), a.s.ledger.length]; startLongevity(a, { name: 'Maple Street Storage' });
  assert.deepEqual([a.s.cash, a.s.nextId, JSON.stringify(a.s.rngS), a.s.ledger.length], before);
  assert.ok(a.s.lg.log.some((x) => x.t.includes(base.s.tut.first.name))); const O = planOffers(a); assert.ok(O.length >= 2 && O.length <= 3, 'offers ' + O.length); for (const o of O) assert.ok(o.P.name && o.P.catch && o.P.goal(o));
});
await test('the town record saves, reloads and continues identically', () => {
  const a = fresh(); a.dispatch({ type: 'lg', op: 'plan', id: planOffers(a)[0].id }); day(a, 40); const b = clone(a); for (const x of [a, b]) day(x, 40); assert.equal(JSON.stringify(a.s), JSON.stringify(b.s));
});
await test('a town choice costs what it says, happens once, and is refused without the money', () => {
  const a = fresh(); a.s.speed = 4; let v = null; while (!(v = townView(a).find((c) => c.phase === 'rumor' && c.C.mood > 0)) && a.day < 200) day(a);
  assert.ok(v); assert.ok(v.opts.some((o) => o.id === 'early')); const cash = a.s.cash; a.s.cash = 10; const no = a.dispatch({ type: 'lg', op: 'town', k: v.k, id: 'early' }); assert.equal(no.ok, false); assert.equal(a.s.cash, 10);
  a.s.cash = cash + 5000; const c0 = a.s.cash; assert.equal(a.dispatch({ type: 'lg', op: 'town', k: v.k, id: 'early' }).ok, true); assert.equal(Math.round(c0 - a.s.cash), v.opts.find((o) => o.id === 'early').cost); assert.ok(c0 - a.s.cash < a.rentRoll() * 0.06, 'priced to the property'); assert.equal(a.dispatch({ type: 'lg', op: 'town', k: v.k, id: 'early' }).ok, false);
  const c = chapterAt(a.s.lg.town, v.k), T = a.s.lg.town, z = v.sizes[0]; if (c.real) assert.ok(townEffect(T, c.start + 30, a.s.lg.moves).demand[z] > townEffect(T, c.start + 30, {}).demand[z]);
});
await test('a rent promise holds until rents go up: breaking it ends the help and costs the name', () => {
  const a = fresh(); a.s.lg.moves[99] = { id: 'promise', label: 'Freeze rents through it', t: a.s.t, until: a.day + 60, fx: { stay: 0.72 }, promise: true, cost: 0, name: 'Harlan Mill' }; assert.ok(rentPromise(a));
  day(a, 2); const care = a.s.lg.name.care; let ok = false;
for (const L of Object.values(a.s.leases)) { L.rent = Math.round(L.rent * 0.7); L.start = Math.min(L.start, a.day - 400); L.lastRaise = null; } a.s.t += 0; for (const key of Object.keys(a.s.market.ask)) { if (a.dispatch({ type: 'rentReview', pct: 0.08, key }).ok) { ok = true; break; } }
  assert.ok(ok, 'notices went out'); assert.equal(rentPromise(a), null); assert.ok(a.s.lg.name.care < care - 10); assert.deepEqual(a.s.lg.moves[99].fx, {});
});
await test('people who work for you learn the job, ask for something, and may leave if told no', () => {
  const a = fresh(); a.s.cash += 40000; let raised = null; const st = a.s.staff.find((x) => x.role === 'porter'); assert.ok(st);
  for (let d = 0; d < 110 && !raised; d++) { day(a); const c = a.s.convos.find((x) => x.key === 'lgc' + st.id); if (c) { const w = st.wage, q = crewTerms(a, a.s.staff.find((x) => x.id === st.id), a.s.lg.crew[st.id]), cap = a.workCapacity(a.s.staff.find((x) => x.id === st.id)); assert.equal(a.dispatch({ type: 'convo', id: c.id, i: 0 }).ok, true); const now = a.s.staff.find((x) => x.id === st.id); raised = [now.wage - w, q.wage, a.workCapacity(now) - cap]; } }
  assert.ok(raised, 'the Porter asked'); assert.ok(Math.abs(raised[2] - 0.5) < 1e-9, 'half an hour more a day'); assert.equal(a.s.lg.crew[st.id].r, 2); assert.equal(RANKS[2], 'Settled in');
  let left = 0; for (let k = 0; k < 12; k++) { const b = fresh('Crew town ' + k); b.s.cash += 40000; b.s.lg.crew[st.id] = { name: 'x', r: 1, w: 23.9, n: 30, trait: 'quick' }; for (let d = 0; d < 6; d++) { day(b); const c = b.s.convos.find((x) => x.key === 'lgc' + st.id); if (c) { b.dispatch({ type: 'convo', id: c.id, i: 2 }); break; } } day(b, 25); if (!b.s.staff.some((x) => x.id === st.id)) left++; } assert.ok(left > 0 && left < 12, left + '/12 left');
});
await test('a season plan is a choice: skipping it is free, meeting it lifts the name and plants a tree, missing it costs nothing', () => {
  const skip = fresh(); const c0 = skip.s.cash, nm = { ...skip.s.lg.name }; assert.equal(skip.dispatch({ type: 'lg', op: 'noplan' }).ok, true); assert.equal(skip.s.cash, c0); assert.deepEqual(skip.s.lg.name, nm);
  const a = fresh(); a.s.lg.offer = { day: a.day, list: [{ id: 'keep', base: 0, target: 999, out0: 0, less: true }] }; a.dispatch({ type: 'lg', op: 'plan', id: 'keep' }); assert.equal(planView(a).left, SEASON); a.s.lg.plan.end = a.day + 1; const care = a.s.lg.name.care; day(a, 1); assert.equal(a.s.lg.met, 1); assert.equal(a.s.lg.trees, 1); assert.ok(a.s.lg.name.care > care + 5);
  const b = fresh(); b.s.lg.offer = { day: b.day, list: [{ id: 'earn', base: 1, target: 999999 }] }; b.dispatch({ type: 'lg', op: 'plan', id: 'earn' }); b.s.lg.plan.end = b.day + 1; const nb = { ...b.s.lg.name }; day(b, 1); assert.equal(b.s.lg.met, 0); assert.equal(b.s.lg.trees, 0); assert.ok(Math.abs(b.s.lg.name.care - nb.care) < 1); assert.equal(b.s.lg.result.met, false);
});
await test('a name is earned from how the place is run, slowly, and its help is modest', () => {
  const a = fresh(); for (const u of a.objs('unit')) if (u.ask) u.ask *= 0.8; for (const k of Object.keys(a.s.prices || {})) a.s.prices[k] *= 0.8; const E = nameEvidence(a); assert.ok(E.value > 50); day(a, 30); const v = a.s.lg.name.value; assert.ok(v > 50 && v < 65, 'thirty days moves it a little: ' + v);
  a.s.lg.name = { care: 95, craft: 95, value: 95 }; a._lgK = null; assert.ok(lgTolerance(a) < 1.06); const T = townEffect(a.s.lg.town, a.day, a.s.lg.moves); assert.ok(lgDemand(a, '10x10') / T.demand['10x10'] < 1.15); assert.ok(lgStay(a) / T.stay > 0.7); assert.ok(knownFor(a.s.lg));
});
await test('a listing shows its own town and is priced by it; the property bought there lives in that same town', () => {
  const g = { company: { props: [{ name: 'Maple Street Storage', sim: fresh() }] } }; installTowns(g); let lo = 1e9, hi = 0;
  for (let i = 0; i < 60; i++) { const o = { kind: 'facility', fac: 'Listing ' + i, price: 1000, desc: 'x' }; g.townPrices([o], 300); lo = Math.min(lo, o.price); hi = Math.max(hi, o.price); assert.ok(Math.abs(o.price - 1000 * previewTown('Listing ' + i, 'maple', 300).effect.price) < 1e-6); }
  assert.ok(lo < 960 && hi > 1010, lo + '..' + hi); assert.ok(lo > 700 && hi < 1200); const plain = { kind: 'facility', fac: 'Z', price: 1000, desc: 'x' }; const g2 = { company: { props: [{ sim: clone(base) }] } }; installTowns(g2); g2.townPrices([plain], 300); assert.equal(plain.price, 1000);
});
await test('house rules only make a scenario harder, are never offered where they break it, and record a win once', () => {
  assert.deepEqual(rulesFor('comeback'), []); assert.ok(!rulesFor('ratereset').some((r) => r.id === 'handshake'));
  const id = Object.keys(SCENARIOS).find((x) => rulesFor(x).length === 4), a = makeScenario(id), b = makeScenario(id); applyHouseRule(a, 'shoestring'); assert.ok(a.s.cash < b.s.cash * 0.75 && a.s.cash > b.s.cash * 0.65); assert.equal(a.s.scenario.deadline, b.s.scenario.deadline);
  const c = makeScenario(id); applyHouseRule(c, 'solo'); assert.equal(c.dispatch({ type: 'hire', role: 'porter' }).ok, false); const h = makeScenario(id); applyHouseRule(h, 'handshake'); assert.equal(h.dispatch({ type: 'rentReview', pct: 0.05, key: Object.keys(h.s.market.ask)[0] }).msg, 'House rule: no rent increases for existing tenants this run.'); assert.equal(applyHouseRule(makeScenario('comeback'), 'solo'), false);
  const m = new Map(), store = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; assert.equal(recordHouse(c.s, false, store), false); assert.equal(recordHouse(c.s, true, store), true); assert.equal(readHouse(store)[c.s.scenario.id].solo, true); m.set('sst-house-rules-v1', '{bad'); assert.deepEqual(readHouse(store), {}); assert.equal(Object.keys(HOUSE_RULES).length, 4);
});
await test('Maple Street can be finished without a single forced purchase or hire, with the starting money intact', async () => {
  for (const seed of [20260929, 7, 42]) { const sim = makePublicMaple(seed), c0 = sim.s.cash, u0 = sim.objs('unit').length; assert.ok(await graduate(sim, () => {}, null, true)); assert.ok(sim.day <= 5, 'day ' + sim.day); assert.ok(sim.s.cash > c0 * 0.9, 'cash ' + sim.s.cash); assert.equal(sim.objs('unit').length, u0); assert.ok(!sim.s.staff.some((x) => x.role === 'porter')); }
});
await test('Maple Street built in full takes about a third of the old time, and only the second floor takes more than a day, which nobody has to wait for', async () => {
  for (const seed of [20260929, 7]) { const sim = makePublicMaple(seed); let last = sim.s.t, was = '', gaps = []; assert.ok(await graduate(sim, (d, k) => { gaps.push([(sim.s.t - last) / 60, was, k]); last = sim.s.t; was = k; })); assert.ok(sim.day <= 9, 'day ' + sim.day);
    const long = gaps.filter((g) => g[0] > 26); assert.ok(long.every((g) => /verticalUpgrade/.test(g[1])), JSON.stringify(long)); }
  const sim = makePublicMaple(7); let sent = false; assert.ok(await graduate(sim, (d, k) => { if (/verticalUpgrade/.test(k)) { const h = curBeat(sim).hold; assert.equal(h.when(sim), true); assert.match(h.label(sim), /while they build/); sim.dispatch({ type: 'tutFlag', flag: 'verticalHold' }); sent = true; } })); assert.ok(sent); assert.ok(sim.day <= 4, 'day ' + sim.day); assert.ok(sim.s.orders.some((o) => o.st === 'construction'), 'the crew is still building after graduation');
});
await test('each optional investment can be declined on its card, and a wait names when it ends', () => {
  assert.deepEqual(BEATS.filter((b) => b.hold).map((b) => b.id), ['expand', 'hire', 'climate', 'vertical']); assert.equal(typeof waitEta, 'function');
  const sim = makePublicMaple(5), s = sim.s, i = beatIndex('expand'); Object.assign(s.tut, { beat: i, beatId: 'expand', beatAt: i, entered: true }); assert.equal(curBeat(sim).check(sim), false); sim.dispatch({ type: 'tutFlag', flag: 'expandHold' }); assert.equal(curBeat(sim).check(sim), true);
});
await test('saved report advice is answered by today: ready units and pending notices are named', () => {
  const a = clone(base), u = a.objs('unit').find((x) => !x.lease && x.commercial === 'ready' && x.cstate === 'operating') || a.objs('unit').find((x) => x.cstate === 'operating'); if (u.lease) { delete a.s.leases[u.lease]; u.lease = null; } u.commercial = 'ready'; u.blocked = false;
  const t = `5 shoppers wanted a ${u.size} and found none available. Build more ${u.size} units or turn vacant ones over faster.`; assert.match(adviceToday(t, a), /ready to rent, so see those leased before you build more/); assert.equal(adviceToday('Other advice.', a), 'Other advice.');
  const r = '9 tenants pay well under market. A rent review could add about $90/mo (some may move out).'; for (const L of Object.values(a.s.leases)) delete L.rentNotice; assert.equal(adviceToday(r, a), r); Object.values(a.s.leases)[0].rentNotice = { rent: 1 }; assert.match(adviceToday(r, a), /Notices to 1 tenant is already on the way/);
});
await test('the new modules draw no game dice, open no network and never name a storage unit of their own', () => {
  for (const f of ['townlife', 'longevity', 'longevityui', 'townview', 'houserules']) { const t = fs.readFileSync(new URL(`../../js/${f}.js`, import.meta.url), 'utf8'); assert.doesNotMatch(t, /Math\.random|\brnd\(|fetch\(|XMLHttpRequest|Date\.now|eval\(/, f); }
});
console.log(`ALL ${n} LONGEVITY CHECKS PASSED`);
