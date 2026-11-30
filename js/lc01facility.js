import { Sim } from './sim.js';
import { G } from './data.js';
import { restoreOpeningLine } from './securityline.js';
import { facilityGeometry } from './lc01geometry.js';

// Retain the seeded business and its IDs while replacing the opening parcel.
// Called only at creation. Save loading never calls this function.
const key=u=>[u.f,u.access,u.env,u.size].join(':');
const staticConfig=['cond','commercial','lease','vacatedAt','overlock','name','num'];
export function redevelopFacility(stock,id){
 const prototype=facilityGeometry[id];
 if(!prototype)return stock;
 if(stock.s.W!==prototype.W||stock.s.H!==prototype.H)throw new Error(id+' parcel dimensions do not match');
 const model=structuredClone(stock.s);
 model.lc01=id;
 const objects=Object.values(prototype.objects);
 const idMap=new Map();
 const originals=stock.objs('unit');
 const replacements=objects.filter(o=>o.type==='unit');
 const used=new Set();
 for(const old of originals){
  const fresh=replacements.find(u=>!used.has(u.id)&&key(u)===key(old));
  if(!fresh)throw new Error(id+' opening unit mix does not match');
  used.add(fresh.id);
  idMap.set(fresh.id,old.id);
 }
 if(used.size!==replacements.length)throw new Error(id+' contains unexpected opening units');
 for(const type of ['gate','office','shell','door','elevator','stairs','power','hvac','light','camera','corral']){
  const old=stock.objs(type), fresh=objects.filter(o=>o.type===type);
  fresh.forEach((obj,i)=>idMap.set(obj.id,old[i]?.id??model.nextId++));
 }
 const objs={};
 for(const obj of Object.values(prototype.objects)){
  const copy={...obj,id:idMap.get(obj.id)??model.nextId++};
  const old=model.objects[copy.id];
  if(old)for(const attr of staticConfig)if(attr in old)copy[attr]=old[attr];
  if(copy.serves!=null)copy.serves=idMap.get(copy.serves);
  delete copy.order;
  objs[copy.id]=copy;
 }
 model.objects=objs;
 model.ground=[...prototype.ground];
 model.hall=structuredClone(prototype.hall);
 restoreOpeningLine(model,prototype.boundaryRow);
 delete model.layout;
 delete model.mirror;
 delete model.gateAccess;
 model.orders=[];
 model.agents=[];
 model.vehicles=[];
 model.dirt=model.hall.map(h=>h.map(()=>0));
 model.carts=model.carts.flatMap(cart=>{
  const c=objs[cart.corral??cart.home];
  return c?[{...cart,x:c.x,y:c.y}]:[];
 });
 model.tasks=model.tasks.filter(t=>!t.obj||objs[t.obj]);
 for(const t of model.tasks){
  const o=objs[t.obj]; if(o)Object.assign(t,{x:o.x,y:o.y,f:o.f||0});
 }
 if(id==='turnaround'){
  for(let i=0;i<model.ground.length;i++)if([G.LOADING,G.CONCRETE].includes(model.ground[i]))model.dirt[0][i]=0.65;
  for(let i=0;i<model.hall[0].length;i++)if(model.hall[0][i])model.dirt[0][i]=0.55;
 }
 if(id==='comeback'){
  model.scenario.site='cedar-creek-lc01';
  model.scenario.targets.forEach((t,k)=>{
   const u=objs[t.id];
   Object.assign(t,{x:u.x,y:u.y,w:u.w,h:u.h,dir:u.dir});
   if([1,4].includes(k))for(const {x,y} of stock.unitFront(u))model.ground[y*model.W+x]=G.GRASS;
  });
 }
 const sim=new Sim(model);
 for(const st of sim.s.staff)sim.spawnStaffAgent(st);
 return sim;
}
