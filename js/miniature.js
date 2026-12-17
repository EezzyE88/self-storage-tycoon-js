// VA-01 Premium Miniature presentation kit. Presentation only: it reads nothing from the simulation, writes
// nothing to it, uses no simulation RNG and advances no clock. Everything here is procedural and original (no
// downloaded textures, models or fonts), so it adds no asset bytes, licenses or network requests.
//
// Three shared pieces:
//  1. Surface detail: a small GLSL patch on existing MeshStandardMaterials that adds world-space surface character
//     (corrugated steel ribs, concrete mottling and saw cuts, asphalt aggregate). It fades out with camera distance,
//     so the overhead site plan keeps its clean, legible colors while eye level gains texture. No texture memory.
//  2. Door kit: higher-resolution roll-up door map (slat profile, bottom bar, latch) shared by every unit door.
//  3. Sky dome: a gradient sky for eye-level views only (the overhead camera never sees the horizon).
import * as THREE from 'three';

// Visual tokens. Proposed art-direction swatches (scope section 2); colors that already identify state are unchanged.
export const TOKENS = Object.freeze({
  cream: '#e5dfce', teal: '#254e5c', asphalt: '#343a40', rollup: '#b96335', guide: '#d6ab4b', ui: '#172734',
});

// One uniform drives every patched material, so a quality change is a single write with no shader recompiles.
export const DETAIL = { value: 1 };
// Fade band (world units from the camera) over which eye-level detail gives way to clean overhead color.
const NEAR = { value: new THREE.Vector2(5, 20) };

const NOISE = /* glsl */`
float miniH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float miniN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(miniH(i), miniH(i + vec2(1, 0)), f.x), mix(miniH(i + vec2(0, 1)), miniH(i + vec2(1, 1)), f.x), f.y); }
`;
// kind -> fragment body. Inputs: vec3 P (world position), vec3 N (world normal), float k (detail strength 0..1).
// Each body only scales diffuseColor.rgb, so state colors (status, roofs, doors) keep their hue.
const BODY = {
  // Painted corrugated steel walls: vertical ribs along the wall, a darker base where dirt collects, faint panel
  // seams every unit, and broad low-frequency weathering. Horizontal faces (caps) are left plain.
  wall: `
    float vert = 1.0 - smoothstep(0.55, 0.8, abs(N.y));
    float h = abs(N.x) > abs(N.z) ? P.z : P.x;
    float rib = 0.5 + 0.5 * sin(h * 6.2831 * 7.0);
    float seam = 1.0 - smoothstep(0.0, 0.018, min(fract(h), 1.0 - fract(h)));
    float y = mod(P.y, 1.9);
    float base = 1.0 - smoothstep(0.0, 0.16, y);
    float weather = miniN(vec2(h * 1.3, P.y * 2.1));
    float m = 1.0 - (0.11 * rib + 0.12 * seam + 0.16 * base + 0.06 * weather) * vert;
    diffuseColor.rgb *= mix(1.0, m, k);`,
  // Sealed concrete slab: two scales of mottling, rare darker stains and saw-cut control joints each cell.
  floor: `
    vec2 q = P.xz;
    float mott = miniN(q * 3.1) * 0.6 + miniN(q * 11.0) * 0.4;
    float stain = smoothstep(0.72, 0.9, miniN(q * 0.9 + 7.3));
    vec2 j = min(fract(q), 1.0 - fract(q));
    float joint = 1.0 - smoothstep(0.0, 0.012, min(j.x, j.y));
    float m = 1.0 - (0.09 * mott + 0.08 * stain + 0.16 * joint) * step(0.6, N.y);
    diffuseColor.rgb *= mix(1.0, m, k);`,
  // Site ground (asphalt, concrete and grass share one painted plan texture): fine aggregate and broad wear.
  ground: `
    vec2 q = P.xz;
    float grit = miniH(floor(q * 46.0)) ;
    float wear = miniN(q * 1.7);
    float m = 1.0 + (grit - 0.5) * 0.14 - (wear - 0.5) * 0.10;
    diffuseColor.rgb *= mix(1.0, m, k);`,
};

// Patch a MeshStandardMaterial in place. floor: share of the detail that survives at overhead distance (0..1).
export function detail(mat, kind, floor = 0) {
  if (!mat || mat.userData.mini) return mat;
  mat.userData.mini = kind;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.miniDetail = DETAIL; sh.uniforms.miniNear = NEAR;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMiniP; varying vec3 vMiniN;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 miniP = vec4(transformed, 1.0); vec3 miniNo = objectNormal;
        #ifdef USE_INSTANCING
          miniP = instanceMatrix * miniP; miniNo = mat3(instanceMatrix) * miniNo;
        #endif
        vMiniP = (modelMatrix * miniP).xyz; vMiniN = normalize(mat3(modelMatrix) * miniNo);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMiniP; varying vec3 vMiniN; uniform float miniDetail; uniform vec2 miniNear;\n${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 P = vMiniP, N = normalize(vMiniN);
          float near = 1.0 - smoothstep(miniNear.x, miniNear.y, distance(cameraPosition, P));
          float k = miniDetail * max(near, ${floor.toFixed(3)});
          if (k > 0.001) { ${BODY[kind]} } }`);
  };
  mat.customProgramCacheKey = () => 'mini-' + kind + '-' + floor;
  mat.needsUpdate = true;
  return mat;
}

// Quality tier -> detail strength. Low keeps every status color and shape, without the extra surface work.
export function setDetailForQuality(q) { DETAIL.value = q <= 0 ? 0 : 1; }

// ---------------------------------------------------------------- roll-up door
// 128x128 shared map: rounded slat profile (light crest, shadowed seam), guide rails, bottom bar with rubber seal,
// a centered latch and pull. White base so each door keeps its material color (orange, teal, status colors).
export function rollupMap(turnover = false) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  const slat = 9;
  for (let y = 0; y < 116; y += slat) {
    const gr = g.createLinearGradient(0, y, 0, y + slat);
    gr.addColorStop(0, 'rgba(0,0,0,0.20)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.30)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.08)');
    gr.addColorStop(0.85, 'rgba(0,0,0,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.24)');
    g.fillStyle = gr; g.fillRect(0, y, 128, slat);
  }
  // guide rails at both edges
  g.fillStyle = 'rgba(20,30,38,0.34)'; g.fillRect(0, 0, 5, 128); g.fillRect(123, 0, 5, 128);
  g.fillStyle = 'rgba(255,255,255,0.40)'; g.fillRect(5, 0, 1, 116); g.fillRect(122, 0, 1, 116);
  // bottom bar, rubber seal and floor shadow
  g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, 112, 128, 8);
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(0, 112, 128, 1.5);
  g.fillStyle = 'rgba(18,18,20,0.75)'; g.fillRect(0, 122, 128, 6);
  // latch plate (galvanized) with hasp, plus a pull handle
  g.fillStyle = '#c3cacc'; g.fillRect(55, 100, 18, 10); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(55, 109, 18, 1.5);
  g.fillStyle = '#7d8689'; g.fillRect(62, 102, 4, 6);
  g.fillStyle = '#9aa3a6'; g.fillRect(36, 104, 12, 3); g.fillRect(80, 104, 12, 3);
  if (turnover) for (let k = 0; k < 26; k++) { // turnover scuffs: a finish cue, not mechanical damage
    const r = (n) => { n = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; return ((Math.imul(n, 0xc2b2ae35) ^ (n >>> 16)) >>> 0) / 4294967296; };
    g.fillStyle = k % 2 ? 'rgba(53,44,33,.22)' : 'rgba(255,249,223,.24)';
    g.fillRect(8 + r(k * 7 + 1) * 108, 52 + r(k * 11 + 2) * 56, 3 + r(k + 3) * 18, 1.6);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true;
  return t;
}

// ---------------------------------------------------------------- sky dome (eye level only)
export class SkyDome {
  constructor(scene) {
    this.u = { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, ground: { value: new THREE.Color() },
      sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, sunK: { value: 0 } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
      fragmentShader: `uniform vec3 top, horizon, ground, sunDir, sunCol; uniform float sunK; varying vec3 vD;
        void main(){ float y = vD.y; vec3 c = y > 0.0 ? mix(horizon, top, pow(smoothstep(0.0, 0.75, y), 0.7)) : mix(horizon, ground, smoothstep(0.0, 0.12, -y));
          float s = max(0.0, dot(normalize(vD), normalize(sunDir))); c += sunCol * sunK * (pow(s, 6.0) * 0.35 + pow(s, 180.0) * 0.8);
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 12), m);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; this.mesh.visible = false; scene.add(this.mesh);
  }
  // sky/haze: the renderer's existing day/weather colors. Only colors and the sun position are read.
  update(cam, sky, haze, sunPos, center, night, golden, overcast) {
    const on = !!cam; this.mesh.visible = on; if (!on) return;
    this.mesh.position.copy(cam.position);
    const top = this.u.top.value, hz = this.u.horizon.value, tw = 4 * night * (1 - night); // tw: dawn/dusk twilight
    top.copy(sky).multiplyScalar(0.8 - overcast * 0.12).lerp(this._blue ||= new THREE.Color(0x6f9cc4), (1 - night) * (1 - overcast) * 0.5).lerp(this._navy ||= new THREE.Color(0x142038), night * 0.55);
    hz.copy(sky).lerp(haze, 0.3).lerp(this._warm ||= new THREE.Color(0xe8b48a), Math.min(0.6, golden * 0.45 + tw * 0.45) * (1 - overcast * 0.8));
    hz.multiplyScalar(1.1 - night * 0.3);
    this.u.ground.value.copy(haze).multiplyScalar(0.6);
    this.u.sunDir.value.set(sunPos.x - center.x, sunPos.y, sunPos.z - center.z);
    this.u.sunCol.value.setRGB(1, 0.85 - golden * 0.25, 0.65 - golden * 0.35);
    this.u.sunK.value = Math.max(0, 1 - night * 1.4) * (1 - overcast);
  }
}
