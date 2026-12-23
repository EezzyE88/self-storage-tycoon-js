// MG-16: stock the shop from the actual carton contents and fixture allocation (js/hub.js retailJobPlan).
// Pick up a carton, then tap the displays that are waiting for it. Placing is staged here only; Finish commits the ordinary
// retail job once. The screen updates in place, so a tap never replays the panel's entrance.
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const HUES = ['#c9803d', '#4f86b5', '#6f9a58', '#b45c62', '#8a6db0', '#c2a03c', '#4c9c97', '#8b6f55'];
const spot = (id, n) => id + '|' + n;
export function supplyPick(R, id) { // returns true when something changed
  const row = R.rows.find(r => r.id === id); if (!row || R.checked.has(id)) return false;
  if (R.sel === id) { row.places.forEach((_, n) => R.placed.add(spot(id, n))); R.checked.add(id); R.sel = null; } else R.sel = id;
  return true;
}
export function supplyPlace(R, where) { // tap a display: the carton in hand goes where the plan has room for it
  const row = R.rows.find(r => r.id === R.sel); if (!row) return false;
  let hit = false; row.places.forEach((p, n) => { if (String(p.fx ?? 'back') === where && !R.placed.has(spot(row.id, n))) { R.placed.add(spot(row.id, n)); hit = true; } });
  if (hit && row.places.every((_, n) => R.placed.has(spot(row.id, n)))) { R.checked.add(row.id); R.sel = R.rows.find(r => !R.checked.has(r.id))?.id ?? null; }
  return hit;
}
export function retailActivityBody(session, xIcon) {
  const { receive, rows, checked, hours } = session, placed = session.placed || new Set(), sel = session.sel || null;
  const on = (r, n) => checked.has(r.id) || placed.has(spot(r.id, n)), hue = r => HUES[rows.indexOf(r) % HUES.length];
  const remaining = rows.filter(r => !checked.has(r.id)).length, title = receive ? 'Receive delivery' : 'Restock displays', cur = rows.find(r => r.id === sel);
  const spots = new Map();
  for (const r of rows) r.places.forEach((p, n) => { const k = String(p.fx ?? 'back'); if (!spots.has(k)) spots.set(k, { where: p.where, items: [] }); spots.get(k).items.push({ r, n, p }); });
  const names = {}; for (const x of spots.values()) names[x.where] = (names[x.where] || 0) + 1; const seen = {};
  const tiles = ({ r, n, p }) => { const k = Math.min(8, Math.max(1, Math.round(p.n / 3))); return `<span class="supply-tiles${on(r, n) ? ' in' : r.id === sel ? ' want' : ''}" style="--c:${hue(r)}">${'<i></i>'.repeat(k)}</span>`; };
  return `<div class="row"><h2 style="flex:1">${title}</h2><button class="x" data-a="modalClose" aria-label="Return job to the queue">${xIcon}</button></div>
    <div class="supply-progress" role="status">${remaining ? cur ? `Carry ${esc(cur.name)} to a lit display` : 'Pick up a carton' : 'Everything is in its place'}</div>
    <div class="supply-label">${receive ? 'On the counter' : 'From the backroom'} · ${rows.length - remaining} of ${rows.length} put away</div>
    <div class="supply-lines">${rows.map(r => `<button class="supply-line${checked.has(r.id) ? ' staged' : ''}${r.id === sel ? ' held' : ''}" data-a="hubRetailCheck" data-v="${esc(r.id)}" aria-pressed="${r.id === sel}" ${checked.has(r.id) ? 'disabled' : ''} style="--c:${hue(r)}">
      <span class="supply-box" aria-hidden="true"></span><span class="grow"><b>${esc(r.name)}</b><small>${checked.has(r.id) ? 'Put away' : r.id === sel ? 'In hand · tap again for all' : r.places.filter((_, n) => !on(r, n)).reduce((a, p) => a + p.n, 0) + ' items'}</small></span></button>`).join('')}</div>
    <div class="supply-label">Displays</div>
    <div class="supply-spots">${[...spots].map(([k, x]) => { const no = names[x.where] > 1 ? ' ' + (seen[x.where] = (seen[x.where] || 0) + 1) : '', want = x.items.filter(i => i.r.id === sel && !on(i.r, i.n)), n = want.reduce((a, i) => a + i.p.n, 0);
      return `<button class="supply-spot${want.length ? ' want' : ''}" data-a="hubRetailPlace" data-v="${esc(k)}" ${want.length ? '' : 'disabled'} aria-label="${esc(x.where + no)}${want.length ? ', put ' + n + ' here' : ''}"><span class="supply-head"><b>${esc(x.where + no)}</b><small>${want.length ? '+' + n : x.items.filter(i => on(i.r, i.n)).reduce((a, i) => a + i.p.n, 0) + ' in'}</small></span><span class="supply-shelf">${x.items.map(tiles).join('')}</span></button>`; }).join('')}</div>
    <p class="note">${receive ? 'The stock is already paid for. ' : ''}This takes ${esc(hours)}h of Owner time. Leaving returns the job with no hours used.</p>
    <div class="row wrap"><button class="btn pri" data-a="hubRetailFinish" ${remaining?'disabled':''}>Finish ${receive?'delivery':'restock'}</button><button class="btn" data-a="modalClose">Leave it for later</button></div>`;
}
export function retailActivityHtml(session, xIcon) {
  const title = session.receive ? 'Receive delivery' : 'Restock displays';
  return `<div class="modal-bg"><div class="modal supply-activity" role="dialog" aria-modal="true" aria-label="${title}">${retailActivityBody(session, xIcon)}</div></div>`;
}
