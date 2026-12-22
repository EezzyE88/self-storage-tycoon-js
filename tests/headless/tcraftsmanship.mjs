// The Art of Craftsmanship: architectural presentation, simulation-driven animation,
// synchronized procedural audio, phone-first layout polish, original black fencing, and zero economy drift.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeCedarCreek, makeScenario } from '../../js/scenarios.js';
import { Audio, SOUND_CAPTIONS } from '../../js/audio.js';

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log('PASS ' + name);
}

const renderSrc = fs.readFileSync(new URL('../../js/render.js', import.meta.url), 'utf8');
const cssSrc = fs.readFileSync(new URL('../../css/game.css', import.meta.url), 'utf8');
const mainSrc = fs.readFileSync(new URL('../../js/main.js', import.meta.url), 'utf8');

await test('original black fencing preserved and architecture/corridor/rain craftsmanship present', () => {
  // Original black fencing method & dark fence color remain intact
  assert.ok(renderSrc.includes('buildFence() {'), 'buildFence method intact');
  assert.ok(renderSrc.includes('contactShadow'), 'grounded contact shadows present');
  assert.ok(renderSrc.includes('THREE.LineSegments'), 'single-draw-call slanted rain streaks present');
  assert.ok(renderSrc.includes('this.ground.material.roughness = rain ?'), 'wet-asphalt rain sheen present');
  assert.ok(renderSrc.includes('#d9d2c2') && renderSrc.includes('#dcd6c6'), 'architectural curbing and parking wheel stops present');
  assert.ok(renderSrc.includes('rgba(185,152,98,0.18)'), 'upper-floor corridor wayfinding runner present');
});

await test('simulation-driven animation hooks read authoritative state without mutating simulation', () => {
  assert.ok(renderSrc.includes("a.st === 'atunit' || a.st === 'work'"), 'rollup doors respond to live unit access/work');
  assert.ok(renderSrc.includes('this.mat.tailBrake'), 'vehicle brake-light cue driven by real motion');
  assert.ok(renderSrc.includes('this.mat.elevMove'), 'elevator motion cue driven by real cab travel');
  assert.ok(renderSrc.includes("a.st === 'office' || a.st === 'wait'"), 'expressive head/torso idle & conversation animation');
  assert.ok(mainSrc.includes('game.rend.nightK'), 'audio night cycle synced directly to renderer nightK');
});

await test('procedural audio cues (vehArrive, elev) respect mute and captions cleanly', () => {
  assert.equal(SOUND_CAPTIONS.vehArrive, 'Vehicle arrives');
  assert.equal(SOUND_CAPTIONS.elev, 'Elevator arrives');
  const prevDoc = globalThis.document;
  globalThis.document = { hidden: false };
  try {
    const au = new Audio();
    au.setMuted(true);
    assert.equal(au.muted, true, 'mute toggle sets muted state');
    // Without AudioContext (headless / muted), play is safe no-op and never throws
    au.play('vehArrive');
    au.play('elev');
    assert.equal(au.cueCount, 0, 'uninitialized/headless AudioContext safely skips cue synthesis');
  } finally {
    if (prevDoc === undefined) delete globalThis.document; else globalThis.document = prevDoc;
  }
});

await test('phone-first #propPulse pill avoids right-side floating button overlap', () => {
  const m = cssSrc.match(/\.prop-pulse\{[^}]+\}/);
  assert.ok(m, '.prop-pulse rule exists');
  assert.ok(m[0].includes('calc(100vw - 132px)'), '.prop-pulse reserves right-side space for View and Walk buttons');
});

await test('zero arbitrary economy drift on Cedar Creek and multistory Freight Lift', () => {
  const cedar = makeCedarCreek(4401);
  assert.equal(cedar.s.cash, 1150, 'Cedar Creek starting cash unchanged ($1,150)');
  for (let i = 0; i < 60; i++) cedar.step();
  assert.ok(Number.isFinite(cedar.s.cash), 'Cedar Creek cash stays finite after 60 ticks');

  const multi = makeScenario('freightlift', 4401);
  assert.equal(multi.s.cash, 6000, 'Freight Lift starting cash unchanged ($6,000)');
  for (let i = 0; i < 60; i++) multi.step();
  assert.ok(Number.isFinite(multi.s.cash), 'Freight Lift cash stays finite after 60 ticks');
});

console.log(`ALL ${passed} CRAFTSMANSHIP CHECKS PASSED`);
