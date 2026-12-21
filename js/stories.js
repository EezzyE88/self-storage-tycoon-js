import {unitInService} from './comeback.js';
// Customer accounts are local to one property. A bookmark belongs to that
// account, never to a name or a reusable unit number. No simulation tick.
import {profile} from './connection.js';
const arcs={
  'market trader':['Before the market opens','Scales first, stock bins behind them.','A stall with room to grow','A market routine'],
  'studio move':['Prints in transit','A clean space for the next set of prints.','More space for the studio','A place for the prints'],
  'downsizing':['A smaller home','Glass from the old home needs a safe corner.','Finding room for keepsakes','Keeping the fragile things close'],
  'between homes':['Between addresses','The everyday kit needs to stay within reach.','Room for the next move','An everyday routine']
};
export function accountFor(s,id){
  const l=s.leases[id], t=l&&s.tenants[l.tenant], a=t&&s.customerAccounts?.[t.accountId];
  return a?.leaseIds?.includes(l.id)&&s.objects[l.unit]?.lease===l.id ? a : null;
}
export function follow(sim,id,on){
  const a=accountFor(sim.s,id);
  if(!a)return false;
  if(!on)delete a.bookmark;
  else if(!a.bookmark){
    const l=sim.s.leases[id];
    a.bookmark={v:1,start:l.start,day:sim.day,life:profile(sim.s.tenants[l.tenant],l).life,lease:id,storyId:String(sim.s.propertyInvestment?.id??'home')+'/'+a.id};
  }
  return true;
}
const goals={lease_opened:'Grow together · sign another rental',help:'Help with a move',return:'See the next return after help',tenant_call:'Handle a tenant call'};
export function chooseStoryGoal(sim,id,kind){
  const b=accountFor(sim.s,id)?.bookmark;
  if(!b || !Object.hasOwn(goals,kind) || b.goal?.kind===kind&&!b.goal.result)return false;
  b.goal={kind,day:sim.day};
  return true;
}
export function storyAim(a,esc){
  const g=a.bookmark?.goal;
  if(!g||!Object.hasOwn(goals,g.kind))return '';
  return '<p><b>'+goals[g.kind]+'</b> · '+(g.result?'Day '+esc(g.result.day)+' · '+esc(g.result.note):
    a.leaseIds.length?'Open since day '+esc(g.day):'Rental ended')+'</p>';
}
export function ambitions(ui,a,id,esc,back){
  if(!a.bookmark)return '';
  const opts=Object.entries(goals).map(([k,v])=>
    `<button class="btn" data-a="storyGoal" data-v="${id}" data-goal="${k}" data-back="${+back}"${ui.ptAttr(ui.g.company.active)}${a.bookmark.goal?.kind===k&&!a.bookmark.goal.result?' disabled':''}>${v}</button>`).join('');
  return storyAim(a,esc)+'<details><summary>'+(a.bookmark.goal?'Choose a new goal':'Set a personal goal')+
    '</summary>Only future events count. Owner or staff can help. No deadlines, bonuses or extra visits. Changing goals replaces the current one.'+opts+'</details>';
}
function history(a){
  const events=a.events||[];
  return Object.values(a.bookmark?.memory||{}).filter(e=>e&&!events.some(v=>v.kind===e.kind))
    .concat(events).sort((x,y)=>x.day-y.day);
}
export function chapter(s,a){
  const leases=a.leaseIds.map(id=>s.leases[id]).filter(l=>l && accountFor(s,l.id)===a);
  const l=leases.find(l=>l.id===a.bookmark?.lease)||leases[0];
  const live=l && profile(s.tenants[l.tenant],l);
  const life=a.bookmark?.life || live?.life;
  const arc=Object.hasOwn(arcs,life)?arcs[life]:['First rental','A place for belongings.','More space','A familiar face'];
  const events=history(a), last=events.at(-1);
  const request=events.findLast(e=>['request','deferred','unfilled','lease_opened','request_closed'].includes(e.kind));
  const returned=events.findLast(e=>e.kind==='return');
  const helped=events.findLast(e=>e.kind==='help');
  const again=leases.some(v=>v.connection?.visit?.count>1);
  const pending=s.cr01?.pending?.accountId===a.id;
  const title=!l?'The last rental closed':pending?'Looking for another space':leases.length>1?arc[2]:
    request?.kind==='deferred'||request?.kind==='unfilled'?'Staying with one space':
    returned?arc[3]:helped?'A helping hand':again?'A familiar face':arc[0];
  const line=!l?last?.note||'No current rentals.':pending?'An additional space is under review.':
    leases.length>1?leases.length+' current rentals, each with its own belongings.':
    returned?.leaseId===l.id?returned.note:helped?.leaseId===l.id?helped.note:arc[1];
  return {title,line,life,leases,pending,last,returned,helped};
}
export function journal(ui,esc){
  const followed=[],recent=[];
  for(const [k,p] of ui.g.company.props.entries()){
    const s=p.sim.s;
    for(const a of Object.values(s.customerAccounts||{})){
      if(!a.bookmark&&!a.events?.some(e=>['request','return','help'].includes(e.kind)))continue;
      const c=chapter(s,a);
      (a.bookmark?followed:recent).push({a,k,p,c,day:c.last?.day||a.bookmark?.day||0});
    }
  }
  const open=followed.filter(({a})=>a.leaseIds.length&&a.bookmark.goal&&!a.bookmark.goal.result).length;
  const achieved=followed.filter(({a})=>a.bookmark.goal?.result).length;
  followed.sort((x,y)=>Number(y.c.pending)-Number(x.c.pending)||y.day-x.day);
  const rows=followed.concat(recent.sort((x,y)=>y.day-x.day).slice(0,4));
  const archives=(ui.g.company.propertySales?.archive||[]).filter(x=>Array.isArray(x.stories));
  const past=archives.map(x=>`<details class="chapter"><summary>${esc(x.name)} · Sold day ${esc(x.saleDay)}</summary>${x.stories.map(a=>`<p><b>${esc(a.name)}</b> · ${esc(a.life)}<br>${esc(a.note)}</p>`).join('')}</details>`).join('');
  return '<h3>People along the way</h3>'+(followed.length?
    `<p>${followed.length} followed · ${open} open goals · ${achieved} met</p>`:'<p class="note">Follow a tenant from Business → Tenants. Their story stays with the property. Following never changes their rent or how often they visit.</p>')+
    rows.map(({a,k,p,c})=>`<article class="chapter"><small>${esc(p.name)} · ${a.bookmark?'Following since day '+esc(String(a.bookmark.day)):'Recently active'}</small>
    <h3>${esc(a.name)} · ${esc(c.title)}</h3>${c.line===a.bookmark?.goal?.result?.note?'':'<p>'+esc(c.line)+'</p>'}${storyAim(a,esc)}
    <details><summary>Read the chapters</summary>${pages(p.sim.s,a).map(r=>`<p><b>${r.date<1?'At opening':'Day '+esc(r.date)} · ${esc(r.name)}</b><br>${esc(r.text)}</p>`).join('')}</details>
    <details><summary>Rental history</summary>${a.events.slice(-8).reverse().map(e=>'<p>Day '+esc(String(e.day))+' · '+esc(e.note)+'</p>').join('')||'No recorded changes yet.'}</details>
    ${c.leases.map(l=>`<button class="btn" data-a="storyLease" data-v="${l.id}"${ui.ptAttr(k)}>Unit ${esc(String(p.sim.s.objects[l.unit].num))} · ${esc(a.name)}</button>`).join('')}
    ${!c.leases.length&&a.bookmark?`<button class="btn" data-a="storyArchive" data-v="${esc(a.id)}"${ui.ptAttr(k)}>Stop following</button>`:''}</article>`).join('')+past;
}

// Authored interpretations of actual account events. No elapsed-time unlocks,
// substitute prospects, fictional payments, promises or off-site claims.
const paths={
  'market trader':[
    'A clear route to the scales can matter more than an extra shelf.',
    'The question for market day is which stock can come out first.',
    'Another unit would separate reserve stock from the next market load.',
    'A little more room for stock, with two rents to keep in mind.',
    'The market rental has closed. The account history stays here.'],
  'studio move':[
    'A flat box hides a whole body of work. Keep the prints away from heavy cases.',
    'The studio kit is back in use. Check what was within reach.',
    'Could finished work and supplies use separate spaces?',
    'There is now room to separate finished work and materials.',
    'The studio chapter here ends with the last rental.'],
  'downsizing':[
    'A fragile piece can be irreplaceable. Leave room between the glass and the furniture.',
    'This visit is a chance to see how the old household fits in its new space.',
    'Another space could make sorting the household easier.',
    'More than one room now holds a part of this household.',
    'The last room has closed. The rental record remains.'],
  'between homes':[
    'When home is in boxes, a single buried kit can turn a quick stop into a long search.',
    'The everyday kit matters again. Check how easy it was to reach.',
    'A second space could keep daily essentials separate from furniture.',
    'Daily essentials and furniture can now be stored apart.',
    'The last rental here has ended. The next address is their own story.']
};
export function pages(s,a){
  const c=chapter(s,a),path=paths[a.bookmark?.life]||paths[c.life];
  if(!Array.isArray(path))return [];
  const rows=[],events=history(a);
  const add=(date,name,text)=>rows.push({date,name,text});
  const first=c.leases.find(l=>l.id===a.bookmark?.lease)||c.leases[0];
  add(a.bookmark?.start??first?.start??events[0]?.day??a.bookmark?.day,'The beginning',path[0]);
  const last=kind=>events.findLast(e=>e.kind===kind);
  if(c.helped)add(c.helped.day,'A helping hand',c.helped.note);
  if(c.returned)add(c.returned.day,'Back at the door',path[1]+' '+c.returned.note);
  const call=last('tenant_call');
  if(call)add(call.day,'A conversation',call.note);
  const ask=last('request');
  if(ask)add(ask.day,'A change of plans',path[2]+' '+ask.note);
  const build=last('capacity_ordered');
  if(build)add(build.day,'Making room',build.note);
  const change=events.findLast(e=>['transfer','unfilled','deferred','lease_opened'].includes(e.kind));
  if(change&&(change.kind==='transfer'||ask&&change.day>=ask.day))add(change.day,change.kind==='transfer'?'A different door':
    change.kind==='lease_opened'?'A new rental':'No additional rental',change.note+
    (change.kind==='lease_opened'&&c.leases.length>1?' '+path[3]:''));
  if(!first&&last('lease_closed'))add(last('lease_closed').day,'Closing the chapter',path[4]);
  return rows.sort((x,y)=>x.date-y.date);
}
export function progressInfo(ti){
  if(!ti?.next||!ti.n||!ti.eligible)return null;
  const gap=Math.max(0,Math.round((ti.next.roll-ti.roll)*100)), sites=Math.max(0,ti.next.props-ti.n);
  const rows=ti.eligible.map(({sim,name})=>{
    const ready=sim.objs('unit').filter(o=>unitInService(sim.s,o)&&o.commercial==='ready');
    const potential=ready.reduce((v,u)=>v+Math.round(sim.askFor(u)*100),0);
    return {name,ready:ready.length,potential};
  });
  return {gap,sites,rows,total:rows.reduce((v,p)=>v+p.potential,0)};
}
