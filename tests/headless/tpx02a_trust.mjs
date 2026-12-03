// PX-02A player trust and interaction reliability: focused checks on production methods (no browser).
// Rendered phone-size evidence (375x667, 390x844) is collected separately; no physical-device claim.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createDurableSave } from '../../js/durablesave.js';
import { UI } from '../../js/ui.js';
import { BEATS } from '../../js/tutorial.js';
import { makeMaple } from '../../js/maple.js';
let n = 0; const test = async (name, f) => { await f(); console.log('PASS ' + name); n++; };
const clone = (x) => structuredClone(x);
const zero = () => ({ epoch: 0, revision: 0, atMs: 0, cleared: false });

// A checkpoint store with the production conflict rule, including the PX-02A own-late-write exception.
function store() {
  let data = { control: zero(), main: null, backup: null }; const S = { lateNext: false,
    async read() { return clone(data); },
    external(control) { data.control = control; },
    get data() { return clone(data); },
    async commit(op, active, ours) {
      const cur = data.control, lateOwn = !!ours?.(cur) && cur.revision < op.control.revision;
      if (!lateOwn && (cur.epoch !== op.expected.epoch || cur.revision !== op.expected.revision)) throw Object.assign(Error('Saved progress changed in another tab. Reload before saving here.'), { code: 'conflict' });
      data = { control: clone(op.control), main: clone(op.record), backup: op.previous ? clone(op.previous) : data.backup };
      if (S.lateNext) { S.lateNext = false; throw Object.assign(Error('Durable save timed out'), { code: 'storage' }); } // committed, but reported as a timeout
      return clone(data.control);
    } };
  return S;
}
const record = (code) => ({ code, meta: { day: 1 }, at: 1, v: 1 });

await test('a write that timed out but completed later is not reported as another tab, and saving continues', async () => {
  const S = store(), D = createDurableSave(S); await D.ready;
  assert.equal((await D.put(record('a'))).ok, true);
  S.lateNext = true; const slow = await D.put(record('b')); assert.equal(slow.ok, false); assert.equal(slow.conflict, false);
  const next = await D.put(record('c')); assert.equal(next.ok, true, 'the next save is accepted'); assert.equal(D.status, 'saved'); assert.equal(S.data.main.code, 'c');
});
await test('a genuine change from another writer is still a conflict (never concealed)', async () => {
  const S = store(), D = createDurableSave(S); await D.ready;
  assert.equal((await D.put(record('a'))).ok, true);
  S.external({ epoch: 0, revision: 99, atMs: 123, cleared: false, writer: 'other-tab' });
  const r = await D.put(record('b')); assert.equal(r.ok, false); assert.equal(r.conflict, true); assert.equal(D.status, 'error');
});

function uiFixture() {
  const ui = Object.create(UI.prototype); const sim = makeMaple(3);
  ui.g = { sim, durable: { status: 'error', latest: 5, lastErr: 'Durable save timed out.' }, localsave: { ok: true, lastErr: '', lastAt: Date.now() }, localSaved: { ok: true, revision: 5 }, saveWriterError: '' };
  ui.title = false; ui.toasts = []; ui.toast = (t) => ui.toasts.push(t); ui.sfx = () => {};
  ui.ago = () => 'saved just now';
  return ui;
}
await test('save status: a failed main store with a successful browser save is shown as saved (backup), not unconfirmed', () => {
  const ui = uiFixture(); assert.equal(ui.backupSaved(), true); assert.match(ui.autosaveNote(), /backup storage.*Continue uses it.*export a code or file/);
});
await test('save status: genuine failures stay failures', () => {
  let ui = uiFixture(); ui.g.localSaved.ok = false; assert.equal(ui.backupSaved(), false, 'browser save also failed');
  ui = uiFixture(); ui.g.localSaved.revision = 4; assert.equal(ui.backupSaved(), false, 'browser copy is older than the failed save');
  ui = uiFixture(); ui.g.saveWriterError = 'Another tab owns autosaving.'; assert.equal(ui.backupSaved(), false);
  ui = uiFixture(); ui.g.localsave.lastErr = 'storage full'; assert.equal(ui.backupSaved(), false);
  ui = uiFixture(); ui.g.exitJournal = {}; assert.equal(ui.backupSaved(), false, 'no shared browser copy in exit-journal mode');
  ui = uiFixture(); ui.g.durable.status = 'saved'; assert.equal(ui.backupSaved(), false, 'ordinary saved state unchanged');
});

await test('climate: a guided climate placement cannot be confirmed with Climate off, and says why', () => {
  const ui = uiFixture(); ui.tool = 'iu5x5'; ui.climate = false; ui.guideStep = { placement: { tool: 'iu5x5', climate: true } };
  assert.equal(ui.climateGuideBlocks(), true);
  ui.plan = { status: 'valid', args: {} }; const before = ui.sim.s.orders.length; ui.confirmPlan();
  assert.equal(ui.sim.s.orders.length, before); assert.match(ui.toasts.at(-1), /Climate on/);
  ui.climate = true; assert.equal(ui.climateGuideBlocks(), false);
  ui.climate = false; ui.guideStep = null; assert.equal(ui.climateGuideBlocks(), false, 'outside guidance the player may build standard units');
  ui.guideStep = { placement: { tool: 'iu5x5', climate: false } }; assert.equal(ui.climateGuideBlocks(), false);
  ui.tool = 'du10x10'; ui.guideStep = { placement: { tool: 'iu5x5', climate: true } }; assert.equal(ui.climateGuideBlocks(), false);
});
await test('climate: every Interior placement explains the toggle in the build bar', () => {
  const src = readFileSync('js/ui.js', 'utf8');
  assert.match(src, /Climate off:<\/b> standard units\. Tap <b>Climate off<\/b> to build climate-controlled units/);
  assert.match(src, /Climate on:<\/b> climate-controlled units\. They rent at a premium and need HVAC capacity/);
});

await test('tutorial: the feedback step names the button the player sees (Feedback)', () => {
  const steps = BEATS.flatMap((b) => b.steps || []); const st = steps.find((x) => x.sel === '[data-a="feedback"]');
  assert.ok(st); assert.match(st.t, /<b>Feedback<\/b>/); assert.doesNotMatch(st.t + st.d, /Tap <b>Customer feedback<\/b>/);
  const src = readFileSync('js/ui.js', 'utf8'); assert.match(src, /data-a="feedback">Feedback<\/button>/);
  assert.match(src, /the first VISIBLE match/);
});

await test('map: what a tap picks follows what is drawn (roof and fixture heights match the renderer)', () => {
  const ui = uiFixture(); ui.g.rend = { view: 'ext' }; const s = ui.sim.s;
  const unit = Object.values(s.objects).find((o) => o.type === 'unit' && o.access === 'drive' && !ui.sim.D.shellAt[o.y * s.W + o.x]);
  assert.equal(ui.objTop(unit), 1.25); assert.equal(ui.tapSolidAt(unit.x, unit.y, 1.2), true); assert.equal(ui.tapSolidAt(unit.x, unit.y, 1.3), false);
  const shell = Object.values(s.objects).find((o) => o.type === 'shell'); assert.equal(ui.objTop(shell), (shell.floors || 1) * 1.9);
  const inside = Object.values(s.objects).find((o) => o.type === 'unit' && ui.sim.D.shellAt[o.y * s.W + o.x]);
  assert.equal(ui.tapSolidAt(inside.x, inside.y, 1.8), true, 'in EXT a building roof covers the units under it');
  ui.g.rend.view = 0; assert.equal(ui.tapSolidAt(inside.x, inside.y, 1.8), false, 'inside a floor the interior unit is 1.05 tall'); assert.equal(ui.tapSolidAt(inside.x, inside.y, 1.0), true);
  const rsrc = readFileSync('js/render.js', 'utf8'); assert.match(rsrc, /const lampH = inside \? 1\.6 : unitTop \? 1\.55 : 2\.6;/); assert.match(rsrc, /const h = inside \? 1\.55 : 2\.3;/);
});
await test('map: a tap passes its screen point through the photo/showcase wrapper', () => {
  assert.match(readFileSync('js/showcase.js', 'utf8'), /origTap\(cell, x, y\);/);
});
console.log(`${n} PX-02A trust checks passed`);
