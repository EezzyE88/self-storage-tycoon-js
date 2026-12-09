// GP-07 living seasons, regional weather, seasonal customers and facility atmosphere.
// Native Sim + seasons model + CPU renderer fixture. Weather and seasons are derived, never saved.
import assert from 'node:assert/strict';
import * as S from '../../js/seasons.js';
import { Sim, newState } from '../../js/sim.js';
import { makeMaple } from '../../js/maple.js';
import { makeSandbox } from '../../js/scenarios.js';
import { loadRenderer } from '../performance/renderer-fixture.mjs';

let n = 0;
const test = async (name, f) => { await f(); n++; console.log('PASS ' + name); };
const career = (seed = 20260929) => { const sim = makeMaple(seed); const s = sim.s; s.tut = { on: false, beat: 99, flags: {}, done: true }; s.open = true; return sim; };
const runDays = (sim, days, onDay) => { for (let d = 0; d < days; d++) { for (let m = 0; m < 1440; m++) { sim.step(); if (onDay?.minute) onDay.minute(sim); } sim.events.length = 0; onDay?.day?.(sim); } };
const seasonW = (d) => 1 + 0.2 * Math.sin(2 * Math.PI * (S.doyOf(d) - 80) / 365);

await test('calendar: Day 1 is January 1; seasons, month lengths and year rollover', () => {
  assert.equal(S.calendar(1).long, 'January 1, Year 1'); assert.equal(S.calendar(1).season, 'winter');
  assert.equal(S.calendar(60).label, 'Mar 1'); assert.equal(S.calendar(60).season, 'spring'); assert.ok(S.seasonStart(60));
  assert.equal(S.calendar(152).label, 'Jun 1'); assert.equal(S.calendar(244).label, 'Sep 1'); assert.equal(S.calendar(335).label, 'Dec 1');
  assert.equal(S.calendar(365).label, 'Dec 31'); assert.equal(S.calendar(366).long, 'January 1, Year 2'); assert.ok(!S.seasonStart(61));
  const starts = []; for (let d = 1; d <= 730; d++) if (S.seasonStart(d)) starts.push(d); assert.deepEqual(starts, [60, 152, 244, 335, 425, 517, 609, 700]);
});

await test('regional weather: established rain chain kept, seasonal shape in open markets, plausible regional character', () => {
  assert.equal(S.wetChance('inland', 30, false, false), 0.12); assert.equal(S.wetChance('highway', 200, true, false), 0.45); assert.equal(S.wetChance('harbor', 10, true, true), 0.45);
  assert.deepEqual(S.weatherDay(77, 'inland', 400, true), S.weatherDay(77, 'inland', 400, true));
  for (const r of Object.keys(S.REGIONS)) {
    let p = 0.179, tot = 0; for (let d = 1; d <= 365 * 6; d++) { p = p * 0.45 + (1 - p) * S.wetChance(r, d, false, true); if (d > 365 * 5) tot += p; }
    assert.ok(Math.abs(tot / 365 - 0.12 / 0.67) < 0.002, r + ' keeps the established 17.9% yearly wet share');
    const kinds = new Set(); let snow = 0;
    for (let d = 1; d <= 3650; d++) for (const wet of [false, true]) { const W = S.weatherDay(4242, r, d, wet); kinds.add(W.kind); if (W.kind === 'snow') snow++;
      assert.equal(S.WEATHER[W.kind].wet, wet, 'wet/dry class follows the saved rain flag');
      assert.ok(W.segs[0][0] === 0 && W.segs.every(([h, k], i) => S.WEATHER[k] && S.WEATHER[k].wet === wet && (i === 0 || h > W.segs[i - 1][0])), 'well-formed segments in one class'); }
    assert.ok(kinds.size >= 5, r + ' has varied weather');
    if (r === 'highway') { assert.ok(snow > 10, 'highway winters bring snow'); assert.ok(kinds.has('heat')); }
    if (r === 'inland' || r === 'coastal') assert.equal(snow, 0, r + ' never snows');
  }
  assert.ok(S.wetChance('inland', 20, false, true) > 4 * S.wetChance('inland', 200, false, true), 'inland rain comes in winter');
  assert.ok(S.wetChance('highway', 210, false, true) > S.wetChance('highway', 300, false, true), 'highway summer thunderstorms');
  const F = S.forecastDays(5, 'inland', 40, true, true, 5); assert.equal(F.length, 5); assert.ok(F[1].chance === 45 && F.slice(2).every((w) => w.chance > 0 && w.chance < 45), 'forecast chances follow the chain');
});

await test('demand shaping is mean-preserving: each size, visits and climate share; weather moves no demand', () => {
  for (const sz of S.SIZES) { let a = 0, b = 0; for (let d = 1; d <= 365; d++) { a += seasonW(d); b += seasonW(d) * S.sizeMix(sz, d); } assert.ok(Math.abs(b / a - 1) < 1e-9, sz); }
  let v = 0; for (let d = 1; d <= 365; d++) v += S.accessSeason(d); assert.ok(Math.abs(v / 365 - 1) < 1e-9);
  for (const r of Object.keys(S.REGIONS)) {
    let c = 0, w = 0; for (let d = 1; d <= 365; d++) { c += seasonW(d) * S.climateShift(r, d); w += seasonW(d); } assert.ok(Math.abs(c / w) < 1e-9, 'climate shift zero-mean ' + r);
  }
  assert.equal(S.carryStep, undefined, 'GP-07R1: no weather demand carry'); assert.equal(S.officeFactor, undefined); assert.equal(S.WALK_SHARE, undefined);
  assert.ok(S.sizeMix('5x5', 150) > 1.25 * S.sizeMix('5x5', 40), 'student season lifts small units');
  assert.ok(S.sizeMix('10x20', 190) > 1.2 * S.sizeMix('10x20', 40), 'family season lifts large units');
});

await test('weather follows the saved rain flag: reload reproduces weather, forecast and the next day exactly', () => {
  const sim = career(); runDays(sim, 3);
  assert.ok(sim.s.wxCarry && sim.s.wxCarry.day === sim.day, 'open-market saves record today\'s storm state');
  assert.deepEqual(Object.keys(sim.s.wxCarry).sort(), ['day', 'storm', 'stormToday'], 'GP-07R1: no demand backlog is saved');
  const old = new Sim(JSON.parse(JSON.stringify(sim.s))); old.s.wxCarry = { ...old.s.wxCarry, walk: 2.5, visit: 3, walkF: 0.35, walkMult: 0.6, visitMult: 0.4 };
  runDays(old, 1); assert.deepEqual(Object.keys(old.s.wxCarry).sort(), ['day', 'storm', 'stormToday'], 'an earlier GP-07 save drops its backlog on the next day');
  assert.equal(sim.s.weather, S.legacyWeather(sim.weatherNow()), 'regional weather follows the saved rain flag');
  const tut = makeMaple(); runDays(tut, 2); assert.equal(tut.s.wxCarry, undefined, 'tutorial state unchanged');
  const code = JSON.stringify(sim.s), twin = new Sim(JSON.parse(code));
  assert.equal(twin.weatherNow(), sim.weatherNow()); assert.deepEqual(twin.forecast(5), sim.forecast(5)); assert.deepEqual(twin.calendar(), sim.calendar());
  runDays(sim, 1); runDays(twin, 1); assert.equal(JSON.stringify(twin.s), JSON.stringify(sim.s), 'save/load continuation is identical');
});

await test('shaping applies to open-market careers and sandboxes, not tutorials or scenarios', async () => {
  const tut = makeMaple(); assert.equal(tut.seasonShaped(), false, 'tutorial unchanged');
  assert.equal(career().seasonShaped(), true);
  const sb = makeSandbox({ kind: 'business' }); assert.equal(sb.seasonShaped(), sb.pressureOn());
  const sc = new Sim(newState({ mode: 'scenario', seed: 5, market: 'rural' })); sc.s.scenario = { id: 'stormseason', status: 'active', goals: [] };
  assert.equal(sc.seasonShaped(), false); assert.equal(sc.region(), 'highway');
  const hv = new Sim(newState({ mode: 'scenario', seed: 5, market: 'maple' })); hv.s.scenario = { id: 'ratereset', status: 'active', goals: [] }; assert.equal(hv.region(), 'harbor');
  assert.equal(new Sim(newState({ mode: 'sandbox', market: 'urban' })).region(), 'coastal');
});

await test('seasonal customers: size mix follows the waves and every walk-in carries a reason', () => {
  const sim = career(), s = sim.s; s.opts = { ...(s.opts || {}), demand: 40 };
  const count = (day) => { s.visits = []; sim.genProspects(day, 1); const out = {}; for (const v of s.visits) out[v.size] = (out[v.size] || 0) + 1; return { out, visits: s.visits.slice() }; };
  let peak = 0, low = 0, reasons = new Set(), walk = 0;
  for (let k = 0; k < 6; k++) { const a = count(148 + k), b = count(36 + k); peak += a.out['5x5'] || 0; low += b.out['5x5'] || 0;
    for (const [day, list] of [[148 + k, a.visits], [36 + k, b.visits]]) for (const v of list) { assert.equal(v.why, undefined, 'reasons are not saved');
      if (v.kind === 'prospect') { walk++; const R = S.shopperReason(S.seedOf(s), sim.region(), day, v.size, walk, v.climate); assert.ok(S.REASON_IDS.includes(R.id) && R.text.length > 10); if (day > 100) reasons.add(R.id); } } }
  assert.ok(peak > 1.3 * low, `student wave: ${peak} vs ${low} small-unit shoppers`);
  assert.ok(walk > 50 && reasons.has('students'), 'student reasons appear in season');
});

await test('storms change when walk-ins arrive, not how many shoppers come; storm stories remain', () => {
  const sim = career(), s = sim.s; s.opts = { ...(s.opts || {}), demand: 40 };
  const seed = S.seedOf(s), region = sim.region();
  let stormDay = null; for (let d = 30; d < 3000 && !stormDay; d++) { const W = S.weatherDay(seed, region, d, true); if (W.kind === 'storm' && W.segs.length === 1 && S.weatherDay(seed, region, d + 1, false).kind === 'clear') stormDay = d; }
  assert.ok(stormDay, 'found an all-day storm');
  assert.equal(S.weatherDay(seed, region, stormDay, false).kind === 'storm', false, 'the same day without rain is not a storm');
  const rng0 = s.rngS;
  const tally = (day, wet) => { s.rngS = rng0; s.weather = wet ? 'rain' : 'fair'; s.wxCarry = null; sim.weatherCarry(day); let walk = 0, online = 0; for (let k = 0; k < 4; k++) { s.visits = []; sim.genProspects(day, 1); for (const v of s.visits) v.kind === 'prospect' ? walk++ : online++; } return { walk, online }; };
  const st = tally(stormDay, true), fair = tally(stormDay, false);
  assert.ok(st.walk + st.online > 20, `enough shoppers to compare (${st.walk + st.online})`);
  assert.deepEqual(st, fair, `same walk-ins and online inquiries in a storm as on a fair day (${JSON.stringify(st)} vs ${JSON.stringify(fair)})`);
  s.rngS = rng0; s.weather = 'rain'; s.wxCarry = null; sim.weatherCarry(stormDay); s.weather = 'fair'; sim.weatherCarry(stormDay + 1);
  assert.ok(s.wxCarry.storm && !s.wxCarry.stormToday && s.wxCarry.walkMult === undefined, 'the day after a storm: storm stories, no catch-up surge');
  const W = { segs: [[0, 'rain'], [13, 'storm'], [16, 'rain']] };
  assert.equal(S.shelterMinute(W, 10 * 60), 600); const m = S.shelterMinute(W, 14 * 60); assert.ok(m >= 16 * 60 && m < 17 * 60, 'waits out the storm');
});

await test('a year of open-market play: weather events, season changes and shopper chatter; reasons are not saved', () => {
  const sim = career(); const ev = {}; let lastChatter = null;
  const read = (x) => { for (const e of [...x.events, ...(x.presentation || [])]) { ev[e.type] = (ev[e.type] || 0) + 1; if (e.type === 'chatter') lastChatter = e; assert.ok(!['sky', 'season', 'chatter'].includes(e.type) || !x.events.includes(e), 'presentation notices stay out of the simulation event stream'); } x.events.length = 0; x.presentation = []; };
  for (let d = 0; d < 365; d++) for (let m = 0; m < 1440; m++) { sim.step(); read(sim); }
  assert.equal(ev.season, 4, 'four seasons announced'); assert.ok(ev.sky > 40 && ev.weather > 20, 'weather changes through the year');
  assert.ok(ev.chatter > 20 && lastChatter && typeof lastChatter.text === 'string' && lastChatter.text.length > 10, 'shoppers say why they came');
  assert.ok(!sim.s.agents.some((a) => 'why' in a) && !sim.s.visits.some((v) => 'why' in v), 'shopper reasons are presentation only');
});

await test('atmosphere is presentation only; daylight, fog, snow, foliage and umbrellas follow season and weather', async () => {
  const Renderer = await loadRenderer();
  const sim = career(); sim.s.speed = 0; const r = new Renderer({ clientWidth: 390, clientHeight: 844 }, sim); r.rebuildStatic();
  const before = JSON.stringify(sim.s);
  for (const wx of ['fair', 'rain', 'fog', 'storm', 'snow', 'heat', 'wind', 'cloudy', null]) for (let h = 0; h < 24; h += 1.5) {
    r.weatherOverride = wx; r.todOverride = h; r.updateSky(.016); r.updateAnim(.016, r.nightK); r.updateDynamic(.016);
    for (const l of [r.sun, r.hemi, r.ambient]) assert.ok(Number.isFinite(l.intensity) && l.intensity >= 0);
    assert.ok(r.hemi.intensity >= 0.8, 'readable fill light'); assert.ok(r.scene.fog.near >= 60, 'the facility is never fogged out');
  }
  assert.equal(JSON.stringify(sim.s), before, 'manual Pause: presentation never mutates the simulation');
  assert.equal(r.rain.geometry.attributes.position.count, 900); assert.ok(r.snow && r.snow.geometry.attributes.position.count === 520);
  // seasonal daylight: winter dusk is dark at 17:30, summer evening still light
  r.weatherOverride = 'fair'; r.todOverride = 17.6;
  sim.s.t = (355 - 1) * 1440 + 17 * 60; r.updateSky(.016); const winter = r.nightK;
  sim.s.t = (172 - 1) * 1440 + 17 * 60; r.updateSky(.016); const summer = r.nightK;
  assert.ok(winter > 0.6 && summer < 0.05, `winter ${winter} summer ${summer}`);
  // foliage turns in autumn
  const col = () => { const c = new (r.sun.color.constructor)(); r.envLeaves.getColorAt(3, c); let sum = 0; for (let i = 0; i < r.envLeaves.count; i++) { r.envLeaves.getColorAt(i, c); sum += c.r - c.g; } return sum; };
  r.weatherOverride = null; sim.s.t = (190 - 1) * 1440 + 600; r.updateSky(.016); const july = col();
  sim.s.t = (310 - 1) * 1440 + 600; r.updateSky(.016); const nov = col();
  assert.ok(nov > july + 5, 'autumn colour in the trees');
  // umbrellas: a customer outdoors in rain opens one; clear weather closes it
  const a = { id: 990, kind: 'cust', x: 5, y: 5, f: 0, look: 4 }; const m = r.personMesh(a);
  r.weatherOverride = 'rain'; r.updateSky(.016); r.umbrella(m, a, true); assert.equal(m.userData.umb.visible, true);
  r.umbrella(m, { ...a, carry: true }, true); assert.equal(m.userData.umb.visible, false, 'hands full');
  r.weatherOverride = 'fair'; r.updateSky(.016); r.umbrella(m, a, true); assert.equal(m.userData.umb.visible, false);
  r.disposeTree(m); assert.ok(r.isShared(r.mat.umb[0]), 'shared umbrella materials survive disposal');
});

console.log(`ALL PASS: ${n} GP-07 seasons and weather groups`);
