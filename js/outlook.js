// SST The Art of Play: three plain readings of state the simulation already holds. Read only: no RNG, no commands, nothing saved.
//  cedarOutlook   the final wait at Cedar Creek: when rent already contracted should reach the cash goal, and what moves it.
//  climateOutlook what happened to shoppers who asked for climate control, and what a ready climate unit is up against.
//  siteCover      jobs at a property that nobody working there can take.
import { ROLES, BILLING_CYCLE_DAYS } from './data.js';
import { cedarCash } from './comeback.js';
import { planned } from './ownerplan.js';

export const CEDAR_HORIZON = 60; // days the cautious estimate looks ahead
export function cedarOutlook(sim, horizon = CEDAR_HORIZON) {
  const s = sim.s, c = s.scenario, goal = c?.liquidGoal; if (goal == null) return null;
  const now = cedarCash(sim), wages = s.staff.reduce((a, x) => a + (x.wage || 0) * 1, 0), cost = sim.dailyOpex().total + wages;
  const run = (daily) => { let cash = now; for (let d = 1; d <= horizon; d++) { const day = sim.day + d; cash -= daily; for (const L of Object.values(s.leases)) if (L.status === 'current' && L.nextBill <= day && (day - L.nextBill) % BILLING_CYCLE_DAYS === 0) cash += L.rent; if (cash >= goal) return day; } return null; };
  const rents = Object.values(s.leases).filter((L) => L.status === 'current' && L.nextBill > sim.day).sort((a, b) => a.nextBill - b.nextBill || a.id - b.id);
  const next = rents[0] ? { day: rents[0].nextBill, amt: rents.filter((L) => L.nextBill === rents[0].nextBill).reduce((a, L) => a + L.rent, 0) } : null;
  const prep = s.tasks.some((t) => t.type === 'makeready'), ready = sim.objs('unit').filter((u) => u.cstate === 'operating' && u.commercial === 'ready' && !u.lease && !u.blocked).length;
  return { goal, now, gap: Math.max(0, goal - now), cost, wages, day: run(cost), dayNoWages: wages ? run(cost - wages) : null, next, prep, ready };
}

const NO_UNIT = new Set(['noClimate', 'noReady', 'noSize']);
const WHY = { price: 'thought the rent was too high', competitor: 'chose a cheaper competitor', convenience: 'found it inconvenient', reputation: 'were put off by reviews', shopping: 'kept looking', service: 'were not served at the counter', ownerDeferred: 'were turned away by you' };
export function climateOutlook(sim, unit = null, size = unit?.size || null) {
  const s = sim.s, from = sim.day - 29, lost = (s.mkt?.lostLog || []).filter((x) => x.d >= from && (x.climate || x.r === 'noClimate') && (!size || x.sz === size));
  const none = lost.filter((x) => NO_UNIT.has(x.r)).length, said = {}; for (const x of lost) if (!NO_UNIT.has(x.r)) said[x.r] = (said[x.r] || 0) + 1;
  const units = sim.objs('unit').filter((u) => u.env === 'climate' && (!size || u.size === size)), open = units.filter((u) => u.cstate === 'operating');
  const signed = Object.values(s.leases).filter((L) => L.start >= from && units.some((u) => u.id === L.unit)).length;
  const ready = open.filter((u) => u.commercial === 'ready' && !u.lease && !u.blocked), prep = open.filter((u) => u.commercial === 'unready' && !u.lease).length, shut = units.filter((u) => u.cstate !== 'operating').length, cut = open.filter((u) => u.blocked).length;
  const R = { size, asked: lost.length + signed, none, said, signed, total: units.length, taken: open.filter((u) => u.lease).length, ready: ready.length, prep, shut, cut };
  const u = unit && ready.includes(unit) ? unit : ready[0];
  if (u) { // the same score the counter uses, with each part reset to its best to find what costs the most
    const v = { size: u.size, climate: true }, at = (x) => sim.leaseChance(x, v), base = at(u), rep = sim.reputation(), cp = sim.compPrice(), exp = s.exp.access;
    const rent = sim.askFor(u) / sim.marketRent(u), far = at({ ...u, conv: 1, f: 0 }) - base, name = sim.leaseChance(u, v, false, 1, cp) - base; s.exp.access = 1; let gate; try { gate = at(u) - base; } finally { s.exp.access = exp; }
    const drag = [['rent', rent > 1 ? base * 0.5 * Math.min(1, (rent - 1) * 5) : 0], ['walk', far], ['reviews', name], ['access', gate]].sort((a, b) => b[1] - a[1])[0];
    Object.assign(R, { chance: base, rent, drag: drag[1] > 0.04 ? drag[0] : null, unit: u.id, rep });
  }
  return R;
}
const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export function climateLines(R) { // at most three short, true sentences
  const what = `climate-controlled ${R.size ? R.size + ' ' : ''}unit`, out = [];
  const said = Object.entries(R.said).sort((a, b) => b[1] - a[1]), kept = said.reduce((a, [, n]) => a + n, 0);
  if (!R.asked) out.push(`Nobody has asked for a ${what} here in the last 30 days, as far as the counter knows.`);
  else out.push(`In the last 30 days ${R.signed ? pl(R.signed, 'customer') + ' signed for one' : 'nobody signed for one'}${R.none ? `, and ${R.none} left because none was free` : ''}${kept ? `, and ${kept} left for another reason (${said.slice(0, 2).map(([k, n]) => `${n} ${WHY[k] || 'did not say why'}`).join(', ')})` : ''}.`);
  if (R.ready) {
    const drag = { rent: ' The rent holds it back most: it is above market.', walk: ' The walk or the elevator holds it back most.', reviews: ' Your reviews hold it back most.', access: ' Trouble getting in holds it back most.' }[R.drag] || '';
    out.push(`${R.ready === 1 ? 'One is' : R.ready + ' are'} ready to rent now. About ${Math.max(1, Math.round(R.chance * 10))} in 10 climate shoppers who see it would sign today.${drag}`);
  }
  else if (!R.total) out.push(`You have no ${what}. One needs a finished building with HVAC capacity.`);
  else out.push(`None is ready: ${[R.taken && `${R.taken} rented`, R.prep && `${R.prep} waiting for preparation`, R.cut && `${R.cut} customers can’t reach`, R.shut && `${R.shut} not open yet`].filter(Boolean).join(', ')}.${R.prep || R.cut || R.shut ? ' Sort those out before building more.' : ''}`);
  out.push(R.ready && !R.asked ? 'The unit is not the problem. It is waiting for someone who wants it.' : 'A request is interest, not a promised lease.');
  return out;
}

export function siteCover(sim) {
  const s = sim.s, ownerHere = s.staff.some((x) => x.role === 'owner'), has = (role) => s.staff.some((x) => x.role === role), by = {};
  for (const t of s.tasks) {
    if (t.assigned || t.vendor || t.hubClaim || t.mg01Claim) continue;
    const role = ['repair_simple', 'repair_complex', 'lockout'].includes(t.need) ? 'tech' : ['makeready', 'clean', 'carts', 'retail'].includes(t.need) ? 'porter' : null;
    if (!role || has(role) || (ownerHere && sim.roleCan('owner', t))) continue;
    (by[role] ||= { role, n: 0, wage: ROLES[role].wage }).n++;
  }
  const gaps = Object.values(by).sort((a, b) => b.n - a.n), waits = ownerHere ? 0 : planned(sim).filter((t) => !t.assigned).length;
  return { gaps, n: gaps.reduce((a, g) => a + g.n, 0), waits, ownerHere };
}
