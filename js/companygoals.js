const LEASE_RUNGS = [150, 200, 300, 500, 750];
const BUILD_RUNGS = [50, 100, ...LEASE_RUNGS];
const DEFAULT_PINS = ['leased', 'small-start:0', 'profit:0'];
const AMOUNTS = {
  "built-50": {construction: 1000},
  "built-100": {construction: 2000},
  "built-150": {
    "construction": 3000
  },
  "built-200": {
    "construction": 4000
  },
  "built-300": {
    "construction": 5500
  },
  "built-500": {
    "construction": 7500
  },
  "built-750": {
    "construction": 12000
  },
  "leased-150": {
    "marketing": 1500,
    "service": 2000
  },
  "leased-200": {
    "marketing": 2500,
    "service": 3000
  },
  "leased-300": {
    "marketing": 3000,
    "service": 4000
  },
  "leased-500": {
    "marketing": 4500,
    "service": 6000
  },
  "leased-750": {
    "marketing": 7500,
    "service": 9000
  },
  "cash": {
    "construction": 6000,
    "marketing": 6000,
    "service": 6000
  },
  "debt-free": {
    "construction": 3000,
    "marketing": 3000,
    "service": 3000
  },
  "repairs": {
    "service": 1500
  },
  "built-small": {
    "construction": 1500
  },
  "properties": {
    "construction": 3000
  },
  "open-properties": {
    "marketing": 2500
  },
  "two-profits": {
    "marketing": 2500
  },
  "small-start": {
    "marketing": 1000
  },
  "restore": {
    "service": 1000
  },
  "profit": {
    "marketing": 2500,
    "service": 3000
  },
  "small-leases": {
    "marketing": 1500
  }
};
const REWARDS = Object.fromEntries(Object.entries(AMOUNTS).map(([key, amounts]) => [key,
  Object.entries(amounts).map(([kind, amount]) => ({kind, amount, label: '$' + amount.toLocaleString('en-US') + ' ' + kind + ' credit'}))
]));
export function companyGoalsEnabled(company) {
  const root = company?.props[0]?.sim.s;
  return root?.mode === 'tutorial' && root.tut?.done === true && !root.creative && !root.scenario;
}

export function companyGoalLevelOffer(company) {
  const root = company?.props[0]?.sim.s;
  if (!companyGoalsEnabled(company) || company.props.length >= 5 || (root.coTier ?? 1) < 3 || company.props.some(p => p.sim.s.companyGoalPartner)) return null;
  return {
    kind: 'facility', market: 'partner', fac: 'Juniper Storage',
    name: 'Operating facility · Juniper Storage',
    desc: 'Regional operator opportunity. 23 units, mostly leased, with serviced gate and lighting equipment.',
    price: 110000,
  };
}

const goalSlot = (sim, index) => sim.s.propertyGoalSlot ?? index;

function operatingResult(sim) {
  const result = sim.opResult(30);
  return result.n === 30 ? result.amt : null;
}

export function companyGoals(company) {
  if (!companyGoalsEnabled(company)) return null;
  const { props, active } = company;
  const sim = props[active].sim, root = props[0].sim.s;
  for (const property of props) property.sim.s.companyGoalTracking = true;
  const state = root.companyGoals ??= { earned: {}, claimed: {}, pins: [...DEFAULT_PINS] };
  const rows = [];
  const add = (id, label, scope, current, target, money = false) => {
    if (current != null && current >= target) state.earned[id] ??= sim.day;
    const earned = state.earned[id] ?? null;
    rows.push({ id, label, scope, current, target, money, earned, rewards: REWARDS[id] || [], claimed: state.claimed[id] ?? null });
  };
  const units = props.flatMap(({sim}) => sim.objs('unit').map(unit => ({unit, s:sim.s})));
  const built = units.filter(({unit}) => unit.companyBuilt && unit.cstate !== 'construction');
  const leased = units.filter(({unit,s}) => unit.cstate === 'operating' && s.leases[unit.lease]?.unit === unit.id);
  const debt = props.reduce((n, {sim}) => n + (sim.s.loan?.bal || 0) + sim.s.debt.reduce((sum, loan) => sum + loan.bal, 0), 0);
  const day = props[0].sim.day;
  if (state.earned['debt-free'] == null) {
    if (debt >= 5000) {
      const episode = state.debtEpisode ??= {day, peak: debt};
      episode.peak = Math.max(episode.peak, debt);
    } else if (debt === 0 && state.debtEpisode) {
      if (day - state.debtEpisode.day >= 7) state.earned['debt-free'] = day;
      delete state.debtEpisode;
    }
  }
  add('debt-free', 'Pay off company debt of $5,000 or more after seven days', 'Company', state.earned['debt-free'] == null ? 0 : 1, 1);
  for (const rung of BUILD_RUNGS) add('built-' + rung, 'Units built', 'Company', built.length, rung);
  for (const rung of LEASE_RUNGS) add('leased-' + rung, 'Active leases', 'Company', leased.length, rung);
  add('cash', 'Cash on hand', 'Company', props.reduce((n, {sim}) => n + sim.s.cash, 0), 100000, true);
  add('repairs', 'Distinct assets repaired', 'Company', props.reduce((n, {sim}) => n + (sim.s.companyRepaired?.length ?? 0), 0), 10);
  add('built-small', '5×5 units built', 'Company', built.filter(({unit}) => unit.size === '5x5').length, 25);
  add('properties', 'Properties owned', 'Company', props.length, 2);
  add('open-properties', 'Properties open', 'Company', props.filter(({sim}) => sim.s.open).length, 2);
  const profitable = props.filter(({sim}) => sim.s.open && operatingResult(sim) > 0).length;
  add('two-profits', 'Profitable open properties · last 30 days', 'Company', profitable, 2);
  add('regional', 'Regional operator', 'Company', Math.min(root.coTier || 1, 3), 3);
  props.forEach(({sim}, index) => {
    const scope = props[index].name, slot = goalSlot(sim, index);
    add('profit:' + slot, '30-day operating profit', scope, operatingResult(sim), 5000, true);
    const small = leased.filter(({unit,s}) => s === sim.s && unit.size === '5x5').length;
    add('small-start:' + slot, 'Fill six 5×5s', scope, small, 6);
    add('small-leases:' + slot, 'Active 5×5 leases', scope, small, 20);
    add('restore:' + slot, 'Restore access after a breakdown', scope, sim.s.companyRestoredAccess ? 1 : 0, 1);
  });
  for (const row of rows) row.rewards = REWARDS[row.id.split(':')[0]] || [];
  const lookup = key => {
    if (key === 'built' || key === 'leased') {
      // The separate 5×5 goal (built-small) is never a construction rung.
      const series = rows.filter(row => row.id.startsWith(key + '-') && /-\d+$/.test(row.id));
      return series.find(row => row.earned == null) || series.at(-1);
    }
    return rows.find(row => row.id === key);
  };
  return { rows, debt, state, pins: state.pins.map(lookup).filter(Boolean), resolvePin: lookup, opportunity: companyGoalLevelOffer(company) };
}

export function toggleCompanyGoalPin(company, key) {
  const view = companyGoals(company);
  if (!view || !['built', 'leased'].includes(key) && !view.rows.some(row => row.id === key)) return false;
  const pins = view.state.pins;
  if (pins.includes(key)) view.state.pins = pins.filter(pin => pin !== key);
  else if (pins.length < 3) pins.push(key);
  else return false;
  return true;
}

export function claimCompanyGoal(company, id, kind) {
  const view = companyGoals(company), row = view?.rows.find(row => row.id === id);
  const reward = row?.rewards.find(option => option.kind === kind);
  if (!reward || row.earned == null || row.claimed != null) return false;
  const property = id.includes(':') ?
    company.props.findIndex(({ sim }, index) => goalSlot(sim, index) === Number(id.split(':')[1])) : company.active;
  if (property < 0) return false;
  const s = company.props[property].sim.s;
  const credits = s.companyGoalCredits ??= {};
  credits[kind] = (credits[kind] || 0) + reward.amount;
  view.state.claimed[id] = { kind, property, amount: reward.amount, day: company.props[0].sim.day };
  return true;
}

// Keep the full operating expense in the books. The credit is a separate
// non-operating inflow, so a reward cannot manufacture operating profit.
export function spendCompanyGoalCredit(sim, kind, cost) {
  const credits = sim.s.companyGoalCredits;
  const credit = Math.min(credits?.[kind] || 0, cost);
  if (credit <= 0) return;
  credits[kind] -= credit;
  sim.money(credit, 'goal_reward', 'Company goal · ' + kind + ' credit');
}

export function recordedCredits(state) {
  return Object.values(state.claimed).reduce((sum, claim) => sum + (claim.amount ?? 0), 0);
}

export function recordCareerCrossing(company, previous, tier, roll) {
  if (tier <= previous || tier < 2 || tier > 5) return;
  const view = companyGoals(company);
  if (!view) return;
  const {state, rows} = view;
  if (tier <= (state.lastChapter ?? 1)) return;
  const root = company.props[0].sim;
  const standing = {tier, day: root.day, roll, properties: company.props.length,
    cash: rows.find(r => r.id === 'cash').current, earned: rows.filter(r => r.earned != null).length};
  state.lastChapter = tier;
  state.pendingChapter = standing;
  if (tier !== 5 || state.summit) return;
  const rung = prefix => (prefix === 'built' ? BUILD_RUNGS : LEASE_RUNGS).filter(n => state.earned[prefix + '-' + n] != null).at(-1) ?? null;
  const grades = company.props.flatMap(p => p.sim.s.mkt.reports.slice(-12).map(r => r.grade)).filter(g => ['A','B','C','D','F'].includes(g)).sort();
  const kinds = {};
  for (const c of Object.values(state.claimed)) kinds[c.kind] = (kinds[c.kind] || 0) + 1;
  state.summit = {...standing, name: company.name ?? null, days: root.day - 1, rows: rows.length,
    built: rung('built'), leased: rung('leased'), grade: grades[0] ?? null, kinds,
    awarded: recordedCredits(state), choices: structuredClone(state.chapters ?? {}),
    juniper: company.props.some(p => p.sim.s.companyGoalPartner)};
}

export function focusOptions(company, tier, all = false) {
  const v = companyGoals(company);
  if (!v) return [];
  const slot = goalSlot(company.props[company.active].sim, company.active);
  const next = prefix => {
    const row = v.resolvePin(prefix);
    return row.earned == null ? row.id : undefined;
  };
  const keys = {2: ['profit:'+slot, 'restore:'+slot, next('built'), next('leased')], 3: ['properties','two-profits','cash',next('built')],
    4: [next('built'),next('leased'),'two-profits'], 5: [next('built'),next('leased'),'cash']}[tier] ?? [];
  return v.rows.filter(r => r.earned == null && !v.pins.some(p => p.id === r.id) && (all || keys.includes(r.id)));
}

export function chooseFocus(company, tier, id, replace) {
  if (!focusOptions(company, tier, true).some(r => r.id === id)) return false;
  const {state} = companyGoals(company);
  if (state.lastChapter !== tier || (tier < 5 && state.chapters?.[tier]?.outcome !== 'none')) return false;
  const pins = [...state.pins];
  if (replace != null) {
    const index = pins.indexOf(replace);
    if (pins.length !== 3 || index < 0) return false;
    pins[index] = id;
  } else if (pins.length < 3) pins.push(id);
  else return false;
  state.pins = pins;
  if (tier < 5) state.chapters[tier] = {...state.chapters[tier], outcome: replace == null ? 'pin' : 'swap', id, replace};
  return true;
}
