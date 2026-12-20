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
function seed(key) {
  let h=2166136261;
  for(const c of key) h=Math.imul(h^c.charCodeAt(0),16777619);
  return h>>>0;
}
export function profile(t,l) {
  const account=t.accountId || 'customer-'+t.id;
  const id=seed(account+'/'+l.id), style=(seed(account)>>>8)%styles.length;
  const [personality,focus,ask]=styles[style];
  const [life,kit,bins,voice,need]=lives[(id>>>12)%lives.length];
  return {id,personality,focus,ask,life,kit,bins,voice,need};
}
export function loadFor(p,size,cart=false) {
  const box=manifest(p.id,cart,size);
  box.items[2].name=p.kit;
  box.items[3].name=p.bins;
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
  const note=by+' · '+action+' · '+q.p.kit+(f.easy?' handy':' tucked away')+' · glass '+(f.safe?'separate':'alongside');
  if(q.id!==17) returnVisit(sim,a,sim.s.objects[l.unit]);
  const c=l.connection ||= {};
  if(q.id!==6) c.room=plan.map(({at,turn})=>({at,turn,trip:0}));
  c.last={day:sim.day,visit:a.id,worker:worker.id,by,job:q.id,note};
  customerHistory(sim.s.customerAccounts?.[t.accountId],sim.day,'help',note,l.id);
}

export function returnVisit(sim,a,u) {
  if(a.failed || !['access','bigaccess'].includes(a.vt)) return;
  const s=sim.s, l=s.leases[u.lease], last=l?.connection?.last;
  if(!last || last.visit===a.id || last.returned || l.tenant!==a.tenant || l.unit!==u.id) return;
  const {p,box,plan}=room(s,u), fit=inspect(box,plan);
  const line=fit.easy?'My '+p.kit+' is right by the door.':'My '+p.kit+' is still further back.';
  last.returned=sim.day;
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
export function enroll(s) { s.tenantExperience=2; }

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
  return 1+Number(p.focus===k)+Number(p.need===k)+Number(k==='value' && !!t.cramped);
}
export function priorities(t,l) {
  const p=profile(t,l);
  return [...new Set([p.focus,p.need,...(t.cramped?['value']:[])])]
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
    rent:l.rent,market:Math.round(sim.marketRent(sim.s.objects[l.unit]))};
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
  } else lines.push('Waiting for a visit or rent review. No assumed visit score.');
  if(o) lines.push('Day '+o.day+' · '+o.reason+' · '+pct(o.before)+' → '+pct(o.after));
  return lines;
}

export function present(s) {
  return s.agents.filter(a=>a.kind==='cust' && a.st==='atunit' && !a.failed &&
    ['access','bigaccess','movein'].includes(a.vt) && a.wait>0 &&
    s.leases[s.objects[a.unit]?.lease]?.tenant===a.tenant && s.tenants[a.tenant]);
}
export function encounter(s,a) {
  const t=s.tenants[a.tenant],u=s.objects[a.unit],l=s.leases[u.lease],p=profile(t,l);
  const last=l.connection?.last;
  const back=a.back ?? (last && !last.returned && last.visit!==a.id);
  return t.name+' · '+u.num+' · '+(back?'Return visit':p.life);
}
