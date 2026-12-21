// GP-10 Immersion, Presentation & Facility Identity. Real Three.js scene construction under the existing CPU
// harness (tests/performance/renderer-fixture.mjs): no rendered, GPU, frame-rate or enjoyment claim here.
import assert from 'node:assert/strict';
import {withoutCartStationArtwork} from './cart_station_geometry.mjs';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
import {loadRenderer} from '../performance/renderer-fixture.mjs';
import {makeScenario} from '../../js/scenarios.js';
import {makeMaple} from '../../js/maple.js';
import {Sim} from '../../js/sim.js';
registerHooks({resolve(specifier, context, next) {
  return specifier === 'three' ? {url:new URL('../../vendor/three.module.min.js',import.meta.url).href,shortCircuit:true} : next(specifier,context);
}});
const THREE = await import('three');
const Renderer = await loadRenderer(), Base = await loadRenderer('4aee58468db4e61682b4dfd9c35457416b965a20');
let n = 0; async function test(name, fn) { await fn(); n++; console.log('PASS ' + name); }
const digest = (r) => { const o = []; r.envG.traverse(x => { if (x.isInstancedMesh) o.push([x.geometry.type, x.material.color.getHex(), Array.from(x.instanceMatrix.array)]); }); return createHash('sha256').update(JSON.stringify(o)).digest('hex'); };
const NEW = ['freightlift', 'campus', 'grandopening', 'stormseason', 'chainnextdoor'];
const mk = (Cls, sim, name) => { const r = new Cls({clientWidth: 390, clientHeight: 844}, sim); if (name !== undefined) { r.siteName = name; r.resizeWorld(); r.clearGroup(r.envG); r.buildEnvironment(); } r.rebuildStatic(); return r; };
const bounds = (o, i) => { const m = new THREE.Matrix4(); o.getMatrixAt(i, m); o.geometry.computeBoundingBox(); return o.geometry.boundingBox.clone().applyMatrix4(m); };

await test('five settings that used the generic backdrop now have their own: off the parcel, open foreground, no shadow draws, bounded, deterministic, distinct, read-only', async () => {
  const sigs = new Set();
  for (const id of NEW) {
    const sim = makeScenario(id, 5101), before = JSON.stringify(sim.s), r = mk(Renderer, sim), p = sim.s.parcel;
    assert.equal(JSON.stringify(sim.s), before, id + ': rendering must not change saved state, cash, clock or Pause');
    assert.equal(r.envG.children[0].name, 'scenery-' + id);
    let meshes = 0, inst = 0, lit = 0;
    r.envG.traverse(o => { if (!o.isInstancedMesh) return; meshes++; inst += o.count; assert.equal(o.castShadow, false, id + ' background adds no shadow-map draws');
      if (o.material.emissive && r.nightMats.includes(o.material)) lit += o.count;
      for (let i = 0; i < o.count; i++) { const b = bounds(o, i);
        assert.ok(b.max.x <= p.x0 - 1.19 || b.min.x >= p.x1 + 1.19 || b.max.z <= p.y0 - 1.19 || b.min.z >= p.y1 + 1.19, id + ' scenery stays off the parcel and its boundary');
        assert.ok(b.max.z <= p.y1 + .51, id + ' entrance foreground stays open'); } });
    assert.ok(meshes <= 20, id + ' bounded batches: ' + meshes); assert.ok(inst >= 40, id + ' a real setting, not a token prop: ' + inst); assert.ok(lit >= 6, id + ' has windows that light after dark: ' + lit);
    const sig = digest(r); sigs.add(sig); r.clearGroup(r.envG); r.buildEnvironment(); assert.equal(digest(r), sig, id + ' deterministic');
    r.sim = new Sim(JSON.parse(JSON.stringify(sim.s))); r.resizeWorld(); assert.equal(r.envG.children[0].name, 'scenery-' + id, id + ' a reloaded save derives its setting from the scenario id (no new save field)');
    const old = mk(Base, makeScenario(id, 5101)); assert.equal(old.environment, null, id + ' used the generic backdrop on 4aee584');
  }
  assert.equal(sigs.size, NEW.length, 'five distinct settings');
  const chain = mk(Renderer, makeScenario('chainnextdoor', 5101)); let sign = 0; chain.envG.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.material.map) sign++; }); assert.equal(sign, 1, 'the rival chain store carries its sign');
});

await test('default backdrop: groves near the property instead of a sparse scatter fading into the haze; fewer trees than 4aee584', async () => {
  const sim = makeMaple(3), r = mk(Renderer, sim, 'Maple Street Storage'), b = mk(Base, makeMaple(3)), p = sim.s.parcel;
  const leaves = r.envG.children.find(m => m.isInstancedMesh && m.material === r.mat.leaf), old = b.envG.children.find(m => m.isInstancedMesh && m.material === b.mat.leaf);
  assert.ok(leaves && leaves.geometry.attributes.position.count < 300, 'bounded instanced tree geometry');
  assert.ok(leaves.count < old.count, `fewer trees (${leaves.count} vs ${old.count})`);
  let far = 0; for (let i = 0; i < leaves.count; i++) { const c = bounds(leaves, i).getCenter(new THREE.Vector3()); if (c.z < p.y0 - 18.5 || c.x < p.x0 - 16 || c.x > p.x1 + 16) far++; }
  let oldFar = 0; for (let i = 0; i < old.count; i++) { const c = bounds(old, i).getCenter(new THREE.Vector3()); if (c.z < p.y0 - 18.5 || c.x < p.x0 - 16 || c.x > p.x1 + 16) oldFar++; }
  assert.equal(far, 0, 'no tree far out in the haze'); assert.ok(oldFar > 40, '4aee584 had a far scatter: ' + oldFar);
  const wins = r.envG.children.find(m => m.isInstancedMesh && m.material === r.mat.winGlow); assert.ok(wins && wins.count >= 10 && !wins.castShadow, 'neighbours have windows');
});

await test('career listings: each name brings its own trees (Oak Ridge broadleaf, Cedar Point cedars, Pine Hollow pines, Willow Creek willows and its creek); evergreens never turn', async () => {
  const geo = {}, keys = new Set();
  for (const name of ['Oak Ridge Storage', 'Cedar Point Storage', 'Willow Creek Storage', 'Pine Hollow Storage']) {
    const sim = makeMaple(1077), r = mk(Renderer, sim, name), lv = r.envLeaves; geo[name] = [lv.geometry.type, lv.geometry.parameters.radius ?? lv.geometry.parameters.height]; keys.add(r.sceneryKey());
    const creek = r.envG.children.filter(m => m.isMesh && !m.isInstancedMesh && m.material.color.getHexString() === '5f8fa6').length;
    assert.equal(creek, name.startsWith('Willow') ? 1 : 0, name + ' creek');
    if (name.startsWith('Pine') || name.startsWith('Cedar')) { assert.equal(r.envEvergreen, true);
      sim.s.t = 290 * 1440 + 600; r.seasonKey = null; r.updateSeason('clear'); const c = new THREE.Color(); r.envLeaves.getColorAt(3, c); const hsl = {}; c.getHSL(hsl); assert.ok(hsl.h > .18, name + ' stays green in autumn'); }
  }
  assert.equal(geo['Oak Ridge Storage'][0], 'IcosahedronGeometry'); assert.equal(geo['Pine Hollow Storage'][0], 'ConeGeometry'); assert.equal(geo['Cedar Point Storage'][0], 'ConeGeometry');
  assert.notEqual(geo['Pine Hollow Storage'][1], geo['Cedar Point Storage'][1], 'pines and cedars differ');
  assert.equal(keys.size, 4, 'a property switch to another listing rebuilds its setting');
});

await test('atmosphere: distant land fades into a land-tinted haze; windows light only after dark; lighting stays finite', async () => {
  const sim = makeScenario('vertical'), r = mk(Renderer, sim);
  r.todOverride = 11; r.weatherOverride = 'clear'; r.updateSky(1);
  assert.notEqual(r.scene.fog.color.getHex(), r.scene.background.getHex(), 'haze is not the bare sky colour');
  assert.equal(r.mat.winGlow.emissiveIntensity, 0); assert.ok(r.nightMats.length >= 1 && r.nightMats.every(m => m.emissiveIntensity === 0), 'unlit by day');
  r.todOverride = 22.5; r.updateSky(1); assert.ok(r.mat.winGlow.emissiveIntensity > .9 && r.nightMats.every(m => m.emissiveIntensity > .9), 'lit at night');
  for (const h of [0, 6.5, 12, 18.4, 23]) { r.todOverride = h; r.updateSky(.016); assert.ok(Number.isFinite(r.hemi.intensity) && r.hemi.intensity >= .62); }
});

await test('facility identity: the property name on the office board and building sign; scenario titles and unnamed lots keep SELF STORAGE', async () => {
  const r = mk(Renderer, makeMaple(3), 'Maple Street Storage');
  assert.equal(r.signName(), 'MAPLE STREET');
  const cases = {'Cedar Creek Storage Yard': 'CEDAR CREEK', 'Willow Creek Storage': 'WILLOW CREEK', 'Ironworks Lofts': 'IRONWORKS LOFTS', 'Go Vertical': null, 'Harborview Rate Reset': null, 'Starter Facility': null, '': null};
  for (const [nm, want] of Object.entries(cases)) { r.siteName = nm; assert.equal(r.signName(), want, nm); }
  r.siteName = 'Maple Street Storage'; r.rebuildStatic();
  const office = r.staticG.children.filter(m => m.userData.officeSign); assert.equal(office.length, 1); assert.ok(Object.keys(r.tx.signs).includes('OFFICE|MAPLE STREET'), 'named office board');
  const v = mk(Renderer, makeScenario('vertical'), 'Go Vertical'); assert.ok(Object.keys(v.tx.signs).includes('OFFICE|'), 'scenario title is not painted on the board');
});

await test('living facility: OPEN/CLOSED sign and evening glow follow the real counter hours and opening; read-only', async () => {
  const sim = makeMaple(3), r = mk(Renderer, sim, 'Maple Street Storage'), A = r.anim.find(a => a.k === 'officeOpen'), s = sim.s;
  assert.ok(A, 'office sign present'); const day0 = Math.floor(s.t / 1440) * 1440, before = () => JSON.stringify(s);
  const at = (h, night) => { s.t = day0 + h * 60; const b = before(); r.updateAnim(.016, night); assert.equal(before(), b, 'updateAnim is read-only'); return { open: A.mesh.material.map === r.tx.openSign[1], glow: A.glow.material.opacity }; };
  s.open = true;
  assert.deepEqual(at(10.5, 0), { open: true, glow: 0 }); assert.equal(at(7.5, .8).open, false); assert.equal(at(18, .8).open, false);
  const dusk = at(17.5, .8); assert.ok(dusk.open && dusk.glow > .4, 'open office glows at dusk');
  const late = at(22.5, 1); assert.ok(!late.open && late.glow === 0, 'closed after hours');
  s.open = false; assert.equal(at(10.5, 0).open, false, 'a property not yet open shows CLOSED');
});

await test('historical facility geometry preserved plus exact cart-station artwork; the office sign and glow live in their own group', async () => {
  for (const make of [() => makeMaple(3), () => makeScenario('comeback'), () => makeScenario('chainnextdoor', 5101)]) {
    const a = mk(Renderer, make()), b = mk(Base, make()), offices = a.sim.objs('office').filter(o => o.cstate !== 'construction').length;
    const geo = meshes => meshes.map(m => [m.visible, m.position.toArray(), m.scale.toArray(), m.userData.obj ?? null]);
    assert.deepEqual(geo(withoutCartStationArtwork(a)), geo(b.staticG.children), 'every historical static mesh and pick target is identical to 4aee584'); assert.equal(a.officeG.children.length, 2 * offices, 'one sign and one glow per office');
    assert.equal(a.contextG.children.length, b.contextG.children.length);
  }
});

console.log(`ALL PASS: ${n} GP-10 immersion groups`);
