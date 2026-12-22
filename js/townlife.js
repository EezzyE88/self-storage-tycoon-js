// The Art of Longevity: a town that changes.
// Pure and deterministic, like the seasons: what happens in a town is a function of its seed and the day, so a reload,
// a second property or a purchase preview always reads the same future. No simulation dice, no saves, no money.
// Every chapter is heard about before it arrives. Some plans never happen, which is what makes acting early a decision.
export const hash = (...a) => { let h = 2166136261; for (const c of a.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const S = (a, b, c, d) => ({ '5x5': a, '5x10': b, '10x10': c, '10x20': d });

// demand: shoppers by size. climate: added share who need climate control. stay: chance of moving out. price: asking
// price of storage properties in that town. odds: how often an announced plan really happens.
export const CHAPTERS = {
  apartments: { icon: 'crane', lead: 70, len: 190, odds: 0.78, mood: 1, places: ['Alder Court', 'Mill Race Lofts', 'Union Street Flats', 'Larkspur Terrace'],
    rumor: (n) => `${n}: 140 apartments approved up the road`, now: (n) => `${n} is moving people in`, gone: (n) => `${n} lost its financing`,
    why: 'Small apartments have small closets. New residents look for 5×5 and 5×10 units.', demand: S(1.7, 1.45, 1.05, 1), climate: 0.04, stay: 1, price: 1.05 },
  homes: { icon: 'house', lead: 60, len: 200, odds: 0.8, mood: 1, places: ['Quail Ridge', 'Foxglove Meadows', 'Orchard Bend', 'Hawk Hill'],
    rumor: (n) => `${n}: ninety family homes are planned`, now: (n) => `Families are moving to ${n}`, gone: (n) => `${n} is on hold`,
    why: 'Families between houses store whole households, so 10×10 and 10×20 units go first.', demand: S(1, 1.1, 1.5, 1.6), climate: 0, stay: 1.05, price: 1.05 },
  crew: { icon: 'cone', lead: 25, len: 95, odds: 0.92, mood: 1, places: ['the Route 9 bridge', 'the water main project', 'the hospital wing', 'the rail crossing'],
    rumor: (n) => `Crews are bidding on ${n}`, now: (n) => `Crews working on ${n} need space`, gone: (n) => `Work on ${n} was postponed`,
    why: 'Trades want big, easy units they can drive up to, and they leave when the job ends.', demand: S(0.95, 1, 1.35, 1.8), climate: -0.05, stay: 1.12, price: 1 },
  downsizers: { icon: 'key', lead: 40, len: 170, odds: 0.85, mood: 1, places: ['Rosewood Village', 'The Gables', 'Harbor Glen'],
    rumor: (n) => `${n}, a retirement community, is taking deposits`, now: (n) => `New residents of ${n} are downsizing`, gone: (n) => `${n} pushed back its opening`,
    why: 'People downsizing keep furniture and heirlooms. They ask for climate control and stay a long time.', demand: S(1.1, 1.35, 1.2, 0.95), climate: 0.18, stay: 0.85, price: 1.03 },
  shops: { icon: 'shop', lead: 35, len: 150, odds: 0.85, mood: 1, places: ['Main Street', 'the old cannery', 'the Depot market'],
    rumor: (n) => `Small shops are signing leases at ${n}`, now: (n) => `New shops at ${n} need a stockroom`, gone: (n) => `The shops planned for ${n} fell through`,
    why: 'Small businesses treat a 10×10 as a stockroom. They come often and notice good access.', demand: S(1, 1.2, 1.45, 1.1), climate: 0.03, stay: 0.92, price: 1.02 },
  layoffs: { icon: 'factory', lead: 30, len: 150, odds: 0.8, mood: -1, places: ['Harlan Mill', 'the bottling plant', 'Corbett Logistics'],
    rumor: (n) => `${n} may cut a shift`, now: (n) => `${n} has cut a shift`, gone: (n) => `${n} kept every job`,
    why: 'Fewer people move and money is tight, so price matters more. Owners who are struggling sell for less.', demand: S(0.9, 0.82, 0.68, 0.62), climate: -0.04, stay: 1.2, price: 0.84 },
  roadworks: { icon: 'cone', lead: 20, len: 60, odds: 0.95, mood: -1, places: ['your street', 'the junction', 'the avenue'],
    rumor: (n) => `The city plans to resurface ${n}`, now: (n) => `${n[0].toUpperCase() + n.slice(1)} is dug up`, gone: (n) => `Resurfacing ${n} was put off`,
    why: 'Passing shoppers turn round. The people who already rent from you will put up with it if they hear from you.', demand: S(0.78, 0.76, 0.72, 0.7), climate: 0, stay: 1.08, price: 0.95 },
  frozen: { icon: 'house', lead: 35, len: 160, odds: 0.85, mood: -1, places: ['the county', 'the whole valley', 'the east side'],
    rumor: (n) => `Mortgage rates are slowing home sales across ${n}`, now: (n) => `Home sales have stalled across ${n}`, gone: () => 'Home sales held up after all',
    why: 'Nobody is moving. New customers are scarce, but the ones you have stay put, so keeping them is worth more than finding them.', demand: S(0.9, 0.85, 0.72, 0.7), climate: 0, stay: 0.62, price: 0.9 },
};
const POOL = { default: Object.keys(CHAPTERS), urban: ['apartments', 'downsizers', 'shops', 'layoffs', 'roadworks', 'frozen', 'apartments'], rural: ['homes', 'crew', 'layoffs', 'frozen', 'roadworks', 'crew', 'shops'] };
export const GAP = 78; // a new chapter is announced about every eleven weeks

// Story k of a town. Never three hard chapters in a row, never the same kind twice running.
const kindOf = (T, k) => {
  if (k < 0) return null; const pool = POOL[T.region] || POOL.default, a = kindOf.memo.get(T.seed + ':' + T.region + ':' + k); if (a) return a;
  const p1 = kindOf(T, k - 1), p2 = kindOf(T, k - 2); let pick = null;
  for (let j = 0; j < 12 && !pick; j++) { const q = pool[Math.floor(hash(T.seed, 'kind', k, j) * pool.length)]; if (q === p1 || q === p2) continue; if (CHAPTERS[q].mood < 0 && (k === 0 || (p1 && CHAPTERS[p1].mood < 0))) continue; pick = q; }
  pick ||= pool.find((q) => q !== p1 && CHAPTERS[q].mood > 0); if (kindOf.memo.size > 4000) kindOf.memo.clear(); kindOf.memo.set(T.seed + ':' + T.region + ':' + k, pick); return pick;
};
kindOf.memo = new Map();
export function chapterAt(T, k) {
  const kind = kindOf(T, k), C = CHAPTERS[kind], heard = T.day0 + 6 + k * GAP + Math.floor(hash(T.seed, 'when', k) * 26), lead = Math.round(C.lead * (0.85 + hash(T.seed, 'lead', k) * 0.3));
  const start = heard + lead, end = start + Math.round(C.len * (0.85 + hash(T.seed, 'len', k) * 0.35)), real = k === 0 || hash(T.seed, 'real', k) < C.odds;
  return { k, kind, name: C.places[(Math.floor(hash(T.seed, 'place', kind) * 7) + k) % C.places.length], heard, start, end, real };
}
// Everything a well-informed owner would know today. A plan that will fall through reads as a rumor until its day.
export function townNow(T, day) {
  const out = []; if (!T) return out; const last = Math.floor((day - T.day0) / GAP) + 1;
  for (let k = Math.max(0, last - 7); k <= last; k++) {
    const c = chapterAt(T, k); if (c.heard > day || (c.real ? c.end < day : c.start + 20 < day)) continue;
    out.push({ ...c, phase: day < c.start ? 'rumor' : c.real ? 'now' : 'gone', C: CHAPTERS[c.kind], progress: day < c.start ? (day - c.heard) / Math.max(1, c.start - c.heard) : 1 });
  }
  return out;
}
// Chapters build and fade over two weeks; nothing switches on overnight.
export const strength = (c, day) => c.real ? Math.max(0, Math.min(1, (day - c.start + 1) / 14, (c.end - day + 1) / 14)) : 0;
const mix = (v, k) => 1 + (v - 1) * k;
export function townEffect(T, day, moves = {}) {
  const e = { demand: S(1, 1, 1, 1), climate: 0, stay: 1, price: 1 };
  for (const c of townNow(T, day)) {
    const k = strength(c, day) * (c.C.mood > 0 ? 0.75 : 1), M = moves[c.k]?.fx, live = M && day <= (moves[c.k].until ?? Infinity); if (!k) continue;
    for (const z in e.demand) { let d = c.C.demand[z]; if (live && M.lift && d > 1) d = 1 + (d - 1) * M.lift; if (live && M.shield && d < 1) d = 1 - (1 - d) * (1 - M.shield); e.demand[z] *= mix(d, k); }
    e.climate += c.C.climate * k; e.stay *= mix(c.C.stay * (live && M.stay ? M.stay : 1), k); e.price *= mix(c.C.price, k);
  }
  e.price = Math.max(0.75, Math.min(1.18, e.price)); // even a hard year has buyers
  return e;
}
export const regionFor = (market) => market === 'urban' ? 'urban' : market === 'rural' ? 'rural' : 'default';
export const townFor = (name, market, day0 = 1) => ({ seed: Math.floor(hash('town', name) * 1e9), region: regionFor(market), day0 });

// ---------------------------------------------------------------- what a passer-by would see (drawn by townview.js)
const BUILT = ['apartments', 'homes', 'downsizers', 'shops'];
const stageOf = (c, day) => day < c.heard ? null : day < c.start ? (c.real && (day - c.heard) / (c.start - c.heard) > 0.5 ? ((day - c.heard) / (c.start - c.heard) > 0.78 ? 'frame' : 'dig') : 'board') : c.real ? 'done' : day < c.start + 40 ? 'empty' : null;
// Four plots across the street. A finished building stays for good; a plan that fell through frees its plot. Once the
// street is full, later projects happen further off and nothing here pretends otherwise.
export const PLOTS = 4;
export function townSites(sim) {
  const lg = sim.s.lg; if (!lg) return []; const day = sim.day, key = lg.town.seed + ':' + lg.town.region + ':' + lg.town.day0 + ':' + day; if (sim._tsK === key) return sim._ts;
  const plots = Array(PLOTS).fill(null), until = Array(PLOTS).fill(-Infinity);
  for (let k = 0, last = Math.floor((day - lg.town.day0) / GAP) + 1; k <= last; k++) {
    const c = chapterAt(lg.town, k); if (!BUILT.includes(c.kind) || c.heard > day) continue;
    const i = until.findIndex((d) => d < c.heard); if (i < 0) continue; until[i] = c.real ? Infinity : c.start + 40; const st = stageOf(c, day); plots[i] = st ? { ...c, st } : null;
  }
  sim._tsK = key; return sim._ts = plots;
}
export const crews = (sim) => { const lg = sim.s.lg; if (!lg) return null; for (let k = Math.max(0, Math.floor((sim.day - lg.town.day0) / GAP) - 4), last = k + 6; k <= last; k++) { const c = chapterAt(lg.town, k); if ((c.kind === 'roadworks' || c.kind === 'crew') && strength(c, sim.day) > 0) return c; } return null; };
export const townKey = (sim) => sim.s.lg ? townSites(sim).map((c) => c ? c.k + c.st : '-').join() + '|' + (crews(sim)?.k ?? '-') + '|' + sim.s.lg.trees : '';
