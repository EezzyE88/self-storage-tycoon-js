// PX-02C3 scenario selection catalog: presentation content only. It never changes a scenario definition, goal,
// rule, score or record. Order, groups, suggested levels, hooks, start facts, star guides and the next-challenge
// path are authored here; goals, timing and rules are always read from PLAYABLE_SCENARIOS.
// Evidence for the suggested levels and expected finishes: PX-02C2 native trajectories (4c74e1e/476e769), PX-02
// heuristic runs (cdae7e6), Harborview eval (74274b6), SK-02 re-sweep (2db8e00) and the c8ecc7e victory checks.

export const ORDER = ['comeback', 'campus', 'vertical', 'climate', 'freightlift', 'ratereset', 'turnaround', 'grandopening', 'chainnextdoor', 'stormseason'];

export const GROUPS = [
  { id: 'start', title: 'Start here', ids: ['comeback'] },
  { id: 'core', title: 'Core challenges', ids: ['campus', 'vertical', 'climate', 'freightlift'] },
  { id: 'hard', title: 'Challenging and expert', ids: ['ratereset', 'turnaround', 'grandopening', 'chainnextdoor', 'stormseason'] },
];

// Suggested levels are guidance from test play, not calibrated ratings.
export const LEVELS = {
  start: { name: 'Start here', pips: 1, basis: 'No deadline, and nothing can end the run.' },
  core: { name: 'Core', pips: 2, basis: 'In test play, one sound plan usually won. Stars took more.' },
  challenging: { name: 'Challenging', pips: 3, basis: 'In test play, waiting it out lost. Rents or units had to change.' },
  expert: { name: 'Expert', pips: 4, basis: 'Long runs with trade-offs and events. Few test strategies won.' },
};
export const LEVEL_NOTE = 'This is guidance from test play, not a calibrated rating.';

export const VARIETY = {
  fixed: 'Same start every run.',
  variant: 'Same layout every run; the starting condition and tenants change.',
  events: 'Same layout every run; event days, tenants and timing change.',
};

// PX-02C3 successor: what changes between new starts, per scenario, as verified by starting several seeds
// (tests/headless/tpx02c3_selection.mjs group 9 rechecks it). No start redraws the layout.
export const EACH_RUN = {
  comeback: 'Same start every run.',
  turnaround: 'Same start every run.',
  vertical: 'Same building every run. Each new start draws one of three starting conditions (Standard; a tired lift; or a busy street with $13,000 cash), and the starting tenants change.',
  climate: 'Same building every run. Each new start draws one of three starting conditions (Standard; a quiet market; or a wine-club rush with $16,500 cash), and the starting tenants change.',
  campus: 'Same layout every run. Each new start draws one of three starting conditions (move-out count and rush day), and the starting tenants change.',
  freightlift: 'Same layout every run. Each new start draws one of three starting conditions (elevator condition or upstairs tenants), and the starting tenants change.',
  ratereset: 'Same layout every run. Each new start draws one of three market conditions, and the starting tenants and theft-wave day change.',
  grandopening: 'Same empty facility every run; event days change.',
  stormseason: 'Same layout every run; storm days and strength, and the starting tenants, change.',
  chainnextdoor: 'Same layout every run; event days, the chain’s opening day and the starting tenants change.',
};
export const eachRunLine = (id) => EACH_RUN[id] || '';

export const CATALOG = {
  comeback: {
    level: 'start', hook: 'Rescue a tired yard with $1,150 and six units to restore.', focus: 'Repairs on a budget', variety: 'fixed',
    start: ['$1,150 cash', '16 units, 10 leased', 'Six rear units need prep; two also need driveway repair'],
    finish: 'When all three goals hold together. A test rescue finished on Day 22.',
    stars: null,
  },
  campus: {
    level: 'core', hook: 'Clear out graduation week, then catch a short fall rush.', focus: 'Seasonal staffing', variety: 'variant',
    start: ['$2,500 cash', '43 units, 41 leased', 'About two dozen tenants leave at graduation'],
    finish: 'Earliest possible win Day 37. Test wins finished Day 37–59.',
    stars: [{ text: 'Finish by Day 48', marks: ['Day 48'] }, { text: 'Operating result $3,300 or more over 30 days', marks: ['$3,300'] }],
  },
  vertical: {
    level: 'core', hook: 'Fill an empty second floor without overloading one lift.', focus: 'Fit-out and elevators', variety: 'variant',
    start: ['$17,500 cash', '25 ground-floor units, 19 leased', 'Upper floor lit, with stairs and a lift, but no units'],
    finish: 'Earliest possible win Day 37. Test wins finished Day 37–43.',
    stars: [{ text: 'Monthly lease rent $11,000 or more', marks: ['$11,000'] }, { text: 'Rent less operating costs and payroll $9,500 or more over 30 days', marks: ['$9,500'] }],
  },
  climate: {
    level: 'core', hook: 'Grow climate storage: fill the wing or build a second one?', focus: 'Expansion choice', variety: 'variant',
    start: ['$21,000 cash', '19 units, 13 leased', 'Room for a second climate row or an east building'],
    finish: 'Earliest possible win Day 37. Test wins finished Day 37–45.',
    stars: [{ text: 'Monthly lease rent $6,200 or more', marks: ['$6,200'] }, { text: 'Rent less operating costs and payroll $4,750 or more over 30 days', marks: ['$4,750'] }],
  },
  freightlift: {
    level: 'core', hook: 'Keep a 1962 freight lift running and grow upstairs rent.', focus: 'Elevator upkeep', variety: 'variant',
    start: ['$6,000 cash', '77 units on two floors, most leased', 'Three empty upper rows'],
    finish: 'Earliest possible win Day 51. Test wins finished Day 51–86.',
    stars: [{ text: 'Upper-floor rent up $2,500 or more from your start', marks: ['$2,500'] }, { text: 'Operating result $8,500 or more over 30 days', marks: ['$8,500'] }],
  },
  ratereset: {
    level: 'challenging', hook: 'Lift stale rents without losing the fishing fleet.', focus: 'Rent reviews', variety: 'variant',
    start: ['$2,500 cash', '44 units, 41 leased', 'Old, cheap leases; the posted rates are stale too'],
    finish: 'Earliest possible win Day 73.',
    stars: [{ text: 'Plus any two of: keep 10 or more fishing crews, lease 3 or more boat bays, 1 theft or fewer', marks: ['10', ' 3', '1 or fewer'] }],
    starsNote: 'Win plus any two of the three earns all 3 stars.',
  },
  turnaround: {
    level: 'challenging', hook: 'Fix a neglected facility and lift rent before cash runs out.', focus: 'Pricing and repairs', variety: 'fixed',
    start: ['$7,000 cash', '23 units, 12 leased', '11 empty units need make-ready; 3 accounts are behind'],
    fact: 'At market rates the 23 units earn about $3,350 a month, below the $3,550 rent goal. Winning takes higher rents or more units.',
    finish: 'No minimum. Test wins finished Day 15–43.',
    stars: [{ text: 'Cash after bills and debt $7,000 or more (your start)', marks: ['$7,000'] }],
  },
  grandopening: {
    level: 'expert', hook: 'Fill a brand-new facility before the lender loses patience.', focus: 'Lease-up and debt', variety: 'events',
    start: ['$12,000 cash', '43 units, none leased', '$215,000 construction loan'],
    finish: 'Earliest possible win Day 113. Test wins finished Day 117–170.',
    stars: [{ text: 'Rent covers the loan 1.4 times or more', marks: ['1.4'] }, { text: 'Finish by Day 160', marks: ['Day 160'] }],
  },
  chainnextdoor: {
    level: 'expert', hook: 'A national chain opens across the road. Keep your tenants.', focus: 'Competition', variety: 'events',
    start: ['$12,000 cash', '59 units on two floors, most leased', 'Vaultline starts building across the road'],
    finish: 'Earliest possible win Day 133. A test win finished then.',
    stars: [{ text: 'Paying rent 100% or more of your start', marks: ['100%'] }, { text: 'Set off no price war', marks: ['price war'] }],
  },
  stormseason: {
    level: 'expert', hook: 'Bring a mortgaged yard through storm season in good shape.', focus: 'Risk and repairs', variety: 'events',
    start: ['$8,000 cash', '36 units, most leased', '$120,000 mortgage'],
    finish: 'Earliest possible win Day 109.',
    stars: [{ text: 'Tenant satisfaction 80% or more', marks: ['80%'] }, { text: '$14,000 or more cash after bills', marks: ['$14,000'] }],
  },
};

// Authored skill path: each step reuses a skill and adds a harder one.
export const NEXT = {
  comeback: { id: 'campus', why: 'More units to turn over, and now the clock matters.' },
  campus: { id: 'turnaround', why: 'Make-ready again, with pricing deciding the result.' },
  vertical: { id: 'freightlift', why: 'Another lift, but this one breaks down.' },
  climate: { id: 'vertical', why: 'Another build-out choice, this time upstairs.' },
  freightlift: { id: 'ratereset', why: 'Grow rent on a full property without losing tenants.' },
  ratereset: { id: 'grandopening', why: 'Pricing again, with a lender watching.' },
  turnaround: { id: 'ratereset', why: 'Raise rent on tenants who push back.' },
  grandopening: { id: 'chainnextdoor', why: 'Hold your rents against a rival that undercuts.' },
  chainnextdoor: { id: 'stormseason', why: 'Protect a full yard from events you can’t control.' },
};
export const WARMUP = {
  turnaround: { id: 'comeback', why: 'Practice preparing units and stretching cash first.' },
  campus: { id: 'comeback', why: 'Practice choosing who does the prep work, with no clock.' },
  freightlift: { id: 'vertical', why: 'Practice an upstairs fit-out with a lift that stays up.' },
  grandopening: { id: 'ratereset', why: 'Practice pricing on a shorter run.' },
  chainnextdoor: { id: 'ratereset', why: 'Practice holding tenants while rents move.' },
  stormseason: { id: 'freightlift', why: 'Practice keeping equipment running under pressure.' },
};

export const maxStars = (id) => id === 'comeback' ? 0 : id === 'turnaround' ? 2 : 3;

// records: { [id]: { plays, wins, best } } merged from the kit and classic stores (read only).
const wonIt = (records, id) => (records[id]?.wins || 0) > 0;
const shortOf = (records, id) => maxStars(id) > 0 && (records[id]?.best || 0) < maxStars(id);

// The next challenge after finishing `id`. Computed when shown; never saved.
export function nextChallenge(id, records = {}) {
  const path = [NEXT[id]?.id, ...ORDER].filter((x) => x && x !== id && CATALOG[x]);
  const unwon = path.find((x) => !wonIt(records, x));
  if (unwon) return { id: unwon, kind: 'next', why: unwon === NEXT[id]?.id ? NEXT[id].why : CATALOG[unwon].hook };
  const chase = path.find((x) => shortOf(records, x));
  if (chase) return { id: chase, kind: 'stars', why: `Your best is ${records[chase]?.best || 0} of ${maxStars(chase)} stars.` };
  return null;
}
// A warm-up after two or more runs of `id` without a win.
export function warmUp(id, records = {}) {
  const rec = records[id], w = WARMUP[id];
  if (!w || !rec || (rec.plays || 0) < 2 || (rec.wins || 0) > 0) return null;
  return { id: w.id, kind: 'warmup', why: w.why };
}
// The one menu card marked "Suggested next".
export function suggestedNext(records = {}) {
  return ORDER.find((x) => !wonIt(records, x)) || ORDER.find((x) => shortOf(records, x)) || null;
}

// Timing line from the definition: deadline and hold rules, never an expected finish.
export function timingLine(S) {
  if (S.deadline == null) return 'No deadline. Completes when all goals hold together.';
  if (S.winFrom) return `Goals count from Day ${S.winFrom} and must all hold ${S.hold} mornings in a row.`;
  if (S.hold) return `All goals must hold together ${S.hold} mornings in a row.`;
  return 'Goals are checked each morning at 7:00.';
}
