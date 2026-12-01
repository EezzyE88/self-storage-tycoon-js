import { foDemo, foOakRidge, rebuildDemonstration } from './fo1demos.js';
import { rebuildCatalogueSite } from './fo1sites.js';
import { makeMaple } from './maple.js';
import { makeScenario, makeSandbox, SCENARIOS } from './scenarios.js';

// Preserve authored footprints. The unified security plans keep the public
// office pocket and the street side of each original gate approach public.
const retained = {
  comeback: { areas:[[2,2,41,20],[2,21,25,23],[38,21,41,23],[2,24,19,29],[38,24,41,29]], gate:[20,23] },
  grandopening: { areas:[[2,2,41,19],[2,20,13,23],[28,20,41,23],[2,24,13,29],[34,24,41,29]], gate:[28,23] },
  stormseason: { areas:[[2,2,41,21],[2,22,27,29],[41,22,41,29]], gate:[28,21] },
  ratereset: { areas:[[2,2,41,21],[2,22,8,23],[21,22,41,23],[2,24,2,29],[21,24,41,29]], gate:[3,23] },
};

const refined = {
  vertical: {
    areas:[[2,2,33,17],[18,18,33,23]],
    drives:[[18,14,20,23]], gate:[18,23],
  },
  climate: {
    areas:[[2,2,41,22],[20,23,41,29]],
    drives:[[20,17,22,29]], gate:[20,29],
  },
  freightlift: {
    areas:[[2,2,33,17],[18,18,33,23]],
    drives:[[18,15,20,23]], gate:[18,23],
  },
};

export function catalogueScenario(id, seed) {
  if (!SCENARIOS[id]) return null;
  // Keep the qualified dual-gate approach. A split gate on the old
  // approach fills the active visitor queue during the rival event.
  if (id === 'chainnextdoor') return foDemo(id,seed).sim;
  const source = makeScenario(id,seed);
  const recipe = retained[id] || refined[id];
  if (!recipe) return rebuildCatalogueSite(source,id);
  const { gate:[x,y], areas, drives } = recipe;
  return rebuildDemonstration(source,{
    areas, drives, gates:[{x,y,out:[0,1],lanes:retained[id]?'split':'two-way'}],
  });
}

export const catalogueMaple = () => foDemo('maple').sim;
export function catalogueStarter(options) {
  const starter = makeSandbox(options);
  return rebuildDemonstration(starter,{
    areas:[[2,2,41,21],[10,22,12,23]], gates:[{x:10,y:23,out:[0,1],lanes:'two-way'}],
  });
}

const ordinary = ['oak-ridge','cedar-point','willow-creek','pine-hollow'];
export function cataloguePurchase(k, seed, partner, distressed) {
  const id = partner ? 'partner' : distressed ? 'juniper' : ordinary[k] || ordinary[0];
  if (id==='oak-ridge') return foOakRidge(seed);
  return rebuildCatalogueSite(makeMaple(seed,{distressed}),id);
}
