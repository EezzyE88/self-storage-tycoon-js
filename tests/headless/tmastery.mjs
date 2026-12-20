import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {TICKS_PER_SEC_1X} from '../../js/data.js';
const main=fs.readFileSync('js/main.js','utf8');
const clock=vm.runInNewContext(main.slice(main.indexOf('let clockState,'),main.indexOf('function tick(now)'))+';operatingMinutes',{TICKS_PER_SEC_1X});
for(const speed of [1,2,4]){
  for(const samples of [14400,400,120]){
    const s={};
    assert.equal(clock(s,speed,800),0);
    let elapsed=0;
    for(let i=0;i<samples;i++)elapsed+=clock(s,speed,240000/samples);
    assert.equal(elapsed,1440*speed);
    assert.equal(clock(s,0,800),0);
    assert.equal(clock(s,speed,3000),0);
    assert.equal(clock(s,speed,60000),0);
    assert.equal(clock(s,speed,1000),6*speed);
  }
}
console.log('PASS foreground clock, slow frames, pause, state changes and suspension');

import {catalogueStarter} from '../../js/fo1catalogue.js';
import {Rhythm} from '../../js/rhythm.js';
import {accountFor} from '../../js/stories.js';
const sim=catalogueStarter({kind:'business',start:'starter',cash:50000});
sim.joinCompany();
assert(sim.dispatch({type:'hire',role:'porter'}).ok);
const modal={querySelector:()=>({focus(){}})};
const ui={sim,requestSpeed:v=>sim.s.speed=v,careEnabled:()=>true,modalOpen:()=>false,
  closeModal(){},select(){},setTab(){},toast(){},renderFeed(){},pauseForPopup(){},$:()=>modal};
const game=ui.g={sim,ui,acc:0,company:{props:[{sim}],ownerSite:0},drain(){sim.events.length=0},syncTier(){}};
const rhythm=ui.rhythm=new Rhythm(ui);
const tick=vm.runInNewContext(main.slice(main.indexOf('const BG_EVENTS ='),main.indexOf('let last = performance.now()'))+';stepTicks',{game});
rhythm.watchPerson(62);
assert(rhythm.watch && rhythm.watch===accountFor(sim.s,62));
sim.s.speed=4;
tick(400);
assert.equal(sim.s.speed,0);
assert.equal(sim.s.t,719);
assert.match(modal.innerHTML,/Iris Walker/);
assert.equal(rhythm.watch,false);
rhythm.watchPerson(62);
rhythm.propertyChanged();
assert.equal(rhythm.watch,false);
console.log('PASS one-shot named moving watch, exact protected stop and site reset');
