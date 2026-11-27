// Complaint keys across save/load (release prerequisite found during Office Retail A4).
// A loaded save passes every string through main.js sanitizeSave, which removes double quotes and turns ' into a
// typographic apostrophe. Stored per-visitor complaint keys are JSON text, so after a reload they no longer matched the
// live key and every reloaded visitor could repeat a complaint it had already made. The comparison now uses the
// sanitized form on both sides; the save format, the sanitizer and the stored live key format are unchanged.
// Native Node with the production saveCode/prepareLoad in a vm; no rendered or physical-device claim.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { Sim, fmtTime } from '../../js/sim.js';
import * as D from '../../js/data.js';
import * as SC from '../../js/scenarios.js';
import { canonComplaintKey } from '../../js/complaints.js';

const main = readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');
const ctx = vm.createContext({ Sim, SCENARIOS: SC.SCENARIOS, Audio: class {}, fmtTime, modeLabel: SC.modeLabel, sandboxName: SC.sandboxName, MARKETS: D.MARKETS, ROLES: D.ROLES, MIN_PER_DAY: D.MIN_PER_DAY, FLOOR_H: D.FLOOR_H, BUILD: { name: 't' }, localsave: { ok: false }, savearchive: {}, cloud: { ok: false }, CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, console: { warn() {} } });
vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', ctx);
const reload = async (sim) => { const g = ctx.game; g.sim = sim; g.company = { props: [{ name: 'L', sim }], active: 0, feed: [] }; const p = await g.prepareLoad(await g.saveCode()); assert.ok(p.ok, p.reason); return p.company.props[0].sim; };
const step = (s) => { s.step(); s.events.length = 0; };
const count = (s) => s.s.thoughts.reduce((a, t) => a + (t.n || 1), 0);
let passed = 0; const ok = (m) => { passed++; console.log('PASS ' + m); };

// 1. canonical form equals what the save sanitizer produces for a string
{
  const k = JSON.stringify(["Can't find a 5x5", 'bad', '5x5', null, 3, '<b>', '`x`']);
  assert.equal(canonComplaintKey(k), k.replace(/[<>"`]/g, '').replace(/'/g, '’'));
  assert.equal(canonComplaintKey(canonComplaintKey(k)), canonComplaintKey(k));
  ok('canonical key matches the save sanitizer and is idempotent');
}

// 2. a reloaded visitor does not repeat a complaint it already made (20 cases, Harborview seed 7)
const sim = SC.makeScenario('ratereset', 7); const res = { cases: 0, live: 0, loaded: 0 }; const seen = [];
for (let k = 0; k < 40 * 1440 && res.cases < 20; k++) {
  step(sim); if (k % 53) continue;
  const ag = sim.s.agents.find((a) => a.kind === 'cust' && a.complaintKeys?.length && sim.s.thoughts.some((t) => t.ag === a.id && t.complaint));
  if (!ag) continue;
  seen.push(ag.complaintKeys.slice());
  const th = sim.s.thoughts.findLast((t) => t.ag === ag.id && t.complaint); const { t: _t, f: _f, x: _x, y: _y, ag: _a, n: _n, text, kind, ...extra } = th;
  const A = new Sim(JSON.parse(JSON.stringify(sim.s))), B = await reload(sim);
  for (const X of [A, B]) X.s.t += 30; // past the 20-minute grouping window, so only the per-visitor key can stop a repeat
  const a1 = A.s.agents.find((x) => x.id === ag.id), b1 = B.s.agents.find((x) => x.id === ag.id);
  const ca = count(A), cb = count(B); A.thought(a1, text, kind, extra); B.thought(b1, text, kind, extra);
  res.cases++; if (count(A) > ca) res.live++; if (count(B) > cb) res.loaded++;
  for (let j = 0; j < 400; j++) step(sim);
}
assert.equal(res.cases, 20, JSON.stringify(res)); assert.equal(res.live, 0); assert.equal(res.loaded, 0, JSON.stringify(res));
ok(`no repeated complaint after reload: ${res.loaded}/20 loaded, ${res.live}/20 live`);

// 3. live keys are still stored as JSON (tclimate33 and older saves rely on this) and the list stays bounded
{
  assert.equal(seen.length, 20);
  for (const keys of seen) { assert.ok(keys.length <= 32); for (const k of keys) assert.ok(Array.isArray(JSON.parse(k))); }
  ok('live complaint keys keep the JSON format, at most 32 per visitor');
}

// 4. an apostrophe complaint is grouped within 20 minutes after a reload, and a different complaint is still recorded
{
  const B = await reload(sim); const ag = B.s.agents.find((a) => a.kind === 'cust') || B.s.agents[0];
  const text = "Can't find the office door.", before = count(B);
  B.thought(ag, text, 'bad', {}); const mid = count(B), len = B.s.thoughts.length;
  const C = await reload(B); const ag2 = C.s.agents.find((a) => a.id === ag.id); C.s.t += 5;
  C.thought(ag2, text, 'bad', {});
  assert.equal(C.s.thoughts.length, len, 'grouped into the loaded thought, not a new one'); assert.equal(count(C), mid + 1);
  C.thought(ag2, 'A different complaint.', 'bad', {}); assert.equal(C.s.thoughts.length, len === 40 ? 40 : len + 1);
  assert.ok(mid > before);
  ok('apostrophe complaint groups after reload; a different complaint is still recorded');
}

console.log(`ALL PASS: ${passed} complaint reload checks; native headless only, no rendered or physical-device claim`);
