// A browser that refuses site storage: reading `localStorage` or `indexedDB` throws, before any method is called.
// The game must start on defaults, never claim progress was kept, and still make and load save codes. Where storage works, nothing changes.
// Headless module evidence. Not rendered-browser, Safari or physical-device evidence.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, m }; };
const set = (name, get) => Object.defineProperty(globalThis, name, { configurable: true, get });
const denied = () => { throw new DOMException('The operation is insecure.', 'SecurityError'); };
globalThis.window = globalThis; globalThis.document = { hidden: false };
set('localStorage', denied); set('indexedDB', denied);
assert.throws(() => globalThis.localStorage, { name: 'SecurityError' });

const { deviceStore } = await import('../../js/devicestore.js');
const { readPrefs, writePrefs, PRESENT_DEFAULTS, PRESENT_KEY } = await import('../../js/presentprefs.js');
const { readHouse, recordHouse } = await import('../../js/houserules.js');
const { readClassicRecords, recordScenarioResult, resultCheck, CLASSIC_REC_KEY } = await import('../../js/scenarioresults.js');
const { allRecords } = await import('../../js/scenarioselectui.js');
const { Audio } = await import('../../js/audio.js');
const { cataloguePurchase, catalogueScenario, catalogueMaple, catalogueStarter } = await import('../../js/fo1catalogue.js');
const { validSecurity } = await import('../../js/security.js');
const { Sim, fmtTime } = await import('../../js/sim.js');
const { makeScenario, SCENARIOS, modeLabel, sandboxName } = await import('../../js/scenarios.js');
const { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H } = await import('../../js/data.js');
const { comebackProgress } = await import('../../js/comeback.js');
const { localsave } = await import('../../js/localsave.js');
const { savearchive } = await import('../../js/savearchive.js');
const { indexedCheckpointStore } = await import('../../js/durablesave.js');
// SYNTHETIC finished-run record, sealed with the game's own check.
const result = () => { const r = { v: 1, id: 'vertical', won: true, day: 40, run: 7, stars: 1, of: 3, goals: [{ met: true }], held: 7, cash: 9000, netLiquid: 9000, t: 57600 }; r.check = resultCheck(r); return r; };
const won = { s: { scenario: { id: 'vertical', house: 'solo' } } };

{ // every default-argument route, with the property itself refused
  assert.equal(deviceStore(), null);
  assert.deepEqual(readPrefs(), { ...PRESENT_DEFAULTS }); assert.equal(writePrefs({ master: 0.5 }).master, 0.5); assert.deepEqual(readPrefs(), { ...PRESENT_DEFAULTS }, 'a refused write is not remembered');
  assert.deepEqual(readHouse(), {}); assert.equal(recordHouse(won.s, true), false, 'no record is claimed');
  assert.deepEqual(readClassicRecords(), {}); assert.equal(recordScenarioResult(result()), false); assert.deepEqual(allRecords(), {});
  const a = new Audio(); assert.equal(a.vol.master, PRESENT_DEFAULTS.master); assert.equal(a.muted, false); assert.doesNotThrow(() => a.save());
  console.log('PASS settings, sound and records start on defaults when storage is refused');
}
{ // the save layer keeps reporting the truth
  assert.equal(localsave.ok, false, 'backup autosave is off'); assert.deepEqual(localsave.get(), { main: null, backup: null });
  await assert.rejects(indexedCheckpointStore().read(), { message: 'Durable storage unavailable' });
  console.log('PASS refused storage is reported as unavailable, never as saved');
}
{ // save codes do not depend on browser storage
  // the production newGame, saveCode, prepareLoad and applyLoad from js/main.js, run as the Cedar save suite runs them
  const main = readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');
  const ctx=vm.createContext({cataloguePurchase, catalogueScenario, catalogueMaple, catalogueStarter, validSecurity, Sim,makeScenario,SCENARIOS,Audio:class{},fmtTime,modeLabel,sandboxName,MARKETS,ROLES,MIN_PER_DAY,FLOOR_H,BUILD:{name:'cedar-save-test'},localsave,savearchive,cloud:{ok:false},CompressionStream,DecompressionStream,Response,Blob,btoa,atob,escape,unescape,encodeURIComponent,decodeURIComponent,performance,setTimeout,console:{warn(){}}});
  vm.runInContext(main.slice(main.indexOf('const game = {'),main.indexOf('// initial world'))+main.slice(main.indexOf('function validState('),main.indexOf('function makeMapleSeedPrice'))+';globalThis.game=game;',ctx);
  const g = ctx.game; g.ui = { title: false, scMin: true }; g.rend = { view: 'ext' }; g.attach = function (sim) { this.sim = sim; };
  g.newGame('sc:comeback'); g.sim.s.speed = 1; g.sim.dispatch({ type: 'ownerPlan', op: 'prep' }); for (let i = 0; i < 900; i++) { g.sim.step(); g.sim.events.length = 0; }
  const at = { t: g.sim.s.t, cash: g.sim.s.cash, plan: JSON.stringify(g.sim.s.ownerPlan) }; assert.match(at.plan, /\d/);
  for (const code of [g.rawSaveCode(g.saveJSON()), await g.saveCode()]) { g.newGame('sc:comeback'); assert.notEqual(g.sim.s.t, at.t); const prep = await g.prepareLoad(code); assert.equal(prep.ok, true); assert.equal(g.applyLoad(prep), true); assert.deepEqual({ t: g.sim.s.t, cash: g.sim.s.cash, plan: JSON.stringify(g.sim.s.ownerPlan) }, at); }
  assert.equal(localsave.put('x', {}), false); assert.equal(localsave.lastAt, 0, 'no save time is claimed');
  console.log('PASS a save code is made and loaded with storage refused');
}
{ // no store at all (null or undefined) and a store that is read but refuses writes
  for (const v of [null, undefined]) { set('localStorage', () => v); assert.equal(deviceStore(), null); assert.deepEqual(readPrefs(), { ...PRESENT_DEFAULTS }); assert.equal(recordHouse(won.s, true), false); assert.deepEqual(allRecords(), {}); }
  const full = mem(); full.setItem(PRESENT_KEY, JSON.stringify({ sfx: 0.25 })); full.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; set('localStorage', () => full);
  assert.equal(readPrefs().sfx, 0.25); assert.equal(writePrefs({ sfx: 0.9 }).sfx, 0.9); assert.equal(readPrefs().sfx, 0.25); assert.equal(recordHouse(won.s, true), false);
  console.log('PASS missing storage and full storage behave the same way as before');
}
{ // working storage: same keys, same contents, and it is picked up each time rather than remembered from start-up
  const st = mem(); set('localStorage', () => st); assert.equal(deviceStore(), st);
  writePrefs({ sfx: 0.25, muted: true }); assert.equal(PRESENT_KEY, 'sst-presentation-v1'); assert.equal(JSON.parse(st.getItem(PRESENT_KEY)).sfx, 0.25); assert.equal(new Audio().muted, true);
  assert.equal(recordHouse(won.s, true), true); assert.deepEqual(readHouse(), { vertical: { solo: true } }); assert.deepEqual(JSON.parse(st.getItem('sst-house-rules-v1')), { vertical: { solo: true } });
  assert.equal(recordScenarioResult(result()), true); assert.equal(recordScenarioResult(result()), false, 'a repeated view still counts once'); assert.equal(JSON.parse(st.getItem(CLASSIC_REC_KEY)).vertical.wins, 1); assert.deepEqual(allRecords().vertical, { plays: 1, wins: 1, best: 1, bestDay: 40 });
  assert.equal(allRecords(null).vertical, undefined, 'an explicit store is still respected');
  console.log('PASS working storage keeps the same keys and contents');
}
{ // the pattern cannot return: storage is never read in a default argument
  const dir = new URL('../../js/', import.meta.url), bad = readdirSync(dir).filter((f) => f.endsWith('.js') && /[(,]\s*\w+\s*=\s*(?:globalThis|window|self)?\.?(?:localStorage|sessionStorage|indexedDB)\s*[,)]/.test(readFileSync(new URL(f, dir), 'utf8')));
  assert.deepEqual(bad, []); console.log('PASS no function reads browser storage in a default argument');
}
console.log('ALL 6 STORAGE BLOCKED CHECKS PASSED');
