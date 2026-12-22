// Career development journal. Speculative commands never run on the live Sim.
// Only confirmLivingPhase dispatches a real order and records its actual ID.
import { TOOLS, SIZES } from './data.js';
import { Sim } from './sim.js';
import { toolUnlocked } from './tutorial.js';
import { unitBuildRecord } from './investmentresults.js';
import { CEDAR_TARGETS } from './cedarcreek.js';
export const RENOVATION_RENT_PCT = 4;
const MAX=32, HISTORY=12, PHASE_MAX=8;
export const LIVING_FINISHES={classic:'Classic',slate:'Slate',sage:'Sage'};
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
 if (a?.type === 'renovate') return a; // renovation commands are pre-validated
 if(!a||!livingTool(sim,a.tool)||![a.a,a.b].every(p=>Number.isInteger(p?.x)&&Number.isInteger(p?.y)&&sim.inParcel(p.x,p.y)))return null;
 const c={type:'build',tool:a.tool,a:{x:a.a.x,y:a.a.y},b:{x:a.b.x,y:a.b.y},f:Number.isInteger(a.f)?a.f:0};
 if(c.f<0||c.f>=5)return null;
 for(const k of ['rotation','shellFloors'])if(Number.isInteger(a[k]))c[k]=a[k];
 for(const k of ['climate','wideFace','flip','outsideCameras'])if(typeof a[k]==='boolean')c[k]=a[k];
 if(['none','inside','outside','both'].includes(a.lighting))c.lighting=a.lighting;
 if(Array.isArray(a.dir)&&a.dir.length===2&&a.dir.every(Number.isInteger))c.dir=a.dir.slice();
 if(['x','y'].includes(a.axis))c.axis=a.axis;
 // A traced component is indivisible: never silently turn a partly out-of-bounds
 // trace into the endpoint rectangle when moving, copying, editing or projecting.
 if(a.trace!=null){
  if(!Array.isArray(a.trace)||a.trace.length>6400||!a.trace.every(p=>Number.isInteger(p?.x)&&Number.isInteger(p?.y)&&sim.inParcel(p.x,p.y)))return null;
  c.trace=a.trace.map(({x,y})=>({x,y}));
 }
 return c;
}
// Selective renovation: restore wear and/or refurbish finish on chosen operating vacant units.
// Cost scales with current wear. Refurbished units earn a modest +4% market value and leasing appeal lift,
// while preventing no-op repeat charges on already-current 100% units with the same finish.
export function renovationUnitCost(u) {
 return Math.round(120 + 220 * (1 - (u?.cond ?? 0.75)));
}
export function renovationCanApply(u, finish = null) {
 if (!u || u.type !== 'unit' || u.cstate !== 'operating' || u.lease) return false;
 const condBefore = Math.round((u.cond ?? 0.75) * 100);
 const condAfter = Math.round(Math.min(1, (u.cond ?? 0.7) + 0.18) * 100);
 const condGain = Math.max(0, condAfter - condBefore);
 const finishChange = !u.renovated || (finish != null && u.livingFinish !== finish);
 return condGain > 0 || finishChange;
}
export function renovationEligibleUnits(sim, finish = null) {
 if (!livingEligible(sim)) return [];
 return Object.values(sim.s.objects || {})
  .filter(u => renovationCanApply(u, finish))
  .sort((a, b) => String(a.num ?? a.id).localeCompare(String(b.num ?? b.id), undefined, { numeric: true }));
}
export function renovationCompletedUnits(sim, finish = 'classic') {
 if (!livingEligible(sim)) return [];
 return Object.values(sim.s.objects || {})
  .filter(u => u?.type === 'unit' && u.cstate === 'operating' && !u.lease && !renovationCanApply(u, finish))
  .sort((a, b) => String(a.num ?? a.id).localeCompare(String(b.num ?? b.id), undefined, { numeric: true }));
}
export function renovationUnitInfo(sim, u, finish = 'classic') {
 const condBefore = Math.round((u?.cond ?? 0.75) * 100);
 const condAfter = Math.round(Math.min(1, (u?.cond ?? 0.7) + 0.18) * 100);
 const condGain = Math.max(0, condAfter - condBefore);
 const cost = renovationUnitCost(u);
 const marketBefore = Math.round(sim.marketRent(u));
 const marketAfter = Math.round(sim.marketRent({ ...u, renovated: true, livingFinish: finish }));
 const rentUpside = Math.max(0, marketAfter - marketBefore);
 const askBefore = sim.askFor(u);
 const askAfter = sim.askFor({ ...u, renovated: true, livingFinish: finish });
 const askUpside = Math.max(0, askAfter - askBefore);
 const mr = (sim.s.tasks || []).find(t => t.type === 'makeready' && t.obj === u.id);
 const prepHours = mr ? sim.taskHours(mr) : 0;
 let drivewayBlocked = false, drivewayCost = null, drivewayBuilding = false;
 const sc = sim.s.scenario;
 if (sc?.v === 2 && Array.isArray(sc.targets) && u.missing?.length) {
  const k = sc.targets.findIndex(t => t && (t.id === u.id || (Array.isArray(t.ids) && t.ids.includes(u.id))));
  const cells = k >= 0 ? CEDAR_TARGETS[k]?.apron : null;
  if (cells?.length) {
   drivewayBlocked = true;
   const xs = cells.map(c => c[0]), y = cells[0][1];
   const a = { x: Math.min(...xs), y }, b = { x: Math.max(...xs), y };
   drivewayBuilding = (sim.s.orders || []).some(o => o.st === 'construction' && o.cells?.some(c => (c.f || 0) === 0 && cells.some(([x, yy]) => c.x === x && c.y === yy)));
   if (!drivewayBuilding) {
    const plan = sim.plan({ tool: 'aisle', a, b, f: 0 });
    if (plan?.status === 'valid') drivewayCost = plan.cost;
   }
  }
 }
 if (!drivewayBlocked && u.blocked) drivewayBlocked = true;
 const currentFinish = u.renovated && u.livingFinish ? (LIVING_FINISHES[u.livingFinish] || u.livingFinish) : null;
 const kind = condGain > 0 ? 'restore' : (u.renovated && u.livingFinish !== finish ? 'restyle' : 'refurbish');
 return { condBefore, condAfter, condGain, cost, marketBefore, marketAfter, rentUpside, askBefore, askAfter, askUpside, prepHours, drivewayBlocked, drivewayCost, drivewayBuilding, currentFinish, kind };
}
export function renovationProjection(sim, unitIds, finish = 'classic') {
 if (!livingEligible(sim) || !Array.isArray(unitIds) || !unitIds.length) {
  return { count: 0, cost: 0, monthlyLift: 0, paybackMonths: null, condLiftedCount: 0, minCondBefore: null, maxCondAfter: null, restyleOnly: false, prepCount: 0, prepHoursTotal: 0, drivewayCount: 0, drivewayCostTotal: 0, needsPreLeaseWork: false, units: [], cashAfter: sim?.s?.cash ?? 0, availableAfter: sim?.financialPosition ? sim.financialPosition({ spend: 0 }).available : 0 };
 }
 const seen = new Set();
 const items = [];
 for (const rawId of unitIds) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || seen.has(id)) continue;
  seen.add(id);
  const u = sim.s.objects?.[id];
  if (!u || !renovationCanApply(u, finish)) continue;
  items.push({ id: u.id, num: u.num ?? u.id, size: u.size, info: renovationUnitInfo(sim, u, finish) });
 }
 const cost = items.reduce((s, x) => s + x.info.cost, 0);
 const monthlyLift = items.reduce((s, x) => s + x.info.askUpside, 0);
 const paybackMonths = monthlyLift > 0 ? Math.ceil(cost / monthlyLift) : null;
 const condItems = items.filter(x => x.info.condGain > 0);
 const condLiftedCount = condItems.length;
 const minCondBefore = condLiftedCount ? Math.min(...condItems.map(x => x.info.condBefore)) : null;
 const maxCondAfter = condLiftedCount ? Math.max(...condItems.map(x => x.info.condAfter)) : null;
 const restyleOnly = items.length > 0 && monthlyLift === 0 && condLiftedCount === 0;
 const prepCount = items.filter(x => x.info.prepHours > 0).length;
 const prepHoursTotal = items.reduce((s, x) => s + (x.info.prepHours || 0), 0);
 const drivewayCount = items.filter(x => x.info.drivewayBlocked && !x.info.drivewayBuilding).length;
 const drivewayCostTotal = items.reduce((s, x) => s + (x.info.drivewayBlocked && !x.info.drivewayBuilding && x.info.drivewayCost != null ? x.info.drivewayCost : 0), 0);
 const needsPreLeaseWork = prepCount > 0 || drivewayCount > 0;
 const pos = sim.financialPosition ? sim.financialPosition({ spend: cost }) : { available: (sim.s.cash || 0) - cost };
 return { count: items.length, cost, monthlyLift, paybackMonths, condLiftedCount, minCondBefore, maxCondAfter, restyleOnly, prepCount, prepHoursTotal, drivewayCount, drivewayCostTotal, needsPreLeaseWork, units: items, cashAfter: (sim.s.cash || 0) - cost, availableAfter: pos.available };
}
export function renovationFollowUp(sim, unitIds) {
 if (!sim?.s?.objects || !Array.isArray(unitIds) || !unitIds.length) return null;
 const units = unitIds.map(id => sim.s.objects[Number(id)]).filter(u => u?.type === 'unit');
 if (!units.length) return null;
 const inspected = units.map(u => ({ u, info: renovationUnitInfo(sim, u, u.livingFinish || 'classic') }));
 const needsWork = inspected.find(x => x.info.prepHours > 0 || (x.info.drivewayBlocked && !x.info.drivewayBuilding)) || inspected[0];
 const { u, info } = needsWork;
 const num = String(u.num ?? u.id);
 const single = units.length === 1;
 if (info.prepHours > 0) {
  return {
   unitId: u.id, unitNum: num, kind: 'prep',
   label: single ? 'Locate & prep (' + info.prepHours + 'h)' : 'Locate Unit ' + num + ' · Prep (' + info.prepHours + 'h)',
   hint: info.drivewayBlocked && !info.drivewayBuilding
    ? 'Unit ' + num + ' still needs ' + info.prepHours + 'h prep' + (info.drivewayCost != null ? ' and $' + info.drivewayCost + ' driveway repair' : ' and driveway access') + ' before leasing.'
    : 'Unit ' + num + ' still needs ' + info.prepHours + 'h preparation before leasing.'
  };
 }
 if (info.drivewayBlocked && !info.drivewayBuilding) {
  const costTag = info.drivewayCost != null ? ' ($' + info.drivewayCost + ')' : '';
  return {
   unitId: u.id, unitNum: num, kind: 'driveway',
   label: single ? 'Locate & fix driveway' + costTag : 'Locate Unit ' + num + ' · Driveway' + costTag,
   hint: 'Unit ' + num + ' needs driveway access' + costTag + ' before tenants can lease it.'
  };
 }
 return {
  unitId: u.id, unitNum: num, kind: 'locate',
  label: 'Locate Unit ' + num,
  hint: 'Inspect Unit ' + num + ' on the yard.'
 };
}
export function renovationCommand(sim, unitIds, finish) {
 if (!livingEligible(sim) || !Array.isArray(unitIds) || !unitIds.length || !Object.hasOwn(LIVING_FINISHES, finish)) return null;
 const ids = [...new Set(unitIds.map(Number).filter(Number.isInteger))];
 if (!ids.length || ids.length !== unitIds.length) return null;
 const units = ids.map(id => sim.s.objects[id]).filter(u => renovationCanApply(u, finish));
 if (units.length !== ids.length) return null;
 // Cost scales with wear: more worn units cost more to restore.
 const cost = units.reduce((s, u) => s + renovationUnitCost(u), 0);
 return { type: 'renovate', tool: 'renovate', units: ids, finish, cost, a: {x: units[0].x, y: units[0].y}, b: {x: units[0].x, y: units[0].y}, f: units[0].f || 0 };
}
export function setLivingIdentity(sim,name,finish){
 if(!livingEligible(sim)||!Object.hasOwn(LIVING_FINISHES,finish))return false;
 const a=chosen(sim);a.name=String(name||'').trim().slice(0,24);a.finish=finish;return true;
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
// Move the entire draft geometry, including every point of a traced road.
export function relocateLivingItem(sim,i,x,y,copy=false){
 if(!livingEligible(sim)||!Number.isInteger(i)||!Number.isInteger(x)||!Number.isInteger(y))return refuse("Choose a draft and destination.");
 const a=chosen(sim),c=a.commands[i];if(!c)return refuse("Draft component changed.");
 const dx=x-c.a.x,dy=y-c.a.y;
 if(!copy&&!dx&&!dy)return {ok:true};
 const shift=p=>({x:p.x+dx,y:p.y+dy});
 const moved={...c,a:shift(c.a),b:shift(c.b),...(c.trace?{trace:c.trace.map(shift)}:{})};
 if(![moved.a,moved.b,...(moved.trace||[])].every(p=>sim.inParcel(p.x,p.y)))return refuse('Every tile of the component must stay inside the parcel.');
 return editLivingPlan(sim,moved,copy?null:i);
}
export function translateLivingItem(sim,i,dx,dy){
 if(!livingEligible(sim)||!Number.isInteger(i)||!Number.isInteger(dx)||!Number.isInteger(dy)||Math.abs(dx)+Math.abs(dy)!==1)return refuse('Choose a direction.');
 const a=chosen(sim),c=a.commands[i];if(!c)return refuse('Draft component changed.');
 return relocateLivingItem(sim,i,c.a.x+dx,c.a.y+dy);
}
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
 let cost=0,units=0;const rows=[],items=[],creates=[],ghostUnits=[],unitIds=[];
 for(const a0 of commands){
  const a=command(shadow,a0);if(!a){rows.push({ok:false,msg:'Unsupported component'});continue;}
  if (a.type === 'renovate') {
   const validReno = renovationCommand(shadow, a.units, a.finish);
   if (!validReno) { rows.push({ok:false,msg:'Selected units must still be vacant and need restoration or a finish upgrade.'}); continue; }
   rows.push({ok:true,cost:validReno.cost,units:0,label:'Finish renovation',status:'valid',warnings:[],cells:[]});
   cost += validReno.cost;
   continue;
  }
  const r=shadow.plan(a);
  if(r.status==='invalid'){rows.push({ok:false,msg:r.reasons[0]||'Invalid location',cells:r.items||[]});items.push(...(r.items||[]).map(i=>({...i,ok:false})));continue;}
  if(r.upgradeStamp)a.upgradeStamp=r.upgradeStamp;
  const result=shadow.dispatch(a);
  if(!result.ok){rows.push({ok:false,msg:result.msg});continue;}
  const order=shadow.s.orders.find(o=>o.id===result.order);
  if(order?.st==='construction')shadow.completeOrder(order);
  unitIds.push(...(order?.objs||[]).filter(id=>shadow.s.objects[id]?.type==='unit'));
  const n=(r.creates||[]).filter(o=>o.type==='unit').length;
  const payable=order?.cost??shadow.payable(r,a).total;
  cost+=payable;units+=n;rows.push({ok:true,cost:payable,units:n,label:r.label,status:r.status,warnings:r.warn||[],cells:r.items||[]});
  items.push(...(r.items||[]));creates.push(...(r.creates||[]));ghostUnits.push(...(r.units||[]));
 }
 shadow.ensure();
 const planned=unitIds.map(id=>shadow.s.objects[id]).filter(Boolean),mix={};
 let sqft=0,ready=0,covered=0,freightTotal=0,freightCount=0;
 for(const u of planned){
  const key=u.size+(u.env==='climate'?' climate':' standard');mix[key]=(mix[key]||0)+1;
  sqft+=SIZES[u.size]?.sqft||0;
  if(!u.missing?.length)ready++;
  if(shadow.D.courtUnits?.has(u.id))covered++;
  if(u.access==='interior'&&!u.missing?.some(m=>/route|access|elevator/i.test(m))){
   const f=u.f||0,front=shadow.unitFront(u).find(c=>shadow.s.hall[f][shadow.idx(c.x,c.y)]===1);
   if(front&&shadow.D.dAccess.has(shadow.node(f,front.x,front.y))){freightCount++;freightTotal+=u.dist;}
  }
 }
 const cells=new Set(items.filter(i=>!i.skip).map(i=>i.f+':'+i.x+','+i.y));
 const finish = source?.finish || 'classic';
 const metrics={sqft,mix,ready,covered,siteCovered:shadow.D.courtUnits?.size||0,freightCount,freightAverage:freightCount?Math.round(freightTotal*10/freightCount)/10:null,cells:cells.size,power:shadow.D.power?{demand:shadow.D.power.demand,capacity:shadow.D.power.cap}:null,finish};
 return {shadow,rows,cost,units,metrics,valid:rows.every(r=>r.ok),cashAfter:originalCash-cost,ghost:{status:'valid',proposed:true,items,creates,units:ghostUnits}};
}
// Quote a contiguous prefix of ordinary orders, using pending rather than
// magically completed prerequisites. Default is one; a player may review up to eight.
function quoteOne(sim,clean){
 if (clean?.type === 'renovate') {
  const fresh = renovationCommand(sim, clean.units, clean.finish);
  const count = clean.units?.length || 0;
  const label = 'Finish renovation · ' + count + (count === 1 ? ' unit' : ' units');
  if (!fresh) return {command:clean,status:'invalid',cost:clean.cost||0,reason:'Selected units must still be vacant and need restoration or a finish upgrade.',label,signature:null,upgradeStamp:null};
  return {command:fresh,status:'valid',cost:fresh.cost,reason:null,label,signature:JSON.stringify(fresh),upgradeStamp:null};
 }
 const p=sim.plan(clean),cost=Number.isFinite(p.cost)?sim.payable(p,clean).total:0;
 return {command:clean,status:p.status,cost,reason:p.reasons?.[0],label:p.label,signature:JSON.stringify([clean,p.status,cost,p.items,p.creates,p.tiles,p.warn,p.upgradeStamp]),upgradeStamp:p.upgradeStamp};
}
export function livingPhaseQuote(sim,limit=1){
 if(!livingEligible(sim))return null;
 const b=livingBook(sim),a=b?.alternatives[b.active];if(!a?.commands.length)return null;
 const shadow=new Sim(clone(sim.s));delete shadow.s.livingPlan;
 let cost=0;const rows=[];let blocked=null;
 for(const raw of a.commands.slice(0,Math.max(1,Math.min(PHASE_MAX,limit|0)))){
  const clean=command(shadow,raw);if(!clean){blocked='Unsupported component';break;}
  const q=quoteOne(shadow,clean);
  if(q.status!=='valid'||shadow.s.cash<q.cost){blocked=q.reason||'Not enough cash or prerequisites incomplete';if(!rows.length)return {...q,alt:b.active,rows:[],blocked,stamp:null,affordable:shadow.s.cash>=q.cost,available:sim.financialPosition({spend:q.cost}).available};break;}
  if (clean.type === 'renovate') {
   shadow.s.cash -= q.cost;
  } else {
   const r=shadow.dispatch({...clean,upgradeStamp:q.upgradeStamp});if(!r.ok){blocked=r.msg;break;}
  }
  rows.push(q);cost+=q.cost;
 }
 if(!rows.length)return null;
 // Multi-story phase awareness: warn if this phase places upper-floor units without vertical access in the same phase.
 let multiStoryNote = null;
 const upper = rows.some(q => (q.command?.f || 0) > 0 && (q.command?.tool || '').startsWith('iu'));
 const hasVertical = rows.some(q => ['elevator','stairs'].includes(q.command?.tool));
 if (upper && !hasVertical) multiStoryNote = 'Upper-floor units in this phase need elevator or stairs access (place it in the same phase or earlier).';
 const stamp=JSON.stringify([b.active,a.name||'',a.finish||'classic',rows.map(q=>q.signature)]);
 return {alt:b.active,command:rows[0].command,rows,limit,status:'valid',cost,label:rows.length===1?rows[0].label:rows.length+' construction orders',blocked,stamp,affordable:sim.s.cash>=cost,available:sim.financialPosition({spend:cost}).available,multiStoryNote};
}
export function confirmLivingPhase(sim,stamp,limit=1){
 if(!livingEligible(sim))return refuse('Planning is not available.');
 const q=livingPhaseQuote(sim,limit);if(!q||!stamp||q.stamp!==stamp)return refuse('The review changed. Check the current quote again.');
 if(q.status!=='valid'||!q.affordable)return refuse(q.reason||'Complete prerequisites first.');
 const a=chosen(sim),ids=[];let charged=0,stopped=null;
 for(const expected of q.rows){
  const next=command(sim,a.commands[0]),fresh=next&&quoteOne(sim,next);
  if(!fresh||fresh.signature!==expected.signature||sim.s.cash<fresh.cost){stopped='The next order changed. Review again.';break;}
  if (next?.type === 'renovate') {
   // Restore condition and apply visible architectural finish with justified modest market-value lift.
   const charge = fresh.cost;
   const details = [];
   for (const id of fresh.command.units) {
    const u = sim.s.objects[id];
    if (u?.type === 'unit') {
     const condBefore = Math.round((u.cond ?? 0.75) * 100);
     const marketBefore = Math.round(sim.marketRent(u));
     const askBefore = sim.askFor(u);
     u.livingArea = a.name || 'Design';
     u.livingFinish = fresh.command.finish;
     u.renovated = true;
     u.cond = Math.min(1, (u.cond ?? 0.7) + 0.18); // realistic condition lift
     if (u.missing) u.missing = u.missing.filter(m => !/wear|condition|clean/i.test(m));
     const condAfter = Math.round((u.cond ?? 1) * 100);
     const marketAfter = Math.round(sim.marketRent(u));
     const askAfter = sim.askFor(u);
     details.push({ id: u.id, num: u.num ?? u.id, condBefore, condAfter, marketBefore, marketAfter, askBefore, askAfter });
    }
   }
   sim.s.structV = (sim.s.structV || 0) + 1;
   sim.markDirty();
   sim.money(-charge, 'capex', fresh.label);
   const finishName = LIVING_FINISHES[fresh.command.finish] || 'Classic';
   a.orders.push({id: 'renovate-' + Date.now() + '-' + a.orders.length, cost: charge, label: fresh.label, day: sim.day, objects: fresh.command.units.slice(), name: a.name || 'Design', finish: fresh.command.finish, status: 'operating', cells: [], summary: { finish: fresh.command.finish, finishName, units: details }});
   a.commands.shift();a.undo=[];a.redo=[];
   charged += charge;
   ids.push('renovate');
   continue;
  }
  const result=sim.dispatch({...next,upgradeStamp:fresh.upgradeStamp});
  if(!result.ok){stopped=result.msg;break;}
  const o=sim.s.orders.find(o=>o.id===result.order);
  const objects=[...(o?.objs||[])],name=a.name||'Design '+(q.alt===0?'A':'B'),finish=a.finish||'classic';
  a.orders.push({id:result.order,cost:o?.cost??fresh.cost,label:fresh.label,day:sim.day,objects,name,finish,status:o?.st||'construction',cells:clone(o?.cells||[])});
  for(const id of objects){const u=sim.s.objects[id];if(u?.type==='unit'){u.livingArea=name;u.livingFinish=finish;}}
  ids.push(result.order);charged+=o?.cost??fresh.cost;
  a.commands.shift();a.undo=[];a.redo=[];
 }
 const current=new Set(sim.s.orders.filter(o=>o.st==='construction').map(o=>o.id));
 const older=a.orders.filter(r=>!current.has(r.id)).slice(-64);
 const keep=new Set([...current,...older.map(r=>r.id)]);a.orders=a.orders.filter(r=>keep.has(r.id));
 let okMsg = ids.length+' construction order'+(ids.length===1?'':'s')+' committed';
 if (!stopped && ids.length === 1 && ids[0] === 'renovate') {
  const lastReno = a.orders[a.orders.length - 1]?.summary;
  if (lastReno?.units?.length === 1) {
   const u0 = lastReno.units[0];
   okMsg = u0.askAfter > u0.askBefore
    ? 'Refurbished Unit '+u0.num+' ('+lastReno.finishName+' finish · $'+u0.askBefore+' → $'+u0.askAfter+'/mo rent)'
    : (u0.condAfter > u0.condBefore
      ? 'Restored Unit '+u0.num+' ('+lastReno.finishName+' finish · '+u0.condBefore+'% → '+u0.condAfter+'% cond)'
      : 'Restyled Unit '+u0.num+' ('+lastReno.finishName+' finish · rent unchanged at $'+u0.askAfter+'/mo)');
  } else if (lastReno?.units?.length > 1) {
   okMsg = 'Refurbished '+lastReno.units.length+' units ('+lastReno.finishName+' finish)';
  }
 }
 return ids.length?{ok:true,order:ids[0],orders:ids,charged,partial:!!stopped,msg:stopped?ids.length+' committed. '+stopped:okMsg}:refuse(stopped||'No orders committed.');
}
export function livingRecord(sim,id){
 return sim.s.livingPlan?.alternatives.flatMap(a=>a.orders).find(o=>o.id===id)||null;
}
export function livingLocal(sim,object){
 const record=livingRecord(sim,object?.order);if(!record)return null;
 const index=sim.s.livingPlan.alternatives.findIndex(a=>a.orders.includes(record));
 return livingOutcome(sim,index).filter(r=>r.name===record.name&&r.finish===record.finish);
}
export function livingOutcome(sim,alt=null){
 const b=livingBook(sim),a=b?.alternatives[alt??b.active];if(!a)return [];
 return a.orders.map(r=>{
  const o=sim.s.orders.find(o=>o.id===r.id),units=r.objects.map(id=>sim.s.objects[id]).filter(u=>u?.type==='unit');
  const record=unitBuildRecord(sim,r.id);
  return {...r,status:o?.st??r.status??(units.length?'done':'record unavailable'),usable:units.filter(u=>u.cstate==='operating'&&!u.blocked).length,leased:units.filter(u=>u.lease!=null).length,units:units.length,rent:record?.rent??null};
 });
}

// Enterprise investment performance: connects committed renovations and builds to live occupancy and rent lift.
// Pure read-only (Pause-safe, zero RNG).
export function livingInvestmentSummary(sim, alt = null) {
 const outcomes = livingOutcome(sim, alt);
 if (!outcomes.length) return null;
 let renoOrders = 0, renoSpend = 0, buildOrders = 0, buildSpend = 0, buildRent = 0;
 const renoUnitIds = new Set(), buildUnitIds = new Set();
 const liftByUnit = new Map();
 for (const r of outcomes) {
  if (r.summary?.units?.length) {
   renoOrders++;
   renoSpend += r.cost || 0;
   for (const u of r.summary.units) {
    renoUnitIds.add(u.id);
    const askB = u.askBefore ?? u.marketBefore ?? 0;
    const askA = u.askAfter ?? u.marketAfter ?? 0;
    const lift = Math.max(0, Math.round((askA - askB) * 100) / 100);
    if (lift > (liftByUnit.get(u.id) || 0)) liftByUnit.set(u.id, lift);
   }
  } else {
   buildOrders++;
   buildSpend += r.cost || 0;
   if (r.rent != null) buildRent += r.rent;
   for (const id of r.objects || []) buildUnitIds.add(id);
  }
 }
 let renoOperating = 0, renoLeased = 0, liveMonthlyLift = 0, potentialMonthlyLift = 0;
 for (const id of renoUnitIds) {
  const u = sim.s.objects[id];
  if (!u || u.type !== 'unit' || u.cstate !== 'operating') continue;
  renoOperating++;
  const lift = liftByUnit.get(id) || 0;
  potentialMonthlyLift += lift;
  if (u.lease != null) { renoLeased++; liveMonthlyLift += lift; }
 }
 let buildOperating = 0, buildLeased = 0;
 for (const id of buildUnitIds) {
  const u = sim.s.objects[id];
  if (!u || u.type !== 'unit' || u.cstate !== 'operating') continue;
  buildOperating++;
  if (u.lease != null) buildLeased++;
 }
 liveMonthlyLift = Math.round(liveMonthlyLift * 100) / 100;
 potentialMonthlyLift = Math.round(potentialMonthlyLift * 100) / 100;
 const estPaybackMonths = liveMonthlyLift > 0 && renoSpend > 0 ? Math.ceil(renoSpend / liveMonthlyLift) : null;
 return {
  totalSpend: Math.round(renoSpend + buildSpend),
  renoOrders, renoSpend: Math.round(renoSpend), renoOperating, renoLeased,
  liveMonthlyLift, potentialMonthlyLift, estPaybackMonths,
  buildOrders, buildSpend: Math.round(buildSpend), buildOperating, buildLeased, buildRent: Math.round(buildRent),
 };
}
