import assert from 'node:assert/strict';
import { makeScenario } from '../../js/scenarios.js';
import { Sim } from '../../js/sim.js';
import { inspectionFigure } from '../../js/walks.js';
import { InspectionPresentation } from '../../js/inspectionpresentation.js';
for (const speed of [1,2,4]) {
  const sim=makeScenario('ratereset',32), p=new InspectionPresentation();
  p.reset(sim); let now=0, sawDone=false;
  // Batch the true simulation minutes per rendered frame, including skipped intermediate stops.
  for(let i=0;i<3000;i+=speed) {
    for(let j=0;j<speed;j++)sim.step();
    const before=JSON.stringify(sim.s), text=p.update(sim,now);
    assert.equal(JSON.stringify(sim.s),before);
    if(text.includes('complete')) {assert.equal(sim.s.walkLog.at(-1).state,'done'); assert.equal(p.update(sim,now+2499),text); assert.equal(p.update(sim,now+2500),''); sawDone=true;break;}
    now+=1000/60;
  }
  assert.ok(sawDone); console.log(`PASS ${speed}x factual completion retained 2500ms without simulation mutation`);
}
const sim=makeScenario('ratereset',32),p=new InspectionPresentation();p.reset(sim);
for(let i=0;i<3000&&!(sim.s.walk?.state==='active'&&inspectionFigure(sim));i++)sim.step();
assert.ok(inspectionFigure(sim));const text=p.update(sim,0);assert.match(text,/checked/);
sim.step();assert.equal(sim.s.walk.state,'active');assert.ok(inspectionFigure(sim));assert.equal(p.update(sim,100),text);
assert.match(p.update(sim,250),new RegExp(`${sim.s.walk.checked} checked`));
const ag=sim.s.agents.find(a=>a.id===inspectionFigure(sim).id);assert.ok(ag);ag.task=12345;assert.equal(p.update(sim,251),'');delete ag.task;
assert.ok(p.update(sim,252));sim.s.speed=0;const t=sim.s.t;const paused=JSON.stringify(sim.s);assert.ok(p.update(sim,1000));assert.equal(sim.s.t,t);assert.equal(JSON.stringify(sim.s),paused);
sim.s.policies.walk='off';assert.equal(p.update(sim,1001),'');
const reload=new Sim(JSON.parse(JSON.stringify(sim.s)));assert.equal(p.update(reload,1002),'');
console.log('PASS coalescing, interruption, manual Pause, Off and reload');
console.log('ALL PASS: 4 presentation groups');
