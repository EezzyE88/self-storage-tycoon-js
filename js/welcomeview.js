import { nextWelcome, openWelcome, leaveWelcome } from './welcome.js';
import { fmtTime, dayOf } from './sim.js';
import { ACCESS_HOURS } from './data.js';

const esc = v => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn = (v,label,attr='') => `<button data-a="welcome" data-v="${v}" ${attr}>${label}</button>`;
export function welcomeEntry(sim,q=nextWelcome(sim)) {
  return q ? btn('open-'+q.id,'Welcome · Unit '+q.num,'class="btn pri move-entry"') : '';
}
export function cancelWelcome(ui) {
  if (ui.welcome) leaveWelcome(ui.welcome.sim,ui.welcome.token);
  ui.welcome=null;
}

// Project the MG-01 door frame onto a small reception card. Decorative only.
// Width follows frontage, depth follows the axis leading away from the door.
function miniature(q, tour) {
  const w = Math.min(108,58+q.L*12), d = Math.min(56,24+q.D*7);
  const slats = Array.from({length:7},(_,i)=>`<path d="M6 ${-6-i*5}h${w-12}" stroke="#905323" stroke-width="1.2"/>`).join('');
  return `<svg viewBox="0 0 300 104" aria-hidden="true">
    <rect width="300" height="104" rx="12" fill="#c8dad5"/>
    <path fill="#abc2bd" d="M0 70L300 34V104H0Z"/>
    <path fill="#738b8c" d="M0 95L300 55V104H0Z"/>
    <path stroke="#f8e4ad" stroke-width="2" stroke-dasharray="12 8" d="M0 102L300 68"/>
    <g transform="translate(42 77)">
      <path fill="#385863" d="M0 0h${w}l${d} -17v-48l-${d} 17Z"/>
      <path fill="#e9e1cf" d="M0 0v-48h${w}V0Z"/>
      <path fill="#f9f6e9" stroke="#869e99" d="M-3 -48l${d} -17h${w+6}l-${d} 17Z"/>
      <rect x="5" y="-40" width="${w-10}" height="40" rx="2" fill="#eba356"/>
      ${slats}<rect x="${w/2-8}" y="-9" width="16" height="3" rx="1" fill="#253c46"/>
      <rect x="${w/2-21}" y="-47" width="42" height="14" rx="3" fill="#163f4a"/>
      <text x="${w/2}" y="-36" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${q.num}</text>
    </g>
    <g transform="translate(213 46)">
      <ellipse cx="17" cy="37" rx="30" ry="5" fill="#203b4255"/>
      <path d="M-4 33L44 27M2 33V14M38 28V9" stroke="#274b54" stroke-width="4"/>
      <circle cx="2" cy="36" r="5" fill="#19333c"/><circle cx="37" cy="31" r="5" fill="#19333c"/>
      <path fill="#18665f" d="M-5 11L36 5L45 10L4 16Z"/>
      <path fill="#fff9df" d="M-4 11L4 16V32L-4 27Z"/>
      <path fill="#dfb877" d="M4 16L45 10V26L4 32Z"/>
      <path stroke="#fff3d2" stroke-width="6" d="M23 13V29"/>
    </g>
    ${tour?'<path d="M200 87Q140 100 87 82l7 8m-7-8 12-2" fill="none" stroke="#fff" stroke-width="3"/>':''}
  </svg>`;
}

export function welcomeAction(ui,v) {
  const sim=ui.sim, root=ui.$('modal');
  if (v.startsWith('open-')) {
    cancelWelcome(ui);
    const claim=openWelcome(sim,Number(v.slice(5)));
    if (!claim) { ui.closeModal(); ui.toast('This arrival changed. Check the Hub.'); return; }
    ui.requestPanel=false;
    ui.pauseForPopup('modal');
    ui.welcome={...claim,sim,kind:'note'};
  }
  const d=ui.welcome;
  if (!d || d.sim!==sim) {cancelWelcome(ui);return;}
  if (v==='back' || v==='quiet') {
    if (v==='quiet') ui.welcomeQuiet=sim.day;
    ui.closeModal();ui.renderFeed(true);return;
  }
  if (['owner','staff','routine'].includes(v)) {
    const r=sim.dispatch({type:'welcome',token:d.token,kind:d.kind,actor:v});
    cancelWelcome(ui);
    ui.renderFeed(true);
    const title=!r.ok?'Review needed':v==='routine'?'Standard arrival':d.kind==='note'?'Arrival note sent':'Route checked';
    root.innerHTML=`<div class="modal-bg"><section class="modal move-panel welcome" role="dialog" aria-label="Welcome outcome">
      <h2>${title} · ${d.card.num}</h2><p role="status">${esc(r.msg)}</p>
      <button class="btn" data-a="modalClose">Done</button></section></div>`;
    root.querySelector('button').focus();
    return;
  }
  if (v==='note' || v==='tour') d.kind=v;
  const q=d.card, p=q.plans[d.kind], tour=d.kind==='tour';
  const route=q.interior ? (q.floor>1?'Loading area → lift → floor '+q.floor:'Loading area → ground-floor hall') : 'Drive to the '+q.face+'-facing door';
  const directions=q.gate==null?'Check gate access in Operations.':('Gate on the '+q.gateSide+' half of the map · '+route+'.');
  const access=ACCESS_HOURS.map(h=>fmtTime(h*60)).join(' – ');
  const hours=q.gate==null?'No usable gate route. Check Operations before giving directions.':
    !p.fits?'Too little time before arrival or day end. Choose a shorter plan or standard arrival.':
    `<b>+${(p.gain*100).toFixed(1)} satisfaction points</b><br>Owner ${p.owner?p.minutes+' min':'busy'} · Clerk ${p.clerk?p.desk+' min':'unavailable'}${tour?' · Porter '+(p.porter?p.field+' min':'unavailable'):''}`;
  const option=(kind,name)=>btn(kind,name+'<small>'+q.plans[kind].minutes+' min</small>',`aria-pressed="${kind===d.kind}"`);
  root.innerHTML=`<div class="modal-bg"><section class="modal move-panel welcome" role="dialog" aria-modal="true" aria-label="New rental preparation">
    <h2 tabindex="-1">Welcome · Unit ${q.num}</h2>
    <div class="move-body">
      <b>Due day ${dayOf(q.at)} · ${fmtTime(q.at)} · ${esc(q.size)} ${q.climate?'climate':''} ${q.interior?'interior':'drive-up'}</b>
      ${miniature(q,tour)}
      <p>“${q.deskClosed?'The office will be closed. How do I get in?':q.interior?'Where do I unload and find my door?':'Can I drive straight to my unit?'}”</p>
      <div class="move-row">${option('note','Send directions')}${option('tour','Check route too')}</div>
      <p>${directions} Access ${access}.</p>
      <p>${tour?'Check the approach and door. Send a personal walkthrough. No repairs.':'Send a route and hours. Especially useful outside office hours.'}</p>
      <div class="move-row">${btn('routine','Standard · 0 min')}${btn('quiet','Quiet today')}</div>
      <small>Standard leaves the visit unchanged. Cancel or quiet keeps this offer in the Hub until arrival.</small>
    </div>
    <footer><div class="move-totals" role="status">${hours}</div>${btn('back','Cancel')}${btn('staff','Delegate',p.staff?'':'disabled')}${btn('owner','Confirm',p.owner?'':'disabled')}</footer>
    </section></div>`;
  (root.querySelector('[aria-pressed="true"]') || root.querySelector('h2')).focus({preventScroll:true});
}
