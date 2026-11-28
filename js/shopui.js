// Office Retail A1: Shop and Order screens (display and player actions only; no game time).
import { RETAIL, LINES, LINE_IDS, KIT_TEMPLATES, fmtC, unitsLabel, roomText, shopSummary, refC, wholesaleC, presetPrice, displayStock, displayFree, dockUnits, onOrderUnits,
  saleable, displayedIn, orderCheck, backordered, kitSinglesC, kitRefC, kitCostC, kitAvailable, retailBlocked, tierOff, backroomUsed, shopFloor } from './retail.js';
import { checkLayout, fixedCells, fxCells, FX_SIZE } from './shopfloor.js';
import { MIN_PER_DAY } from './data.js';
import { visitSummary, eventLabel, VISITS } from './retailvisits.js';
import { retailWorkDays, RETAIL_TASKS, placeCheck, budgetCapC, autoLineState, openingSpendC, shopAge } from './retail.js';
import { ownerLedger } from './economics.js';
import { fmtHours, fromMin } from './worktime.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const act = (o) => esc(JSON.stringify(o));
// A6: the top three limits by size, plus the largest sell-out, restocking gap and under-market price when they are not among them
const topLimits = (L) => { const t = L.slice(0, 3); for (const k of ['out', 'restock', 'under']) { const x = L.find((y) => y.k === k); if (x && !t.includes(x)) t.push(x); } return t; };
const btn = (label, o, cls = 'btn sm', extra = '') => `<button class="${cls}" data-a="shopDo" data-v="${act(o)}" ${extra}>${label}</button>`;
const pct = (x) => `${Math.round(x * 100)}%`;
const step = (c) => (c < 500 ? 10 : 50);
export const SHOP_TABS = [['stock', 'Stock & prices'], ['order', 'Order'], ['auto', 'Auto-buy'], ['displays', 'Displays'], ['deals', 'Kits & deals'], ['customers', 'Customers'], ['work', 'Work & staff'], ['log', 'Log']];

// Office panel row (keeps the five Office rows; replaces the basket row once the shop is set up).
export function shopRowHtml(sim, sup, money) {
  const s = sim.s, sh = s.shop;
  if (!sh) {
    const blocked = retailBlocked(s);
    return `<section class="office-row" aria-label="Moving supplies"><b>Supplies · ${sup.blocked ? 'Starts after the tutorial' : sup.on ? 'On' : 'Off'}</b><small>${sup.terms ? `Basket ${money(sup.terms.price, sup.terms.price % 1 !== 0)} · cost ${money(sup.terms.cost, sup.terms.cost % 1 !== 0)} · every second lease signed at the counter` : 'Not sold at this market'}</small><small>${sup.sold} sold in 30 days · ${money(sup.margin, sup.margin % 1 !== 0)} margin</small><div class="row wrap"><button class="toggle ${sup.on ? 'on' : ''}" data-a="policy" data-v="supplies" aria-label="Toggle moving supplies sales"></button><button class="btn sm" data-a="shopSetup" ${blocked ? 'disabled' : ''}>Set up shop</button></div></section>`;
  }
  const S = shopSummary(sim);
  return `<section class="office-row" aria-label="Shop"><b>Shop · ${S.blocked ? 'Starts after the tutorial' : S.on ? 'On' : 'Off'}</b><small>30 days: ${fmtC(S.revC)} sales · ${fmtC(S.marginC)} gross margin · ${S.units} items</small><small>Stock ${fmtC(S.invC)} at cost · ${S.open} open order${S.open === 1 ? '' : 's'}${S.commitC ? ` · ${fmtC(S.commitC)} committed` : ''}${S.dock ? ` · ${S.dock} delivery waiting at the counter` : ''}</small><div class="row wrap"><button class="toggle ${S.on ? 'on' : ''}" data-a="shopDo" data-v="${act({ op: 'on', v: !S.on })}" aria-label="Toggle shop sales"></button><button class="btn sm" data-a="shopOpen">Open shop</button></div></section>`;
}

function summaryHtml(S) {
  const left = S.budgetC - S.budgetUsedC;
  // A3 mobile: one short line, the full figures one tap away
  return `<p class="shop-head"><b>${fmtC(S.revC)}</b> sales · <b class="${S.marginC < 0 ? 'neg' : ''}">${fmtC(S.marginC)}</b> margin (30 days) · stock ${fmtC(S.invC)}${S.dock ? ` · <span class="neg">${S.dock} delivery at the counter</span>` : ''}</p>
    ${S.limits && S.limits.length ? `<p class="note shop-limits"><b>What limited sales (7 days):</b> ${topLimits(S.limits).map((x) => esc(x.text)).join(' · ')}</p>` : ''}
    <details class="shop-more"><summary>All shop figures</summary><div class="kv shop-sum"><span>Sales, 30 days</span><span><b>${fmtC(S.revC)}</b></span><span>Cost of goods sold</span><span>${fmtC(-S.cogsC)}</span><span>Gross margin</span><span class="${S.marginC < 0 ? 'neg' : ''}"><b>${fmtC(S.marginC)}</b></span><span>Delivery fees</span><span>${fmtC(-S.feeC)}</span><span>Items sold · kits</span><span>${S.units} · ${S.kits}</span><span>Lost sales at your prices</span><span>${fmtC(S.lostC)}</span><span>Stock at cost</span><span>${fmtC(S.invC)}</span><span>Committed, not yet received</span><span>${fmtC(S.commitC)}</span><span>Budget used (30 days, with commitments)</span><span class="${left < 0 ? 'neg' : ''}">${fmtC(S.budgetUsedC)} of ${fmtC(S.budgetC)}</span><span>Cash after commitments</span><span class="${S.cashAfterC < S.reserveC ? 'neg' : ''}">${fmtC(S.cashAfterC)} (reserve ${fmtC(S.reserveC)})</span></div></details>`;
}

function stockTab(sim, S) {
  const sh = sim.s.shop;
  return `<div class="list">${LINE_IDS.map((id) => {
    const L = LINES[id], p = sh.price[id], ref = refC(sim, id), w = wholesaleC(sim, id), m = p - w, x = S.lines[id];
    const box = L.kind === 'box', disp = displayStock(sh, id), shown = displayedIn(sh, id);
    return `<article class="item shop-line" data-line="${id}"><div class="grow"><b>${esc(L.name)}</b>
      <small>${shown ? `On display ${disp}` : box ? '<span class="neg">No floor stack: not on sale</span>' : 'Not on display'} · backroom ${sh.back[id] || 0}${box ? ' (boxes sell only from floor stacks)' : ''} · on order ${onOrderUnits(sh, id)}${dockUnits(sh, id) ? ` · at counter ${dockUnits(sh, id)}` : ''}</small>
      <small>Cost ${fmtC(Math.round(w))} · market ${fmtC(ref)} · <b>your price ${fmtC(p)}</b>${Math.abs(p / ref - 1) >= 0.01 ? ` <span class="${p > ref * 1.03 ? 'neg' : ''}">(${p > ref ? '+' : '−'}${Math.round(Math.abs(p / ref - 1) * 100)}% vs market)</span>` : ' (at market)'} · margin ${fmtC(Math.round(m))} (${p > 0 ? pct(m / p) : '—'})</small>
      <small>Sold 7 days: ${S.sold7[id] || 0} · 30 days: ${x.q} · declined at your price ${x.price} (some shoppers decline at any price) · wanted while sold out ${x.stock}</small>
      <div class="row wrap">${btn('−10%', { op: 'price', line: id, preset: 'low' })}${btn('Market', { op: 'price', line: id, preset: 'market' })}${btn('+10%', { op: 'price', line: id, preset: 'up10' })}${btn('+25%', { op: 'price', line: id, preset: 'up25' })}${btn('−', { op: 'price', line: id, c: Math.max(0, p - step(p)) }, 'btn sm', `aria-label="Lower ${esc(L.name)} price"`)}${btn('+', { op: 'price', line: id, c: p + step(p) }, 'btn sm', `aria-label="Raise ${esc(L.name)} price"`)}</div></div></article>`;
  }).join('')}</div><p class="note">Market prices drift by up to about 10% either way over a few weeks, so a price set at market can end up well over or under it; the % vs market above is today's. Customers compare your price with the market price; boxes and tape are easy to buy elsewhere, locks less so. Walk-in shoppers, tenants on shop trips and new tenants signing at the counter all buy here; see Customers.</p>`;
}

function orderTab(ui, sim) {
  const sh = sim.s.shop, cart = ui.shopCart ||= {}, chk = orderCheck(sim, cart);
  const rows = LINE_IDS.map((id) => {
    const L = LINES[id], cs = cart[id] || 0, bo = backordered(sim, id);
    const r = roomForCart(sim, cart, id);
    return `<article class="item"><div class="grow"><b>${esc(L.name)}</b><small>Case of ${L.caseQty} · ${fmtC(Math.round(L.caseQty * wholesaleC(sim, id)))} a case${cs >= RETAIL.caseTier.min ? ` · ${Math.round(RETAIL.caseTier.off * 100)}% off at ${RETAIL.caseTier.min}+ cases` : ''}</small><small>${roomText(id, r)} (on order: ${onOrderUnits(sh, id)})${bo ? ` · <span class="neg">backordered until Day ${bo}</span>` : ''}</small><div class="row wrap"><button class="btn sm" data-a="shopCart" data-line="${id}" data-v="-1" ${cs ? '' : 'disabled'} aria-label="One case fewer ${esc(L.name)}">−</button><b class="num">${cs} case${cs === 1 ? '' : 's'}</b><button class="btn sm" data-a="shopCart" data-line="${id}" data-v="1" ${bo || (cs + 1) * L.caseQty > r ? 'disabled' : ''} aria-label="One case more ${esc(L.name)}">+</button></div></div></article>`;
  }).join('');
  const open = sh.orders.map((o) => `<article class="item"><div class="grow"><b>#${o.id}${o.auto ? ' (auto)' : ''} · ${fmtC(o.goodsC + o.feeC)}</b><small>${Object.entries(o.lines).map(([id, c]) => `${c}× ${esc(LINES[id].name)}`).join(', ')} · arrives Day ${Math.floor(o.due / MIN_PER_DAY) + 1} 9 AM</small></div>${btn('Cancel', { op: 'cancel', id: o.id })}</article>`).join('');
  const warn = [chk.reserveBreak ? `This order takes cash after commitments below your ${fmtC(Math.round(sh.auto.reserve * 100))} reserve.` : '', chk.budgetBreak ? 'This order goes over your 30-day purchasing budget.' : ''].filter(Boolean);
  return `<div class="list">${rows}</div>
    <div class="kv"><span>Goods</span><span>${fmtC(chk.goodsC)}</span><span>Delivery fee</span><span>${chk.goodsC ? (chk.feeC ? fmtC(chk.feeC) : 'Waived ($300+)') : '—'}</span><span>Open commitments</span><span>${fmtC(chk.commitC)}</span><span>Cash after commitments and this order</span><span class="${chk.reserveBreak ? 'neg' : ''}">${fmtC(chk.cashAfterC)}</span></div>
    ${chk.issues.map((i) => `<p class="note neg">${esc(i.msg)}</p>`).join('')}${warn.map((w) => `<p class="note neg">${esc(w)} You can still order.</p>`).join('')}
    <p class="note">Payment is on delivery, for what is received. Orders before 3 PM arrive at 9 AM the next day. Received stock fills its display space first, then the backroom (${RETAIL.backroomCases} cases).</p>
    <div class="row wrap"><button class="btn pri" data-a="shopOrder" ${chk.blocked ? 'disabled' : ''}>Place order${chk.goodsC ? ' · ' + fmtC(chk.totalC) : ''}</button><button class="btn sm" data-a="shopCartClear" ${chk.goodsC ? '' : 'disabled'}>Clear</button></div>
    ${open ? `<h3>Open orders</h3><div class="list">${open}</div>` : ''}`;
}
function roomForCart(sim, cart, id) { // room for one more of this line, with every other cart line held
  const others = { ...cart }; delete others[id];
  const chk = orderCheck(sim, { ...others, [id]: 1 });
  return chk.room[id] ?? 0;
}

function autoTab(sim) {
  const sh = sim.s.shop, A = sh.auto, run = sh.lastRun, fol = A.follow !== false, cmb = A.combine !== false, capC = budgetCapC(sim);
  const days = (v) => (v === Infinity ? 'no sales yet' : `${v < 10 ? v.toFixed(1) : Math.round(v)} days`);
  const rows = LINE_IDS.map((id) => {
    const L = LINES[id], P = A.lines[id], x = autoLineState(sim, id), cover = x.mode === 'cover';
    const info = cover
      ? (x.learned ? `Sells ${x.rate.toFixed(1)}/day (last ${x.days} days, incl. wanted while sold out) · stock incl. on order: ${x.pos} = ${days(x.cover)} · orders below ${A.coverMin} days, up to ${A.coverTarget}` : `Learning demand (Day ${shopAge(sim)} of ${RETAIL.cover.learn}): first case, then one case only if sold out or its sales so far would empty it within ${A.coverMin} days · stock incl. on order: ${x.pos}`)
      : `Fixed: ${P.rp > 0 ? `reorder below ${P.rp} case${P.rp === 1 ? '' : 's'} (${P.rp * L.caseQty} incl. on order)` : 'reorder only when sold out'} · order ${P.rq} case${P.rq === 1 ? '' : 's'} · stock ${x.pos}${x.rate > 0 ? ` = ${days(x.cover)}` : ''}`;
    const fixedBtns = cover ? '' : `${btn('Point −', { op: 'auto', line: id, field: 'rp', v: P.rp - 1 }, 'btn sm', P.rp > 0 ? '' : 'disabled')}${btn('Point +', { op: 'auto', line: id, field: 'rp', v: P.rp + 1 })}${btn('Qty −', { op: 'auto', line: id, field: 'rq', v: P.rq - 1 }, 'btn sm', P.rq > 1 ? '' : 'disabled')}${btn('Qty +', { op: 'auto', line: id, field: 'rq', v: P.rq + 1 })}`;
    return `<article class="item" data-auto-line="${id}"><div class="grow"><b>${esc(L.name)} · ${cover ? 'Days of stock' : 'Fixed cases'}</b><small>${info}</small><div class="row wrap"><button class="toggle ${P.on ? 'on' : ''}" data-a="shopDo" data-v="${act({ op: 'auto', line: id, field: 'on', v: !P.on })}" aria-label="Auto-order ${esc(L.name)}"></button>${btn(cover ? 'Use fixed cases' : 'Use days of stock', { op: 'auto', line: id, field: 'mode', v: cover ? 'fixed' : 'cover' }, 'btn sm', `aria-label="${esc(L.name)}: ${cover ? 'use fixed cases' : 'use days of stock'}"`)}${fixedBtns}</div></div></article>`;
  }).join('');
  const openC = openingSpendC(sim);
  return `<div class="kv"><span>Automatic purchasing</span><span><button class="toggle ${A.on ? 'on' : ''}" data-a="shopDo" data-v="${act({ op: 'auto', key: 'on', v: !A.on })}" aria-label="Automatic purchasing"></button></span>
    <span>Budget, any 30 days (with commitments and fees)</span><span>${btn('−', { op: 'auto', key: 'budget', v: Math.max(0, A.budget - 50) }, 'btn sm', 'aria-label="Lower budget"')} <b>$${A.budget}</b> ${btn('+', { op: 'auto', key: 'budget', v: A.budget + 50 }, 'btn sm', 'aria-label="Raise budget"')}</span>
    <span>Minimum cash reserve</span><span>${btn('−', { op: 'auto', key: 'reserve', v: Math.max(0, A.reserve - 250) }, 'btn sm', 'aria-label="Lower reserve"')} <b>$${A.reserve}</b> ${btn('+', { op: 'auto', key: 'reserve', v: A.reserve + 250 }, 'btn sm', 'aria-label="Raise reserve"')}</span>
    <span>Reorder below (days of stock)</span><span style="white-space:nowrap">${btn('−', { op: 'auto', key: 'coverMin', v: A.coverMin - 1 }, 'btn sm', `aria-label="Fewer days before reordering" ${A.coverMin > 2 ? '' : 'disabled'}`)} <b>${A.coverMin} days</b> ${btn('+', { op: 'auto', key: 'coverMin', v: A.coverMin + 1 }, 'btn sm', `aria-label="More days before reordering" ${A.coverMin < 30 ? '' : 'disabled'}`)}</span>
    <span>Order up to (days of stock)</span><span style="white-space:nowrap">${btn('−', { op: 'auto', key: 'coverTarget', v: A.coverTarget - 1 }, 'btn sm', `aria-label="Order fewer days" ${A.coverTarget > A.coverMin + 3 ? '' : 'disabled'}`)} <b>${A.coverTarget} days</b> ${btn('+', { op: 'auto', key: 'coverTarget', v: A.coverTarget + 1 }, 'btn sm', `aria-label="Order more days" ${A.coverTarget < 60 ? '' : 'disabled'}`)}</span>
    <span>Budget follows demand · ${fol ? 'On' : 'Off'}</span><span><button class="toggle ${fol ? 'on' : ''}" data-a="shopDo" data-v="${act({ op: 'auto', key: 'follow', v: !fol })}" aria-pressed="${fol}" aria-label="Budget follows demand"></button></span>
    <span>Budget now</span><span><b>${fmtC(capC)}</b>${fol && capC > A.budget * 100 ? ` <small>(150% of 30-day goods sold and sold-out demand, at cost${shopAge(sim) < 29 ? '; projected from the daily rate while the shop is new' : ''})</small>` : ''}</span>
    ${openC ? `<span>Opening stock (first ${RETAIL.cover.learn} days)</span><span>${fmtC(openC)} <small>not counted in the budget</small></span>` : ''}
    <span>Combine small orders · ${cmb ? 'On' : 'Off'}</span><span><button class="toggle ${cmb ? 'on' : ''}" data-a="shopDo" data-v="${act({ op: 'auto', key: 'combine', v: !cmb })}" aria-pressed="${cmb}" aria-label="Combine small orders"></button></span></div>
    ${run ? `<p class="note"><b>Last run Day ${run.day}:</b> ${run.order ? `order #${run.order} placed` : 'no order placed'}${run.skips.length ? ' · ' + run.skips.map((k) => k.id && LINES[k.id] ? `${esc(LINES[k.id].name)}: ${esc(k.why)}` : esc(k.why)).join(' · ') : ''}</p>` : ''}
    <div class="list">${rows}</div>
    <details class="shop-more"><summary>How auto-buy decides</summary><p class="note">Checks each line when the counter opens (8 AM). <b>Days of stock</b> (default): a line is ordered when stock plus what is on order would last under ${A.coverMin} days at what it sold, plus what shoppers wanted while it was sold out, over the last ${RETAIL.cover.window} days; it orders enough cases for ${A.coverTarget} days. A line with no recent demand is reordered only when it sells out. <b>Fixed cases</b>: ordered below its reorder point (a point of 0: when sold out). Lowest days of stock go first. Every due line gets one case first; the rest of each order follows, best sellers first. When the budget or reserve would be passed, a line gets as many cases as fit and later lines wait; lines without receiving space are skipped. ${cmb ? `Combine small orders: an order under $${RETAIL.feeWaive} adds one case of a line due within ${RETAIL.cover.soonDays} days (never past ${RETAIL.cover.soonMax} days of stock), then extra cases of due lines up to ${RETAIL.cover.padMax} days, to reach free delivery; if still small, it waits while the shelves hold 2+ days and stock lasts ${RETAIL.cover.holdDays}+ days at the faster of its 7- and 14-day sales, at most 3 days, rather than pay the $${RETAIL.fee} fee.` : `Combine small orders is Off: every due line is ordered at once, and an order under $${RETAIL.feeWaive} pays the $${RETAIL.fee} delivery fee.`}</p></details>`;
}

// A3: the sales floor as a tappable plan, seen from the door (counter at the top). Each square is 2.5 ft.
const KIND_MARK = { window: 'W', rack: 'R', peg: 'P', endcap: 'E', floor: 'B' };
function floorPlan(sim, F, sel) {
  const sh = sim.s.shop; if (!F || F.R < 1) return '<p class="note">No sales floor: the shop needs an operating office.</p>';
  const fix = fixedCells(F), L = checkLayout(F, sh.fx), aisle = new Set(), who = new Map(), K = (r, c) => r * F.C + c;
  const selF = sel != null ? sh.fx.find((f) => f.id === sel && f.at) : null;
  if (L.ok) for (const p of L.path) { const r0 = Math.round(p.u / 0.5) - 1, c0 = Math.round((p.v + F.hl) / 0.5) - 1; for (const [dr, dc] of [[0, 0], [1, 0], [0, 1], [1, 1]]) aisle.add(K(r0 + dr, c0 + dc)); }
  for (const f of sh.fx) for (const [r, c] of fxCells(F, f)) who.set(K(r, c), f);
  const cells = [];
  for (let r = F.R - 1; r >= 0; r--) for (let c = F.C - 1; c >= 0; c--) {
    const j = K(r, c), f = who.get(j);
    let cls = 'pc', label = '', aria;
    if (f) { const first = fxCells(F, f)[0]; cls += ` fx k-${f.kind}${sel === f.id ? ' on' : ''}`; label = first[0] === r && first[1] === c ? KIND_MARK[f.kind] : ''; aria = `${f.name}${sel === f.id ? ', selected' : ''}`; }
    else if (fix.furniture.has(j)) { cls += ' bench'; aria = 'Waiting bench'; }
    else if (fix.staff.includes(j)) { cls += ' staff'; aria = 'Staff route: keep clear'; }
    else if (fix.keep.has(j)) { cls += ' door'; aria = 'Door landing: keep clear'; }
    else {
      cls += aisle.has(j) ? ' aisle' : '';
      if (selF) { const chk = placeCheck(sim, selF.id, r, c, selF.at?.rot || 0); cls += chk.ok ? ' can' : ' cannot'; aria = chk.ok ? `Move ${selF.name} here` : `Not here: ${chk.msg}`; } // A5: legal targets marked
      else aria = aisle.has(j) ? 'Customer aisle' : 'Free floor';
    }
    cells.push(`<button class="${cls}" data-a="shopCell" data-r="${r}" data-c="${c}" aria-label="${esc(aria)}">${label}</button>`);
  }
  return `<div class="shop-plan-wrap"><div class="shop-plan-edge">Counter</div><div class="shop-plan" style="grid-template-columns:repeat(${F.C},minmax(0,1fr))" role="group" aria-label="Sales floor plan">${cells.join('')}</div><div class="shop-plan-edge">Door</div></div>
    <p class="note shop-legend"><b>W</b> window · <b>R</b> wall rack · <b>P</b> peg wall · <b>E</b> endcap · <b>B</b> box stack · striped: door landing and staff route (keep clear) · dark blue: bench · light blue: customer aisle. ${sel ? 'Squares with a dot take the selected fixture (its corner goes there); crossed squares do not, and tapping one says why.' : 'Tap a fixture to select it.'}</p>`;
}

function displaysTab(ui, sim) {
  const sh = sim.s.shop, F = shopFloor(sim.s), sel = ui.shopSel;
  const fx = sh.fx.map((f) => {
    const K = RETAIL.fixtures[f.kind], ids = Object.keys(f.alloc).filter((id) => f.alloc[id] > 0);
    const lines = ids.map((id) => {
      const st = LINES[id].kind === 'box' ? LINES[id].caseQty : LINES[id].kind === 'peg' ? 1 : 2;
      return `<small>${esc(LINES[id].name)}: ${f.stock[id] || 0} of ${f.alloc[id]} ${btn('−', { op: 'alloc', fx: f.id, line: id, v: Math.max(0, f.alloc[id] - st) }, 'btn sm', `aria-label="Less ${esc(LINES[id].name)} space"`)}${btn('+', { op: 'alloc', fx: f.id, line: id, v: f.alloc[id] + st }, 'btn sm', `aria-label="More ${esc(LINES[id].name)} space"`)}</small>`;
    }).join('');
    const addable = LINE_IDS.filter((id) => {
      const L = LINES[id]; if (ids.includes(id)) return false;
      if (f.kind === 'floor') return false;                       // one box size per stack, set when placed
      if (f.kind === 'window') return !ids.length && L.kind !== 'peg'; // one box stack or one shelf line
      if (f.kind === 'peg') return !!L.peg;
      return L.kind === 'shelf';                                  // racks and endcaps never hold boxes
    });
    const add = addable.map((id) => btn(`+ ${esc(LINES[id].name)}`, { op: 'alloc', fx: f.id, line: id, v: LINES[id].kind === 'box' ? LINES[id].caseQty : 2 })).join('');
    const space = K.space && !ids.some((id) => LINES[id].kind === 'box') ? ` · ${ids.reduce((a, id) => a + f.alloc[id] * (LINES[id].space || 0.1), 0).toFixed(1)} of ${K.space} sq ft` : K.hooks ? ` · ${ids.reduce((a, id) => a + f.alloc[id], 0)} of ${K.hooks} hooks` : '';
    const turn = f.at && FX_SIZE[f.kind][0] !== FX_SIZE[f.kind][1] ? btn('Turn', { op: 'place', fx: f.id, r: f.at.r, c: f.at.c, rot: f.at.rot ? 0 : 1 }) : '';
    const where = f.at ? `<button class="btn sm ${sel === f.id ? 'pri' : ''}" data-a="shopSel" data-v="${f.id}" aria-pressed="${sel === f.id}">${sel === f.id ? 'Tap the plan to move' : 'Move'}</button>${turn}` : '<small class="neg">Not on the sales floor</small>';
    return `<article class="item ${sel === f.id ? 'sel' : ''}"><div class="grow"><b>${esc(f.name || K.name)}</b><small>${[f.name && f.name !== K.name ? esc(K.name) : '', space.replace(/^ · /, '')].filter(Boolean).join(' · ') || '&nbsp;'}</small>${lines || '<small>Empty</small>'}${add ? `<div class="row wrap">${add}</div>` : ''}<div class="row wrap">${where}${f.kind === 'window' ? '' : btn('Remove', { op: 'removeFixture', fx: f.id })}</div></div></article>`;
  }).join('');
  const boxes = LINE_IDS.filter((id) => LINES[id].kind === 'box');
  return `${floorPlan(sim, F, sel)}<p class="note">Boxes are stacked on the floor and sold only from floor stacks (one size per stack); shelves and pegs hold the other lines. Place fixtures anywhere on the sales floor that keeps the door landing, a one-cell aisle to the counter and the staff route clear. Backroom: ${Object.values(sh.back).reduce((a, v) => a + v, 0)} items using ${backroomUsed(sh)} of ${RETAIL.backroomCases} case spaces.</p>
    <div class="list">${fx}</div>
    <div class="row wrap">${boxes.map((id) => btn(`Add ${esc(LINES[id].name.toLowerCase())} floor stack`, { op: 'addFixture', kind: 'floor', line: id })).join('')}${btn('Add wall rack', { op: 'addFixture', kind: 'rack' })}${btn('Add endcap', { op: 'addFixture', kind: 'endcap' })}${btn('Add peg wall', { op: 'addFixture', kind: 'peg' })}</div>
    <p class="note">Removing display space moves its stock to the backroom when there is room. Orders already placed that no longer fit are partly refused by the driver at delivery, and you are not charged for what is refused.</p>`;
}

function dealsTab(sim) {
  const sh = sim.s.shop;
  const kits = sh.kits.map((k) => {
    const single = kitSinglesC(sim, sh, k.items), ref = kitRefC(sim, k.items), cost = kitCostC(sim, sh, k.items), avail = kitAvailable(sh, k.items);
    const items = LINE_IDS.filter((id) => k.items[id]).map((id) => `<small>${esc(LINES[id].name)} × ${k.items[id]} ${btn('−', { op: 'kit', id: k.id, line: id, q: k.items[id] - 1 }, 'btn sm', `aria-label="Fewer ${esc(LINES[id].name)}"`)}${btn('+', { op: 'kit', id: k.id, line: id, q: k.items[id] + 1 }, 'btn sm', `aria-label="More ${esc(LINES[id].name)}"`)}</small>`).join('');
    const add = LINE_IDS.filter((id) => !k.items[id]).map((id) => btn(`+ ${esc(LINES[id].name)}`, { op: 'kit', id: k.id, line: id, q: 1 })).join('');
    return `<article class="item"><div class="grow"><b>${esc(k.name)} · ${fmtC(k.price)}</b><small>Items singly ${fmtC(single)} · market ${fmtC(ref)} · cost ${fmtC(cost)} · margin ${fmtC(k.price - cost)}${avail ? '' : ' · <span class="neg">missing stock</span>'}</small>${k.price > single ? `<small class="neg">Costs more than its items singly: shoppers buy the items instead.</small>` : ''}${items}<div class="row wrap">${add}</div><div class="row wrap"><button class="toggle ${k.on ? 'on' : ''}" data-a="shopDo" data-v="${act({ op: 'kit', id: k.id, on: !k.on })}" aria-label="Offer ${esc(k.name)}"></button>${btn('Price −', { op: 'kit', id: k.id, price: Math.max(0, k.price - 100) })}${btn('Price +', { op: 'kit', id: k.id, price: k.price + 100 })}${btn('Delete', { op: 'kit', id: k.id, del: true })}</div></div></article>`;
  }).join('');
  const tiers = LINE_IDS.filter((id) => LINES[id].kind === 'box').map((id) => {
    const T = sh.tiers[id] || [], p = sh.price[id];
    const preset = [[{ min: 10, off: 0.1 }], [{ min: 10, off: 0.1 }, { min: 25, off: 0.15 }]];
    return `<article class="item"><div class="grow"><b>${esc(LINES[id].name)} · ${fmtC(p)} each</b><small>${T.length ? T.map((t) => `${t.min}+ boxes −${Math.round(t.off * 100)}% (${fmtC(Math.round(p * (1 - t.off)))} each)`).join(' · ') : 'No quantity discount'}</small><div class="row wrap">${btn('None', { op: 'tier', line: id, tiers: [] })}${btn('10+ −10%', { op: 'tier', line: id, tiers: preset[0] })}${btn('10+ −10%, 25+ −15%', { op: 'tier', line: id, tiers: preset[1] })}</div></div></article>`;
  }).join('');
  return `<h3>Moving kits</h3><p class="note">A kit has no stock of its own: it takes its items from your displays and backroom at checkout, and sells only when every item is available. Customers buy a kit when it is a better deal for them than the same items singly. None is offered until you switch it on.</p><div class="list">${kits}</div><div class="row wrap">${KIT_TEMPLATES.map((t, i) => btn(`New ${esc(t.name.toLowerCase())}`, { op: 'kit', new: true, template: i })).join('')}</div>
    <h3>Box quantity discounts</h3><p class="note">Off by default. A discount applies to the whole box line in a basket. Shoppers just short of a tier sometimes round up to it.</p><div class="list">${tiers}</div>`;
}

const GROUPS = (k) => k === 'walkin' ? 'Walk-in shoppers' : k === 'signer' ? 'New tenants at signing' : 'Tenants · ' + eventLabel(k.split(':')[1]);
const LOSS = { wait: 'left the line (30 min)', parking: 'no parking', access: 'no public office', closed: 'shop closed or after hours', nothing: 'bought nothing', cancelled: 'trip cancelled' };
function customersTab(sim) {
  const V = visitSummary(sim, 7), sh = sim.s.shop, lf = V.leasingFirst;
  const rows = Object.entries(V.by).sort((a, b) => b[1].revC - a[1].revC).map(([k, x]) => `<span>${esc(GROUPS(k))}</span><span>${x.visits} at the counter · ${x.baskets} bought · ${fmtC(x.revC)}</span>`).join('');
  const lost = Object.entries(V.lost).filter(([, n]) => n > 0).map(([k, n]) => `<span>${esc(LOSS[k] || k)}</span><span>${n}</span>`).join('');
  return `<div class="kv"><span>Leasing first · ${lf ? 'On' : 'Off'}</span><span><button class="toggle ${lf ? 'on' : ''}" data-a="shopDo" data-v="${act({ op: 'leasingFirst', v: !lf })}" aria-pressed="${lf}" aria-label="Leasing first"></button></span></div>
    <p class="note">${lf ? 'Prospects asking about a unit are served before shop-only customers.' : 'Everyone is served in arrival order.'} Shop-only customers wait up to ${VISITS.patience} minutes; a checkout takes 3 minutes plus 1 per product and 2 more per product fetched from the backroom.</p>
    ${V.public ? '' : '<p class="note">This office is inside the secured yard, so walk-in shoppers and tenant shop trips do not come. A public office lets them shop without entering the yard. New tenants still buy when they sign.</p>'}
    <h3>Last 7 days</h3><div class="kv">${rows || '<span>No customers yet</span><span></span>'}</div>
    ${lost ? `<h3>Shop trips lost</h3><div class="kv">${lost}</div><p class="note">Counted separately from leasing service losses.</p>` : ''}`;
}
// A4 (CAP-3, CAP-4, CAP-5): who does the shop's work, measured minutes, the Owner's day and the restocking toggle.
const H = (m) => fmtHours(fromMin(m));
const ROLE_NAME = { owner: 'Owner', clerk: 'Clerk', porter: 'Porter', manager: 'Manager' };
function workTab(sim) {
  const s = sim.s, sh = s.shop, owner = s.staff.find((x) => x.role === 'owner'), L = ownerLedger(sim, owner), on = sh.ownerRestock !== false;
  const has = (r) => s.staff.some((x) => x.role === r), chores = s.policies.ownerChores !== false;
  const w = retailWorkDays(sh, sim.day, 7), roles = Object.keys(ROLE_NAME).filter((r) => w[r]);
  const jobs = s.tasks.filter((t) => RETAIL_TASKS.includes(t.type));
  const who = (t) => { const st = t.assigned != null && s.staff.find((x) => x.id === t.assigned); return st ? `${ROLE_NAME[st.role] || st.role}${t.queued ? ' (queued)' : ''}` : t.prog ? 'Paused' : 'Waiting'; };
  return `${L ? `<h3>Owner today</h3><div class="kv"><span>Used</span><span>${H(L.used)}</span><span>Booked, not yet done</span><span>${H(L.reserved)}</span><span>Available</span><span>${H(L.available)} of ${H(L.cap)}</span><span>Jobs the Owner could take</span><span>${H(L.backlog)}${L.retailBacklog ? ` (shop ${H(L.retailBacklog)})` : ''}</span></div>` : ''}
    <div class="kv"><span>Owner restocks displays · ${on ? 'On' : 'Off'}</span><span><button class="toggle ${on ? 'on' : ''}" data-a="shopDo" data-v="${act({ op: 'ownerRestock', v: !on })}" aria-pressed="${on}" aria-label="Owner restocks displays"></button></span></div>
    <p class="note">${on ? 'When the counter is quiet the Owner restocks displays from the backroom.' : 'The Owner no longer restocks on their own. Receiving deliveries, staff restocking, jobs you assign and other Owner chores carry on.'}${chores ? '' : ' Owner chores are Off, so the Owner takes no shop jobs on their own until you assign them.'}</p>
    <h3>Who does shop work</h3><div class="kv">
      <span>Checkout</span><span>${has('clerk') ? 'Clerk first, then the Owner' : 'Owner'}</span>
      <span>Receiving, restocking</span><span>${['porter', 'clerk'].filter(has).map((r) => ROLE_NAME[r] + (r === 'clerk' ? ' (when nobody waits)' : '')).concat('Owner').join(', ')}</span>
      <span>Supplier calls (auto-buy)</span><span>${has('manager') ? 'Manager' : `Owner, ${RETAIL.work.orderCall} min on days an order is placed`}</span></div>
    <h3>Last 7 days</h3>${roles.length ? `<div class="kv">${roles.map((r) => `<span>${ROLE_NAME[r]}</span><span>${[['checkout', 'checkout'], ['receive', 'receiving'], ['restock', 'restocking'], ['order', 'calls']].filter(([k]) => w[r][k]).map(([k, l]) => `${H(w[r][k])} ${l}`).join(' · ')}</span>`).join('')}</div>` : '<p class="note">No shop work yet.</p>'}
    <h3>Open shop jobs (${jobs.length})</h3>${jobs.length ? `<div class="kv">${jobs.map((t) => `<span>${esc(t.label)}</span><span>${who(t)}${t.prog ? ` · ${Math.round(t.prog * 100)}% done` : ''}</span>`).join('')}</div>` : '<p class="note">Nothing waiting.</p>'}
    <p class="note">Measured work, not a promised saving. Hiring is in Operate; the hire preview shows this work.</p>`;
}
function logTab(sim) {
  const sh = sim.s.shop;
  const notes = [...sh.notes].reverse().slice(0, 25).map((n) => `<div class="shop-note ${n.kind}"><small>Day ${n.day}</small> ${esc(n.msg)}</div>`).join('');
  return `<div class="list">${notes || '<p class="note">Nothing yet.</p>'}</div>`;
}

export function shopModalHtml(ui, sim, closeIcon) {
  const S = shopSummary(sim), tab = ui.shopTab || 'stock';
  const body = tab === 'order' ? orderTab(ui, sim) : tab === 'auto' ? autoTab(sim) : tab === 'displays' ? displaysTab(ui, sim) : tab === 'deals' ? dealsTab(sim) : tab === 'customers' ? customersTab(sim) : tab === 'work' ? workTab(sim) : tab === 'log' ? logTab(sim) : stockTab(sim, S);
  return `<div class="modal-bg"><div class="modal shop-modal" role="dialog" aria-modal="true" aria-labelledby="shop-title"><div class="row"><h2 id="shop-title" style="flex:1">Shop · ${S.on ? 'On' : 'Off'}</h2><button class="x" data-a="modalClose" aria-label="Close">${closeIcon}</button></div>
    ${summaryHtml(S)}${S.atRisk ? `<p class="note neg">${S.atRisk} items on order no longer fit your displays and backroom; the driver will refuse them (not charged).</p>` : ''}
    <nav class="shop-tabs row" aria-label="Shop sections">${SHOP_TABS.map(([k, l]) => `<button class="btn sm ${k === tab ? 'pri' : ''}" data-a="shopTab" data-v="${k}" aria-pressed="${k === tab}">${l}</button>`).join('')}</nav>
    ${ui.shopMsg ? `<p class="note neg shop-refusal" role="status">${esc(ui.shopMsg)}</p>` : ''}<div class="shop-body">${body}</div></div></div>`;
}

// A4: the phone's toast area is hidden while a dialog is open, so a refusal inside the shop is also shown in the shop.
// UI state only (never saved); cleared by the next tap on the plan, a tab change or a successful action.
const refusal = (r) => (r && !r.ok && r.msg ? r.msg : null);
// Clicks: returns true when handled.
export function shopClick(ui, a, el) {
  const sim = ui.sim;
  switch (a) {
    case 'shopSetup': { const r = ui.do({ type: 'shop', op: 'setup' }, true); if (r.ok) { ui.shopTab = 'stock'; ui.showShop(); } ui.renderSheet?.(true); return true; }
    case 'shopOpen': ui.shopMsg = null; ui.showShop(); ui.sfx?.('click'); return true;
    case 'shopTab': ui.shopTab = el.dataset.v; ui.shopMsg = null; ui.showShop(); ui.sfx?.('click'); return true;
    case 'shopDo': { const o = JSON.parse(el.dataset.v); ui.shopMsg = refusal(ui.do({ type: 'shop', ...o }, true)); if (ui.$('modal').querySelector('.shop-modal')) ui.showShop(); ui.renderSheet?.(true); return true; }
    case 'shopCart': { const id = el.dataset.line, c = ui.shopCart ||= {}; c[id] = Math.max(0, (c[id] || 0) + Number(el.dataset.v)); if (!c[id]) delete c[id]; ui.showShop(); return true; }
    case 'shopCartClear': ui.shopCart = {}; ui.showShop(); return true;
    case 'shopSel': { ui.shopMsg = null; const id = Number(el.dataset.v); ui.shopSel = ui.shopSel === id ? null : id; ui.showShop(); ui.sfx?.('click'); return true; }
    case 'shopCell': { // A3: select a fixture on the plan, or move the selected one to the tapped square
      const sh = sim.s.shop, F = shopFloor(sim.s); if (!sh || !F) return true;
      const r = Number(el.dataset.r), c = Number(el.dataset.c), hit = sh.fx.find((f) => fxCells(F, f).some(([a, b]) => a === r && b === c));
      ui.shopMsg = null;
      if (hit && hit.id !== ui.shopSel) { ui.shopSel = hit.id; ui.showShop(); ui.sfx?.('click'); return true; }
      const f = sh.fx.find((x) => x.id === ui.shopSel); if (!f || hit) { ui.shopSel = null; ui.showShop(); return true; }
      const res = ui.do({ type: 'shop', op: 'place', fx: f.id, r, c, rot: f.at?.rot || 0 }, true);
      if (res?.ok) ui.shopSel = null; else ui.shopMsg = refusal(res);
      ui.showShop(); return true;
    }
    case 'shopOrder': { const r = ui.do({ type: 'shop', op: 'order', lines: ui.shopCart || {} }, true); ui.shopMsg = refusal(r); if (r.ok) ui.shopCart = {}; ui.showShop(); ui.renderSheet?.(true); return true; }
  }
  return false;
}
