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
    a.bookmark={v:1,day:sim.day,life:profile(sim.s.tenants[l.tenant],l).life,lease:id};
  }
  return true;
}
export function chapter(s,a){
  const leases=a.leaseIds.map(id=>s.leases[id]).filter(l=>l && accountFor(s,l.id)===a);
  const l=leases.find(l=>l.id===a.bookmark?.lease)||leases[0];
  const live=l && profile(s.tenants[l.tenant],l);
  const life=live?.life || a.bookmark?.life;
  const arc=Object.hasOwn(arcs,life)?arcs[life]:['First rental','A place for belongings.','More space','A familiar face'];
  const events=a.events||[], last=events.at(-1);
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
  const rows=followed.concat(recent.sort((x,y)=>y.day-x.day).slice(0,4));
  return '<h3>People along the way</h3><p class="note">Follow a tenant from Business → Tenants. Their story stays with the property. Following never changes their rent or how often they visit.</p>'+
    rows.map(({a,k,p,c})=>`<article class="chapter"><small>${esc(p.name)} · ${a.bookmark?'Following since day '+esc(String(a.bookmark.day)):'Recently active'}</small>
    <h3>${esc(a.name)} · ${esc(c.title)}</h3><p>${esc(c.line)}</p>
    <details><summary>Rental history</summary>${a.events.slice(-8).reverse().map(e=>'<p>Day '+esc(String(e.day))+' · '+esc(e.note)+'</p>').join('')||'No recorded changes yet.'}</details>
    ${c.leases.map(l=>`<button class="btn" data-a="storyLease" data-v="${l.id}"${ui.ptAttr(k)}>Unit ${esc(String(p.sim.s.objects[l.unit].num))} · Meet ${esc(a.name)}</button>`).join('')}
    ${!c.leases.length&&a.bookmark?`<button class="btn" data-a="storyArchive" data-v="${esc(a.id)}"${ui.ptAttr(k)}>Stop following</button>`:''}</article>`).join('');
}
