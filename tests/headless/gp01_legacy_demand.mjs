import { MARKETS } from '../../js/data.js';

// Exact demand multiplier from the accepted 80a2ef6 genProspects expression.
// Apply only to fixtures whose assertions require the original seeded replay.
export function useHistoricalDemand(sim) {
  sim.settledDemand = function () {
    const s = this.s, market = MARKETS[s.market.id];
    return this.pressureOn() && market.settled && !s.scenario ? market.settled : 1;
  };
  sim.seasonShaped = () => false; // GP-07 seasonal customers postdate these recorded replays (gp07_legacy_shim.mjs)
  return sim;
}
