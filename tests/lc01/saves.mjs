import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {UI} from '../../js/ui.js';
import {stock,replacement} from './fixture.mjs';
import {Sim,fmtTime} from '../../js/sim.js';
import {SCENARIOS,modeLabel,sandboxName} from '../../js/scenarios.js';
import {MARKETS,ROLES,MIN_PER_DAY,FLOOR_H} from '../../js/data.js';
function harness(sim) { // production saveCode/prepareLoad from main.js, as tscenario_rules_save does
  const main = readFileSync('js/main.js', 'utf8');
  const context = vm.createContext({ Sim, SCENARIOS, Audio: class {}, fmtTime, modeLabel, sandboxName, MARKETS, ROLES, MIN_PER_DAY, FLOOR_H, BUILD: { name: 'test' }, localsave: { ok: false }, savearchive: {}, cloud: { ok: false },
    CompressionStream, DecompressionStream, Response, Blob, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent, performance, console: { warn() {} } });
  vm.runInContext(main.slice(main.indexOf('const game = {'), main.indexOf('// initial world')) + main.slice(main.indexOf('function validState('), main.indexOf('function makeMapleSeedPrice')) + ';globalThis.game=game;', context);
  const g = context.game; g.sim = sim; g.company = { props: [{ name: sim.s.scenario?.name || 'Lot', sim }], active: 0, feed: [] }; return g;
}
const reload = async (sim) => { const g = harness(sim); const p = await g.prepareLoad(await g.saveCode()); assert.equal(p.ok, true, p.msg); return p.company.props[p.company.active].sim; };

for (const id of ['maple','comeback','ratereset','chainnextdoor']) for(const create of [stock,replacement]) {
  const sim=create(id,11);
  const p=sim.s.scenario?.kit?.projects.find(p=>p.id===(id==='ratereset'?'bays':'security'));
  if(p){
    while(sim.day<8 || sim.mod<421){sim.step();sim.events.length=0}
    if(id==='ratereset')assert(sim.dispatch({type:'borrow',amt:6000}).ok);
    assert(sim.dispatch({type:'scnProject',id:p.id}).ok);
  }
  assert(sim.dispatch({type:'speed',v:0}).ok);
  const g=harness(sim);
  for(const code of [g.rawSaveCode(g.saveJSON()),await g.saveCode()]){
    const prep=await g.prepareLoad(code);
    assert(prep.ok,prep.msg);
    const loaded=prep.company.props[0].sim;
    assert.equal(loaded.s.speed,0);
    assert.equal(loaded.s.t,sim.s.t);
    assert.equal(loaded.s.lc01,sim.s.lc01);
    assert.equal(loaded.s.secLine,sim.s.secLine);
    assert.equal(loaded.s.scenario?.status,sim.s.scenario?.status);
    assert.equal(JSON.stringify(loaded.s.scenario?.goals),JSON.stringify(sim.s.scenario?.goals));
    assert.equal(loaded.rentRoll(),sim.rentRoll());
    if(p){
      const q=loaded.s.scenario.kit.projects.find(x=>x.id===p.id);
      assert.equal(q.state,'building');
      assert.equal(q.doneDay,p.doneDay);
      while(loaded.day<=q.doneDay){loaded.step();loaded.events.length=0}
      assert.equal(q.state,'done');
      if(id==='ratereset')assert.equal(loaded.objs('unit').filter(u=>u.size==='10x20'&&u.cstate==='operating').length,4);
      else assert(loaded.objs('camera').length>=7);
    }
  }
  console.log('PASS',id,create.name,'raw and compressed loader, Pause'+(p?', paid project resumed to completion':''));
}
const malformed=replacement('comeback',11);
malformed.s.scenario.targets[0].x++;
assert.equal((await reload(malformed)).s.scenario.status,'unavailable');
console.log('PASS Cedar rejects mismatched target geometry');

const cedar=replacement('comeback',11);
const ui=Object.create(UI.prototype);
ui.g={sim:cedar};
for(const k of [1,4]){
  const u=cedar.obj(cedar.s.scenario.targets[k].id);
  const quote=ui.cedarDriveway(k);
  assert(quote?.cost>0);
  assert.deepEqual([quote.a,quote.b],cedar.unitFront(u));
  const ordered=cedar.dispatch({type:'build',tool:'aisle',a:quote.a,b:quote.b,f:0});
  assert(ordered.ok);
  cedar.completeOrder(cedar.s.orders.find(o=>o.id===ordered.order));
  assert.equal(ui.cedarDriveway(k),null);
}
console.log('PASS Cedar driveway cards quote and repair the two relocated aprons');
