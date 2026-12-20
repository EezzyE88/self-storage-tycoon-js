import {accountFor,chapter} from './stories.js';
import {movingOffers,openMove,forecast,leaveMove} from './moving.js';
import {arrange,inspect} from './packing.js';

const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const title={6:'Load cart',17:'Transfer',22:'Organize'};
const button=(value,text,attr='')=>`<button data-a="moving" data-v="${value}" ${attr}>${text}</button>`;
export function movingEntry(offers) {
  if(!offers.length) return '';
  return `<button class="btn pri move-entry" data-a="moving" data-v="list">${escapeText(offers[0].name)} · ${offers[0].unit} · Help with glass</button>`;
}
export function cancelMoving(ui) {
  if(ui.moving) leaveMove(ui.moving.sim,ui.moving.token);
  ui.moving=null;
}
function panel(ui,name,body,actions='',focus,pass=false) {
  const root=ui.$('modal'), top=root.querySelector('.move-body')?.scrollTop||0;
  const expanded=focus && root.querySelector('.move-brief')?.open;
  root.innerHTML=`<div class="modal-bg"><section class="modal move-panel" role="dialog" aria-modal="true" aria-label="${name}">
    <h2 tabindex="-1">${name}</h2><div class="move-body">${body}</div>
    <footer>${button('close',actions?'Back':'Done')}${pass?button('pass','Pass'):''}${actions}</footer></section></div>`;
  if(ui.moving && !pass)root.querySelector('footer').insertAdjacentHTML('afterbegin',button('pass','Pass'));
  if(expanded && root.querySelector('.move-brief'))root.querySelector('.move-brief').open=true;
  if(focus)root.querySelector('.move-body').scrollTop=top;
  (root.querySelector('[data-v="'+focus+'"]')||root.querySelector('h2')).focus({preventScroll:true});
}

export function moveAction(ui,v,target,elapsed) {
  const sim=ui.sim;
  if(v==='close'||v==='pass') {
    if(v==='pass'){
      const q=ui.moving?.q||ui.featuredMove;
      if(q && movingOffers(sim).some(o=>o.key===q.key)){
        ui.passedVisit=q.key.split('-')[0];
        ui.rhythm?.pass(q);
      }
    }
    ui.featuredMove=null;
    ui.closeModal();ui.renderFeed(true);return;
  }
  if(v==='list') {
    cancelMoving(ui);
    ui.requestPanel=false;
    ui.pauseForPopup('modal');
    const offers=movingOffers(sim);
    offers.sort((a,b)=>Number(b.key===target)-Number(a.key===target)||
      Number(!!ui.rhythm?.declined(a))-Number(!!ui.rhythm?.declined(b))||a.wait-b.wait);
    ui.featuredMove=offers[0];
    const people=new Map();
    for(const q of offers){
      if(!people.has(q.lease))people.set(q.lease,[]);
      people.get(q.lease).push(q);
    }
    const rows=Array.from(people.values(),(group,i)=>{
      const q=group[0],a=accountFor(sim.s,q.lease);
      const past=a&&chapter(sim.s,a);
      return `<article class="chapter">
        ${i?'<h3>'+escapeText(q.name)+' · '+q.unit+'</h3>':''}
        <small>Floor ${q.floor} · ${q.wait} game minutes left${a?.bookmark?' · Following':''}</small>
        ${i?'<p>“'+q.p.voice+' '+q.p.ask+'”</p>':''}
        ${q.previous?'<p>Last time · '+escapeText(q.previous)+'</p>':past?.pending?'<p>Also looking for another space.</p>':''}
        ${group.map(o=>button(o.key,o.id===17?'Review transfer to '+o.dest+' · $'+o.price+'/mo':o.id===6?'Plan a cart load':'Plan a clear aisle')).join('')}
        </article>`;
    }).join('');
    panel(ui,offers.length?`${escapeText(offers[0].name)} · ${offers[0].unit}`:'Moving requests',`
      ${offers.length?`<p>“${offers[0].p.voice} ${offers[0].p.ask}”</p>`:''}
      ${Number.isFinite(elapsed)?'<p><b>Paused · '+elapsed+' min advanced</b> · '+offers[0].wait+' game minutes left for this visit.</p>':''}
      <p>Choose one way to help. Back keeps the offer open while they’re here. Pass skips the featured visit without penalty.</p>
      <div class="move-list">${rows||'No current requests.'}</div>
      ${offers.some(o=>o.id===17)?'<p>Transfer keeps size and climate at or below current rent.</p>':''}
      <p>Only confirmed work is saved.</p>`,button('quiet','Quiet today'),null,!!offers.length);
    return;
  }
  if(v==='quiet') {ui.moveQuiet=sim.day;moveAction(ui,'close');return;}
  if(/^\d+-/.test(v)) {
    const claim=openMove(sim,v);
    if(!claim) return moveAction(ui,'list');
    ui.moving={sim,...claim,plan:[null,null,null,null],undo:[],item:0,trip:0,turn:false};
    v='open';
  }
  const d=ui.moving;
  if(!d || d.sim!==sim) return moveAction(ui,'close');
  const {q,plan}=d, box=q.box;
  if(v==='owner'||v==='staff') {
    const r=sim.dispatch({type:'moving',token:d.token,plan,delegate:v==='staff',escort:d.escort});
    cancelMoving(ui);
    const service=r.ok && sim.s.leases[q.lease]?.connection?.last;
    // Illustrate the confirmed handoff in the receipt. This is not a
    // second yard actor, a movement instruction or a claim about travel.
    const handoff=`<svg class="handoff-art" viewBox="0 0 230 76" aria-hidden="true">
      <rect x="65" y="2" width="100" height="68" rx="3" fill="#e1c6a8"/>
      <path stroke="#bd7747" stroke-width="5" d="M70 13h90M70 21h90M70 29h90M70 37h90"/>
      <rect x="70" y="42" width="90" height="27" fill="#473d36"/>
      <path stroke="#616155" stroke-width="3" d="M8 70h214"/>
      <g fill="#466284"><circle cx="55" cy="19" r="10"/><rect x="43" y="30" width="25" height="38" rx="6"/></g>
      <g fill="#236a5b"><circle cx="175" cy="19" r="10"/><rect x="162" y="30" width="25" height="38" rx="6"/></g>
      <path stroke="#466284" stroke-width="8" d="M60 35l25 10"/><path stroke="#236a5b" stroke-width="8" d="M170 35l-25 10"/>
      <g class="passing"><rect x="94" y="27" width="42" height="30" rx="2" fill="#eca950" stroke="#784721"/><path stroke="#fff0c8" stroke-width="5" d="M115 27v14"/><g fill="#ebbb93"><circle cx="94" cy="46" r="5"/><circle cx="136" cy="46" r="5"/></g></g></svg>`;
    const receipt=service?`${handoff}<div class="handoff"><b>${escapeText(q.name)}</b><b>${escapeText(service.by)}</b></div><p>${escapeText(service.note)}</p>`:'';
    const review=service && accountFor(sim.s,q.lease) && ui.g.company?
      `<button class="btn" data-a="personCard" data-v="${q.lease}"${ui.ptAttr(ui.g.company.active)}>Remember ${escapeText(q.name)} · Record and goals</button>
       <button class="btn" data-a="inspectLoad" data-v="${q.lease}"${ui.ptAttr(ui.g.company.active)}>See unit ${q.dest||q.unit} · pause at the door</button>`:'';
    panel(ui,r.ok?'Work confirmed':'Plan released',`${receipt}<p>${escapeText(r.msg)}</p>${review}`);
    return;
  }
  let note='';
  const replace=next=>{
    const check=inspect(box,next);
    if(check.error){note=check.error;return;}
    d.undo.push(plan);
    if(d.undo.length>32) d.undo.shift();
    d.plan=next;
    d.item=Math.max(0,next.indexOf(null));d.turn=false;
  };
  const [op,n]=v.split(':');
  if(op==='item'){d.item=+n;d.turn=!!plan[n]?.turn;}
  if(op==='escort') d.escort=!d.escort;
  if(op==='trip') d.trip=+n;
  if(op==='turn') d.turn=!d.turn;
  if(op==='undo' && d.undo.length) d.plan=d.undo.pop();
  if(op==='reset') {replace(plan.map(()=>null));d.trip=0;}
  if(op==='assist') {replace(arrange(box,!!+n));d.trip=0;}
  if(op==='cell') {
    const next=plan.slice();
    next[d.item]={at:+n,turn:d.turn,trip:d.trip};
    replace(next);
  }
  const f=forecast(sim,q,d.plan,d.escort), cols=box.cols, count=cols*box.rows;
  const selected=box.items[d.item];
  const items=box.items.map((it,i)=>button('item:'+i,
    `${d.plan[i]?(box.cart?'T'+(1+d.plan[i].trip)+' ':'✓ '):''}${it.name}<small>${it.w}×1 · ${it.weight} wt</small>`,`aria-pressed="${i===d.item}"`)).join('');
  let grid='';
  for(let j=0;j<count;j++) {
    const aisle=!box.cart && j%cols===Math.floor(cols/2);
    const i=f.cells.get(d.trip*count+j);
    const name=box.items[i]?.name;
    const mark=aisle?'Aisle':name?[box.items[0].name,'Glass','Kit','Bins'][i]:'·';
    const preview=d.plan.slice();
    preview[d.item]={at:j,turn:d.turn,trip:d.trip};
    const valid=!aisle&&!inspect(box,preview).error;
    grid+=button('cell:'+j,mark,`class="cargo c${i}${valid?' fits':''}" aria-label="Row ${1+Math.floor(j/cols)}, column ${1+j%cols}, ${name|| (aisle?'aisle':'empty')}${valid?', fits '+selected.name:''}" ${aisle?'disabled':''}`);
  }
  const quote=q.id===17?`<p>Move to ${q.dest} · drive-up F1, same climate. $${q.rent} → $${q.price}/mo from day ${q.bill}. $0 today. Same lease. Old unit needs cleaning. Cancel to stay.</p>`:'';
  const request=q.id===6?'Help me load. Separate glass from furniture by trip for extra care. Kit near the handle.':
    'Glass opposite furniture · kit by the door for easy access.';
  const status=f.trips?`${f.trips} trip${f.trips===1?'':'s'} · ${f.safe?'Glass protected':'Glass exposed'} · ${f.easy?'Kit handy':'Kit buried'}<br>
    ${q.wait} → ${f.wait} visit min · up to +${f.gain} satisfaction pts<br>
    ${f.owner?'Owner '+(f.minutes+f.terms)+' min':'Owner unavailable'} · Porter ${f.porter?escapeText(f.porter.name)+' '+f.minutes+'m':'out'}${f.terms?' · Manager '+(f.manager?'10m':'out'):''}`:'Place all four groups. No loose stacks.';
  const trips=box.cart?[0,1].map(i=>button('trip:'+i,`Trip ${i+1} · ${f.weights[i]}/8`,`aria-pressed="${d.trip===i}"`)).join(''):`<b>Load ${f.weights[0]}/10</b>`;
  const option=(care,label)=>{
    const fit=forecast(sim,q,arrange(box,care),d.escort);
    return button('assist:'+Number(care),`${label}<br>${fit.minutes+fit.terms} min · +${fit.gain} pts max<br>${fit.trips} trip${fit.trips===1?'':'s'} · ${fit.safe?'glass apart':'glass exposed'}`);
  };
  const available=f.trips?f:forecast(sim,q,arrange(box,false),d.escort);
  const porter=available.porter;
  const coverage=porter?`Porter ${escapeText(porter.name)} · ${Math.round(60*sim.workRemaining(porter))} work min left${q.lastWorker===porter.id?' · helped last time':''}`:'No free porter for this plan';
  panel(ui,`${escapeText(q.name)} · ${q.unit}`,`
    <b>${title[q.id]} · ${q.size} · ${q.access} F${q.floor} ${q.cart?'· Cart '+q.cart:''}</b>
    ${quote}<p class="spoken">“${q.p.ask}”</p>
    <details class="move-brief"><summary>${q.p.life} · ${porter?escapeText(porter.name)+' available':'Check staffing'} · Details</summary>
    <p>${q.p.personality} · “${q.p.voice}”</p>
    ${q.previous?`<p>Last time · ${escapeText(q.previous)}${q.ready?' · Kit already handy saves 5 min on a handy layout.':''}</p>`:''}
    <small>${q.weights}<br>${request}</small>
    <p>${coverage}${q.id===17?' · Manager approval uses 10 min':''}. Delegating preserves owner minutes.</p></details>
    <div class="move-row layouts">${option(false,'Quick layout')}${option(true,'Protect glass')}</div>
    <div class="move-row">${items}</div>
    <div class="move-row">${trips}${button('turn',d.turn?'Vertical':'Rotate',selected.w===1?'disabled':'')}${button('undo','Undo',d.undo.length?'':'disabled')}${button('reset','Reset')}</div>
    <div role="status" class="move-note">${note||'Dotted spaces fit '+selected.name+' · '+(d.turn?'vertical':'across')}</div>
    <div class="move-grid ${box.cart?'trolley':''}" style="grid-template-columns:repeat(${cols},1fr);max-width:${cols*59}px">${grid}</div>
    <center>${box.cart?'Cart handle':'↓ Door'}</center>
    ${box.cart?`<div class="move-row">${button('escort',d.escort?'Escort if reachable · +5 min':'Tenant returns cart · Tap to escort (+5 min)',`aria-pressed="${!!d.escort}"`)}</div>`:''}
    <details><summary>Placement list and rules</summary><small>${d.plan.map((p,i)=>p?box.items[i].name+' · row '+(1+Math.floor(p.at/cols))+', column '+(1+p.at%cols)+(p.turn?' vertical':''):'').filter(Boolean).join(' / ')}</small>
    <small>Pass without penalty. Tap any item to move it. Staff use the same layout. Extra care takes time. Exposed glass earns less goodwill, never a damage fee.</small></details>`,
    `<div class="move-totals" aria-live="polite">${status}</div>${button('staff','Delegate',f.delegate?'':'disabled')}${button('owner','Confirm',f.owner?'':'disabled')}`,v==='open'?null:v);
}
