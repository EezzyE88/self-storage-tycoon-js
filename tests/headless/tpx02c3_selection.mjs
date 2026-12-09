// PX-02C3 scenario selection and challenge guidance. Production catalog, selection renderers, results renderers and
// UI methods (DOM stubbed), the production game object (main.js under vm) for launches, and the production score
// functions for the star-guide drift guard. No rendered or physical-device claim.
// Fixture disclosed: group 7 moves one Turnaround deadline to Day 1 so a deadline loss ends within a day.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const memory = new Map();
const store = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k) };
globalThis.window = { localStorage: store }; globalThis.localStorage = store;
const { cataloguePurchase, catalogueScenario, catalogueMaple, catalogueStarter } = await import('../../js/fo1catalogue.js');
const { validSecurity } = await import('../../js/security.js');
const { Sim, fmtTime } = await import('../../js/sim.js');
const { makeScenario, makeSandbox, SCENARIOS, PLAYABLE_SCENARIOS, modeLabel, sandboxName } = await import('../../js/scenarios.js');
const { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H } = await import('../../js/data.js');
const { localsave } = await import('../../js/localsave.js');
const { savearchive } = await import('../../js/savearchive.js');
const R = await import('../../js/scenarioresults.js');
const C = await import('../../js/scenariocatalog.js');
const SEL = await import('../../js/scenarioselectui.js');
const { KIT_SCENARIOS } = await import('../../js/kitscenarios.js');
const { HARBORVIEW_KIT } = await import('../../js/harborview.js');
const { UI } = await import('../../js/ui.js');

const main = readFileSync('js/main.js', 'utf8');
const ctx = vm.createContext({ cataloguePurchase, catalogueScenario, catalogueMaple, catalogueStarter, validSecurity, Sim, makeScenario, SCENARIOS, Audio: class {}, fmtTime, modeLabel, sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, BUILD: { name: 'px02c3-test' }, localsave, savearchive, cloud: { ok: false }, CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, setTimeout, console: { warn() {} } });
vm.runInContext('const freshScenarioSeed = () => 4242;' + main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', ctx);
const g = ctx.game; g.ui = { title: false, scMin: true }; g.rend = { view: 'ext' }; g.attach = function (sim) { this.sim = sim; };

let n = 0; async function test(name, fn) { await fn(); n++; console.log('PASS ' + name); }
const IDS = Object.keys(PLAYABLE_SCENARIOS);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (v) => (v < 0 ? '-' : '') + '$' + Math.abs(Math.round(v)).toLocaleString('en-US');
const words = (h) => h.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
function uiFor(sim) {
  const u = Object.create(UI.prototype), modal = { innerHTML: '', scrollTop: 0, querySelector: (q) => q.includes('.modal') ? modal : null, querySelectorAll: () => [] };
  u.g = { sim, company: { props: [{ sim }] }, rend: { setFocus() {}, setPreview() {} }, playing: () => true, saveMeta: () => ({ name: 'Current', day: 3, cash: 100 }), localsave: { ok: true } };
  u.root = { querySelector: () => null }; u.title = false; u.toasts = []; u.sfx = () => {}; u.toast = () => {}; u.renderTut = () => {}; u.syncPopupProperty = () => {}; u.importPlan = () => ({});
  u.$ = (id) => id === 'modal' ? modal : { innerHTML: '', classList: { toggle() {}, add() {}, remove() {} }, querySelector: () => null, setAttribute() {} };
  u.do = (a) => sim.dispatch(a);
  Object.defineProperty(u, 'sim', { get: () => sim });
  return { u, modal };
}

await test('1 catalog: exactly the ten playable scenarios, each placed once in the order and groups, with valid levels and paths', async () => {
  assert.deepEqual([...C.ORDER].sort(), [...IDS].sort()); assert.deepEqual(Object.keys(C.CATALOG).sort(), [...IDS].sort());
  assert.deepEqual(C.GROUPS.flatMap((x) => x.ids), C.ORDER, 'groups follow the order');
  for (const id of IDS) { const c = C.CATALOG[id]; assert.ok(C.LEVELS[c.level] && C.VARIETY[c.variety] && c.hook && c.focus && c.start.length && c.finish, id);
    assert.ok(c.hook.split(/\s+/).length <= 12, id + ' hook at most 12 words'); }
  for (const [id, x] of Object.entries(C.NEXT)) assert.ok(PLAYABLE_SCENARIOS[x.id] && x.id !== id, id);
  for (const [id, x] of Object.entries(C.WARMUP)) assert.ok(PLAYABLE_SCENARIOS[x.id] && x.id !== id, id);
  assert.equal(C.CATALOG.comeback.stars, null, 'Cedar Creek stays unscored');
  const fixed = IDS.filter((id) => C.CATALOG[id].variety === 'fixed').sort(); assert.deepEqual(fixed, IDS.filter((id) => !PLAYABLE_SCENARIOS[id].kit && !PLAYABLE_SCENARIOS[id].perRun).sort(), 'fixed starts match the definitions');
  assert.deepEqual(IDS.filter((id) => C.CATALOG[id].variety === 'events').sort(), ['chainnextdoor', 'grandopening', 'stormseason']);
});

await test('2 original content preserved: every goal, rule, hold line, deadline and story appears verbatim in the detail sheet', async () => {
  for (const id of IDS) {
    const S = PLAYABLE_SCENARIOS[id], h = SEL.scenarioDetailHtml(id, {});
    for (const goal of S.goals) assert.ok(h.includes(esc(goal.label)), id + ' goal ' + goal.label);
    assert.ok(h.includes(esc(S.blurb)), id + ' blurb verbatim');
    if (S.deadline != null) assert.ok(h.includes(`Day ${S.deadline}.`), id + ' deadline'); else assert.match(h, /completes the moment all its goals hold together; keep playing after the rescue/);
    if (S.kit) { assert.ok(h.includes(esc(S.failText)), id + ' kit rule'); assert.ok(h.includes(`Goals count from Day ${S.winFrom} and must all hold ${S.hold} mornings in a row`)); assert.ok(!/every start is different/.test(h), id + ' legacy replay line removed'); }
    else if (id !== 'comeback') {
      assert.ok(h.includes(`Cash after unpaid bills and credit-line balance below ${money(S.fail.cashBelow)} for ${S.fail.cashDays} days`), id + ' cash rule');
      for (const x of S.extra || []) { const t = x.replace(/^Fail:?\s*/, ''); assert.ok(h.includes(esc(t.charAt(0).toUpperCase() + t.slice(1))), id + ' extra ' + x); }
    } else assert.match(h, /Nothing ends the run/);
    assert.match(h, /data-a="new" data-v="sc:/); assert.ok(h.includes(`data-v="sc:${id}"`), id + ' start path');
    assert.ok(h.includes(`<h3>Each run</h3><p>${esc(C.EACH_RUN[id])}</p>`), id + ' each-run line'); assert.ok(!/layout seed/.test(h), id + ' no layout-seed claim');
    assert.match(h, /<dt>Deadline<\/dt>/); assert.match(h, /<dt>Expected finish<\/dt>/); assert.match(h, /\(guidance\)/);
    assert.match(h, /guidance from test play, not a calibrated rating/);
    assert.ok(!/class="[^"]*\bst-(fail|warn|done|prog)\b/.test(h), id + ' no objective status classes on selection');
  }
  const tn = SEL.scenarioDetailHtml('turnaround', {}); assert.match(tn, /about \$3,350 a month, below the \$3,550 rent goal/);
  assert.equal(SEL.scenarioDetailHtml('nope', {}), '', 'unknown id renders nothing');
});

await test('3 star guide matches the scoring code: every printed threshold appears in the production score notes; counts match', async () => {
  for (const id of IDS) {
    const c = C.CATALOG[id]; if (!c.stars) { assert.equal(C.maxStars(id), 0); continue; }
    const sim = catalogueScenario(id, PLAYABLE_SCENARIOS[id].kit ? 11 : undefined);
    const notes = (PLAYABLE_SCENARIOS[id].kit ? (id === 'ratereset' ? HARBORVIEW_KIT : KIT_SCENARIOS[id]).score(sim).notes : R.SCORE[id](sim).map((x) => x.note)).join(' | ');
    for (const st of c.stars) for (const mk of st.marks) assert.ok(notes.includes(mk), `${id}: "${mk}" not in score notes: ${notes}`);
    const of = PLAYABLE_SCENARIOS[id].kit ? 3 : 1 + R.scoreCount(id, sim.s.scenario); assert.equal(C.maxStars(id), of, id + ' max stars');
    if (!PLAYABLE_SCENARIOS[id].kit) assert.equal(c.stars.length, of - 1, id + ' one guide line per criterion');
  }
});

await test('4 Turnaround market-rent fact equals the live start: 23 units, market roll $3,350, goal $3,550', async () => {
  const sim = catalogueScenario('turnaround'), u = sim.objs('unit');
  assert.equal(u.length, 23); assert.equal(Math.round(u.reduce((a, x) => a + sim.marketRent(x), 0)), 3350);
  assert.equal(PLAYABLE_SCENARIOS.turnaround.goals.find((x) => x.k === 'roll').v, 3550);
  for (const id of IDS) { const s = catalogueScenario(id, PLAYABLE_SCENARIOS[id].kit || PLAYABLE_SCENARIOS[id].perRun ? 11 : undefined).s; assert.ok(C.CATALOG[id].start[0] === money(s.cash) + ' cash', id + ' start cash'); }
});

await test('5 next challenge: authored path, fallback to the first unwon, chase stars, none when all maxed; warm-up and suggested next', async () => {
  assert.equal(C.nextChallenge('vertical', {}).id, 'freightlift');
  assert.equal(C.nextChallenge('vertical', { freightlift: { plays: 1, wins: 1, best: 3 } }).id, 'comeback', 'next won -> first unwon in order');
  for (const id of IDS) { const x = C.nextChallenge(id, {}); assert.ok(x && x.id !== id && PLAYABLE_SCENARIOS[x.id], id); }
  const allWon = Object.fromEntries(IDS.map((id) => [id, { plays: 1, wins: 1, best: C.maxStars(id) }]));
  assert.equal(C.nextChallenge('campus', allWon), null); assert.equal(C.suggestedNext(allWon), null);
  const short = { ...allWon, climate: { plays: 2, wins: 1, best: 2 } };
  const ch = C.nextChallenge('campus', short); assert.equal(ch.id, 'climate'); assert.equal(ch.kind, 'stars'); assert.match(ch.why, /2 of 3 stars/);
  assert.equal(C.nextChallenge('climate', short), null, 'never itself'); assert.equal(C.suggestedNext(short), 'climate');
  assert.equal(C.suggestedNext({}), 'comeback'); assert.equal(C.suggestedNext({ comeback: { plays: 1, wins: 1 } }), 'campus');
  assert.equal(C.warmUp('turnaround', { turnaround: { plays: 1, wins: 0 } }), null, 'one loss: no warm-up');
  assert.equal(C.warmUp('turnaround', { turnaround: { plays: 2, wins: 0 } }).id, 'comeback');
  assert.equal(C.warmUp('turnaround', { turnaround: { plays: 3, wins: 1 } }), null, 'won before: no warm-up');
  assert.equal(C.warmUp('vertical', { vertical: { plays: 5, wins: 0 } }), null, 'no authored warm-up');
  assert.equal(SEL.nextChallengeHtml('vertical', true, {}).includes('data-a="scnDetail" data-v="freightlift"'), true);
  assert.equal(SEL.nextChallengeHtml('turnaround', false, {}), '', 'a first loss shows no block');
});

await test('6 records are read, never written: both stores byte-identical after list, sheets and results blocks; merged view is exact', async () => {
  const kit = { grandopening: { plays: 3, wins: 2, best: 3, bestDay: 117, last: '1:9' } }, classic = { campus: { plays: 2, wins: 1, best: 2, bestDay: 37, seen: ['x'] }, comeback: { plays: 1, wins: 1, best: 0, bestDay: 22, seen: ['y'] } };
  store.setItem('sst.scenarioRecords.v1', JSON.stringify(kit)); store.setItem(R.CLASSIC_REC_KEY || 'sst.scenarioRecords.classic.v1', JSON.stringify(classic));
  const before = JSON.stringify([...memory.entries()]);
  const recs = SEL.allRecords(store);
  assert.deepEqual(recs, { grandopening: { plays: 3, wins: 2, best: 3, bestDay: 117 }, campus: { plays: 2, wins: 1, best: 2, bestDay: 37 }, comeback: { plays: 1, wins: 1, best: 0, bestDay: 22 } });
  const list = SEL.scenarioListHtml(recs); for (const id of IDS) { SEL.scenarioDetailHtml(id, recs); SEL.nextChallengeHtml(id, true, recs); SEL.nextChallengeHtml(id, false, recs); }
  assert.equal(JSON.stringify([...memory.entries()]), before, 'records untouched');
  assert.match(list, /Best <span class="kit-stars" aria-label="3 of 3 stars">/); assert.match(list, /Rescued/); assert.match(list, /Not tried yet/);
  assert.equal((list.match(/Suggested next<\/em>/g) || []).length, 1, 'exactly one suggested card'); assert.match(list, /data-v="vertical"[^>]*Suggested next\./);
  assert.ok(!/class="pill g">New</.test(list), 'no outdated New label');
  assert.match(SEL.scenarioDetailHtml('grandopening', recs), /Best 3 of 3 stars · 2 wins in 3 runs · fastest Day 117/);
  assert.match(SEL.scenarioDetailHtml('campus', recs), /Best 2 of 3 stars · 1 win in 2 runs · fastest Day 37/);
  assert.ok(words(list) <= 300, 'list text budget: ' + words(list));
  memory.clear();
});

await test('7 UI: list -> sheet -> back keeps the scroll; Start asks before replacing a game; results add the block; Pause unchanged', async () => {
  g.newGame('sc:turnaround'); const sim = g.sim, sc = sim.s.scenario; const { u, modal } = uiFor(sim);
  sim.s.speed = 2; u.showScenarios(); assert.match(modal.innerHTML, /class="modal scn-sel"/); assert.equal(sim.s.speed, 2, 'the list adds no pause of its own');
  modal.scrollTop = 640; u.showScenarioDetail('climate'); assert.match(modal.innerHTML, /class="modal scn-sheet"/); assert.equal(u.scnScroll, 640); assert.equal(sim.s.speed, 2, 'the sheet adds no pause of its own');
  modal.scrollTop = 0; u.showScenarios(true); assert.equal(modal.scrollTop, 640, 'back restores the list position');
  let started = false; u.guardNew(() => { started = true; }); assert.equal(started, false); assert.match(modal.innerHTML, /Start a new game\?/); assert.match(modal.innerHTML, /data-a="replaceYes"/);
  // Deadline-loss fixture, twice: the first loss shows no block, the second shows the authored warm-up.
  sc.deadline = sim.day; for (let i = 0; i < 3 * 1440 && sc.status === 'active'; i++) { sim.step(); sim.events.length = 0; }
  assert.equal(sc.status, 'lost'); sim.s.speed = 2; u.showScenarioEnd(); assert.equal(sim.s.speed, 0, 'results still pause');
  assert.ok(!/scn-next/.test(modal.innerHTML), 'first loss: no warm-up'); u.closeModal(); assert.equal(sim.s.speed, 2, 'closing restores the speed');
  g.newGame('sc:turnaround'); const sim2 = g.sim, sc2 = sim2.s.scenario; sc2.deadline = sim2.day; for (let i = 0; i < 3 * 1440 && sc2.status === 'active'; i++) { sim2.step(); sim2.events.length = 0; }
  const b = uiFor(sim2); sim2.s.speed = 0; b.u.showScenarioEnd(); assert.match(b.modal.innerHTML, /Warm-up idea/); assert.match(b.modal.innerHTML, /data-a="scnDetail" data-v="comeback"/);
  b.u.showScenarioDetail('comeback'); assert.match(b.modal.innerHTML, /Start Cedar Creek Storage Yard/); b.u.closeModal(); assert.equal(sim2.s.speed, 0, 'manual Pause preserved through results -> sheet -> close');
  assert.equal(R.readClassicRecords(store).turnaround.plays, 2, 'records counted once per run, as before');
  memory.clear();
});

await test('8 every Start path launches its own scenario through newGame', async () => {
  for (const id of IDS) { const h = SEL.scenarioDetailHtml(id, {}), v = /data-a="new" data-v="([^"]+)"/.exec(h)[1]; g.newGame(v); assert.equal(g.sim.s.scenario.id, id, id); assert.equal(g.sim.s.scenario.status, 'active'); }
});

await test('9 replay descriptions match verified behavior: starts from six seeds, and the kit results line', async () => {
  const lay = (sim) => JSON.stringify(sim.objs('unit').map((u) => [u.x, u.y, u.f || 0, u.size, u.climate ? 1 : 0]).sort());
  const ten = (sim) => JSON.stringify(Object.values(sim.s.leases).map((l) => [l.unitId, l.rent]).sort());
  const evs = (sim) => JSON.stringify((sim.s.scenario.kit?.events || []).filter((e) => e.id !== 'opening' && e.id !== 'finance' && e.id !== 'insure').map((e) => [e.id, e.day]));
  const storms = (sim) => JSON.stringify((sim.s.scenario.kit?.storms || []).map((x) => [x.day, x.sev]));
  const opens = (sim) => JSON.stringify((sim.s.scenario.kit?.events || []).filter((e) => e.opens).map((e) => e.opens));
  const wave = (sim) => JSON.stringify((sim.s.scenario.kit?.events || []).filter((e) => e.id === 'watch').map((e) => e.wave));
  for (const id of IDS) {
    const line = C.EACH_RUN[id], sims = [3, 27, 101, 555, 9001, 42].map((sd) => catalogueScenario(id, sd, !!PLAYABLE_SCENARIOS[id].perRun)), /* GP-09: a new start passes perRun as main.js newGame does */ varies = (f) => new Set(sims.map(f)).size > 1;
    assert.ok(line && !/layout seed|every start is different/i.test(line), id);
    assert.equal(varies(lay), false, id + ': no start redraws the layout');
    const perStart = PLAYABLE_SCENARIOS[id].kit || PLAYABLE_SCENARIOS[id].perRun;
    assert.equal(line === 'Same start every run.', !perStart, id + ' fixed iff the start takes a fixed seed');
    if (!perStart) continue;
    assert.equal(/starting conditions|market conditions/.test(line), varies((s) => String(s.s.scenario.variant ?? '-')), id + ' starting condition');
    assert.equal(/starting tenants/.test(line), varies(ten), id + ' starting tenants');
    assert.equal(/event days/.test(line), id !== 'stormseason' && id !== 'ratereset' && varies(evs), id + ' event days');
    if (id === 'stormseason') assert.ok(/storm days and strength/.test(line) && varies(storms), 'storm days and strength');
    if (id === 'chainnextdoor') assert.ok(/opening day/.test(line) && varies(opens), 'chain opening day');
    if (id === 'ratereset') assert.ok(/theft-wave day/.test(line) && varies(wave), 'theft-wave day');
    const v = sims[0].s.scenario.variant; if (v) assert.equal((/one of three/.test(line)), true, id + ' three variants');
  }
  // The kit results screen uses the same verified line (no legacy "every new start is different" claim).
  for (const id of ['grandopening', 'stormseason', 'chainnextdoor', 'ratereset']) {
    const { kitEndHtml } = await import('../../js/kitui.js'); g.newGame('sc:' + id); const s = g.sim.s; s.scenario.status = 'won';
    s.scenario.kit.result = { won: true, day: 90, deadline: 150, cash: 1000, occ: 0.9, rep: 0.8, roll: 9000, decisions: 2, goals: [], stars: 1, notes: [], why: '' }; // tpx02c1 fixture shape
    const h = kitEndHtml(g.sim);
    assert.ok(h.includes(esc(C.EACH_RUN[id])), id + ' kit results line'); assert.ok(!/Every new start of this scenario is different/.test(h), id);
  }
});

console.log(`${n} PX-02C3 selection test groups passed`);
