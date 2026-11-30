import {makeScenario} from '../../js/scenarios.js';
import {makePublicMaple} from '../../js/maple.js';
import {redevelopFacility} from '../../js/lc01facility.js';

export const stock=(id,seed)=>id==='maple'?makePublicMaple(seed):makeScenario(id,seed);
export const replacement=(id,seed)=>redevelopFacility(stock(id,seed),id);
