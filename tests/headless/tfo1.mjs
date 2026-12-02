import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { Sim, newState } from '../../js/sim.js';
import { MARKETS, ROLES, MIN_PER_DAY, FLOOR_H } from '../../js/data.js';
import { gateGeom, validSecurity, boundaryLane } from '../../js/security.js';
import { replayFacility } from '../../js/fo1replay.js';
import { makeScenario, makeSandbox, SCENARIOS, PLAYABLE_SCENARIOS } from '../../js/scenarios.js';
import { catalogueScenario, cataloguePurchase, catalogueStarter } from '../../js/fo1catalogue.js';
import { foDemo, foOakRidge } from '../../js/fo1demos.js';
import { graduate } from './gradrun.mjs';

function build(sim, tool, x, y, x1 = x, y1 = y, options = {}) {
  const result = sim.dispatch({ type:'build', tool, a:{x,y}, b:{x:x1,y:y1}, ...options });
  assert.ok(result.ok, tool+': '+result.msg);
  return result;
}

const make = (size=44) => new Sim(newState({ unified:true, mode:'sandbox', creative:true, W:size, H:size }));
const lot = make();
build(lot,'du5x10',9,17,9,17,{rotation:1});
const unit = lot.objs('unit')[0];
assert.equal(unit.cstate,'built');
assert.match(unit.missing.join(' '),/secure/);
build(lot,'gate',10,22,10,22,{gateAxis:'h',out:[0,1],secureBehind:false,lanes:'in'});
assert.equal(lot.D.security.lanes.length,0);
build(lot,'aisle',11,16,14,39);
build(lot,'secure',2,2,41,22);
assert.equal(lot.D.security.lanes.length,1);
assert.equal(lot.D.exitReach.has(lot.idx(11,17)),false);
const gate = lot.objs('gate')[0], lane = gateGeom(lot.s,gate)[0], c = lane.middle;
assert.ok(boundaryLane(lot.D.security,c.outside,c.inside));
assert.ok(lot.vehNbr(c.outside,{dir:'in'}).includes(c.inside));
assert.ok(!lot.vehNbr(c.inside,{dir:'out'}).includes(c.outside));
assert.ok(!lot.vehNbr(c.outside,{dir:'public'}).includes(c.inside));
assert.ok(!lot.pedNbr(c.outside).includes(c.inside));
gate.cond = .1;
lot.markDirty(); lot.ensure();
assert.ok(lot.pedNbr(c.outside,{kind:'staff'}).includes(c.inside),'staff can cross a failed motor');
assert.deepEqual(lot.routeGateIds(),[gate.id],'motor failure retains office-assistance route');
gate.obstructed = true;
lot.markDirty(); lot.ensure();
assert.ok(!lot.vehNbr(c.outside,{dir:'in'}).includes(c.inside),'physical obstruction blocks driving');
assert.ok(lot.pedNbr(c.outside,{kind:'staff'}).includes(c.inside));
assert.deepEqual(lot.routeGateIds(),[]);
assert.equal(lot.s.speed,0);
console.log('PASS gate-before-mask, building-before-security, directional crossing and motor/obstruction distinction');

const large = make(96);
build(large,'secure',2,2,45,45);
build(large,'secure',46,46,93,91);
assert.equal(large.D.security.groups.size,2,'corner-only zones remain independent');
assert.ok(large.D.security.fenceRuns.some(r=>r.axis==='h' && r.line===2));
assert.ok(validSecurity(large.s));
const corrupt = structuredClone(large.s);
corrupt.secure[0]=1;
assert.equal(validSecurity(corrupt),false);
corrupt.secure[0]=0;
corrupt.secLine=10;
assert.equal(validSecurity(corrupt),false);
console.log('PASS 96×96 fence runs, corner-separated zones and strict mask checks');

const file = readFileSync(new URL('../../js/main.js',import.meta.url),'utf8');
const ctx = createContext({
  Sim, validSecurity, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, Audio:class {}, CompressionStream, DecompressionStream,
  Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance,
  modeLabel:()=>'', SCENARIOS:{}, BUILD:{name:'FO-1 native test'}, console, sandboxName:()=>'', fmtTime:()=>'', localsave:{ok:false}, cloud:{ok:false}, savearchive:{}
});
runInContext(file.slice(file.indexOf('const game = {'),file.indexOf('// initial world')) +
  file.slice(file.indexOf('function validState('),file.indexOf('function makeMapleSeedPrice'))+
  ';globalThis.game=game;',ctx);
const game=ctx.game;
const expected = {maple:[23,22,26000],ratereset:[44,41,2500],chainnextdoor:[59,58,12000],starter:[23,22,60000]};
for (const [id, dayOne] of Object.entries(expected)) {
  const {name,sim} = foDemo(id,4401);
  const {n,occ}=sim.occupancy();
  assert.deepEqual([n,occ,sim.s.cash],dayOne,id);
  assert.deepEqual(sim.openingIssues(),[],id);
  assert.ok(sim.objs('unit').every(u=>!u.blocked),id);
  assert.ok(validSecurity(sim.s),id);
  const [office] = sim.objs('office');
  assert.equal(sim.publicOffice(),office,id+' public office landing');
  assert.ok(sim.publicVisitorBays(office).length,id+' customer parking approach');
  assert.equal(sim.s.speed,0,id+' opening stays paused');
  game.sim = sim; game.company = {active:0,props:[{name,sim}],feed:[]};
  if (id==='starter') game.company.props.push({name:'Oak Ridge Storage',sim:foOakRidge(1077)});
  const saved = await game.saveCode();
  const restored = await game.prepareLoad(saved);
  assert.ok(restored.ok,restored.msg);
  assert.equal(restored.company.props.length,game.company.props.length);
  assert.equal(restored.company.props[0].sim.s.speed,0);
  assert.equal(JSON.stringify(restored.company.props[0].sim.s.secure),JSON.stringify(sim.s.secure));
  const before = JSON.stringify(sim.s);
  sim.s.saveGeneration='sst-fresh-1';
  const legacy = JSON.stringify({props:[{name,s:sim.s}],active:0});
  sim.s.saveGeneration=Sim.saveGeneration;
  assert.equal((await game.prepareLoad(legacy)).ok,false);
  assert.equal(JSON.stringify(sim.s),before,'refusal leaves current state unchanged');
  console.log('PASS '+id+' opening and production save/load');
}
const personal = new Sim(newState({unified:true,mode:'sandbox'}));
const quote=build(personal,'secure',3,3,8,8);
const restoredPersonal = new Sim(JSON.parse(JSON.stringify(personal.s)));
assert.equal(restoredPersonal.s.speed,0);
assert.equal(restoredPersonal.dispatch({type:'cancelOrder',id:quote.order}).ok,true);
assert.equal(restoredPersonal.s.cash,60000);
assert.ok(!restoredPersonal.s.secure.some(Boolean));
console.log('PASS pending area order refunds after reconstruction without advancing time');

const raw = makeScenario('chainnextdoor', 4401);
const replay = replayFacility(raw, {areas:[],gates:[]});
assert.equal(replay.built.size, Object.values(raw.s.objects).filter(o=>o.type!=='gate').length);
assert.ok(replay.commands.filter(o=>o.wideFace).length === 4);
assert.equal(replay.sim.s.speed,0);
assert.ok(replay.sim.objs('unit').every(o=>o.cstate !== 'operating'), 'unsecured storage stays closed');
console.log('PASS empty-ground Chain geometry replay and wide-face 10×20 doors');

const catalogue = [
  ...Object.keys(SCENARIOS).map(id => [id,catalogueScenario(id,7)]),
  ...['blank','urban','rural'].map(market => [market,makeSandbox({market},{unified:true})]),
  ...['oak-ridge','cedar-point','willow-creek','pine-hollow','juniper','partner']
    .map((id,k) => [id,cataloguePurchase(k,1077,id==='partner',id==='juniper')]),
];
for (const [id,sim] of catalogue) {
  assert.ok(validSecurity(sim.s),id);
  assert.equal(sim.s.speed,0,id);
  for (const field of ['layout','mirror','gateQ','secLine']) assert.ok(!(field in sim.s),id+' '+field);
  assert.equal(sim.s.orders.length,0,id+' opens without historical construction orders');
}
const staffedStarter = catalogueStarter({ start:'starter', staff:'basic' });
const starterStaffIds = [...staffedStarter.s.staff,...staffedStarter.s.agents].map(o => o.id);
assert.equal(staffedStarter.s.staff.filter(o => o.role==='porter').length,1);
assert.ok(staffedStarter.objs('gate')[0].id > Math.max(...starterStaffIds));
const turnaround = catalogue.find(([id]) => id==='turnaround')[1];
assert.deepEqual(turnaround.s.scenario.goals,PLAYABLE_SCENARIOS.turnaround.goals);
assert.equal(turnaround.s.scenario.goals.find(g => g.k==='roll').v,3550);
assert.equal(turnaround.s.scenario.deadline,150);
assert.equal(turnaround.s.cash,7000);
assert.deepEqual(turnaround.occupancy(), {n:23,occ:12,pct:12/23});
game.sim = turnaround;
game.company = {active:0,props:[{name:'Maple Turnaround',sim:turnaround}],feed:[]};
const recoveredTurnaround = await game.prepareLoad(await game.saveCode(),{requireUnified:true});
assert.ok(recoveredTurnaround.ok,recoveredTurnaround.msg);
assert.equal(recoveredTurnaround.company.props[0].sim.s.scenario.goals.find(g => g.k==='roll').v,3550);
const liveBefore = game.saveJSON();
const legacyWorld = makeScenario('turnaround');
const refusedLegacyWorld = await game.prepareLoad(game.rawSaveCode(JSON.stringify(legacyWorld.s)),{requireUnified:true});
assert.equal(refusedLegacyWorld.reason,'retired-geometry');
assert.equal(game.saveJSON(),liveBefore);
console.log('PASS active catalogue openings exclude retired geometry and the revised Maple goal survives save/load');

const tutorial=foDemo('maple',11).sim;
assert.equal(await graduate(tutorial),true,'teaching plan completes');
console.log('PASS unified Maple tutorial graduated on day '+tutorial.day);

console.log('ALL PASS: FO-1 model, replay, saves and tutorial');
