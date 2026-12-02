import { catalogueMaple, catalogueStarter, cataloguePurchase } from './fo1catalogue.js';
import { makeScenario, SCENARIOS } from './scenarios.js';

export function foDemo(id, seed) {
  if (id === 'maple') return { name:'Maple Street Storage', sim:catalogueMaple(seed) };
  if (id === 'starter') return { name:'Sandbox Starter', sim:catalogueStarter({start:'starter'}) };
  if (id === 'ratereset' || id === 'chainnextdoor') return {
    name:SCENARIOS[id].name,
    sim:id === 'ratereset' ? makeScenario(id,seed,'harbor-demo') : makeScenario(id,seed,id),
  };
  throw new Error('Unknown FO-1 demonstration: '+id);
}

export const foOakRidge = seed => cataloguePurchase(0,seed,false,false);
