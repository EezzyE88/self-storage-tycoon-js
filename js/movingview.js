import {movingOffers,openMove,forecast,leaveMove} from './moving.js';
import {arrange,inspect} from './packing.js';

const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const title={6:'Load cart',17:'Transfer',22:'Organize'};
const button=(value,text,attr='')=>`<button data-a="moving" data-v="${value}" ${attr}>${text}</button>`;
export function movingEntry(offers) {
  if(!offers.length) return '';
  return `<button class="btn pri move-entry" data-a="moving" data-v="list">Moving help · ${escapeText(offers[0].name)} · ${offers[0].unit} · ${offers.length} option${offers.length===1?'':'s'}</button>`;
}
export function cancelMoving(ui) {
  if(ui.moving) leaveMove(ui.moving.sim,ui.moving.token);
  ui.moving=null;
}
function panel(ui,name,body,actions='',focus) {
  const root=ui.$('modal'), top=root.querySelector('.move-body')?.scrollTop||0;
  root.innerHTML=`<div class="modal-bg"><section class="modal move-panel" role="dialog" aria-modal="true" aria-label="${name}">
    <h2 tabindex="-1">${name}</h2><div class="move-body">${body}</div>
    <footer>${button('close',actions?'Cancel':'Done')}${actions}</footer></section></div>`;
  if(focus) root.querySelector('.move-body').scrollTop=top;
  (root.querySelector('[data-v="'+focus+'"]')||root.querySelector('h2')).focus({preventScroll:true});
}

export function moveAction(ui,v) {
  const sim=ui.sim;
  if(v==='close') {ui.closeModal();ui.renderFeed(true);return;}
  if(v==='list') {
    cancelMoving(ui);
    ui.requestPanel=false;
    ui.pauseForPopup('modal');
    const offers=movingOffers(sim);
    const rows=offers.map(q=>button(q.key,`<b>${title[q.id]} · ${q.unit}</b> ${escapeText(q.name)} ${q.id===17?
      '→ '+q.dest+' · drive-up · $'+q.price+'/mo':q.id===6?'· Cart '+q.cart:'· Clear my aisle'}`)).join('');
    panel(ui,'Moving requests',`<p>Paused · One service per visit. Tenants continue on their own if you pass.</p>
      <div class="move-list">${rows||'No current requests.'}</div>
      <p>Transfers need a bulky cart visit and a ready drive-up of the same size and climate at or below current rent. Otherwise the tenant stays.</p>
      <p>Drafts reset on close or reload. Confirmed work stays in your save.</p>`,button('quiet','Quiet today'));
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
    panel(ui,r.ok?'Work confirmed':'Plan released',`<p>${r.msg}</p>`);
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
    grid+=button('cell:'+j,mark,`class="cargo c${i}" aria-label="Row ${1+Math.floor(j/cols)}, column ${1+j%cols}, ${name|| (aisle?'aisle':'empty')}" ${aisle?'disabled':''}`);
  }
  const quote=q.id===17?`<p>Move to ${q.dest} · drive-up F1, same climate. $${q.rent} → $${q.price}/mo from day ${q.bill}. $0 today. Same lease. Old unit needs cleaning. Cancel to stay.</p>`:'';
  const request=q.id===6?'Help me load. Separate glass from furniture by trip for extra care. Kit near the handle.':
    'Glass opposite furniture · kit by the door for easy access.';
  const status=f.trips?`${f.trips} trip${f.trips===1?'':'s'} · ${f.safe?'Glass protected':'Glass exposed'} · ${f.easy?'Kit handy':'Kit buried'}<br>
    ${q.wait} → ${f.wait} visit min · up to +${f.gain} satisfaction pts<br>
    ${f.owner?'Owner '+(f.minutes+f.terms)+' min':'Owner unavailable'} · Porter ${f.porter?escapeText(f.porter.name)+' '+f.minutes+'m':'out'}${f.terms?' · Manager '+(f.manager?'10m':'out'):''}`:'Place all four groups. No loose stacks.';
  const trips=box.cart?[0,1].map(i=>button('trip:'+i,`Trip ${i+1} · ${f.weights[i]}/8`,`aria-pressed="${d.trip===i}"`)).join(''):`<b>Load ${f.weights[0]}/10</b>`;
  panel(ui,`${title[q.id]} · ${q.unit}`,`
    <b>${q.size} · ${q.access} F${q.floor} ${q.cart?'· Cart '+q.cart:''}</b>
    ${quote}<p><b>${escapeText(q.name)}</b> · ${q.p.personality} · ${q.p.life}<br>“${q.p.voice} ${q.p.ask}”</p>
    ${q.previous?`<p>Last time · ${escapeText(q.previous)}${q.ready?' · Kit already handy saves 5 min on a handy layout.':''}</p>`:''}
    <small>${request}</small>
    <div class="move-row">${button('assist:0','Quick layout')}${button('assist:1','Protect glass')}</div>
    <div class="move-row">${items}</div>
    <div class="move-row">${trips}${button('turn',d.turn?'Vertical':'Rotate',selected.w===1?'disabled':'')}${button('undo','Undo',d.undo.length?'':'disabled')}${button('reset','Reset')}</div>
    <div role="status" class="move-note">${note||'Tap a space for '+selected.name+' · '+(d.turn?'vertical':'across')}</div>
    <div class="move-grid ${box.cart?'trolley':''}" style="grid-template-columns:repeat(${cols},1fr);max-width:${cols*59}px">${grid}</div>
    <center>${box.cart?'Cart handle':'↓ Door'}</center>
    ${box.cart?`<div class="move-row">${button('escort',d.escort?'Escort if reachable · +5 min':'Tenant returns cart · Tap to escort (+5 min)',`aria-pressed="${!!d.escort}"`)}</div>`:''}
    <small>${d.plan.map((p,i)=>p?box.items[i].name+' · row '+(1+Math.floor(p.at/cols))+', column '+(1+p.at%cols)+(p.turn?' vertical':''):'').filter(Boolean).join(' / ')}</small>
    <small>Tap any item to move it. Staff use the same layout. Extra care takes time. Exposed glass earns less goodwill, never a damage fee.</small>`,
    `<div class="move-totals" aria-live="polite">${status}</div>${button('staff','Delegate',f.delegate?'':'disabled')}${button('owner','Confirm',f.owner?'':'disabled')}`,v==='open'?null:v);
}
