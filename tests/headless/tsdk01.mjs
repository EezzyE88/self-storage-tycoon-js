import assert from 'node:assert/strict';
import { auditLayout, build, catalogueLayout, exampleLayout, mixedLayout, replayLayout } from '../../js/sdk-layout.js';
import { catalogueIds, composeScenario, openCatalogue, simulateScenario } from '../../js/sdk-scenarios.js';
import { makeSandbox } from '../../js/scenarios.js';
import { Sim } from '../../js/sim.js';

for (const size of [8,80]) {
  const sim = makeSandbox({parcelWidth:size,parcelDepth:size},{unified:true});
  const { x0, y0, x1, y1 } = sim.s.parcel;
  assert.deepEqual([x1-x0+1,y1-y0+1],[size,size]);
  assert.equal(sim.s.speed,0);
  assert.deepEqual(new Sim(JSON.parse(JSON.stringify(sim.s))).s.parcel,sim.s.parcel);
}
for (const size of [7,81,20.5,Infinity]) assert.throws(() => replayLayout({width:size,depth:20,commands:[]}));
console.log('PASS 8 and 80 tile parcel bounds, invalid dimensions and paused restore');

for (const feet of [10,15,30]) {
  const plan = exampleLayout();
  const gate = plan.commands.find(a => a.tool === 'gate');
  gate.gateFeet = feet;
  if (feet === 30) {
    gate.lanes = 'split';
    const front = plan.depth + 1;
    plan.commands.splice(-2,0,build('aisle',19,gate.a.y-5,21,front));
  }
  const { sim,report } = replayLayout(plan);
  assert.equal(report.openingIssues.length,0);
  assert.equal(report.blocked.length,0);
  assert.equal(report.gates[0].feet,feet);
  const restored = new Sim(JSON.parse(JSON.stringify(sim.s)));
  assert.deepEqual(auditLayout(restored),report);
}
assert.throws(() => replayLayout({ ...exampleLayout(), commands:[build('gate',8,12,8,12,{gateFeet:Infinity})] }),/10, 15 or 30/);
console.log('PASS all three real gate spans route, save and reload');

const { sim } = replayLayout(exampleLayout());
const office = sim.objs('office')[0];
assert.deepEqual([office.w,office.h],[2,3]);
const door = structuredClone(office.door);
const preview = sim.dispatch({type:'expandOffice',id:office.id,preview:true});
assert.equal(preview.ok,true);
assert.deepEqual([office.w,office.h],[2,3]);
sim.s.creative = false;
const cash = sim.s.cash;
assert.equal(sim.dispatch({type:'expandOffice',id:office.id,expectedCost:0}).ok,false);
assert.equal(sim.dispatch({type:'expandOffice',id:office.id,expectedCost:preview.cost}).ok,true);
assert.equal(sim.s.cash,cash-preview.cost);
assert.deepEqual(office.door,door);
assert.equal(sim.dispatch({type:'expandOffice',id:office.id,tiles:4}).ok,false);
assert.equal(sim.s.speed,0);
assert.equal(new Sim(JSON.parse(JSON.stringify(sim.s))).obj(office.id).w,3);
console.log('PASS compact paid office expansion retains the door, rejects stale quotes and restores');

const spec = {version:1,layout:mixedLayout(),name:'Two-Wing Lease-Up',inheritedLeases:4,staff:['clerk'],cash:35000,
  goals:[{k:'occ',v:.85}],deadline:null};
const composed = composeScenario(spec,7);
assert.equal(composed.occupancy().n,15);
assert.equal(composed.occupancy().occ,4);
assert.equal(composed.s.staff.length,2);
assert.equal(composed.s.cash,35000);
const control = simulateScenario(spec,{seed:7,days:8});
const reloaded = simulateScenario(spec,{seed:7,days:8,reloadDay:4});
assert.deepEqual(control,reloaded);
assert.equal(reloaded.samples.at(-1).status,'active');
const scheduled = simulateScenario(spec,{seed:7,days:2,schedule:[{day:2,action:{type:'hire',role:'porter'}}]});
assert.ok(scheduled.actions[0].ok);
console.log('PASS composed 15-unit mixed site with inherited leases, staffed simulation, native actions and deterministic reload');

for (const id of catalogueIds) {
  const source = openCatalogue(id,7), report = auditLayout(source);
  assert.equal(report.securityValid,true,id);
  assert.deepEqual(report.openingIssues,[],id);
  assert.ok(report.publicBays > 0,id);
  assert.equal(report.blocked.length,id === 'comeback' ? 2 : 0,id);
  const draft = catalogueLayout(source);
  const { sim: rebuilt } = replayLayout(JSON.parse(JSON.stringify(draft)));
  assert.deepEqual(rebuilt.s.secure,source.s.secure,id);
  assert.deepEqual(rebuilt.s.ground,source.s.ground,id);
  assert.equal(rebuilt.objs('unit').length,source.objs('unit').length,id);
  const office = source.publicOffice();
  const reachable = source.distField([source.idx(office.door.x,office.door.y)], n => source.pedNbr(n,{kind:'staff'}));
  assert.ok(source.D.security.lanes.some(lane => reachable.has(lane.middle.inside)),id + ' staff route');
}
console.log('PASS 18 exact catalogue surface and security replays with public parking and staff routes');
console.log('ALL PASS: SDK-01 layout, catalogue, construction and simulation');
