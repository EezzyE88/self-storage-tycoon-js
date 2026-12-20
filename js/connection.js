// HC-01. Version one contents are a pure function of immutable identity.
// Keep these tables stable for existing saves. No simulation RNG or view writes.
import {manifest, inspect, arrange} from './packing.js';
import {customerHistory} from './customeraccounts.js';

const lives = [
  ['market trader','Blue kit','Stock bins','I need my scales before the market opens.', 'convenience'],
  ['downsizing','Key kit','Home bins','Those glass pieces came from our old home.', 'security'],
  ['studio move','Art kit','Print bins','I need a clean spot for my prints.', 'cleanliness'],
  ['between homes','Day kit','Room bins','I’m living out of that kit until we settle.', 'value']
];
const styles = [
  ['Practical','access','Keep the kit within reach.'],
  ['Cautious','security','Give the glass its own space.'],
  ['Thrifty','value','Can we keep this to one trip?'],
  ['Particular','service','Please protect the glass.']
];
// Keep manifest keys and service preferences stable. Vary the voice by account,
// independently of the lease seed and the simulation's random stream.
const voices=[
  ['I weigh everything at my stall. Keep the scales handy.', 'Market day starts early. Scales first, please.', 'My scales go out with the first load.', 'Could I reach the scales without moving the stock?'],
  ['Those glasses are coming with us, even to a smaller place.', 'We kept the glassware when we downsized.', 'Please go easy on the glass from our old place.', 'Less space now, but I couldn’t part with the glass.'],
  ['Please keep my prints away from the dust.', 'Could the art kit go where I can reach it?', 'I need a clean surface for the next print run.', 'I’m setting up a studio. Clean storage matters.'],
  ['Please leave my day kit near the front.', 'That kit is my wardrobe until the move.', 'I’ll be in and out for the essentials.', 'Between places right now. I need easy access.']
];
function seed(key) {
  let h=2166136261;
  for(const c of key) h=Math.imul(h^c.charCodeAt(0),16777619);
  return h>>>0;
}
export function profile(t,l) {
  const account=t.accountId || 'customer-'+t.id;
  const id=seed(account+'/'+l.id), style=(seed(account)>>>8)%styles.length;
  const [personality,focus,ask]=styles[style];
  const [life,kit,bins,original,need]=lives[(id>>>12)%lives.length];
  const options=voices[(id>>>12)%lives.length];
  const voice=options[seed('voice/'+account)%(options.length+1)]||original;
  const preference=['security','service','convenience','value','cleanliness','access'][seed('priority/'+account)%6];
  return {id,personality,focus,ask,life,kit,bins,voice,need,preference};
}
export function loadFor(p,size,cart=false) {
  const box=manifest(p.id,cart,size);
  // Keep weight, slot order and footprint. The descriptors are consistent
  // across cart, current room and rental record, including after reload.
  const tags=['Oak','Pine','Walnut','Painted'];
  box.items[0].name=tags[(p.id>>>18)%4]+' '+box.items[0].name;
  box.items[2].name=p.kit;
  box.items[3].name=['Lidded','Stacking','Labelled','Tied'][(p.id>>>24)%4]+' '+p.bins;
  return box;
}
export function room(s,u) {
  const l=s.leases[u.lease], t=l && s.tenants[l.tenant];
  if(!t || l.unit!==u.id) return;
  const p=profile(t,l), box=loadFor(p,u.size);
  let plan=l.connection?.room;
  if(!inspect(box,plan).trips) {
    plan=arrange(box,!!(p.id&4));
    // Some customers start with the everyday kit behind the fragile crate.
    if(p.id&8) [plan[1],plan[2]]=[plan[2],plan[1]];
  }
  return {p,box,plan};
}

// Same two available goodwill points. Priorities change their split.
export function goodwill(p,fit) {
  const kit=p.focus==='access' ? 1.5 : p.focus==='value' ? (fit.trips===1 ? 1.5 : 1) : 0.5;
  return (fit.easy?kit:0)+(fit.safe?2-kit:0);
}

// Personalize the existing visit average once a relationship starts.
// Never change property experience, invent observations or replay a service award.
export function visitMean(t,l,dims) {
  if(!l?.connection?.last) return Object.values(dims).reduce((a,b)=>a+b,0)/Object.keys(dims).length;
  const {focus,need}=profile(t,l);
  let sum=0,total=0;
  for(const [k,value] of Object.entries(dims)) {
    const w=1+Number(k===focus)+Number(k===need)+Number(k==='value' && !!t.cramped);
    sum+=w*value;
    total+=w;
  }
  return sum/total;
}

export function remember(sim,v,q,plan,f,delegate) {
  const {l,t,a}=v, worker=delegate?f.porter:f.owner;
  const by=delegate?'Porter '+(worker.name||worker.id)+(f.terms?' + Manager '+(f.manager.name||f.manager.id):''):'Owner';
  const action=q.id===6?'Cart loaded':q.id===17?'Transferred':'Organized';
  const note=by+' · '+action+(q.id===6?' on cart':' in room')+' · '+q.p.kit+(f.easy?' handy':' tucked away')+' · glass '+(f.safe?'separate':'alongside');
  if(q.id!==17) returnVisit(sim,a,sim.s.objects[l.unit]);
  const c=l.connection ||= {};
  if(q.id!==6) c.room=plan.map(({at,turn})=>({at,turn,trip:0}));
  c.last={day:sim.day,visit:a.id,worker:worker.id,by,job:q.id,note,
    ...(delegate && f.manager?{manager:f.manager.id}:{})};
  customerHistory(sim.s.customerAccounts?.[t.accountId],sim.day,'help',note,l.id,{unitId:l.unit,minute:sim.s.t,workerId:worker.id});
}

export function returnVisit(sim,a,u) {
  if(a.failed || !['access','bigaccess'].includes(a.vt)) return;
  const s=sim.s, l=s.leases[u.lease], last=l?.connection?.last;
  if(!last || last.visit===a.id || last.returned || l.tenant!==a.tenant || l.unit!==u.id) return;
  const {p,box,plan}=room(s,u), fit=inspect(box,plan);
  const line=fit.easy?'My '+p.kit+' is right by the door.':'My '+p.kit+' is still further back.';
  last.returned=sim.day;
  if(s.tenantExperience===2)l.connection.lastReturn=sim.day;
  const note='Back at '+u.num+' after '+last.by+' helped. '+line;
  customerHistory(s.customerAccounts?.[s.tenants[l.tenant].accountId],sim.day,'return',note,l.id);
  sim.thought(a,s.tenants[l.tenant].name+' · '+line,'info');
}

export function rentalSummary(s,l) {
  const t=s.tenants[l.tenant], u=s.objects[l.unit];
  if(!t || !u) return '';
  const p=profile(t,l), last=l.connection?.last;
  const factors=Object.entries(t.last||{}).filter(([,v])=>Number.isFinite(v)).sort((a,b)=>a[1]-b[1]);
  const low=factors[0];
  return [u.num+' · '+p.personality+' · '+p.life+' · '+Math.round(t.sat*100)+'% satisfied',
    'Values '+[...new Set([p.focus,p.need])].join(' & ')+(t.cramped?' · tight fit':''),
    low?'Last visit low point · '+low[0]+' '+Math.round(low[1]*100)+'%':'',
    loadFor(p,u.size).items.map(i=>i.name).join(' · '),
    last?'Day '+last.day+' · '+last.note+(last.returned?' · Back day '+last.returned:''):''].filter(Boolean).join(' — ');
}

// HC-02. Attach the experience policy to the entire playable company, including
// background properties. Historical standalone scenarios retain their original
// rules until adopted into a company. Saved companies carry their own version.
export function enroll(s) {
  if(s.tenantExperience===2)return;
  s.tenantExperience=2;
  for(const a of s.agents)dress(s,a);
}

const advice={
  access:['gate access','Check gate delays and blocked routes before adding lanes.'],
  convenience:['handling','Check cart supply, walking distance and lift queues.'],
  security:['security','Inspect locks, lighting and camera coverage by the unit.'],
  value:['rent value','Compare rent with market before the next increase.'],
  cleanliness:['cleanliness','Check cleaning jobs and porter coverage.'],
  service:['office wait','Check office coverage before hiring.'],
  comfort:['amenities','Check restroom and fountain access.'],
  climate:['climate','Check building power and cooling capacity.']
};
const label=k=>advice[k]?.[0]||k;
function weight(p,t,k) {
  const style={Cautious:'cleanliness',Thrifty:'convenience',Practical:'convenience',Particular:'security'};
  const situation={'market trader':'access','studio move':'security','between homes':'security',downsizing:'value'};
  return 1+Number(p.focus===k)+Number(p.need===k)+Number(k==='value' && !!t.cramped)+
    .5*(Number(style[p.personality]===k)+Number(situation[p.life]===k)+Number(p.preference===k));
}
export function priorities(t,l) {
  const p=profile(t,l);
  return Object.keys(advice).filter(k=>weight(p,t,k)>1)
    .sort((a,b)=>weight(p,t,b)-weight(p,t,a))
    .map(k=>label(k)+' ×'+weight(p,t,k)).join(' · ');
}

// Keep one latest measurement and one direct outcome. Neither is read as a score.
export function experience(sim,t,l,dims,kind,rate) {
  const p=profile(t,l), before=t.sat;
  let sum=0,total=0,impact=-1,driver,lowest,low=Infinity;
  for(const [k,v] of Object.entries(dims)) {
    const w=weight(p,t,k);
    sum+=v*w; total+=w;
    if(v<low) {low=v;lowest=k;}
  }
  const target=sum/total;
  for(const [k,v] of Object.entries(dims)) {
    const pull=(v-before)*weight(p,t,k)*(target>=before?1:-1);
    if(pull>impact){impact=pull;driver=k;}
  }
  t.sat=before*(1-rate)+target*rate;
  const previous=kind==='Visit'?t.last:null;
  l.reading={day:sim.day,kind,before,after:t.sat,driver,value:dims[driver],lowest,low,
    change:Number.isFinite(previous?.[driver])?dims[driver]-previous[driver]:null,
    observations:kind==='Visit'?null:dims,rent:l.rent,market:Math.round(sim.marketRent(sim.s.objects[l.unit]))};
}
export function outcome(sim,l,before,reason) {
  const t=sim.s.tenants[l?.tenant];
  if(sim.s.tenantExperience===2 && t && t.sat!==before)
    l.outcome={day:sim.day,before,after:t.sat,reason};
}
const pct=x=>(100*x).toFixed(1)+'%';
const delta=x=>(x>0?'+':'')+(x*100).toFixed(1)+' pts';
export function explain(l) {
  const r=l.reading,o=l.outcome;
  const lines=[];
  if(r) {
    lines.push(r.kind+' · Day '+r.day+' · '+pct(r.before)+' → '+pct(r.after)+' ('+delta(r.after-r.before)+')');
    lines.push('Strongest pull · '+label(r.driver)+' '+pct(r.value)+(r.change==null?'':' ('+delta(r.change)+' vs prior visit)'));
    if(r.low<.72) lines.push('Weakest · '+label(r.lowest)+' '+pct(r.low)+'. '+advice[r.lowest]?.[1]);
    lines.push('At review · $'+r.rent+'/mo against $'+r.market+' market.');
  } else lines.push('No scored visit or rent review yet. No assumed visit score.');
  if(o) lines.push('Day '+o.day+' · '+o.reason+' · '+pct(o.before)+' → '+pct(o.after));
  return lines;
}

export function present(s) {
  return s.agents.filter(a=>a.kind==='cust' && a.st==='atunit' && !a.failed &&
    ['access','bigaccess','movein'].includes(a.vt) && a.wait>0 &&
    s.leases[s.objects[a.unit]?.lease]?.tenant===a.tenant && s.tenants[a.tenant]);
}
// Different salts keep clothing and personal priorities independent of the
// lease load, living situation and disposition. No extra traffic or RNG.
export function appearance(t) {
  return (seed('wardrobe/'+(t.accountId||t.id))%999999)+1;
}
export function dress(s,a) {
  const t=s.tenants[a.tenant],l=t&&s.leases[t.lease];
  if(a.kind!=='cust'||!l||l.tenant!==t.id)return;
  a.look=appearance(t);
  a.parcel=profile(t,l).kit;
}
export function noteArrival(sim,a,u) {
  const s=sim.s,l=s.leases[u.lease];
  if(!l||l.tenant!==a.tenant)return;
  const c=l.connection ||= {};
  if(c.visit?.id===a.id)return;
  c.visit={id:a.id,day:sim.day,count:(c.visit?.count||0)+1,kind:a.vt};
  const last=c.last;
  if(last && !last.returned && last.visit!==a.id && ['access','bigaccess'].includes(a.vt)){
    const r=room(s,u);
    sim.returnReceipt={unit:u.id,id:a.id,lease:l.id,at:s.t,
      text:s.tenants[l.tenant].name+' returned · '+r.p.kit+(inspect(r.box,r.plan).easy?' by the door':' further back')};
  }
}

export function detail(s,l) {
  const t=s.tenants[l.tenant],u=s.objects[l.unit],r=room(s,u),c=l.connection;
  const fit=inspect(r.box,r.plan),v=c?.visit;
  const dims={...t.last,...l.reading?.observations};
  const measurements=[['Access',dims.access],['Handling',dims.convenience],
    ['Protection',c?.room?Number(fit.safe):null],['Cleanliness',dims.cleanliness],
    ['Security',dims.security],['Space',t.cramped?0:null],['Price',dims.value],['Service',dims.service]];
  const location=u.commercial==='reserved'?'Move-in pending':fit.easy?'near the door':'further back';
  return {p:r.p,items:r.box.items.map(i=>i.name),location,
    visits:v?v.count+' completed at unit · last on day '+v.day:'No recorded unit completions',
    placement:c?.room?'Last room arrangement':'Starting layout',
    measurements,weak:l.reading?label(l.reading.lowest):t.cramped?'space':'awaiting review'};
}
