import { G } from './data.js';
import { frontagePackages, frontageSurface } from './sdk-frontage.js';
import { openings } from './fo1openings-data.js';
import { frontageLayouts } from './redevelopment-frontage.js';
import { portfolioLayouts } from './redevelopment-portfolio.js';
import { yardLayouts } from './redevelopment-yards.js';

const redevelopmentLayouts = { ...frontageLayouts, ...yardLayouts, ...portfolioLayouts };
const installedPlans = new WeakMap();

function paint(target, spans) {
  for (const [start,length,value] of spans) target.fill(value,start,start+length);
}

export function installOpening(state, id) {
  const site = structuredClone(openings[id]);
  Object.assign(state, site.bootstrap);
  redevelopmentLayouts[id]?.(site, state);
  installedPlans.set(state, site);
  paint(state.ground, site.grounds);
  const frontage = frontagePackages[id];
  if (frontage) {
    const { x0, x1, y0, y1 } = state.parcel;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = x + y * state.W;
      state.ground[i] = frontageSurface(frontage, x, y, state.ground[i], G);
    }
  }
  state.hall = site.halls.map(spans => {
    const floor = Array(state.W * state.H).fill(0);
    paint(floor, spans);
    return floor;
  });
  state.secure = Array(state.W * state.H).fill(0);
  paint(state.secure, site.secure);
  state.objects = Object.fromEntries(site.objects.map(asset => [asset.id,asset]));
  for (const field of ['staff','agents','carts']) if (site[field]) state[field] = site[field];
  // Commercial setup still refers to the primary gate's authored asset ID
  // and consumes its wear draw in order. Give all gates final IDs after
  // that setup, preserving the original sequence for tenants and leases.
  const [gateId,cond] = site.primary;
  state.objects[gateId] = { ...site.gates[0], id:gateId, cond };
  state.gateAccess = { v:2, gateIds:[gateId], queues:{[gateId]:[]}, serving:{[gateId]:null} };
  return site;
}

export function finishOpening(sim, site) {
  const {s} = sim;
  if (typeof site === 'string') site = installedPlans.get(s) || openings[site];
  const old = s.objects[site.primary[0]];
  delete s.objects[old.id];
  s.gateAccess = { v:2, gateIds:[], queues:{}, serving:{} };
  for (const geometry of site.gates) {
    const id = sim.id();
    s.objects[id] = { ...geometry,id,cond:old.cond };
    s.gateAccess.gateIds.push(id);
    if (geometry.lanes !== 'out') {
      s.gateAccess.queues[id] = [];
      s.gateAccess.serving[id] = null;
    }
  }
  for (const task of s.tasks) if (task.obj === old.id) task.obj = s.gateAccess.gateIds[0];
  sim.markDirty();
  sim.ensure();
  sim.events.length = 0;
  return sim;
}

export function seedTurnaroundDirt(state, id, random) {
  const site = openings[id];
  // Keep the following tenant satisfaction draws on the accepted seed.
  for (let n=0; n<site.dirtDraws; n++) random();
  paint(state.dirt[0],site.dirt);
}
