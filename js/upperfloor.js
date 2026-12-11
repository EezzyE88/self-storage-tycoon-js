// GP-11 D: floor-sensitive pricing as a player decision. Each market's data has always carried an upperFloorDiscount
// (how much less an upstairs unit rents for than the same unit on the ground floor) but nothing read it. Upstairs
// units already sign about 7% less often than the same unit downstairs (the accepted flat conversion factor in
// Sim.analyze), which is how the game represents lower upstairs desirability, so the market rent is NOT lowered a
// second time. The property chooses how upstairs units are priced:
//   'same' (default, the accepted 708aa0d behaviour): upstairs units ask the ground-floor rent;
//   'market': upstairs new-tenant rent = the product's asking rent x the market's upper-floor discount, so upstairs
//             units fill faster for less per lease.
// Read-only helpers; the only state is s.market.upper.
import { MARKETS } from './data.js';

export const UPPER_MODES = { same: 'Same rent on every floor', market: 'Upstairs at the local discount' };
export const upperMode = (s) => (s && s.market && s.market.upper === 'market' ? 'market' : 'same');
export function upperFloorDiscount(s) {
  const d = MARKETS[s?.market?.id]?.upperFloorDiscount;
  return Number.isFinite(d) && d > 0 && d < 1 ? d : 1;
}
export const isUpper = (u) => !!u && (u.f || 0) > 0;
export function upperAsk(s, u, ask) {
  if (!Number.isFinite(ask) || !isUpper(u) || upperMode(s) === 'same') return ask;
  return Math.round(ask * upperFloorDiscount(s));
}
// Explanation for the Prices view. null when the property has no operating upstairs units.
export function upperPricingSummary(sim) {
  const s = sim.s, U = sim.objs('unit').filter((u) => u.cstate === 'operating' && isUpper(u));
  if (!U.length) return null;
  const d = upperFloorDiscount(s), leased = U.filter((u) => u.lease), vac = U.length - leased.length;
  const asked = {}; for (const x of s.mkt?.lostLog || []) if (x.d > sim.day - 30 && (x.r === 'noSize' || x.r === 'noReady')) asked[x.sz] = (asked[x.sz] || 0) + 1;
  const sizes = [...new Set(U.map((u) => u.size))];
  const turned = sizes.reduce((a, sz) => a + (asked[sz] || 0), 0);
  // shoppers for a size that has an empty upstairs unit who still left (inconvenience, shopping around or price)
  const vSizes = new Set(U.filter((u) => !u.lease).map((u) => u.size));
  const walked = (s.mkt?.lostLog || []).filter((x) => x.d > sim.day - 30 && vSizes.has(x.sz) && ['convenience', 'shopping', 'price'].includes(x.r)).length;
  return { mode: upperMode(s), discount: d, pct: Math.round((1 - d) * 100), units: U.length, leased: leased.length, vacant: vac, turned, walked };
}
