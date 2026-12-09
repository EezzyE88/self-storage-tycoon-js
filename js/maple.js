import { installOpening, finishOpening } from './fo1openings.js';
import { MAPLE_PUBLIC } from './mapleaccess.js';
// Authored starting properties (GDD §5 Maple Street, §4 Empty Lot). Builds plain state directly.
import { newState, Sim, productKey } from './sim.js';
import { nameUnit } from './unitnumbering.js';
import { G, ROUTINE_VISIT_CHANCE, BILLING_CYCLE_DAYS, NAMES_FIRST, NAMES_LAST, MARKETS } from './data.js';

// MX: when set (to the map width), the authored layout is built mirrored left-to-right (acquired facilities)
let MX = 0;
const mx = (x, w = 1) => (MX ? MX - 1 - x - (w - 1) : x), md = (d) => (MX && d ? [-d[0], d[1]] : d);
function put(s, o) {
  const id = s.nextId++; o = { ...o };
  if (MX && o.x != null) { o.x = mx(o.x, o.w || 1); if (o.dir) o.dir = md(o.dir); if (o.door) o.door = { x: mx(o.door.x), y: o.door.y, dir: md(o.door.dir) }; }
  s.objects[id] = { id, cstate: 'operating', cond: 1, f: 0, ...o };
  if(o.type==='unit')nameUnit(s,s.objects[id]);
  return s.objects[id];
}
function span(x0, x1) { return MX ? [mx(x1), mx(x0)] : [x0, x1]; }
function paint(s, x0, y0, x1, y1, g) { [x0, x1] = span(x0, x1); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) s.ground[y * s.W + x] = g; }
function hall(s, f, x0, y0, x1, y1) { [x0, x1] = span(x0, x1); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) s.hall[f][y * s.W + x] = 1; }

export function makeMaple(seed = 20260929, { mirror = false, distressed = false, opening = null, profile = null } = {}) {
  const s = newState({ mode: 'tutorial', seed, market: 'maple' });
  if (opening) {
    const site = installOpening(s,opening);
    const sim = buildMaple(s,seed,distressed,site,profile);
    // Finish after the caller's commercial setup allocates tasks or starter staff.
    return opening === 'turnaround' || opening === 'starter' ? sim : finishOpening(sim,site);
  }
  if (distressed) { s.layout = MAPLE_PUBLIC; return buildMaple(s, seed, true); }
  MX = mirror ? s.W : 0; if (mirror) s.mirror = true;
  try { return buildMaple(s, seed); } finally { MX = 0; }
}
export function makePublicMaple(seed = 20260929) {
  const s = newState({ mode: 'tutorial', seed, market: 'maple' });
  s.layout = MAPLE_PUBLIC;
  return buildMaple(s,seed);
}

function publicFrontage(s,office,drive) {
  const lot=s.parcel;
  for(let y=lot.y0;y<=lot.y1+1;y++) for(let x=lot.x0;x<=lot.x1;x++) s.ground[y*s.W+x]=y===lot.y1+1?G.SIDEWALK:G.GRASS;
  const rect=(x0,x1,d0,d1,g)=>paint(s,2+x0,30-d1,1+x1,29-d0,g);
  rect(6,7,0,10,G.CONCRETE); rect(7,15,9,10,G.CONCRETE);
  rect(7,15,1,5,G.ASPHALT); rect(10,14,-1,1,G.ASPHALT); rect(8,14,5,9,G.PARKING);
  rect(16,22,-1,12,G.ASPHALT); rect(8,32,12,16,G.ASPHALT);
  rect(8,12,12,24,G.ASPHALT); rect(2,12,20,24,G.ASPHALT);
  rect(0,13,10,11,G.CONCRETE); rect(12,13,10,12,G.CONCRETE);
  rect(22,23,6,12,G.CONCRETE); rect(12,25,16,17,G.CONCRETE); rect(18,22,15,16,G.LOADING);
  Object.assign(office,{x:4,y:20,w:4,h:5,door:{x:8,y:21,dir:[1,0]},staffDoor:{x:5,y:19,dir:[0,-1]}});
  Object.assign(Object.values(s.objects).find(o=>o.type==='gate'),{x:22,y:23,mapleCompound:true});
  for(let i=0;i<3;i++) Object.assign(drive[i],{x:6+i*2,y:4,dir:[0,1]});
  Object.assign(drive[8],{x:4,y:2,w:2,h:4,dir:[0,1]});
}
function paintMaple(s) {
  const p = s.parcel; // x0=2 y0=2 x1=41 y1=29
  // --- access: gate + main aisle
  paint(s, 10, p.y1, 12, p.y1 + 1, G.ASPHALT);
  paint(s, 10, 4, 12, p.y1, G.ASPHALT);
  paint(s, 9, 22, 9, 27, G.PARKING);
  paint(s, 13, 15, 27, 17, G.ASPHALT);           // cross aisle to interior building
  paint(s, 18, 15, 21, 15, G.LOADING);           // loading stalls
  paint(s, 14, 13, 26, 14, G.CONCRETE);          // apron under the building front
  paint(s, 3, 27, 8, 28, G.CONCRETE);            // office walk
  put(s, { type: 'gate', x: 11, y: p.y1, open: 0, cond: 0.82 });
  const office = put(s, { type: 'office', x: 4, y: 23, w: 5, h: 4, door: { x: 9, y: 24, dir: [1, 0] } });
  // --- drive-up row (west of the main aisle), doors face east
  const drive = [];
  for (let k = 0; k < 6; k++) drive.push({ y: 4 + k * 2, size: '10x10', w: 2, h: 2, x: 8 });
  drive.push({ y: 16, size: '5x10', w: 2, h: 1, x: 8 }, { y: 17, size: '5x10', w: 2, h: 1, x: 8 });
  drive.push({ y: 18, size: '10x20', w: 4, h: 2, x: 6 });
  if (s.layout===MAPLE_PUBLIC) publicFrontage(s,office,drive);
  for (const d of drive) put(s, { type: 'unit', access: 'drive', env: 'std', size: d.size, x: d.x, y: d.y, w: d.w, h: d.h, dir: d.dir || [1, 0], commercial: 'none', lease: null });
  s.unitRoles.mapleTurnover=Object.values(s.objects).filter(o=>o.type==='unit')[6].id;
  // --- interior building
  const shell = put(s, { type: 'shell', x: 15, y: 4, w: 11, h: 9, floors: 1 });
  hall(s, 0, 20, 5, 20, 12);                        // main hall
  hall(s, 0, 17, 5, 17, 12); hall(s, 0, 18, 12, 19, 12); // unfinished west corridor (dark, no units)
  for (let y = 5; y <= 11; y++) put(s, { type: 'unit', access: 'interior', env: 'std', size: '5x10', x: 18, y, w: 2, h: 1, dir: [1, 0], commercial: 'none', lease: null });
  for (let y = 5; y <= 11; y++) put(s, { type: 'unit', access: 'interior', env: 'std', size: '5x10', x: 21, y, w: 2, h: 1, dir: [-1, 0], commercial: 'none', lease: null });
  s.unitRoles.mapleInteriorMoveout=Object.values(s.objects).filter(o=>o.type==='unit'&&o.access==='interior')[2].id;
  put(s, { type: 'door', kind: 'wide', x: 20, y: 12, dir: [0, 1] });
  put(s, { type: 'light', x: 20, y: 8, f: 0, cond: 0.93 });
  const corral = put(s, { type: 'corral', x: 22, y: 13, f: 0, name: 'Main Loading Corral', target: 2 });
  // --- exterior lights + camera
  put(s, { type: 'light', x: 9, y: 21, cond: 0.9 });
  put(s, { type: 'light', x: 13, y: 13, cond: 0.88 });
  put(s, { type: 'light', x: 9, y: 11, cond: 0.95 });
  put(s, { type: 'camera', x: 9, y: 28, cond: 0.9 });
  return corral;
}

// GP-09 U1: an acquisition listing profile (main.js ACQUISITION_SITES) sets which units are vacant at sale and how
// many leases are on older below-market rent. No profile = the accepted ordinary tenancy, draw for draw.
function buildMaple(s, seed, distressed = false, site = null, profile = null) {
  let r = seed >>> 0; const rnd = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; };
  const corral = site ? site.objects.find(o => o.type === 'corral') : paintMaple(s);
  for (let k = 0; k < 3; k++) s.carts.push({ id: s.nextId++, st: 'corral', corral: corral.id, home: corral.id, f: 0, x: corral.x, y: corral.y, cond: 0.85 + rnd() * 0.1, uses: 0 });
  // --- tenants: everything leased except Unit 107
  const M = MARKETS.maple;
  let unitIndex = 0;
  for (const u of Object.values(s.objects).filter((o) => o.type === 'unit')) {
    const index = unitIndex++;
    u.name = 'Unit ' + u.num;
    if (u.id === s.unitRoles.mapleTurnover) { u.commercial = 'unready'; u.vacatedAt = s.t - 900; continue; }
    // PI-02: actual vacant inventory at acquisition, not synthetic departures or revenue.
    if (distressed && [0, 2, 9, 16].includes(index)) { u.commercial = 'unready'; u.vacatedAt = s.t - 900; continue; }
    if (distressed && [4, 11, 19].includes(index)) { u.commercial = 'ready'; continue; }
    if (profile?.unready?.includes(index)) { u.commercial = 'unready'; u.vacatedAt = s.t - 900; continue; }
    if (profile?.ready?.includes(index)) { u.commercial = 'ready'; continue; }
    const tn = { id: s.nextId++, name: `${NAMES_FIRST[Math.floor(rnd() * NAMES_FIRST.length)]} ${NAMES_LAST[Math.floor(rnd() * NAMES_LAST.length)]}`, sat: 0.74 + rnd() * 0.12, lease: null, since: -Math.floor(rnd() * 400) * 1440 };
    const legacy = rnd() < (profile?.legacyShare ?? 0.4) ? (profile?.legacyRate ?? 0.9) : 1;
    const L = { id: s.nextId++, unit: u.id, tenant: tn.id, rent: Math.round(M.rent[u.size] * legacy), start: 1 - Math.floor(rnd() * 400), nextBill: 1 + Math.floor(rnd() * BILLING_CYCLE_DAYS), status: 'current', balance: 0, fees: 0 };
    tn.lease = L.id; s.tenants[tn.id] = tn; s.leases[L.id] = L; u.lease = L.id; u.commercial = 'occupied';
  }
  const sim = new Sim(s);
  for (const u of sim.objs('unit')) u.cstate = 'operating';
  sim.s.staff.push({ id: sim.id(), role: 'owner', name: 'You', wage: 0, hired: 0 });
  sim.spawnStaffAgent(sim.s.staff[0]);
  const u107 = sim.s.objects[s.unitRoles.mapleTurnover];
  sim.addTask({ type: 'makeready', need: 'makeready', obj: u107.id, label: 'Prepare '+u107.name, work: 150 });
  if (distressed || profile?.unready?.length) for (const u of sim.objs('unit')) if (u.commercial === 'unready' && u.id !== u107.id) sim.addTask({ type: 'makeready', need: 'makeready', obj: u.id, label: 'Prepare '+u.name, work: 150 });
  // seed today's visits so the lot feels alive at once
  sim.markDirty(); sim.rebuild();
  const day = 1;
  for (const tn of Object.values(s.tenants)) if (rnd() < ROUTINE_VISIT_CHANCE) sim.schedule({ kind: rnd() < 0.15 ? 'bigaccess' : 'access', tenant: tn.id, unit: s.leases[tn.lease].unit }, sim.randomTime(day, 7.2, 20));
  // prospects for day 1 are generated on day rollover; tutorial schedules its own authored prospect
  s.days = [];
  return sim;
}

export function makeEmptyLot({ creative = false, seed = 777, unified = false } = {}) {
  const s = newState({ mode: 'sandbox', creative, seed, market: 'blank', unified });
  s.cash = creative ? 999999 : 60000;
  const sim = new Sim(s);
  sim.s.staff.push({ id: sim.id(), role: 'owner', name: 'You', wage: 0, hired: 0 });
  return sim;
}
