import { cataloguePurchase } from '../../js/fo1catalogue.js';
import { validSecurity } from '../../js/security.js';
// SL-1 / FCPR Rev 1 D4: the acquired-parcel "Preview suggested gate" (GAT-13, a front-row gate with no public lot)
// is retired on classic lots. Acquired parcels instead show the SL-1 "still needed to open" list, and the
// ordinary gate tool places the first gate on any row. Actual acquisition, handlers and purchase engine; DOM stubbed.
// Changed from the abaf108 version (reason): the old groups asserted the retired front-row suggestion (D4).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';
import {UI} from '../../js/ui.js';
import {Sim,newState,fmtTime} from '../../js/sim.js';
import {makeMaple} from '../../js/maple.js';
import {makeSandbox,makeScenario,SCENARIOS,modeLabel,sandboxName} from '../../js/scenarios.js';
import {MARKETS,ROLES,MIN_PER_DAY,FLOOR_H,TIERS,G,TOOLS} from '../../js/data.js';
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


let n=0;function test(name,fn){fn();n++;console.log('PASS '+name);}
function acquired(market='blank'){
 const f=fixture();assert.ok(f.g.acquire('parcel',market).ok);f.g.company.active=1;f.g.sim=f.g.company.props[1].sim;f.sim=f.g.sim;
 Object.assign(f.g.rend,{setView(v){this.view=v;},setPreview(p){this.preview=p;},setOverlay(value){this.overlay=value;},lookAt(x,y){this.target={x,y};}});
 f.ui.renderActionBar=UI.prototype.renderActionBar;f.ui.root.querySelector=()=>null;f.ui.root.classList={remove(){},add(){},toggle(){}};return f;
}
const press=(f,a,v)=>click(f,a,v);
const growth=f=>{f.ui.cat='site';f.ui.dockSummary=()=>'';return f.ui.growthSheet();};
// Rendering may fill display-only defaults (staff work counters, lessonsDone); the built world must not change.
const world=f=>{const s=f.sim.s;return JSON.stringify([s.objects,s.orders,s.ground,s.cash,s.t,s.speed,s.secLine,s.secure,s.ledger]);};
const gate=(f,x,y)=>({type:'build',tool:'gate',f:0,a:{x,y},b:{x,y}});
test('retired: no suggested-gate methods or preview action remain in the UI',()=>{
 for(const m of ['firstGateGuidance','firstGateHtml','previewFirstGate'])assert.equal(typeof UI.prototype[m],'undefined',m);
 const f=acquired(),before=JSON.stringify(f.sim.s);press(f,'previewFirstGate');assert.equal(JSON.stringify(f.sim.s),before);assert.notEqual(f.ui.tool,'gate');assert.equal(f.ui.plan??null,null);
});
test('acquired parcel guidance offers the unified secure-area and gate tools for all markets',()=>{
 for(const market of ['blank','urban','rural']){
  const f=acquired(market),before=world(f),html=growth(f);assert.equal(world(f),before);
  assert.doesNotMatch(html,/previewFirstGate/);assert.match(html,/Still needed to open/);
  assert.match(html,/data-need="secure"[^]*?data-a="goTool" data-v="secure"/);
  assert.match(html,/data-need="gate"[^]*?data-a="goTool" data-v="gate"/);
 }
});
test('the ordinary gate tool can quote multiple rows after a secure area is marked',()=>{
 const f=acquired(),s=f.sim.s,p=s.parcel;f.ui.pickTool('gate');assert.equal(f.ui.plan??null,null);
 const row=p.y1-5,a={x:p.x0,y:p.y0},b={x:p.x1,y:row};s.cash=60000;
 assert.ok(f.sim.dispatch({type:'build',tool:'secure',a,b,f:0}).ok);
 const before=JSON.stringify(s);
 for(const y of [row,p.y1]){
  const q=f.sim.plan(gate(f,20,y));assert.notEqual(q.status,'invalid',q.reasons.join(' '));assert.equal(q.cost,4500);
 }
 assert.equal(JSON.stringify(s),before);
});
test('a gate charges once, creates the unified mask, retains Pause, and reloads',()=>{
 const f=acquired(),s=f.sim.s,cash=s.cash,t=s.t,L=s.parcel.y1;assert.ok(f.sim.dispatch(gate(f,20,L)).ok);
 assert.equal(s.cash,cash-4500);assert.equal(s.t,t);assert.equal(s.speed,0);assert.equal(f.sim.objs('gate').length,1);
 assert.ok(s.orders.some(order=>order.tiles.some(tile=>tile.k==='secure' && tile.i===f.sim.idx(20,L))));
 assert.equal(s.secLine,undefined);
 const re=new Sim(structuredClone(s));assert.deepEqual(re.s.secure,s.secure);assert.equal(re.s.speed,0);
 for(let i=0;i<600;i++) re.step();
 assert.ok(re.s.secure[re.idx(20,L)]);
});
test('a gate may be ordered before the security area, with readiness deferred',()=>{
 const f=acquired(),s=f.sim.s,p=s.parcel;
 const order=f.sim.dispatch({...gate(f,20,p.y1-4),secureBehind:false});
 assert.ok(order.ok,order.msg);
 assert.ok(s.secure.every(v=>!v));
 assert.ok(s.orders.every(o=>o.tiles.every(t=>t.k!=='secure')));
 assert.match(growth(f),/data-need="secure"/);
 assert.equal(f.sim.dispatch({type:'open'}).ok,false);
});
test('an unaffordable gate is refused and does not alter the parcel',()=>{
 const f=acquired();f.sim.s.cash=4499.99;const before=JSON.stringify(f.sim.s),r=f.sim.dispatch(gate(f,20,f.sim.s.parcel.y1));
 assert.equal(r.ok,false);assert.match(r.msg,/cash/i);assert.equal(JSON.stringify(f.sim.s),before);
});
test('after the gate is built only outstanding requirements stay on the list',()=>{
 const f=acquired();assert.ok(f.sim.dispatch(gate(f,20,f.sim.s.parcel.y1)).ok);
 const html=growth(f);assert.doesNotMatch(html,/data-need="gate"/);
 assert.match(html,/data-need="office"[^]*?data-v="office"/);
});
test('frontage (Maple) acquisitions and the source property are unaffected',()=>{
 const f=fixture();assert.ok(f.g.acquire('facility','maple').ok);f.g.company.active=1;f.g.sim=f.g.company.props[1].sim;f.sim=f.g.sim;assert.doesNotMatch(growth(f),/data-need=/);
 const g=fixture();assert.doesNotMatch(growth(g),/data-need=/);
});
console.log(`${n} first-gate guidance groups passed`);
