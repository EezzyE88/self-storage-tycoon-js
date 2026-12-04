// MI R2 corrections: the panels' visible section menu was retired (the named view switcher is the only visible
// navigation). These checks carry the old section-menu stability guarantees over to the view switcher: refreshes keep the
// chosen view and scroll, the expanded-panel hold and manual Pause behave exactly as before, request holds are respected,
// navigation and resets discard transient view state, and nothing transient reaches a save. Real panel rendering and
// handlers over a stubbed DOM; not physical Safari.
import assert from 'node:assert/strict';
import {UI} from '../../js/ui.js';
import {makeMaple} from '../../js/maple.js';
import {Sim} from '../../js/sim.js';
let n=0;const test=(name,fn)=>{fn();n++;console.log('PASS '+name);};
function fixture(tab='growth',speed=4){
 const sim=makeMaple(32);sim.s.tut={on:false,done:true,flags:{}};sim.s.speed=speed;
 const ui=Object.create(UI.prototype);let html='',writes=0;
 const headings=['Growth Readiness','Operator career','Customer experience','Lessons','Acquisitions','New-tenant rents','Collections','Work queue','Staff'].map(label=>({dataset:{section:label},getBoundingClientRect:()=>({top:180}),closest:()=>null}));
 const body={scrollTop:53,querySelectorAll:()=>headings,querySelector:()=>null,getBoundingClientRect:()=>({top:100})};
 const box={querySelector(s){if(s==='.body')return body;return null;},querySelectorAll:()=>[]};
 Object.defineProperty(box,'innerHTML',{get:()=>html,set:v=>{html=v;writes++;box.firstChild=v?{classList:{add(){}}}:null;}});
 ui.g={sim,company:null,audio:{unlock(){},play(){}},rend:{view:0,setSelection(){},setView(){},setOverlay(){},setPreview(){}}};
 ui.tab=tab;ui.sel=null;ui.sheetTall=true;ui.$=()=>box;ui.root={querySelector:()=>null,querySelectorAll:()=>[]};ui.sfx=()=>{};ui.syncFeedbackProperty=()=>{};ui.syncFloorUi=()=>{};
 ui.renderSheet(true);body.scrollTop=53;
 const click=(a,v)=>ui.onClick({target:{closest:()=>({dataset:{a,v}})}});
 return {ui,sim,box,body,click,writes:()=>writes};
}
const shown=(f)=>/class="on" aria-selected="true">([^<]+)/.exec(f.box.innerHTML)?.[1];
test('background refreshes keep the chosen view and the scroll position under the expanded-panel hold (prior 4x)',()=>{
 const f=fixture();f.click('panelView','Progress');f.body.scrollTop=53;assert.equal(f.sim.s.speed,0);
 for(let i=0;i<120;i++){f.sim.s.cash+=200;f.sim.s.milestones.first_repair=i;f.ui.renderSheet(i%2===0);}
 assert.equal(shown(f),'Progress');assert.equal(f.body.scrollTop,53);assert.equal(f.ui.popupResume,4);
});
test('all three panels show every named view and no section menu, selector or shortcut row',()=>{
 for(const [tab,views] of [['growth',['Next step','Progress','Portfolio']],['business',['Money','Tenants','Prices','Performance']],['operate',['Today','Team','Property']]]){const f=fixture(tab);
  for(const v of views)assert.match(f.box.innerHTML,new RegExp(`role="tab" data-a="panelView" data-v="${v}"`));
  assert.doesNotMatch(f.box.innerHTML,/data-section-menu|data-section-picker|section-shortcuts|sectionMenuClose/);}
});
test('choosing a view selects it, records its first section, and stays selected through refresh',()=>{
 const f=fixture('business');f.click('panelView','Tenants');assert.equal(f.ui.panelViews.business,'Tenants');assert.equal(f.sim.s.speed,0);
 f.sim.s.cash++;f.ui.renderSheet(true);assert.equal(shown(f),'Tenants');assert.match(f.box.innerHTML,/data-view="Tenants">/);assert.match(f.box.innerHTML,/data-view="Money" hidden>/);
});
test('repeated taps on the chosen view keep it; closing the panel restores the prior speed',()=>{
 const f=fixture();for(let i=0;i<10;i++)f.click('panelView','Progress');assert.equal(f.ui.panelViews.growth,'Progress');assert.equal(f.sim.s.speed,0);f.ui.setTab(null);assert.equal(f.sim.s.speed,4);
});
test('manual Pause survives view switching and panel closure',()=>{
 for(const speed of [0,4]){const f=fixture('growth',speed);f.click('panelView','Portfolio');f.ui.requestSpeed(0);f.click('panelView','Next step');f.ui.setTab(null);assert.equal(f.sim.s.speed,0);}
});
test('a legitimate request hold is not released by switching views',()=>{
 const f=fixture();f.ui.pauseForPopup('requests');f.click('panelView','Progress');f.ui.resumePopup('requests');assert.equal(f.sim.s.speed,0);f.ui.setTab(null);assert.equal(f.sim.s.speed,4);
});
test('explicit panel navigation and property reset discard transient view and attention state',()=>{
 const f=fixture();f.click('panelView','Progress');f.click('attnAll');f.ui.setTab('business',true);assert.equal(f.ui.attnList,null);assert.equal(f.ui.sectionChoice,null);
 f.ui.resetSession(0);assert.deepEqual(f.ui.panelViews,{});assert.equal(f.ui.sectionChoice,null);assert.equal(f.ui.attnList,null);
});
test('Back to map releases the expanded panel hold',()=>{
 const f=fixture();f.click('panelView','Progress');f.ui.swipedAt=-1000;f.click('sheetGrow');assert.equal(f.ui.sheetTall,false);assert.equal(f.sim.s.speed,4);
});
test('save/reload contains no transient view, section or attention fields and preserves policies',()=>{
 const f=fixture();const policies=JSON.stringify(f.sim.s.policies);f.click('panelView','Progress');f.click('attnAll');const saved=JSON.stringify(f.sim.s);const reload=new Sim(JSON.parse(saved));
 assert.equal(JSON.stringify(reload.s.policies),policies);for(const k of ['sectionMenuKey','sectionChoice','panelViews','attnList','attnDismissed'])assert.equal(reload.s[k],undefined,k);
});
console.log(n+' stable view-switch checks passed (DOM fixture, not physical Safari)');
