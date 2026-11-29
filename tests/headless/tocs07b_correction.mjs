import assert from 'node:assert/strict';
import {makeScenario} from '../../js/scenarios.js';
import {Sim} from '../../js/sim.js';
import {walkCheckpoints,walkReach,walkInspect,walkTick,inspectionFigure} from '../../js/walks.js';
import {staffLanding} from '../../js/mapleaccess.js';
const sim=makeScenario('ratereset',31), s=sim.s;
const office=sim.objs('office').find(o=>o.cstate==='operating');
let fixture;
for(const cp of walkCheckpoints(sim).filter(c=>c.kind==='area'&&!walkReach(sim,c))){
 const land=staffLanding(office,cp,sim.frontage()); const reach=sim.distField([sim.node(0,land.x,land.y)],n=>sim.pedNbr(n,{kind:'staff'}));
 const good=[],bad=[]; for(let y=cp.by;y<cp.by+8;y++)for(let x=cp.bx;x<cp.bx+8;x++){
 if(!sim.inb(x,y))continue; const p=s.parcel;if(x<p.x0||x>p.x1||y<p.y0||y>p.y1)continue;
 const c={x,y}; (sim.D.walk[cp.f][sim.idx(x,y)]&&reach.has(sim.node(cp.f,x,y))?good:bad).push(c);
 }
 for(const g of good)for(const b of bad)if(Math.abs(g.x-b.x)+Math.abs(g.y-b.y)>=6)fixture={cp,g,b};
 if(fixture)break;
}
assert.ok(fixture);const {cp,g,b}=fixture;s.tasks=[];s.dirt[cp.f].fill(0);s.dirt[cp.f][sim.idx(g.x,g.y)]=.9;s.dirt[cp.f][sim.idx(b.x,b.y)]=.9;
assert.equal(walkInspect(sim,cp).length,1);assert.equal(s.tasks[0].x,g.x);assert.equal(s.tasks[0].y,g.y);console.log('PASS mixed accessible and inaccessible dirt',JSON.stringify(fixture));
const v=makeScenario('ratereset',32);for(let i=0;i<3000&&!inspectionFigure(v);i++)v.step();const fig=inspectionFigure(v);assert.ok(fig);const before=JSON.stringify(v.s);const a=v.s.agents.find(a=>a.id===fig.id);assert.notEqual(a,fig);assert.equal(JSON.stringify(v.s),before);assert.equal(walkReach(v,v.walkVisual.cp),null);assert.equal(fig.x,v.walkVisual.cp.x+.5);assert.equal(fig.y,v.walkVisual.cp.y+.5);assert.equal(inspectionFigure(new Sim(JSON.parse(before))),null);assert.equal(JSON.stringify(v.s),before);console.log('PASS transient figure, reachable checkpoint, unchanged authoritative state and discarded on reload');
v.s.policies.walk='off';assert.equal(inspectionFigure(v),null);v.s.policies.walk='daily';v.s.t++;assert.equal(inspectionFigure(v),null);console.log('PASS visual expires and respects Off');
console.log('ALL PASS: 3 correction groups');
