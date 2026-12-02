import { REDEVELOPMENT_BUILDOUT_SCENARIOS, makeRedevelopmentBuildout } from './redevelopment-buildout.js';
import { makeMaple } from './maple.js';
import { makeScenario, makeSandbox, SCENARIOS } from './scenarios.js';

export function catalogueScenario(id, seed) {
  if (Object.hasOwn(REDEVELOPMENT_BUILDOUT_SCENARIOS, id)) return makeRedevelopmentBuildout(id, seed);
  return SCENARIOS[id] ? makeScenario(id,seed,id) : null;
}

export const catalogueMaple = (seed) => makeMaple(seed,{opening:'maple'});
export const catalogueStarter = (options) => makeSandbox(options,{opening:'starter'});

const ordinary = ['oak-ridge','cedar-point','willow-creek','pine-hollow'];
export function cataloguePurchase(k, seed, partner, distressed) {
  const opening = partner ? 'partner' : distressed ? 'juniper' : ordinary[k] || ordinary[0];
  return makeMaple(seed,{distressed,opening});
}
