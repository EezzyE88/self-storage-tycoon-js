// Career development journal. Speculative commands never run on the live Sim.
// Only confirmLivingPhase dispatches a real order and records its actual ID.
import { TOOLS } from './data.js';
import { Sim } from './sim.js';
import { toolUnlocked } from './tutorial.js';
import { unitBuildRecord } from './investmentresults.js';
const MAX=32, HISTORY=12;
const clone=x=>structuredClone(x);
const refuse=msg=>({ok:false,msg});
const tools=new Set(['aisle','walk','loading','parking','canopy','shell1','shell2','hall','doorStd','doorWide','doorAuto','elevator','stairs','light','camera','keypad','hvac','power','water','restroom','fountain','corral',...Object.keys(TOOLS).filter(k=>TOOLS[k].unit)]);
export const livingEligible=sim=>!!sim?.s&&!sim.s.creative&&!sim.s.tut?.on&&!sim.s.lesson&&!sim.s.sb?.instant&&!sim.s.sb?.unlimited;
export const livingTool=(sim,k)=>livingEligible(sim)&&tools.has(k)&&toolUnlocked(sim,k);
export function livingBook(sim,create=false){
 const s=sim.s;
 if(!s.livingPlan&&create&&livingEligible(sim))s.livingPlan={active:0,alternatives:[{commands:[],orders:[],undo:[],redo:[]},{commands:[],orders:[],undo:[],redo:[]}]};
 return s.livingPlan||null;
}
function command(sim,a){
 if(!a||!livingTool(sim,a.tool)||![a.a,a.b].every(p=>Number.isInteger(p?.x)&&Number.isInteger(p?.y)&&sim.inParcel(p.x,p.y)))return null;
 const c={type:'build',tool:a.tool,a:{x:a.a.x,y:a.a.y},b:{x:a.b.x,y:a.b.y},f:Number.isInteger(a.f)?a.f:0};
 if(c.f<0||c.f>=5)return null;
 for(const k of ['rotation','shellFloors'])if(Number.isInteger(a[k]))c[k]=a[k];
 for(const k of ['climate','wideFace','flip','outsideCameras'])if(typeof a[k]==='boolean')c[k]=a[k];
 if(['none','inside','outside','both'].includes(a.lighting))c.lighting=a.lighting;
 if(Array.isArray(a.dir)&&a.dir.length===2&&a.dir.every(Number.isInteger))c.dir=a.dir.slice();
 if(['x','y'].includes(a.axis))c.axis=a.axis;
 if(Array.isArray(a.trace)&&a.trace.length<=6400&&a.trace.every(p=>Number.isInteger(p?.x)&&Number.isInteger(p?.y)&&sim.inParcel(p.x,p.y)))c.trace=a.trace.map(({x,y})=>({x,y}));
 return c;
}
function chosen(sim,alt){const b=livingBook(sim,true);return b?.alternatives[alt??b.active];}
export function chooseLivingAlternative(sim,i){if(!livingEligible(sim)||![0,1].includes(i))return false;livingBook(sim,true).active=i;return true;}
function change(alt,next){alt.undo.push(clone(alt.commands));if(alt.undo.length>HISTORY)alt.undo.shift();alt.commands=next;alt.redo=[];}
export function editLivingPlan(sim,a,index=null){
 if(!livingEligible(sim))return refuse('Planning is not available in this game.');
 const alt=chosen(sim), c=command(sim,a);
 if(!c)return refuse('Choose a supported construction tool and legal location.');
 if(index!==null&&(!Number.isInteger(index)||index<0||index>=alt.commands.length))return refuse('That draft item changed.');
 if(index===null&&alt.commands.length>=MAX)return refuse('Complete a phase or remove a draft component first.');
 const next=clone(alt.commands);if(index===null)next.push(c);else next[index]=c;change(alt,next);return {ok:true};
}
export function removeLivingItem(sim,i){const a=livingEligible(sim)&&chosen(sim);if(!a||!Number.isInteger(i)||i<0||i>=a.commands.length)return false;const n=clone(a.commands);n.splice(i,1);change(a,n);return true;}
export function undoLiving(sim,redo=false){const a=livingEligible(sim)&&chosen(sim);if(!a)return false;const from=redo?a.redo:a.undo,to=redo?a.undo:a.redo;if(!from.length)return false;to.push(clone(a.commands));a.commands=from.pop();return true;}
export function moveLivingItem(sim,i,delta){const a=livingEligible(sim)&&chosen(sim),j=i+delta;if(!a||!Number.isInteger(i)||!Number.isInteger(delta)||i<0||j<0||i>=a.commands.length||j>=a.commands.length)return false;const n=clone(a.commands);[n[i],n[j]]=[n[j],n[i]];change(a,n);return true;}
// Projection uses a disposable normal simulation, not the free-build replay.
// Existing live construction remains pending. Only new hypothetical orders
// complete on the clone. Extra clone cash permits unfunded concepts, never charges live cash.
export function projectLiving(sim,alt=null,exclude=null){
 if(!livingEligible(sim))return null;
 const book=livingBook(sim),source=book?.alternatives[alt??book.active], commands=(source?.commands||[]).filter((_,i)=>i!==exclude);
 const shadow=new Sim(clone(sim.s));delete shadow.s.livingPlan;
 const originalCash=sim.s.cash;shadow.s.cash=Math.max(shadow.s.cash,1e9);
 let cost=0,units=0;const rows=[],items=[],creates=[],ghostUnits=[];
 for(const a0 of commands){
  const a=command(shadow,a0);if(!a){rows.push({ok:false,msg:'Unsupported component'});continue;}
  const r=shadow.plan(a);
  if(r.status==='invalid'){rows.push({ok:false,msg:r.reasons[0]||'Invalid location'});continue;}
  if(r.upgradeStamp)a.upgradeStamp=r.upgradeStamp;
  const result=shadow.dispatch(a);
  if(!result.ok){rows.push({ok:false,msg:result.msg});continue;}
  const order=shadow.s.orders.find(o=>o.id===result.order);
  if(order?.st==='construction')shadow.completeOrder(order);
  const n=(r.creates||[]).filter(o=>o.type==='unit').length;
  const payable=shadow.payable(r,a).total;
  cost+=payable;units+=n;rows.push({ok:true,cost:payable,units:n,label:r.label,status:r.status,warnings:r.warn||[]});
  items.push(...(r.items||[]));creates.push(...(r.creates||[]));ghostUnits.push(...(r.units||[]));
 }
 return {shadow,rows,cost,units,valid:rows.every(r=>r.ok),cashAfter:originalCash-cost,ghost:{status:'valid',proposed:true,items,creates,units:ghostUnits}};
}
// A phase is a single explicit normal order. The projected total is never authority.
export function livingPhaseQuote(sim){
 if(!livingEligible(sim))return null;
 const b=livingBook(sim),a=b?.alternatives[b.active]?.commands[0];if(!a)return null;
 const clean=command(sim,a);if(!clean)return null;
 const p=sim.plan(clean),cost=Number.isFinite(p.cost)?sim.payable(p,clean).total:0;
 return {alt:b.active,command:clean,status:p.status,cost,reason:p.reasons?.[0],label:p.label,stamp:JSON.stringify([b.active,clean,p.status,cost,p.items,p.creates,p.tiles,p.warn]),affordable:sim.s.cash>=cost,available:sim.financialPosition({spend:cost}).available};
}
export function confirmLivingPhase(sim,stamp){
 if(!livingEligible(sim))return refuse('Planning is not available.');
 const q=livingPhaseQuote(sim);if(!q||q.stamp!==stamp)return refuse('The review changed. Check the current quote again.');
 if(q.status!=='valid')return refuse(q.reason||'Complete prerequisites first.');
 if(!q.affordable)return refuse('Not enough cash for this phase.');
 const a=chosen(sim),p=sim.plan(q.command),result=sim.dispatch({...q.command,upgradeStamp:p.upgradeStamp});
 if(!result.ok)return result;
 const o=sim.s.orders.find(o=>o.id===result.order);
 a.orders.push({id:result.order,cost:q.cost,label:q.label,day:sim.day,objects:[...(o?.objs||[])]});
 // Retain all pending orders and the most recent 64 completed/cancelled phases.
 const current=new Set(sim.s.orders.filter(o=>o.st==='construction').map(o=>o.id));
 const older=a.orders.filter(r=>!current.has(r.id)).slice(-64);
 const keep=new Set([...current,...older.map(r=>r.id)]);a.orders=a.orders.filter(r=>keep.has(r.id));
 // A confirmed phase is not reversible by draft history. Normal cancellation remains authoritative.
 a.commands.shift();a.undo=[];a.redo=[];
 return result;
}
export function livingOutcome(sim,alt=null){
 const b=livingBook(sim),a=b?.alternatives[alt??b.active];if(!a)return [];
 return a.orders.map(r=>{
  const o=sim.s.orders.find(o=>o.id===r.id),units=r.objects.map(id=>sim.s.objects[id]).filter(u=>u?.type==='unit');
  const record=unitBuildRecord(sim,r.id);
  return {...r,status:o?.st??'record unavailable',usable:units.filter(u=>u.cstate==='operating'&&!u.blocked).length,leased:units.filter(u=>u.lease!=null).length,units:units.length,rent:record?.rent??null};
 });
}
