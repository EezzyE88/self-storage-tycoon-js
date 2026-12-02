import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext, runInContext} from 'node:vm';
import {Sim, newState} from '../../js/sim.js';
import {G, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H} from '../../js/data.js';
import {validSecurity} from '../../js/security.js';
import {overlapArea, vehicleFootprint} from '../../js/vehiclegeometry.js';
import {fiveFloorLayout} from '../../js/sdk-layout.js';
import {composeScenario} from '../../js/sdk-scenarios.js';

const source = readFileSync(new URL('../../js/main.js',import.meta.url),'utf8');
const ctx = createContext({Sim, validSecurity, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, Audio:class {},
  CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape,
  encodeURIComponent, decodeURIComponent, performance, modeLabel:()=>'', SCENARIOS:{},
  BUILD:{name:'BF-02 test'}, console, sandboxName:()=>'', fmtTime:()=>'', localsave:{ok:false}, cloud:{ok:false}, savearchive:{}});
runInContext(source.slice(source.indexOf('const game = {'),source.indexOf('// initial world')) +
  source.slice(source.indexOf('function validState('),source.indexOf('function makeMapleSeedPrice')) +
  ';globalThis.game=game;',ctx);
const runtime = ctx.game;
const spec = {version:1,layout:fiveFloorLayout(),inheritedLeases:30,cash:75000,
  goals:[{k:'roll',v:100000}],demand:3,staff:['clerk','tech']};
assert.equal(spec.layout.commands.find(c=>c.tool==='gate').gateFeet,15);
for (const demand of [3,1]) {
  let sim = composeScenario({...spec,demand},11);
  let completed=0, last=13109;
  while (sim.day <= (demand===3 ? 30 : 10)) {
    if (sim.s.t===13109) {
      runtime.sim=sim;
      assert.ok(sim.dispatch({type:'speed',v:0}).ok);
      const state=JSON.stringify(sim.s.vehicles);
      const result = await runtime.prepareLoad(await runtime.saveCode(),{requireUnified:true});
      assert.ok(result.ok,result.msg);
      sim=result.company.props[0].sim;
      assert.equal(sim.s.speed,0);
      assert.equal(JSON.stringify(sim.s.vehicles),state);
      assert.ok(sim.dispatch({type:'speed',v:1}).ok);
    }
    const previous=new Set(sim.s.vehicles.map(v=>v.id));
    sim.step(); sim.events.length=0;
    for (const v of sim.s.vehicles) previous.delete(v.id);
    if (sim.s.t>13109 && previous.size) {
      assert.ok(sim.s.t-last<1440,'departures must continue through Day 30');
      last=sim.s.t;
      completed+=previous.size;
    }
  }
  assert.ok(completed>0,'seed 11 must still complete trips after minute 13109');
  if (demand===3) assert.ok(sim.s.t-last<1440,'no terminal exit deadlock');
  console.log(`PASS 15ft seed 11, ${demand}× demand: ${completed} departures after minute 13109, final departure ${last}`);
}

for (const axis of ['h','v']) for (const feet of [10,15,30]) {
  const s = newState({unified:true,mode:'sandbox',creative:true});
  for (let y=2;y<=29;y++) for (let x=2;x<=41;x++) {
    s.ground[x+y*s.W]=G.ASPHALT;
    s.secure[x+y*s.W]=Number(axis==='h' ? y<=20 : x>=22);
  }
  const sim=new Sim(s), a=axis==='h'?{x:16,y:20}:{x:22,y:14};
  const out=axis==='h'?[0,1]:[-1,0];
  assert.ok(sim.dispatch({type:'build',tool:'gate',a,b:a,gateAxis:axis,out,gateFeet:feet,
    lanes:feet===30?'split':'two-way',secureBehind:false}).ok);
  const lane=sim.D.security.lanes.find(l=>l.direction!=='in');
  const {x,y}=lane.middle, [dx,dy]=out, [sx,sy]=axis==='h'?[1,0]:[0,1];
  const cell=(n,k=0)=>sim.idx(x+dx*n+sx*k,y+dy*n+sy*k);
  const gatePath=[0,1,2,3,4,5].map(n=>cell(n));
  const publicPath=[cell(3,2),cell(3,1),cell(3),cell(4),cell(5)];
  const lock=lane.gate.id+':'+lane.panel;
  for(const [gateType,publicType,publicFirst] of [['pickup','van',true],['box','sedan',false]]) {
    const make=(type,path,hx,hy)=>{const {x,y}=sim.unnode(path[0]);return {
      id:sim.id(),type,x:x+.5,y:y+.5,hx,hy,parked:path[0],
    };};
    const gated=make(gateType,gatePath,dx,dy);
    const visitor=make(publicType,publicPath,-sx,-sy);
    s.vehicles=[gated,visitor];
    s.agents=[{id:sim.id(),veh:gated.id,st:'leave',exitGate:lane.gate.id},
      {id:sim.id(),veh:visitor.id,st:'leave',publicVisit:true}];
    const [lead,follow,leadPath,followPath]=publicFirst
      ? [visitor,gated,publicPath,gatePath] : [gated,visitor,gatePath,publicPath];
    lead.parked=null;sim.setVehPath(lead,leadPath);
    assert.ok(sim.opposedAtGate(followPath,follow),'hold mixed departures before the common turn');
    if (publicFirst) gated.laneLocks={[lock]:true};
    let ticks=0;
    while(s.vehicles.length && ticks++<100) {
      if (s.vehicles.includes(follow) && !follow.path && !sim.opposedAtGate(followPath,follow)) {
        follow.parked=null;sim.setVehPath(follow,followPath);
      }
      sim.updateGate();
      for (const v of [...s.vehicles]) {
        const {x,y}=v;
        if (v.path && sim.moveVeh(v,.34)) s.vehicles=s.vehicles.filter(w=>w!==v);
        assert.ok(Math.hypot(v.x-x,v.y-y)<=.340001,'no teleportation');
        for (const other of s.vehicles.filter(w=>w!==v))
          assert.ok(overlapArea(vehicleFootprint(v),vehicleFootprint(other))<1e-8,'no hull overlap');
      }
    }
    assert.equal(s.vehicles.length,0);
    assert.ok(!gated.laneLocks?.[lock],'gate reservation releases after clearing the approach');
  }
  console.log(`PASS ${axis} ${feet}ft: mixed exit order, four vehicle types, clearance and reservation release`);
}
console.log('ALL PASS: BF-02 traffic deadlock correction');
