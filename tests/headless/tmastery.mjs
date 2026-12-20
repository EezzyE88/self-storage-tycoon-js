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
