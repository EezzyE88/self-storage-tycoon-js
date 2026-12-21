import assert from 'node:assert/strict';
import {catalogueStarter} from '../../js/fo1catalogue.js';
import {livingBook,editLivingPlan,relocateLivingItem,projectLiving,undoLiving,chooseLivingAlternative} from '../../js/livingplan.js';
import {UI} from '../../js/ui.js';
import {existingBankRow} from '../../js/flow.js';
const sim=catalogueStarter({kind:'business',start:'starter',cash:60000});sim.joinCompany();sim.s.speed=0;
const original=()=>{const s=structuredClone(sim.s);delete s.livingPlan;return JSON.stringify(s)};
const pre=original(),row=existingBankRow(sim,{x:13,y:4},'10x10',2);assert(row);
assert(editLivingPlan(sim,row).ok);
const book=livingBook(sim),a=book.alternatives[0];
const canonical=structuredClone(a.commands[0]);
assert(projectLiving(sim).rows[0].cells.length>0);
assert(relocateLivingItem(sim,0,canonical.a.x+2,canonical.a.y+1,true).ok);
assert.equal(a.commands.length,2);assert.deepEqual(a.commands[0],canonical);
assert.equal(a.commands[1].b.x,canonical.b.x+2);assert.equal(a.commands[1].b.y,canonical.b.y+1);
assert(undoLiving(sim));assert.deepEqual(a.commands,[canonical]);
assert(relocateLivingItem(sim,0,canonical.a.x+1,canonical.a.y).ok);
assert.equal(a.commands[0].a.x,canonical.a.x+1);
assert(!relocateLivingItem(sim,0,-1,-1).ok);
assert(undoLiving(sim));assert.deepEqual(a.commands,[canonical]);
assert(chooseLivingAlternative(sim,1));assert.equal(book.alternatives[1].commands.length,0);
const trace={tool:'walk',a:{x:10,y:10},b:{x:12,y:11},f:0,trace:[{x:10,y:10},{x:11,y:10},{x:11,y:11},{x:12,y:11}]};
assert(editLivingPlan(sim,trace).ok);
assert(relocateLivingItem(sim,0,13,12).ok);assert.deepEqual(book.alternatives[1].commands[0].trace,trace.trace.map(c=>({x:c.x+3,y:c.y+2})));
assert.deepEqual(a.commands,[canonical]);
assert.equal(original(),pre);
console.log('PASS spatial copy and move preserve whole geometry, boundaries, alternative isolation, undo and ordinary live state');

// Endpoints can remain inside while a bent trace crosses the parcel boundary.
const edge=Array.from({length:sim.s.W},(_,x)=>x).find(x=>sim.inParcel(x,10));
const bend={tool:'walk',f:0,a:{x:edge+2,y:10},b:{x:edge+3,y:10},trace:[{x:edge+2,y:10},{x:edge+1,y:10},{x:edge+1,y:11},{x:edge+2,y:11},{x:edge+3,y:11},{x:edge+3,y:10}]};
assert(editLivingPlan(sim,bend).ok);
const saved=structuredClone(book.alternatives[1]);
for(const copy of [false,true]){
 const moved=relocateLivingItem(sim,1,edge,10,copy);
 assert(!moved.ok);assert.match(moved.msg,/Every tile/);
 assert.deepEqual(book.alternatives[1],saved);
}
assert(!editLivingPlan(sim,{...bend,trace:[...bend.trace,{x:edge-1,y:10}]}).ok);
assert.deepEqual(book.alternatives[1],saved);
assert.equal(original(),pre);
console.log('PASS partly out-of-parcel bent trace refuses move and copy without altering original or history');

const ui={sim,isLiving:()=>true,livingSelected:1,livingSpatialMode:'move',livingPage:'map',tool:null,toolFloor:()=>0,livingProjection:()=>projectLiving(sim),renderSheet:()=>{},toast:()=>assert.fail('Hidden toast is not sufficient feedback')};
assert(UI.prototype.livingMapTap.call(ui,{x:edge,y:10}));
assert.match(UI.prototype.livingHtml.call(ui),/role="status">Every tile of the component must stay inside the parcel. Choose another tile or cancel./);
assert.deepEqual(book.alternatives[1],saved);
ui.livingSpatialMode='copy';
assert(UI.prototype.livingMapTap.call(ui,{x:edge,y:10}));
assert.match(UI.prototype.livingHtml.call(ui),/role="status">Every tile/);
ui.livingPage='orders';ui.livingFeedback={index:1,message:'Every tile of the component must stay inside the parcel.'};
assert.match(UI.prototype.livingHtml.call(ui),/role="status">Every tile/);
assert.equal(original(),pre);
console.log('PASS planner renders boundary refusal in context without hidden toast or simulation mutation');
