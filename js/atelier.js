// The Atelier: architecture, landscape and light for the Premium Miniature. "Built, not decorated."
//
// Presentation only, layered on js/premium.js: it reads the simulation and renderer, writes neither, and uses no
// randomness. Every storage row is one continuous building with real openings, so a raised door shows real depth from
// above and at eye level. The same building is drawn in the overhead exterior view and on foot; the open-topped
// management floors, original black fencing, status colors, picking and camera rules are unchanged.
// Not importing this file restores the previous premium look in one step.
import { townKey } from './townview.js';
import * as THREE from 'three';
import { FLOOR_H, OFFICE_HOURS } from './data.js';
import { Builder, PremiumPresentation, STYLE, HIDDEN_LAYER } from './premium.js';
import { surface, fbm } from './premiumtex.js';
import { T, Frame, Quads, GLYPHS, NOISE, hash, clamp, smooth } from './atelierkit.js';
import { Cast } from './cast.js';
import * as land from './landscape.js';
import { buildShells } from './ateliershell.js';

export class Atelier extends PremiumPresentation {
  get refined() { return true; }
  get fullCast() { return true; }

  // ---------------------------------------------------------------- materials
  makeMaterials() {
    super.makeMaterials();
    this.U = { t: { value: 0 }, wind: { value: 0.5 }, snow: { value: 0 }, wet: { value: 0 } };
    const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, vertexColors: true, ...o });
    // Hand-laid brick under limewash: thin coats, softened arrises, a few bare faces.
    const bw = 32, bh = 11;
    const brick = surface(256, (x, y) => {
      const row = Math.floor(y / (256 / 23)), yy = y % (256 / 23), xx = (x + (row % 2) * bw / 2) % bw, j = Math.min(xx, bw - xx, yy, 256 / 23 - yy);
      return clamp((j - 0.4) / 1.7, 0, 1) * (0.72 + 0.28 * fbm(x / 5, y / 5, 51, 5, 2));
    }, (x, y, h) => {
      const row = Math.floor(y / (256 / 23)), col = Math.floor(((x + (row % 2) * bw / 2) % 256) / bw), k = hash(row * 31 + col * 7 + 3);
      const wash = 0.90 + 0.13 * fbm(x / 26, y / 40, 8, 9, 3) - (k > 0.88 ? 0.10 : 0) - (1 - h) * 0.13;
      return [246 * wash, 241 * wash, 231 * wash * (k > 0.88 ? 0.965 : 1)].map((v) => clamp(v, 0, 255));
    }, 2.2);
    for (const t of [brick.map, brick.normal]) t.repeat.setScalar(1 / 0.92);
    const batten = surface(128, (x) => { const p = x % 32; return p < 5 ? 1 : p < 6 || p > 31 ? 0.15 : 0.5; }, (x, y, h) => { const k = 0.86 + 0.12 * h + 0.05 * fbm(x / 3, y / 60, 40, 4, 2); return [244 * k, 242 * k, 236 * k]; }, 2.4);
    for (const t of [batten.map, batten.normal]) t.repeat.setScalar(1 / 0.62);
    this.lib = { brick, batten };
    Object.assign(this.m, {
      brick: std({ map: brick.map, normalMap: brick.normal, normalScale: new THREE.Vector2(0.75, 0.75), roughness: 0.93 }),
      batten: std({ map: batten.map, normalMap: batten.normal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.82 }),
      seam: std({ roughness: 0.44, metalness: 0.42 }),
      iron: std({ roughness: 0.5, metalness: 0.35 }),
      glow: std({ roughness: 0.35, emissive: 0xffd9a0, emissiveIntensity: 0.4 }),
      pane: std({ roughness: 0.07, metalness: 0.1, transparent: true, opacity: 0.30, depthWrite: false, envMapIntensity: 1.5, side: THREE.DoubleSide }),
      winlit: std({ roughness: 0.35, emissive: 0xffd9a0, emissiveIntensity: 0.1 }),
      dial: std({ roughness: 0.6, emissive: 0xffe2b4, emissiveIntensity: 0.05 }),
      hallglow: std({ roughness: 0.4, emissive: 0xfff0d8, emissiveIntensity: 1.5 }),
      sky: std({ roughness: 0.16, metalness: 0.25, envMapIntensity: 1.3 }),
      house: std({ roughness: 0.88 }),
      letter: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.6, map: this.letterAtlas(), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    });
    for (const k of ['brick', 'batten', 'seam', 'house', 'roofTop']) this.weather(this.m[k]);
    this.m.dial.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;'); }; // only the pale face glows, so the hands and hour marks stay readable
    this.siding(this.m.house);
  }
  letterAtlas() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.font = '700 84px "Avenir Next", "Segoe UI", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = 1024 / GLYPHS.length; for (let i = 0; i < GLYPHS.length; i++) { const m = g.measureText(GLYPHS[i]).width; g.save(); g.translate((i + 0.5) * w, 68); g.scale(Math.min(1, (w - 5) / m), 1); g.fillText(GLYPHS[i], 0, 0); g.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  // Settled snow and rain darkening on upward faces, driven by the renderer's own weather state.
  weather(mat, extra = null) {
    const U = this.U; mat.onBeforeCompile = (sh) => {
      sh.uniforms.atSnow = U.snow; sh.uniforms.atWet = U.wet;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAtP; varying vec3 vAtN;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n vec4 atP = vec4(transformed, 1.0); vec3 atNo = objectNormal;\n #ifdef USE_INSTANCING\n atP = instanceMatrix * atP; atNo = mat3(instanceMatrix) * atNo;\n #endif\n vAtP = (modelMatrix * atP).xyz; vAtN = normalize(mat3(modelMatrix) * atNo);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAtP; varying vec3 vAtN; uniform float atSnow, atWet;' + NOISE)
        .replace('#include <color_fragment>', `#include <color_fragment>\n${extra || ''}
          { float up = smoothstep(0.35, 0.75, vAtN.y); diffuseColor.rgb *= 1.0 - 0.16 * atWet * up;
            float cover = clamp(atSnow * 1.5 - 0.35 * atN(vAtP.xz * 2.3), 0.0, 1.0) * up; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.91, 0.95), cover); }`);
    };
    mat.customProgramCacheKey = () => 'atelier-weather' + (extra ? extra.length : 0); return mat;
  }
  // Neighbours: lap siding drawn in world space, fading before it can shimmer.
  siding(mat) {
    this.weather(mat, `{ float vert = 1.0 - smoothstep(0.3, 0.6, abs(vAtN.y)); float f = fwidth(vAtP.y) * 7.0; float s = fract(vAtP.y * 7.0);
      diffuseColor.rgb *= 1.0 - vert * atK(f * 1.6) * (0.20 * smoothstep(0.80, 0.99, s) - 0.05 * s); }`);
  }
  // Sway for foliage and turf. The anchor of each plant never moves.
  sway(mat, amp, key) {
    const U = this.U; mat.onBeforeCompile = (sh) => {
      sh.uniforms.atT = U.t; sh.uniforms.atWind = U.wind; sh.uniforms.atSnow = U.snow;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float atT, atWind; varying float vAtUp;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          { vec3 o = vec3(0.0); float k = 1.0; vAtUp = objectNormal.y;
            #ifdef USE_INSTANCING
              o = vec3(instanceMatrix[3]); k = 1.0 / max(0.05, length(vec3(instanceMatrix[0])));
            #endif
            float ph = o.x * 0.6 + o.z * 0.43, g = sin(atT * 1.1 + ph) + 0.5 * sin(atT * 2.7 + ph * 1.9 + position.x * 3.0);
            float h = ${key === 'turf' ? 'max(0.0, position.y)' : '0.5 + 0.5 * uv.y'};
            transformed.x += g * h * atWind * ${amp.toFixed(3)} * k; transformed.z += cos(atT * 0.9 + ph) * h * atWind * ${(amp * 0.6).toFixed(3)} * k; }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAtUp; uniform float atSnow;')
        .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;') // leaves are lit by their crown, whichever side faces us
        .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.89, 0.93), clamp(atSnow, 0.0, 1.0) * 0.75 * smoothstep(0.1, 0.7, vAtUp));');
    };
    mat.customProgramCacheKey = () => 'atelier-sway-' + key + amp; return mat;
  }

  // ---------------------------------------------------------------- ground
  patchGround() {
    const patch = (gm, field) => {
      const prev = gm.onBeforeCompile, U = this.U;
      gm.onBeforeCompile = (sh, r) => {
        if (prev && !field) prev(sh, r);
        sh.uniforms.atWet = U.wet; sh.uniforms.atSnow = U.snow; sh.uniforms.atLawn = (U.lawn ||= { value: new THREE.Vector3(0.5, 0.8, 0.3) });
        if (field) {
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMiniP;').replace('#include <project_vertex>', '#include <project_vertex>\n vMiniP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMiniP;');
        }
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float atWet, atSnow; uniform vec3 atLawn;' + NOISE)
          .replace('#include <map_fragment>', field ? `
            { vec2 q = vMiniP.xz; float px = max(fwidth(q.x), fwidth(q.y)); vec3 t = diffuseColor.rgb; t = mix(vec3(dot(t, vec3(0.2126, 0.7152, 0.0722))), t, 0.74) * vec3(1.05, 0.97, 1.0);
              diffuseColor.rgb = mix(atTurf(q, t, 0.0, px) * vec3(0.94, 0.93, 0.86), t, atSnow * 0.7); }` : `#include <map_fragment>
            { vec3 c = diffuseColor.rgb; vec2 q = vMiniP.xz; float px = max(fwidth(q.x), fwidth(q.y));
              float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
              float cool = smoothstep(0.001, 0.010, c.b - c.r) * (1.0 - smoothstep(0.2, 0.42, l));
              float g = max(smoothstep(0.002, 0.018, c.g - max(c.r, c.b)), 1.0 - smoothstep(0.055, 0.10, distance(normalize(c + 1e-4), atLawn))); // summer grass is golden, not green
              // Rolled asphalt: stone, binder, wheel polish and soft repairs. Neutral, never blue.
              float stone = mix(0.5, atH(floor(q * 58.0)), atK(px * 58.0)), mid = mix(0.5, atN(q * 21.0), atK(px * 21.0)), wear = atN(q * 0.55 + 4.0);
              vec3 tar = vec3(l * 1.05 + 0.020) * vec3(1.045, 1.0, 0.95); tar *= 0.80 + 0.24 * stone + 0.14 * mid + 0.24 * wear; tar *= 1.0 - 0.34 * atWet;
              c = mix(c, tar, cool * 0.96);
              float pale = (1.0 - cool) * (1.0 - g); c *= 1.0 - pale * (0.10 * (1.0 - mix(0.5, atN(q * 26.0), atK(px * 26.0))) + 0.10 * wear + 0.18 * atWet);
              vec3 lawn = atTurf(q, mix(vec3(0.345, 0.475, 0.315), c / max(l, 0.02) * vec3(0.42, 0.43, 0.46), 0.42) * clamp(l * 2.0, 0.72, 1.25), 1.0, px); // each region keeps its own grass
              diffuseColor.rgb = mix(c, lawn, g); }`)
          .replace('#include <roughnessmap_fragment>', field ? '#include <roughnessmap_fragment>' : `#include <roughnessmap_fragment>
            { float pud = smoothstep(0.55, 0.72, atN(vMiniP.xz * 0.8 + 11.0)); roughnessFactor = mix(roughnessFactor, mix(0.42, 0.10, pud), atWet * 0.85); }`);
      };
      const pk = gm.customProgramCacheKey?.bind(gm); gm.customProgramCacheKey = () => (field ? 'atelier-field' : (pk ? pk() : '') + '|atelier-ground'); gm.needsUpdate = true;
    };
    this.fieldMaterial = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }); patch(m, true); return m; };
    const R = this.r, gm = R.ground.material; patch(gm, false); gm.normalScale.set(0.16, 0.16); gm.normalMap.repeat.set(R.sim.s.W / 1.1, R.sim.s.H / 1.1); gm.roughnessMap.repeat.copy(gm.normalMap.repeat);
    const om = R.outer.material; om.map = null; om.normalMap = null; patch(om, true);
  }

  // ---------------------------------------------------------------- foliage
  // Leaf clusters on nested crowns with normals from the crown itself: soft, full volumes that light as one mass.
  foliage(size) {
    if (!this.leaves) {
      const c = document.createElement('canvas'); c.width = c.height = 256; const p = c.getContext('2d'); let seed = 97;
      const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
      for (let i = 0; i < 210; i++) {
        const a = rand() * 6.283, r = Math.pow(rand(), 0.62) * 104, x = 128 + r * Math.cos(a), y = 128 + r * Math.sin(a), l = Math.floor(120 + i * 0.42 + rand() * 46), an = a + (rand() - 0.5) * 1.6, s = 9 + rand() * 8;
        p.save(); p.translate(x, y); p.rotate(an); p.fillStyle = `rgb(${l},${l},${Math.floor(l * 0.86)})`; p.beginPath(); p.moveTo(-s, 0); p.quadraticCurveTo(0, -s * 0.62, s, 0); p.quadraticCurveTo(0, s * 0.62, -s, 0); p.fill();
        p.strokeStyle = 'rgba(40,46,20,.28)'; p.lineWidth = 1; p.beginPath(); p.moveTo(-s, 0); p.lineTo(s, 0); p.stroke(); p.restore();
      }
      this.leaves = new THREE.CanvasTexture(c); this.leaves.colorSpace = THREE.SRGBColorSpace; this.leaves.anisotropy = 4;
    }
    const big = size > 2, R0 = size * 0.5, xyz = [], nor = [], uv = [], n = big ? 46 : 20;
    for (let j = 0; j < n; j++) {
      const y = 1 - (j + 0.5) / n * (big ? 1.72 : 1.35), r = Math.sqrt(Math.max(0, 1 - y * y)), a = j * 2.39996;
      const N = new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)), jit = 0.74 + 0.26 * hash(j * 13 + 5), lobe = big ? 0.86 + 0.16 * Math.sin(a * 2.0 + y * 4.0) : 1;
      const C = N.clone().multiplyScalar(R0 * jit * lobe * 0.80); if (!big) C.y *= 0.82; else C.y *= 0.94;
      const F = N.clone().addScaledVector(new THREE.Vector3(hash(j) - 0.5, hash(j + 40) * 0.7, hash(j + 80) - 0.5), 0.75).normalize();
      const S = new THREE.Vector3(-F.z, 0, F.x).normalize(), V = new THREE.Vector3().crossVectors(F, S).negate(), k = R0 * (big ? 0.50 : 0.62) * (0.85 + 0.35 * hash(j * 7 + 1)), sp = hash(j * 3) * 6.283;
      const e1 = S.clone().multiplyScalar(Math.cos(sp)).addScaledVector(V, Math.sin(sp)).multiplyScalar(k), e2 = S.clone().multiplyScalar(-Math.sin(sp)).addScaledVector(V, Math.cos(sp)).multiplyScalar(k);
      for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
        const P = C.clone().addScaledVector(e1, p).addScaledVector(e2, q); xyz.push(P.x, P.y, P.z);
        const M = P.clone().normalize().multiplyScalar(0.8).add(new THREE.Vector3(0, 0.42, 0)).normalize(); nor.push(M.x, M.y, M.z); uv.push(0.5 + 0.5 * p, 0.5 + 0.5 * q);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
  }
  leafMaterial(key = 'leaf', opts = {}) {
    this.leafMats ||= new Map();
    if (!this.leafMats.has(key)) this.leafMats.set(key, this.sway(new THREE.MeshLambertMaterial({ map: this.leaves, alphaTest: 0.42, side: THREE.DoubleSide, ...opts }), 0.035, 'leaf'));
    return this.leafMats.get(key);
  }
  ensureFoliage() { if (this.crownGeo) return; this.crownGeo = this.foliage(2.35); this.bushGeo = this.foliage(1.35); }
  // Instanced foliage: list of [x, y, z, sx, sy, sz, [h, s, l]].
  leafBatch(list, geo, cast = true) {
    this.ensureFoliage(); const mesh = new THREE.InstancedMesh(geo === 'crown' ? this.crownGeo : this.bushGeo, this.leafMaterial(geo === 'crown' ? 'leaf' : 'bush'), list.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
    list.forEach(([x, y, z, a, b, d, col], i) => { mesh.setMatrixAt(i, m.compose(v.set(x, y, z), q.setFromEuler(e.set(0, hash(i * 7 + Math.round(x * 13)) * 6.283, 0)), s.set(a, b, d))); mesh.setColorAt(i, c.setHSL(...col)); });
    mesh.castShadow = cast; mesh.receiveShadow = true; mesh.userData.keepGeo = true; mesh.userData.foliage = true; return mesh;
  }
  // Seasonal leaf colour from the renderer's own foliage material.
  leafHsl(k, base = 0.265) { return [base + (k - 0.5) * 0.05, 0.40 + 0.14 * hash(Math.round(k * 997)), 0.40 + 0.16 * k]; }

  // ---------------------------------------------------------------- shared construction
  // A wall of length L and height H with real openings [{u, w, y0, y1}], sorted along u.
  wall(b, F, u0, u1, H, openings, v, t, tint, base = 0) {
    b.set({ tint, base: F.base, aoH: 0.42, aoMin: 0.62 }); let at = u0;
    const put = (a, c, y0, y1) => F.box(b, (a + c) / 2, v, (y0 + y1) / 2, c - a, y1 - y0, t, 0);
    for (const o of [...openings].sort((a, c) => a.u - c.u)) { const a = o.u - o.w / 2, c = o.u + o.w / 2; if (a > at) put(at, a, base, H); if (o.y0 > base) put(a, c, base, o.y0); if (o.y1 < H) put(a, c, o.y1, H); at = c; }
    if (at < u1) put(at, u1, base, H);
  }
  // Deep-set window: bronze frame, mullions, sill and a pane.
  window(B, F, { u, w, y0, y1 }, v, mull = 1, paneKind = 'pane', tint = [0.55, 0.70, 0.74]) {
    const H = y1 - y0, y = (y0 + y1) / 2, I = B('iron').set({ tint: T.bronze, base: F.base - 1 }), k = 0.028;
    for (const s of [-1, 1]) F.box(I, u + s * (w / 2 - k / 2), v, y, k, H, 0.07); for (const s of [-1, 1]) F.box(I, u, v, y + s * (H / 2 - k / 2), w, k, 0.07);
    for (let i = 1; i <= mull; i++) F.box(I, u - w / 2 + w * i / (mull + 1), v, y, 0.018, H, 0.05);
    F.box(B('stucco').set({ tint: T.stone, base: F.base - 1 }), u, v + 0.045, y0 - 0.018, w + 0.09, 0.036, 0.13);
    if (paneKind) F.quad(B(paneKind).set({ tint, aoMin: 1 }), [u - w / 2, v - 0.005, y0], [u + w / 2, v - 0.005, y0], [u + w / 2, v - 0.005, y1], [u - w / 2, v - 0.005, y1], [0, 1, 0]);
  }
  // Standing-seam gable. Ridge runs along u at mid-depth; eaves overhang by `ev`, verges by `eu`.
  gable(B, F, L, D, y, rise, { ev = 0.26, eu = 0.12, tint = T.teal, pitch = 0.24, soffit = true } = {}) {
    const half = D / 2, k = rise / half, th = 0.045, S = B('seam'), z0 = ev, zr = -half, ye = y - k * ev, a = -L / 2 - eu, c = L / 2 + eu, nl = Math.hypot(1, k);
    for (const s of [1, -1]) {
      const V = (v) => s > 0 ? v : -D - v, N = [0, s * k / nl, 1 / nl], up = (v) => y + th + k * -v; // v from +ev (eave) to -half (ridge)
      S.set({ tint, aoMin: 1 }); F.quad(S, [a, V(z0), up(z0)], [c, V(z0), up(z0)], [c, V(zr), up(zr)], [a, V(zr), up(zr)], N);
      const n = Math.max(2, Math.round((c - a) / pitch)), hh = 0.026, w = 0.017;
      for (let i = 0; i <= n; i++) { // folded seams: lit lip, shaded return
        const u = a + (c - a) * i / n;
        S.set({ tint: tint.map((x) => x * 1.35 + 0.012), aoMin: 1 }); F.quad(S, [u - w / 2, V(z0), up(z0) + hh], [u + w / 2, V(z0), up(z0) + hh], [u + w / 2, V(zr), up(zr) + hh], [u - w / 2, V(zr), up(zr) + hh], N);
        S.set({ tint: tint.map((x) => x * 0.6), aoMin: 1 }); for (const e of [-1, 1]) F.quad(S, [u + e * w / 2, V(z0), up(z0)], [u + e * w / 2, V(zr), up(zr)], [u + e * w / 2, V(zr), up(zr) + hh], [u + e * w / 2, V(z0), up(z0) + hh], [e, 0, 0]);
      }
      const I = B('iron').set({ tint: T.bronze, aoMin: 1 }); F.box(I, 0, V(z0 + 0.006), ye - 0.018, c - a, 0.10, 0.022);
      if (soffit) F.quad(B('wood').set({ tint: T.timber, aoMin: 1 }), [a, V(z0), ye - 0.03], [c, V(z0), ye - 0.03], [c, V(-0.02), ye - 0.03], [a, V(-0.02), ye - 0.03], [0, 0, -1]);
      for (const e of [-1, 1]) { // barge boards follow the pitch
        const u = e < 0 ? a : c; I.set({ tint: T.bronze, aoMin: 1 });
        F.quad(I, [u, V(z0), up(z0) + 0.03], [u, V(zr), up(zr) + 0.03], [u, V(zr), up(zr) - 0.10], [u, V(z0), up(z0) - 0.10], [e, 0, 0]);
        F.quad(I, [u, V(z0), up(z0) - 0.10], [u, V(zr), up(zr) - 0.10], [u - e * 0.05, V(zr), up(zr) - 0.10], [u - e * 0.05, V(z0), up(z0) - 0.10], [0, 0, -1]);
      }
      B('galv').set({ tint: T.galv, aoMin: 1 }); { const p = F.pt(a, V(z0 + 0.045), ye + 0.012), q = F.pt(c, V(z0 + 0.045), ye + 0.012); B('galv').bar(p[0], p[2], q[0], q[2], p[1], 0.032, 6); }
    }
    S.set({ tint: tint.map((x) => x * 1.2), aoMin: 1 }); F.box(S, 0, zr, y + th + rise + 0.012, c - a, 0.034, 0.15);
    return { ye, top: y + th + rise, roofY: (v) => y + th + k * -v };
  }
  gableEnd(B, F, e, L, D, y, rise, kind, tint) { // triangular infill at end e = ±1
    const u = e * (L / 2), b = B(kind).set({ tint, base: F.base - 2 }); F.tri(b, [u, 0, y], [u, -D, y], [u, -D / 2, y + rise], [e, 0, 0]);
  }
  text(Q, F, str, u, v, y, h, tint, n = [0, 1, 0]) {
    const w = h * 0.5, along = -1; let x = u + str.length * w / 2; // seen from outside, left to right runs against u
    for (const ch of str) { const i = GLYPHS.indexOf(ch); if (i >= 0) { const g = 1 / GLYPHS.length;
      const A = x, Bx = x + along * w; Q.add([F.pt(A, v, y - h / 2), F.pt(Bx, v, y - h / 2), F.pt(Bx, v, y + h / 2), F.pt(A, v, y + h / 2)], [i * g, 0, (i + 1) * g, 1], tint, F.n(...n)); } x += along * w; }
  }

  // ---------------------------------------------------------------- roll-up doors
  slatColor(c, enamel, j, D, t, band) { // one honest enamel colour; only the state strip above the lift bar differs
    c.copy(enamel).multiplyScalar(0.80 + 0.26 * Math.sin(t * Math.PI)); if (j === 1) c.setHex(band).multiplyScalar(0.92); if (j === 0) c.multiplyScalar(0.62);
  }
  barGeometry() { return new Builder(true).box(0, 0, 0, 1, 0.034, 0.03, 0.005).box(0, 0.062, 0.03, 0.10, 0.014, 0.022, 0).box(-0.04, 0.05, 0.022, 0.012, 0.036, 0.02, 0).box(0.04, 0.05, 0.022, 0.012, 0.036, 0.02, 0).box(0.42, 0.30, 0.022, 0.055, 0.05, 0.014, 0).box(0.42, 0.30, 0.034, 0.02, 0.02, 0.016, 0).geometry(); }
  buildDoorFrames() {
    const Q = new Map();
    for (const { A, o, hd, w, along } of this.doorList().list) {
      A.mesh.traverse((c) => c.layers.set(HIDDEN_LAYER));
      const f = o.f || 0, B = this.floorBuilders(f), base = f * FLOOR_H, d = o.dir, F = new Frame(o.x + o.w / 2 + d[0] * o.w / 2, o.y + o.h / 2 + d[1] * o.h / 2, d, base), drive = o.access === 'drive';
      const I = B('iron').set({ tint: T.bronze, base: base - 1 });
      for (const s of [-1, 1]) { F.box(I, s * (w / 2 + 0.018), 0.02, hd / 2, 0.036, hd, 0.055); F.box(B('galv').set({ tint: T.galv, base }), s * (w / 2 - 0.004), 0.024, hd / 2, 0.012, hd, 0.03); }
      F.box(I.set({ tint: T.bronze, base: base - 1 }), 0, 0.026, hd + 0.03, w + 0.072, 0.06, 0.075, 0.004);
      F.box(B('slab').set({ tint: [0.74, 0.72, 0.67], base }), 0, 0.045, 0.010, w + 0.10, 0.020, 0.13); F.box(B('galv').set({ tint: T.galv, base }), 0, 0.012, 0.022, w, 0.008, 0.03);
      // Enamel number plate, set by hand on the header in the property's own colour.
      const num = String(o.num ?? ''), pw = Math.max(0.24, 0.072 * num.length + 0.07), y = hd + (drive ? 0.145 : 0.085), pv = drive ? 0.058 : 0.07, tint = this.palette(f);
      F.box(B('gloss').set({ tint: T.cream, base: base - 2 }), 0, pv, y, pw, 0.134, 0.014); F.box(B('gloss').set({ tint, base: base - 2 }), 0, pv + 0.004, y, pw - 0.018, 0.116, 0.014);
      if (!Q.has(f)) Q.set(f, new Quads()); this.text(Q.get(f), F, num, 0, pv + 0.013, y - 0.003, 0.118, [0.95, 0.91, 0.80]);
      if (!drive) { // corridor doors: ribbon light, painted kick panel and a floor-coded pier
        F.box(B('glow').set({ tint: T.lamp, aoMin: 1 }), 0, 0.05, hd + 0.012, w * 0.7, 0.014, 0.03); const pier = (along - w) / 2 - 0.036;
        for (const s of [-1, 1]) if (pier > 0.015) F.box(B('paint').set({ tint, base }), s * (along / 2 - pier / 2), 0.012, 0.16, pier, 0.32, 0.024);
      }
    }
    for (const g of this.numberMeshes || []) { this.group.remove(g); g.geometry.dispose(); this.extra = this.extra.filter((x) => x !== g); }
    this.numberMeshes = [...Q].map(([f, q]) => { const m = new THREE.Mesh(q.geometry(), this.m.letter); m.userData.f = f; m.renderOrder = 3; this.group.add(m); this.extra.push(m); return m; });
  }

  // ---------------------------------------------------------------- storage rows
  runs() {
    const R = this.r, s = R.sim.s, D = R.sim.D, rows = new Map();
    for (const o of Object.values(s.objects)) {
      if (o.type !== 'unit' || o.cstate === 'construction' || !o.dir || D.shellAt[o.y * s.W + o.x]) continue;
      const d = o.dir, line = d[0] ? (d[0] > 0 ? o.x + o.w : o.x) : (d[1] > 0 ? o.y + o.h : o.y), key = [o.f || 0, d[0], d[1], line, d[0] ? o.w : o.h, o.access].join('|');
      if (!rows.has(key)) rows.set(key, []); rows.get(key).push(o);
    }
    const out = [];
    for (const list of rows.values()) {
      const at = (o) => o.dir[0] ? o.y : o.x, len = (o) => o.dir[0] ? o.h : o.w; list.sort((a, b) => at(a) - at(b)); let run = null;
      for (const o of list) { if (run && Math.abs(run.end - at(o)) < 1e-6) { run.units.push(o); run.end += len(o); } else out.push(run = { units: [o], start: at(o), end: at(o) + len(o), d: o.dir }); }
    }
    return out.sort((a, b) => (a.units[0].num || 0) - (b.units[0].num || 0));
  }
  bin(target) { const b = {}; const B = (k) => (b[k] ||= new Builder(true)); B.close = () => { for (const [k, q] of Object.entries(b)) if (!q.empty()) { const m = new THREE.Mesh(q.geometry(), this.m[k]); m.castShadow = !['pane', 'glow', 'winlit', 'hallglow', 'lamp', 'slab', 'liner', 'galv'].includes(k); m.receiveShadow = k !== 'glow'; m.userData.premiumKind = k; if (k === 'pane') m.renderOrder = 6; target.add(m); } }; return B; }
  buildExtRows() {
    const R = this.r, g = new THREE.Group(); g.userData.extRows = true; g.visible = false; this.rowMeshes = []; this.officeSkins = [];
    const runs = this.runs(); let letter = 0;
    for (const run of runs) {
      const rg = new THREE.Group(); rg.userData.units = new Set(run.units.map((u) => u.id)); const B = this.bin(rg), Q = new Quads();
      this.row(B, Q, run, runs.length > 1 && run.units.length > 1 ? 'ABCDEFGHJKLMN'[letter++ % 13] : ''); B.close();
      if (Q.i.length) { const m = new THREE.Mesh(Q.geometry(), this.m.letter); m.renderOrder = 3; rg.add(m); }
      g.add(rg); this.rowMeshes.push(rg);
    }
    for (const o of R.sim.objs('office')) { if (o.cstate === 'construction') continue; const rg = this.office(o); g.add(rg); this.rowMeshes.push(rg); }
    // Status strips rest on the new eaves instead of floating at the old roofline.
    for (const a of R.anim) if (a.k === 'unitStatus' && a.o.access === 'drive' && !R.sim.D.shellAt[a.o.y * R.sim.s.W + a.o.x]) { const p = a.mesh.userData.atBase ||= a.mesh.position.clone(), o = a.o; a.mesh.position.set(p.x + o.dir[0] * 0.10, p.y + 0.035, p.z + o.dir[1] * 0.10); }
    this.group.add(g); this.extRows = g;
  }
  row(B, Q, run, letter) {
    const u0 = run.units[0], d = run.d, f = u0.f || 0, drive = u0.access === 'drive', H = drive ? 1.25 : 1.05, L = run.end - run.start, D = d[0] ? u0.w : u0.h, mid = (run.start + run.end) / 2;
    const F = new Frame(d[0] ? (d[0] > 0 ? u0.x + u0.w : u0.x) : mid, d[0] ? mid : (d[1] > 0 ? u0.y + u0.h : u0.y), d, f * FLOOR_H), S = Math.sign(F.sx + F.sz), hd = H * 0.74, top = H + 0.10, tint = this.palette(f);
    const bay = run.units.map((o) => { const len = d[0] ? o.h : o.w; return { o, len, u: ((d[0] ? o.y : o.x) + len / 2 - mid) * S, w: len * 0.78 }; }).sort((a, b) => a.u - b.u), t = 0.05;
    // Front: masonry piers carry a continuous bronze-edged beam; doors sit well back in the shadow between them.
    this.wall(B('brick'), F, -L / 2, L / 2, top, bay.map((q) => ({ u: q.u, w: q.w + 0.072, y0: 0, y1: hd + 0.055 })), 0.018, 0.076, T.lime);
    for (let i = 0; i <= bay.length; i++) {
      const u = i === 0 ? -L / 2 : i === bay.length ? L / 2 : (bay[i - 1].u + bay[i - 1].len / 2), left = i ? bay[i - 1].len * 0.11 : 0, right = i < bay.length ? bay[i].len * 0.11 : 0, w = Math.max(0.06, left + right - 0.075), c = u + (right - left) / 2;
      F.box(B('stucco').set({ tint: T.stone, base: F.base, aoH: 0.2, aoMin: 0.7 }), c, 0.055, 0.13, w + 0.03, 0.26, 0.08, 0.008); F.box(B('brick').set({ tint: T.lime, base: F.base }), c, 0.052, 0.26 + (top - 0.26) / 2, w, top - 0.26, 0.05);
      if (drive && (i % 2 === 0 || bay.length < 3)) { // up-and-down sconce on alternate piers
        F.box(B('iron').set({ tint: T.bronze, aoMin: 1 }), c, 0.10, hd - 0.07, 0.05, 0.15, 0.045, 0.006); for (const s of [-1, 1]) F.box(B('glow').set({ tint: T.lamp, aoMin: 1 }), c, 0.10, hd - 0.07 + s * 0.079, 0.036, 0.008, 0.032, 0, true);
      }
    }
    F.box(B('iron').set({ tint: T.bronze, aoMin: 1 }), 0, 0.062, hd + 0.058, L, 0.022, 0.10); F.box(B('paint').set({ tint, aoMin: 1 }), 0, 0.060, H + 0.035, L + 0.02, 0.055, 0.022);
    // Back and ends: pilasters set the rhythm, with a high ribbon of glass that glows after dark.
    const BF = new Frame(...[0, 2].map((k) => F.pt(0, -D, 0)[k]), [-d[0], -d[1]], F.base), n = Math.max(1, Math.round(L / 2)), step = L / n, wins = [];
    for (let i = 0; i < n; i++) wins.push({ u: -L / 2 + (i + 0.5) * step, w: Math.min(1.25, step - 0.56), y0: 0.86, y1: 1.10 });
    const backWins = drive ? wins : []; this.wall(B('brick'), BF, -L / 2, L / 2, top, backWins, 0.018, t, T.lime);
    for (const q of backWins) { this.window(B, BF, q, 0.030, 2, 'winlit', [0.30, 0.36, 0.36]); BF.box(B('brick').set({ tint: T.limeLow, base: F.base }), q.u, 0.040, 0.46, q.w + 0.06, 0.44, 0.012); }
    for (let i = 0; i <= n; i++) { const u = clamp(-L / 2 + i * step, -L / 2 + 0.09, L / 2 - 0.09); BF.box(B('brick').set({ tint: T.lime, base: F.base }), u, 0.055, top / 2, 0.20, top, 0.05); BF.box(B('stucco').set({ tint: T.stone, base: F.base - 1 }), u, 0.058, top - 0.05, 0.25, 0.05, 0.09); }
    for (const [fr, len] of [[BF, L]]) fr.box(B('stucco').set({ tint: T.stone, base: F.base, aoH: 0.2, aoMin: 0.72 }), 0, 0.045, 0.085, len + 0.06, 0.17, 0.085, 0.01);
    const rise = Math.min(0.56, D * 0.235), roof = this.gable(B, F, L, D, top, rise, { ev: drive ? 0.25 : 0.14, tint: T.teal });
    for (const e of [-1, 1]) {
      const p = F.pt(e * L / 2, -D / 2, 0), E = new Frame(p[0], p[2], [F.sx * e, F.sz * e], F.base);
      this.wall(B('brick'), E, -D / 2, D / 2, top, [], 0.018, t, T.lime); E.box(B('stucco').set({ tint: T.stone, base: F.base, aoH: 0.2, aoMin: 0.72 }), 0, 0.045, 0.085, D + 0.06, 0.17, 0.085, 0.01);
      for (const s of [-1, 1]) E.box(B('brick').set({ tint: T.lime, base: F.base }), s * (D / 2 - 0.075), 0.052, top / 2, 0.17, top, 0.05);
      E.box(B('stucco').set({ tint: T.stone, base: F.base - 1 }), 0, 0.045, top - 0.005, D + 0.05, 0.045, 0.09);
      E.tri(B('batten').set({ tint: T.cream, base: -9 }), [-D / 2, 0.036, top], [D / 2, 0.036, top], [0, 0.036, top + rise + 0.03], [0, 1, 0]);
      for (let k = 0; k < 4; k++) E.box(B('iron').set({ tint: T.bronze, aoMin: 1 }), 0, 0.05, top + 0.10 + k * 0.042, Math.min(0.42, D * 0.2) * (1 - k * 0.16), 0.02, 0.03);
      if (letter && D > 1.4) this.text(Q, E, letter, 0, 0.052, 0.72, 0.66, tint.map((x) => x * 0.9 + 0.01));
      const top2 = F.base + roof.ye; B('galv').set({ tint: T.galv, base: F.base, aoMin: 0.8 }); { const r = E.pt((e > 0 ? 1 : -1) * -(D / 2 - 0.02), 0.10, 0); B('galv').cyl(r[0], r[2], F.base + 0.05, top2, 0.024, 0.024, 7, false); }
    }
    if (drive) for (const [i, q] of bay.entries()) if (q.len > 1 ? true : i % 3 === 1) { // flush rooflights let the row breathe from above
      const k = rise / (D / 2), a = -D * 0.15, c = -D * 0.36, y = (v) => roof.roofY(v) + 0.034, w = Math.min(0.62, q.len * 0.5), N = [0, k, 1];
      F.quad(B('iron').set({ tint: T.bronze, aoMin: 1 }), [q.u - w / 2 - 0.03, a + 0.03, y(a + 0.03)], [q.u + w / 2 + 0.03, a + 0.03, y(a + 0.03)], [q.u + w / 2 + 0.03, c - 0.03, y(c - 0.03)], [q.u - w / 2 - 0.03, c - 0.03, y(c - 0.03)], N);
      F.quad(B('sky').set({ tint: [0.20, 0.34, 0.40], aoMin: 1 }), [q.u - w / 2, a, y(a) + 0.008], [q.u + w / 2, a, y(a) + 0.008], [q.u + w / 2, c, y(c) + 0.008], [q.u - w / 2, c, y(c) + 0.008], N);
    }
  }

  // ---------------------------------------------------------------- the rental office
  office(o) {
    const rg = new THREE.Group(); rg.userData.units = new Set([o.id]); rg.userData.officeRow = true; const B = this.bin(rg), H = 2.10, tint = this.palette(), d = o.door.dir, cx = o.x + o.w / 2, cz = o.y + o.h / 2;
    const faces = [[0, 1], [0, -1], [1, 0], [-1, 0]].map((n) => ({ n, F: new Frame(cx + n[0] * o.w / 2, cz + n[1] * o.h / 2, n), L: n[0] ? o.h : o.w }));
    for (const { n, F, L } of faces) {
      const entry = n[0] === d[0] && n[1] === d[1], staff = o.staffDoor && n[0] === o.staffDoor.dir[0] && n[1] === o.staffDoor.dir[1], street = n[1] === 1, op = [], at = (c) => (c.x + 0.5 - F.cx) * F.sx + (c.y + 0.5 - F.cz) * F.sz, inner = L / 2 - 0.30;
      const door = entry ? at(o.door) : staff ? at(o.staffDoor) : null; if (door != null) op.push({ u: door, w: entry ? 0.92 : 0.74, y0: 0, y1: 1.24, door: true });
      const fill = (a, c, tall) => { const span = c - a, k = Math.max(1, Math.round(span / 1.15)); if (span < 0.45) return; for (let i = 0; i < k; i++) { const w = span / k - 0.12; op.push({ u: a + (i + 0.5) * span / k, w, y0: tall ? 0.36 : 0.74, y1: 1.24 }); } };
      const tall = entry || street; if (door != null) { fill(-inner, door - 0.60, tall); fill(door + 0.60, inner, tall); } else fill(-inner, inner, tall);
      this.wall(B('brick'), F, -L / 2 - 0.03, L / 2 + 0.03, H, op, 0.022, 0.085, T.lime);
      for (const s of [-1, 1]) { F.box(B('brick').set({ tint: T.brick }), s * (L / 2 - 0.10), 0.075, 0.66, 0.30, 1.32, 0.09); F.box(B('stucco').set({ tint: T.stone, base: -2 }), s * (L / 2 - 0.10), 0.080, 1.345, 0.36, 0.05, 0.13); }
      const plinth = (a, c) => { if (c - a > 0.05) F.box(B('stucco').set({ tint: T.stone, aoH: 0.2, aoMin: 0.7 }), (a + c) / 2, 0.062, 0.10, c - a, 0.20, 0.10, 0.01); };
      if (door != null) { const w = entry ? 0.47 : 0.38; plinth(-L / 2 - 0.07, door - w); plinth(door + w, L / 2 + 0.07); } else plinth(-L / 2 - 0.07, L / 2 + 0.07);
      for (const q of op) if (!q.door) this.window(B, F, q, 0.012, q.w > 0.8 ? 2 : 1, entry ? 'pane' : null);
      if (!entry) for (const q of op) if (!q.door) this.vitrine(rg, F, q);
      if (door != null) { // glazed leaf in a timber portal
        const w = entry ? 0.92 : 0.74; for (const s of [-1, 1]) F.box(B('wood').set({ tint: T.timber }), door + s * (w / 2 + 0.03), 0.075, 0.64, 0.075, 1.28, 0.13); F.box(B('wood').set({ tint: T.timber, base: -2 }), door, 0.075, 1.275, w + 0.135, 0.07, 0.13);
        F.box(B('slab').set({ tint: [0.72, 0.70, 0.66] }), door, 0.17, 0.014, w + 0.26, 0.028, 0.36);
        if (entry) rg.userData.leaf = this.doorLeaf(rg, F, door, w, o); else { F.box(B('iron').set({ tint: tint.map((x) => x * 0.8) }), door, 0.030, 0.62, w - 0.02, 1.22, 0.03); F.box(B('galv').set({ tint: T.galv }), door + w * 0.36, 0.055, 0.60, 0.02, 0.10, 0.03); }
      }
      if (tall) { // cantilevered canopy, tie rods, warm underside
        const c = 0, w = L - 0.10, out = 0.52; F.box(B('iron').set({ tint: T.bronze, aoMin: 1 }), c, 0.06 + out / 2, 1.395, w, 0.05, out); F.box(B('paint').set({ tint, aoMin: 1 }), c, 0.066 + out, 1.395, w + 0.015, 0.075, 0.018);
        F.quad(B('wood').set({ tint: T.timber, aoMin: 1 }), [-w / 2, 0.07, 1.366], [w / 2, 0.07, 1.366], [w / 2, 0.05 + out, 1.366], [-w / 2, 0.05 + out, 1.366], [0, 0, -1]);
        const k = Math.max(2, Math.round(w / 1.1)); for (let i = 0; i < k; i++) F.box(B('glow').set({ tint: T.lamp, aoMin: 1 }), -w / 2 + (i + 0.5) * w / k, 0.34, 1.361, 0.10, 0.008, 0.10, 0, true);
        // sign board: painted timber with the property's name
        const bw = Math.min(L - 0.30, 2.30), h = bw * 0.1953; F.box(B('wood').set({ tint: [0.30, 0.19, 0.115], aoMin: 1 }), 0, 0.09, 1.445 + h / 2 + 0.02, bw + 0.07, h + 0.05, 0.05); const sign = new THREE.Mesh(new THREE.PlaneGeometry(bw, h), this.brandMaterial()); const p = F.pt(0, 0.119, 1.445 + h / 2 + 0.02); sign.position.set(...p); sign.rotation.y = Math.atan2(n[0], n[1]); rg.add(sign);
      }
    }
    // Front gable to the street, deep eaves, a timber truss and a small clock lantern on the ridge.
    const F = new Frame(o.x + o.w, cz, [1, 0]), rise = Math.min(1.25, o.w * 0.27), top = H + 0.02, roof = this.gable(B, F, o.h, o.w, top, rise, { ev: 0.30, eu: 0.30, tint: T.teal });
    for (const e of [-1, 1]) {
      const fz = F.sz * e, E = new Frame(cx, cz + fz * o.h / 2, [0, fz]);
      E.tri(B('batten').set({ tint: T.cream, base: -9 }), [-o.w / 2, 0.05, top], [o.w / 2, 0.05, top], [0, 0.05, top + rise + 0.02], [0, 1, 0]); E.box(B('wood').set({ tint: T.timber, base: -3 }), 0, 0.27, top + 0.05, o.w + 0.24, 0.09, 0.07); E.box(B('wood').set({ tint: T.timber, base: -3 }), 0, 0.27, top + rise * 0.45, 0.085, rise * 0.86, 0.065);
      for (const s of [-1, 1]) { const a = [s * o.w * 0.27, 0.30, top + 0.09], c = [s * 0.05, 0.30, top + rise * 0.62], w = 0.045; E.quad(B('wood').set({ tint: T.timber, base: -3 }), [a[0] - w, a[1], a[2]], [a[0] + w, a[1], a[2]], [c[0] + w, c[1], c[2]], [c[0] - w, c[1], c[2]], [0, 1, 0]); }
      if (rise > 0.8) this.window(B, E, { u: 0, w: 0.46, y0: top + 0.16, y1: top + 0.46 }, 0.065, 1, 'winlit', [0.34, 0.40, 0.40]);
    }
    if (Math.min(o.w, o.h) > 2.4) this.lantern(rg, B, cx, cz, top + rise, tint);
    B.close(); this.officeSkins.push({ o, rg }); return rg;
  }
  vitrine(rg, F, { u, w, y0, y1 }) { // side windows look onto the painted shop interior
    if (!this.windowMat) this.shopWindow(new THREE.Group(), 1);
    const g = new THREE.PlaneGeometry(w, y1 - y0), uv = g.attributes.uv, a = 0.5 + 0.5 * Math.sin(u * 2.1 + F.cx), k = 0.36; for (let i = 0; i < uv.count; i++) uv.setX(i, clamp(a * (1 - k) + uv.getX(i) * k, 0, 1));
    const m = new THREE.Mesh(g, this.windowMat), p = F.pt(u, 0.004, (y0 + y1) / 2); m.position.set(...p); m.rotation.y = Math.atan2(F.dx, F.dz); rg.add(m);
  }
  doorLeaf(rg, F, u, w, o) { // the glazed entrance leaf slides aside for whoever is really there
    const b = {}, B = (k) => (b[k] ||= new Builder(true)), g = new THREE.Group(), I = B('iron').set({ tint: T.bronze, base: -2 }), H = 1.22;
    for (const s of [-1, 1]) I.box(s * (w / 2 - 0.03), H / 2, 0, 0.06, H, 0.035, 0); for (const y of [0.05, H - 0.04, 0.52]) I.box(0, y, 0, w, y === 0.52 ? 0.035 : 0.08, 0.035, 0); B('galv').set({ tint: T.galv, base: -2 }).box(-w / 2 + 0.10, 0.58, 0.035, 0.018, 0.32, 0.02, 0);
    B('pane').set({ tint: [0.55, 0.70, 0.74], aoMin: 1 }).quad([-w / 2, 0.05, 0], [w / 2, 0.05, 0], [w / 2, H, 0], [-w / 2, H, 0], [0, 0, 1]);
    for (const [k, q] of Object.entries(b)) { const m = new THREE.Mesh(q.geometry(), this.m[k]); if (k === 'pane') m.renderOrder = 6; g.add(m); }
    const p = F.pt(u, 0.012, 0.01); g.position.set(...p); g.rotation.y = Math.atan2(F.dx, F.dz); rg.add(g); return { g, home: g.position.clone(), side: [F.sx, F.sz], w, open: 0, x: o.door.x + 0.5, z: o.door.y + 0.5 };
  }
  lantern(rg, B, x, z, y, tint) {
    const F = new Frame(x, z, [0, 1]), s = 0.80, h = 0.74; F.box(B('seam').set({ tint: T.teal, aoMin: 1 }), 0, 0, y + 0.02, s + 0.16, 0.40, s + 0.16); F.box(B('brick').set({ tint: T.cream, base: -9 }), 0, 0, y + 0.22 + h / 2, s, h, s);
    for (const a of [-1, 1]) for (const c of [-1, 1]) F.box(B('wood').set({ tint: T.timber, base: -9 }), a * s / 2, c * s / 2, y + 0.22 + h / 2, 0.075, h, 0.075); F.box(B('iron').set({ tint: T.bronze, aoMin: 1 }), 0, 0, y + 0.24 + h, s + 0.24, 0.05, s + 0.24);
    const e = s / 2 + 0.17, y0 = y + 0.265 + h, P = [x, y0 + 0.44, z]; for (const [a, c] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) B('seam').set({ tint: T.tealLit, aoMin: 1 }).tri(P, [x + a * e - c * e, y0, z + c * e - a * e], [x + a * e + c * e, y0, z + c * e + a * e], [a * 0.62, 0.78, c * 0.62]);
    B('galv').set({ tint: T.galv, aoMin: 1 }).cyl(x, z, y0 + 0.40, y0 + 0.68, 0.014, 0.008, 6); B('paint').set({ tint, aoMin: 1 }).box(x + 0.07, y0 + 0.62, z, 0.13, 0.055, 0.012, 0);
    for (const n of [[0, 1], [1, 0], [-1, 0]]) { // each dial keeps the property's own clock time
      const g = new THREE.Group(), b = new Builder(true), r = 0.285; b.set({ tint: T.bronze, aoMin: 1 }); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.2832, c = (i + 1) / 32 * 6.2832; b.tri([0, 0, 0], [Math.cos(a) * (r + 0.035), Math.sin(a) * (r + 0.035), 0], [Math.cos(c) * (r + 0.035), Math.sin(c) * (r + 0.035), 0], [0, 0, 1]); }
      b.set({ tint: [1.0, 0.95, 0.82], aoMin: 1 }); for (let i = 0; i < 32; i++) { const a = i / 32 * 6.2832, c = (i + 1) / 32 * 6.2832; b.tri([0, 0, 0.006], [Math.cos(a) * r, Math.sin(a) * r, 0.006], [Math.cos(c) * r, Math.sin(c) * r, 0.006], [0, 0, 1]); }
      b.set({ tint: T.bronze, aoMin: 1 }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, l = i % 3 ? 0.028 : 0.05, q = r - 0.03 - l / 2, ca = Math.cos(a), sa = Math.sin(a), w = i % 3 ? 0.007 : 0.011; b.quad([ca * (q - l / 2) - sa * w, sa * (q - l / 2) + ca * w, 0.012], [ca * (q + l / 2) - sa * w, sa * (q + l / 2) + ca * w, 0.012], [ca * (q + l / 2) + sa * w, sa * (q + l / 2) - ca * w, 0.012], [ca * (q - l / 2) + sa * w, sa * (q - l / 2) - ca * w, 0.012], [0, 0, 1]); }
      g.add(new THREE.Mesh(b.geometry(), this.m.dial)); const hand = (l, w, zz) => { const m = new THREE.Mesh(new Builder(true).set({ tint: T.dark, aoMin: 1 }).box(0, l * 0.42, zz, w, l, 0.006, 0).geometry(), this.m.iron); g.add(m); return m; }; this.dials.push([hand(0.16, 0.024, 0.018), hand(0.235, 0.016, 0.026)]);
      g.position.set(x + n[0] * (s / 2 + 0.012), y + 0.22 + h * 0.52, z + n[1] * (s / 2 + 0.012)); g.rotation.y = Math.atan2(n[0], n[1]); rg.add(g);
    }
  }
  brandMaterial() {
    if (!this.brand) { const c = document.createElement('canvas'); c.width = 1024; c.height = 200; const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; this.brand = new THREE.MeshStandardMaterial({ map, roughness: 0.7, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.12 }); }
    this.refreshBrand(); return this.brand;
  }
  // The full property name is always set: it is measured and fitted, never cut short.
  refreshBrand() {
    if (!this.brand) return; const R = this.r, sim = R.sim, on = sim.s.open !== false && sim.hour >= OFFICE_HOURS[0] && sim.hour < OFFICE_HOURS[1]; if (R.siteName === this.signSite && this.signOn === on) return; this.signSite = R.siteName; this.signOn = on;
    const c = this.brand.map.image, p = c.getContext('2d'), name = String(R.siteName || 'Self Storage').trim(), W = c.width, H = c.height; p.fillStyle = '#17363a'; p.fillRect(0, 0, W, H); p.strokeStyle = 'rgba(242,228,194,.55)'; p.lineWidth = 4; p.strokeRect(13, 13, W - 26, H - 26);
    let px = 92; const font = (n) => `700 ${n}px "Avenir Next", "Segoe UI", system-ui, sans-serif`; p.font = font(px); while (px > 40 && p.measureText(name).width > W - 230) p.font = font(--px);
    p.fillStyle = '#f4e8cc'; p.textBaseline = 'middle'; p.textAlign = 'left'; p.fillText(name, 176, 82); p.font = '600 38px "Avenir Next", "Segoe UI", system-ui, sans-serif'; p.fillStyle = '#d9b27c'; p.fillText('Rental office', 178, 148); p.fillStyle = on ? '#8fe0b0' : '#e0a08a'; p.beginPath(); p.arc(452, 148, 9, 0, 7); p.fill(); p.fillText(on ? 'Open' : 'Closed', 474, 148);
    p.strokeStyle = '#d9b27c'; p.lineWidth = 8; p.lineJoin = 'round'; p.beginPath(); p.moveTo(42, 92); p.lineTo(92, 48); p.lineTo(142, 92); p.moveTo(56, 88); p.lineTo(56, 152); p.lineTo(128, 152); p.lineTo(128, 88); p.stroke(); p.lineWidth = 5; for (const y of [106, 121, 136]) { p.beginPath(); p.moveTo(66, y); p.lineTo(118, y); p.stroke(); }
    this.brand.map.needsUpdate = true;
  }

  buildRooftops() { buildShells(this); }

  // ---------------------------------------------------------------- landscape (js/landscape.js)
  plantBeds(beds, g, at, h) { land.plantBeds(this, beds, g, at, h); }
  verge() { /* the avenue is part of the landscape below */ }
  buildDioramaSurround() { this.ensureFoliage(); land.buildSurround(this); }
  buildOfficeEntryCraft() { this.ensureFoliage(); if (!this.shrubGeo) this.shrubGeo = this.bushGeo; super.buildOfficeEntryCraft(); }
  restyleEnvironment() {
    super.restyleEnvironment(); const R = this.r;
    for (const pair of this.syncMats || []) if (!pair[0].userData.at) { const m = pair[0]; m.userData.at = true; m.emissive.setHex(0); m.emissiveMap = null; m.side = THREE.DoubleSide; m.alphaTest = 0.42; this.sway(m, 0.035, 'leaf'); m.needsUpdate = true; }
    land.dressScenery(this);
  }

  // Door light pools: a long soft falloff in lamp white, not a hard amber disc.
  buildSpill() {
    super.buildSpill(); if (!this.spill || this.spill.userData.at) return; this.spill.userData.at = true; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const u = (x - 63.5) / 64, v = (127 - y) / 127, side = Math.max(0, 1 - Math.abs(u) ** 2.2 * (1.1 - 0.25 * v)), k = Math.pow(side, 1.8) * Math.pow(1 - v, 1.7) * (0.55 + 0.45 * smooth(0, 0.10, v)), i = (y * 128 + x) * 4; d.data[i] = 255; d.data[i + 1] = 214; d.data[i + 2] = 158; d.data[i + 3] = 255 * k; }
    g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.spill.map.dispose(); this.spill.map = t; this.spill.needsUpdate = true;
  }

  // ---------------------------------------------------------------- light
  // The shadow map follows what is on screen: a tight, crisp frustum on foot and in close views.
  light(dt) {
    const R = this.r, sun = R.sun, cam = sun.shadow.camera, fp = !!R.fpCam, f = R.frustum / (R.zoom || 1);
    const want = fp ? 11 : clamp(f * Math.max(0.62, (R.aspect || 1) * 0.9), 9, 34), step = fp ? 11 : Math.ceil(want / 5) * 5 > 34 ? 34 : Math.ceil(want / 5) * 5;
    if (cam.right !== step) { cam.left = cam.bottom = -step; cam.right = cam.top = step; cam.updateProjectionMatrix(); sun.shadow.normalBias = 0.012 + step * 0.0006; }
    const night = R.nightK || 0, gold = R.goldenK || 0, over = R.overcastK || 0; this.reduced ??= globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
    this.U.t.value += dt; this.U.wind.value = this.reduced?.matches ? 0 : { wind: 1.7, storm: 2.2, rain: 1.0 }[R.wxKind] ?? 0.55; this.U.snow.value = R.snowK || 0; this.U.wet.value += ((R.rainK ? 1 : 0) - this.U.wet.value) * Math.min(1, (dt || 0.016) * 0.5);
    // Clean midday light: a warm key against a neutral, slightly cool sky fill. No blue cast in the shade.
    const day = 1 - night, tc = this._tc ||= new THREE.Color(); R.hemi.color.lerp(tc.setRGB(0.90, 0.92, 0.95), day * 0.55 * (1 - gold * 0.6)); R.hemi.groundColor.lerp(tc.setRGB(0.42, 0.38, 0.30), day * 0.5);
    R.scene.environmentIntensity *= 0.55 + night * 0.35; R.hemi.intensity *= 1.0 + day * 0.42 + gold * 0.30; R.sun.intensity *= 1.05;
    const dusk = clamp(night * 1.25 + gold * 0.25 + over * 0.12, 0, 1); this.m.glow.emissiveIntensity = 0.10 + dusk * 2.3; this.m.dial.emissiveIntensity = 0.04 + dusk * 0.62; this.m.winlit.emissiveIntensity = 0.10 + dusk * 0.80; // rooms glow softly; only lamps bloom
    if (this.brand) this.brand.emissiveIntensity = 0.05 + dusk * 0.62;
    if (this.windowMat) this.windowMat.emissiveIntensity = 0.12 + dusk * 0.62;
    if (this.U.lawn && R.seasonGrass !== this.lawnSeen) { this.lawnSeen = R.seasonGrass; const q = new THREE.Color(R.seasonGrass || '#a4c96a'); this.U.lawn.value.set(q.r, q.g, q.b).normalize(); }
    if (this.hillMat) this.hillMat.color.copy(R.outer.material.color);
    if (this.windowGlow) this.windowGlow.emissiveIntensity = dusk * 0.62;
    if (this.spill) this.spill.opacity = 0.02 + dusk * 0.34;
    if (fp && R.fpInside !== false && this.underRoof()) { R.sun.intensity *= 0.12; R.hemi.intensity = 1.15; R.hemi.color.setRGB(1.0, 0.95, 0.87); R.hemi.groundColor.setRGB(0.86, 0.83, 0.78); }
    else if (fp) { R.hemi.intensity = R.hemi.intensity * (1 + day * 0.28) + night * 0.75; R.hemi.color.lerp(tc.setRGB(0.62, 0.66, 0.78), night * 0.5); }
    if (fp) { const fog = R.scene.fog; fog.near = 14; fog.far = R.wxKind === 'fog' ? 46 : R.rainK ? 95 : 190; tc.copy(this.look.u.hor.value).multiplyScalar(0.96); fog.color.copy(tc); }
  }

  underRoof() { const c = this.r.fpCam, s = this.r.sim.s, x = Math.floor(c.position.x), z = Math.floor(c.position.z); return x >= 0 && z >= 0 && x < s.W && z < s.H && !!this.r.sim.D.shellAt[z * s.W + x]; }

  // ---------------------------------------------------------------- per frame
  rebuild() {
    this.atSetup(); super.rebuild(); if (this.r.openHouse) this.officeClassic = this.r.staticG.children.filter((m) => { const o = this.r.sim.s.objects[m.userData.obj]; return o?.type === 'office' && !m.userData.shopPart; });
  }
  atSetup() {
    if (this.atReady) return; this.atReady = true; const grade = this.look.grade.bind(this.look); this.look.grade = (dt) => { grade(dt); this.light(dt || 0); };
    this.cast = new Cast(this); this.ensureFoliage();
  }
  afterAnim(dt) {
    if (this.townSeen !== undefined || this.r.sim.s.lg) { const day = this.r.sim.day; if (day !== this.townDay) { this.townDay = day; const k = townKey(this.r.sim); if (this.townSeen !== undefined && k !== this.townSeen) this.r.lastStruct = -1; this.townSeen = k; } } // the street changes with the town, a few times a year
    super.afterAnim(dt); const R = this.r, fp = !!R.fpCam;
    if (this.extRows && fp) { this.extRows.visible = true; for (const rg of this.rowMeshes) rg.visible = true; }
    // The office's older signboard, porch and open sign step aside wherever the new building is drawn.
    for (const { o, rg } of this.officeSkins || []) {
      const on = this.extRows.visible && rg.visible; if (rg.userData.was !== on) { rg.userData.was = on; for (const m of [...(this.officeClassic || []), ...R.officeG.children.filter((c) => c.userData.openSign)]) if (m.userData.obj === o.id) m.layers.set(on ? HIDDEN_LAYER : 0); }
      const L = rg.userData.leaf; if (!L || !on) continue; let near = false; for (const m of R.pool.ppl.values()) if (Math.abs(m.position.x - L.x) < 0.95 && Math.abs(m.position.z - L.z) < 0.95) { near = true; break; } if (fp && Math.hypot(R.fpCam.position.x - L.x, R.fpCam.position.z - L.z) < 1.3) near = true;
      const was = L.open; L.open += clamp((near ? 1 : 0) - L.open, -dt * 1.9, dt * 1.9); const k = smooth(0, 1, L.open); L.g.position.set(L.home.x + L.side[0] * k * L.w * 0.86, L.home.y, L.home.z + L.side[1] * k * L.w * 0.86); if (L.open !== was && (was === 0 || was === 1)) this.cue('leaf', L.x, L.z);
    }
    land.frameLand(this, dt);
  }
  // Presentation cues for the sound layer: what moved on screen, and where. Read once per frame.
  cue(kind, x, z, y = 0, k = 1) { const c = this.cues ||= []; if (c.length < 24) c.push({ kind, x, z, y, k }); }
  // The cast draws everyone once its shared parts have loaded; the lighter figures then carry only their role ring.
  dressPeople() {
    if (!this.vehicles.yard.ready) return super.dressPeople();
    for (const m of this.r.pool.ppl.values()) { const u = m.userData; if (u.premium || u.ringed || !u.body) continue; u.ringed = true; const hex = u.body.material?.color?.getHex(); if (u.hair || ![0x1f3a5f, 0x2f8f5b, 0xd9772b, 0x6a4fa0].includes(hex)) continue;
      const ring = new THREE.Mesh(this.ringGeo ||= new THREE.RingGeometry(0.2, 0.25, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.7, depthWrite: false })); ring.position.y = 0.012; ring.renderOrder = 2; ring.userData.roleRing = true; m.add(ring); }
  }
  applyQuality(q) { super.applyQuality(q); land.quality(this, q); }
  dispose() { this.cast?.dispose(); super.dispose(); }
}
STYLE.Presentation = Atelier;
