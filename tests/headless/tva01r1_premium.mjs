// VA-01R1 Premium presentation: geometry builder integrity and presentation-layer isolation (source contracts).
// CPU only. This is not rendered-browser, Safari, performance, audio-hardware or gameplay evidence.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
// browser import-map dependencies resolved to the real files (the module itself is not stubbed)
const url = (f) => JSON.stringify(pathToFileURL(process.cwd() + '/' + f).href), data = (code) => JSON.stringify('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const fix = (code) => code.replace(/'three'/g, url('vendor/three.module.min.js')).replace("'./data.js'", url('js/data.js'));
const tex = fix(fs.readFileSync('js/premiumtex.js', 'utf8'));
const bgu = fix(fs.readFileSync('vendor/jsm/utils/BufferGeometryUtils.js', 'utf8'));
const gltf = fix(fs.readFileSync('vendor/jsm/loaders/GLTFLoader.js', 'utf8')).replace("'../utils/BufferGeometryUtils.js'", data(bgu));
const assets = fix(fs.readFileSync('js/premiumassets.js', 'utf8')).replace("'../vendor/jsm/loaders/GLTFLoader.js'", data(gltf)).replace("'./vehiclegeometry.js'", url('js/vehiclegeometry.js'));
const { Builder, HIDDEN_LAYER } = await import('data:text/javascript;base64,' + Buffer.from(fix(fs.readFileSync('js/premium.js', 'utf8')).replace("'./premiumtex.js'", data(tex)).replace("'./premiumassets.js'", data(assets))).toString('base64'));
let n = 0; const pass = (name) => { n++; console.log('PASS ' + name); };

// ---- 1. Builder: chamfered boxes, cylinders and bars produce finite, consistent, AO-baked geometry
{
  const b = new Builder();
  b.set({ tint: [0.8, 0.7, 0.6], base: 0, aoH: 0.3, aoMin: 0.6 }).box(1, 0.5, 2, 1, 1, 1, 0.05).cyl(0, 0, 0, 1, 0.1, 0.08, 8, true).bar(0, 0, 2, 0, 0.5, 0.02, 6);
  const g = b.geometry(), P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, U = g.attributes.uv;
  assert.ok(P && N && C && U, 'position, normal, color and uv attributes');
  assert.equal(P.count % 3, 0); assert.equal(N.count, P.count); assert.equal(C.count, P.count); assert.equal(U.count, P.count);
  assert.ok(P.count > 100);
  for (let i = 0; i < P.count; i++) {
    for (const a of [P.getX(i), P.getY(i), P.getZ(i), U.getX(i), U.getY(i)]) assert.ok(Number.isFinite(a));
    const l = Math.hypot(N.getX(i), N.getY(i), N.getZ(i)); assert.ok(Math.abs(l - 1) < 1e-3, 'unit normals');
    for (const c of [C.getX(i), C.getY(i), C.getZ(i)]) assert.ok(c >= 0 && c <= 1.0001, 'baked color in range');
  }
  // contact AO: vertices at the base are darker than at the top of the box
  let lo = 1, hi = 0; for (let i = 0; i < P.count; i++) { if (P.getY(i) < 0.01) lo = Math.min(lo, C.getX(i)); if (P.getY(i) > 0.99) hi = Math.max(hi, C.getX(i)); }
  assert.ok(lo < hi, 'contact shading darkens the base');
  assert.equal(HIDDEN_LAYER, 1);
  pass('premium geometry builder: finite, unit-normal, AO-baked chamfered geometry');
}

// ---- 2. Presentation-layer isolation: premium modules never touch simulation, economy or saves
{
  const src = ['js/premium.js', 'js/premiumtex.js', 'js/premiumassets.js'].map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const imports = [...src.matchAll(/^import .* from '([^']+)';/gm)].map((m) => m[1]).sort();
  assert.deepEqual([...new Set(imports)], ['../vendor/jsm/loaders/GLTFLoader.js', './data.js', './premiumassets.js', './premiumtex.js', './vehiclegeometry.js', 'three'], 'premium imports only three, its loader, data constants, vehicle dimensions, its textures and its CC0 models');
  for (const bad of [/\.money\b/, /\bsim\.(step|tick|act|apply|load|save)\b/, /localStorage/, /tasks\.(push|splice)/, /\.cash\b/, /Math\.random/])
    assert.ok(!bad.test(src), 'premium source must not use ' + bad);
  const main = fs.readFileSync('js/main.js', 'utf8');
  assert.match(main, /import \{ installPremium \} from '\.\/premium\.js';/);
  assert.match(main, /try \{ installPremium\(game\.rend\); game\.rend\.premium\.setAngle\(readPrefs\(\)\.camAngle\); \} catch \(e\) \{/);
  // classic renderer methods stay intact and run first; premium only appends after them
  assert.match(src, /const out = orig\.apply\(this, a\); if \(this\.premium\) after\.call\(this, out, \.\.\.a\); return out;/);
  pass('premium presentation isolation: no simulation, economy, storage or randomness; classic methods run first');
}
// ---- 3. VA-01R2: the original black powder-coated fence is restored (posts, rails and mesh), never galvanized silver
{
  const src = fs.readFileSync('js/premium.js', 'utf8');
  assert.match(src, /chain: new THREE\.MeshStandardMaterial\(\{[^}]*color: 0x20272a \}\)/, 'chain-link mesh is near-black');
  assert.match(src, /fenceBlack: std\(\{ color: 0x20272a/, 'black fence hardware material');
  assert.match(src, /const posts = new THREE\.Mesh\(B\.geometry\(\), this\.m\.fenceBlack\)/, 'posts and rails use the black material');
  // Low quality may drop decoration, but never the black fence
  const aq = src.match(/applyQuality\(q\) \{[\s\S]*?\n  \}/); assert.ok(aq, 'Low-quality hook present');
  assert.doesNotMatch(aq[0], /chain|fence/i, 'Low quality keeps the black fence');
  pass('VA-01R2 black fencing: mesh, posts and rails near-black at every quality tier');
}
// ---- 4. VA-01R2 street-facing camera: one base angle drives rotation, saved cameras and tour settling
{
  const render = fs.readFileSync('js/render.js', 'utf8'), show = fs.readFileSync('js/showcase.js', 'utf8'), src = fs.readFileSync('js/premium.js', 'utf8');
  assert.match(render, /this\.azBase = Math\.PI \/ 4;/, 'classic default stays the 45° corner view');
  assert.match(render, /applyCamState\(c\) \{[^\n]*this\.azimuth = this\.targetAz = this\.azBase \+ c\.rot \* Math\.PI \/ 2;/, 'saved quarter turn applies on the chosen base');
  assert.match(render, /rotate\(dir\) \{ this\.rot = \(this\.rot \+ dir \+ 4\) % 4; this\.targetAz = this\.targetAz \+ dir \* Math\.PI \/ 2; \}/, 'rotation keeps 90° steps');
  assert.match(show, /const base = rend\.azBase \?\? BASE_AZ, kq = Math\.round\(\(rend\.azimuth - base\) \/ QUARTER\);/, 'tour settles on a quarter turn of the base');
  assert.equal((show.match(/rend\.baseElev \?\? 0\.72/g) || []).length, 2, 'tour returns to the chosen elevation');
  assert.match(src, /R\.azBase = this\.angle === 'corner' \? Math\.PI \/ 4 : 0;/, 'street-facing default with the corner option');
  // premium lens: perspective render camera framed to the classic ground footprint; picking stays a ray cast on R.camera
  assert.match(src, /R\.camera = this\.persp; this\.lens\(\);/, 'premium renders through the perspective lens');
  assert.match(src, /const f = R\.frustum \/ \(R\.zoom \|\| 1\), el = R\.camElev \?\? 0\.72, d = \(f \/ 2\) \/ Math\.tan/, 'lens keeps the classic visible height');
  assert.match(render, /rc\.setFromCamera\(ndc, this\.camera\);/, 'tap picking casts through the active camera');
  pass('VA-01R2 camera: base angle shared by rotation, saved cameras and tour; premium lens keeps picking and framing');
}
console.log(`ALL PASS: ${n} VA-01R1 premium groups`);
