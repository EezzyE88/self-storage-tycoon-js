// VA-01 Premium Miniature presentation: preferences, audio routing and presentation isolation.
// CPU scene construction with real Three.js objects; Canvas/WebGL and WebAudio are stubbed.
// This is not rendered-browser, Safari, audio-hardware, performance or gameplay evidence.
import assert from 'node:assert/strict';
import { cleanPrefs, readPrefs, writePrefs, PRESENT_DEFAULTS, PRESENT_KEY } from '../../js/presentprefs.js';
let n = 0; const pass = (name) => { n++; console.log('PASS ' + name); };

// ---- 1. device-local presentation preferences
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
{
  assert.deepEqual(cleanPrefs(null), { ...PRESENT_DEFAULTS });
  assert.deepEqual(cleanPrefs([1, 2]), { ...PRESENT_DEFAULTS });
  const c = cleanPrefs({ master: 7, sfx: -1, music: NaN, amb: '0.2', musicOn: 'no', muted: true, captions: 1, quality: 5, extra: 'x' });
  assert.equal(c.master, 1); assert.equal(c.sfx, 0); assert.equal(c.music, PRESENT_DEFAULTS.music); assert.equal(c.amb, PRESENT_DEFAULTS.amb);
  assert.equal(c.musicOn, true); assert.equal(c.muted, true); assert.equal(c.captions, false); assert.equal(c.quality, 'auto'); assert.ok(!('extra' in c));
  for (const q of ['auto', 0, 1, 2]) assert.equal(cleanPrefs({ quality: q }).quality, q);
  const st = mem(); st.setItem(PRESENT_KEY, '{not json'); assert.deepEqual(readPrefs(st), { ...PRESENT_DEFAULTS });
  writePrefs({ sfx: 0.25 }, st); writePrefs({ muted: true }, st);
  const r = readPrefs(st); assert.equal(r.sfx, 0.25); assert.equal(r.muted, true); assert.equal(r.master, PRESENT_DEFAULTS.master);
  const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('quota'); } };
  assert.deepEqual(readPrefs(broken), { ...PRESENT_DEFAULTS }); assert.equal(writePrefs({ master: 0.5 }, broken).master, 0.5);
  assert.deepEqual(readPrefs(undefined), { ...PRESENT_DEFAULTS });
  pass('preferences: defaults, clamping, corrupt values, merge, unavailable storage');
}

// ---- 2. audio: persisted choices, one-action mute, captions, positioned cues
{
  class P { constructor(v = 0) { this.value = v; this.calls = []; } setValueAtTime(v) { this.calls.push(['set', v]); } setTargetAtTime(v) { this.calls.push(['target', v]); } linearRampToValueAtTime() {} exponentialRampToValueAtTime() {} cancelScheduledValues() {} cancelAndHoldAtTime() {} setValueCurveAtTime() {} }
  class Node { constructor(kind) { this.kind = kind; this.gain = new P(1); this.frequency = new P(); this.Q = new P(); this.pan = new P(); this.connections = []; } connect(x) { this.connections.push(x); return x; } disconnect() { this.disconnected = true; } start() {} stop() {} }
  class Ctx { constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 8000; this.destination = new Node('dest'); this.nodes = []; }
    mk(k) { const x = new Node(k); this.nodes.push(x); return x; }
    createGain() { return this.mk('gain'); } createBiquadFilter() { return this.mk('filter'); } createDynamicsCompressor() { const c = this.mk('compressor'); for (const k of ['threshold', 'knee', 'ratio', 'attack', 'release']) c[k] = new P(); return c; }
    createConvolver() { return this.mk('convolver'); } createOscillator() { return this.mk('oscillator'); } createBufferSource() { return this.mk('source'); } createStereoPanner() { return this.mk('panner'); }
    createBuffer(ch, len) { const rows = Array.from({ length: ch }, () => new Float32Array(len)); return { getChannelData: (i) => rows[i] }; } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } }
  globalThis.window = { AudioContext: Ctx }; globalThis.document = { hidden: false }; let now = 0; globalThis.performance = { now: () => now };
  const st = mem(); globalThis.localStorage = st; writePrefs({ sfx: 0.3, muted: true, captions: true, musicOn: false }, st);
  const { Audio, SOUND_CAPTIONS } = await import('../../js/audio.js');
  const a = new Audio(); assert.equal(a.vol.sfx, 0.3); assert.equal(a.muted, true); assert.equal(a.captions, true); assert.equal(a.musicOn, false);
  a.unlock(); assert.equal(a.master.gain._tgt, 0, 'muted master is silent');
  a.setMuted(false); assert.equal(a.master.gain._tgt, a.vol.master); assert.equal(readPrefs(st).muted, false);
  a.setVol('amb', 0.9); assert.equal(readPrefs(st).amb, 0.9); a.setMusic(true); assert.equal(readPrefs(st).musicOn, true);
  const heard = []; a.onCaption = (t) => heard.push(t); now = 10000; a.play('rollup'); assert.deepEqual(heard, [SOUND_CAPTIONS.rollup]);
  a.setCaptions(false); now = 20000; a.play('latch'); assert.equal(heard.length, 1, 'captions off: none shown'); assert.equal(readPrefs(st).captions, false);
  const before = a.ctx.nodes.length; now = 30000; a.playAt('dumpster', 2, 3); const made = a.ctx.nodes.slice(before);
  const pan = made.find((x) => x.kind === 'panner'); assert.ok(pan, 'positioned cue is panned'); assert.ok(Math.abs(pan.pan.value) <= 0.8, 'pan stays mono-compatible');
  assert.equal(a.out, null, 'routing override is restored'); assert.ok(made.some((x) => x.kind === 'oscillator'));
  a.ctx.state = 'suspended'; const k = a.ctx.nodes.length; a.playAt('latch', 0, 1); assert.equal(a.ctx.nodes.length, k, 'no cue while suspended');
  a.setBackground(true); a.ctx.state = 'running'; const k2 = a.ctx.nodes.length; a.playAt('rollup', 0, 1); assert.equal(a.ctx.nodes.length, k2, 'no cue in background');
  pass('audio: restored choices, mute keeps levels, captions on/off, panned cues, silent when suspended or backgrounded');
}

// ---- 3. presentation isolation: the scene kit reads, never writes, the simulation
{
  const THREE = await import('../../vendor/three.module.min.js');
  const { loadRenderer } = await import('../performance/renderer-fixture.mjs');
  const { makeMaple } = await import('../../js/maple.js');
  const Renderer = await loadRenderer();
  const sim = makeMaple(4401), before = JSON.stringify(sim.s);
  const v = new Renderer({ clientWidth: 390, clientHeight: 844 }, sim); v.rebuildStatic();
  for (let i = 0; i < 5; i++) { v.updateSky(0.05); v.time += 0.05; }
  assert.equal(JSON.stringify(sim.s), before, 'scene build and sky updates leave the simulation (including its RNG state) untouched');
  for (const k of ['unitWall', 'unitWall2', 'shellWall', 'ohWall']) assert.equal(v.mat[k].userData.mini, 'wall', k + ' carries eye-level detail');
  assert.equal(v.mat.ohFloor.userData.mini, 'floor'); assert.equal(v.ground.material.userData.mini, 'ground');
  const sills = v.miniG.children.filter((m) => m.userData.decoration === 'sill').reduce((t, m) => t + m.count, 0);
  assert.equal(sills, sim.objs('unit').filter((u) => u.cstate !== 'construction').length, 'one steel sill per completed unit door');
  assert.equal(v.skyDome.mesh.visible, false, 'no sky dome in the overhead view');
  v.fpCam = new THREE.PerspectiveCamera(70, 0.46, 0.05, 140); v.updateSky(0.05); assert.equal(v.skyDome.mesh.visible, true, 'sky dome at eye level'); v.fpCam = null;
  assert.equal(v.tx.rollup.image.width, 128, 'shared 128px roll-up door map');
  assert.equal(JSON.stringify(sim.s), before);
  pass('isolation: unchanged simulation/save state, patched shared materials, one sill per door, eye-level sky only');
}
console.log(`ALL PASS: ${n} VA-01 presentation groups`);
