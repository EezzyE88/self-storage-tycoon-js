import assert from 'node:assert/strict';
import { foDemo } from '../../js/fo1demos.js';
import { loadRenderer } from '../performance/renderer-fixture.mjs';

const Renderer=await loadRenderer();
for(const [width,height] of [[375,667],[390,844]]) {
  window.innerWidth=width;window.innerHeight=height;
  for(const id of ['maple','ratereset','chainnextdoor','starter']){
    const {sim}=foDemo(id,4401), before=JSON.stringify(sim.s);
    const renderer=new Renderer({clientWidth:width,clientHeight:height},sim);
    renderer.rebuildStatic();
    renderer.setOverlay('access');renderer.drawOverlay();
    const panels=renderer.anim.filter(a=>a.k==='secureGate');
    assert.equal(panels.length,sim.objs('gate').reduce((n,g)=>n+g.w/3,0));
    assert.equal(JSON.stringify(sim.s),before);
    console.log(`PASS CPU scene ${width}×${height} ${id}, ${panels.length} panels`);
  }
}

console.log('ALL PASS: FO-1 CPU scene fixtures');
