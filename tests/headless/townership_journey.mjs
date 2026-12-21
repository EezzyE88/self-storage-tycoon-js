import assert from 'node:assert/strict';
import {catalogueStarter} from '../../js/fo1catalogue.js';
import {Sim} from '../../js/sim.js';
import {UI} from '../../js/ui.js';
const sim=catalogueStarter({kind:'business',start:'starter',cash:60000});
sim.joinCompany();sim.ensure();
const s=sim.s,u=s.objects[26],old=sim.objs('corral')[0].id;
const build=(x,y)=>{const r=sim.dispatch({type:'build',tool:'corral',a:{x,y},b:{x,y},f:0});assert(r.ok,r.msg);return sim.objs('corral').find(c=>c.x===x&&c.y===y);};
const shortcut=build(20,13),nearCar=build(21,16);
assert(shortcut&&nearCar);
for(let i=0;i<180;i++){sim.step();sim.events.length=0;}
for(const c of [shortcut,nearCar]){assert.equal(c.cstate,'operating');assert(sim.dispatch({type:'buyCarts',corral:c.id,n:2}).ok);}
s.speed=0;s.weather='rain';
function shopper(){return {id:sim.id(),kind:'cust',unit:u.id,vt:'bigaccess',f:0,x:21.5,y:15.5,needCart:true,exp:{walk:0,cart:0,dirt:0,dirtN:0,door:0,elev:0}};}
const ag=shopper();
const direct=sim.pedPath(sim.idx(21,15),sim.idx(21,16));assert.equal(direct.length,2);
sim.afterPark(ag,u);assert.equal(ag.corral,shortcut.id);assert.equal(ag.st,'toCorral');
const init=JSON.stringify(s.carts);
const stock=UI.prototype.cartStation.call({sim},shortcut);assert.equal(stock.ready,2);assert.equal(stock.total,2);assert.equal(JSON.stringify(s.carts),init);
s.agents.push(ag);
assert.equal(UI.prototype.cartStation.call({sim},shortcut).arriving,1);
const saved=new Sim(JSON.parse(JSON.stringify(s)));saved.ensure();
const loaded=saved.s.agents.find(a=>a.id===ag.id);assert.equal(loaded.corral,shortcut.id);assert.deepEqual(loaded.path,ag.path);assert.equal(saved.s.speed,0);
for(let i=0;i<120&&ag.st==='toCorral';i++){s.t++;sim.updateCustomer(ag);}
assert.equal(ag.st,'walk');assert(ag.cart);
const picked=sim.cartById(ag.cart);assert.equal(picked.home,shortcut.id);
for(let i=0;i<120&&ag.st==='walk';i++){s.t++;sim.updateCustomer(ag);}
assert.equal(ag.st,'atunit');assert.equal(UI.prototype.cartStation.call({sim},shortcut).inuse,1);
ag.escortCart=true;sim.returnVisitCart(ag);assert.equal(ag.st,'retCart');assert.equal(ag.corral,shortcut.id);
for(let i=0;i<160&&ag.st==='retCart';i++){s.t++;sim.updateCustomer(ag);}
assert.equal(picked.st,'corral');assert.equal(picked.corral,shortcut.id);assert.equal(picked.home,shortcut.id);
console.log('PASS built stations, actual cart pickup, unit visit, home return and paused reload');
const alt=shopper();Object.assign(alt,{x:shortcut.x+.5,y:shortcut.y+.5,st:'waitCart',corral:shortcut.id});
for(const c of sim.cartsAt(shortcut.id))c.cond=.1;
alt.exp.cart=1;sim.updateCustomer(alt);assert.equal(alt.st,'toCorral');assert.notEqual(alt.corral,shortcut.id);assert.equal(alt.cartRerouted,true);assert.equal(alt.exp.cart,2);
assert(alt.path.length<=11);
console.log('PASS one bounded stocked alternative when arrival stock is exhausted');
assert(sim.dispatch({type:'hire',role:'porter'}).ok);
const worker=s.agents.find(a=>a.role==='porter');Object.assign(worker,{hidden:false,st:'idle',x:20.5,y:13.5,f:0});
const c1=s.carts.find(c=>c.home===old),c2=s.carts.find(c=>c.home===shortcut.id);
function task(c,x,y,age,pri){Object.assign(c,{st:'stranded',corral:null,f:0,x:x+.5,y:y+.5,since:s.t-60,cond:1});return {id:sim.id(),type:'carts',need:'carts',cart:c.id,phase:1,work:20,created:s.t-age,pri};}
function check(age,pri,expected){
 const far=task(c1,25,17,age,pri),near=task(c2,20,14,0,0);s.tasks=[far,near];let picked;
 const start=sim.startTask;sim.startTask=(_,t)=>{picked=t.cart;return true;};
 try{assert(sim.pickTask(worker));assert.equal(picked,expected.id);}finally{sim.startTask=start;}
}
check(10,0,c2);check(21,0,c1);check(10,1,c1);
assert.equal(UI.prototype.cartStation.call({sim},shortcut).recovery,2);
console.log('PASS comparable nearby staff recovery preference preserves older and urgent work');
s.tasks=[];
const far=sim.addTask({...task(c1,25,17,10,0),obj:'cart'+c1.id});
const near=sim.addTask({...task(c2,20,14,0,0),obj:'cart'+c2.id});
const beforeCash=s.cash;
assert(sim.pickTask(worker));assert.equal(worker.task,near.id);
for(let i=0;i<400&&s.tasks.some(t=>t.id===near.id);i++){s.t++;sim.updateStaff(worker);}
assert(!s.tasks.some(t=>t.id===near.id));assert.equal(c2.st,'corral');assert.equal(c2.corral,shortcut.id);assert.equal(c2.home,shortcut.id);assert.equal(s.cash,beforeCash);assert(s.tasks.some(t=>t.id===far.id));
console.log('PASS actual porter walks, retrieves and returns selected cart without changing cash or home');
