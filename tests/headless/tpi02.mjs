import { cataloguePurchase } from '../../js/fo1catalogue.js';
import { validSecurity } from '../../js/security.js';
// Acquisition offer guidance against actual game offers, handlers and purchase engine. DOM is stubbed; rendered checks are separate.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';
import {UI} from '../../js/ui.js';
import {Sim,fmtTime} from '../../js/sim.js';
import {makeMaple} from '../../js/maple.js';
import {makeSandbox,makeScenario,SCENARIOS,modeLabel,sandboxName} from '../../js/scenarios.js';
import {MARKETS,ROLES,MIN_PER_DAY,FLOOR_H,TIERS} from '../../js/data.js';
import {FINANCIAL_MINUTE} from '../../js/finance.js';
import {portfolioCareer} from '../../js/career.js';
import {installTutorial} from '../../js/tutorial.js';
import {localsave} from '../../js/localsave.js';
import {savearchive} from '../../js/savearchive.js';
function gameAt(dir) {
  const src=readFileSync(join(dir,'js/main.js'),'utf8');
  const ctx=vm.createContext({cataloguePurchase, validSecurity, Sim,fmtTime,makeMaple,makeSandbox,makeScenario,SCENARIOS,modeLabel,sandboxName,MARKETS,ROLES,MIN_PER_DAY,FLOOR_H,TIERS,FINANCIAL_MINUTE,portfolioCareer,installTutorial,localsave,savearchive,cloud:{ok:false},Audio:class{},performance,console,BUILD:{name:'acquisition-test'},CompressionStream,DecompressionStream,Response,Blob,btoa,atob,escape,unescape,encodeURIComponent,decodeURIComponent});
  vm.runInContext(src.slice(src.indexOf('const game = {'),src.indexOf('// initial world'))+src.slice(src.indexOf('const WORKING_FLOAT'),src.indexOf('// Save codes'))+src.slice(src.indexOf('function validState('),src.indexOf('function makeMapleSeedPrice'))+src.match(/function makeMapleSeedPrice\(day\) \{[^\n]+/)[0]+'\nglobalThis.game=game;',ctx);
  return ctx.game;
}
function element() {
  const e={dataset:{},children:[],classList:{add(){},remove(){},toggle(){}},setAttribute(){},querySelector(){return null;},querySelectorAll(){return[];}};
  let html='';Object.defineProperty(e,'innerHTML',{get:()=>html,set:v=>{html=v;e.firstChild=v?{}:null;}});return e;
}
function fixture(speed=0,dir=resolve('.'),Klass=UI) {
  const g=gameAt(dir),sim=makeSandbox({start:'starter',cash:250000});sim.s.t=780;sim.s.speed=speed;sim.s.coTier=3;sim.s.convos=[];
  g.sim=sim;g.company={props:[{name:'Purchasing Yard',sim}],active:0,feed:[]};
  const ui=Object.create(Klass.prototype),boxes={},toasts=[];
  g.ui=ui;g.audio={unlock(){},play(){}};g.rend={view:'ext',rot:2,zoom:1.4,target:{x:17,y:13},setSelection(){}};ui.root={querySelectorAll:()=>[]};
  ui.g=g;ui.title=false;ui.$=id=>boxes[id]||=element();ui.sfx=()=>{};ui.toast=t=>toasts.push(t);
  ui.renderTut=()=>{};ui.renderSheet=()=>{};ui.renderActionBar=()=>{};ui.setMeta=()=>{};
  return {g,sim,ui,boxes,toasts};
}
const click=(f,a,v,m)=>f.ui.onClick({target:{closest:()=>({dataset:{a,v,m},closest:()=>null})}});
const review=(f,kind='parcel',market='blank')=>click(f,'acquire',kind,market);
const snap=f=>f.g.saveJSON();
const assertSame=(a,b)=>assert.deepEqual(JSON.parse(snap(a)),JSON.parse(snap(b)));

let n=0;async function test(name,fn){await fn();n++;console.log('PASS '+name);}
await test('Juniper listing is optional, inspectable even when unaffordable, and read-only',()=>{
 const f=fixture();f.sim.s.cash=1000;const before=snap(f), html=f.ui.portfolioHtml();assert.match(html,/Juniper Storage/);assert.match(html,/Unit preparation jobs/);assert.match(html,/Equipment repair jobs/);assert.equal(snap(f),before);assert.equal(f.g.acquire('facility','distressed').ok,false);assert.equal(snap(f),before);
 const pv=f.g.facilityPreview('distressed');assert.equal(pv.price,85000);assert.equal(pv.leased,15);assert.equal(pv.units,23);assert.deepEqual({...pv.turnaround},{ready:3,prepare:5,repairs:3,gateCondition:35});
});
await test('review and cancellation preserve state, purchase matches preview and posts exactly once',()=>{
 const f=fixture(), before=snap(f);review(f,'facility','distressed');assert.equal(snap(f),before);assert.match(f.boxes.modal.innerHTML,/Unit preparation jobs/);click(f,'modalClose');assert.equal(snap(f),before);click(f,'acquisitionConfirm');assert.equal(snap(f),before);
 const pv=f.g.facilityPreview('distressed');review(f,'facility','distressed');click(f,'acquisitionConfirm');const p=f.g.company.props[1],sm=p.sim;assert.equal(p.name,'Juniper Storage');assert.equal(f.sim.s.cash,165000);assert.equal(sm.s.cash,5000);assert.equal(sm.s.t,f.sim.s.t);assert.equal(f.g.company.ownerSite,0);assert.equal(f.sim.s.speed,0);assert.equal(sm.rentRoll(),pv.roll);assert.equal(sm.occupancy().occ,pv.leased);assert.equal(sm.s.tasks.filter(t=>t.type==='repair').length,pv.turnaround.repairs);assert.equal(sm.s.staff.length,0);assert.ok(!sm.s.scenario);assert.equal(sm.s.mode,'sandbox');assert.ok(sm.objs('unit').every(u=>!u.blocked));assert.ok(sm.frontage());assert.equal(Object.values(sm.s.customerAccounts).filter(a=>a.leaseIds.length).length,15);assert.equal(f.g.offers().some(o=>o.market==='distressed'),false);assert.ok(f.g.offers().some(o=>o.market==='maple'));const after=snap(f);click(f,'acquisitionConfirm');assert.equal(snap(f),after);
});
await test('stale affordability or removed offering does not charge',()=>{
 const f=fixture();review(f,'facility','distressed');f.sim.s.cash=84999.99;const before=snap(f);click(f,'acquisitionConfirm');assert.equal(snap(f),before);assert.equal(f.ui.acquisitionReview,null);
});
await test('profile differs materially from existing facility without changing its initializer',()=>{
 const f=fixture();const a=f.g.facilityPreview(),b=f.g.facilityPreview('distressed');assert.equal(a.leased,22);assert.equal(b.leased,15);assert.ok(a.price>b.price);assert.ok(a.roll>b.roll);assert.ok(b.turnaround.prepare>1);assert.equal(a.turnaround,undefined);
});
await test('actual Owner work restores a vacant unit; no scenario or reward injected',()=>{
 const f=fixture();assert.ok(f.g.acquire('facility','distressed').ok);const sm=f.g.company.props[1].sim;assert.ok(f.g.workHere(1).ok);const gate=sm.objs('gate')[0];const task=sm.s.tasks.find(t=>t.type==='makeready');const unit=sm.s.objects[task.obj];assert.ok(sm.dispatch({type:'ownerTask',task:task.id,forceOwner:true}).ok);for(let i=0;i<2880&&unit.commercial==='unready';i++){sm.step();f.sim.step();sm.events.length=0;f.sim.events.length=0;}assert.notEqual(unit.commercial,'unready');console.log('restored unit',unit.name,unit.commercial,'day',sm.day,'gate',gate.cond);
 // Save-state reconstruction uses current production Sim migration and retains completed unit and live accounts.
 const loaded=new Sim(JSON.parse(JSON.stringify(sm.s)));assert.equal(loaded.s.objects[unit.id].commercial,unit.commercial);assert.equal(loaded.rentRoll(),sm.rentRoll());assert.equal(loaded.s.layout,sm.s.layout);assert.ok(!loaded.s.scenario);
});
console.log(`${n} PI-02 groups passed`);
