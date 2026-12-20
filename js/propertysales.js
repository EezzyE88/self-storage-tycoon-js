// PI-03A Revision 2. These records observe existing simulation and accounting events.
import { cents, committed } from './finance.js';
import { adminToday } from './adminwork.js';

const HISTORY = 90;
const PREMIUM_PHASE_IN = 180;
const INCOME_MULTIPLE = 12 / 0.125;
const CONDITION = [
  ['unit'],
  ['gate', 'door', 'stairs'],
  ['light', 'unitLight'],
  ['hvac', 'elevator', 'power', 'water'],
];
const BLOCKING_LEASES = new Set(['notice', 'auction']);
const finished = asset => asset && ['operating', 'built', 'ready'].includes(asset.cstate);

export function propertyCondition(s) {
  const objects = Object.values(s.objects).filter(finished);
  const means = [];
  for (const types of CONDITION) {
    const values = objects.filter(o => types.includes(o.type) && Number.isFinite(o.cond))
      .map(o => Math.max(0, Math.min(1, o.cond)));
    if (values.length) means.push(values.reduce((sum, value) => sum + value, 0) / values.length);
  }
  return means.length ? means.reduce((sum, value) => sum + value, 0) / means.length : null;
}

export function recordAcquiredFacility(sim, id, market, price, workingCash, openingNOI) {
  const condition = propertyCondition(sim.s);
  if (condition == null) return;
  sim.s.propertyInvestment = { id, market, price, workingCash, condition, day: sim.day,
    firstDay: sim.day + (sim.mod === 0 ? 0 : 1), lastDay: null, days: [], improvements: [] };
  if (Number.isFinite(openingNOI)) sim.s.propertyInvestment.openingNOI = cents(openingNOI);
}

export function closeInvestmentDay(s, day) {
  const inv = s.propertyInvestment;
  if (!inv || day.day < inv.firstDay || day.day <= inv.lastDay) return;
  const sum = keys => cents(keys.reduce((n, key) => n + (day[key] || 0), 0));
  if (inv.lastDay != null && day.day !== inv.lastDay + 1) inv.days = [];
  inv.days.push({ day: day.day, revenue: sum(['rent', 'retail']),
    expense: sum(['opex', 'payroll', 'cogs', 'service', 'marketing', 'retailExp']) });
  if (inv.days.length > HISTORY) inv.days.shift();
  inv.lastDay = day.day;
}

function assetLives(s, id) {
  return finished(s.objects[id]);
}

const tileKey = t => t.k === 'ground' ? 'ground:' + t.i : 'hall:' + t.f + ':' + t.i;

function tileLives(s, tile, order) {
  const value = tile.k === 'ground' ? s.ground[tile.i] : s.hall[tile.f]?.[tile.i];
  return value === (tile.k === 'ground' ? tile.v : 1) && s.saleTileOrders?.[tileKey(tile)] === order;
}

// Allocate the documented paid order amount over its equal-cost components. A mixed
// package without separate prices is credited only while the complete package survives.
export function recordFinishedImprovement(s, ord, credit = 0) {
  const inv = s.propertyInvestment;
  if (!inv || s.creative || s.sb?.unlimited || ord.st !== 'done' || inv.improvements.some(i => i.order === ord.id)) return;
  const paid = cents(ord.cost - credit);
  const tiles = ord.tiles || [];
  if (tiles.length) {
    s.saleTileOrders ??= {};
    for (const tile of tiles) s.saleTileOrders[tileKey(tile)] = ord.id;
  }
  if (!(paid > 0)) return;
  const ids = [...ord.objs];
  const uniform = !ord.vertical && (ids.length ? !tiles.length && ids.every(id => s.objects[id]?.type === s.objects[ids[0]]?.type) : tiles.length > 0);
  const assets = { ids, tiles, order: ord.id, paid, uniform };
  if (ord.keypadDoor) assets.keypad = ord.keypadDoor;
  if (ord.vertical) assets.floor = { shell: ord.vertical.shell, floors: ord.vertical.f + 1, elevator: ord.vertical.elevator, stair: ord.vertical.stair };
  if (ids.length || tiles.length || assets.keypad || assets.floor) inv.improvements.push(assets);
}

export function recordUnitRenovation(s, unit, kind, replacements, paid) {
  const inv = s.propertyInvestment;
  if (!inv || s.creative || s.sb?.unlimited || !(paid > 0)) return;
  // Existing paid unit construction survives a split as its combined replacement.
  if (kind === 'split') for (const entry of inv.improvements) {
    if (!entry.ids.includes(unit.id)) continue;
    entry.replacements ??= {};
    entry.replacements[unit.id] = replacements;
  }
  inv.improvements.push({ ids: replacements, tiles: [], paid, uniform: false,
    ...(kind === 'climate' ? { climate: unit.id } : {}) });
}

export function eligibleImprovementCost(s) {
  const list = s.propertyInvestment?.improvements || [];
  return cents(list.reduce((amount, entry) => {
    const objectAlive = id => assetLives(s, id) || entry.replacements?.[id]?.every(next => assetLives(s, next));
    const live = entry.ids.map(objectAlive).concat(entry.tiles.map(t => tileLives(s, t, entry.order)));
    const floor = entry.floor;
    if (floor) live.push(assetLives(s, floor.shell) && s.objects[floor.shell].floors >= floor.floors &&
      (!floor.elevator || assetLives(s, floor.elevator)) && (!floor.stair || assetLives(s, floor.stair)));
    if (entry.keypad) live.push(assetLives(s, entry.keypad) && s.objects[entry.keypad].keypad === 'operating');
    if (entry.climate) live.push(s.objects[entry.climate]?.env === 'climate');
    const count = live.filter(Boolean).length;
    const paidCents = Math.round(entry.paid * 100);
    if (!entry.uniform) return amount + (live.length && count === live.length ? entry.paid : 0);
    const each = Math.floor(paidCents / live.length);
    const extra = paidCents % live.length;
    return amount + live.reduce((sum, survives, index) => sum + (survives ? (each + Number(index < extra)) / 100 : 0), 0);
  }, 0));
}

export function calculateSale({ price, workingCash, improvements, currentCondition, acquisitionCondition, days, cash, closedDays, market, openingNOI }) {
  const basis = cents(price - workingCash);
  const limit = basis + 0.75 * improvements;
  const factor = q => 0.70 + 0.30 * q;
  const assetValue = Math.min(limit, limit * factor(currentCondition) / factor(acquisitionCondition));
  const n = Math.min(HISTORY, days.length);
  const noi = n ? (30 / n) * days.slice(-n).reduce((sum, d) => sum + d.revenue - d.expense, 0) : 0;
  const incomeValue = Math.max(0, INCOME_MULTIPLE * noi);
  const weight = 0.50 * n / HISTORY;
  const weightedValue = (1 - weight) * assetValue + weight * incomeValue;
  const share = Math.max(0, Math.min(1, (closedDays - HISTORY) / PREMIUM_PHASE_IN));
  const premium = Math.max(0, weightedValue - limit);
  // Older ordinary acquisitions lack a verified opening estimate and receive no premium.
  const improvementPremium = Number.isFinite(openingNOI) ? weight * INCOME_MULTIPLE * Math.max(0, noi - openingNOI) : 0;
  const vestedPremium = market === 'distressed' ? premium : Math.min(premium, improvementPremium);
  const gross = cents(Math.min(weightedValue, limit) + share * vestedPremium);
  const fee = cents(0.05 * gross);
  const net = cents(gross - fee);
  return { basis, improvements, improvementCredit: cents(0.75 * improvements),
    currentCondition, acquisitionCondition, assetValue: cents(assetValue), n, noi: cents(noi),
    incomeValue: cents(incomeValue), weight, gross, fee, net, cash: cents(cash),
    received: cents(net + cash), saleGain: cents(net - basis - improvements) };
}

export function saleBlock(company, index) {
  const property = company?.props[index];
  if (!property) return 'This property is unavailable.';
  const s = property.sim.s;
  if (company.props.length < 2) return 'The last property cannot be sold.';
  if (index === 0) return 'The starting property cannot be sold.';
  if (s.creative || s.sb?.unlimited || company.props[0].sim.s.creative || company.props[0].sim.s.sb?.unlimited) return 'Sales are unavailable in Free Build.';
  const inv = s.propertyInvestment;
  if (!s.open || !Object.values(s.objects).some(o => o.type === 'unit' && o.cstate === 'operating')) return 'Only acquired operating facilities can be sold.';
  if (!inv || !Number.isSafeInteger(inv.id) || inv.id < 1 || !Number.isFinite(inv.price) ||
      !Number.isFinite(inv.workingCash) || inv.workingCash < 0 || inv.price <= inv.workingCash ||
      !Number.isFinite(inv.condition) || inv.condition < 0 || inv.condition > 1 || propertyCondition(s) == null) return 'No verified acquisition record or condition is available.';
  if ((company.propertySales?.archive || []).some(entry => entry.acquisition.id === inv.id)) return 'This acquisition is already settled.';
  if (s.loan.bal > 0 || s.debt.some(loan => loan.bal > 0)) return 'Repay this property’s outstanding debt.';
  if (committed(property.sim) > 0) return 'Wait until the property’s accrued bills are settled.';
  if (s.orders.some(o => o.st === 'construction') || Object.values(s.objects).some(o => o.cstate === 'construction')) return 'Finish or cancel active construction.';
  if (s.tasks.some(t => t.vendor) || s.shop?.orders?.length) return 'Resolve outstanding vendor orders.';
  if ((s.auction && !s.auction.done) || Object.values(s.leases).some(lease => BLOCKING_LEASES.has(lease.status))) return 'Resolve active lien notices and auction obligations.';
  return null;
}

export function investmentSummary(company, index) {
  const property = company?.props[index];
  if (!property) return null;
  const { s, day } = property.sim;
  const inv = s.propertyInvestment;
  const currentCondition = propertyCondition(s);
  const valuation = inv && currentCondition != null ? calculateSale({
    closedDays: inv.lastDay == null ? 0 : inv.lastDay - inv.firstDay + 1,
    market: inv.market, openingNOI: inv.openingNOI,
    price: inv.price, workingCash: inv.workingCash, acquisitionCondition: inv.condition,
    currentCondition, improvements: eligibleImprovementCost(s), days: inv.days, cash: s.cash,
  }) : null;
  return { name: property.name, age: inv ? Math.max(0, day - inv.day) : null,
    occupancy: property.sim.occupancy(), roll: property.sim.rentRoll(), valuation, reason: saleBlock(company, index) };
}

export function quotePropertySale(company, index, receiver) {
  const reason = saleBlock(company, index);
  if (reason) return { ok: false, msg: reason };
  const buyerSite = company.props[receiver];
  if (!Number.isInteger(receiver) || receiver === index || !buyerSite) return { ok: false, msg: 'Choose a retained property to receive the funds.' };
  const property = company.props[index];
  const inv = property.sim.s.propertyInvestment;
  const ownerMoves = company.ownerSite === index;
  if (ownerMoves && (!property.sim.s.staff.some(staff => staff.role === 'owner') ||
      buyerSite.sim.s.staff.some(staff => staff.role === 'owner'))) return { ok: false, msg: 'The Owner’s current location is unavailable.' };
  return { ok: true, index, receiver, id: inv.id, day: property.sim.day,
    name: property.name, receiverName: buyerSite.name, receiverCash: cents(buyerSite.sim.s.cash),
    ownerMoves, valuation: investmentSummary(company, index).valuation };
}

export function settlePropertySale(company, review) {
  if (!review || review.company !== company || review.source !== company?.props[review.quote.index] ||
      review.receiver !== company?.props[review.quote.receiver]) return { ok: false, msg: 'Review this sale again.' };
  const q = quotePropertySale(company, review.quote.index, review.quote.receiver);
  if (!q.ok) return q;
  if (JSON.stringify(q) !== JSON.stringify(review.quote)) return { ok: false, msg: 'Sale terms changed. Review the current quote.' };

  const { index, receiver, valuation: v } = q;
  const { sim: sold } = review.source;
  const { sim: retained } = review.receiver;
  const acquisition = sold.s.propertyInvestment;
  const book = company.propertySales ??= { archive: [] };
  const transaction = { id: 'sale:' + acquisition.id, acquisitionId: acquisition.id, name: q.name,
    acquisitionDay: acquisition.day, acquisition, saleDay: q.day, ...v, receiver: q.receiverName,
    receiverId: retained.s.propertyInvestment?.id ?? null };

  if (q.ownerMoves) {
    const owner = sold.detachCompanyOwner();
    retained.installCompanyOwner(owner);
    transaction.ownerWork = { day: owner.workDay, regularHours: owner.workUsed || 0, counterHours: owner.officeUsed || 0,
      afterHoursMinutes: Math.max(sold.s.today.ownerLocal?.afterHours || 0, adminToday(sold).over) };
  }
  retained.money(v.gross, 'property_sale', 'Gross sale · ' + q.name);
  retained.money(-v.fee, 'property_sale_fee', 'Selling expense · ' + q.name);
  if (v.cash) retained.money(v.cash, 'property_sale_transfer', 'Existing cash transferred · ' + q.name);
  retained.s.cash = cents(retained.s.cash);
  // Preserve the last known chapter as part of the existing sale record.
  // Never infer a departure or link a similarly named tenant at another site.
  const stories=Object.values(sold.s.customerAccounts||{}).filter(a=>a.bookmark?.v===1)
    .map(a=>({id:a.bookmark.storyId,name:a.name,life:a.bookmark.life,
      note:a.events?.at(-1)?.note||'Followed until sale'}));
  if(stories.length)transaction.stories=stories;
  book.archive.push(transaction);

  const remap = site => site > index ? site - 1 : site;
  const viewChanged = company.active === index;
  book.nextSlot = Math.max(book.nextSlot || 0, company.props.length);
  company.props.forEach(({ sim }, k) => { sim.s.propertyGoalSlot ??= k; });
  company.active = remap(viewChanged ? receiver : company.active);
  company.ownerSite = remap(q.ownerMoves ? receiver : company.ownerSite);
  company.feed = company.feed.filter(event => event.k !== index).map(event => ({ ...event, k: remap(event.k) }));
  company.props.splice(index, 1);
  if (company.props.length === 1) delete retained.companyOwner;
  return { ok: true, viewChanged, transaction, msg: `Sold ${q.name}. ${q.receiverName} received ${retained.fmtMoney(v.received)}.` };
}

// Validate ownership identities before installing a decoded company save.
export function validPropertySales(book, props) {
  if (!book || !Array.isArray(book.archive) ||
      !Number.isSafeInteger(book.nextId) || book.nextId < 1 ||
      (book.juniperAcquired != null && typeof book.juniperAcquired !== 'boolean')) return false;

  const validId = id => Number.isSafeInteger(id) && id > 0 && id < book.nextId;
  const validAcquisition = inv => inv && validId(inv.id) && Number.isInteger(inv.day) &&
    Number.isInteger(inv.firstDay) && (inv.lastDay == null || Number.isInteger(inv.lastDay)) &&
    Number.isFinite(inv.price) && Number.isFinite(inv.workingCash) && inv.price > inv.workingCash && inv.workingCash >= 0 &&
    (inv.openingNOI === undefined || Number.isFinite(inv.openingNOI)) &&
    Number.isFinite(inv.condition) && inv.condition >= 0 && inv.condition <= 1 &&
    Array.isArray(inv.days) && inv.days.length <= HISTORY && inv.days.every((d, index) => d &&
      Number.isInteger(d.day) && d.day === inv.lastDay - inv.days.length + 1 + index &&
      d.day >= inv.firstDay && Number.isFinite(d.revenue) && Number.isFinite(d.expense)) &&
    Array.isArray(inv.improvements) && inv.improvements.every(improvement => improvement &&
      Number.isFinite(improvement.paid) && improvement.paid > 0 && Array.isArray(improvement.ids) &&
      improvement.ids.every(Number.isSafeInteger) && Array.isArray(improvement.tiles) &&
      improvement.tiles.every(t => t && (t.k === 'ground' || t.k === 'hall') && Number.isInteger(t.i)));

  const archived = book.archive;
  if (!archived.every(a => a && a.id === 'sale:' + a.acquisitionId && validAcquisition(a.acquisition) &&
      a.acquisition.id === a.acquisitionId && Number.isInteger(a.saleDay) &&
      [a.gross, a.fee, a.net, a.cash, a.received].every(Number.isFinite))) return false;
  const active = props.map(({ sim }) => sim.s.propertyInvestment).filter(Boolean);
  if (!active.every(validAcquisition)) return false;
  const ids = [...archived.map(a => a.acquisitionId), ...active.map(a => a.id)];
  if (new Set(ids).size !== ids.length) return false;
  if (book.nextSlot == null) return !archived.length;
  const slots = props.map(({ sim }) => sim.s.propertyGoalSlot);
  return Number.isSafeInteger(book.nextSlot) && book.nextSlot >= props.length &&
    slots.every(slot => Number.isSafeInteger(slot) && slot >= 0 && slot < book.nextSlot) &&
    new Set(slots).size === slots.length && slots[0] === 0;
}
