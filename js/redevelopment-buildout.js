import { BILLING_CYCLE_DAYS, NAMES_FIRST, NAMES_LAST, ROUTINE_VISIT_CHANCE } from './data.js';
import { ensureCustomerAccounts } from './customeraccounts.js';
import { newState, Sim } from './sim.js';

export const REDEVELOPMENT_BUILDOUT_SCENARIOS = {
  vertical: {
    name: 'Go Vertical',
    blurb: 'The ground floor of this city infill site is doing business. The second floor has a lit hallway, stairs and a working freight lift but still needs rentable units. Decide which sizes to build upstairs and whether to spend on another elevator or lean on the current one. Customers unload beside the lobby; reception has its own street entrance and parking.',
    goals: [
      { k: 'upperLeased', v: 20, label: '20 upper-floor units leased', fmt: 'n' },
      { k: 'elevWait', v: 6, cmp: '<', label: 'Average elevator wait under 6 minutes, with recent riders', fmt: 'min' },
      { k: 'contrib30', v: 5000, label: 'Rent less operating costs and payroll of at least $5,000 over 30 days', fmt: 'money' },
    ],
    deadline: 65, fail: { cashBelow: -5000, cashDays: 14 }, hold: 7, perRun: true,
    extra: ['Hold all three goals together for seven consecutive mornings.'],
  },
  climate: {
    name: 'Climate Boom',
    blurb: 'An operating climate wing and a drive-up row share a service court. The shell has room for a second climate row and the east pad can take a separate building. Compare the low cost of filling the existing wing with the redundancy of a second plant and shell. Plan power before adding too much cooling equipment.',
    goals: [
      { k: 'climateLeased', v: 22, label: '22 climate-controlled units leased', fmt: 'n' },
      { k: 'climateScore', v: 0.95, label: 'Climate experience at least 95%', fmt: 'pct' },
      { k: 'contrib30', v: 4000, label: 'Rent less operating costs and payroll of at least $4,000 over 30 days', fmt: 'money' },
    ],
    deadline: 65, fail: { cashBelow: -5000, cashDays: 14 }, hold: 7, perRun: true,
    extra: ['Hold all three goals together for seven consecutive mornings.'],
  },
};

// GP-09 U3: a new run of Go Vertical or Climate Boom draws one of three starting conditions from its run seed.
// The catalogue seeds (and any caller that does not ask for a per-run start) keep the accepted Standard start.
export const BUILDOUT_VARIANTS = {
  vertical: [
    { id:'standard', label:'Standard: the freight lift and the street are steady' },
    { id:'tiredlift', label:'Tired lift: the freight lift starts at 55% condition', liftCond:0.55 },
    { id:'busystreet', label:'Busy street, thin wallet: more shoppers, but $13,000 cash', demand:0.9, cash:13000 },
  ],
  climate: [
    { id:'standard', label:'Standard: the plant and the market are steady' },
    { id:'quietmarket', label:'Quiet market: about a third fewer shoppers than usual', demand:0.6 },
    { id:'wineclub', label:'Wine-club rush: more climate shoppers, but $16,500 cash', climateShare:0.8, cash:16500 },
  ],
};
export const buildoutVariant = (id, seed, perRun) => perRun ? BUILDOUT_VARIANTS[id][(seed >>> 0) % 3] : BUILDOUT_VARIANTS[id][0];

const south = [0, 1];

function builder(sim) {
  return (tool, x, y, x1 = x, y1 = y, options = {}) => {
    const result = sim.dispatch({ type: 'build', tool, a: {x, y}, b: {x:x1, y:y1}, ...options });
    if (!result.ok) throw new Error(`${tool} (${x},${y})–(${x1},${y1}): ${result.msg}`);
  };
}

function interiorRow(put, size, x, edgeY, length, floor, rotation, climate = false) {
  put('iu' + size, x, edgeY, x + length - 1, edgeY, { f:floor, rotation, climate });
}

function frontage(put, {gateX, gateY, curbY, officeX, officeY, parkingX}) {
  put('aisle', gateX, gateY, gateX + 5, curbY);
  put('aisle', parkingX, officeY, parkingX + 5, curbY);
  put('aisle', parkingX + 6, officeY + 4, parkingX + 6, curbY);
  put('parking', parkingX, officeY, parkingX + 5, officeY + 3);
  put('walk', officeX + 4, officeY, parkingX - 1, curbY);
  put('light', parkingX - 1, officeY + 3);
  put('office', officeX, officeY, officeX, officeY, {
    dir:[1,0], officeFootprint:{w:4,h:4,door:{x:officeX+4,y:officeY+1}},
  });
  put('gate', gateX, gateY, gateX, gateY, { out:south, lanes:'split', gateAxis:'h', secureBehind:false });
}

function verticalSite(put) {
  // Phase II fits inside the existing envelope, with the lift and stair beside the cart lobby.
  put('aisle', 5, 18, 33, 22);
  put('aisle', 5, 14, 33, 17);
  put('loading', 7, 14, 23, 17);
  put('walk', 7, 13, 23, 13);
  frontage(put, {gateX:27,gateY:22,curbY:30,officeX:13,officeY:23,parkingX:19});
  put('secure', 2, 2, 33, 22);
  put('shell2', 5, 3, 25, 12);
  for (const f of [0, 1]) {
    put('hall', 5, 7, 25, 8, {f});
    put('hall', 13, 9, 15, 12, {f});
    for (const x of [6,10,14,18,22,25]) put('light', x, 7, x, 7, {f});
    put('light', 14, 10, 14, 10, {f});
  }
  put('elevator', 12, 8);
  put('stairs', 16, 8);
  put('doorWide', 14, 12, 14, 12, {dir:south});
  put('canopy', 12, 13, 16, 15);
  put('corral', 16, 13);
  put('camera', 14, 13);
  put('light', 24, 13);
  put('light', 32, 18);
  interiorRow(put, '5x10', 5, 6, 8, 0, 2);
  interiorRow(put, '10x20', 13, 6, 12, 0, 2);
  interiorRow(put, '5x5', 5, 9, 7, 0, 0);
  interiorRow(put, '10x20', 17, 9, 8, 0, 0);
}

function climateSite(put) {
  // The central drive is a through aisle. Both the building's loading bays and the wide doors
  // of the trade units face it. The east pad opens directly to the same paved court.
  put('aisle', 4, 16, 40, 20);
  put('aisle', 5, 14, 19, 15);
  put('walk', 5, 3, 20, 3);
  put('walk', 20, 4, 20, 16);
  put('loading', 6, 14, 15, 15);
  put('walk', 5, 13, 17, 13);
  put('aisle', 22, 7, 25, 15);
  put('aisle', 26, 14, 37, 15);
  put('aisle', 34, 4, 37, 13);
  frontage(put, {gateX:22,gateY:21,curbY:29,officeX:6,officeY:22,parkingX:12});
  put('secure', 2, 2, 41, 21);
  put('shell1', 5, 4, 19, 12);
  put('hall', 5, 8, 19, 9);
  put('hall', 9, 10, 11, 12);
  for (const x of [6,10,14,18]) put('light', x, 8);
  put('light', 10, 11);
  put('doorWide', 10, 12, 10, 12, {dir:south});
  put('canopy', 8, 13, 12, 15);
  put('corral', 12, 13);
  put('hvac', 8, 3);
  put('camera', 10, 13);
  put('light', 24, 16);
  put('light', 34, 15);
  interiorRow(put, '5x10', 5, 7, 7, 0, 2, true);
  interiorRow(put, '10x10', 12, 7, 8, 0, 2, true);
  interiorRow(put, '5x10', 5, 10, 3, 0, 0, true);
  put('du10x20', 38, 5, 38, 14, { rotation:3 });
}

function seedTenants(sim, units, rentFactor = () => 0.97) {
  const {s} = sim;
  for (const [index, u] of units.entries()) {
    const age = 100 + Math.floor(sim.rnd() * 240);
    const first = NAMES_FIRST[Math.floor(sim.rnd() * NAMES_FIRST.length)];
    const last = NAMES_LAST[Math.floor(sim.rnd() * NAMES_LAST.length)];
    const tenant = { id:sim.id(), name:first+' '+last, sat:0.85+sim.rnd()*0.1, since:-age*1440 };
    const lease = {
      id:sim.id(), unit:u.id, tenant:tenant.id, rent:Math.round(sim.marketRent(u)*rentFactor()),
      start:1-age, nextBill:1+(index % BILLING_CYCLE_DAYS), status:'current', balance:0, fees:0,
    };
    tenant.lease = lease.id;
    s.tenants[tenant.id] = tenant;
    s.leases[lease.id] = lease;
    u.lease = lease.id;
    u.commercial = 'occupied';
  }
  ensureCustomerAccounts(s);
}

export function makeRedevelopmentBuildout(id, seed = id === 'vertical' ? 5150 : 8080, perRun = false) {
  const vertical = id === 'vertical';
  const def = REDEVELOPMENT_BUILDOUT_SCENARIOS[id];
  if (!def) return null;
  const V = buildoutVariant(id, seed, perRun);
  const s = newState({
    mode:'scenario', creative:true, unified:true, seed,
    market:vertical ? 'urban' : 'blank', W:vertical ? 36 : 44, H:vertical ? 35 : 34,
  });
  s.opts = vertical ? {climateShare:0.18,demand:V.demand ?? 0.75} : {climateShare:V.climateShare ?? 0.70,demand:V.demand ?? 0.88};
  const sim = new Sim(s);
  s.staff.push({ id:sim.id(), role:'owner', name:'You', wage:0, hired:0 });
  (vertical ? verticalSite : climateSite)(builder(sim));
  const corral = sim.objs('corral')[0].id;
  const cartCount = vertical ? 5 : 3;
  sim.dispatch({type:'corralTarget', corral, v:cartCount});
  const carts = sim.dispatch({type:'buyCarts', corral, n:cartCount});
  if (!carts.ok) throw new Error(id+' cart setup: '+carts.msg);
  s.creative = false;
  const commissioned = sim.dispatch({type:'commission', all:true, automatic:true});
  const issues = sim.openingIssues();
  if (!commissioned.ok || issues.length || sim.objs('unit').some(u => u.blocked || u.cstate !== 'operating'))
    throw new Error(`${id} opening: ${commissioned.msg}; ${issues.join(', ')}; ${JSON.stringify(sim.objs('unit').filter(u=>u.blocked || u.cstate!=='operating'))}`);
  const units = sim.objs('unit');
  // Per-run starts also redraw each starting tenant's rent (92-100% of market); the Standard catalogue start keeps 97%.
  seedTenants(sim, vertical ? units.filter((u,i) => i % 4 !== 3) : units.filter((u,i) => i % 3 !== 2), perRun ? () => 0.92 + sim.rnd() * 0.08 : undefined);
  s.cash = V.cash ?? (vertical ? 17500 : 21000);
  if (V.liftCond) for (const lift of sim.objs('elevator')) lift.cond = V.liftCond;
  s.ledger = [];
  s.orders = [];
  s.lastCommit = null;
  s.milestones = {};
  s.scenario = {
    id, name:def.name, goals:def.goals.map(g=>({...g})), deadline:def.deadline, fail:{...def.fail},
    hold:def.hold, held:0, rules:{}, status:'active', seed, badDays:0,
    ...(perRun ? { variant:V.id, variantLabel:V.label } : {}),
  };
  const opened = sim.dispatch({type:'open'});
  if (!opened.ok) throw new Error(id+' could not open: '+opened.msg);
  for (const tenant of Object.values(s.tenants)) {
    if (sim.rnd() < ROUTINE_VISIT_CHANCE)
      sim.schedule({kind:'access', tenant:tenant.id, unit:s.leases[tenant.lease].unit}, sim.randomTime(1,7.5,19));
  }
  sim.generateTasks();
  sim.events.length = 0;
  return sim;
}
