import { inspectionFigure } from './walks.js';
import { recessed } from './mapleaccess.js';
import { attachmentCoverage } from './unitupgrades.js';
import { isComeback, targetInService, targetUnits } from './comeback.js';
// Three.js presentation layer. Reads sim.s / sim.D; never mutates simulation state.
import * as THREE from 'three';
import { unitStatus, UNIT_STATUS, loadingStatus } from './status.js';
import { driveBuildStage, driveWorksiteParts } from './worksite.js';
import { G, FLOOR_H, TOOLS, vehicleDimensions, OFFICE_HOURS } from './data.js';
import { OpenHousePresentation } from './openhouse.js';
import { WEATHER, daylight, grassColor, foliage, regionOf } from './seasons.js'; // GP-07 atmosphere
import { ShopPresentation } from './shopview.js';
import { detail, rollupMap, SkyDome, setDetailForQuality } from './miniature.js'; // VA-01 premium miniature kit

const CELL = 32; // px per cell on ground textures
const WALL_H = 1.25; // drive-up unit height
const FP_PLAQUE = 0.6, FP_NIGHT_FILL = 0.55, FP_MARK = new THREE.Matrix4().makeScale(0.55, 0.55, 1); // MG-HUB-1R1 eye-level presentation (walking only)
const unitWallH = (u) => u && u.access === 'drive' ? WALL_H : 1.05; // same heights the unit shell uses
const COL = {
  grass: '#9fcb6a', grass2: '#95c262', asphalt: '#565d70', concrete: '#ded5c4', street: '#67708a', sidewalk: '#e6decd',
  loading: '#4f5257', parking: '#4c4f54', stripe: '#f1efe6', yellow: '#e8b923', hall: '#e4e0d6', shellFloor: '#bdb8ad',
  unitWall: '#fbf3e6', unitWall2: '#eadcc6', roof: '#2f8a8f', roofTrim: '#267277', door: '#ff7a2f', doorInt: '#3c8586',
  shellWall: '#f1f6f2', shellRoof: '#3d6f9a', office: '#f7e2c2', officeTrim: '#1f5e66', glass: '#9fd6ee',
};
// Opening framing for the two settings that start on a nearly empty lot: zoom factor on the footprint fit, and cells to look behind the office.
const OPENING_SETTING = { vertical: { zoom: 0.32, back: 6 }, climate: { zoom: 0.32, back: 6 } };
// Presentation only: derive the setting from existing scenario identity, including old saves.
// No scenery is a simulation object, purchasable improvement or access route.
const SCENERY = {
  comeback: { outer: '#b6a17e', grass: '#aeb57c', leaf: '#78805a', wall: '#b3a38c', roof: '#736958', trim: '#78604c' },
  turnaround: { outer: '#82966c', grass: '#9db87b', leaf: '#52734b', wall: '#d3c3ad', roof: '#725e54', trim: '#82958d' },
  vertical: { outer: '#858b8e', grass: '#9ba786', leaf: '#5c7564', wall: '#9a9da1', roof: '#555e67', trim: '#b5957e' },
  climate: { outer: '#a1b0a1', grass: '#9fbe99', leaf: '#456e61', wall: '#e0e4df', roof: '#546c7c', trim: '#91b0b5' },
  // HV-3 Harborview: salt-weathered greys, navy trim, rust accents; the working harbor lies behind the yard.
  ratereset: { outer: '#98a39d', grass: '#a3ad92', leaf: '#5b7466', wall: '#bcc3c4', roof: '#2f4a63', trim: '#a4532e', water: '#3f6f86', deck: '#8b7458', hull: '#26394d', white: '#eef1ef', concrete: '#a7aeae', crane: '#d9a53a' },
  // GP-10 U1: the five settings that used the generic backdrop now show where each story takes place.
  freightlift: { outer: '#8e8b82', grass: '#a0a488', leaf: '#5b6f4e', wall: '#9b5a43', roof: '#4b4f55', trim: '#c8b597', glass: '#4d5b66', rail: '#3d3d40', tie: '#6b5440' },
  campus: { outer: '#7f9f64', grass: '#9cc27a', leaf: '#41703f', wall: '#a8543f', roof: '#56616b', trim: '#efe8d6', glass: '#4c5d6a', path: '#d9cfb8' },
  grandopening: { outer: '#9cb36c', grass: '#a9c57b', leaf: '#679a49', wall: '#e7ddcb', roof: '#6e7e8b', trim: '#c99d6b', glass: '#56697a', lot: '#b9a682', slab: '#cfc8b8', sod: '#8fbf5e', asphalt: '#5d6271', flag: '#d24b3a' },
  stormseason: { outer: '#a2a97c', grass: '#a7b07e', leaf: '#55684a', wall: '#cfc7b3', roof: '#7a5944', trim: '#6c737a', glass: '#4f5d68', water: '#58798a', pole: '#6e5a45', wire: '#2f3236', concrete: '#b9b6ad', canopy: '#e6e2d6', hay: '#cdb46a' },
  chainnextdoor: { outer: '#8d948f', grass: '#a1ab8c', leaf: '#56705c', wall: '#e3e1dc', roof: '#555e67', trim: '#9aa3a8', glass: '#4b5a68', concrete: '#a9adab', brand: '#b8462e', crane: '#e0a83a' },
};
function tex(canvas, repeat = false) {
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; }

// ---------------------------------------------------------------- shared textures
// Shared architecture textures add legible detail without a mesh per seam or frame.
function architectureTexture(kind) {
  const c = mkCanvas(128, 128), g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  if (kind === 'roof' || kind === 'weatheredRoof') {
    for (let x = 0; x < 128; x += 16) {
      g.fillStyle = 'rgba(25,43,56,.16)'; g.fillRect(x, 0, 2, 128);
      g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x + 2, 0, 1, 128);
      g.fillStyle = 'rgba(20,35,45,.12)';
      for (let y = 12; y < 128; y += 32) g.fillRect(x + 5, y, 2, 2);
    }
    if(kind==='weatheredRoof'){
      // Soft runoff follows the panel ribs; broad staining remains visible at play zoom.
      // This depicts surface grime, not structural damage or a new roof task.
      for(let k=0;k<7;k++){
        g.save();g.translate(10+k*16+hash(k+31)*5,48+hash(k+17)*42);
        g.scale(.25+hash(k+9)*.16,1.4+hash(k+5)*.6);
        const stain=g.createRadialGradient(0,0,0,0,0,25);
        stain.addColorStop(0,'rgba(49,40,27,.28)');stain.addColorStop(.45,'rgba(58,47,31,.16)');stain.addColorStop(1,'rgba(58,47,31,0)');
        g.fillStyle=stain;g.beginPath();g.arc(0,0,25,0,Math.PI*2);g.fill();g.restore();
      }
      const eave=g.createLinearGradient(0,83,0,128);
      eave.addColorStop(0,'rgba(62,48,29,0)');eave.addColorStop(1,'rgba(62,48,29,.18)');
      g.fillStyle=eave;g.fillRect(0,83,128,45);
    }
  } else {
    for (let i = 0; i < 360; i++) { g.fillStyle = 'rgba(72,62,43,.035)'; g.fillRect(hash(i * 3) * 128, hash(i * 7) * 128, 2, 2); }
    g.strokeStyle = 'rgba(86,79,64,.12)'; g.lineWidth = 1;
    for (let y = 24; y < 105; y += 20) { g.beginPath(); g.moveTo(0,y); g.lineTo(128,y); g.stroke(); }
    g.fillStyle = '#c8ccca'; g.fillRect(0, 105, 128, 23);
    g.fillStyle = 'rgba(44,55,61,.14)'; g.fillRect(0, 104, 128, 2);
    g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(4, 8, 3, 96); g.fillRect(121, 8, 3, 96);
    g.fillStyle = '#71838a'; g.fillRect(0, 0, 128, 8);
    if (kind === 'facade') {
      g.fillStyle = '#637f8a'; g.fillRect(12, 42, 104, 36);
      g.fillStyle = '#d8e5e7';
      for (let x = 36; x < 116; x += 24) g.fillRect(x, 42, 3, 36);
      g.fillStyle = 'rgba(255,255,255,.20)'; g.fillRect(12, 42, 104, 6);
    }
    if (kind === 'office') {
      // A grounded masonry base distinguishes the office from rental rows.
      g.fillStyle = '#b4a58c'; g.fillRect(0, 88, 128, 40);
      g.strokeStyle = 'rgba(63,53,41,.25)'; g.lineWidth = 1;
      for (let y = 88; y < 128; y += 10) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke();
        for (let x = (y % 20 ? 0 : 16); x < 128; x += 32) { g.beginPath(); g.moveTo(x,y); g.lineTo(x,y+10); g.stroke(); }
      }
    }
  }
  return tex(c);
}
function badgeTexture(kind) {
  const c = mkCanvas(128, 128), g = c.getContext('2d');
  const def = {
    rent: { bg: '#2f8f5b', fg: '#fff', text: 'FOR\nRENT', shape: 'tag' },
    turn: { bg: '#e0a526', fg: '#1b1b1b', text: 'MAKE\nREADY', shape: 'diamond' },
    fault: { bg: '#c8412f', fg: '#fff', text: '!', shape: 'tri' },
    commission: { bg: '#2f5e8e', fg: '#fff', text: 'OPEN?', shape: 'round' },
    missing: { bg: '#6b6f76', fg: '#fff', text: '?', shape: 'round' },
    unready: { bg: '#e0a526', fg: '#1b1b1b', text: 'TURN', shape: 'diamond' },
    reserved: { bg: '#6a4fa0', fg: '#fff', text: 'HELD', shape: 'round' },
    lien: { bg: '#8a2f2f', fg: '#fff', text: 'LATE', shape: 'round' },
    task: { bg: '#f2c230', fg: '#1b1b1b', text: '', shape: 'wrench' },
  }[kind];
  g.save(); g.translate(64, 64);
  g.fillStyle = def.bg; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 6;
  g.beginPath();
  if (def.shape === 'tri') { g.moveTo(0, -52); g.lineTo(54, 44); g.lineTo(-54, 44); g.closePath(); }
  else if (def.shape === 'diamond') { g.moveTo(0, -58); g.lineTo(58, 0); g.lineTo(0, 58); g.lineTo(-58, 0); g.closePath(); }
  else if (def.shape === 'tag') { g.moveTo(-50, -38); g.lineTo(34, -38); g.lineTo(58, 0); g.lineTo(34, 38); g.lineTo(-50, 38); g.closePath(); }
  else g.arc(0, 0, 52, 0, Math.PI * 2);
  g.fill(); g.stroke();
  g.fillStyle = def.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (def.shape === 'wrench') {
    g.lineWidth = 12; g.strokeStyle = def.fg; g.lineCap = 'round'; g.beginPath(); g.moveTo(-22, 22); g.lineTo(14, -14); g.stroke();
    g.beginPath(); g.arc(20, -20, 14, 0.6, Math.PI * 2 - 0.9); g.stroke();
  } else {
    const lines = def.text.split('\n'); const fs = lines.length > 1 ? 30 : def.text.length > 2 ? 26 : 64;
    g.font = `800 ${fs}px system-ui, sans-serif`;
    lines.forEach((l, k) => g.fillText(l, def.shape === 'tag' ? -6 : 0, (k - (lines.length - 1) / 2) * (fs + 2) + (def.shape === 'tri' ? 10 : 0)));
  }
  g.restore();
  return tex(c);
}
function plaqueTexture(text) {
  const c = mkCanvas(96, 40), g = c.getContext('2d');
  g.fillStyle = '#1f2a36'; g.fillRect(0, 0, 96, 40); g.fillStyle = '#f4f1e8'; g.font = '700 26px system-ui, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 48, 21);
  return tex(c);
}
function signTexture(text, bg = COL.officeTrim, top = 'SELF STORAGE') {
  const c = mkCanvas(256, 64), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 64); g.fillStyle = '#f5c542'; g.fillRect(0, 56, 256, 8);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  // GP-10 U1: long property names shrink to fit the board instead of running off it.
  const fit = (t, px, y, max = 240) => { let n = px; g.font = `800 ${n}px system-ui, sans-serif`; while (n > 11 && g.measureText(t).width > max) { n--; g.font = `800 ${n}px system-ui, sans-serif`; } g.fillText(t, 128, y); };
  if (text === 'OFFICE') { fit(top || 'SELF STORAGE', 19, 17); fit('OFFICE', 25, 41); }
  else fit(text, 34, 30);
  return tex(c);
}
// GP-10 U3: the office's window sign follows its real counter hours.
function openSignTexture(on) {
  const c = mkCanvas(128, 56), g = c.getContext('2d');
  g.fillStyle = '#15191e'; g.fillRect(0, 0, 128, 56); g.lineWidth = 4; g.strokeStyle = on ? '#ff5a4e' : '#545b63'; g.strokeRect(5, 5, 118, 46);
  g.fillStyle = on ? '#ffe9d2' : '#8d949b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${on ? 30 : 22}px system-ui, sans-serif`;
  if (on) { g.shadowColor = '#ff5a4e'; g.shadowBlur = 10; }
  g.fillText(on ? 'OPEN' : 'CLOSED', 64, 29);
  return tex(c);
}
function statusTexture(state) {
  const c = mkCanvas(64,64), g = c.getContext('2d'), d = UNIT_STATUS[state];
  g.fillStyle = '#f6efe1'; g.fillRect(0,0,64,64);
  g.fillStyle = d.color; g.fillRect(4,4,56,56);
  g.strokeStyle = '#20303e'; g.lineWidth = 3; g.strokeRect(2,2,60,60);
  g.fillStyle = '#fff'; g.font = '900 46px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(d.mark,32,33); return tex(c);
}
function glowTexture(inner = 'rgba(255,226,160,0.85)') {
  const c = mkCanvas(128, 128), g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(0.24, 'rgba(255,224,177,.40)'); gr.addColorStop(0.60, 'rgba(255,218,164,.12)'); gr.addColorStop(1, 'rgba(255,218,164,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c);
}
function ringTexture() {
  const c = mkCanvas(128, 128), g = c.getContext('2d');
  g.strokeStyle = '#ffd23a'; g.lineWidth = 10; g.beginPath(); g.arc(64, 64, 52, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 3; g.beginPath(); g.arc(64, 64, 44, 0, Math.PI * 2); g.stroke();
  return tex(c);
}

export class Renderer {
  constructor(canvas, sim, startingQuality) {
    this.canvas = canvas; this.sim = sim;
    const touch = matchMedia('(pointer: coarse)').matches, dpr = window.devicePixelRatio || 1; this.mobile = touch;
    // phones: DPR 2 already smooths edges, so skip MSAA; iPhones report DPR 3, which triples fill cost for little gain
    const r = new THREE.WebGLRenderer({ canvas, antialias: !(touch && (dpr >= 2 || startingQuality === 0)), powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(dpr, 2));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    this.r = r; this.quality = 2;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xcfd8dc, 80, 160);
    this.view = 'ext'; // 'ext' | 0 | 1
    this.overlay = null;
    this.azBase = Math.PI / 4; // VA-01R2: base viewing angle (classic 45° corner view; the premium layer may face the street)
    this.rot = 0; this.azimuth = this.azBase; this.targetAz = this.azimuth;
    this.zoom = 1; this.center = new THREE.Vector3(sim.s.W / 2, 0, sim.s.H / 2 + 1);
    this.camera = new THREE.OrthographicCamera(-10, 10, 10, -10, -200, 400);
    this.frustum = 30;
    this.tx = { rollup: rollupMap(), turnover: rollupMap(true), office: architectureTexture('office'), glow: glowTexture(), glowCool: glowTexture('rgba(210,230,255,0.8)'), ring: ringTexture(), roof: architectureTexture('roof'), wall: architectureTexture('wall'), facade: architectureTexture('facade'), badges: {}, plaques: {} };
    for (const k of ['rent', 'turn', 'fault', 'commission', 'missing', 'unready', 'reserved', 'lien', 'task']) this.tx.badges[k] = badgeTexture(k);
    this.mat = this.makeMaterials();
    // VA-01: eye-level surface character on shared wall and floor materials (fades out at overhead distance)
    for (const k of ['unitWall', 'unitWall2', 'shellWall', 'ohWall', 'comebackWorn', 'comebackRestored']) detail(this.mat[k], 'wall', 0.22);
    detail(this.mat.ohFloor, 'floor', 0.15);
    this.statusMaterials = Object.fromEntries(Object.entries(UNIT_STATUS).map(([k,v])=>[k,new THREE.MeshStandardMaterial({color:v.color,map:this.tx.rollup,roughness:.65})]));
    this.statusMarks = Object.fromEntries(Object.keys(UNIT_STATUS).map(k=>[k,new THREE.MeshBasicMaterial({map:statusTexture(k)})]));
    Object.assign(this.mat, this.statusMaterials);
    Object.assign(this.mat, Object.fromEntries(Object.entries(this.statusMarks).map(([k,v])=>['mark'+k,v])));
    this.geo = { box: new THREE.BoxGeometry(1, 1, 1), plane: new THREE.PlaneGeometry(1, 1), cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 10), sph: new THREE.SphereGeometry(0.5, 12, 8), cone: new THREE.ConeGeometry(0.5, 1, 8), disc: new THREE.CircleGeometry(0.5, 14) };
    this.geo.edges = new THREE.EdgesGeometry(this.geo.box); this.mat.edgeDark = new THREE.LineBasicMaterial({ color: 0x3c4046 }); this.mat.contactShadow = new THREE.MeshBasicMaterial({ color: 0x101820, transparent: true, opacity: 0.26, depthWrite: false }); this.mat.headCone = new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); this.mat.tailBrake = new THREE.MeshStandardMaterial({ color: 0xff3b2f, emissive: 0xff2a1f, emissiveIntensity: 2.2, roughness: 0.35 }); this.mat.elevMove = new THREE.MeshStandardMaterial({ color: 0xf4c542, emissive: 0xe8a825, emissiveIntensity: 0.65, roughness: 0.45 }); this.ringGeo = {};
    this.setupLights();
    this.groundCanvas = mkCanvas(sim.s.W * CELL, sim.s.H * CELL);
    this.groundTex = tex(this.groundCanvas);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(sim.s.W, sim.s.H), new THREE.MeshStandardMaterial({ map: this.groundTex, roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(sim.s.W / 2, 0, sim.s.H / 2); ground.receiveShadow = true;
    detail(ground.material, 'ground'); // VA-01
    this.scene.add(ground); this.ground = ground;
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x86b85a, roughness: 1 }));
    detail(outer.material, 'ground'); outer.rotation.x = -Math.PI / 2; outer.position.set(sim.s.W / 2, -0.02, sim.s.H / 2); outer.receiveShadow = true; this.scene.add(outer); this.outer = outer; this.worldW = sim.s.W; this.worldH = sim.s.H;
    // Reused selected upper-floor plate
    this.f2Canvas = mkCanvas(sim.s.W * CELL, sim.s.H * CELL); this.f2Tex = tex(this.f2Canvas);
    this.f2Plate = new THREE.Mesh(new THREE.PlaneGeometry(sim.s.W, sim.s.H), new THREE.MeshStandardMaterial({ map: this.f2Tex, transparent: true, alphaTest: 0.5, roughness: 0.9 }));
    this.f2Plate.rotation.x = -Math.PI / 2; this.f2Plate.position.set(sim.s.W / 2, FLOOR_H, sim.s.H / 2); this.f2Plate.receiveShadow = true; this.scene.add(this.f2Plate);
    // overlay plane (security / carts / hvac / clean)
    this.ovCanvas = mkCanvas(sim.s.W * 16, sim.s.H * 16); this.ovTex = tex(this.ovCanvas); this.ovTex.magFilter = THREE.NearestFilter;
    this.ovPlane = new THREE.Mesh(new THREE.PlaneGeometry(sim.s.W, sim.s.H), new THREE.MeshBasicMaterial({ map: this.ovTex, transparent: true, depthWrite: false, opacity: 0.85 }));
    this.ovPlane.rotation.x = -Math.PI / 2; this.ovPlane.position.set(sim.s.W / 2, 0.03, sim.s.H / 2); this.ovPlane.renderOrder = 5; this.ovPlane.visible = false; this.scene.add(this.ovPlane);
    this.staticG = new THREE.Group(); this.scene.add(this.staticG);
    this.contextG = new THREE.Group(); this.scene.add(this.contextG);
    this.officeG = new THREE.Group(); this.scene.add(this.officeG); // GP-10: office OPEN sign and evening glow
    this.dynG = new THREE.Group(); this.scene.add(this.dynG);
    this.previewG = new THREE.Group(); this.scene.add(this.previewG);
    this.lineZoneG = new THREE.Group(); this.lineZoneG.visible = false; this.scene.add(this.lineZoneG); this.buildMode = false;
    this.envG = new THREE.Group(); this.scene.add(this.envG);
    this.miniG = new THREE.Group(); this.scene.add(this.miniG); // VA-01 presentation layer, kept apart from accepted static geometry
    this.buildEnvironment();
    this.customerFree = [];
    this.pool = { veh: new Map(), ppl: new Map(), cart: new Map() };
    this.anim = []; // per-object animated parts {kind, id, mesh}
    this.lastStruct = -1; this.lastGroundT = -1e9;
    this.focus = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.tx.ring, transparent: true, depthWrite: false, depthTest: false }));
    this.focus.rotation.x = -Math.PI / 2; this.focus.renderOrder = 20; this.focus.visible = false; this.scene.add(this.focus);
    this.selMesh = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0x59d5ef, depthTest: false }));
    this.selMesh.renderOrder = 21; this.selMesh.visible = false; this.scene.add(this.selMesh);
    this.rain = null; this.time = 0;
    this.skyDome = new SkyDome(this.scene); // VA-01: eye-level sky (first person and photo views only)
    this.resize();
  }
  makeMaterials() {
    const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
    return {
      ohWall: std('#ffffff'), ohTrim: std('#2f8a8f'), ohFloor: std('#e8e0d0'),
      ohCrate: std('#c8925a'), ohTape: std('#e9c48c'), ohSofa: std('#3a6fc4'),
      ohTool: std('#c8372d'), ohCounter: std('#8a6b4a'),
      ohScreen: std('#222831', {emissive:0x3f9fd8,emissiveIntensity:.35}),
      comebackWorn: std('#817561', {map:this.tx.wall}), comebackRestored: std('#eee3cf', {map:this.tx.wall}),
      foundation: std('#a3937a', {map:this.tx.office,roughness:.94}), pier: std('#d7c7aa',{map:this.tx.wall}),
      rescueDoorTurn: std('#766752',{map:this.tx.turnover,roughness:.95}),
      rescueRoofTurn: std('#8a785a',{map:architectureTexture('weatheredRoof'),roughness:.98}),
      unitWall: std(COL.unitWall, {map:this.tx.wall}), unitWall2: std(COL.unitWall2, {map:this.tx.wall}), roof: std(COL.roof, { map:this.tx.roof, roughness: 0.75, metalness: 0.15 }), roofTrim: std(COL.roofTrim),
      door: std(COL.door, { map: this.tx.rollup, roughness: 0.55, metalness: 0.2 }), doorInt: std(COL.doorInt, { map: this.tx.rollup, roughness: 0.55, metalness: 0.2 }),
      doorClimate: std('#3c8586', {map:this.tx.rollup,roughness:.55,metalness:.2}),
      doorFinish_classic: std('#2c5d8f', {map:this.tx.rollup,roughness:.42,metalness:.28}),
      doorFinish_slate: std('#4a5f73', {map:this.tx.rollup,roughness:.42,metalness:.3}),
      doorFinish_sage: std('#4c7a5c', {map:this.tx.rollup,roughness:.42,metalness:.25}),
      doorTurn: std('#ad7953', {map:this.tx.turnover,roughness:.85}), doorIntTurn: std('#647c86', {map:this.tx.turnover,roughness:.85}), doorClimateTurn: std('#658780', {map:this.tx.turnover,roughness:.85}),
      doorDark: std('#2a2c30'), shellWall: std(COL.shellWall, {map:this.tx.wall}), shellWallCut: std('#b8ae9b'), shellRoof: std(COL.shellRoof, { map:this.tx.roof, roughness: 0.75, metalness: 0.15 }),
      office: std(COL.office, {map:this.tx.office}), officeTrim: std(COL.officeTrim), glass: std(COL.glass, { roughness: 0.15, metalness: 0.4, transparent: true, opacity: 0.75 }),
      metal: std('#9aa1a8', { metalness: 0.6, roughness: 0.4 }), darkMetal: std('#3c4046', { metalness: 0.5, roughness: 0.5 }), yellow: std('#e8b923'),
      lamp: new THREE.MeshStandardMaterial({ color: 0xfff4d6, emissive: 0xffd88a, emissiveIntensity: 0 }), lampOff: std('#555'),
      winGlow: new THREE.MeshStandardMaterial({ color: 0x5d6a78, emissive: 0xffcf7a, emissiveIntensity: 0, roughness: 0.4, metalness: 0.2 }), // GP-10: neighbours' windows, lit after dark
      trunk: std('#6b4f35'), leaf: std('#4f7a3a'), leaf2: std('#5e8a41'), fence: std('#8b9096', { metalness: 0.5, roughness: 0.5 }),
      mesh: new THREE.MeshStandardMaterial({ color: 0x8b9096, transparent: true, opacity: 0.35, side: THREE.DoubleSide, metalness: 0.4 }),
      canopy: std('#e9e4d8', { transparent: true, opacity: 0.88, side: THREE.DoubleSide }), hvac: std('#c7ccd1', { metalness: 0.35, roughness: 0.5 }),
      scaffold: new THREE.LineBasicMaterial({ color: 0xe8b923 }), build: std('#cfc7b5', { transparent: true, opacity: 0.8 }),
      skin: [std('#f1c9a5'), std('#d9a57a'), std('#a8714a'), std('#6e4a2f')],
      hair: [std('#2b2320', { roughness: 0.7 }), std('#4a3426', { roughness: 0.7 }), std('#7a5434', { roughness: 0.7 }), std('#b89466', { roughness: 0.7 }), std('#8d8a86', { roughness: 0.7 })], // VA-01
      plate: std('#e9e6dc', { roughness: 0.6 }), grille: std('#23272c', { roughness: 0.5, metalness: 0.4 }), // VA-01
      stair: std('#a9a399'), rest: std('#dfe9ee'), restDoor: std('#4a7a96'), water: std('#3f86b8', { metalness: 0.3 }), xfmr: std('#6f8a6a', { metalness: 0.3, roughness: 0.6 }), offBadge: new THREE.MeshBasicMaterial({ color: 0xd2452f }),
      cart: std('#2f7fb8', { metalness: 0.3 }), cartDmg: std('#8a3a2a'), boxc: std('#b98d5a'),
      elevShaft: std('#9aa4ad', { transparent: true, opacity: 0.45 }), elevCab: std('#d9dee3', { metalness: 0.4 }),
      head: new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff0c0, emissiveIntensity: 0 }), tail: new THREE.MeshStandardMaterial({ color: 0x8a1c1c, emissive: 0xff2a2a, emissiveIntensity: 0 }),
    };
  }
  setupLights() {
    this.hemi = new THREE.HemisphereLight(0xdfeaf5, 0x5b6b43, 0.9); this.scene.add(this.hemi);
    const sun = new THREE.DirectionalLight(0xfff1d8, 2.2); sun.castShadow = true;
    sun.shadow.mapSize.set(this.mobile ? 1024 : 2048, this.mobile ? 1024 : 2048); const sc = sun.shadow.camera; sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 140;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
    this.sun = sun; this.scene.add(sun); this.scene.add(sun.target);
    this.ambient = new THREE.AmbientLight(0x6a7da8, 0.0); this.scene.add(this.ambient);
  }
  resizeWorld() { // a property of a different size was attached: rebuild the world-sized planes, textures and scenery
    const s = this.sim.s;
    if (this.worldW === s.W && this.worldH === s.H) {
      // Maple and Comeback share dimensions: a property switch still needs its own setting.
      if (this.environmentKey !== this.sceneryKey()) {
        this.clearGroup(this.envG); this.buildEnvironment(); this.lastGroundT = -1e9;
      }
      return;
    }
    this.worldW = s.W; this.worldH = s.H;
    const redo = (mesh, cw, ch, y) => {
      const cv = mkCanvas(cw, ch), t = tex(cv); if (mesh.material.map) mesh.material.map.dispose(); mesh.material.map = t; mesh.material.needsUpdate = true;
      mesh.geometry.dispose(); mesh.geometry = new THREE.PlaneGeometry(s.W, s.H); mesh.position.set(s.W / 2, y ?? mesh.position.y, s.H / 2); return [cv, t];
    };
    [this.groundCanvas, this.groundTex] = redo(this.ground, s.W * CELL, s.H * CELL);
    [this.f2Canvas, this.f2Tex] = redo(this.f2Plate, s.W * CELL, s.H * CELL);
    [this.ovCanvas, this.ovTex] = redo(this.ovPlane, s.W * 16, s.H * 16); this.ovTex.magFilter = THREE.NearestFilter;
    this.outer.position.set(s.W / 2, -0.02, s.H / 2);
    this.clearGroup(this.envG); this.buildEnvironment();
  }
  sceneryKey() {
    const s = this.sim.s, p = s.parcel;
    return [s.W, s.H, p.x0, p.y0, p.x1, p.y1, Object.hasOwn(SCENERY, s.scenario?.id) ? s.scenario.id : 'default:' + this.treeSpecies()].join(':');
  }
  buildEnvironment() {
    const s = this.sim.s, p = s.parcel;
    this.environmentKey = this.sceneryKey();
    this.environment = Object.hasOwn(SCENERY, s.scenario?.id) ? SCENERY[s.scenario.id] : null;
    this.outer.material.color.set(this.environment?.outer || '#86b85a');
    this.envLeaves = null; this.envEvergreen = false; this.foliageMats = []; this.nightMats = []; this.seasonKey = null;
    if (this.environment) { this.buildScenarioEnvironment(s.scenario.id, this.environment); return; }
    // GP-10 U2: trees grow in groves near the property (no sparse scatter fading into the haze), and their
    // species follows the property's name (Oak Ridge, Cedar Point, Willow Creek, Pine Hollow). Presentation only.
    const species = this.treeSpecies(), spots = [];
    const nb = []; for (let k = 0; k < 5; k++) { const w = 5 + hash(k) * 4; nb.push([3 + k * 9 + hash(k + 7) * 2, w]); }
    const nearNeighbour = (x, y) => nb.some(([cx, w]) => Math.abs(x - cx) < w / 2 + 1 && Math.abs(y - (p.y0 - 7)) < 3.2);
    for (let k = 0; k < 420 && spots.length < 120; k++) {
      const x = p.x0 - 15 + hash(k * 3 + 1) * (p.x1 - p.x0 + 30), y = p.y0 - 17 + hash(k * 7 + 2) * (p.y1 - p.y0 + 18);
      if (x > p.x0 - 1.2 && x < p.x1 + 2.2 && y > p.y0 - 1.2 && y < p.y1 + 5.5) continue;
      if (y > p.y1 + 0.8) continue; // street band + foreground stays clear
      if (nearNeighbour(x, y)) continue;
      const grove = hash(Math.floor((x + 40) / 6) * 31 + Math.floor((y + 40) / 6) * 17 + 5);
      if (grove > 0.62 && hash(k * 19 + 3) > 0.12) continue; // clearings between groves
      spots.push([x, y, 0.75 + hash(k * 11) * 0.85]);
    }
    for (let x = 1; x < s.W; x += 5) spots.push([x + 0.5, p.y1 + 4.8, 0.55]);
    const tall = species === 'pine' || species === 'cedar';
    const trunkG = new THREE.CylinderGeometry(0.08, 0.12, 1, 6);
    const leafG = species === 'pine' ? new THREE.ConeGeometry(0.62, 1.7, 7) : species === 'cedar' ? new THREE.ConeGeometry(0.42, 2.1, 7) : new THREE.IcosahedronGeometry(0.7, 1);
    const trunks = new THREE.InstancedMesh(trunkG, this.mat.trunk, spots.length), leaves = new THREE.InstancedMesh(leafG, this.mat.leaf, spots.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    spots.forEach(([x, y, k], i) => {
      m.compose(v.set(x, 0.5 * k, y), q.identity(), sc.set(k, k, k)); trunks.setMatrixAt(i, m);
      if (tall) { q.setFromEuler(new THREE.Euler(0, hash(i + 9) * 3, 0)); m.compose(v.set(x, (species === 'cedar' ? 1.45 : 1.3) * k, y), q, sc.set(k, k * (0.9 + hash(i + 8) * 0.3), k)); }
      else if (species === 'willow') { q.setFromEuler(new THREE.Euler(0, hash(i + 9) * 3, 0)); m.compose(v.set(x, 1.05 * k, y), q, sc.set(k * 1.45, k * 0.85, k * 1.45)); }
      else { q.setFromEuler(new THREE.Euler(hash(i) * 3, hash(i + 9) * 3, 0)); m.compose(v.set(x, 1.25 * k, y), q, sc.set(k * (1.0 + hash(i+4)*.25), k * (1.12 + hash(i+8)*.30), k * 1.1)); }
      leaves.setMatrixAt(i, m);
      leaves.setColorAt(i, new THREE.Color().setHSL(0.25 + hash(i * 5) * 0.04, 0.30, 0.40 + hash(i * 13) * 0.12));
    });
    trunks.castShadow = leaves.castShadow = true; this.envG.add(trunks, leaves);
    this.envLeaves = leaves; this.envEvergreen = tall; this.foliageMats = []; this.seasonKey = null; // GP-07 seasonal recolour
    // Willow Creek: the creek that names it runs behind the trees.
    if (species === 'willow') {
      const creek = new THREE.Mesh(this.geo.box, new THREE.MeshStandardMaterial({ color: 0x5f8fa6, roughness: 0.35, metalness: 0.1 }));
      creek.scale.set(p.x1 - p.x0 + 40, 0.03, 2.4); creek.position.set((p.x0 + p.x1) / 2, 0.0, p.y0 - 13.5); creek.receiveShadow = true; creek.castShadow = false; this.envG.add(creek);
    }
    // neighbours: a couple of simple buildings across the street for context; their windows light up after dark
    const wins = [];
    for (let k = 0; k < 5; k++) {
      const b = new THREE.Mesh(this.geo.box, new THREE.MeshStandardMaterial({ color: ['#d6cbb6', '#c3d0d0', '#dcd2c0', '#c4cbbd', '#d2c5b5'][k], map:this.tx.facade, roughness: 0.9 }));
      const w = 5 + hash(k) * 4, h = 1.6 + hash(k + 3) * 1.8;
      b.scale.set(w, h, 4); b.position.set(3 + k * 9 + hash(k + 7) * 2, h / 2, p.y0 - 7); b.castShadow = b.receiveShadow = true; this.envG.add(b);
      const roof = new THREE.Mesh(this.geo.box, this.mat.roof); roof.scale.set(w + .16, .12, 4.16); roof.position.set(b.position.x, h + .06, b.position.z); roof.castShadow = true; this.envG.add(roof);
      for (let fl = 0.55; fl < h - 0.35; fl += 1.05) for (let c = 0; c < Math.floor(w / 1.4); c++) if (hash(k * 41 + c * 7 + Math.round(fl * 10)) < 0.7) wins.push([b.position.x - w / 2 + 0.8 + c * 1.4, fl + 0.25, p.y0 - 5 + 0.03]);
    }
    if (wins.length) {
      const wm = new THREE.InstancedMesh(this.geo.box, this.mat.winGlow, wins.length);
      wins.forEach(([x, y, z], i) => { m.compose(v.set(x, y, z), q.identity(), sc.set(0.7, 0.45, 0.05)); wm.setMatrixAt(i, m); });
      wm.castShadow = false; wm.receiveShadow = false; this.envG.add(wm);
    }
  }
  // GP-10 U1: a career listing's tree species comes from its name; everything else keeps the broadleaf default.
  treeSpecies() {
    const n = String(this.siteName || '');
    return /^Pine\b/.test(n) ? 'pine' : /^Cedar Point\b/.test(n) ? 'cedar' : /^Willow\b/.test(n) ? 'willow' : 'oak';
  }
  buildScenarioEnvironment(id, palette) {
    const s = this.sim.s, p = s.parcel, batches = new Map(); this.envSign = null;
    const group = new THREE.Group(); group.name = 'scenery-' + id; this.envG.add(group);
    // Batch repeated primitives by material. Decorative scenery adds no shadow-map passes.
    // Keep the parcel, its boundary and the entire entrance/foreground free of new props.
    const put = (shape, color, x, y, z, w, h, d) => {
      if (x + w / 2 > p.x0 - 1.2 && x - w / 2 < p.x1 + 1.2 && z + d / 2 > p.y0 - 1.2 && z - d / 2 < p.y1 + 1.2) return;
      if (z + d / 2 > p.y1 + .5) return;
      const key = shape + color;
      if (!batches.has(key)) batches.set(key, { shape, color, placements: [] });
      batches.get(key).placements.push([x, y, z, w, h, d]);
    };
    const box = (color, x, y, z, w, h, d) => put('box', color, x, y, z, w, h, d);
    const pad = (x, z, w, d, color = palette.trim) => box(color, x, -.005, z, w, .025, d);
    const tree = (x, z, k = 1) => {
      put('cyl', '#75634d', x, .65 * k, z, .16 * k, 1.3 * k, .16 * k);
      put('sph', palette.leaf, x, 1.65 * k, z, 1.6 * k, 1.8 * k, 1.6 * k);
    };
    const building = (x, z, w, d, h, color = palette.wall) => {
      box(color, x, h / 2, z, w, h, d);
      box(palette.roof, x, h + .09, z, w + .2, .18, d + .2);
    };
    const rear = p.y0 - 7;
    if (id === 'comeback') {
      // Dry trade yard: low corrugated sheds, loading doors, stacked containers and scrub.
      for (let k = 0; k < 3; k++) {
        const x = 4 + k * 12;
        pad(x, rear, 11, 9, '#b3a58d'); building(x, rear, 9, 5.5, 2.6);
        for (let n = 0; n < 3; n++) {
          box(palette.trim, x - 2.7 + n * 2.7, 1, rear + 2.78, 1.8, 2, .06);
          for (let rib = 0; rib < 5; rib++) box(palette.roof, x - 4.2 + (n * 5 + rib) * .58, 1.4, rear + 2.82, .035, 2.4, .04);
        }
      }
      for (const x of [p.x0 - 5, p.x1 + 5]) for (let k = 0; k < 3; k++) {
        const z = p.y0 + 4 + k * 8;
        box(k % 2 ? '#956b51' : '#687d78', x, .8, z, 3, 1.6, 5);
        for (let rib = 0; rib < 8; rib++) box(palette.roof, x + 1.52, .8, z - 2.1 + rib * .6, .035, 1.5, .055);
        put('sph', palette.leaf, x - 2, .28, z + 2.6, .8, .55, .8);
      }
      for (let k = 0; k < 8; k++) tree(-9 + k * 8, rear - 10, .65 + hash(k) * .3);
    } else if (id === 'turnaround') {
      // Established suburb: pitched-roof houses, brick shops, garden hedges and mature trees.
      for (let k = 0; k < 5; k++) {
        const x = 1 + k * 9;
        pad(x, rear, 7.8, 9, '#8d9b75'); building(x, rear, 5.5, 4.5, 2, k % 2 ? '#bca99b' : palette.wall);
        put('cone', palette.roof, x, 2.8, rear, 7, 1.6, 6.2);
        box('win:' + palette.trim, x - 1.5, 1.2, rear + 2.28, 1, .8, .05);
        box('win:' + palette.trim, x + 1.5, 1.2, rear + 2.28, 1, .8, .05);
        box('#806c5d', x, .7, rear + 2.3, .7, 1.4, .06);
        tree(x + 3.3, rear + 2.6, .95);
      }
      for (const x of [p.x0 - 5, p.x1 + 5]) for (let k = 0; k < 4; k++) {
        const z = p.y0 + 3 + k * 7;
        tree(x, z, 1.15 + hash(k + 12) * .2);
        box(palette.leaf, x, .35, z + 2.6, 2.5, .7, 1);
      }
      building(p.x1 + 9, rear - 1, 6, 6, 2.5, '#98735e');
    } else if (id === 'vertical') {
      // Urban infill: layered masonry blocks, a taller rear skyline and narrow side streets.
      for (let row = 0; row < 2; row++) for (let k = 0; k < 6; k++) {
        const x = -3 + k * 8, z = rear - row * 12, h = row ? 7 + hash(k + 31) * 3 : 3.8 + hash(k) * 1.3;
        const wall = k % 2 ? palette.trim : palette.wall;
        pad(x, z, 7.8, 9, '#777e83'); building(x, z, 6.5, 6, h, wall);
        for (let floor = 1; floor < h - .4; floor += 1.15) for (let col = 0; col < 3; col++) {
          box('win:' + palette.roof, x - 2 + col * 2, floor, z + 3.03, .85, .6, .05);
          box('win:' + palette.roof, x + 3.28, floor, z - 2 + col * 2, .05, .6, .85);
        }
        box(palette.roof, x + 1.3, h + .5, z, 1.7, .7, 1.5);
      }
      for (const x of [p.x0 - 5.5, p.x1 + 5.5]) for (let k = 0; k < 3; k++) {
        const z = p.y0 + 3 + k * 8;
        pad(x, z, 6.8, 7.5, '#777e83'); building(x, z, 4.2, 5, 2.8, palette.trim);
        box(palette.roof, x, 1.3, z + 2.53, 2.8, 1.8, .05);
      }
      for (let k = 0; k < 4; k++) tree(p.x0 - 9, p.y0 + 2 + k * 8, .65);
    } else if (id === 'climate') {
      // Modern business park: broad glass-fronted offices, a records depot and ordered landscaping.
      for (let k = 0; k < 3; k++) {
        const x = 4 + k * 14;
        pad(x, rear, 12.5, 10, '#c4cbc7'); building(x, rear, 10, 6, 3.4);
        box('win:' + palette.trim, x, 1.85, rear + 3.04, 8.6, 2.5, .08);
        box(palette.wall, x, 1.9, rear + 3.1, .18, 2.6, .12);
        box(palette.roof, x, 2.9, rear + 3.6, 5, .15, 1.4);
        for (const dx of [-3, 3]) box(palette.trim, x + dx, 3.8, rear - .4, 1.8, .6, 1.3);
      }
      for (const x of [p.x0 - 5, p.x1 + 5]) for (let k = 0; k < 4; k++) {
        const z = p.y0 + 3 + k * 7;
        pad(x, z, 3, 3, '#c4cbc7'); tree(x, z, .8);
        box(palette.leaf, x, .3, z + 2.4, 2.4, .6, 1);
      }
      building(p.x1 + 11, rear - 2, 8, 8, 2.7, palette.wall);
      for (let k = 0; k < 3; k++) box(palette.roof, p.x1 + 8.5 + k * 2.4, 1, rear + 2.04, 1.6, 2, .06);
    } else if (id === 'ratereset') {
      // Working harbor behind the yard: the quay, a fishing pier with moored trawlers, a marina with sailboat masts,
      // a fuel dock and a travel-lift crane. Decoration only, outside the parcel; nothing here is a simulation object.
      box(palette.water, p.x0 + (p.x1 - p.x0) / 2, .005, -16, 120, .02, 30);
      box(palette.concrete, p.x0 + (p.x1 - p.x0) / 2, .04, -.1, 120, .1, 1.6);
      // fishing pier and trawlers (west)
      box(palette.deck, 11, .3, -9.5, 3, .16, 17);
      for (let k = 0; k < 6; k++) for (const dx of [-1.3, 1.3]) put('cyl', palette.deck, 11 + dx, -.1, -2.5 - k * 3, .25, .9, .25);
      const trawler = (x, z, hull) => {
        box(hull, x, .35, z, 2.2, .7, 6); box(palette.white, x, 1.15, z + 1.2, 1.6, 1, 1.8);
        put('cyl', palette.wall, x, 2.2, z - .8, .14, 2.6, .14); box(palette.trim, x, .72, z, 2.3, .08, 6.1);
      };
      trawler(7.6, -6, palette.hull); trawler(14.4, -8.5, palette.trim); trawler(7.6, -14, palette.hull);
      // marina with sailboats (east)
      box(palette.deck, 33, .22, -4, 16, .12, 1.4);
      for (let k = 0; k < 4; k++) box(palette.deck, 26.5 + k * 4.4, .22, -9, 1, .12, 9);
      for (let k = 0; k < 4; k++) for (const dx of [-1.2, 1.2]) {
        const x = 26.5 + k * 4.4 + dx, z = -7.5 - (k % 2) * 3;
        box(palette.white, x, .3, z, .9, .5, 3.2); put('cyl', palette.wall, x, 2.6, z, .08, 4.6, .08);
      }
      // fuel dock (far west) and travel-lift crane on the quay (far east)
      box(palette.deck, -4, .22, -3.5, 4, .12, 3); box(palette.trim, -4.8, .7, -3, .5, .9, .5); box(palette.trim, -3.2, .7, -3, .5, .9, .5);
      for (const [dx, dz] of [[-1.5, -1.6], [1.5, -1.6], [-1.5, 1.6], [1.5, 1.6]]) put('cyl', palette.crane, p.x1 + 6 + dx, 1.8, -4 + dz, .3, 3.6, .3);
      box(palette.crane, p.x1 + 6, 3.7, -4, 3.6, .4, 3.8); box(palette.hull, p.x1 + 6, 1.2, -4, 2, .9, 5.5);
      // wharf sheds and a few salt-bent trees along the side streets
      for (const x of [p.x0 - 5, p.x1 + 5.5]) for (let k = 0; k < 3; k++) {
        const z = p.y0 + 4 + k * 8;
        pad(x, z, 6.5, 7, palette.concrete); building(x, z, 4.4, 5.5, 2.4, k % 2 ? palette.wall : '#9ba5a8');
        box(palette.trim, x + (x < p.x0 ? 2.25 : -2.25), 1, z, .06, 1.8, 2.2);
      }
      for (let k = 0; k < 4; k++) tree(p.x0 - 9, p.y0 + 3 + k * 7, .7 + hash(k + 40) * .2);
      for (let k = 0; k < 3; k++) put('sph', palette.trim, 20 + k * 3, .25, -20 - k * 2, .5, .5, .5); // mooring buoys
    } else if (id === 'freightlift') {
      // Old warehouse district: long brick warehouses with sawtooth roofs, a chimney stack, a water tower and a rail spur.
      for (let k = 0; k < 3; k++) {
        const x = 4 + k * 12;
        pad(x, rear, 11.5, 9, '#8a8478'); building(x, rear, 10, 6, 3.2);
        for (let t = 0; t < 5; t++) { box(palette.roof, x - 4 + t * 2, 3.7, rear, 1.2, .8, 6); box('win:' + palette.glass, x - 3.38 + t * 2, 3.66, rear, .05, .62, 5.6); }
        for (let c = 0; c < 4; c++) box('win:' + palette.glass, x - 3.6 + c * 2.4, 2.1, rear + 3.03, 1.2, .8, .05);
        box(palette.trim, x, .9, rear + 3.04, 2.2, 1.8, .06);
      }
      put('cyl', palette.wall, 30, 4, rear - 6, .9, 8, .9);
      for (const [dx, dz] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) put('cyl', palette.rail, -6 + dx, 2, rear - 4 + dz, .14, 4, .14);
      put('cyl', palette.trim, -6, 4.8, rear - 4, 2.4, 1.6, 2.4); put('cone', palette.roof, -6, 5.95, rear - 4, 2.6, .7, 2.6);
      for (const dz of [-.45, .45]) box(palette.rail, (p.x0 + p.x1) / 2, .05, rear - 6.5 + dz, 70, .06, .1);
      for (let k = 0; k < 38; k++) box(palette.tie, -16 + k * 1.8, .02, rear - 6.5, .3, .04, 1.3);
      for (const x of [p.x0 - 5.5, p.x1 + 5.5]) for (let k = 0; k < 3; k++) {
        const z = p.y0 + 3 + k * 7;
        pad(x, z, 6.8, 7.5, '#8a8478'); building(x, z, 4.2, 5.5, 3.4, k % 2 ? palette.wall : '#86503c');
        for (let fl = 0; fl < 2; fl++) for (let c = 0; c < 3; c++) box('win:' + palette.glass, x + (x < p.x0 ? 2.13 : -2.13), 1 + fl * 1.3, z - 1.8 + c * 1.8, .05, .7, .8);
      }
    } else if (id === 'campus') {
      // State University next door: red-brick halls with white porticos, a clock tower, the quad and student housing.
      for (let k = 0; k < 3; k++) {
        const x = 5 + k * 15;
        pad(x, rear, 12, 9, palette.path); building(x, rear, 10, 5.5, 3);
        put('cone', palette.roof, x, 3.85, rear, 11, 1.4, 6.4);
        for (let fl = 0; fl < 2; fl++) for (let c = 0; c < 5; c++) box('win:' + palette.glass, x - 4 + c * 2, .9 + fl * 1.1, rear + 2.78, .8, .65, .05);
        box(palette.trim, x, .75, rear + 2.8, 1.3, 1.5, .06);
        for (const dx of [-1, 1]) put('cyl', palette.trim, x + dx * .95, .9, rear + 3.3, .22, 1.8, .22);
      }
      box(palette.wall, 12.5, 3, rear - 6, 1.8, 6, 1.8); put('cone', palette.roof, 12.5, 6.9, rear - 6, 2.4, 1.8, 2.4);
      box(palette.trim, 12.5, 5.2, rear - 5.08, .9, .9, .05);
      pad((p.x0 + p.x1) / 2, rear - 7.5, 44, 1.1, palette.path);
      for (let k = 0; k < 9; k++) tree(-4 + k * 6.5, rear - 10, .85 + hash(k + 70) * .25);
      for (const x of [p.x0 - 5, p.x1 + 5]) for (let k = 0; k < 3; k++) {
        const z = p.y0 + 4 + k * 8;
        pad(x, z, 6.5, 7, palette.path); building(x, z, 4, 6, 3.6, k % 2 ? '#b9a48c' : palette.wall);
        for (let fl = 0; fl < 3; fl++) for (let c = 0; c < 3; c++) box('win:' + palette.glass, x + (x < p.x0 ? 2.03 : -2.03), .7 + fl * 1.05, z - 2 + c * 2, .05, .55, .8);
      }
    } else if (id === 'grandopening') {
      // A brand-new subdivision: fresh houses on graded lots, two still in timber frame, young street trees.
      for (let k = 0; k < 5; k++) {
        const x = 2 + k * 9, z = rear;
        pad(x, z, 8, 8, palette.lot);
        if (k === 1 || k === 3) {
          box(palette.slab, x, .06, z, 4.4, .12, 4);
          for (const [dx, dz] of [[-2, -1.8], [2, -1.8], [-2, 1.8], [2, 1.8], [0, -1.8], [0, 1.8]]) box(palette.trim, x + dx, 1, z + dz, .14, 2, .14);
          for (const dz of [-1.8, 1.8]) box(palette.trim, x, 2, z + dz, 4.2, .14, .14);
          for (const dx of [-2, 2]) box(palette.trim, x + dx, 2, z, .14, .14, 3.7);
        } else {
          building(x, z, 4.6, 4, 2); put('cone', palette.roof, x, 2.75, z, 5.8, 1.3, 5.2);
          for (const dx of [-1.2, 1.2]) box('win:' + palette.glass, x + dx, 1.1, z + 2.03, .9, .7, .05);
          box('#7a5a42', x, .6, z + 2.04, .6, 1.2, .05);
        }
        tree(x + 3.4, z + 3, .45);
      }
      box(palette.asphalt, (p.x0 + p.x1) / 2, .02, rear - 6, 64, .04, 3);
      for (const x of [p.x0 - 5, p.x1 + 5]) for (let k = 0; k < 3; k++) {
        const z = p.y0 + 4 + k * 8;
        pad(x, z, 5, 6, k === 1 ? palette.lot : palette.sod);
        if (k !== 1) { building(x, z, 3.6, 4, 1.9); put('cone', palette.roof, x, 2.6, z, 4.8, 1.2, 5.2); }
        else for (let n = 0; n < 4; n++) box(palette.trim, x - 1.5 + n, .3, z - 2, .06, .6, .06);
      }
    } else if (id === 'stormseason') {
      // Open highway country: a drainage ditch, a utility line on timber poles, a truck stop and a storm-bent windbreak.
      box(palette.water, (p.x0 + p.x1) / 2, .005, rear - 2.6, 72, .02, 1.6);
      for (let k = 0; k < 9; k++) { const x = -12 + k * 8.5; put('cyl', palette.pole, x, 2.4, rear - 5, .16, 4.8, .16); box(palette.pole, x, 4.6, rear - 5, .1, .1, 1.6); }
      for (const dz of [-.7, .7]) box(palette.wire, (p.x0 + p.x1) / 2, 4.66, rear - 5 + dz, 72, .03, .03);
      pad(33, rear - 1, 13, 8, palette.concrete);
      for (const dx of [-3.5, 3.5]) for (const dz of [-1.6, 1.6]) put('cyl', palette.trim, 30 + dx, 1.2, rear - 1 + dz, .2, 2.4, .2);
      box(palette.canopy, 30, 2.5, rear - 1, 9, .3, 4.6);
      building(37.5, rear - 1, 4, 4.5, 2.3); box('win:' + palette.glass, 37.5, 1, rear + 1.28, 2.8, 1.1, .05); for (const dz of [-1, 1]) box('win:' + palette.glass, 35.47, 1.2, rear - 1 + dz, .05, .7, 1);
      for (let k = 0; k < 10; k++) tree(-10 + k * 7, rear - 10, .75 + hash(k + 90) * .3);
      for (const x of [p.x0 - 5, p.x1 + 5]) for (let k = 0; k < 3; k++) {
        const z = p.y0 + 4 + k * 8;
        if (k === 1) { building(x, z, 4, 5, 2.4); put('cone', palette.roof, x, 3.2, z, 4.8, 1.2, 5.8); for (const dz of [-1.3, 1.3]) box('win:' + palette.glass, x + (x < p.x0 ? 2.03 : -2.03), 1.2, z + dz, .05, .7, .9); }
        else for (let b = 0; b < 3; b++) put('cyl', palette.hay, x - 1 + b, .45, z + (b % 2) * .6, .9, .9, .9);
      }
    } else if (id === 'chainnextdoor') {
      // A city block where Vaultline, the national chain, is putting up a big climate-controlled store; its crane still stands.
      pad(12, rear - 1, 18, 10, palette.concrete); building(12, rear - 1, 15, 7, 4.8);
      box(palette.brand, 12, 4.2, rear + 2.53, 15.1, .9, .05);
      for (let c = 0; c < 6; c++) box('win:' + palette.glass, 6 + c * 2.4, 2.1, rear + 2.53, 1.6, 1.5, .05);
      box(palette.brand, 12, 1, rear + 2.55, 2.4, 2, .06);
      box(palette.crane, 21.5, 5.5, rear - 4, .5, 11, .5); box(palette.crane, 17.5, 10.8, rear - 4, 10, .4, .4); box(palette.trim, 23.6, 10.2, rear - 4, 1.2, 1, 1);
      for (let k = 0; k < 2; k++) {
        const x = 30 + k * 9, h = 3.6 + k * 1.4;
        pad(x, rear, 8, 9, palette.concrete); building(x, rear, 6.5, 6, h, k ? palette.trim : '#b7aa98');
        for (let floor = 1; floor < h - .4; floor += 1.15) for (let col = 0; col < 3; col++) box('win:' + palette.glass, x - 2 + col * 2, floor, rear + 3.03, .85, .6, .05);
      }
      for (const x of [p.x0 - 5, p.x1 + 5]) for (let k = 0; k < 3; k++) {
        const z = p.y0 + 4 + k * 8;
        pad(x, z, 6.5, 7, palette.concrete); building(x, z, 4, 5.5, 2.6, k % 2 ? palette.trim : '#c9bfae');
        box('win:' + palette.glass, x + (x < p.x0 ? 2.03 : -2.03), .9, z, .05, 1.1, 3.4);
      }
      this.envSign = { text: 'VAULTLINE', bg: palette.brand, x: 12, y: 4.2, z: rear + 2.58, w: 6, h: 1.1 };
    }
    const matrix = new THREE.Matrix4(), rotation = new THREE.Quaternion();
    for (const { shape, color, placements } of batches.values()) {
      const win = color.startsWith('win:'); // GP-10: window panes light up after dark (one shared batch per colour)
      const material = new THREE.MeshStandardMaterial(win ? { color: color.slice(4), roughness: .45, emissive: 0xffcf7a, emissiveIntensity: 0 } : { color, roughness: .9 });
      if (win) this.nightMats.push(material);
      if (color === palette.leaf || color === palette.grass) this.foliageMats.push({ m: material, base: material.color.clone(), grass: color !== palette.leaf }); // GP-07
      if (color === palette.roof) this.foliageMats.push({ m: material, base: material.color.clone(), roof: true });
      const mesh = new THREE.InstancedMesh(this.geo[shape], material, placements.length);
      placements.forEach(([x, y, z, w, h, d], i) => {
        matrix.compose(new THREE.Vector3(x, y, z), rotation, new THREE.Vector3(w, h, d)); mesh.setMatrixAt(i, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true; mesh.receiveShadow = true; mesh.castShadow = false;
      group.add(mesh);
    }
    if (this.envSign) { // a painted fascia sign is a plain plane, not a batch
      const E = this.envSign; this.envSign = null;
      const sign = new THREE.Mesh(this.geo.plane, new THREE.MeshBasicMaterial({ map: signTexture(E.text, E.bg) }));
      sign.scale.set(E.w, E.h, 1); sign.position.set(E.x, E.y, E.z); group.add(sign);
    }
  }
  // graphics level: 2 = full, 1 = lighter (lower resolution + smaller shadows), 0 = lowest (DPR 1, no shadows)
  setQuality(q) {
    q = Math.max(0, Math.min(2, q)); if (q === this.quality) return; this.quality = q; setDetailForQuality(q);
    const dpr = window.devicePixelRatio || 1;
    this.r.setPixelRatio(q === 2 ? Math.min(dpr, 2) : q === 1 ? Math.min(dpr, 1.5) : 1);
    const ms = q === 2 ? (this.mobile ? 1024 : 2048) : 512;
    this.sun.castShadow = q > 0;
    if (this.sun.shadow.mapSize.x !== ms) { this.sun.shadow.mapSize.set(ms, ms); if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } }
    this.resize();
  }
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    this.r.setSize(w, h, false); this.aspect = w / h; this.updateCamera(); if (this.post) this.post.resize();
    if (this.fpCam) { this.fpCam.aspect = this.aspect; this.fpCam.updateProjectionMatrix(); } // MG-HUB-1 first-person camera
  }
  updateCamera() {
    this.camV = (this.camV || 0) + 1;
    const f = this.frustum / this.zoom, a = this.aspect || 1;
    const c = this.camera; c.left = -f * a / 2; c.right = f * a / 2; c.top = f / 2; c.bottom = -f / 2; c.updateProjectionMatrix();
    const el = this.camElev || 0.72, d = 80;
    c.position.set(this.center.x + Math.sin(this.azimuth) * Math.cos(el) * d, Math.sin(el) * d, this.center.z + Math.cos(this.azimuth) * Math.cos(el) * d);
    c.lookAt(this.center);
  }
  pan(dx, dy) { // screen pixels
    const f = this.frustum / this.zoom, h = this.canvas.clientHeight || 1; const k = f / h;
    const right = new THREE.Vector3(Math.cos(this.azimuth), 0, -Math.sin(this.azimuth));
    const fwd = new THREE.Vector3(-Math.sin(this.azimuth), 0, -Math.cos(this.azimuth));
    this.center.addScaledVector(right, -dx * k).addScaledVector(fwd, dy * k / Math.sin(this.camElev || 0.72));
    const s = this.sim.s; this.center.x = Math.max(-4, Math.min(s.W + 4, this.center.x)); this.center.z = Math.max(-4, Math.min(s.H + 4, this.center.z));
    this.updateCamera();
  }
  highlightProject(b) {
    if (this.projectMark) { this.scene.remove(this.projectMark); this.projectMark.material.dispose(); }
    const line = new THREE.LineSegments(this.geo.edges, new THREE.LineBasicMaterial({color:0x6ebd83,transparent:true,opacity:.9,depthTest:false}));
    line.scale.set(b.w+.12,.12,b.h+.12); line.position.set(b.x+b.w/2,.16,b.y+b.h/2);
    line.renderOrder = 34; this.scene.add(line); this.projectMark = line; this.projectMarkUntil = performance.now()+6000;
  }
  fitProperty(rect, framePoints = null) { // frame the whole parcel inside the uncovered screen area
    const s = this.sim.s, w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    rect = rect || { top: 60, bottom: h - 80, left: 8, right: w - 8 };
    // Project actual built footprints, avoiding the empty corners of an L-shaped estate.
    const points = framePoints ? framePoints.slice() : [];
    if (!framePoints) for (const o of Object.values(s.objects)) {
      if (o.x == null || o.y == null) continue;
      const height = Math.max(2.5, (o.floors || 1) * FLOOR_H + 0.5) + (o.f || 0) * FLOOR_H;
      for (const x of [o.x - 1, o.x + (o.w || 1) + 1])
        for (const y of [o.y - 1, o.y + (o.h || 1) + 1])
          for (const z of [0, height]) points.push([x, y, z]);
    }
    if (!points.length) for (const x of [0, s.W]) for (const y of [0, s.H]) points.push([x, y, 0]);
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    this.center.set((Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...ys) + Math.max(...ys)) / 2); this.updateCamera();
    const bb = () => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y, z] of points) { const p = this.project(x, y, z); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } return { x0, x1, y0, y1 }; };
    let b = bb(); const k = Math.min((rect.right - rect.left) / (b.x1 - b.x0), (rect.bottom - rect.top) / (b.y1 - b.y0)) * 0.97;
    this.zoom = Math.max(0.25, Math.min(4.2, this.zoom * k)); this.updateCamera();
    b = bb(); this.pan((rect.left + rect.right) / 2 - (b.x0 + b.x1) / 2, (rect.top + rect.bottom) / 2 - (b.y0 + b.y1) / 2);
    this.tapZoom = { sim: this.sim, step: 0, base: this.zoom, rect: { ...rect } };
  }
  // Opening view only: Go Vertical and Climate Boom start on a nearly empty lot, where the footprint fit closes in
  // on the lone office and hides the setting. Keep the office and entrance at the centre of the uncovered screen,
  // pulled back far enough that the neighbouring setting shows; zoom buttons then close in on the property.
  // Saved cameras, the Fit button and the double-tap cycle keep the normal footprint framing.
  fitOpening(rect) {
    const s = this.sim.s, setting = OPENING_SETTING[s.scenario?.id];
    if (!setting) return false;
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    rect = rect || { top: 60, bottom: h - 80, left: 8, right: w - 8 };
    this.fitProperty(rect); const cycle = this.tapZoom;
    const built = Object.values(s.objects).filter(o => o.type === 'office' || o.type === 'gate');
    if (!built.length) return false;
    const x0 = Math.min(...built.map(o => o.x)), x1 = Math.max(...built.map(o => o.x + (o.w || 1)));
    const y0 = Math.min(...built.map(o => o.y)), y1 = Math.max(...built.map(o => o.y + (o.h || 1)));
    this.zoom = Math.max(0.3, Math.min(4.2, this.zoom * setting.zoom)); this.updateCamera();
    const p = this.project((x0 + x1) / 2, (y0 + y1) / 2 - setting.back, 0);
    this.pan((rect.left + rect.right) / 2 - p.x, (rect.top + rect.bottom) / 2 - p.y);
    this.tapZoom = cycle;
    return true;
  }
  doubleTapZoom(cx, cy, rect) {
    if (!this.tapZoom || this.tapZoom.sim !== this.sim) this.fitProperty(rect);
    const cycle = this.tapZoom;
    if (cycle.step === 3) { this.fitProperty(rect || cycle.rect); return; }
    cycle.step++;
    // Three evenly spaced levels use the available camera range without saturating early.
    const target = cycle.base * Math.pow(4.2 / cycle.base, cycle.step / 3);
    this.zoomAt(cx, cy, target / this.zoom);
  }
  zoomBy(k) { this.zoom = Math.max(0.3, Math.min(4.2, this.zoom * k)); this.updateCamera(); }
  zoomAt(cx, cy, k) {
    const before = this.cellAt(cx, cy);
    this.zoom = Math.max(0.3, Math.min(4.2, this.zoom * k)); this.updateCamera();
    const after = this.cellAt(cx, cy);
    if (before && after) {
      this.center.x += before.fx - after.fx; this.center.z += before.fy - after.fy;
      const s = this.sim.s;
      this.center.x = Math.max(-4, Math.min(s.W + 4, this.center.x));
      this.center.z = Math.max(-4, Math.min(s.H + 4, this.center.z));
      this.updateCamera();
    }
  }
  rotate(dir) { this.rot = (this.rot + dir + 4) % 4; this.targetAz = this.targetAz + dir * Math.PI / 2; }
  faceYardExtension() {
    // One-time proposal framing from the east/south: show both row and extension doors.
    const base = this.azBase ?? Math.PI / 4, az = base + Math.round((this.targetAz - base) / (2 * Math.PI)) * 2 * Math.PI;
    this.rot = 0; this.azimuth = this.targetAz = az; this.updateCamera();
  }
  lookAt(x, y) { this.center.set(x + 0.5, 0, y + 0.5); this.updateCamera(); }
  // Frame a unit cleanly inside the unobstructed upper viewport above a mobile bottom sheet.
  focusUnitForSheet(x, y, opts = {}) {
    const wx = x + 0.5, wz = y + 0.5;
    this.center.set(wx, 0, wz);
    const minZoom = opts.zoom ?? (this.mobile ? 2.35 : 2.0);
    if (this.zoom < minZoom) this.zoom = Math.max(0.3, Math.min(4.2, minZoom));
    this.updateCamera();
    const h = this.canvas?.clientHeight || 0, w = this.canvas?.clientWidth || 0;
    if (!h || !w) return;
    if (w > 860 && !this.mobile) return;
    let topEdge = 112, bottomEdge = h * (1 - (opts.sheetFraction ?? 0.34));
    if (typeof document !== 'undefined') {
      const topEl = document.querySelector('#top, .topbar, #hud, #controls');
      if (topEl) {
        const tr = topEl.getBoundingClientRect();
        if (tr.bottom > 0 && tr.bottom < h * 0.45) topEdge = tr.bottom + 8;
      }
      const sheetEl = document.querySelector('#ui .sheet');
      if (sheetEl) {
        const sr = sheetEl.getBoundingClientRect();
        if (sr.top > topEdge + 36 && sr.top < h) bottomEdge = sr.top - 8;
      }
    }
    const desiredScreenY = topEdge + Math.max(24, (bottomEdge - topEdge) * 0.54);
    const p = this.project(wx, wz, 0.8);
    this.pan(w / 2 - p.x, desiredScreenY - p.y);
  }
  // Player camera beside (not inside) the save: settled quarter rotation, never a mid-turn angle or tilt.
  camState() { return { v: 1, x: this.center.x, z: this.center.z, zoom: this.zoom, rot: this.rot }; }
  applyCamState(c) { this.center.set(c.x, 0, c.z); this.zoom = c.zoom; this.rot = c.rot; this.azimuth = this.targetAz = this.azBase + c.rot * Math.PI / 2; this.updateCamera(); }
  floorY() { return Number.isInteger(this.view) ? this.view*FLOOR_H : 0; }
  cellAt(cx, cy) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, this.camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -this.floorY()); const pt = new THREE.Vector3();
    if (!rc.ray.intersectPlane(plane, pt)) return null;
    return { x: Math.floor(pt.x), y: Math.floor(pt.z), fx: pt.x, fy: pt.z };
  }
  // PX-02A: the ground cell under a screen point at a given world height (null when the ray misses that plane).
  cellAtHeight(cx, cy, h) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, this.camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -h); const pt = new THREE.Vector3();
    if (!rc.ray.intersectPlane(plane, pt)) return null;
    return { x: Math.floor(pt.x), y: Math.floor(pt.z), fx: pt.x, fy: pt.z };
  }
  project(x, y, h = 0) {
    const v = new THREE.Vector3(x, h, y).project(this.camera);
    const w = this.canvas.clientWidth, hh = this.canvas.clientHeight;
    return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * hh, vis: v.z < 1 && v.z > -1 };
  }

  // ================================================================ GROUND TEXTURES
  // Structure and view changes always repaint. On the hourly refresh only
  // upload the canvases if a visible stain or a loading state changed.
  groundActivity(){
    const s=this.sim.s;
    const parts=loadingStatus(this.sim).map(b=>b.i+':'+b.state);
    for(const f of [0,this.view>0?this.view:1]){
      const dirt=s.dirt[f];
      if(!dirt)continue;
      for(let i=0;i<dirt.length;i++)if(dirt[i]>=.18)parts.push(f+':'+i+':'+dirt[i]);
    }
    return parts.join('|');
  }
  drawGround() {
    this.paintedActivity=this.groundActivity();
    const sim = this.sim, s = sim.s, D = sim.D, g = this.groundCanvas.getContext('2d'), W = s.W, H = s.H, C = CELL;
    const p = s.parcel, K = sim.frontage(); const bays=new Map(loadingStatus(sim).map(b=>[b.i,b.state]));
    const offices=sim.objs('office').filter(o=>o.cstate!=='construction');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, gv = s.ground[i], px = x * C, py = y * C, h = hash(i * 17 + 3);
      let base;
      switch (gv) {
        case G.ASPHALT: base = COL.asphalt; break; case G.CONCRETE: base = COL.concrete; break; case G.STREET: base = COL.street; break;
        case G.LOADING: base = COL.loading; break; case G.PARKING: base = COL.parking; break; case G.SIDEWALK: base = COL.sidewalk; break;
        default: base = this.seasonGrass || this.environment?.grass || COL.grass;
      }
      g.fillStyle = base; g.fillRect(px, py, C, C);
      if (this.snowK > 0.03) { g.fillStyle = gv === G.GRASS ? `rgba(244,247,250,${(this.snowK * 0.85).toFixed(3)})` : `rgba(236,240,244,${(this.snowK * (gv === G.STREET ? 0.12 : 0.22)).toFixed(3)})`; g.fillRect(px, py, C, C); } // GP-07 lying snow (paving plowed)
      if (gv === G.GRASS) {
        const shade = (Math.sin(x * .22) + Math.cos(y * .19)) * .012 + .025 + (Math.floor((x+y)*.18)%2)*.018;
        g.fillStyle = `rgba(45,66,34,${shade})`; g.fillRect(px, py, C, C);
        const paved=v=>[G.ASPHALT,G.CONCRETE,G.PARKING,G.LOADING].includes(v);
        g.fillStyle='rgba(128,117,91,.16)';
        if(x>0&&paved(s.ground[i-1]))g.fillRect(px,py,3,C);
        if(y>0&&paved(s.ground[i-W]))g.fillRect(px,py,C,3);
        for (let k = 0; k < 6; k++) { g.fillStyle = hash(i * 31 + k) < .5 ? 'rgba(43,66,32,.07)' : 'rgba(220,224,175,.08)'; g.fillRect(px + hash(i * 7 + k) * C, py + hash(i * 13 + k) * C, 1, 2); }
        if(!D.solid[i]&&!D.shellAt[i]&&offices.some(o=>(x===o.x-1||x===o.x+o.w)&&y>=o.y&&y<o.y+o.h)){
          g.fillStyle='#827252';g.fillRect(px+4,py+3,C-8,C-6);
          g.fillStyle='rgba(228,210,163,.24)';g.fillRect(px+4,py+3,2,C-6);
        }
      }
      else if (gv === G.ASPHALT || gv === G.STREET || gv === G.PARKING || gv === G.LOADING) {
        for (let k = 0; k < 12; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.06)' : 'rgba(15,24,30,.09)'; g.fillRect(px + hash(i * 5 + k) * C, py + hash(i * 3 + k) * C, 1, 1); }
        // Broad, quiet resurfacing variation rather than a conspicuous tile grid.
        g.fillStyle = `rgba(17,28,36,${hash(Math.floor(x/4)+Math.floor(y/4)*17)*.04})`; g.fillRect(px,py,C,C);
      }
      // VA-01: lived-in paving. Sparse, deterministic oil spots and hairline cracks on asphalt; saw-cut joints on
      // concrete and sidewalk. Set dressing only: no route, damage, maintenance need or simulation state is implied.
      if (gv === G.ASPHALT || gv === G.PARKING || gv === G.LOADING) {
        const r1 = hash(i * 41 + 9), r2 = hash(i * 59 + 2);
        if (r1 < (gv === G.PARKING ? 0.16 : 0.07)) { g.fillStyle = 'rgba(14,16,22,.13)'; g.beginPath(); g.ellipse(px + C * (0.3 + 0.4 * r2), py + C * (0.35 + 0.3 * hash(i + 77)), C * 0.18, C * 0.11, r2 * 3, 0, Math.PI * 2); g.fill(); }
        if (r2 < 0.06) { g.strokeStyle = 'rgba(12,16,22,.22)'; g.lineWidth = 0.8; g.beginPath(); let cx0 = px + C * hash(i + 5), cy0 = py + C * hash(i + 6); g.moveTo(cx0, cy0); for (let k = 0; k < 3; k++) { cx0 += (hash(i * 3 + k) - 0.5) * C * 0.6; cy0 += (hash(i * 7 + k) - 0.5) * C * 0.6; g.lineTo(cx0, cy0); } g.stroke(); }
      }
      if (gv === G.CONCRETE || gv === G.SIDEWALK) { g.fillStyle = 'rgba(70,62,48,.10)'; if (x % 2 === 0) g.fillRect(px, py, 1, C); if (y % 2 === 0) g.fillRect(px, py, C, 1); }
      // Crafted concrete curbing & soft grounding shadow where paved surfaces meet lawn (presentation only).
      if ([G.ASPHALT,G.PARKING,G.LOADING].includes(gv)) {
        const isLawn = (idx) => idx >= 0 && idx < W * H && s.ground[idx] === G.GRASS;
        if (x > 0 && isLawn(i - 1)) { g.fillStyle = '#d9d2c2'; g.fillRect(px, py, 2.5, C); g.fillStyle = 'rgba(18,26,22,.22)'; g.fillRect(px + 2.5, py, 1.5, C); }
        if (x < W - 1 && isLawn(i + 1)) { g.fillStyle = '#cfc7b6'; g.fillRect(px + C - 2.5, py, 2.5, C); g.fillStyle = 'rgba(18,26,22,.18)'; g.fillRect(px + C - 4, py, 1.5, C); }
        if (y > 0 && isLawn(i - W)) { g.fillStyle = '#dfd8c8'; g.fillRect(px, py, C, 2.5); g.fillStyle = 'rgba(18,26,22,.24)'; g.fillRect(px, py + 2.5, C, 1.5); }
        if (y < H - 1 && isLawn(i + W)) { g.fillStyle = '#cbc3b2'; g.fillRect(px, py + C - 2.5, C, 2.5); g.fillStyle = 'rgba(18,26,22,.18)'; g.fillRect(px, py + C - 4, C, 1.5); }
        // Subtle tire-wear track along drive aisles
        if (gv === G.ASPHALT && (x + y) % 2 === 0) { g.fillStyle = 'rgba(20,24,32,.07)'; g.fillRect(px + 5, py + 5, C - 10, C - 10); }
      }
      if (gv === G.CONCRETE || gv === G.SIDEWALK) {
        // Warm the existing office forecourt; no new pavement or walkable cells.
        if(offices.some(o=>Math.abs(x-o.door.x)<=2&&Math.abs(y-o.door.y)<=2)){
          g.fillStyle='#cbb99b';g.fillRect(px,py,C,C);
        }
        g.fillStyle = `rgba(255,250,231,${h*.055})`; g.fillRect(px,py,C,C);
        g.strokeStyle = 'rgba(58,49,39,.18)'; g.lineWidth = 1; g.strokeRect(px + 0.5, py + 0.5, C - 1, C - 1);
        g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(px+1,py+1,C-2,1);
      }
      if (gv === G.LOADING) {
        g.fillStyle='#e8b923';g.fillRect(px+2,py+C-4,C-4,2);
        const state=bays.get(i); g.strokeStyle = state==='inaccessible' ? '#ef9d91' : state==='occupied' ? '#aabac6' : '#9ed9c0'; g.lineWidth = 3; g.strokeRect(px + 2, py + 2, C - 4, C - 4);
        g.fillStyle=g.strokeStyle; g.font='bold 23px system-ui'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(state==='inaccessible'?'×':state==='occupied'?'—':'+',px+C/2,py+C/2); g.textAlign='start'; g.textBaseline='alphabetic';
        g.save(); g.beginPath(); g.rect(px + 2, py + 2, C - 4, C - 4); g.clip(); g.strokeStyle = 'rgba(232,185,35,0.45)'; g.lineWidth = 2;
        for (let k = -C; state==='inaccessible' && k < C; k += 8) { g.beginPath(); g.moveTo(px + k, py + C); g.lineTo(px + k + C, py); g.stroke(); } g.restore();
      }
      if (gv === G.PARKING && !(K && K.bay(x,y)>=0)) {
        g.fillStyle = COL.stripe;
        const vert = s.ground[i - 1] === G.PARKING || s.ground[i + 1] === G.PARKING;
        if (vert) {
          g.fillRect(px, py + 2, 2, C - 4);
          // Miniature concrete wheel stop bumper at top of stall
          g.fillStyle = 'rgba(16,20,24,.30)'; g.fillRect(px + 6, py + 6, C - 12, 4);
          g.fillStyle = '#dcd6c6'; g.fillRect(px + 6, py + 5, C - 12, 3);
        } else {
          g.fillRect(px + 2, py, C - 4, 2);
          g.fillStyle = 'rgba(16,20,24,.30)'; g.fillRect(px + 6, py + 6, 4, C - 12);
          g.fillStyle = '#dcd6c6'; g.fillRect(px + 5, py + 6, 3, C - 12);
        }
      }
      if (gv === G.STREET && y === p.y1 + 2) { if (x % 2 === 0) { g.fillStyle = COL.yellow; g.fillRect(px + 4, py + C - 2, C - 8, 3); } }
    }
    // curb line where street meets sidewalk
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, (p.y1 + 2) * C - 2, W * C, 2); g.fillRect(0, (p.y1 + 4) * C, W * C, 2);
    // SL-1 §7 F3: driveway aprons where a public-lot aisle meets the street.
    if (!K) for (const a of sim.apronCells()) { g.fillStyle = COL.asphalt; g.fillRect(a.x * C, a.y * C, C, C); g.fillStyle = 'rgba(226,217,190,.35)'; g.fillRect(a.x * C, a.y * C, 1.5, C); g.fillRect(a.x * C + C - 1.5, a.y * C, 1.5, C); }
    // pending ground (under construction)
    for (const [i, v] of D.pendingGround) { const x = i % W, y = (i / W) | 0; this.hatch(g, x * C, y * C, C, 'rgba(232,185,35,0.55)', 'rgba(60,60,60,0.25)'); }
    // building floors + halls on floor 1
    for (const sh of sim.objs('shell')) {
      g.fillStyle = COL.shellFloor; g.fillRect(sh.x * C, sh.y * C, sh.w * C, sh.h * C);
      for (let y = sh.y; y < sh.y + sh.h; y++) for (let x = sh.x; x < sh.x + sh.w; x++) this.drawHallCell(g, s, 0, x, y);
    }
    this.drawDirt(g, 0);
    // property line
    if(K) {
      // Public frontage markings from the layout descriptor: bay lines, lane arrows, crosswalks.
      const F=K.desc, Gt=F.gate, lines=new Map();
      for(const b of F.bays) for(const x of [b.x0,b.x1+1]) lines.set(x,[Math.min(lines.get(x)?.[0]??b.y0,b.y0),Math.max(lines.get(x)?.[1]??b.y1+1,b.y1+1)]);
      g.save(); g.strokeStyle='#f2eacd'; g.lineWidth=2;
      for(const [x,[y0,y1]] of [...lines].sort((a,b)=>a[0]-b[0])){g.beginPath();g.moveTo(x*C,y0*C);g.lineTo(x*C,y1*C);g.stroke();}
      g.fillStyle='#ede6cd'; g.textAlign='center'; g.font='bold '+(1.25*C)+'px sans-serif';
      if(Gt.lanes){const ay=(Gt.approachY+K.streetY)/2;g.fillText('↓',(Gt.outbound.x0+Gt.outbound.x1+1)/2*C,ay*C);g.fillText('↑',(Gt.inbound.x0+Gt.inbound.x1+1)/2*C,ay*C);}
      for(const c of F.crosswalks) for(let y=c.y0;y<c.y1+1;y+=.5)g.fillRect(c.x*C,y*C,C,.22*C);
      g.restore();
    }
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.setLineDash([6, 6]); g.lineWidth = 2; g.strokeRect(p.x0 * C, p.y0 * C, (p.x1 - p.x0 + 1) * C, (p.y1 - p.y0 + 1) * C); g.setLineDash([]);
    this.groundTex.needsUpdate = true;
    // Reused selected upper-floor plate
    const floor = Number.isInteger(this.view)&&this.view>0?this.view:1;
    const f2 = this.f2Canvas.getContext('2d'); f2.clearRect(0, 0, this.f2Canvas.width, this.f2Canvas.height);
    for (const sh of sim.objs('shell')) if (sh.floors > floor && sh.cstate !== 'construction') {
      f2.fillStyle = '#c8c3b8'; f2.fillRect(sh.x * C, sh.y * C, sh.w * C, sh.h * C);
      f2.strokeStyle = 'rgba(72,68,60,.14)'; f2.lineWidth = 1;
      for (let x = sh.x; x <= sh.x + sh.w; x++) { f2.beginPath(); f2.moveTo(x * C + 0.5, sh.y * C); f2.lineTo(x * C + 0.5, (sh.y + sh.h) * C); f2.stroke(); }
      for (let y = sh.y; y <= sh.y + sh.h; y++) { f2.beginPath(); f2.moveTo(sh.x * C, y * C + 0.5); f2.lineTo((sh.x + sh.w) * C, y * C + 0.5); f2.stroke(); }
      for (let y = sh.y; y < sh.y + sh.h; y++) for (let x = sh.x; x < sh.x + sh.w; x++) this.drawHallCell(f2, s, floor, x, y);
    }
    this.drawDirt(f2, floor);
    this.f2Tex.needsUpdate = true;
  }
  drawHallCell(g, s, f, x, y) {
    const i = y * s.W + x, v = s.hall[f][i], C = CELL; if (!v) return;
    g.fillStyle = '#e8e3d8'; g.fillRect(x * C, y * C, C, C);
    // Warm miniature corridor runner & crisp wall-edge trim
    const hL = !!s.hall[f][i - 1], hR = !!s.hall[f][i + 1], hU = !!s.hall[f][i - s.W], hD = !!s.hall[f][i + s.W];
    g.fillStyle = 'rgba(185,152,98,0.18)';
    if (hU || hD) g.fillRect(x * C + C * 0.36, y * C, C * 0.28, C);
    if (hL || hR) g.fillRect(x * C, y * C + C * 0.36, C, C * 0.28);
    g.fillStyle = 'rgba(34,42,48,0.16)';
    if (!hL) g.fillRect(x * C, y * C, 2.5, C); if (!hR) g.fillRect(x * C + C - 2.5, y * C, 2.5, C);
    if (!hU) g.fillRect(x * C, y * C, C, 2.5); if (!hD) g.fillRect(x * C, y * C + C - 2.5, C, 2.5);
    if (v === 2) this.hatch(g, x * C, y * C, C, 'rgba(232,185,35,0.5)', 'rgba(0,0,0,0.1)');
  }
  hatch(g, px, py, C, a, b) {
    g.save(); g.beginPath(); g.rect(px, py, C, C); g.clip(); g.fillStyle = b; g.fillRect(px, py, C, C); g.strokeStyle = a; g.lineWidth = 4;
    for (let k = -C; k < C * 2; k += 10) { g.beginPath(); g.moveTo(px + k, py); g.lineTo(px + k - C, py + C); g.stroke(); } g.restore();
  }
  drawDirt(g, f) {
    const s = this.sim.s, C = CELL;
    for (let i = 0; i < s.W * s.H; i++) { const d = s.dirt[f]?.[i] || 0; if (d < 0.18) continue; const x = i % s.W, y = (i / s.W) | 0;
      for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(92,70,40,${Math.min(0.5, d * 0.45)})`; g.beginPath(); g.ellipse(x * C + hash(i + k * 7) * C, y * C + hash(i * 3 + k) * C, 3 + d * 6, 2 + d * 4, hash(i + k), 0, 7); g.fill(); } }
  }

  // ================================================================ STATIC SCENE
  isShared(x) {
    if (!this._shared) { this._shared = new Set([...Object.values(this.geo), ...Object.values(this.mat).flat()]); }
    return this._shared.has(x) || Object.values(this.tx.plaques).includes(x) || Object.values(this.ringGeo).includes(x);
  }
  disposeTree(root) { // free each resource once, including materials shared by a person's body and arms
    const disposed=new Set();
    root.traverse((o) => {
      if (o.geometry && !this.isShared(o.geometry) && !disposed.has(o.geometry)) { disposed.add(o.geometry); o.geometry.dispose(); }
      if(o.isInstancedMesh) o.dispose();
      const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of ms) if (!this.isShared(m) && !disposed.has(m)) { disposed.add(m); m.dispose(); }
    });
  }
  clearGroup(g) { while (g.children.length) { const c = g.children[0]; g.remove(c); this.disposeTree(c); } }
  clearStatic() { this.clearGroup(this.staticG); this.clearGroup(this.contextG); this.clearGroup(this.officeG); this.openHouse = null; this.shopView = null; this.anim = []; this.badges = []; this.statusSlots = []; this.statusBatches = new Map(); }
  add(mesh, f = 0, tag = {}) { mesh.userData = { f, ...tag }; mesh.castShadow = mesh.castShadow ?? true;
    // Tiny box props retain appearance/selection, but phones skip their shadow-map draw.
    if (this.mobile && mesh.geometry === this.geo.box && Math.max(mesh.scale.x, mesh.scale.y, mesh.scale.z) <= 0.85) mesh.castShadow = false; this.staticG.add(mesh); return mesh; }
  box(w, h, d, mat, x, y, z, f = 0, tag = {}) {
    const m = new THREE.Mesh(this.geo.box, mat); m.scale.set(w, h, d); m.position.set(x, y + f * FLOOR_H, z); m.castShadow = true; m.receiveShadow = true; return this.add(m, f, tag);
  }
  plaque(text) { if (!this.tx.plaques[text]) this.tx.plaques[text] = new THREE.MeshBasicMaterial({ map: plaqueTexture(text) }); return this.tx.plaques[text]; }
  doorFinish(o) {
    if (o.renovated && o.livingFinish && this.mat['doorFinish_' + o.livingFinish]) return this.mat['doorFinish_' + o.livingFinish];
    const turnover = o.cstate === 'operating' && o.commercial === 'unready';
    const rescue = turnover && isComeback(this.sim.s) && this.sim.s.scenario.targets?.some(t=>targetUnits(this.sim.s,t).some(u=>u.id===o.id));
    if(rescue)return this.mat.rescueDoorTurn;
    return o.env === 'climate' ? this.mat[turnover ? 'doorClimateTurn' : 'doorClimate']
      : o.access === 'drive' ? this.mat[turnover ? 'doorTurn' : 'door'] : this.mat[turnover ? 'doorIntTurn' : 'doorInt'];
  }
  comebackFinish(o, target) {
    if (!targetUnits(this.sim.s,target).some(u=>u.id===o.id)) return o.num % 2 ? this.mat.unitWall : this.mat.unitWall2;
    // Access/opening issues must not masquerade as fresh cleaning dirt.
    if (o.cstate === 'operating' && o.commercial === 'unready') return this.mat.comebackWorn;
    return targetInService(this.sim.s,target) ? this.mat.comebackRestored : this.mat.unitWall;
  }
  faceMesh(w, h, mat, cx, cy, cz, dir, f = 0, tag = {}) { // a vertical plane facing dir [dx,dy]
    const m = new THREE.Mesh(this.geo.plane, mat); m.scale.set(w, h, 1); m.position.set(cx, cy + f * FLOOR_H, cz);
    m.rotation.y = Math.atan2(dir[0], dir[1]); m.castShadow = false; m.receiveShadow = true; return this.add(m, f, tag);
  }
  rebuildStatic() {
    const sim = this.sim, s = sim.s; this.clearStatic();
    this.drawGround(); this.lastGroundT = s.t;
    for (const o of Object.values(s.objects)) {
      try { this.buildObj(o); } catch (e) { console.warn('render obj', o.type, e); }
    }
    for(const ord of s.orders.filter(o=>o.st==='construction'&&o.vertical)){const v=ord.vertical,sh=s.objects[v.shell];if(sh&&v.phase<2){const edge=new THREE.LineSegments(this.geo.edges,this.mat.scaffold);edge.scale.set(sh.w,FLOOR_H,sh.h);edge.position.set(sh.x+sh.w/2,v.f*FLOOR_H+FLOOR_H/2,sh.y+sh.h/2);this.add(edge,v.f,{obj:sh.id,pendingFloor:true});}}
    this.buildDriveWorksites();
    this.buildStatusMarks();
    this.buildArchitectureDetail();
    this.buildMiniDetail();
    this.shopView = new ShopPresentation(this); // A3: the visible shop
    this.openHouse = new OpenHousePresentation(this);
    this.shopView.syncFitout();
    this.buildFence();
    this.buildLineZone();
    this.buildBuildingContext();
    this.applyView();
  }
  // Roofed, non-interactive massing keeps lower buildings in the property context.
  // Batch by highest completed floor: no tenant contents, labels or pick targets.
  buildBuildingContext() {
    const batches = new Map(), {s, D} = this.sim;
    for (const o of Object.values(s.objects)) {
      if (o.cstate === 'construction') continue;
      const shell = o.type === 'shell';
      if (!shell && !(['unit', 'office'].includes(o.type) && !D.shellAt[o.y * s.W + o.x])) continue;
      const f = shell ? (o.floors || 1) - 1 : (o.f || 0);
      const key = `${f}:${o.type}`;
      if (!batches.has(key)) batches.set(key, {f, objects: []});
      batches.get(key).objects.push(o);
    }
    const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scale = new THREE.Vector3();
    for (const {f, objects} of batches.values()) {
      const group = new THREE.Group(); group.userData = {contextFloor: f, contextIds: objects.map(o => o.id)};
      for (const roof of [false, true]) {
        const mesh = new THREE.InstancedMesh(this.geo.box, roof ? this.mat.shellRoof : this.mat.shellWall, objects.length);
        objects.forEach((o, i) => {
          const bottom = o.type === 'shell' ? 0 : (o.f || 0) * FLOOR_H;
          const h = o.type === 'shell' ? (o.floors || 1) * FLOOR_H : o.type === 'office' ? 1.8 : WALL_H;
          matrix.compose(pos.set(o.x + o.w / 2, roof ? bottom + h + .07 : bottom + h / 2, o.y + o.h / 2), q,
            scale.set(o.w + (roof ? .12 : 0), roof ? .14 : h, o.h + (roof ? .12 : 0)));
          mesh.setMatrixAt(i, matrix);
        });
        mesh.receiveShadow = true; mesh.castShadow = false; group.add(mesh);
      }
      this.contextG.add(group);
    }
  }
  buildStatusMarks() {
    if (!this.statusSlots) return; // walking in before the first scene build has nothing to mark yet
    const capacity=new Map();for(const slot of this.statusSlots)capacity.set(slot.f,(capacity.get(slot.f)||0)+1);
    for(const [f,n]of capacity)for(const state of Object.keys(UNIT_STATUS)){
      const mesh=new THREE.InstancedMesh(this.geo.plane,this.statusMarks[state],n);mesh.count=0;mesh.castShadow=false;mesh.receiveShadow=false;mesh.frustumCulled=false;
      this.statusBatches.set(f+':'+state,mesh);this.add(mesh,f,{statusMark:true,decoration:'statusMarks',state});
    }
    this.updateStatusMarks(true);
  }
  updateStatusMarks(force=false) {
    let changed=force;
    for(const slot of this.statusSlots){const state=unitStatus(slot.o);if(slot.state!==state){slot.state=state;changed=true;}}
    if(!changed)return;
    for(const mesh of this.statusBatches.values())mesh.count=0;
    for(const slot of this.statusSlots){const mesh=this.statusBatches.get(slot.f+':'+slot.state);slot.batch=mesh;slot.index=mesh.count;mesh.setMatrixAt(mesh.count++,this.fpSigns?(slot.fpMatrix||=slot.matrix.clone().multiply(FP_MARK)):slot.matrix);}
    for(const mesh of this.statusBatches.values())mesh.instanceMatrix.needsUpdate=true;
  }
  // Decorative batches are floor-scoped and non-shadowing; simulation footprints stay authoritative.
  buildArchitectureDetail() {
    const batches=new Map();
    const add=(f,kind,x,y,z,w,h,d)=>{const key=f+':'+kind;if(!batches.has(key))batches.set(key,{f,kind,parts:[]});batches.get(key).parts.push({x,y,z,w,h,d});};
    for(const o of this.sim.objs('unit')) {
      if(o.cstate==='construction')continue;
      const f=o.f||0,H=o.access==='drive'?WALL_H:1.05,cx=o.x+o.w/2,cz=o.y+o.h/2,along=o.dir[0]?o.h:o.w;
      const x=cx+o.dir[0]*(o.w/2+.025),z=cz+o.dir[1]*(o.h/2+.025),side=[-o.dir[1],o.dir[0]];
      // Plinths and projecting jambs make doors read as recessed bays, not painted rectangles.
      add(f,'foundation',cx,.04,cz,o.w,.08,o.h);
      if(o.access==='drive')for(const k of [-1,1])add(f,'pier',x+side[0]*along*.46*k,H*.5,z+side[1]*along*.46*k,o.dir[0]?.18:.16,H,o.dir[0]?.16:.18);
      for(const k of [-1,1])add(f,'frame',x+side[0]*along*.405,H*.40,z+side[1]*along*.405,o.dir[0]?.055:.075,H*.80,o.dir[0]?.075:.055);
      add(f,'frame',x,H*.81,z,o.dir[0]?.06:along*.86,.065,o.dir[0]?along*.86:.06);

    }
    for (const o of this.sim.objs('office')) {
      if (o.cstate === 'construction') continue;
      const d=o.door.dir,side=[-d[1],d[0]],len=d[0]?o.h:o.w;
      const x=o.x+o.w/2+d[0]*(o.w/2+.012),z=o.y+o.h/2+d[1]*(o.h/2+.012);
      // Batched window mullions give the existing glass real façade depth.
      for (const k of [-.24,0,.24]) add(0,'frame',x+side[0]*len*k,.95,z+side[1]*len*k,d[0]?.055:.065,.82,d[0]?.065:.055);
      for (const y of [.54,1.36]) add(0,'frame',x,y,z,d[0]?.055:len*.81,.06,d[0]?len*.81:.055);
    }
    for(const {f,kind,parts} of batches.values()) {
      const material={frame:this.mat.darkMetal,eave:this.mat.roofTrim,foundation:this.mat.foundation,pier:this.mat.pier}[kind];
      const mesh=new THREE.InstancedMesh(this.geo.box,material,parts.length);
      const m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3();
      parts.forEach((p,i)=>{m.compose(v.set(p.x,p.y+f*FLOOR_H,p.z),q,sc.set(p.w,p.h,p.d));mesh.setMatrixAt(i,m);});
      mesh.castShadow=false;mesh.receiveShadow=true;this.add(mesh,f,{decoration:kind});
    }
    // Small shrubs only in empty grass beside the office, never in doorways or rental routes.
    const shrubs=[];const S=this.sim.s;
    for(const o of this.sim.objs('office'))if(o.cstate!=='construction')for(let k=0;k<o.h;k++)for(const x of [o.x-1,o.x+o.w]){
      const y=o.y+k,i=y*S.W+x;
      if(x>=0&&x<S.W&&y>=0&&y<S.H&&S.ground[i]===G.GRASS&&!this.sim.D.solid[i]&&!this.sim.D.shellAt[i])
        for(const [dx,dz,size]of [[.27,.32,.38],[.66,.66,.47],[.69,.23,.28]])shrubs.push({x:x+dx,z:y+dz,size});
    }
    if(shrubs.length){const mesh=new THREE.InstancedMesh(this.geo.sph,this.mat.leaf2,shrubs.length),m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3();shrubs.forEach((p,i)=>{m.compose(v.set(p.x,p.size*.24,p.z),q,sc.set(p.size,p.size*.65,p.size));mesh.setMatrixAt(i,m);});mesh.castShadow=false;this.add(mesh,0,{decoration:'shrubs'});}
  }
  // VA-01: galvanized steel sills where each roll-up seals onto the slab. One instanced draw per floor in its own
  // group (the accepted static and context geometry is unchanged); visibility follows the floor view in frame().
  buildMiniDetail() {
    this.clearGroup(this.miniG); const by = new Map();
    for (const o of this.sim.objs('unit')) {
      if (o.cstate === 'construction') continue;
      const f = o.f || 0, cx = o.x + o.w / 2, cz = o.y + o.h / 2, along = o.dir[0] ? o.h : o.w;
      const x = cx + o.dir[0] * (o.w / 2 + .013), z = cz + o.dir[1] * (o.h / 2 + .013);
      if (!by.has(f)) by.set(f, []); by.get(f).push([x, .014, z, o.dir[0] ? .07 : along * .8, .028, o.dir[0] ? along * .8 : .07]);
    }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    for (const [f, parts] of by) {
      const mesh = new THREE.InstancedMesh(this.geo.box, this.mat.metal, parts.length);
      parts.forEach((p, i) => { m.compose(v.set(p[0], p[1] + f * FLOOR_H, p[2]), q, sc.set(p[3], p[4], p[5])); mesh.setMatrixAt(i, m); });
      mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData = { f, decoration: 'sill' }; this.miniG.add(mesh);
    }
    this.miniView = undefined;
  }
  // VA-01: while the Owner has a unit open in first person, their own broom and mop replace that unit's decorative
  // work toolbox (it would otherwise sit under the camera). Presentation only; restored as soon as the unit closes.
  fpToolbox() {
    const want = this.fpCam && this.fpOpen && this.fpOpen.size ? [...this.fpOpen].join(',') : '';
    if (!this.openHouse || (want === (this.fpToolKey || '') && !want)) return;
    if (!want) { this.fpToolKey = ''; this.openHouse.key = null; this.openHouse.update(); return; }
    this.fpToolKey = want; const zero = this._zero ||= new THREE.Matrix4().makeScale(0, 0, 0);
    for (const b of this.openHouse.batches.values()) {
      if (b.kind !== 'ohTool') continue; let hit = false;
      b.parts.forEach((p, i) => { if (p.work && this.fpOpen.has(p.o.id)) { b.mesh.setMatrixAt(i, zero); hit = true; } });
      if (hit) b.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  syncMiniView() {
    if (this.miniView === this.view) return; this.miniView = this.view; const v = this.view, fp = !!this.fpCam && Number.isInteger(v);
    for (const mesh of this.miniG.children) { const f = mesh.userData.f; mesh.visible = fp ? f <= v : f > 0 ? v === 'ext' || f === v : !(Number.isInteger(v) && v > 0); } // same rules as applyView / applyFpView
  }
  // One instanced batch per order, layer and material; no extra per-unit draw loop.
  buildDriveWorksites() {
    const groups=new Map(), sim=this.sim;
    for(const u of sim.objs('unit')){
      if(u.cstate!=='construction'||u.access!=='drive'||(u.f||0)!==0)continue;
      if(!groups.has(u.order)) groups.set(u.order, []);
      groups.get(u.order).push(u);
    }
    for(const [id,units] of groups){
      const ord=sim.s.orders.find(o=>o.id===id);
      const root=new THREE.Group(), layers=Array.from({length:5},()=>new Map());
      for(const u of units) driveWorksiteParts(u).forEach((parts,i)=>{
        for(const p of parts){const list=layers[i].get(p.mat)||[];list.push(p);layers[i].set(p.mat,list);}
      });
      const matrix=new THREE.Matrix4(), stages=[];
      layers.forEach((layer,i)=>{
        const stage=new THREE.Group();
        stage.userData={siteStage:i};
        for(const [material,parts] of layer){
          const batch=new THREE.InstancedMesh(this.geo.box,this.mat[material],parts.length);
          parts.forEach((p,n)=>{matrix.makeScale(p.w,p.h,p.d);matrix.setPosition(p.x,p.y,p.z);batch.setMatrixAt(n,matrix);});
          batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();
          batch.receiveShadow=true;batch.castShadow=i>=2;stage.add(batch);
        }
        stages.push(stage);root.add(stage);
      });
      this.add(root,0,{driveWorksite:id});
      this.anim.push({k:'driveWorksite',ord,stages});
    }
  }
  scaffold(o, x, z, w, d, h, f) {
    const ord = this.sim.s.orders.find((q) => q.id === o.order);
    const e = new THREE.LineSegments(this.geo.edges, this.mat.scaffold); e.scale.set(w, h, d); e.position.set(x, h / 2 + f * FLOOR_H, z); this.add(e, f);
    const fill = this.box(w * 0.96, 1, d * 0.96, this.mat.build, x, 0, z, f);
    // Bands mark actual quarters of construction. Clone the translucent
    // material per order so a waiting job cannot dim an unrelated site.
    fill.material=fill.material.clone();
    const courses=[];
    if(w>=.9&&d>=.9&&h>=1){
      for(let i=1;i<4;i++){
        const band=this.box(w,.037,d,this.mat.roofTrim,x,h*i/4,z,f);
        courses.push(band);
      }
    }
    this.anim.push({ k: 'build', mesh: fill, ord, h, f, courses });
    // corner poles
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.box(0.06, h + 0.3, 0.06, this.mat.yellow, x + sx * w / 2, (h + 0.3) / 2, z + sz * d / 2, f);
  }
  buildObj(o) {
    const f = o.f || 0; const S = this.sim.s;
    const inConst = o.cstate === 'construction';
    switch (o.type) {
      case 'unit': {
        const cx = o.x + o.w / 2, cz = o.y + o.h / 2; const H = o.access === 'drive' ? WALL_H : 1.05;
        if (inConst) { if(o.access!=='drive'||f!==0)this.scaffold(o, cx, cz, o.w, o.h, H, f); break; }
        // Hollow, batched rooms are generated by OpenHousePresentation.
        // Keep the authoritative door, status marks, identity and animation below.
        const along = o.dir[0] !== 0 ? o.h : o.w;
        const fx = cx + o.dir[0] * (o.w / 2 + 0.005), fz = cz + o.dir[1] * (o.h / 2 + 0.005);
        this.faceMesh(along * 0.78, H * 0.74, this.mat.doorDark, fx, H * 0.37, fz, o.dir, f);
        const door = this.faceMesh(along * 0.78, H * 0.74, this.doorFinish(o), fx + o.dir[0] * 0.01, H * 0.37, fz + o.dir[1] * 0.01, o.dir, f, { obj: o.id });
        this.anim.push({ k: 'rollup', mesh: door, o, H });
        const band=this.box(o.dir[0] ? .16 : along*.78, .08, o.dir[0] ? along*.78 : .16, this.statusMaterials[unitStatus(o)], fx+o.dir[0]*.055, H+.18, fz+o.dir[1]*.055, f, {obj:o.id});
        band.castShadow=false; this.anim.push({k:'unitStatus',mesh:band,o});
        // Area identity and refurbished architectural trim use the same physical doorway in both perspectives.
        if(o.livingArea || (o.renovated && o.livingFinish)){
          const color={classic:0x2c5d8f,slate:0x4a5f73,sage:0x4c7a5c}[o.livingFinish]||0x2c5d8f;
          this.livingTrim ||= {};
          const mat=this.livingTrim[color] ||= new THREE.MeshStandardMaterial({color,roughness:.5,metalness:.25});
          this.box(o.dir[0] ? .09 : along*.92,.11,o.dir[0]?along*.92:.09,mat,fx+o.dir[0]*.035,H*.96,fz+o.dir[1]*.035,f,{obj:o.id});
          if(o.renovated && o.livingFinish){
            const sVec=[-o.dir[1],o.dir[0]];
            for(const sgn of [-1,1]){
              const jx=fx+o.dir[0]*.035+sVec[0]*sgn*(along*.43), jz=fz+o.dir[1]*.035+sVec[1]*sgn*(along*.43);
              this.box(.09,H*.82,.09,mat,jx,H*.41,jz,f,{obj:o.id});
            }
            const sillMat=this.livingTrim.sill ||= new THREE.MeshStandardMaterial({color:0xd8dde2,roughness:.35,metalness:.45});
            this.box(o.dir[0] ? .08 : along*.88,.07,o.dir[0]?along*.88:.08,sillMat,fx+o.dir[0]*.04,0.04,fz+o.dir[1]*.04,f,{obj:o.id});
          }
          if(o.livingArea)this.faceMesh(Math.min(.88,along*.7),.15,this.plaque(o.livingArea),fx+o.dir[0]*.048,H*1.035,fz+o.dir[1]*.048,o.dir,f,{obj:o.id});
        }
        this.faceMesh(0.42, 0.17, this.plaque(String(o.num)), fx + o.dir[0] * 0.012, H * 0.87, fz + o.dir[1] * 0.012, o.dir, f, { plaque: true });
        const side=[-o.dir[1],o.dir[0]],mark=this.faceMesh(.27,.27,this.statusMarks[unitStatus(o)],fx+o.dir[0]*.02-side[0]*along*.33,H*.83,fz+o.dir[1]*.02-side[1]*along*.33,o.dir,f,{obj:o.id,statusMark:true});
        // Reuse this transform in shared state batches, not a draw per unit.
        mark.updateMatrix();this.statusSlots.push({o,f,matrix:mark.matrix.clone()});this.staticG.remove(mark);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tx.badges.rent, depthTest: false, transparent: true }));
        sp.scale.set(0.75, 0.75, 1); sp.position.set(cx, H + 0.7 + f * FLOOR_H, cz); sp.renderOrder = 10; this.add(sp, f, { obj: o.id, badge: true });
        this.badges.push({ sp, o });
        break;
      }
      case 'shell': {
        const cx = o.x + o.w / 2, cz = o.y + o.h / 2, H = o.floors * FLOOR_H;
        if (inConst) { this.scaffold(o, cx, cz, o.w, o.h, H, 0); break; }
        const t = 0.14;
        for (let k = 0; k < o.floors; k++) {
          const y0 = k * FLOOR_H, tag = { shellWall: true, wf: k, shell: o.id };
          const walls = [
            [o.w, t, cx, o.y + t / 2], [o.w, t, cx, o.y + o.h - t / 2], [t, o.h, o.x + t / 2, cz], [t, o.h, o.x + o.w - t / 2, cz]];
          for (const [w, d, x, z] of walls) { const m = this.box(w, FLOOR_H, d, this.mat.shellWall, x, y0 + FLOOR_H / 2, z, 0, tag); m.userData.y0 = y0; }
          // Corner piers inherit the existing cutaway/floor behavior exactly.
          for(const x of [o.x+.08,o.x+o.w-.08])for(const z of [o.y+.08,o.y+o.h-.08]){
            const m=this.box(.30,FLOOR_H,.30,this.mat.pier,x,y0+FLOOR_H/2,z,0,{...tag,shellPier:true});m.userData.y0=y0;m.castShadow=false;
          }
          // window band
          if (k === o.floors - 1) this.box(o.w + 0.02, 0.12, o.h + 0.02, this.mat.roofTrim, cx, y0 + FLOOR_H - 0.3, cz, 0, { roof: true });
        }
        const roof = this.box(o.w + 0.2, 0.14, o.h + 0.2, this.mat.shellRoof, cx, H + 0.07, cz, 0, { roof: true, shell: o.id });
        for(const [w,d,x,z] of [[o.w,.18,cx,o.y],[o.w,.18,cx,o.y+o.h],[.18,o.h,o.x,cz],[.18,o.h,o.x+o.w,cz]])
          this.box(w,.25,d,this.mat.foundation,x,.125,z,0,{roof:true,shell:o.id,shellBase:true}).castShadow=false;
        for (let k = 1; k < 4; k++) this.box(0.08, 0.1, o.h + 0.2, this.mat.roofTrim, o.x + o.w * k / 4, H + 0.17, cz, 0, { roof: true });
        const sign = this.faceMesh(Math.min(4, o.w * 0.5), 0.55, new THREE.MeshBasicMaterial({ map: this.signTex(this.signName() ? this.signName() + ' STORAGE' : 'STORAGE') }), cx, H - 0.45, o.y + o.h + 0.02, [0, 1], 0, { roof: true });
        break;
      }
      case 'office': {
        const cx = o.x + o.w / 2, cz = o.y + o.h / 2;
        if (inConst) { this.scaffold(o, cx, cz, o.w, o.h, 1.7, 0); break; }
        // Open-topped office retains its V62 frontage and entrance.

        const d = o.door.dir; const fx = cx + d[0] * (o.w / 2 - 0.04), fz = cz + d[1] * (o.h / 2 - 0.04);
        const len = d[0] ? o.h : o.w;
        this.box(d[0]?.16:len+.1,.30,d[0]?len+.1:.16,this.mat.officeTrim,fx+d[0]*.045,1.80,fz+d[1]*.045,0,{obj:o.id,officeFascia:true});

        const dxw = o.door.x + 0.5 - d[0] * 0.5, dzw = o.door.y + 0.5 - d[1] * 0.5;
        if (o.staffDoor) {
          // An overhead frame marks each entrance without drawing a closed
          // panel across the shopper or staff path. Both thresholds are one tile.
          for (const door of [o.door, o.staffDoor]) {
            const [nx, nz] = door.dir;
            this.faceMesh(1.08, .12, this.mat.officeTrim,
              door.x+.5-nx*.47, 1.40, door.y+.5-nz*.47, door.dir, 0, {obj:o.id});
          }
        } else {
          this.faceMesh(0.6, 1.1, this.mat.officeTrim, dxw + d[0] * 0.03, 0.55, dzw + d[1] * 0.03, d, 0);
          this.faceMesh(0.45, 0.9, this.mat.glass, dxw + d[0] * 0.04, 0.5, dzw + d[1] * 0.04, d, 0);
        }
        this.box(d[0] ? .85 : 1.8, .10, d[0] ? 1.8 : .85, this.mat.officeTrim, dxw + d[0] * .4, 1.4, dzw + d[1] * .4, 0,{obj:o.id});
        for(const side of [-1,1])this.box(.06,1.35,.06,this.mat.metal,dxw+d[0]*.7-d[1]*side*.78,.675,dzw+d[1]*.7+d[0]*side*.78,0,{obj:o.id});
        for(const side of [-1,1])this.box(.06,.40,.06,this.mat.darkMetal,fx+d[0]*.13-d[1]*side*len*.32,1.62,fz+d[1]*.13+d[0]*side*len*.32,0,{obj:o.id});
        this.faceMesh(Math.min(2.8,len-.3),.48,new THREE.MeshBasicMaterial({map:this.signTex('OFFICE',this.signName())}),fx+d[0]*.13,1.84,fz+d[1]*.13,d,0,{obj:o.id,officeSign:true});
        // GP-10 U3: an OPEN/CLOSED window sign and a warm interior glow after dark, both from the real counter hours.
        { const side=[-d[1],d[0]],k=len*.37,tx=this.tx; tx.openSign ||= [openSignTexture(false), openSignTexture(true)];
          // Kept in their own group so the established static/floor geometry is unchanged.
          const sm=new THREE.MeshBasicMaterial({map:tx.openSign[0]}),om=new THREE.Mesh(this.geo.plane,sm);
          om.scale.set(.52,.23,1);om.position.set(fx+d[0]*.1+side[0]*k,1.12,fz+d[1]*.1+side[1]*k);om.rotation.y=Math.atan2(d[0],d[1]);om.userData={obj:o.id,openSign:true};this.officeG.add(om);
          const glow=new THREE.Mesh(this.geo.plane,new THREE.MeshBasicMaterial({map:tx.glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
          glow.rotation.x=-Math.PI/2;glow.scale.set(o.w+1.6,o.h+1.6,1);glow.position.set(cx,.12,cz);glow.renderOrder=4;glow.userData={decoration:'officeGlow'};this.officeG.add(glow);
          this.anim.push({k:'officeOpen',mesh:om,glow,o,mats:[sm]}); }
        break;
      }
      case 'gate': {
        if (o.axis) {
          for (const lane of this.sim.D.security.gateLanes.get(o.id)) {
            const c = lane.row[0], vert = o.axis === 'v', span = lane.row.length;
            const x = vert ? c.x + Number(o.out[0] > 0) : c.x + span / 2;
            const y = vert ? c.y + span / 2 : c.y + Number(o.out[1] > 0);
            if (inConst) { this.scaffold(o, x, y, vert ? .3 : span, vert ? span : .3, 1.2, 0); continue; }
            for (const step of [-span/2,span/2]) this.box(.16,1.5,.16,this.mat.darkMetal,x+(vert?0:step),.75,y+(vert?step:0),0,{obj:o.id});
            const panel = new THREE.Group();
            for (const h of [.12,1.18]) {
              const rail = new THREE.Mesh(this.geo.box,this.mat.darkMetal);
              rail.scale.set(span,.08,.06); rail.position.y=h; panel.add(rail);
            }
            for (let k=0;k<=span*4;k++) {
              const bar = new THREE.Mesh(this.geo.box,this.mat.darkMetal);
              bar.scale.set(.035,1.1,.035); bar.position.set(k*.25-span/2,.65,0); panel.add(bar);
            }
            panel.position.set(x,0,y);
            if (vert) panel.rotation.y=Math.PI/2;
            this.add(panel, 0, {obj:o.id});
            this.anim.push({ k:'secureGate', mesh:panel, o, panel:lane.panel, position:vert?'z':'x', origin:vert?y:x,
              travel:o.lanes==='split'&&lane.panel===1?span-.15:.15-span });
            if (lane.direction !== 'out') {
              const px=x+o.out[0]*.6-o.out[1]*(span/2-.15), py=y+o.out[1]*.6+o.out[0]*(span/2-.15);
              this.box(.14,.9,.14,this.mat.darkMetal,px,.45,py,0,{obj:o.id});
              this.box(.22,.3,.16,this.mat.yellow,px,1,py,0,{obj:o.id});
            }
          }
          break;
        }
        const y = o.y + 1; // fence line z
        if (inConst) { this.scaffold(o, o.x + 0.5, o.y + 0.9, 3, 0.3, 1.2, 0); break; }
        const compound = recessed(this.sim.s,o), left=compound ? this.sim.frontage().desc.gate.lanes.x0 : o.x-1, right=o.x+2;
        for (const px of [left,right]) this.box(0.18, 1.5, 0.18, this.mat.darkMetal, px, 0.75, y, 0);
        const panel = new THREE.Group();
        const frame = new THREE.Mesh(this.geo.box, this.mat.darkMetal); frame.scale.set(3, 0.08, 0.06); frame.position.y = 1.2; panel.add(frame);
        const frame2 = frame.clone(); frame2.position.y = 0.12; panel.add(frame2);
        for (let k = 0; k <= 12; k++) { const b = new THREE.Mesh(this.geo.box, this.mat.darkMetal); b.scale.set(0.035, 1.1, 0.035); b.position.set(-1.5 + k * 0.25, 0.66, 0); panel.add(b); }
        panel.scale.x=(right-left)/3; panel.position.set((left+right)/2,0,y); panel.traverse((c) => { c.castShadow = true; }); this.add(panel, 0, { obj: o.id });
        this.anim.push({ k: 'gate', mesh:panel,o,x0:(left+right)/2,travel:right-left-.2 });
        // keypad pedestal at the apron, driver side
        this.box(0.14, 0.9, 0.14, this.mat.darkMetal, o.x - 0.8, 0.45, y + 0.6, 0, { obj: o.id });
        const kp = this.box(0.26, 0.3, 0.12, this.mat.yellow, o.x - 0.8, 1.0, y + 0.6, 0, { obj: o.id });
        this.anim.push({ k: 'keypadLed', mesh: kp, o });
        break;
      }
      case 'door': {
        const cx = o.x + 0.5 + o.dir[0] * 0.5, cz = o.y + 0.5 + o.dir[1] * 0.5;
        if (inConst) { this.scaffold(o, cx, cz, o.dir[0] ? 0.3 : 1, o.dir[0] ? 1 : 0.3, 1.4, 0); break; }
        const wide = o.kind !== 'std';
        const w = wide ? 0.95 : 0.55;
        // A substantial portal identifies the shell entrance without moving its door.
        if(wide){
          const side=[-o.dir[1],o.dir[0]];
          for(const k of [-1,1])this.box(o.dir[0]?.23:.18,1.5,o.dir[0]?.18:.23,this.mat.pier,cx+o.dir[0]*.06+side[0]*k*.62,.75,cz+o.dir[1]*.06+side[1]*k*.62,0,{obj:o.id,entryPier:true}).castShadow=false;
          this.box(o.dir[0]?.25:1.42,.20,o.dir[0]?1.42:.25,this.mat.pier,cx+o.dir[0]*.06,1.55,cz+o.dir[1]*.06,0,{obj:o.id,entryLintel:true}).castShadow=false;
        }
        this.faceMesh(w + 0.12, 1.45, this.mat.officeTrim, cx + o.dir[0] * 0.08, 0.72, cz + o.dir[1] * 0.08, o.dir, 0, { obj: o.id, doorFrame: true });
        const panel = this.faceMesh(w, 1.3, o.kind === 'std' ? this.mat.doorInt : this.mat.glass, cx + o.dir[0] * 0.09, 0.65, cz + o.dir[1] * 0.09, o.dir, 0, { obj: o.id });
        this.anim.push({ k: 'door', mesh: panel, o, cx, cz, w });
        if (o.keypad) { const kp = this.box(0.12, 0.2, 0.08, o.keypad === 'operating' ? this.mat.yellow : this.mat.build, cx + o.dir[0] * 0.12 + (o.dir[1] ? 0.62 : 0), 0.95, cz + o.dir[1] * 0.12 + (o.dir[0] ? 0.62 : 0), 0, { obj: o.id }); }
        if (wide) this.box(o.dir[0] ? 0.5 : 1.4, 0.05, o.dir[0] ? 1.4 : 0.5, this.mat.officeTrim, cx + o.dir[0] * 0.3, 1.55, cz + o.dir[1] * 0.3, 0);
        break;
      }
      case 'elevator': {
        const cx = o.x + 0.5, cz = o.y + 0.5, H = (o.servedFloors?.length||2) * FLOOR_H;
        if (inConst) { this.scaffold(o, cx, cz, 0.9, 0.9, H, 0); break; }
        for (let f2 = 0; f2 < (o.servedFloors?.length||2); f2++) {
          const e = new THREE.LineSegments(this.geo.edges, this.mat.edgeDark);
          e.scale.set(0.92, FLOOR_H, 0.92); e.position.set(cx, f2 * FLOOR_H + FLOOR_H / 2, cz); this.add(e, f2, { obj: o.id });
          this.box(0.92, 0.04, 0.92, this.mat.yellow, cx, f2 * FLOOR_H + 0.02, cz, 0, { obj: o.id, fl: f2 });
        }
        const cab = this.box(0.78, 1.25, 0.78, this.mat.elevCab, cx, 0.63, cz, 0, { obj: o.id, cab: true });
        this.anim.push({ k: 'elev', mesh: cab, o });
        break;
      }
      case 'unitLight': {
        // UL-2: a ceiling fixture just below the wall top near the back wall, with a soft pool of light kept inside its own unit.
        const u=S.objects[o.mount?.host];if(!u)break;
        const H=unitWallH(u),d=u.dir||[0,1],back=(d[0]?u.w:u.h)/2-.22,cx=u.x+u.w/2-d[0]*back,cz=u.y+u.h/2-d[1]*back;
        const head=this.box(d[0]?.1:.32,.05,d[0]?.32:.1,this.mat.lamp.clone(),cx,H-.07,cz,f,{obj:o.id});
        const glow=this.softGlow(u.x+u.w/2,u.y+u.h/2,f,Math.max(.6,u.w*.95),Math.max(.6,u.h*.95));this.add(glow,f,{inside:u.access==='interior',glow:true});this.anim.push({k:'privateLight',mesh:head,glow,o});break;
      }
      case 'light': {
        if(o.mount){
          // UL-2: a wall pack above the door opening, lighting a soft pool on the aisle in front of the door.
          const d=o.mount.dir,host=S.objects[o.mount.host],H=host?unitWallH(host):WALL_H,R=TOOLS.light.radius;
          const head=this.box(d[0]?.1:.26,.07,d[0]?.26:.1,this.mat.lamp.clone(),o.mount.x+d[0]*.06,H*.86,o.mount.y+d[1]*.06,f,{obj:o.id});
          const glow=this.softGlow(o.mount.x+d[0]*R*.5,o.mount.y+d[1]*R*.5,f,R*1.45,R*1.45);this.add(glow,f,{glow:true,inside:o.mount.indoor});this.anim.push({k:'light',mesh:head,glow,o,inside:o.mount.indoor});break;
        }
        const cx = o.x + 0.5, cz = o.y + 0.5, inside = !!this.sim.D.shellAt[o.y * S.W + o.x], unitTop = !inside && this.sim.D.unitAt[0][o.y * S.W + o.x];
        if (inConst) { this.scaffold(o, cx, cz, 0.3, 0.3, 1.0, f); break; }
        const lampH = inside ? 1.6 : unitTop ? 1.55 : 2.6;
        if (!inside && !unitTop) this.box(0.08, lampH, 0.08, this.mat.darkMetal, cx, lampH / 2, cz, f, { obj: o.id });
        const head = this.box(inside ? 0.5 : 0.36, 0.1, inside ? 0.18 : 0.24, this.mat.lamp.clone(), cx, lampH, cz, f, { obj: o.id });
        const glow = new THREE.Mesh(this.geo.plane, new THREE.MeshBasicMaterial({ map: this.tx.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
        const R = TOOLS.light.radius * 2; glow.scale.set(R, R, 1); glow.rotation.x = -Math.PI / 2; glow.position.set(cx, f * FLOOR_H + 0.05, cz); glow.renderOrder = 4; glow.castShadow = false;
        this.add(glow, f, { glow: true, inside });
        this.anim.push({ k: 'light', mesh: head, glow, o, inside });
        break;
      }
      case 'camera': {
        if(o.mount){const d=o.mount.dir,side=[-d[1],d[0]],host=S.objects[o.mount.host],H=host?unitWallH(host):WALL_H,cx=o.mount.x+d[0]*.1+side[0]*.28,cz=o.mount.y+d[1]*.1+side[1]*.28;
          const cam=this.box(.12,.12,.26,this.mat.office,cx,H-.1,cz,f,{obj:o.id});/* UL-2: upper door corner, below the wall top */cam.rotation.y=Math.atan2(d[0],d[1]);this.anim.push({k:'cam',mesh:cam,o});break;}
        const cx = o.x + 0.5, cz = o.y + 0.5, inside = !!this.sim.D.shellAt[o.y * S.W + o.x];
        if (inConst) { this.scaffold(o, cx, cz, 0.3, 0.3, 1.0, f); break; }
        const h = inside ? 1.55 : 2.3;
        if (!inside) this.box(0.07, h, 0.07, this.mat.darkMetal, cx, h / 2, cz, f, { obj: o.id });
        const cam = this.box(0.14, 0.14, 0.34, this.mat.office, cx, h, cz, f, { obj: o.id });
        this.box(0.1, 0.1, 0.04, this.mat.darkMetal, cx, h, cz + 0.18, f);
        this.anim.push({ k: 'cam', mesh: cam, o });
        break;
      }
      case 'hvac': {
        const cx = o.x + 0.5, cz = o.y + 0.5;
        if (inConst) { this.scaffold(o, cx, cz, 0.9, 0.9, 0.9, 0); break; }
        this.box(0.9, 0.8, 0.9, this.mat.hvac, cx, 0.4, cz, 0, { obj: o.id });
        this.box(0.94, 0.05, 0.94, this.mat.darkMetal, cx, 0.82, cz, 0, { obj: o.id });
        const fan = new THREE.Group();
        for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(this.geo.box, this.mat.darkMetal); b.scale.set(0.7, 0.02, 0.12); b.rotation.y = k * Math.PI / 3; fan.add(b); }
        fan.position.set(cx, 0.86, cz); this.add(fan, 0, { obj: o.id }); this.anim.push({ k: 'fan', mesh: fan, o });
        break;
      }
      case 'stairs': {
        const cx = o.x + 0.5, cz = o.y + 0.5;
        if (inConst) { this.scaffold(o, cx, cz, 0.9, 0.9, 2 * FLOOR_H, 0); break; }
        const N=7,levels=o.servedFloors?.length||2;
        for(let floor=0;floor<levels-1;floor++){
          for(let k=0;k<N;k++){const h=(k+1)*FLOOR_H/N;this.box(.8,h,.9/N,this.mat.stair,cx,h/2,o.y+.05+(k+.5)*.9/N,floor,{obj:o.id});}
          this.box(.04,.9,.9,this.mat.darkMetal,o.x+.08,FLOOR_H/2+.45,cz,floor,{obj:o.id});
          this.box(.92,.04,.92,this.mat.yellow,cx,.02,cz,floor+1,{obj:o.id,fl:floor+1});
        }
        break;
      }
      case 'power': case 'water': {
        const cx = o.x + 0.5, cz = o.y + 0.5;
        if (inConst) { this.scaffold(o, cx, cz, 0.8, 0.8, 0.9, 0); break; }
        if (o.type === 'power') { this.box(0.9, 0.12, 0.9, this.mat.hvac, cx, 0.06, cz, 0, { obj: o.id }); this.box(0.7, 0.85, 0.6, this.mat.xfmr, cx, 0.54, cz, 0, { obj: o.id }); this.box(0.5, 0.06, 0.08, this.mat.yellow, cx, 0.7, cz + 0.31, 0, { obj: o.id }); }
        else { this.box(0.14, 0.7, 0.14, this.mat.water, cx, 0.35, cz, 0, { obj: o.id }); this.box(0.5, 0.12, 0.12, this.mat.water, cx, 0.55, cz, 0, { obj: o.id }); this.box(0.3, 0.1, 0.3, this.mat.darkMetal, cx, 0.05, cz, 0, { obj: o.id }); }
        break;
      }
      case 'restroom': {
        const cx = o.x + 0.5, cz = o.y + 0.5;
        if (inConst) { this.scaffold(o, cx, cz, 0.95, 0.95, 1.4, f); break; }
        this.box(0.96, 1.4, 0.96, this.mat.rest, cx, 0.7, cz, f, { obj: o.id });
        const hd = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => S.hall[f][(o.y + dy) * S.W + o.x + dx] === 1) || [0, 1];
        this.box(hd[0] ? 0.03 : 0.36, 1.0, hd[1] ? 0.03 : 0.36, this.mat.restDoor, cx + hd[0] * 0.49, 0.5, cz + hd[1] * 0.49, f, { obj: o.id });
        const dot = this.box(0.14, 0.14, 0.14, this.mat.water, cx, 1.5, cz, f, { obj: o.id }); this.anim.push({ k: 'rest', mesh: dot, o });
        break;
      }
      case 'fountain': {
        const cx = o.x + 0.5, cz = o.y + 0.5;
        if (inConst) { this.scaffold(o, cx, cz, 0.4, 0.4, 0.9, f); break; }
        const hd = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => !S.hall[f][(o.y + dy) * S.W + o.x + dx]) || [1, 0];
        const px = cx + hd[0] * 0.36, pz = cz + hd[1] * 0.36;
        this.box(0.26, 0.8, 0.26, this.mat.metal, px, 0.4, pz, f, { obj: o.id });
        this.box(0.34, 0.06, 0.34, this.mat.water, px, 0.82, pz, f, { obj: o.id });
        break;
      }
      case 'corral': {
        const cx = o.x + 0.5, cz = o.y + 0.5;
        if (inConst) { this.scaffold(o, cx, cz, 0.9, 0.9, 0.5, f); break; }
        // A compact, legible loading-service station within the existing
        // footprint. The carts themselves remain the live inventory.
        this.box(.92,.025,.92,this.mat.roofTrim,cx,.015,cz,f,{obj:o.id});
        for(const dx of [-.34,0,.34])this.box(.035,.012,.52,this.mat.yellow,cx+dx,.034,cz+.11,f);
        this.box(.76,.21,.06,this.mat.darkMetal,cx,.64,o.y+.055,f,{obj:o.id});
        const cartSign=this.plaque('CARTS');
        for(const d of [-1,1])this.faceMesh(.66,.19,cartSign,cx,.64,o.y+.055+d*.033,[0,d],f,{obj:o.id});
        this.box(0.9, 0.05, 0.05, this.mat.yellow, cx, 0.5, o.y + 0.05, f, { obj: o.id });
        this.box(0.05, 0.05, 0.9, this.mat.yellow, o.x + 0.05, 0.5, cz, f, { obj: o.id });
        this.box(0.05, 0.05, 0.9, this.mat.yellow, o.x + 0.95, 0.5, cz, f, { obj: o.id });
        for (const [px, pz] of [[0.05, 0.05], [0.95, 0.05], [0.05, 0.95], [0.95, 0.95]]) this.box(0.05, 0.5, 0.05, this.mat.darkMetal, o.x + px, 0.25, o.y + pz, f, { obj: o.id });
        break;
      }
      case 'canopy': {
        const cx = o.x + o.w / 2, cz = o.y + o.h / 2;
        if (inConst) { this.scaffold(o, cx, cz, o.w, o.h, 1.5, 0); break; }
        const roof = this.box(o.w, 0.06, o.h, this.mat.canopy, cx, 1.55, cz, 0, { obj: o.id, canopy: true });
        // Wrap the eaves in the property's roof trim. Gold caps mark only
        // loading pavement, so a walkway canopy reads differently from a dock.
        for(const sign of [-1,1]){
          this.box(o.w,.12,.065,this.mat.roofTrim,cx,1.52,cz+sign*(o.h/2-.035),0);
          this.box(.065,.12,o.h-.13,this.mat.roofTrim,cx+sign*(o.w/2-.035),1.52,cz,0);
        }
        let loading=false;
        for(let x=o.x;x<o.x+o.w;x++)for(let y=o.y;y<o.y+o.h;y++){
          if(S.ground[y*S.W+x]!==G.LOADING)continue;
          loading=true;
          this.box(.88,.035,.8,this.mat.roofTrim,x+.5,1.602,y+.5,0,{roof:true});
          this.box(.6,.02,.115,this.mat.yellow,x+.5,1.63,y+.5,0,{roof:true});
        }
        if(loading){
          for(let x=1;x<o.w;x++)this.box(.034,.04,o.h-.1,this.mat.metal,o.x+x,1.6,cz,0,{roof:true});
          const sign=this.plaque(cx<S.W/2?'WEST':'EAST');
          for(const d of [-1,1]){
            this.faceMesh(.68,.22,sign,cx,1.46,cz+d*(o.h/2+.006),[0,d],0,{roof:true});
            this.faceMesh(.68,.22,sign,cx+d*(o.w/2+.006),1.46,cz,[d,0],0,{roof:true});
          }
        }
        for (const [px, pz] of [[o.x + 0.1, o.y + 0.1], [o.x + o.w - 0.1, o.y + 0.1], [o.x + 0.1, o.y + o.h - 0.1], [o.x + o.w - 0.1, o.y + o.h - 0.1]]) {
          // Cantilever the loading edge from overhead beams. A parked car
          // can extend beyond its destination cell, so leave that edge open.
          if(S.ground[Math.floor(pz)*S.W+Math.floor(px)]===G.LOADING){
            this.box(.09,.10,o.h-.12,this.mat.darkMetal,px,1.45,cz,0);
            continue;
          }
          this.box(.07,1.55,.07,this.mat.darkMetal,px,.78,pz,0);
          if(loading){
            this.box(.115,.42,.115,this.mat.yellow,px,.21,pz,0);
            this.box(.12,.075,.12,this.mat.darkMetal,px,.31,pz,0);
          }
        }
        break;
      }
    }
  }
  signTex(t, top) { this.tx.signs ||= {}; return (this.tx.signs[t + '|' + (top || '')] ||= signTexture(t, undefined, top)); }
  // GP-10 U1: the property's own name on its office board and building sign (presentation only; set by game.attach).
  signName() {
    const n = String(this.siteName || '').trim();
    if (!n || !/Storage|Lofts/i.test(n)) return null;
    return n.replace(/\s+Storage(\s+Yard)?$/i, '').toUpperCase() || null;
  }
  buildFence() {
    const s = this.sim.s, p = s.parcel;
    const segs = [];
    const run = (x0, z0, x1, z1) => segs.push([x0, z0, x1, z1]);
    if (s.secure) {
      for (const f of this.sim.D.security.fenceRuns) {
        if (f.axis === 'v') run(f.line,f.from,f.line,f.to);
        else run(f.from,f.line,f.to,f.line);
      }
    } else {
    run(p.x0, p.y0, p.x1 + 1, p.y0); run(p.x0, p.y0, p.x0, p.y1 + 1); run(p.x1 + 1, p.y0, p.x1 + 1, p.y1 + 1);
    const frontGaps = (s.gateAccess?.gateIds || []).map((id) => {
      const gate = s.objects[id], connection = s.gateAccess?.connections?.[String(id)];
      return gate?.type === 'gate' && connection?.kind === 'front-street' && connection.boundary === 'front' ? [gate.x - 1, gate.x + 2] : null;
    }).filter(Boolean).sort((a, b) => a[0] - b[0]);
    const F = this.sim.frontage()?.desc;
    if(F) {
      // Public frontage fence: the same runs the staff routing uses.
      frontGaps.push([...F.frontGap]); frontGaps.sort((a,b)=>a[0]-b[0]);
      const office = this.sim.objs('office').find(o=>o.staffDoor);
      for (const f of F.fence) {
        if (!office?.generalPlacement) {
          run(...(office && f.office ? f.office : f.run));
          continue;
        }
        const [x0,y0,x1,y1] = f.run;
        const vertical = x0 === x1;
        const fixed = vertical ? x0 : y0;
        const start = Math.min(vertical ? y0 : x0, vertical ? y1 : x1);
        const end = Math.max(vertical ? y0 : x0, vertical ? y1 : x1);
        const across = vertical ? office.x : office.y;
        const along = vertical ? office.y : office.x;
        const from = Math.max(start,along);
        const to = Math.min(end,along+(vertical ? office.h : office.w));
        if (fixed < across || fixed > across+(vertical ? office.w : office.h) || from >= to) run(...f.run);
        else {
          const segment = (a,b) => vertical ? run(fixed,a,fixed,b) : run(a,fixed,b,fixed);
          if (from > start) segment(start,from);
          if (to < end) segment(to,end);
        }
      }
      if(F.gateLine && !this.sim.objs('gate').some(g=>recessed(s,g))) run(...F.gateLine);
    }
    // SL-1 §7 F1: on a classic lot with a public lot, the front run moves onto the security line,
    // with gaps at gates and where an office wall sits on the line. Otherwise abaf108 exactly.
    const split = !F && this.sim.hasPublicLot(), fz = split ? this.sim.lineGeometry()[0][1] : p.y1 + 1;
    if (split) for (const o of this.sim.objs('office')) if (o.y <= fz && o.y + o.h >= fz) frontGaps.push([o.x, o.x + o.w]);
    frontGaps.sort((a, b) => a[0] - b[0]);
    let frontX = p.x0;
    for (const [gap0, gap1] of frontGaps) {
      const x0 = Math.max(p.x0, gap0), x1 = Math.min(p.x1 + 1, gap1);
      if (x0 > frontX) run(frontX, fz, x0, fz);
      frontX = Math.max(frontX, x1);
    }
    if (frontX < p.x1 + 1) run(frontX, fz, p.x1 + 1, fz);
    }
    const H = 1.2;
    for (const [x0, z0, x1, z1] of segs) {
      const len = Math.hypot(x1 - x0, z1 - z0); if (len < 0.1) continue;
      const m = new THREE.Mesh(this.geo.plane, this.mat.mesh); m.scale.set(len, H, 1); m.position.set((x0 + x1) / 2, H / 2, (z0 + z1) / 2); m.rotation.y = x0 === x1 ? Math.PI / 2 : 0; this.add(m, 0);
      const rail = new THREE.Mesh(this.geo.box, this.mat.fence); rail.scale.set(x0 === x1 ? 0.04 : len, 0.04, x0 === x1 ? len : 0.04); rail.position.set((x0 + x1) / 2, H, (z0 + z1) / 2); this.add(rail, 0);
      const n = Math.max(1, Math.round(len / 2));
      for (let k = 0; k <= n; k++) { const t = k / n; this.box(0.06, H + 0.05, 0.06, this.mat.fence, x0 + (x1 - x0) * t, (H + 0.05) / 2, z0 + (z1 - z0) * t, 0); }
    }
  }
  setView(v) { this.view = v; this.drawGround(); this.applyView(); }
  applyView() {
    const v = this.view;
    this.f2Plate.visible = Number.isInteger(v)&&v>0; this.f2Plate.position.y=this.floorY();
    for (const group of this.contextG.children) group.visible = Number.isInteger(v) && v > group.userData.contextFloor;
    for (const m of this.staticG.children) {
      const u = m.userData;
      if (u.roof) { m.visible = v === 'ext'; continue; }
      if (u.canopy) { m.material.opacity = v === 'ext' ? 0.88 : 0.35; }
      if (u.shellWall) {
        const shell = this.sim.s.objects[u.shell];
        if (Number.isInteger(v) && v >= (shell?.floors || 1)) { m.visible = false; continue; }
        if (v === 'ext') { m.visible = true; this.setWallH(m, FLOOR_H); }
        else if (v === 0) { m.visible = u.wf === 0; this.setWallH(m, 0.45); }
        else { m.visible = u.wf <= v; this.setWallH(m, u.wf === v ? 0.45 : FLOOR_H); }
        continue;
      }
      if (u.fl != null) { m.visible = v==='ext'||u.fl===v; continue; }
      if (u.f > 0) m.visible = v==='ext'||u.f===v;
      else m.visible = !(Number.isInteger(v)&&v>0&&u.f===0);
    }
    this.ovPlane.position.y = this.floorY() + 0.04;
  }
  setWallH(m, h) {
    const y0 = m.userData.y0 || 0; m.scale.y = h; m.position.y = y0 + h / 2;
  }

  // ================================================================ DYNAMIC
  vehMesh(v) {
    const dims = vehicleDimensions(v.type);
    const g = new THREE.Group(); const [L, W, Hh] = dims;
    const paint = new THREE.MeshStandardMaterial({ color: v.color, roughness: 0.35, metalness: 0.45 });
    const body = new THREE.Mesh(this.geo.box, paint); body.scale.set(L, Hh * 0.55, W); body.position.y = 0.12 + Hh * 0.275; g.add(body);
    if (v.type === 'box') {
      const cargo = new THREE.Mesh(this.geo.box, new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.7 })); cargo.scale.set(L * 0.66, Hh, W * 1.02); cargo.position.set(-L * 0.17, 0.12 + Hh * 0.5 + 0.05, 0); g.add(cargo);
      const cab = new THREE.Mesh(this.geo.box, paint); cab.scale.set(L * 0.3, Hh * 0.75, W); cab.position.set(L * 0.35, 0.12 + Hh * 0.45, 0); g.add(cab);
    } else if (v.type === 'pickup') {
      const cab = new THREE.Mesh(this.geo.box, this.mat.glass); cab.scale.set(L * 0.35, Hh * 0.45, W * 0.9); cab.position.set(L * 0.1, 0.12 + Hh * 0.75, 0); g.add(cab);
    } else {
      const cab = new THREE.Mesh(this.geo.box, this.mat.glass); cab.scale.set(L * (v.type === 'van' ? 0.8 : 0.55), Hh * 0.45, W * 0.88); cab.position.set(v.type === 'van' ? -L * 0.05 : -L * 0.05, 0.12 + Hh * 0.75, 0); g.add(cab);
      const top = new THREE.Mesh(this.geo.box, paint); top.scale.set(L * (v.type === 'van' ? 0.78 : 0.5), 0.05, W * 0.86); top.position.set(-L * 0.05, 0.12 + Hh + 0.0, 0); g.add(top);
    }
    const wheels=[];
    for(const x of [-L*.31,L*.31])for(const side of [-1,1]){
      const wheel=new THREE.Group();wheel.position.set(x,.14,side*W*.48);
      const tire=new THREE.Mesh(this.geo.cyl,this.mat.doorDark);tire.scale.set(.28,.11,.28);tire.rotation.x=Math.PI/2;wheel.add(tire);
      const hub=new THREE.Mesh(this.geo.cyl,this.mat.metal);hub.scale.set(.15,.012,.15);hub.rotation.x=Math.PI/2;hub.position.z=side*.06;wheel.add(hub);
      wheel.userData.side=side;g.add(wheel);wheels.push(wheel);
    }
    g.userData.wheels=wheels;g.userData.wheelPhase=0;
    const bumper=new THREE.Mesh(this.geo.box,this.mat.metal);bumper.scale.set(.045,.075,W*.86);bumper.position.set(L/2+.015,.20,0);g.add(bumper);
    if(v.type==='box'||v.type==='pickup'){
      const wind=new THREE.Mesh(this.geo.box,this.mat.glass);wind.scale.set(.025,Hh*.28,W*.76);wind.position.set(L*(v.type==='box'?.505:.275),.12+Hh*.69,0);g.add(wind);
    }
    // Opaque side pillars break up the existing glass cabin without extra glass layers.
    const pillar=new THREE.Mesh(this.geo.box,paint);pillar.scale.set(.055,Hh*.42,W*.91);pillar.position.set(-L*.05,.12+Hh*.76,0);g.add(pillar);
    // VA-01: grille and number plates give each vehicle a readable front and back at street level (no new state)
    const grille = new THREE.Mesh(this.geo.box, this.mat.grille); grille.scale.set(0.02, 0.09, W * 0.46); grille.position.set(L / 2 + 0.012, 0.36, 0); g.add(grille);
    for (const e of [1, -1]) { const pl = new THREE.Mesh(this.geo.box, this.mat.plate); pl.scale.set(0.012, 0.05, 0.16); pl.position.set(e * (L / 2 + 0.03), 0.22, 0); pl.castShadow = false; g.add(pl); }
    const hl = new THREE.Mesh(this.geo.box, this.mat.head); hl.scale.set(0.03, 0.08, W * 0.8); hl.position.set(L / 2 + 0.01, 0.3, 0); g.add(hl);
    const tl = new THREE.Mesh(this.geo.box, this.mat.tail); tl.scale.set(0.03, 0.08, W * 0.8); tl.position.set(-L / 2 - 0.01, 0.3, 0); g.add(tl);
    const vShad = new THREE.Mesh(this.geo.disc, this.mat.contactShadow); vShad.rotation.x = -Math.PI / 2; vShad.scale.set(L * 1.18, W * 1.25, 1); vShad.position.y = 0.025; vShad.renderOrder = 2; g.add(vShad);
    const hCone = new THREE.Mesh(this.geo.plane, this.mat.headCone); hCone.rotation.x = -Math.PI / 2; hCone.scale.set(L * 1.15, W * 1.45, 1); hCone.position.set(L * 0.92, 0.04, 0); hCone.renderOrder = 3; hCone.visible = false; g.add(hCone);
    g.userData.tl = tl; g.userData.hCone = hCone; g.userData.body = body;
    g.traverse((c) => { c.castShadow = true; });for(const w of wheels)w.traverse(c=>{c.castShadow=false;});bumper.castShadow=false;pillar.castShadow=false;grille.castShadow=false;vShad.castShadow=false;hCone.castShadow=false;
    return g;
  }
  personMesh(a) {
    const reusable = a.kind === 'cust' && !a.role;
    if (reusable && this.customerFree.length) {
      const g = this.customerFree.pop();
      g.userData.body.material.color.setHSL(hash(a.look || a.id), 0.45, 0.5);
      g.userData.head.material = this.mat.skin[Math.floor(hash((a.look || a.id) + 5) * 4)];
      if (g.userData.hair) g.userData.hair.material = this.mat.hair[Math.floor(hash((a.look || a.id) + 11) * 5)]; // VA-01
      g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.visible = true;
      g.userData.legs.scale.y = 0.32; g.userData.box.visible = false; this.posePerson(g, a, 0, 0);
      return g;
    }
    const g = new THREE.Group();
    const vestCol = { owner: 0x1f3a5f, porter: 0x2f8f5b, tech: 0xd9772b, clerk: 0x6a4fa0 }[a.role];
    const shirtHue = hash(a.look || a.id) ;
    const shirt = new THREE.MeshStandardMaterial({ color: vestCol ?? new THREE.Color().setHSL(shirtHue, 0.45, 0.5), roughness: 0.8 });
    const legs=new THREE.Group(),pants=new THREE.MeshStandardMaterial({color:0x34393f});legs.scale.set(1,.32,1);legs.position.y=.32;
    const strides=[-1,1].map(side=>{const limb=new THREE.Group();limb.position.z=side*.065;
      const trouser=new THREE.Mesh(this.geo.cyl,pants);trouser.scale.set(.09,1,.10);trouser.position.y=-.5;limb.add(trouser);
      const shoe=new THREE.Mesh(this.geo.box,this.mat.doorDark);shoe.scale.set(.16,.14,.11);shoe.position.set(.025,-.98,0);limb.add(shoe);legs.add(limb);return limb;});g.add(legs);
    const body = new THREE.Mesh(this.geo.cyl, shirt); body.scale.set(0.27, 0.32, 0.22); body.position.y = 0.46; g.add(body);
    const head = new THREE.Mesh(this.geo.sph, this.mat.skin[Math.floor(hash((a.look || a.id) + 5) * 4)]); head.scale.setScalar(0.2); head.position.y = 0.72; g.add(head);
    // VA-01: hair (staff wear their caps instead), a modest deterministic variation that reads at street level
    let hair = null; if (vestCol == null) { hair = new THREE.Mesh(this.geo.sph, this.mat.hair[Math.floor(hash((a.look || a.id) + 11) * 5)]); hair.scale.set(0.215, 0.13, 0.215); hair.position.set(-0.012, 0.775, 0); hair.castShadow = false; g.add(hair); }
    if (vestCol != null) { // hi-vis stripe + cap: role cue beyond colour
      const stripe = new THREE.Mesh(this.geo.cyl, this.mat.yellow); stripe.scale.set(0.285, 0.04, 0.235); stripe.position.y = 0.5; g.add(stripe);
      const cap = new THREE.Mesh(this.geo.cyl, shirt); cap.scale.set(0.21, 0.06, 0.21); cap.position.y = 0.82; g.add(cap);
      if (a.role === 'tech') { const tb = new THREE.Mesh(this.geo.box, this.mat.cartDmg); tb.scale.set(0.16, 0.1, 0.07); tb.position.set(0, 0.3, 0.16); g.add(tb); }
    }
    const box = new THREE.Mesh(this.geo.box, this.mat.boxc); box.scale.set(0.24, 0.18, 0.2); box.position.set(0.2, 0.5, 0); box.visible = false; g.add(box);
    // Shared geometry and existing shirt material: two non-shadowing arm draws per visible person.
    const arms = [-1,1].map(side => {
      const arm = new THREE.Mesh(this.geo.cyl, shirt); arm.scale.set(.08,.27,.08);
      arm.position.set(0,.46,side*.16); arm.castShadow=false; g.add(arm); return arm;
    });
    const pShad = new THREE.Mesh(this.geo.disc, this.mat.contactShadow); pShad.rotation.x = -Math.PI / 2; pShad.scale.set(0.46, 0.46, 1); pShad.position.y = 0.02; pShad.renderOrder = 2; g.add(pShad);
    g.userData.arms=arms;g.userData.strides=strides;
    g.userData.box = box; g.userData.legs = legs; g.userData.body = body; g.userData.head = head; g.userData.hair = hair; g.userData.reusableCustomer = reusable;
    g.traverse((c) => { c.castShadow = true; }); for(const arm of arms) arm.castShadow=false;legs.traverse(c=>{c.castShadow=false;}); if (hair) hair.castShadow = false; pShad.castShadow = false;
    return g;
  }
  // GP-07: customers walking outdoors open an umbrella in rain or storms (hands free only).
  umbrella(m, a, outdoors) {
    const want = !!this.rainK && outdoors && a.kind === 'cust' && !a.cart && !(a.carry || a.bought);
    let u = m.userData.umb;
    if (want && !u) {
      this.mat.umb ||= [0x2f5d8a, 0xb8442f, 0x2f7d5b, 0x3c3f46].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, side: THREE.DoubleSide })); this._shared = null;
      u = new THREE.Group(); const top = new THREE.Mesh(this.geo.cone, this.mat.umb[Math.floor(hash((a.look || a.id) + 11) * 4)]); top.scale.set(.62, .16, .62); top.position.y = 1.08;
      const stick = new THREE.Mesh(this.geo.cyl, this.mat.darkMetal); stick.scale.set(.02, .36, .02); stick.position.set(.06, .86, 0);
      u.add(top, stick); top.castShadow = false; stick.castShadow = false; m.add(u); m.userData.umb = u;
    }
    if (u) { u.visible = want; if (want) u.children[0].material = this.mat.umb[Math.floor(hash((a.look || a.id) + 11) * 4)]; }
  }
  posePerson(m, a, movement, phase) {
    const walking = movement > .003, working = a.kind === 'staff' && a.st === 'work', carrying = (!!a.carry && !a.cart) || !!a.bought;
    const conversing = !walking && (a.st === 'office' || a.st === 'wait' || a.st === 'browse' || a.st === 'atunit');
    const sway = this.sim.s.speed > 0 ? Math.sin(phase * 9.5 + a.id) : 0;
    const idle = this.sim.s.speed > 0 ? Math.sin(phase * 2.4 + a.id * 1.7) : 0;
    const bob = walking ? Math.abs(sway) * .024 : working ? Math.abs(sway) * .014 : 0;
    m.userData.body.position.y = .46 + bob;
    m.userData.body.rotation.z = carrying ? 0.08 : working ? -0.14 + sway * 0.04 : walking ? -0.06 : 0;
    m.userData.head.position.y = .72 + bob;
    m.userData.head.rotation.y = conversing ? idle * 0.28 : 0;
    m.userData.head.rotation.z = working ? -0.12 : conversing ? Math.abs(idle) * 0.06 : 0;
    if (m.userData.hair) { m.userData.hair.position.y = .775 + bob; m.userData.hair.rotation.y = m.userData.head.rotation.y; }
    m.userData.box.position.y = .50 + bob;
    for (let i = 0; i < m.userData.strides.length; i++) m.userData.strides[i].rotation.z = walking ? sway * (i === 0 ? -.38 : .38) : 0;
    for (let i = 0; i < m.userData.arms.length; i++) {
      const arm = m.userData.arms[i];
      arm.position.y = .46 + bob;
      arm.rotation.z = carrying || a.cart ? -1.05 + (a.st === 'atunit' ? sway * .12 : 0) : working ? -.65 + sway * (i === 0 ? .28 : -.18) : walking ? sway * (i === 0 ? .52 : -.52) : conversing ? -.14 + idle * (i === 0 ? .08 : -.06) : 0;
    }
  }
  cartMesh() {
    const g = new THREE.Group();
    const bed = new THREE.Mesh(this.geo.box, this.mat.cart); bed.scale.set(0.5, 0.05, 0.32); bed.position.y = 0.14; g.add(bed);
    const rails = new THREE.Mesh(this.geo.box, this.mat.cart); rails.scale.set(0.04, 0.4, 0.3); rails.position.set(-0.24, 0.35, 0); g.add(rails);
    const wh = new THREE.Mesh(this.geo.box, this.mat.doorDark); wh.scale.set(0.46, 0.08, 0.34); wh.position.y = 0.05; g.add(wh);
    const load = new THREE.Mesh(this.geo.box, this.mat.boxc); load.scale.set(0.38, 0.22, 0.26); load.position.set(0.03, 0.28, 0); load.visible = false; g.add(load);
    g.userData.load = load; g.userData.bed = bed;
    g.traverse((c) => { c.castShadow = true; });
    return g;
  }
  floorVisible(f) { return this.view === 'ext' || f === this.view; }
  syncPool(map, items, make, upd, dt) {
    const seen = new Set();
    for (const it of items) {
      seen.add(it.id); let m = map.get(it.id);
      if (!m) { m = make(it); m.userData.fresh = true; map.set(it.id, m); this.dynG.add(m); }
      upd(m, it, dt); m.userData.fresh = false;
    }
    for (const [id, m] of map) if (!seen.has(id)) { this.dynG.remove(m);
      if (map === this.pool.ppl && m.userData.reusableCustomer && this.customerFree.length < 24) this.customerFree.push(m);
      else this.disposeTree(m);
      map.delete(id); }
  }
  // Show the next few actual waypoints only while following someone.
  // Depth-tested so the trail disappears behind doors, walls and vehicles.
  visitTrail(){
    const a=this.visitActor;
    if(this.trail)this.trail.visible=false;
    if(!a||a.hidden||this.fpCam||!this.sim.s.agents.includes(a)||!a.path?.length||
       a.pi>=a.path.length||a.f!==this.view||a.inElev)return;
    if(!this.trail){
      this.trail=new THREE.InstancedMesh(new THREE.RingGeometry(.055,.105,16),
        new THREE.MeshBasicMaterial({color:0xffce61,depthWrite:false}),10);
      this.trail.frustumCulled=false;
      this.trailStep=new THREE.Matrix4().makeRotationX(-Math.PI/2);
      this.scene.add(this.trail);
    }
    let n=0;
    for(let i=a.pi;i<a.path.length && n<10;i++){
      const c=this.sim.unnode(a.path[i]);
      if(c.f!==a.f)break;
      this.trail.setMatrixAt(n++,this.trailStep.setPosition(c.x+.5,c.f*FLOOR_H+.065,c.y+.5));
    }
    this.trail.count=n;this.trail.visible=n>0;this.trail.instanceMatrix.needsUpdate=true;
  }
  clearDynamic() {
    this.visitActor=null;
    for (const map of Object.values(this.pool)) {
      for (const m of map.values()) { this.dynG.remove(m); this.disposeTree(m); }
      map.clear();
    }
    for (const m of this.customerFree) this.disposeTree(m);
    this.customerFree.length = 0;
  }
  smooth(m, x, y, z, dt, k = 18, snap = 3) {
    if (m.userData.fresh || Math.hypot(m.position.x - x, m.position.z - z) > snap) { m.position.set(x, y, z); return; }
    const a = 1 - Math.exp(-k * dt); m.position.x += (x - m.position.x) * a; m.position.z += (z - m.position.z) * a; m.position.y += (y - m.position.y) * Math.min(1, a * 1.5);
  }
  face(m, dx, dz, dt) {
    if (Math.abs(dx) + Math.abs(dz) < 1e-4) return; const tgt = Math.atan2(-dz, dx);
    let d = tgt - m.rotation.y; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    m.rotation.y += d * Math.min(1, dt * 12);
  }
  updateDynamic(dt) {
    const sim = this.sim, s = sim.s;
    const snap = s.speed >= 4 ? 6 : 3;
    // A paused inspection may change floor or reveal people; freeze travel
    // only at an unchanged minute, never the player's camera or controls.
    const still=!s.speed&&this.lastPeopleSim===sim&&this.lastPeopleMinute===s.t;
    this.lastPeopleMinute=s.t;this.lastPeopleSim=sim;
    if(still)dt=0;
    this.lifeTime=(this.lifeTime||0)+(s.speed>0?dt:0);
    this.syncPool(this.pool.veh, s.vehicles, (v) => this.vehMesh(v), (m, v) => {
      const px = m.position.x, pz = m.position.z;
      this.smooth(m, v.x, 0, v.y, dt, 14, snap);
      const distance=Math.hypot(m.position.x-px,m.position.z-pz);
      if(!m.userData.fresh&&s.speed>0&&distance<.5){m.userData.wheelPhase+=distance/.14;for(const w of m.userData.wheels)w.rotation.z=m.userData.wheelPhase;}
      const dx = m.position.x - px, dz = m.position.z - pz;
      if (Math.abs(dx) + Math.abs(dz) > 0.002) this.face(m, dx, dz, dt); else if (m.userData.fresh) m.rotation.y = Math.atan2(-(v.hy || 0), v.hx || 1);
      // Simulation-driven brake light glow when stopped/slowing and dusk headlight cone
      const rolling = s.speed > 0 && distance > 0.006;
      if (m.userData.tl) m.userData.tl.material = (!rolling && s.speed > 0 && v.st !== 'parked') ? this.mat.tailBrake : this.mat.tail;
      if (m.userData.hCone) m.userData.hCone.visible = (this.nightK || 0) > 0.22 && v.st !== 'parked';
      m.position.y = rolling ? Math.abs(Math.sin(m.userData.wheelPhase * 0.5)) * 0.012 : 0;
      m.visible = this.view !== 1 || true;
      if (this.fpHide && this.fpHide.has('veh' + v.id)) m.visible = false; // MG-HUB-3: a car parked where the first-person player works
    }, dt);
    const inside = this.shopView ? this.shopView.figures() : null; // A3: people at the shop counter, in office waypoints
    const inspection = s.walk?.state === 'active' ? inspectionFigure(sim) : null;
    const people = s.agents.filter((a) => a.id === inspection?.id || !a.hidden || inside?.pos.has(a.id)).map(a => a.id === inspection?.id ? inspection : a);
    this.syncPool(this.pool.ppl, people, (a) => this.personMesh(a), (m, a) => {
      let y = (a.f || 0) * FLOOR_H;
      if (a.inElev && a.elev) { const el = s.objects[a.elev]; if (el) y = el.pos * FLOOR_H; }
      const px = m.position.x, pz = m.position.z;
      const ox = a.kind === 'staff' ? 0.12 : -0.08, ip = inside?.pos.get(a.id);
      if (a.inspection || m.userData.inspection) m.position.set(a.inspection ? a.x : (ip?.x ?? a.x), y, a.inspection ? a.y : (ip?.z ?? a.y)); else if (ip) this.smooth(m, ip.x, y, ip.z, dt, 10, 8); else
      this.smooth(m, a.x + ox * 0.5, y, a.y + ox * 0.3, dt, 16, snap);
      const dx = m.position.x - px, dz = m.position.z - pz; const mv = a.inspection || m.userData.inspection ? 0 : Math.hypot(dx, dz);
      m.userData.inspection = !!a.inspection;
      if (mv > 0.001) this.face(m, dx, dz, dt);
      if(!still||m.userData.fresh)m.userData.legs.scale.y = 0.32 * (1 + (mv > 0.003 ? Math.sin(this.time * 18 + a.id) * 0.08 : 0));
      m.userData.box.visible = (!!a.carry && !a.cart) || !!a.bought; // A3: a shopper carries their purchase out
      if(!still||m.userData.fresh)this.posePerson(m,a,mv,this.lifeTime);
      this.umbrella(m, a, y < 0.5 && !ip && !sim.D.shellAt[Math.floor(a.y) * s.W + Math.floor(a.x)]);
      m.visible = this.floorVisible(Math.round(y / FLOOR_H)) && !(this.view === 'ext' && sim.D.shellAt[Math.floor(a.y) * s.W + Math.floor(a.x)]);
      if (this.view === 0 && y > 0.5) m.visible = false;
      if (this.fpHide && this.fpHide.has(a.id)) m.visible = false; // MG-HUB-1: the player is the Owner
    }, dt);
    // carts: corral slots / with agent / stranded
    const agentOf = new Map(); for (const a of s.agents) if (a.cart) agentOf.set(a.cart, a);
    const slot = new Map();
    this.syncPool(this.pool.cart, s.carts, () => this.cartMesh(), (m, c) => {
      let x = c.x, z = c.y, y = (c.f || 0) * FLOOR_H, rot = null;
      const a = agentOf.get(c.id);
      if (a) {
        const pm = this.pool.ppl.get(a.id);
        if (pm) { const r = pm.rotation.y; x = pm.position.x + Math.cos(r) * 0.42; z = pm.position.z - Math.sin(r) * 0.42; y = pm.position.y; rot = r; }
        else { x = a.x; z = a.y; }
        m.userData.load.visible = !!a.carry;
      } else if (c.st === 'corral') {
        const k = slot.get(c.corral) || 0; slot.set(c.corral, k + 1);
        const co = s.objects[c.corral]; if (co) { x = co.x + 0.3 + (k % 3) * 0.2; z = co.y + 0.5 + Math.floor(k / 3) * 0.12 - 0.1; y = (co.f || 0) * FLOOR_H + (k >= 6 ? 0.02 : 0); rot = Math.PI / 2; }
        m.userData.load.visible = false;
      } else { m.userData.load.visible = false; rot = (hash(c.id) - 0.5) * 2.5; }
      if (!a && c.st === 'corral' && m.userData.fresh) m.position.set(x, y, z);
      this.smooth(m, x, y, z, dt, 20, snap + 2);
      if (rot != null) m.rotation.y = rot;
      m.userData.bed.material = c.cond < 0.2 || c.st === 'damaged' ? this.mat.cartDmg : this.mat.cart;
      m.visible = this.floorVisible(c.f || 0) && !(this.view === 'ext' && sim.D.shellAt[Math.floor(z) * s.W + Math.floor(x)]) && !(this.view === 0 && y > 0.5);
      if (this.fpHide && this.fpHide.has('cart' + c.id)) m.visible = false; // MG-HUB-1: drawn by the first-person layer while pushed
    }, dt);
  }
  updateAnim(dt, night) {
    const sim = this.sim, s = sim.s;
    this.updateStatusMarks();
    if(this.shopView)this.shopView.update();
    if(this.openHouse){if(this.fpCam&&(this.fpFullWalls||this.premium?.refined)){const c=this.center,cx=c.x,cz=c.z;c.x=this.camera.position.x;c.z=this.camera.position.z;this.openHouse.update();c.x=cx;c.z=cz;}else this.openHouse.update();} // MG-HUB-2: a zero facing vector cuts no walls while turning over a unit in first person
    this.fpToolbox(); // VA-01
    if(this.shopView)this.shopView.syncFitout();
    for (const A of this.anim) {
      const o = A.o;
      switch (A.k) {
        case 'driveWorksite': {
          const ord=A.ord,waiting=ord&&(ord.waiting||sim.groundPredecessor(ord));
          const phase=driveBuildStage(ord,waiting);
          for(const [i,stage] of A.stages.entries())stage.visible=i<=phase;
          break;
        }
        case 'build': { if (!A.ord) break; const p = Math.max(0.02, A.ord.prog); A.mesh.scale.y = A.h * p; A.mesh.position.y = A.f * FLOOR_H + A.h * p / 2; A.mesh.material.opacity = A.ord.waiting ? 0.35 : 0.8;
          for(const [i,band] of A.courses.entries())band.visible=p>=(i+1)/4 && (this.fpCam?A.f<=this.view:this.floorVisible(A.f)); break; }
        case 'comeback': { A.mesh.material = this.comebackFinish(o,A.target); break; }
        case 'rescueRoof': { A.mesh.material=this.comebackFinish(o,A.target)===this.mat.comebackWorn?this.mat.rescueRoofTurn:this.mat.roof;break; }
        case 'unitStatus': { A.mesh.material=this.statusMaterials[unitStatus(o)]; break; }
        case 'rollup': { A.mesh.material = this.doorFinish(o); const activeAgent = s.agents && s.agents.some(a => a.unit === o.id && (a.st === 'atunit' || a.st === 'work')); const tgt = o.doorOpen || activeAgent || (this.fpOpen && this.fpCam && this.fpOpen.has(o.id)) ? 0.12 : o.rd && o.rd.jam ? 0.8 : 1; const cur = A.mesh.scale.y / (A.H * 0.74), gap = tgt - cur, want = Math.sign(gap) * Math.min(1.25, Math.sqrt(6 * Math.abs(gap)) + 0.02); /* counterbalanced curtain: gathers speed, eases onto its stop */ A.v = (A.v || 0) + Math.max(-7 * dt, Math.min(7 * dt, want - (A.v || 0))); let n = cur + A.v * dt; if (Math.abs(gap) < 0.002 || (tgt - n) * gap <= 0 || dt > 0.5) { n = tgt; A.v = 0; } A.mesh.scale.y = A.H * 0.74 * n; A.mesh.position.y = (o.f || 0) * FLOOR_H + A.H * 0.74 - A.H * 0.74 * n / 2; break; }
        case 'secureGate': { A.mesh.position[A.position] = A.origin + o.open[A.panel] * A.travel; break; }
        case 'gate': { const op = o.open || 0; A.cur = A.cur == null || dt > 0.5 || !s.speed ? op : A.cur + (op - A.cur) * Math.min(1, dt * 9); if (Math.abs(op - A.cur) < 0.002) A.cur = op; A.mesh.position.x = A.x0 - A.cur * A.travel; break; }
        case 'officeOpen': { const h=sim.hour,on=s.open!==false&&h>=OFFICE_HOURS[0]&&h<OFFICE_HOURS[1];const map=this.tx.openSign[on?1:0];if(A.mesh.material.map!==map){A.mesh.material.map=map;A.mesh.material.needsUpdate=true;}
          const g=on?Math.min(1,night*1.4)*.55:0;A.glow.material.opacity=g;A.glow.visible=g>.01&&this.view==='ext';A.mesh.visible=this.view==='ext'||this.view===0;break; }
        case 'keypadLed': { A.mesh.material = o.cond < 0.2 ? this.mat.cartDmg : this.mat.yellow; break; }
        case 'door': { const open = o.openT != null && s.t - o.openT < 3; A.cur = (A.cur || 0) + ((open ? 1 : 0) - (A.cur || 0)) * Math.min(1, dt * 8); const side = o.dir[1] ? [1, 0] : [0, 1]; A.mesh.position.x = A.cx + o.dir[0] * 0.09 + side[0] * A.cur * A.w * 0.8; A.mesh.position.z = A.cz + o.dir[1] * 0.09 + side[1] * A.cur * A.w * 0.8; break; }
        case 'elev': { const tgtY = o.pos * FLOOR_H + 0.63; A.curY = A.curY == null ? tgtY : A.curY + (tgtY - A.curY) * Math.min(1, dt * 8); const moving = Math.abs(tgtY - A.curY) > 0.025; A.mesh.position.y = A.curY; A.mesh.visible = !(this.view === 0 && o.pos > 0.5); A.mesh.material = !sim.works(o) ? this.mat.cartDmg : moving ? this.mat.elevMove : this.mat.elevCab; break; }
        case 'privateLight': {
          const u=s.objects[o.mount?.host],active=u&&(this.sel===u.id||this.sel===o.id||this.sim.s.agents.some(a=>a.unit===u.id));
          const on=o.cstate==='operating'&&!o.unpowered&&!!active;A.mesh.material.emissiveIntensity=on?1.2:0;A.glow.material.opacity=on?.5:0;A.glow.visible=on&&A.mesh.visible&&this.floorVisible(o.f||0);break;
        }
        case 'light': {
          const on = sim.works(o); const flick = o.cond < 0.45 && on ? (Math.sin(this.time * 23 + o.id) > 0.6 ? 0.25 : 1) : 1;
          const lvl = (A.inside ? 0.85 : night) * (on ? 1 : 0) * flick;
          A.mesh.material.emissiveIntensity = on ? (A.inside ? 1.2 : 0.3 + night * 1.8) * flick : 0;
          A.mesh.material.color.set(on ? 0xfff4d6 : 0x444444);
          A.glow.material.opacity = lvl * (A.inside ? (this.view === 'ext' ? 0 : 0.10) : 0.85);
          A.glow.visible = A.glow.material.opacity > 0.01 && A.mesh.visible && this.floorVisible(A.glow.userData.f || 0);
          break;
        }
        case 'rest': { A.mesh.material = !sim.amenityWorks(o) ? this.mat.cartDmg : (o.dirt || 0) > 0.6 ? this.mat.yellow : this.mat.water; const busy = o.busyUntil != null && s.t < o.busyUntil; const k = busy ? 1.35 + Math.sin(this.time * 6) * 0.2 : 1; A.mesh.scale.set(k, k, k); break; }
        case 'fan': { if (o.cond >= 0.2 && !o.unpowered) A.mesh.rotation.y += dt * 9 * s.speed; break; }
        case 'cam': { if (o.cond >= 0.2 && !o.unpowered) A.mesh.rotation.y = Math.sin(this.time * 0.6 + o.id) * 0.7; break; }
      }
    }
    // unit badges
    for (const B of this.badges || []) {
      const u = B.o; let k = null;
      if (u.cstate === 'built') k = u.missing && u.missing.length ? 'missing' : 'commission';
      else if (u.cstate === 'ready') k = 'commission';
      else if (u.cstate === 'operating') {
        if (u.blocked) k = u.accessHold != null ? null : 'missing'; // handover hold shows its status colour, not a fault badge
        else if (u.commercial === 'unready') k = sim.s.tasks.some((t) => t.type === 'makeready' && t.obj === u.id && t.assigned) ? 'task' : 'turn';
        else if (u.commercial === 'ready') k = 'rent'; else if (u.commercial === 'reserved') k = 'reserved';
        else if (u.lease && sim.s.leases[u.lease] && sim.s.leases[u.lease].status !== 'current') k = 'lien';
      }
      B.sp.visible = !!k && !this.fpCam && (this.view !== 'ext' || u.access === 'drive') && this.floorVisible(u.f || 0) && !(this.view === 0 && (u.f || 0) > 0);
      if (k && B.sp.material.map !== this.tx.badges[k]) { B.sp.material.map = this.tx.badges[k]; B.sp.material.needsUpdate = true; }
      if (k) { const bob = 0; const px=(this.canvas.clientHeight || 800)/(this.frustum/this.zoom); const size=Math.max(.65,Math.min(1.05,18/px)); B.sp.scale.set(size,size,1); B.sp.position.y = (u.f || 0) * FLOOR_H + (u.access === 'drive' ? WALL_H : 1.05) + 0.62 + bob; }
    }
  }
  // GP-07 seasonal palette: grass, foliage, roofs and lying snow. Recomputed every two game hours (or on a
  // photo-mode override), never per frame; presentation only.
  updateSeason(kind) {
    const sim = this.sim, s = sim.s, day = sim.day, hour = Math.floor((s.t % 1440) / 60), region = regionOf(s);
    // Lying snow builds while it snows and melts afterwards (presentation memory; starts fresh after a load).
    const gt = s.t - (this.snowT ?? s.t); this.snowT = s.t;
    if (gt < 0 || gt > 720) this.snowMem = kind === 'snow' ? 0.5 : 0;
    else if (kind === 'snow') this.snowMem = Math.min(1, (this.snowMem || 0) + gt * 0.0016);
    else if (this.snowMem) this.snowMem = Math.max(0, this.snowMem - gt * (sim.weatherToday().hi > 40 ? 0.0004 : 0.00008));
    const snowK = this.weatherOverride ? (kind === 'snow' ? 0.8 : 0) : this.snowMem || 0;
    const key = day + ':' + (hour >> 1) + ':' + Math.round(snowK * 10) + ':' + (this.weatherOverride || '') + ':' + this.environmentKey;
    if (key === this.seasonKey) return; this.seasonKey = key;
    const F = foliage(region, day), gc = grassColor(region, day), C = this._sc ||= new THREE.Color(), W = this._white ||= new THREE.Color(0xf2f5f8);
    // Grass: the setting's own palette keeps its character, shifted by the season.
    C.setRGB(gc[0], gc[1], gc[2]); if (this.environment) C.lerp(new THREE.Color(this.environment.grass), 0.55);
    const css = '#' + C.getHexString(); const snowStep = Math.round(snowK * 10) / 10;
    if (css !== this.seasonGrass || snowStep !== this.snowK) { this.seasonGrass = css; this.snowK = snowStep; this.lastGroundT = -1e9; }
    const outer = new THREE.Color(this.environment?.outer || '#86b85a'); outer.lerp(C.clone().multiplyScalar(0.86), 0.6).lerp(W, snowK * 0.85); this.outer.material.color.copy(outer);
    // Default scenery trees: deciduous share turns, goes bare (by region) and greens again in spring.
    const L = this.envLeaves;
    if (L) {
      const col = new THREE.Color(), n = L.count;
      for (let i = 0; i < n; i++) {
        const decid = !this.envEvergreen && hash(i * 7 + 3) < F.decid, hh = 0.25 + hash(i * 5) * 0.04, ll = 0.40 + hash(i * 13) * 0.12;
        col.setHSL(hh, 0.30 + F.fresh * 0.1, ll + F.fresh * 0.05);
        if (decid) {
          const turn = F.autumn * (0.6 + hash(i * 17) * 0.4);
          if (turn > 0) col.lerp(new THREE.Color().setHSL(0.05 + hash(i * 19) * 0.08, 0.58, 0.44), turn);
          if (F.bare > 0) col.lerp(new THREE.Color().setHSL(0.07, 0.14, 0.33), F.bare);
        }
        if (snowK > 0) col.lerp(W, snowK * 0.45);
        L.setColorAt(i, col);
      }
      L.instanceColor.needsUpdate = true;
    }
    // Shrubs and scenario foliage share materials: a gentle seasonal tint (mostly evergreen).
    const tint = (m, base, k) => { m.color.copy(base); if (F.autumn) m.color.lerp(this._au ||= new THREE.Color(0x9a7a3a), F.autumn * k); if (F.bare) m.color.lerp(this._br ||= new THREE.Color(0x6d6650), F.bare * k * 0.8); if (snowK) m.color.lerp(W, snowK * 0.5); };
    this._leafBase ||= { leaf: this.mat.leaf.color.clone(), leaf2: this.mat.leaf2.color.clone(), roof: this.mat.roof.color.clone(), shellRoof: this.mat.shellRoof.color.clone() };
    tint(this.mat.leaf, this._leafBase.leaf, 0.35); tint(this.mat.leaf2, this._leafBase.leaf2, 0.25);
    for (const f of this.foliageMats || []) {
      if (f.roof) { f.m.color.copy(f.base).lerp(W, snowK * 0.7); continue; }
      if (f.grass) { f.m.color.copy(f.base).lerp(W, snowK * 0.8); continue; }
      tint(f.m, f.base, F.decid * 0.9);
    }
    this.mat.roof.color.copy(this._leafBase.roof).lerp(W, snowK * 0.7); this.mat.shellRoof.color.copy(this._leafBase.shellRoof).lerp(W, snowK * 0.7);
  }
  // day/night + weather
  lightning() { this.lightningAt = performance.now(); }
  updateSky(dt) {
    const sim = this.sim, s = sim.s, h = this.todOverride != null ? this.todOverride : (s.t % 1440) / 60;
    // GP-07: regional weather and seasonal daylight. Overrides ('fair'/'rain' and photo-mode kinds) still win.
    const ov = this.weatherOverride, kind = ov ? (ov === 'fair' ? 'clear' : WEATHER[ov] ? ov : 'clear') : (sim.weatherNow ? sim.weatherNow() : s.weather === 'rain' ? 'rain' : 'clear');
    const region = regionOf(s), D = daylight(region, sim.day);
    const dayK = Math.max(0, Math.min(1, (h < 12 ? (h - D.rise) / 1.6 : (D.set - h) / 1.6)));
    const overcast = { clear: 0, cloudy: .55, fog: .6, wind: .15, heat: 0, rain: .85, storm: 1, snow: .7 }[kind] ?? 0;
    const golden = (Math.max(0, 1 - Math.abs(h - (D.set - 1.2)) / 1.2) + Math.max(0, 1 - Math.abs(h - (D.rise + 1)) / 1.0)) * (1 - overcast * 0.8);
    const rain = kind === 'rain' || kind === 'storm' ? 1 : 0, snow = kind === 'snow' ? 1 : 0;
    const night = 1 - dayK; this.nightK = night; this.rainK = rain; this.goldenK = golden; this.wxKind = kind; this.snowFall = snow; this.overcastK = overcast;
    this.updateSeason(kind);
    const sunA = ((h - D.rise) / Math.max(8, D.set - D.rise)) * Math.PI;
    const sx = Math.cos(sunA) * 40, sy = Math.max(8, Math.sin(sunA) * 50);
    this.sun.position.set(this.center.x + sx, sy, this.center.z + 22); this.sun.target.position.copy(this.center);
    const lf = kind === 'storm' && this.lightningAt ? performance.now() - this.lightningAt : 9999;
    const flash = lf < 85 ? 1 : lf > 130 && lf < 210 ? 0.45 : 0;
    this.sun.intensity = (0.10 + dayK * 2.25) * (1 - overcast * 0.5) + flash * 2.8;
    this.sun.color.setRGB(1, 0.93 - golden * 0.2 + (kind === 'heat' ? 0.0 : 0), 0.84 - golden * 0.35 - (kind === 'heat' ? 0.08 : 0));
    this.hemi.intensity = 0.86 + dayK * 0.34 - rain * 0.05 + flash * 1.25 + (this.snowK || 0) * dayK * 0.1;
    this.hemi.color.setRGB(0.32 + dayK * 0.62 + golden * 0.10, 0.40 + dayK * 0.55 + golden * 0.02, 0.68 + dayK * 0.30 - golden * 0.12);
    if (this.hemi.groundColor) this.hemi.groundColor.setRGB(0.14 + dayK * 0.40, 0.18 + dayK * 0.40, 0.28 + dayK * 0.24);
    this.ambient.intensity = night * 0.28 + flash * 0.75;
    if (this.fpCam) { this.ambient.intensity += night * FP_NIGHT_FILL; this.hemi.intensity += night * 0.22; } // MG-HUB-1R1: eye-level night fill, walking only
    // Warm miniature daylight; retain V62's night fill and operational light cues.
    if(dayK>0)this.hemi.color.lerp(this._c1 ||= new THREE.Color(0xfff0d8),dayK*.28*(1-overcast*.6));
    const sky = this._sky ||= new THREE.Color();
    sky.setRGB(0.12 + dayK * 0.57 + golden * 0.12 - overcast * 0.14, 0.09 + dayK * 0.7 - overcast * 0.11, 0.17 + dayK * 0.72 - overcast * 0.06);
    if(dayK>0)sky.lerp(this._c2 ||= new THREE.Color(0xe9dcc0),dayK*.30*(1-overcast));
    if (overcast > 0 && dayK > 0) sky.lerp(this._c3 ||= new THREE.Color(kind === 'fog' ? 0xd2d7da : 0xaeb6bd), dayK * overcast * (kind === 'fog' ? .7 : .45));
    if (kind === 'heat' && dayK > 0) sky.lerp(this._c4 ||= new THREE.Color(0xf0dcb4), dayK * .35);
    if (flash) sky.lerp(this._c5 ||= new THREE.Color(0xe8efff), flash * 0.62);
    this.scene.background = sky; this.scene.fog.color.copy(sky);
    // GP-10 U2: the outer ground fills the phone view, so distant land fades into a land-tinted haze rather than a
    // grey 'sky' band; after dark, neighbouring windows light up. Presentation only.
    const haze = this._haze ||= new THREE.Color(); haze.copy(this.outer.material.color).lerp(sky, Math.min(1, 0.5 + overcast * 0.35 + night * 0.3));
    this.scene.fog.color.copy(haze);
    const lit = Math.max(0, Math.min(1, (night - 0.2) / 0.5)); this.windowGlow = lit;
    this.skyDome.update(this.fpCam, sky, haze, this.sun.position, this.center, night, golden, overcast); // VA-01
    this.mat.winGlow.emissiveIntensity = lit * 1.95; for (const m of this.nightMats || []) m.emissiveIntensity = lit * 1.65;
    if (this.mat.headCone) this.mat.headCone.opacity = lit * 0.28;
    if (this.ground?.material) this.ground.material.roughness = rain ? 0.56 : 0.94;
    // Atmospheric depth: fog and precipitation soften the background, never the facility at the view centre.
    const fogT = { fog: [66, 122], rain: [72, 142], storm: [68, 128], snow: [72, 132], heat: [78, 168] }[kind] || [80, 160];
    const fk = Math.min(1, dt * 0.6); this.scene.fog.near += (fogT[0] - this.scene.fog.near) * fk; this.scene.fog.far += (fogT[1] - this.scene.fog.far) * fk;
    this.mat.head.emissiveIntensity = night * 3.1; this.mat.tail.emissiveIntensity = night * 1.8;
    // Crisp slanted rain streaks (1 draw call via LineSegments)
    if (rain && !this.rain) {
      const n = 450, pos = new Float32Array(n * 6);
      for (let i = 0; i < n; i++) {
        const rx = Math.random() * 60 - 8, ry = Math.random() * 15, rz = Math.random() * 50 - 6;
        pos[i * 6] = rx; pos[i * 6 + 1] = ry; pos[i * 6 + 2] = rz;
        pos[i * 6 + 3] = rx - 0.16; pos[i * 6 + 4] = ry - 0.72; pos[i * 6 + 5] = rz + 0.08;
      }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.rain = new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0xcbe0f5, transparent: true, opacity: 0.48, depthWrite: false }));
      this.scene.add(this.rain);
    }
    if (this.rain) {
      this.rain.visible = !!rain;
      const count = this.quality === 0 ? 225 : 450;
      this.rain.geometry.setDrawRange(0, count * 2);
      if (rain) {
        const v = kind === 'storm' ? 24 : 17, len = kind === 'storm' ? 0.95 : 0.72, slant = kind === 'storm' ? 0.24 : 0.16;
        const a = this.rain.geometry.attributes.position;
        for (let i = 0; i < count; i++) {
          let y = a.getY(i * 2) - dt * v;
          if (y < 0.2) y += 15;
          const x = a.getX(i * 2), z = a.getZ(i * 2);
          a.setXYZ(i * 2, x, y, z);
          a.setXYZ(i * 2 + 1, x - slant, y - len, z + slant * 0.5);
        }
        a.needsUpdate = true;
        this.rain.material.opacity = kind === 'storm' ? 0.62 : 0.46;
      }
    }
    // GP-07 snowfall: slow, drifting flakes (one shared point cloud, created on first snow)
    if (snow && !this.snow) {
      const n = 520, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = Math.random() * 60 - 8; pos[i * 3 + 1] = Math.random() * 14; pos[i * 3 + 2] = Math.random() * 50 - 6; }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.snow = new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.13, transparent: true, opacity: 0.85, depthWrite: false })); this.scene.add(this.snow);
    }
    if (this.snow) {
      this.snow.visible = !!snow;
      this.snow.geometry.setDrawRange(0, this.quality === 0 ? 260 : 520); // VA-01
      if (snow) { const a = this.snow.geometry.attributes.position, w = this.time * 0.7; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * 1.6; if (y < 0) y += 14; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(w + i) * dt * 0.25); } a.needsUpdate = true; }
    }
    if (this.fx) this.fx.sky(dt, night, rain, golden);
    return night;
  }

  // ================================================================ PREVIEW / OVERLAYS / FOCUS
  // UL-2: soft radial pool (same texture as pole lights) for mounted fixtures; coverage cells stay a planning preview only.
  softGlow(x,z,f,w,h) {
    const glow=new THREE.Mesh(this.geo.plane,new THREE.MeshBasicMaterial({map:this.tx.glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
    glow.scale.set(w,h,1);glow.rotation.x=-Math.PI/2;glow.position.set(x,(f||0)*FLOOR_H+.05,z);glow.renderOrder=4;glow.castShadow=false;return glow;
  }
  fixtureCoverageMesh(c,cells,opacity=.32) {
    const points=[];for(const p of cells){const x=p.x,y=p.y;points.push(x,0,y,x,0,y+1,x+1,0,y+1,x,0,y,x+1,0,y+1,x+1,0,y);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c.type==='camera'?0x7fb7ff:0xffdf83,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide}));m.position.y=(c.f||0)*FLOOR_H+.065;m.renderOrder=32;m.castShadow=false;return m;
  }
  setPreview(R, anchor = null, earlier = null) {
    this.clearGroup(this.previewG);
    if(earlier?.items?.length){
      const mat=new THREE.MeshBasicMaterial({color:0x7adbe8,transparent:true,opacity:.22,depthWrite:false,depthTest:false});
      const bad=new THREE.MeshBasicMaterial({color:0xd2452f,transparent:true,opacity:.22,depthWrite:false,depthTest:false});
      const seen=new Set();
      for(const it of earlier.items){const key=(it.f||0)+':'+it.x+','+it.y;if(seen.has(key))continue;seen.add(key);
        const m=new THREE.Mesh(this.geo.plane,it.ok?mat:bad);m.rotation.x=-Math.PI/2;m.scale.set(.92,.92,1);m.position.set(it.x+.5,(it.f||0)*FLOOR_H+.045,it.y+.5);m.renderOrder=29;this.previewG.add(m);}
    }
    if (!R) return;
    const col = R.proposed ? 0x7adbe8 : R.status === 'invalid' ? 0xd2452f : R.status === 'incomplete' ? 0xe8a91f : 0x39b36b; // proposed floor: blueprint cyan, never the built look
    const okMat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45, depthWrite: false, depthTest: false });
    const badMat = new THREE.MeshBasicMaterial({ color: 0xd2452f, transparent: true, opacity: 0.6, depthWrite: false, depthTest: false });
    const selectedMat=R.proposed?new THREE.MeshBasicMaterial({color:0xffd16a,transparent:true,opacity:.72,depthWrite:false,depthTest:false}):null;
    const seen = new Set();
    for (const it of R.items || []) {
      const k = (it.f || 0) + ':' + it.x + ',' + it.y; if (seen.has(k)) continue; seen.add(k);
      const m = new THREE.Mesh(this.geo.plane, it.selected&&selectedMat ? selectedMat : it.ok ? okMat : badMat); m.rotation.x = -Math.PI / 2; m.scale.set(0.94, 0.94, 1);
      m.position.set(it.x + 0.5, (it.f || 0) * FLOOR_H + 0.06, it.y + 0.5); m.renderOrder = 30; this.previewG.add(m);
    }
    const ghost = new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.35, depthWrite: false });
    for (const [edges, color] of [[R.newFence || [], 0xc6ffda], [R.removedFence || [], 0xff5548]]) {
      for (const e of edges) {
        const m = new THREE.Mesh(this.geo.box, new THREE.MeshBasicMaterial({color, transparent:true, opacity:.8, depthWrite:false}));
        m.scale.set(e.axis === 'h' ? .9 : .06, 1.05, e.axis === 'v' ? .9 : .06);
        m.position.set(e.axis === 'h' ? e.from+.5 : e.line, .53, e.axis === 'v' ? e.from+.5 : e.line);
        this.previewG.add(m);
      }
    }
    if (Number.isInteger(R.proposedLine) && !this.sim.frontage()) {
      // SL-1 §7 F4: ghost fence across the lot at the proposed row, public lot tinted in front of it.
      const p = this.sim.s.parcel, [[x0, z], [x1]] = this.sim.lineGeometry(R.proposedLine), r = this.sim.publicLotRows(R.proposedLine);
      const fence = new THREE.Mesh(this.geo.box, new THREE.MeshBasicMaterial({ color: R.status === 'invalid' ? 0xd2452f : 0xfff0c8, transparent: true, opacity: 0.7, depthWrite: false }));
      fence.scale.set(x1 - x0, 1.1, 0.08); fence.position.set((x0 + x1) / 2, 0.55, z); fence.renderOrder = 31; this.previewG.add(fence);
      if (r) this.previewG.add(this.zoneMesh(p.x0, r.y0, p.x1 + 1, r.y1 + 1, 0x4fa3d9, 'Public lot'));
    }
    const drivePreview = TOOLS[R.tool] && TOOLS[R.tool].access === 'drive';
    const frontageMat = new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false });
    for (const u of R.units || []) {
      const H = drivePreview ? WALL_H : 1.05;
      const m = new THREE.Mesh(this.geo.box, u.ok === false ? badMat : ghost); m.scale.set(u.w - 0.08, H, u.h - 0.08); m.position.set(u.x + u.w / 2, (u.f || 0) * FLOOR_H + H / 2, u.y + u.h / 2); this.previewG.add(m);
      // Door/frontage direction: keep the arrow and add a bright strip along the whole door edge.
      if (u.dir) {
        const edge = new THREE.Mesh(this.geo.box, frontageMat);
        const alongX = u.dir[1] !== 0;
        edge.scale.set(alongX ? Math.max(0.35, u.w - 0.12) : 0.18, 0.08, alongX ? 0.18 : Math.max(0.35, u.h - 0.12));
        edge.position.set(
          u.x + u.w / 2 + u.dir[0] * (u.w / 2 + 0.12),
          (u.f || 0) * FLOOR_H + 0.10,
          u.y + u.h / 2 + u.dir[1] * (u.h / 2 + 0.12)
        );
        edge.renderOrder = 32; this.previewG.add(edge);
      }
      const ar = new THREE.Mesh(this.geo.cone, new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false })); ar.scale.set(0.22, 0.34, 0.22);
      ar.position.set(u.x + u.w / 2 + u.dir[0] * (u.w / 2 + 0.25), (u.f || 0) * FLOOR_H + 0.25, u.y + u.h / 2 + u.dir[1] * (u.h / 2 + 0.25));
      ar.rotation.set(u.dir[1] * Math.PI / 2, 0, -u.dir[0] * Math.PI / 2); ar.renderOrder = 33; this.previewG.add(ar);
    }
    if (R.surveyFront?.length) {
      const mat = new THREE.MeshBasicMaterial({color:0x52e0dc,transparent:true,opacity:.48,depthWrite:false,depthTest:false});
      for(const {x,y} of R.surveyFront){
        const m=new THREE.Mesh(this.geo.plane,mat);
        m.rotation.x=-Math.PI/2;m.scale.set(.84,.84,1);m.position.set(x+.5,.09,y+.5);
        m.renderOrder=31;this.previewG.add(m);
      }
    }
    if (anchor && Number.isFinite(anchor.x) && Number.isFinite(anchor.y)) {
      const f = R.args && Number.isFinite(R.args.f) ? R.args.f : 0;
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.43, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.98, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(anchor.x + 0.5, f * FLOOR_H + 0.11, anchor.y + 0.5);
      ring.renderOrder = 35; this.previewG.add(ring);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshBasicMaterial({ color: 0xffd23a, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
      dot.rotation.x = -Math.PI / 2; dot.position.copy(ring.position); dot.position.y += 0.01; dot.renderOrder = 36; this.previewG.add(dot);
    }
    for (const c of R.creates || []) {
      if (c.type === 'office' && c.door) {
        const d=c.door.dir, edge=new THREE.Mesh(this.geo.box,frontageMat);
        edge.scale.set(d[0]?0.18:c.w,0.08,d[1]?0.18:c.h);
        edge.position.set(c.x+c.w/2+d[0]*(c.w/2+.12),.12,c.y+c.h/2+d[1]*(c.h/2+.12));
        edge.renderOrder=32; this.previewG.add(edge);
      }
      if (c.type === 'canopy') {
        const roof = new THREE.Mesh(this.geo.box, ghost); roof.scale.set(c.w,.06,c.h); roof.position.set(c.x+c.w/2,1.55,c.y+c.h/2); this.previewG.add(roof);
        for (const x of [c.x+.1,c.x+c.w-.1]) for (const y of [c.y+.1,c.y+c.h-.1]) { const post=new THREE.Mesh(this.geo.box,ghost); post.scale.set(.07,1.55,.07); post.position.set(x,.78,y); this.previewG.add(post); }
      }
      if(c.mount){
        const fixture=new THREE.Mesh(this.geo.box,new THREE.MeshBasicMaterial({color:c.type==='camera'?0x7fb7ff:0xffdf83,depthTest:false}));fixture.scale.set(.22,.12,.16);fixture.position.set(c.mount.x,(c.f||0)*FLOOR_H+1.35,c.mount.y);fixture.renderOrder=35;this.previewG.add(fixture);
        if(c.type!=='unitLight')this.previewG.add(this.fixtureCoverageMesh(c,attachmentCoverage(this.sim,c,R.tool==='unitRetrofit'?[]:R.units||[])));
        else {const host=(R.units||[]).find(u=>u.id===c.mount.host)||(R.units||[])[c.mount.host];if(host){const cells=[];for(let y=host.y;y<host.y+host.h;y++)for(let x=host.x;x<host.x+host.w;x++)cells.push({x,y});this.previewG.add(this.fixtureCoverageMesh(c,cells));}}
        continue;
      }
      if (c.type === 'light' || c.type === 'camera') {
        const r = TOOLS[c.type].radius; const ring = new THREE.Mesh((this.ringGeo[r] ||= new THREE.RingGeometry(r - 0.08, r, 48)), new THREE.MeshBasicMaterial({ color: c.type === 'light' ? 0xffe08a : 0x7fb7ff, transparent: true, opacity: 0.8, depthTest: false }));
        ring.rotation.x = -Math.PI / 2; ring.position.set(c.x + 0.5, (c.f || 0) * FLOOR_H + 0.07, c.y + 0.5); ring.renderOrder = 32; this.previewG.add(ring);
      }
    }
  }
  // SL-1 §7 F2: public-lot tint and label, shown in build mode and the security overlay only.
  lotLabel(text) {
    const c = mkCanvas(512, 96), g = c.getContext('2d');
    g.fillStyle = 'rgba(20,40,60,.55)'; g.fillRect(0, 18, 512, 60);
    g.fillStyle = '#fff6d8'; g.font = 'bold 44px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 49);
    return tex(c);
  }
  zoneMesh(x0, z0, x1, z1, color, label) {
    const out = new THREE.Group();
    const tint = new THREE.Mesh(this.geo.plane, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false }));
    tint.rotation.x = -Math.PI / 2; tint.scale.set(x1 - x0, z1 - z0, 1); tint.position.set((x0 + x1) / 2, 0.05, (z0 + z1) / 2); tint.renderOrder = 6; out.add(tint);
    if (label) {
      const w = Math.min(8, x1 - x0), h = w * 96 / 512;
      const m = new THREE.Mesh(this.geo.plane, new THREE.MeshBasicMaterial({ map: this.lotLabel(label), transparent: true, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.scale.set(w, h, 1); m.position.set((x0 + x1) / 2, 0.07, Math.min(z1 - h / 2 - 0.1, (z0 + z1) / 2)); m.renderOrder = 7; out.add(m);
    }
    return out;
  }
  buildLineZone() {
    this.clearGroup(this.lineZoneG);
    const s = this.sim.s, p = s.parcel;
    if (this.sim.frontage()) return;
    const r = this.sim.publicLotRows();
    if (!r) return;
    this.lineZoneG.add(this.zoneMesh(p.x0, r.y0, p.x1 + 1, r.y1 + 1, 0x4fa3d9, 'Public lot'));
    this.updateLineZone();
  }
  updateLineZone() { this.lineZoneG.visible = !!this.buildMode || this.overlay === 'security'; }
  setBuildMode(on) { if (this.buildMode === !!on) return; this.buildMode = !!on; this.updateLineZone(); }
  setOverlay(kind) { this.overlay = kind; this.ovPlane.visible = !!kind; this.lastOv = -1; this.updateLineZone?.(); }
  drawOverlay() {
    const sim = this.sim, s = sim.s, D = sim.D, g = this.ovCanvas.getContext('2d'), C = 16, W = s.W, f = Number.isInteger(this.view)?this.view:0;
    g.clearRect(0, 0, this.ovCanvas.width, this.ovCanvas.height);
    // Planned floors have no simulation grids until the package is accepted.
    if (!D.walk[f]) { this.ovTex.needsUpdate = true; return; }
    const cell = (i, c) => { g.fillStyle = c; g.fillRect((i % W) * C, ((i / W) | 0) * C, C, C); };
    // status is never color alone (concept §11): every state also gets a mark
    const mark = (px, py, m, sz = C) => { if (!m) return; g.save(); g.strokeStyle = 'rgba(20,24,30,0.75)'; g.fillStyle = 'rgba(20,24,30,0.75)'; g.lineWidth = Math.max(2, sz / 7); const a = sz * 0.22, b = sz * 0.78;
      if (m === 'x') { g.beginPath(); g.moveTo(px + a, py + a); g.lineTo(px + b, py + b); g.moveTo(px + b, py + a); g.lineTo(px + a, py + b); g.stroke(); }
      else if (m === '/') { g.beginPath(); g.moveTo(px + a, py + b); g.lineTo(px + b, py + a); g.stroke(); }
      else if (m === '.') { g.beginPath(); g.arc(px + sz / 2, py + sz / 2, sz * 0.14, 0, 7); g.fill(); }
      else if (m === 'v') { g.beginPath(); g.moveTo(px + a, py + sz * 0.52); g.lineTo(px + sz * 0.43, py + b); g.lineTo(px + b, py + a); g.stroke(); }
      else if (m === 'h') { g.beginPath(); g.arc(px + sz / 2, py + sz / 2, sz * 0.26, 0, 7); g.stroke(); g.beginPath(); g.moveTo(px + sz / 2, py + sz * 0.24); g.arc(px + sz / 2, py + sz / 2, sz * 0.26, -Math.PI / 2, Math.PI / 2, true); g.closePath(); g.fill(); }
      g.restore(); };
    const cellM = (i, c, m) => { cell(i, c); mark((i % W) * C, ((i / W) | 0) * C, m); };
    if (this.overlay === 'security') {
      for (let i = 0; i < W * s.H; i++) {
        if (!D.walk[f][i] && !(f === 0 && D.solid[i] && !D.shellAt[i])) continue;
        const lit = D.lit[f][i] >= 0.5, cam = D.cam[f][i];
        if (cam && lit) cell(i, 'rgba(64,170,110,0.55)'); else if (cam) cellM(i, 'rgba(70,130,220,0.5)', '.'); else if (lit) cellM(i, 'rgba(240,200,70,0.5)', '/'); else cellM(i, 'rgba(200,60,50,0.5)', 'x');
      }
      // SI-1: a bar on each operating unit's door front, by the same door rule thieves use (sim.doorCover). The bar sits on
      // the half of each door cell that touches the door; the middle door cell carries the mark (check, half, cross).
      const doorCol = { full: 'rgba(30,140,80,0.95)', partial: 'rgba(225,145,30,0.95)', exposed: 'rgba(200,45,35,0.95)' }, doorMark = { full: 'v', partial: 'h', exposed: 'x' };
      for (const u of sim.objs('unit')) {
        if ((u.f || 0) !== f || u.cstate !== 'operating') continue;
        const dc = sim.doorCover(u); if (!dc.total) continue;
        const [dx, dy] = u.dir, t = Math.round(C * 0.45); g.fillStyle = doorCol[dc.state];
        for (const c of dc.cells) { const px = c.x * C, py = c.y * C; if (dx > 0) g.fillRect(px, py, t, C); else if (dx < 0) g.fillRect(px + C - t, py, t, C); else if (dy > 0) g.fillRect(px, py, C, t); else g.fillRect(px, py + C - t, C, t); }
        const mid = dc.cells[(dc.cells.length - 1) >> 1]; mark(mid.x * C, mid.y * C, doorMark[dc.state]);
      }
      // SL-1 §7 F5: the security line, bold.
      const ln = f === 0 ? sim.lineGeometry() : null;
      if (ln) { const [[x0, z], [x1]] = ln; g.fillStyle = 'rgba(20,24,30,0.9)'; g.fillRect(x0 * C, z * C - 3, (x1 - x0) * C, 6); g.fillStyle = 'rgba(255,240,200,0.95)'; g.fillRect(x0 * C, z * C - 1, (x1 - x0) * C, 2); }
    } else if (this.overlay === 'access' && s.secure && f === 0) {
      for (let y=s.parcel.y0;y<=s.parcel.y1;y++) for (let x=s.parcel.x0;x<=s.parcel.x1;x++) {
        const i=y*W+x;
        if (s.secure[i]) cellM(i, D.exitReach.has(i)&&D.vehReach[i] ? 'rgba(64,170,110,.40)' : 'rgba(90,90,105,.44)', '/');
        else cellM(i, 'rgba(70,130,220,.32)', '.');
      }
    } else if (this.overlay === 'clean') {
      for (let i = 0; i < W * s.H; i++) { if (!D.walk[f][i]) continue; const d = s.dirt[f][i]; if (d > 0.55) cellM(i, 'rgba(200,60,50,0.6)', 'x'); else if (d > 0.25) cellM(i, 'rgba(230,170,50,0.5)', '/'); else cell(i, 'rgba(64,170,110,0.35)'); }
    } else if (this.overlay === 'hvac') {
      for (const sh of sim.objs('shell')) {
        const hv = D.hvac[sh.id]; const c = !hv || hv.cap <= 0 ? 'rgba(120,120,120,0.35)' : hv.load > hv.cap ? 'rgba(200,60,50,0.5)' : 'rgba(70,170,220,0.45)';
        const hm = !hv || hv.cap <= 0 ? '/' : hv.load > hv.cap ? 'x' : null;
        for (let y = sh.y; y < sh.y + sh.h; y++) for (let x = sh.x; x < sh.x + sh.w; x++) cellM(y * W + x, c, (x + y) % 2 === 0 ? hm : null);
      }
      for (const u of sim.objs('unit')) if (u.env === 'climate' && (u.f || 0) === f) { g.strokeStyle = '#8fe0ff'; g.lineWidth = 2; g.strokeRect(u.x * C + 1, u.y * C + 1, u.w * C - 2, u.h * C - 2); }
      for (const hvo of sim.objs('hvac')) { g.fillStyle = '#8fe0ff'; g.beginPath(); g.arc(hvo.x * C + 8, hvo.y * C + 8, 7, 0, 7); g.fill(); }
    } else if (this.overlay === 'power') {
      for (const o of Object.values(s.objects)) {
        if (o.cstate !== 'operating' || !sim.powerKey(o) || (o.type !== 'gate' && o.type !== 'office' && (o.f || 0) !== f && o.type !== 'elevator')) continue;
        const col = o.unpowered ? 'rgba(210,60,45,0.85)' : 'rgba(64,170,110,0.75)';
        if (o.w && o.h) { g.fillStyle = col; g.fillRect(o.x * C, o.y * C, o.w * C, o.h * C); }
        else { g.fillStyle = col; g.beginPath(); g.arc(o.x * C + 8, o.y * C + 8, o.type === 'elevator' || o.type === 'hvac' ? 12 : 7, 0, 7); g.fill(); }
        if (o.unpowered) mark(o.x * C - 4, o.y * C - 4, 'x', 24);
      }
      for (const p of sim.objs('power')) { g.strokeStyle = '#f1d24a'; g.lineWidth = 3; g.strokeRect(p.x * C + 1, p.y * C + 1, C - 2, C - 2); }
    } else if (this.overlay === 'carts') {
      for (let i = 0; i < W * s.H; i++) if (D.walk[f][i]) cell(i, 'rgba(255,255,255,0.12)');
      for (const co of sim.objs('corral')) { if ((co.f || 0) !== f) continue; const n = sim.cartsAt(co.id).length; g.fillStyle = n === 0 ? 'rgba(200,60,50,0.8)' : n < (co.target || 2) ? 'rgba(230,170,50,0.8)' : 'rgba(64,170,110,0.8)'; g.beginPath(); g.arc(co.x * C + 8, co.y * C + 8, 14, 0, 7); g.fill(); mark(co.x * C - 4, co.y * C - 4, n === 0 ? 'x' : n < (co.target || 2) ? '/' : 'v', 24); g.fillStyle = '#fff'; g.font = '700 12px system-ui'; g.textAlign = 'center'; g.fillText(String(n), co.x * C + 8, co.y * C + 12); }
      for (const c of s.carts) if ((c.st === 'stranded' || c.st === 'damaged') && (c.f || 0) === f) { g.strokeStyle = '#d2452f'; g.lineWidth = 3; g.beginPath(); g.arc(c.x * C, c.y * C, 7, 0, 7); g.stroke(); }
    }
    this.ovTex.needsUpdate = true;
  }
  setFocus(fc) { this.focusT = fc; }
  setSelection(o) { this.sel = o; }
  boundsOf(o) {
    if (!o) return null; const f = o.f || 0;
    if (o.w) return { x: o.x, y: o.y, w: o.w, h: o.h, f, H: o.type === 'shell' ? o.floors * FLOOR_H : o.type === 'office' ? 1.8 : o.type === 'canopy' ? 1.6 : 1.2 };
    if (o.type === 'gate') return { x: o.x - 1, y: o.y, w: 3, h: 1, f: 0, H: 1.5 };
    return { x: o.x, y: o.y, w: 1, h: 1, f, H: o.type === 'elevator' ? 2 * FLOOR_H : o.type === 'light' ? 2.7 : 1.1 };
  }

  // ================================================================ FRAME
  frame(dt) {
    if (this.projectMark && performance.now() > this.projectMarkUntil) { this.scene.remove(this.projectMark); this.projectMark.material.dispose(); this.projectMark = null; }

    const sim = this.sim, s = sim.s; this.time += dt;
    if (this.onFrame) this.onFrame(dt);
    if (Math.abs(this.targetAz - this.azimuth) > 1e-3) { this.azimuth += (this.targetAz - this.azimuth) * Math.min(1, dt * 8); this.updateCamera(); }
    // Only reservations on loading cells affect the painted bay state.
    // Through traffic and parking must not upload two entire floor textures.
    const bays=s.vehicles.filter(v=>v.dest!=null && s.ground[v.dest]===G.LOADING)
      .map(v=>v.dest).sort((a,b)=>a-b).join(',');
    if (s.structV !== this.lastStruct) { this.lastStruct = s.structV; sim.ensure(); this.rebuildStatic(); if (this.fpCam) this.applyFpView(this.view); }
    else if (s.t - this.lastGroundT >= 60 || this.baySignature !== bays) {
      if(this.lastGroundT<0 || this.baySignature!==bays || this.paintedActivity!==this.groundActivity())this.drawGround();
      this.lastGroundT=s.t;
    }
    this.syncMiniView(); // VA-01
    if (this.overlay && (this.lastOv < 0 || this.time - this.lastOv > 0.5)) { this.lastOv = this.time; this.drawOverlay(); }
    const night = this.updateSky(dt);
    this.baySignature=bays;
    this.updateAnim(dt, night);
    this.updateDynamic(dt);
    this.visitTrail();
    // focus ring
    const fc = this.focusT;
    if (fc && (fc.obj || fc.cell)) {
      const o = fc.obj && s.objects[fc.obj]; const b = o ? this.boundsOf(o) : { x: fc.cell.x, y: fc.cell.y, w: 1, h: 1, f: fc.f || 0 };
      if (b) { const sz = Math.max(b.w, b.h) + 0.8 + Math.sin(this.time * 4) * 0.15; this.focus.visible = true; this.focus.scale.set(sz, sz, 1); this.focus.position.set(b.x + b.w / 2, (b.f || 0) * FLOOR_H + 0.08, b.y + b.h / 2); }
    } else this.focus.visible = false;
    const so = this.sel && s.objects[this.sel]; const sb = so && this.boundsOf(so);
    if (sb) { this.selMesh.visible = true; this.selMesh.scale.set(sb.w + 0.08, sb.H + 0.08, sb.h + 0.08); this.selMesh.position.set(sb.x + sb.w / 2, sb.f * FLOOR_H + sb.H / 2, sb.y + sb.h / 2); }
    else this.selMesh.visible = false;
    if (this.fx) this.fx.update(dt);
    const cam = this.fpCam || this.camera; // MG-HUB-1: first-person camera while walking the facility
    if (this.post && this.post.active()) this.post.render(this.scene, cam); else this.r.render(this.scene, cam);
  }
  // MG-HUB-1 first-person view of floor f: the facility at full height around the player. Walls keep their full
  // height on every floor, roofs stay as ceilings, contents of the floors above are hidden (seen from below they would
  // float), and the selected upper-floor plate is the walking surface. Leaving calls setView with the saved view.
  applyFpView(f) {
    this.view = f; this.drawGround(); this.applyView();
    this.f2Plate.visible = f > 0; this.f2Plate.position.y = f * FLOOR_H;
    for (const group of this.contextG.children) group.visible = false;
    for (const m of this.staticG.children) {
      const u = m.userData;
      if (u.roof) { m.visible = true; continue; }
      if (u.canopy) { m.material.opacity = 0.88; continue; }
      if (u.shellWall) { m.visible = true; this.setWallH(m, FLOOR_H); continue; }
      if (u.fl != null) { m.visible = u.fl <= f; continue; }
      m.visible = (u.f || 0) <= f;
    }
    this.ovPlane.visible = false; this.focus.visible = false;
    this.setFpSigns(true);
  }
  // MG-HUB-1R1: unit number plaques and status marks are sized for the overhead camera; at eye level they shrink to
  // door-plate size. Restored exactly by setFpSigns(false) when the walk ends.
  setFpSigns(on) {
    on = !!on;
    for (const m of this.staticG.children) {
      if (!m.userData.plaque) continue;
      const b = m.userData.baseScale ||= m.scale.clone();
      if (on) m.scale.set(b.x * FP_PLAQUE, b.y * FP_PLAQUE, b.z); else m.scale.copy(b);
    }
    // VA-01: at eye level the unit status band sits down on the parapet as a painted strip instead of floating above
    // the roofline; same color and state, restored exactly when the walk ends.
    for (const a of this.anim) {
      if (a.k !== 'unitStatus') continue; const m = a.mesh, b = m.userData.basePos ||= m.position.clone();
      if (on) m.position.set(b.x, b.y - 0.15, b.z); else m.position.copy(b);
    }
    this.miniView = undefined;
    if (this.fpSigns !== on) { this.fpSigns = on; this.updateStatusMarks(true); }
  }
}

