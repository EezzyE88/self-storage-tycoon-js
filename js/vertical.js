// Vertical prototype: isolated extension rules; legacy one/two-floor tool quotes are untouched.
import {TOOLS,SIZES,CLIMATE_COST_MULT,POWER,OPEX} from './data.js';
import { numberCapacity, reserveNumbers, nameUnit } from './unitnumbering.js';
import { recordUnitBuild, dropUnitBuild } from './investmentresults.js';
export const MAX_FLOORS=5, RELEASE_FLOORS=MAX_FLOORS;
export function floorCount(s){return Math.max(2,...Object.values(s.objects).filter(o=>o.type==='shell').map(o=>o.floors||1),s.hall?.length||2);}
export function ensureFloors(s,n){if(!Number.isInteger(n)||n<2||n>MAX_FLOORS)throw Error('Invalid floor count');for(const k of ['hall','dirt'])while(s[k].length<n)s[k].push(new Array(s.W*s.H).fill(0));}
export function served(sim,o){const sh=sim.s.objects[sim.D.shellAt[sim.idx(o.x,o.y)]];return o.servedFloors||Array.from({length:Math.min(2,sh?.floors||1)},(_,i)=>i);}
export function verticalPlan(sim,id,{fitout=true,stairs=false}={}){
 sim.ensure();const s=sim.s,sh=s.objects[id],bad=msg=>({ok:false,msg});
 if(!sh||sh.type!=='shell'||sh.cstate!=='operating')return bad('Select a completed interior building.');
 if(sh.floors>=RELEASE_FLOORS)return bad('This building already has five floors.');
 if(s.orders.some(o=>o.st==='construction'&&(o.vertical?.shell===id||o.objs.some(k=>{const v=s.objects[k];return v&&sim.D.shellAt[sim.idx(v.x,v.y)]===id;}))))return bad('Finish this building’s existing construction first.');
 const source=sh.floors-1,f=sh.floors,A=sh.w*sh.h,inside=o=>sim.D.shellAt[sim.idx(o.x,o.y)]===id;
 const rows=[],creates=[],tiles=[],add=(label,cost,dur)=>rows.push({label,cost,dur});
 const reserve=4*A*Math.max(0,f+1-(sh.plannedMaxFloors||sh.floors));if(reserve)add('Structural reinforcement',reserve,600+4*A);
 add(`F${f+1} structure`,26*A,600+14*A);
 const besideHall = (shaft, floor) => [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy]) => {
   const x=shaft.x+dx,y=shaft.y+dy;
   return x>=sh.x&&x<sh.x+sh.w&&y>=sh.y&&y<sh.y+sh.h&&s.hall[floor][sim.idx(x,y)]===1;
 });
 const lifts=sim.objs('elevator').filter(inside).sort((a,b)=>a.id-b.id);
 const available=lifts.filter(el=>el.cstate==='operating'&&(!fitout||besideHall(el,f-1)));
 let elevator=available.find(el=>sim.works(el)&&served(sim,el).includes(f-1))||available[0]||lifts[0],newShaft=null;
 if(!elevator){for(let y=sh.y;y<sh.y+sh.h&&!newShaft;y++)for(let x=sh.x;x<sh.x+sh.w;x++){
 const i=sim.idx(x,y);if(Array.from({length:sh.floors},(_,g)=>g).some(g=>sim.D.unitAt[g][i]||sim.D.roomAt[g][i]))continue;
 if(!Array.from({length:sh.floors},(_,g)=>g).every(g=>[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>sim.inb(x+dx,y+dy)&&s.hall[g][sim.idx(x+dx,y+dy)]===1)))continue;
 if(sim.D.elevAt[i]||sim.D.stairAt[i])continue;newShaft={type:'elevator',x,y,f:0,cond:1};break;
 }if(!newShaft)return bad('No free shaft column beside the existing halls. Occupied units will not be removed.');
 add('Required freight elevator',9500+1900*Math.max(0,f-1),2160+720*Math.max(0,f-1));creates.push(newShaft);
 }else{if(elevator.cstate!=='operating')return bad('Finish the freight elevator first.');add('Required freight landing extension',1900,720);}
 const stair=stairs?sim.objs('stairs').filter(inside).sort((a,b)=>a.id-b.id)[0]:null;
 if(stairs&&!stair)return bad('No existing stairwell to extend. Stairs are optional; build one separately for redundancy.');
 if(stair)add('Optional stair landing extension',560,240);
 if(fitout){
 for(let y=sh.y;y<sh.y+sh.h;y++)for(let x=sh.x;x<sh.x+sh.w;x++){const i=sim.idx(x,y);if(s.hall[source][i]===1)tiles.push({k:'hall',f,i,v:1});}
 add('Copied hallways',tiles.length*TOOLS.hall.costPerCell,60+tiles.length*5);
 for(const o of Object.values(s.objects).filter(o=>inside(o)&&(o.f||0)===source&&['unit','light','camera'].includes(o.type)&&o.cstate!=='construction')){
 if(o.type==='unit'){if(o.access!=='interior')continue;const tool=Object.values(TOOLS).find(t=>t.access==='interior'&&t.size===o.size);if(!tool)return bad('Unknown unit product.');
 creates.push({type:'unit',x:o.x,y:o.y,w:o.w,h:o.h,dir:[...o.dir],f,size:o.size,access:'interior',env:o.env||'std'});
 add(`${o.size} ${o.env==='climate'?'climate':'standard'} unit`,Math.round(tool.cost*(o.env==='climate'?CLIMATE_COST_MULT:1)),240+110*Math.sqrt(SIZES[o.size].sqft/50));
 }else{creates.push({type:o.type,x:o.x,y:o.y,f,cond:1});add(`F${f+1} ${o.type}`,TOOLS[o.type].cost,120);}
 }
 if(!creates.some(o=>o.type==='unit'))return bad('This floor has no interior unit layout to copy. Choose structure only, then fit it out manually.');
 }
 const occupied=new Set(creates.filter(o=>o.f===0).map(o=>sim.idx(o.x,o.y)));
 const pad=tool=>{for(let y=s.parcel.y0;y<=s.parcel.y1;y++)for(let x=s.parcel.x0;x<=s.parcel.x1;x++){const i=sim.idx(x,y);if(occupied.has(i))continue;const R=sim.plan({tool,a:{x,y},b:{x,y},f:0});if(R.status!=='invalid'&&R.creates[0]&&(tool!=='hvac'||R.creates[0].serves===id)){occupied.add(i);creates.push(R.creates[0]);add(`Required ${TOOLS[tool].name}`,R.cost,R.dur);return true;}}return false;};
 const climate=creates.filter(o=>o.type==='unit'&&o.env==='climate').reduce((a,o)=>a+SIZES[o.size].sqft/25,0),hv=sim.D.hvac[id];
 let extraPlants=Math.max(0,Math.ceil((climate+(hv?.load||0)-(hv?.cap||0))/TOOLS.hvac.capacity));
 while(extraPlants-->0)if(!pad('hvac'))return bad('No free HVAC pad beside this building.');
 const power=creates.reduce((a,o)=>a+(POWER.load[o.type]||0),0),P=sim.D.power;
 let extraPower=Math.max(0,Math.ceil((P.demand+power-P.cap)/TOOLS.power.kw));while(extraPower-->0)if(!pad('power'))return bad('No free Electrical Service pad.');
 const shaft=elevator||newShaft,i=sim.idx(shaft.x,shaft.y);
 if(fitout&&![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>tiles.some(t=>t.i===sim.idx(shaft.x+dx,shaft.y+dy))))return bad('Copied hallway does not reach the new freight landing.');
 const capacity=numberCapacity(s,creates);if(!capacity.ok)return bad(capacity.msg);
 const cost=rows.reduce((a,r)=>a+r.cost,0),unitCreates=creates.filter(o=>o.type==='unit');
 const opex=creates.reduce((n,o)=>n+(o.type==='hvac'?OPEX.hvacPlant:o.type==='power'?OPEX.power:OPEX[o.type]||0)+(o.type==='unit'?OPEX.perUnit+(o.env==='climate'?OPEX.hvacPerClimateCell*SIZES[o.size].sqft/25:0):0),0);
 return {ok:true,opex,shell:id,from:sh.floors,f,fitout,stairs:!!stair,elevator:elevator?.id||null,stair:stair?.id||null,newShaft,creates,tiles,rows,cost,stamp:s.structV,unitCreates,dur:rows.reduce((a,r)=>a+r.dur,0)+30,warning:!fitout?'Structure only; fit-out and readiness requirements are still required.': 'Copies the existing interior layout and product mix. Eligible units open automatically after construction; rentals are not guaranteed.'};
}
export function beginVertical(sim,a){const R=verticalPlan(sim,a.shell,a);if(!R.ok)return R;if(a.stamp!==sim.s.structV)return{ok:false,msg:'Building changed. Review a fresh quote.'};if(!sim.unlimited()&&sim.s.cash<R.cost)return{ok:false,msg:'Not enough cash for the reviewed package.'};
 const s=sim.s;reserveNumbers(s,R.creates);ensureFloors(s,R.f+1);s.floorModelVersion=1;
 const ord={id:sim.id(),tool:'vertical',label:`Building ${R.shell} → F${R.f+1}`,cost:R.cost,dur:R.dur,prog:0,st:'construction',objs:[],tiles:R.tiles,t0:s.t,cells:[],vertical:{...R,phase:0,elapsed:0,spent:0,ids:[],stages:[{kind:'reinforce',cost:R.rows[0]?.label==='Structural reinforcement'?R.rows[0].cost:0,dur:R.rows[0]?.label==='Structural reinforcement'?R.rows[0].dur:0},{kind:'structure',cost:26*s.objects[R.shell].w*s.objects[R.shell].h,dur:600+14*s.objects[R.shell].w*s.objects[R.shell].h},{kind:'fitout',cost:R.rows.filter(r=>!['Structural reinforcement',`F${R.f+1} structure`,'Required freight elevator','Required freight landing extension','Optional stair landing extension'].includes(r.label)).reduce((n,r)=>n+r.cost,0),dur:R.rows.filter(r=>!['Structural reinforcement',`F${R.f+1} structure`,'Required freight elevator','Required freight landing extension','Optional stair landing extension'].includes(r.label)).reduce((n,r)=>n+r.dur,0)},{kind:'shaft',cost:(R.newShaft?9500+1900*Math.max(0,R.f-1):1900)+(R.stair?560:0),dur:(R.newShaft?2160+720*Math.max(0,R.f-1):720)+(R.stair?240:0)},{kind:'test',cost:0,dur:30}]}};
 // State contains serializable plans only; passengers and existing equipment are never recreated.
 if(!s.creative)sim.money(-R.cost,'capex',ord.label);s.orders.push(ord);recordUnitBuild(sim,ord,R.unitCreates.length>0);s.lastCommit={order:ord.id,t:s.t};sim.markDirty();sim.emit('commit',{order:ord.id,cells:[]});
 if(a.instantDesign && s.creative && !s.agents.some(a=>a.elev)) {
   while(ord.st==='construction') {
     const V=ord.vertical;
     V.elapsed=Math.max(0,V.stages[V.phase].dur-1);
     tickVertical(sim,ord,true);
     if(ord.waiting) break;
   }
 }
 return{ok:true,order:ord.id,msg:`F${R.f+1} package committed: $${R.cost.toLocaleString()}`};}
function addObjects(sim,ord){const V=ord.vertical,s=sim.s;for(const c of V.creates){if(c===V.newShaft||c.type==='elevator')continue;const o={id:sim.id(),...c,order:ord.id,cond:1,cstate:c.type==='unit'?'built':'operating'};if(o.type==='unit'){nameUnit(s,o,c.unitNumber);o.commercial='none';o.lease=null;}s.objects[o.id]=o;ord.objs.push(o.id);V.ids.push(o.id);}for(const t of ord.tiles)s.hall[t.f][t.i]=1;}
export function tickVertical(sim,ord,instant=false){const V=ord.vertical,s=sim.s,sh=s.objects[V.shell];if(!sh){cancelVertical(sim,ord);return;}
 const stage=V.stages[V.phase];if(!stage)return;
 const el=V.elevator?s.objects[V.elevator]:null;
 if(stage.kind==='test'){
 if(el&&!el.extensionDrain){el.extensionDrain=true;sim.markDirty();}
 if(el&&(el.riders.length||Math.abs(el.pos-Math.round(el.pos))>1e-6||el.door>0||(!instant&&!sim.works(el)))){ord.waiting=true;return;}
 if(el&&!V.testStarted){V.testStarted=true;el.serviceTestUntil=s.t+30;sim.markDirty();}
 }
 ord.waiting=false;V.elapsed++;ord.prog=Math.min(1,(V.stages.slice(0,V.phase).reduce((n,t)=>n+t.dur,0)+V.elapsed)/ord.dur);
 if(V.elapsed<stage.dur)return;
 V.spent+=stage.cost;
 if(stage.kind==='reinforce'){sh.plannedMaxFloors=V.f+1;sh.structuralRightsPaid=(sh.structuralRightsPaid||0)+stage.cost;}
 if(stage.kind==='structure'){sh.floors=V.f+1;sh.plannedMaxFloors=Math.max(sh.plannedMaxFloors||0,sh.floors);}
 if(stage.kind==='fitout')addObjects(sim,ord);
 if(stage.kind==='shaft'&&V.newShaft){const c=V.newShaft,o={id:sim.id(),...c,cstate:'operating',order:ord.id,pos:0,tgt:null,door:0,riders:[],q:[[],[]],cap:4,trips:0,servedFloors:[0,1]};s.objects[o.id]=o;ord.objs.push(o.id);V.ids.push(o.id);V.elevator=o.id;}
 if(stage.kind==='test'){
 const e=s.objects[V.elevator];if(e){e.servedFloors=Array.from({length:sh.floors},(_,i)=>i);while(e.q.length<sh.floors)e.q.push([]);delete e.serviceTestUntil;delete e.extensionDrain;if(sh.floors>2)e.dispatchMode='sweep-v1';}
 if(V.stair&&s.objects[V.stair])s.objects[V.stair].servedFloors=Array.from({length:sh.floors},(_,i)=>i);
 ord.st='done';ord.prog=1;
 // Reconcile floor, halls, landing and route graph in one step before any player-facing access/readiness evaluation.
 V.phase++;V.elapsed=0;sim.markDirty();sim.ensure();
 const mine=V.ids.map(id=>s.objects[id]).filter(o=>o?.type==='unit'),ready=mine.filter(u=>u.cstate==='ready').length,otherReady=sim.objs('unit').filter(u=>u.cstate==='ready'&&u.order!==ord.id).length;
 sim.emit('complete',{order:ord.id,label:ord.label,cells:[],units:mine.length,ready,otherReady,floor:V.f+1,vertical:true});return;
 }
 V.phase++;V.elapsed=0;sim.markDirty();}
export function verticalRefund(sim,ord){const V=ord.vertical,stage=V.stages[V.phase],undo=sim.s.t-ord.t0<=30&&V.phase===0;const remaining=V.stages.slice(V.phase+1).reduce((n,t)=>n+t.cost,0)+(stage?stage.cost*(1-V.elapsed/Math.max(1,stage.dur)):0);return{undo,refund:undo?ord.cost:Math.round(remaining*.6),locked:V.phase>=2};}
export function cancelVertical(sim,ord){const {undo,refund,locked}=verticalRefund(sim,ord);if(locked)return{ok:false,msg:'Structure is complete; finish this committed package to preserve usable freight access.'};const B=cancellationBreakdown(sim,ord);if(!sim.s.creative)sim.money(refund,'capex','Cancelled: '+ord.label);
 // Information-only ledger facts (amt 0, info:true): written straight to the ledger, never through cash accounting.
 const fact=note=>sim.s.ledger.push({t:sim.s.t,amt:0,cat:'info',info:true,note});const $=v=>'$'+(Math.round(v*100)/100).toLocaleString();
 if(sim.s.creative){}else if(B.undo)fact(`Full undo within the grace period: no penalty, nothing retained (${ord.label})`);
 else{if(B.penalty>0)fact(`Cancellation penalty, not refunded: ${$(B.penalty)} (40% of unbuilt work, ${ord.label})`);if(B.inProgressBuilt>0)fact(`Work in progress not refunded: ${$(B.inProgressBuilt)} (${ord.label})`);for(const t of B.retained)fact(`Retained with the building: reinforcement ${$(t.cost)}; the next F${ord.vertical.f+1} quote omits it`);}ord.st='cancelled';ord.prog=1;dropUnitBuild(sim,ord);sim.markDirty();return{ok:true,refund,msg:`Cancelled unfinished work; paid reinforcement retained. Refunded $${refund}.`};}
// Directional multi-floor service, leaving the legacy dispatcher intact.
export function sweepElevator(sim,el){const s=sim.s,agent=id=>s.agents.find(a=>a.id===id),floors=served(sim,el),qCalls=[];
 for(let f=0;f<el.q.length;f++){el.q[f]=[...new Set(el.q[f])].filter(id=>{const a=agent(id);return a&&a.elev===el.id&&!a.inElev&&floors.includes(f)&&floors.includes(a.elevDest);});for(const id of el.q[f]){const a=agent(id);qCalls.push({id,f,dest:a.elevDest,t:a.elevT0});}}
 qCalls.sort((a,b)=>a.t-b.t||a.f-b.f||a.id-b.id);
 for(const r of el.riders){const a=agent(r.a);if(a){a.inElev=true;a.f=Math.round(el.pos);a.x=el.x+.5;a.y=el.y+.5;if(a.cart){const c=sim.cartById(a.cart);if(c){c.f=a.f;c.x=a.x;c.y=a.y;}}}}
 if(el.door>0){el.door--;return;}
 if(el.priorityCall&&!qCalls.some(c=>c.id===el.priorityCall))el.priorityCall=null;
 if(!el.priorityCall&&qCalls.some(c=>s.t-c.t>=40))el.priorityCall=qCalls.find(c=>s.t-c.t>=40).id;
 const at=Math.abs(el.pos-Math.round(el.pos))<1e-6,fl=Math.round(el.pos);
 if(at){let changed=false;for(const r of [...el.riders])if(r.dest===fl){el.riders=el.riders.filter(x=>x!==r);const a=agent(r.a);if(a){a.inElev=false;a.elev=null;a.f=fl;a.st=a.prevSt;a.pi++;}changed=true;}
 let priority=qCalls.find(c=>c.id===el.priorityCall),targetCall=priority||qCalls[0];
 let maxRide=Infinity;
 if (!el.riders.length && targetCall) {
   const pickupDirection = Math.sign(targetCall.f - fl);
   // Use otherwise empty travel for an on-the-way trip that cannot carry the cab past its booked stop.
   // A priority caller keeps the whole trip once the existing starvation threshold has been reached.
   const onTheWay = !priority && el.emptyPickup === targetCall.id && pickupDirection &&
     qCalls.some(c => c.f === fl && Math.sign(c.dest - fl) === pickupDirection &&
       Math.abs(c.dest - fl) <= Math.abs(targetCall.f - fl));
   if (pickupDirection && !onTheWay) {
     el.tgt = targetCall.f;
     el.emptyPickup = targetCall.id;
   } else {
     el.direction = onTheWay ? pickupDirection : Math.sign(targetCall.dest - fl);
     el.emptyPickup = null;
   }
   if (onTheWay) maxRide=Math.abs(targetCall.f-fl);
 }
 let used=el.riders.reduce((n,r)=>n+r.slots,0);
 const allow=!el.emptyPickup&&(!priority||(!el.riders.length&&priority.f===fl));
 if(allow)for(const c of qCalls.filter(c=>c.f===fl&&Math.sign(c.dest-fl)===(el.direction||Math.sign(c.dest-fl)))){const a=agent(c.id),slots=a.cart?2:1;if(Math.abs(c.dest-fl)>maxRide||(priority&&!el.riders.length&&c.id!==priority.id))continue;if(used+slots>el.cap)break;el.q[fl]=el.q[fl].filter(id=>id!==c.id);el.riders.push({a:a.id,dest:c.dest,slots});used+=slots;a.inElev=true;a.elevWaited=s.t-a.elevT0;el.avgWait=(el.avgWait||0)*.85+a.elevWaited*.15;el.lastBoardT=s.t;sim.wear(el,.0022);el.trips++;changed=true;if(c.id===el.priorityCall){el.priorityCall=null;priority=null;}}
 if(changed){el.door=3;return;}
 if(el.riders.length){const dir=el.direction||Math.sign(el.riders[0].dest-fl);let stops=el.riders.map(r=>r.dest).filter(f=>Math.sign(f-fl)===dir);if(!priority&&used<el.cap)stops.push(...qCalls.filter(c=>Math.sign(c.f-fl)===dir&&Math.sign(c.dest-c.f)===dir).map(c=>c.f));if(!stops.length){el.direction=-dir;stops=el.riders.map(r=>r.dest);}el.tgt=stops.sort((a,b)=>Math.abs(a-fl)-Math.abs(b-fl)||a-b)[0];}
 else if(!targetCall){el.tgt=null;el.emptyPickup=null;}
 }
 if(el.tgt!=null){const dir=Math.sign(el.tgt-el.pos);el.pos=Math.round((el.pos+dir*.1)*1e9)/1e9;if(Math.abs(el.pos-el.tgt)<1e-8){el.pos=el.tgt;el.tgt=null;el.emptyPickup=null;}}
}
// Select a working freight route using deterministic congestion evidence, only for new F3+ trips.
export function freightPath(sim,from,to,actor=null){const a=sim.unnode(from),b=sim.unnode(to);if(a.f===b.f)return null;const options=[];sim.navNoVertical=true;try{for(const el of sim.objs('elevator').sort((a,b)=>a.id-b.id)){if(!sim.works(el)||el.extensionDrain||el.serviceTestUntil>sim.s.t||!served(sim,el).includes(a.f)||!served(sim,el).includes(b.f))continue;const src=sim.node(a.f,el.x,el.y),dst=sim.node(b.f,el.x,el.y);const left=sim.bfs([from],n=>n===src,n=>sim.pedNbr(n,actor)),right=sim.bfs([dst],n=>n===to,n=>sim.pedNbr(n,actor));if(!left||!right)continue;const slots=el.q.flat().reduce((n,id)=>n+(sim.s.agents.find(a=>a.id===id)?.cart?2:1),0),score=left.length+right.length-2+10*Math.abs(el.pos-a.f)+3*Math.ceil(slots/el.cap)+10*el.riders.reduce((n,r)=>n+Math.abs(r.dest-el.pos),0);options.push({el,score,path:[...left,...right]});}}finally{sim.navNoVertical=false;}options.sort((a,b)=>a.score-b.score||a.el.id-b.el.id);return options[0]?.path||null;}
// Expansion review evidence (presentation only; reads observed history, never changes demand or market outcomes).
// Compares the copied unit mix with current matching vacancies and the last 30 days of matching shopper evidence.
export const EVIDENCE_MIN=3;
export function expansionEvidence(sim,R){
 const s=sim.s,day=sim.day,key=(size,climate)=>size+(climate?' climate':' standard');
 const mix=new Map();for(const u of R.unitCreates||[]){const k=key(u.size,u.env==='climate');mix.set(k,{size:u.size,climate:u.env==='climate',n:(mix.get(k)?.n||0)+1});}
 const lost=new Map();for(const x of s.mkt.lostLog||[])if(x.d>day-30&&['noSize','noReady','noClimate'].includes(x.r)&&x.sz){const k=key(x.sz,!!x.climate);lost.set(k,(lost.get(k)||0)+1);}
 const leased=new Map();for(const L of Object.values(s.leases||{})){const u=s.objects[L.unit];if(u&&L.start>day-30){const k=key(u.size,u.env==='climate');leased.set(k,(leased.get(k)||0)+1);}}
 const vacant=k=>sim.objs('unit').filter(u=>key(u.size,u.env==='climate')===k&&u.cstate==='operating'&&!u.lease&&!u.blocked&&u.commercial==='ready').length;
 const rows=[...mix.entries()].map(([k,m])=>({product:k,...m,vacant:vacant(k),unmet:lost.get(k)||0,recentLeases:leased.get(k)||0}));
 const n=rows.reduce((a,r)=>a+r.n,0),vac=rows.reduce((a,r)=>a+r.vacant,0),unmet=rows.reduce((a,r)=>a+r.unmet,0),leases=rows.reduce((a,r)=>a+r.recentLeases,0),signals=unmet+leases;
 const elsewhere=[...lost.entries()].filter(([k])=>!mix.has(k)).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([product,unmet])=>({product,unmet}));
 let verdict,why;
 if(!n){verdict='structure';why='Structure only: no units are copied. Fit out later with the products demand supports.';}
 else if(signals<EVIDENCE_MIN){verdict='insufficient';why=`Not enough evidence: ${signals} matching shopper signal${signals===1?'':'s'} in 30 days (needs at least ${EVIDENCE_MIN}).`;}
 else if(vac>=unmet){verdict='unsupported';why=`Unsupported by current evidence: ${vac} matching vacanc${vac===1?'y':'ies'} already cover${vac===1?'s':''} the ${unmet} recently unmet matching request${unmet===1?'':'s'}.`;}
 else if(unmet-vac>=Math.ceil(n/2)){verdict='supported';why=`Appears supported: ${unmet} unmet matching requests exceed ${vac} matching vacanc${vac===1?'y':'ies'}.`;}
 else{verdict='partial';why=`Partly supported: ${unmet-vac} more unmet matching request${unmet-vac===1?'':'s'} than vacancies, for ${n} new units.`;}
 return{rows,n,vacant:vac,unmet,leases,signals,elsewhere,verdict,why};
}
// Itemised cancellation consequences for the confirmation (read-only; uses the unchanged verticalRefund arithmetic).
export function cancellationBreakdown(sim,ord){
 const V=ord.vertical,r=verticalRefund(sim,ord),stage=V.stages[V.phase],frac=stage?Math.min(1,V.elapsed/Math.max(1,stage.dur)):0;
 const completed=V.stages.slice(0,V.phase).filter(t=>t.cost>0).map(t=>({kind:t.kind,cost:t.cost}));
 const completedCost=completed.reduce((n,t)=>n+t.cost,0),inProgressBuilt=stage?stage.cost*frac:0,unbuilt=ord.cost-completedCost-inProgressBuilt;
 const retained=r.undo?[]:completed.filter(t=>t.kind==='reinforce');
 return{undo:r.undo,locked:r.locked,original:ord.cost,completed,completedCost,inProgressBuilt,inProgressKind:stage?.kind||null,unbuilt,refund:r.refund,nonRefundable:ord.cost-r.refund,penalty:r.undo?0:Math.max(0,unbuilt-r.refund),cashAfter:sim.s.cash+(sim.s.creative?0:r.refund),retained,
  requote:retained.length?`Paid reinforcement (${retained.reduce((n,t)=>n+t.cost,0)}) is kept with the building; the next F${V.f+1} quote omits it.`:r.undo?'Nothing is retained; a later quote is priced from scratch.':'No completed prerequisite reduces a later quote.'};
}
