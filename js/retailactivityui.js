// MG-16: a phone-first checklist of the real carton/fixture destinations.
// A tap stages a line; confirmation commits nothing except the ordinary retail job.
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
export function retailActivityHtml(session, xIcon) {
  const { receive, rows, checked, hours, label } = session;
  const remaining = rows.filter(r => !checked.has(r.id)).length;
  const title = receive ? 'Receive delivery' : 'Restock displays';
  const caption = receive ? 'Stock is already paid for. Check what arrived and put each line in its allocated space.' : 'Bring existing backroom stock to the displays that need it.';
  return `<div class="modal-bg"><div class="modal supply-activity" role="dialog" aria-modal="true" aria-label="${title}">
    <div class="row"><h2 style="flex:1">${title}</h2><button class="x" data-a="modalClose" aria-label="Return job to the queue">${xIcon}</button></div>
    <small>Office counter · ${esc(label)} · ${esc(hours)}h Owner work</small>
    <p class="note">${caption} The clock is held. No extra cost.</p>
    <div class="supply-progress" role="status">${rows.length-remaining} of ${rows.length} supply lines ready</div>
    <div class="supply-lines">${rows.map(r => `<article class="supply-line ${checked.has(r.id)?'staged':''}">
      <div class="grow"><b>${esc(r.name)}</b><span class="supply-quantity">${r.n} items</span>
      <small>${r.places.map(p => esc(p.where) + ' · ' + p.n).join(' / ')}</small></div>
      <button class="btn ${checked.has(r.id)?'':'pri'}" data-a="hubRetailCheck" data-v="${esc(r.id)}" aria-pressed="${checked.has(r.id)}">${checked.has(r.id)?'Ready ✓':'Put away'}</button>
    </article>`).join('')}</div>
    <p class="note">Stock changes only when you finish. Leave at any time to return this job without using Owner hours.</p>
    <div class="row wrap"><button class="btn pri" data-a="hubRetailFinish" ${remaining?'disabled':''}>Finish ${receive?'delivery':'restock'}</button><button class="btn" data-a="modalClose">Leave for staff / later</button></div>
  </div></div>`;
}
