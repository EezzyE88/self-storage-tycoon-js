// VA-01R1 Premium Miniature: procedural surface textures. Every map is generated at startup from deterministic
// noise with local CC0 grain (vendor/surfaces/ASSET-REGISTER.csv) and shared across the whole facility. Each surface comes as an
// albedo map plus a tangent-space normal map derived from the same height field, so light catches real relief:
// split-face block courses, corrugated liner ribs, standing roof seams, concrete pores, asphalt aggregate.
import * as THREE from 'three';

function h2(x, y, s) { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
// Tileable value noise on a period p (cells), fractal sum of octaves.
function vnoise(x, y, p, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const w = (a) => ((a % p) + p) % p;
  const a = h2(w(xi), w(yi), s), b = h2(w(xi + 1), w(yi), s), c = h2(w(xi), w(yi + 1), s), d = h2(w(xi + 1), w(yi + 1), s);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
export function fbm(x, y, p, s, oct = 4) { let v = 0, amp = 0.5, f = 1, n = 0; for (let o = 0; o < oct; o++) { v += vnoise(x * f, y * f, p * f, s + o * 17) * amp; n += amp; amp *= 0.5; f *= 2; } return v / n; }

// Build {map, normal, rough?} from per-pixel functions on an N x N tile. height(u,v) -> 0..1 (u,v in pixels),
// color(u,v,h) -> [r,g,b] 0..255. strength scales the normal relief.
export function surface(N, height, color, strength = 2.5, rough = null) {
  const H = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = height(x, y);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const cA = mk(), cN = mk(), gA = cA.getContext('2d'), gN = cN.getContext('2d');
  const A = gA.createImageData(N, N), M = gN.createImageData(N, N);
  const at = (x, y) => H[((y + N) % N) * N + ((x + N) % N)];
  let R = null, gR = null, cR = null;
  if (rough) { cR = mk(); gR = cR.getContext('2d'); R = gR.createImageData(N, N); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, h = at(x, y);
    const [r, g, b] = color(x, y, h); A.data[i] = r; A.data[i + 1] = g; A.data[i + 2] = b; A.data[i + 3] = 255;
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1);
    M.data[i] = (-dx / l * 0.5 + 0.5) * 255; M.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; M.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; M.data[i + 3] = 255;
    if (R) { const v = rough(x, y, h) * 255; R.data[i] = R.data[i + 1] = R.data[i + 2] = v; R.data[i + 3] = 255; }
  }
  gA.putImageData(A, 0, 0); gN.putImageData(M, 0, 0); if (R) gR.putImageData(R, 0, 0);
  const tx = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; return t; };
  return { map: tx(cA, true), normal: tx(cN, false), rough: R ? tx(cR, false) : null };
}
const clamp8 = (v) => Math.max(0, Math.min(255, v));
const shade = (rgb, k) => rgb.map((c) => clamp8(c * k));

// Texel density: each tile spans `span` world units; materials set repeat = 1/span (world-space UVs).
export const SPANS = { block: 0.8, liner: 0.4, concrete: 2, roof: 1.2, asphalt: 2.5, grass: 3, panel: 1.9, mesh: 0.36, plank: 1 };

export function makeSurfaces() {
  const S = {};
  // Split-face concrete block, 2 blocks x 4 courses per tile: rough faces, recessed mortar joints, per-block tone.
  S.block = surface(256, (x, y) => {
    const course = Math.floor(y / 64), off = course % 2 ? 64 : 0, bx = ((x + off) % 256), col = Math.floor(bx / 128);
    const jx = Math.min(bx % 128, 128 - (bx % 128)), jy = Math.min(y % 64, 64 - (y % 64)), j = Math.min(jx, jy);
    const joint = j < 3 ? 0 : j < 6 ? (j - 3) / 3 : 1;
    const face = fbm(x / 16, y / 16, 16, 3, 4) * 0.55 + h2(col, course, 9) * 0.25;
    return joint * (0.55 + face * 0.45);
  }, (x, y, h) => {
    const course = Math.floor(y / 64), off = course % 2 ? 64 : 0, col = Math.floor(((x + off) % 256) / 128);
    const tone = 0.93 + h2(col, course, 4) * 0.1, n = fbm(x / 9, y / 9, 28, 7, 3);
    if (h < 0.05) return [200, 196, 186];
    return shade([248, 242, 228], tone * (0.92 + n * 0.12));
  }, 5);
  // Corrugated steel liner: trapezoid ribs every 0.1 world unit (tile 0.4 -> 4 ribs), faint roller marks.
  S.liner = surface(128, (x, y) => { const p = (x % 32) / 32, t = Math.min(1, Math.max(0, (Math.abs(p - 0.5) * 2 - 0.2) / 0.5)); return 1 - t + fbm(x / 8, y / 8, 16, 2, 2) * 0.04; },
    (x, y, h) => shade([232, 234, 232], 0.76 + h * 0.22 + 0.07 * fbm(x/16,y/64,8,4,3) - (y < 2 ? 0.13 : 0) - (y>4 && y<8 && x%64<3 ? 0.32 : 0) + fbm(x / 40, y / 6, 3, 5, 2) * 0.05), 7);
  // Sealed concrete slab: broad mottling, pores and fine trowel marks.
  S.concrete = surface(256, (x, y) => fbm(x / 32, y / 32, 8, 11, 4) * 0.6 + (h2(x, y, 3) > 0.985 ? -0.4 : 0) + fbm(x / 3, y / 3, 85, 2, 2) * 0.15,
    (x, y, h) => { const m = fbm(x / 64, y / 64, 4, 21, 3); return shade([214, 210, 200], 0.78 + m * 0.27 + 0.08 * h + 0.075 * (h2(x,y,17)-0.5) - 0.09 * Math.pow(Math.sin(Math.hypot(x-128,y-128)*0.22),8) * m - (x<1 || y<1 ? 0.18 : 0) + (h2(x, y, 3) > 0.985 ? -0.2 : 0)); }, 1.5,
    (x, y, h) => 0.62 + fbm(x / 48, y / 48, 5, 31, 3) * 0.3);
  // Rolled finish under modelled seams. No baked cross seams on rotated panels.
  S.roof = surface(256, (x,y)=>fbm(x/64,y/64,4,41,3),
    (x,y,h)=>shade([249,252,255],0.81+0.21*h+0.04*h2(x,y,58)),1.2,
    (x,y,h)=>0.31+0.26*h);
  // Asphalt aggregate: dense stones, binder, tar-snake patches (used as a world-scale detail on the painted plan).
  S.asphalt = surface(256, (x, y) => fbm(x / 2, y / 2, 128, 61, 2) * 0.7 + fbm(x / 24, y / 24, 10, 63, 3) * 0.3,
    (x, y, h) => shade([255, 255, 255], 0.8 + h * 0.35), 3,
    (x, y, h) => 0.78 + h * 0.18);
  // Insulated metal wall panel for climate buildings: horizontal joint each 1.9/2 units, fine stucco-embossed skin.
  S.panel = surface(256, (x, y) => { const j = Math.min(y % 128, 128 - (y % 128)); return (j < 2 ? 0 : 1) * (0.85 + fbm(x / 4, y / 4, 64, 71, 2) * 0.15); },
    (x, y, h) => shade([250, 250, 248], h < 0.05 ? 0.72 : 0.95 + fbm(x / 64, y / 64, 4, 73, 2) * 0.06), 3);
  // Grass: clumped blades and soil flecks, tinted by the existing season color.
  S.grass = surface(256, (x, y) => fbm(x / 3, y / 5, 85, 81, 3),
    (x, y, h) => { const c = fbm(x / 40, y / 40, 6, 83, 3); return shade([255, 255, 255], 0.74 + h * 0.34 + c * 0.12); }, 4);
  // Wood plank (counters, pallets): grain along u.
  S.plank = surface(128, (x, y) => fbm(x / 64, y / 2.5, 2, 91, 3),
    (x, y, h) => shade([196, 150, 104], 0.78 + h * 0.32), 2);
  for (const [k, s] of Object.entries(S)) for (const t of [s.map, s.normal, s.rough]) if (t) t.repeat.setScalar(1 / SPANS[k]);
  // Chain-link: diamond wire mesh with alpha (tile = 4 diamonds); used with alphaTest so it casts a real lattice shadow.
  {
    const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
    g.clearRect(0, 0, N, N); g.strokeStyle = '#c9ced3'; g.lineWidth = 3.2; g.lineCap = 'round';
    for (let k = -2; k <= 4; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + N, N); g.stroke(); g.beginPath(); g.moveTo(k * 32 + N, 0); g.lineTo(k * 32, N); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.setScalar(1 / SPANS.mesh);
    S.mesh = { map: t };
  }
  // Composite once into the original canvases. The painted ground keeps
  // its zoning colors. Its roughness and the slab and timber albedos get grain.
  function grain(texture, file, opacity) {
    if (typeof Image === 'undefined') return;
    const image = new Image();
    image.onload = () => {
      const canvas = texture.image, ctx = canvas.getContext('2d');
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.globalCompositeOperation = 'soft-light';
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      ctx.restore();
      texture.needsUpdate = true;
    };
    image.src = 'vendor/surfaces/' + file + '.png';
  }
  grain(S.block.map, 'brick_wall_001', .67);
  grain(S.concrete.map, 'concrete_floor_02', 0.68);
  grain(S.plank.map, 'weathered_brown_planks', 0.85);
  grain(S.asphalt.rough, 'asphalt_02', 0.76);
  return S;
}

// A small numbered unit plate: enamel plate, engraved digits, four screws. Cached per number.
export function plateTexture(text) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#1f2a33'; g.fillRect(0, 0, 128, 64);
  g.fillStyle = '#f3efe4'; g.fillRect(4, 4, 120, 56);
  g.fillStyle = '#1f2a33'; g.font = '700 40px system-ui, -apple-system, Segoe UI, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 64, 34);
  g.fillStyle = '#9aa3a6'; for (const [x, y] of [[10, 10], [118, 10], [10, 54], [118, 54]]) { g.beginPath(); g.arc(x, y, 2.2, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
