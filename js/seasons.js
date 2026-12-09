// GP-07 Living seasons and regional weather (U1-U3 model, U4 palettes).
// Pure, deterministic functions of (seed, region, day[, hour]). Nothing here is saved: a reload, a fixture or a
// second company property recomputes the same calendar, weather, forecast and seasonal demand shape.
// Demand shaping is mean-preserving over a year (per unit size) and weather only displaces walk-in shoppers
// and routine visits in time (a bounded 21-day carry), so the established annual economy is unchanged.

export const YEAR = 365;
const MONTHS = [['January', 'Jan', 31], ['February', 'Feb', 28], ['March', 'Mar', 31], ['April', 'Apr', 30], ['May', 'May', 31], ['June', 'Jun', 30],
  ['July', 'Jul', 31], ['August', 'Aug', 31], ['September', 'Sep', 30], ['October', 'Oct', 31], ['November', 'Nov', 30], ['December', 'Dec', 31]];
const MONTH_START = []; { let a = 1; for (const m of MONTHS) { MONTH_START.push(a); a += m[2]; } }
export const SEASONS = {
  winter: { label: 'Winter', icon: '❄️' }, spring: { label: 'Spring', icon: '🌱' },
  summer: { label: 'Summer', icon: '☀️' }, autumn: { label: 'Autumn', icon: '🍂' },
};
const SEASON_OF_MONTH = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];

export function doyOf(day) { return ((Math.max(1, Math.floor(day)) - 1) % YEAR) + 1; }
export function calendar(day) {
  const d = Math.max(1, Math.floor(day)), doy = doyOf(d), year = Math.floor((d - 1) / YEAR) + 1;
  let m = 11; while (m > 0 && MONTH_START[m] > doy) m--;
  const season = SEASON_OF_MONTH[m], mday = doy - MONTH_START[m] + 1;
  return { day: d, doy, year, month: m, mday, monthName: MONTHS[m][0], mon: MONTHS[m][1], season, seasonLabel: SEASONS[season].label,
    label: `${MONTHS[m][1]} ${mday}`, long: `${MONTHS[m][0]} ${mday}, Year ${year}` };
}
export function seasonStart(day) { const c = calendar(day); return c.mday === 1 && [2, 5, 8, 11].includes(c.month); }

// ---------------------------------------------------------------- regions
// Monthly climate normals (Jan..Dec). hi/lo in °F; wet = share of days with rain, storms or snow;
// storm = share of wet days that are storms; fog/wind/cloud = shares of dry days.
const R = (o) => o;
export const REGIONS = {
  inland: R({ name: 'Inland valley', note: 'Mild, rainy winters, May gray, dry golden summers, Santa Ana winds in autumn.',
    hi: [67, 67, 68, 71, 73, 77, 83, 85, 84, 79, 73, 67], lo: [44, 45, 47, 50, 54, 58, 62, 63, 61, 56, 48, 43],
    wet: [.20, .22, .18, .10, .05, .02, .02, .03, .05, .08, .13, .18], storm: [.30, .30, .25, .15, .05, 0, .15, .15, .15, .10, .20, .30],
    fog: [.08, .08, .10, .15, .30, .40, .25, .12, .10, .10, .08, .08], wind: [.05, .04, .04, .03, .02, .01, .01, .01, .03, .10, .12, .08],
    cloud: [.20, .20, .20, .18, .25, .25, .10, .08, .08, .12, .15, .20], heatAt: 89, snowBelow: -99, daylight: 1,
    grass: [[15, '#a3c96c'], [105, '#a9d06a'], [180, '#c5bb76'], [280, '#c3ae72'], [345, '#a9c46e']], decid: 0.35, winterBare: 0.45 }),
  coastal: R({ name: 'Coastal city', note: 'Marine layer mornings, cool summers, winter rain and the odd Pacific storm.',
    hi: [65, 65, 66, 68, 69, 72, 75, 77, 77, 74, 70, 65], lo: [48, 49, 51, 54, 58, 61, 64, 65, 64, 59, 52, 47],
    wet: [.20, .21, .17, .09, .04, .02, .01, .02, .04, .07, .12, .18], storm: [.25, .25, .20, .10, 0, 0, 0, 0, .05, .10, .20, .25],
    fog: [.15, .15, .18, .22, .38, .45, .35, .30, .20, .15, .12, .15], wind: [.05, .05, .05, .04, .03, .02, .02, .02, .03, .06, .07, .06],
    cloud: [.22, .22, .22, .20, .28, .28, .15, .12, .12, .15, .18, .22], heatAt: 88, snowBelow: -99, daylight: 1,
    grass: [[15, '#9fc46e'], [105, '#a6cc6c'], [180, '#b6bd78'], [280, '#b5b276'], [345, '#a2c26f']], decid: 0.25, winterBare: 0.3 }),
  harbor: R({ name: 'Harbor coast', note: 'Wet, windy winters with Pacific storms; foggy, mild summers on the water.',
    hi: [52, 54, 56, 59, 63, 66, 70, 71, 69, 63, 56, 51], lo: [39, 39, 41, 43, 47, 51, 54, 55, 52, 47, 42, 38],
    wet: [.36, .32, .30, .22, .15, .08, .05, .06, .10, .20, .30, .35], storm: [.35, .30, .25, .15, .05, 0, 0, 0, .10, .20, .30, .35],
    fog: [.12, .12, .14, .18, .25, .35, .40, .38, .25, .18, .12, .12], wind: [.14, .12, .12, .08, .05, .03, .03, .03, .05, .10, .14, .15],
    cloud: [.30, .30, .28, .26, .26, .22, .15, .15, .18, .25, .30, .32], heatAt: 86, snowBelow: 36, daylight: 1.3,
    grass: [[15, '#90ad6c'], [105, '#9fc46a'], [180, '#a8bd72'], [280, '#a3a86e'], [345, '#8fa86c']], decid: 0.45, winterBare: 0.9 }),
  highway: R({ name: 'Highway corridor', note: 'Cold winters with some snow, windy springs, hot summers with afternoon thunderstorms.',
    hi: [48, 53, 60, 68, 77, 88, 95, 93, 85, 72, 58, 48], lo: [22, 26, 32, 38, 47, 56, 63, 61, 53, 41, 29, 22],
    wet: [.12, .13, .14, .12, .10, .08, .15, .16, .10, .08, .10, .12], storm: [.10, .10, .20, .30, .40, .50, .60, .60, .40, .20, .10, .10],
    fog: [.06, .05, .04, .03, .03, .02, .02, .02, .03, .05, .06, .07], wind: [.12, .14, .18, .18, .12, .08, .06, .06, .08, .10, .12, .12],
    cloud: [.25, .25, .22, .20, .16, .12, .12, .12, .12, .16, .22, .26], heatAt: 98, snowBelow: 44, daylight: 1.15,
    grass: [[15, '#b4ad83'], [105, '#a8c46c'], [180, '#bdb874'], [280, '#c1a46c'], [345, '#b5a982']], decid: 0.7, winterBare: 1 }),
};
const REGION_IDX = { inland: 1, coastal: 2, harbor: 3, highway: 4 };
// Presentation of existing settings: the scenario identity wins, then the market.
export function regionOf(s) {
  const sc = s?.scenario?.id;
  if (sc === 'ratereset') return 'harbor';
  if (sc === 'stormseason') return 'highway';
  const m = s?.market?.id;
  return m === 'urban' ? 'coastal' : m === 'rural' ? 'highway' : 'inland';
}

// ---------------------------------------------------------------- deterministic noise
function h32(a, b, c, d) {
  let x = (a | 0) ^ Math.imul(b | 0, 0x9E3779B1) ^ Math.imul(c | 0, 0x85EBCA77) ^ Math.imul((d | 0) + 0x27d4eb2f, 0xC2B2AE3D);
  x ^= x >>> 16; x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; x = Math.imul(x, 0x846ca68b); x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}
const smooth = (t) => t * t * (3 - 2 * t);
function vnoise(seed, r, day, salt, P) {
  const i = Math.floor(day / P), t = smooth(day / P - i);
  const a = h32(seed, r * 131 + salt, i, 17), b = h32(seed, r * 131 + salt, i + 1, 17);
  return a + (b - a) * t;
}
function monthly(arr, doy) { // smooth month-centred interpolation
  const c = calendar(doy), mid = MONTH_START[c.month] + MONTHS[c.month][2] / 2;
  const n = doy >= mid ? (c.month + 1) % 12 : (c.month + 11) % 12;
  const span = doy >= mid ? MONTHS[c.month][2] / 2 + MONTHS[n][2] / 2 : MONTHS[c.month][2] / 2 + MONTHS[n][2] / 2;
  const t = Math.min(1, Math.abs(doy - mid) / span);
  return arr[c.month] + (arr[n] - arr[c.month]) * t;
}

// ---------------------------------------------------------------- weather
// The game keeps its established daily rain flag (s.weather: 'rain' | 'fair', a two-state Markov chain drawn
// once per day from the simulation stream). Outside open-market play that draw is unchanged. In open-market
// careers and sandboxes the chance of a wet day follows the region's seasons, normalised so the yearly share of
// wet days equals the established 17.9%. The regional kind of weather (storm, snow, fog, heat...) and its
// hour-by-hour shape are then derived from the flag, the seed, the region and the day, and never saved.
export const WEATHER = {
  clear: { label: 'Clear', icon: '☀️', walk: 1, access: 1, wet: false },
  cloudy: { label: 'Overcast', icon: '☁️', walk: 1, access: 1, wet: false },
  fog: { label: 'Fog', icon: '🌫️', walk: 0.92, access: 0.95, wet: false },
  wind: { label: 'Windy', icon: '💨', walk: 0.88, access: 0.85, wet: false },
  heat: { label: 'Heat', icon: '🌡️', walk: 0.82, access: 0.8, wet: false },
  rain: { label: 'Rain', icon: '🌧️', walk: 0.72, access: 0.65, wet: true },
  storm: { label: 'Storm', icon: '⛈️', walk: 0.35, access: 0.3, wet: true },
  snow: { label: 'Snow', icon: '❄️', walk: 0.4, access: 0.35, wet: true },
};
export const LEGACY_WET = { stay: 0.45, start: 0.12 };
const PI0 = LEGACY_WET.start / (1 - LEGACY_WET.stay + LEGACY_WET.start); // established long-run wet share (17.9%)
const START = (() => { // per region and day of year: chance a dry day is followed by a wet one
  const out = {};
  for (const [id, C] of Object.entries(REGIONS)) {
    const raw = new Float64Array(YEAR + 1); let sum = 0;
    for (let d = 1; d <= YEAR; d++) { raw[d] = monthly(C.wet, d); sum += raw[d]; }
    const a = new Float64Array(YEAR + 1);
    // Scale the seasonal shape until the chain's expected long-run wet share equals the established share.
    let k = PI0 * YEAR / sum;
    for (let it = 0; it < 30; it++) {
      for (let d = 1; d <= YEAR; d++) { const pi = Math.min(0.6, raw[d] * k); a[d] = pi * (1 - LEGACY_WET.stay) / (1 - pi); }
      let p = PI0, tot = 0; for (let y = 0; y < 4; y++) for (let d = 1; d <= YEAR; d++) { p = p * LEGACY_WET.stay + (1 - p) * a[d]; if (y === 3) tot += p; }
      k *= PI0 / (tot / YEAR);
    }
    out[id] = a;
  }
  return out;
})();
export function wetChance(region, day, wasWet, shaped) {
  if (wasWet) return LEGACY_WET.stay;
  return shaped ? (START[region] || START.inland)[doyOf(day)] : LEGACY_WET.start;
}
const OFFICE = [8, 18];
const cache = new Map();
function seedOf(s) { return (s && Number.isFinite(s.seed) ? s.seed : 1234) | 0; }

// One day's regional weather given the day's wet flag: dominant kind, segments [[fromHour, kind], ...], hi/lo °F.
export function weatherDay(seed, region, day, wet) {
  const key = seed + '|' + region + '|' + day + '|' + (wet ? 1 : 0);
  const hit = cache.get(key); if (hit) return hit;
  const C = REGIONS[region] || REGIONS.inland, r = REGION_IDX[region] || 1, doy = doyOf(day), m = calendar(day).month;
  const u = (k) => h32(seed, r, day, 10 + k);
  const anom = (vnoise(seed, r, day, 7, 4) - 0.5) * 14;
  let hi = Math.round(monthly(C.hi, doy) + anom), lo = Math.round(monthly(C.lo, doy) + anom * 0.8), kind;
  if (wet) {
    hi -= 5; lo -= 2;
    kind = hi < C.snowBelow ? 'snow' : u(0) < monthly(C.storm, doy) ? 'storm' : 'rain';
  } else {
    const fog = monthly(C.fog, doy), wind = monthly(C.wind, doy), cloud = monthly(C.cloud, doy), x = u(1);
    kind = hi >= C.heatAt ? 'heat' : x < wind ? 'wind' : x < wind + fog ? 'fog' : x < wind + fog + cloud ? 'cloudy' : 'clear';
  }
  const a = u(3), b = u(4); let segs;
  switch (kind) { // the wet/dry class holds all day; only its character changes by the hour
    case 'fog': segs = [[0, 'fog'], [10 + Math.floor(a * 2), b < 0.5 ? 'cloudy' : 'clear']]; break;
    case 'storm': segs = m >= 5 && m <= 8 ? [[0, 'rain'], [13 + Math.floor(a * 3), 'storm'], [17 + Math.floor(b * 2), 'rain']]
      : a < 0.5 ? [[0, 'rain'], [9 + Math.floor(b * 4), 'storm'], [17, 'rain']] : [[0, 'storm']]; break;
    case 'heat': segs = [[0, 'clear'], [11, 'heat']]; break;
    case 'snow': segs = a < 0.3 && hi < C.snowBelow - 4 ? [[0, 'snow']] : [[0, 'snow'], [12 + Math.floor(b * 4), 'rain']]; break;
    case 'wind': segs = a < 0.4 ? [[0, 'cloudy'], [10 + Math.floor(b * 3), 'wind']] : [[0, 'wind']]; break;
    default: segs = [[0, kind]];
  }
  if (kind === 'snow' && segs.length > 1 && hi < C.snowBelow - 4) segs = [[0, 'snow']];
  const W = { day, region, kind, segs, hi, lo, wet: !!wet };
  if (cache.size > 4000) cache.clear();
  cache.set(key, W); return W;
}
export function kindAt(W, hour) { let k = W.segs[0][1]; for (const [h, x] of W.segs) if (hour >= h) k = x; return k; }
export const legacyWeather = (kind) => WEATHER[kind]?.wet ? 'rain' : 'fair';
export function officeFactor(W, key) { let a = 0; for (let h = OFFICE[0]; h < OFFICE[1]; h++) a += WEATHER[kindAt(W, h + 0.5)][key]; return a / (OFFICE[1] - OFFICE[0]); }

// Weather displaces demand in time: walk-ins lost today are carried (capped) and return on fair days.
// `pent` is the carried amount in days of normal demand; it lives in open-market saves only.
export function carryStep(pent, factor, share) {
  const loss = share * (1 - factor); let rel = 0;
  if (factor >= 0.95 && pent > 0) { rel = Math.min(pent, 0.3); pent -= rel; }
  return { mult: 1 - loss + rel, pent: Math.min(3, pent + loss) };
}
export const WALK_SHARE = 0.6;

// Forecast: today is known; later days give the chance of a wet day from the same chain the game uses.
export function forecastDays(seed, region, day, todayWet, shaped, n = 5) {
  const out = [weatherDay(seed, region, day, todayWet)]; let p = todayWet ? 1 : 0;
  for (let i = 1; i < n; i++) {
    p = p * LEGACY_WET.stay + (1 - p) * wetChance(region, day + i, false, shaped);
    const W = weatherDay(seed, region, day + i, p >= 0.5), D = weatherDay(seed, region, day + i, false), Wt = weatherDay(seed, region, day + i, true);
    out.push({ ...(p >= 0.5 ? W : D), chance: Math.round(p * 100), ifWet: Wt.kind });
  }
  return out;
}

// A walk-in planned for a storm/snow hour waits it out and arrives after it clears (still in office hours).
export function shelterMinute(W, minuteOfDay) {
  const h = minuteOfDay / 60, k = kindAt(W, h);
  if (k !== 'storm' && k !== 'snow') return minuteOfDay;
  const next = W.segs.find(([from, x]) => from > h && x !== 'storm' && x !== 'snow');
  if (!next || next[0] >= OFFICE[1] - 1) return minuteOfDay;
  return next[0] * 60 + 5 + (minuteOfDay % 40);
}

// ---------------------------------------------------------------- seasonal customer waves (U3)
export const WAVES = [
  { id: 'spring', label: 'Spring cleaning', from: 75, to: 125, sizes: { '5x10': 0.25, '10x10': 0.25 }, who: 'Declutterers and remodelers' },
  { id: 'students', label: 'Student move-out', from: 135, to: 165, sizes: { '5x5': 0.7, '5x10': 0.5 }, who: 'College students leaving for summer' },
  { id: 'families', label: 'Family moving season', from: 160, to: 225, sizes: { '10x10': 0.3, '10x20': 0.45 }, who: 'Families between homes' },
  { id: 'fall', label: 'Fall term move-in', from: 222, to: 250, sizes: { '5x5': 0.6, '5x10': 0.45 }, who: 'Students arriving for the fall term' },
  { id: 'holidays', label: 'Holiday storage', from: 315, to: 352, sizes: { '5x5': 0.3, '5x10': 0.35, '10x10': 0.2 }, who: 'Gift hiders, hosts and small shops' },
];
export const SIZES = ['5x5', '5x10', '10x10', '10x20'];
function waveBump(w, doy) { // raised-cosine window with 7-day shoulders
  const pad = 7; let x = doy; if (w.from - pad < 1 && x > YEAR - pad) x -= YEAR;
  if (x < w.from - pad || x > w.to + pad) return 0;
  if (x < w.from) return 0.5 - 0.5 * Math.cos(Math.PI * (x - (w.from - pad)) / pad);
  if (x > w.to) return 0.5 + 0.5 * Math.cos(Math.PI * (x - w.to) / pad);
  return 1;
}
// The existing market moving-season curve (sim.season), reproduced for normalisation only.
const baseSeason = (doy) => 1 + 0.2 * Math.sin(2 * Math.PI * (doy - 80) / 365);
const MIX = (() => {
  const raw = {}, norm = {};
  for (const sz of SIZES) {
    raw[sz] = new Float64Array(YEAR + 1);
    for (let d = 1; d <= YEAR; d++) raw[sz][d] = 1 + WAVES.reduce((a, w) => a + (w.sizes[sz] || 0) * waveBump(w, d), 0);
    let num = 0, den = 0; for (let d = 1; d <= YEAR; d++) { num += baseSeason(d); den += baseSeason(d) * raw[sz][d]; }
    norm[sz] = num / den; // annual shopper count per size, including the existing season curve, is unchanged
  }
  return { raw, norm };
})();
export function sizeMix(size, day) { const T = MIX.raw[size]; return T ? T[doyOf(day)] * MIX.norm[size] : 1; }
export function activeWaves(day) { const doy = doyOf(day); return WAVES.map((w) => ({ ...w, k: waveBump(w, doy) })).filter((w) => w.k > 0.2); }
export function nextWave(day) {
  const doy = doyOf(day); let best = null;
  for (const w of WAVES) { let dd = w.from - doy; if (dd <= 0) dd += YEAR; if (waveBump(w, doy) > 0.2) continue; if (!best || dd < best.in) best = { ...w, in: dd }; }
  return best;
}
// Climate-controlled demand rises in summer heat (and winter cold inland/high); zero-mean over the year.
const CLIMATE_DELTA = (() => {
  const out = {};
  for (const reg of Object.keys(REGIONS)) {
    const heat = reg === 'inland' || reg === 'highway' ? 0.12 : 0.04, cold = reg === 'highway' || reg === 'harbor' ? 0.08 : 0;
    const raw = new Float64Array(YEAR + 1);
    for (let d = 1; d <= YEAR; d++) raw[d] = heat * Math.max(0, Math.cos(2 * Math.PI * (d - 210) / YEAR)) ** 2 + cold * Math.max(0, Math.cos(2 * Math.PI * (d - 20) / YEAR)) ** 2;
    let num = 0, den = 0; for (let d = 1; d <= YEAR; d++) { num += baseSeason(d) * raw[d]; den += baseSeason(d); }
    const mean = num / den; for (let d = 1; d <= YEAR; d++) raw[d] -= mean;
    out[reg] = raw;
  }
  return out;
})();
export const climateShift = (region, day) => (CLIMATE_DELTA[region] || CLIMATE_DELTA.inland)[doyOf(day)];
// Routine tenant visits: spring cleanouts, summer moves and holiday decorations (annual mean 1).
const ACCESS = (() => {
  const raw = new Float64Array(YEAR + 1); let sum = 0;
  for (let d = 1; d <= YEAR; d++) { raw[d] = 1 + 0.3 * waveBump(WAVES[0], d) + 0.15 * waveBump(WAVES[2], d) + 0.35 * waveBump(WAVES[4], d); sum += raw[d]; }
  for (let d = 1; d <= YEAR; d++) raw[d] *= YEAR / sum; return raw;
})();
export const accessSeason = (day) => ACCESS[doyOf(day)];

// Why a shopper is here: drawn from the season, the size and recent weather. Hash-based (no simulation RNG).
const REASONS = {
  students: ['Semester’s over: storing my dorm room until fall.', 'Studying abroad this summer. My things need a home.'],
  fall: ['Back for fall term and my stuff won’t fit in the dorm.', 'New place near campus is tiny.'],
  families: ['Between houses this summer. Closing is next month.', 'Moving across town and the new place isn’t ready.'],
  spring: ['Spring cleaning. The garage finally has to go.', 'Clearing rooms for a spring remodel.'],
  holidays: ['I need somewhere to hide the holiday gifts.', 'Shop overflow for the holiday rush.', 'Family’s visiting. The guest room has to be cleared.'],
  autumnGear: ['Putting the patio set and summer gear away for winter.'],
  springGear: ['Swapping winter gear out for summer things.'],
  storm: ['The storm got into my garage. I need dry storage.', 'Roof leak at home. These boxes need somewhere dry.'],
  heat: ['Too hot to keep this in the garage. I want climate control.'],
  base: ['Remodeling the kitchen. The furniture needs a home.', 'Downsizing now the kids have moved out.', 'Need space for my contractor tools.',
    'Decluttering before we list the house.', 'Small business: inventory needs room.', 'Inherited a houseful of furniture.'],
};
export function shopperReason(seed, region, day, size, salt, climate = false, kind = 'clear', recentStorm = false) {
  const doy = doyOf(day), W = { kind }, Y = { kind: recentStorm ? 'storm' : 'clear' };
  const opts = [['base', 1]];
  for (const w of WAVES) { const k = waveBump(w, doy) * (w.sizes[size] || 0) * 6; if (k > 0.05) opts.push([w.id, k]); }
  const c = calendar(day);
  if (c.month >= 9 && c.month <= 10) opts.push(['autumnGear', 0.6]);
  if (c.month >= 3 && c.month <= 4) opts.push(['springGear', 0.5]);
  if (W.kind === 'storm' || Y.kind === 'storm' || W.kind === 'snow') opts.push(['storm', 1.5]);
  if (W.kind === 'heat' && climate) opts.push(['heat', 2]);
  const tot = opts.reduce((a, o) => a + o[1], 0); let x = h32(seed, salt | 0, day, 91) * tot, id = 'base';
  for (const [k, w] of opts) { if ((x -= w) <= 0) { id = k; break; } }
  return { id, text: reasonText(id, salt) };
}
export function reasonText(id, k = 0) { const L = REASONS[id] || REASONS.base; return L[Math.abs(k | 0) % L.length]; }
export const REASON_IDS = Object.keys(REASONS);

// ---------------------------------------------------------------- presentation (U4)
// Sunrise/sunset hours for the day of year; the region scales the seasonal swing.
export function daylight(region, day) {
  const k = (REGIONS[region] || REGIONS.inland).daylight, c = Math.cos(2 * Math.PI * (doyOf(day) - 172) / YEAR);
  return { rise: 6.3 - 0.58 * k * c, set: 18.35 + 1.3 * k * c };
}
function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
function keyed(keys, doy) {
  const ks = keys.map(([d, c]) => [d, hex(c)]);
  let i = ks.findIndex(([d]) => d > doy); let a, b, da, db;
  if (i === -1 || i === 0) { a = ks[ks.length - 1]; b = ks[0]; da = a[0]; db = b[0] + YEAR; if (doy < da) { da -= YEAR; db -= YEAR; } }
  else { a = ks[i - 1]; b = ks[i]; da = a[0]; db = b[0]; }
  const t = smooth(Math.min(1, Math.max(0, (doy - da) / (db - da))));
  return a[1].map((v, j) => v + (b[1][j] - v) * t);
}
export const grassColor = (region, day) => keyed((REGIONS[region] || REGIONS.inland).grass, doyOf(day));
// Deciduous foliage phase: 0 summer green, 1 peak autumn colour, 2 bare; spring flush handled by `fresh`.
export function foliage(region, day) {
  const C = REGIONS[region] || REGIONS.inland, doy = doyOf(day);
  const autumn = Math.max(0, Math.min(1, (doy - 265) / 35)) * (doy < 345 ? 1 : 0) + (doy >= 345 || doy < 75 ? 1 : 0);
  const bare = (doy >= 320 || doy < 80) ? C.winterBare * Math.min(1, doy >= 320 ? (doy - 320) / 25 : doy < 60 ? 1 : (80 - doy) / 20) : 0;
  const fresh = doy >= 75 && doy < 150 ? Math.sin(Math.PI * (doy - 75) / 75) : 0;
  return { decid: C.decid, autumn: Math.min(1, autumn), bare, fresh };
}
export { seedOf };
