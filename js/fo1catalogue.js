import { REDEVELOPMENT_BUILDOUT_SCENARIOS, makeRedevelopmentBuildout } from './redevelopment-buildout.js';
import { makeMaple } from './maple.js';
import { makeScenario, makeSandbox, SCENARIOS } from './scenarios.js';
import { stampScenarioStart } from './scenarioresults.js';

export function catalogueScenario(id, seed, perRun = false) {
  const sim = Object.hasOwn(REDEVELOPMENT_BUILDOUT_SCENARIOS, id) ? makeRedevelopmentBuildout(id, seed, perRun) : SCENARIOS[id] ? makeScenario(id,seed,id) : null;
  if (sim) stampScenarioStart(sim); // PX-02C2: honest starting cash and run id for the results screen and records
  return sim;
}

export const catalogueMaple = (seed) => makeMaple(seed,{opening:'maple'});
export const catalogueStarter = (options) => makeSandbox(options,{opening:'starter'});

const ordinary = ['oak-ridge','cedar-point','willow-creek','pine-hollow'];
export function cataloguePurchase(k, seed, partner, distressed, profile = null) {
  const opening = partner ? 'partner' : distressed ? 'juniper' : ordinary[k] || ordinary[0];
  return makeMaple(seed,{distressed,opening,profile});
}
