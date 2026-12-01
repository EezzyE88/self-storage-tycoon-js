import { legacyBoundaryFields } from './securityline.js';
import { replayFacility } from './fo1replay.js';
// P4 demonstrations replay construction on empty terrain, then install the
// released scenarios' commercial opening records.
import { makeMaple, makePublicMaple } from './maple.js';
import { makeSandbox, makeScenario, SCENARIOS } from './scenarios.js';
import { Sim } from './sim.js';

const MAPLE = {
  areas: [[2,2,41,19], [18,20,23,23]],
  gates: [{ x:19, y:23, out:[0,1], lanes:'two-way' }],
};
const TUTORIAL = {
  areas: [[2,2,41,21], [10,22,41,29]],
  drives: [[3,29,8,29], [4,28,8,28]],
  parking: [[4,27,4,27], [6,27,6,27], [8,27,8,27]],
  walks: [[9,22,9,27]],
  gates: [{ x:10, y:29, out:[0,1], lanes:'two-way' }],
};
const HARBOR = {
  areas: [[2,2,41,21], [2,22,8,23], [22,22,41,24]],
  gates: [{ x:3, y:23, out:[0,1], lanes:'split' }],
};
const CHAIN = {
  areas: [[2,2,41,18], [20,19,41,29], [2,19,2,24]],
  gates: [{ x:20, y:20, out:[-1,0], lanes:'in' }, { x:20, y:25, out:[-1,0], lanes:'out' }],
  drives: [[21,19,21,21], [24,19,24,26], [21,26,23,26]],
};
const STARTER = {
  areas: [[2,2,41,21], [10,22,12,23]],
  gates: [{ x:10, y:23, out:[0,1], lanes:'two-way' }],
};

export function rebuildDemonstration(source, plan) {
  const { sim: construction, built } = replayFacility(source, plan);
  const s = structuredClone(source.s);
  const oldGates = Object.values(s.objects).filter(o => o.type === 'gate');
  for (const g of oldGates) delete s.objects[g.id];
  for (const field of legacyBoundaryFields()) delete s[field];
  s.ground = construction.s.ground;
  s.hall = construction.s.hall;
  s.secure = construction.s.secure;
  s.gateAccess = { v:2, gateIds:[], queues:{}, serving:{} };
  // Keep stable scenario references and leased-unit numbers. Geometry comes
  // from the completed orders; occupancy, wear and staffing are scenario data.
  for (const [id, installed] of built) {
    const { order, id: _constructionId, cond, cstate, generalPlacement, ...geometry } = installed;
    const asset = s.objects[id];
    for (const k of ['x','y','w','h','f','dir','floors','door']) if (geometry[k] !== undefined) asset[k] = geometry[k];
    if (asset.type === 'office') delete asset.staffDoor;
  }
  for (const installed of construction.objs('gate')) {
    const id = s.nextId++;
    const { order, ...gate } = installed;
    s.objects[id] = { ...gate, id, cond:oldGates[0]?.cond ?? 1 };
    s.gateAccess.gateIds.push(id);
    if (gate.lanes !== 'out') {
      s.gateAccess.queues[id] = [];
      s.gateAccess.serving[id] = null;
    }
  }
  for (const t of s.tasks) if (t.obj === oldGates[0]?.id) t.obj = s.gateAccess.gateIds[0];
  const sim = new Sim(s);
  sim.markDirty(); sim.ensure(); sim.events.length = 0;
  return sim;
}

export function foDemo(id, seed) {
  if (id === 'maple') return { name: 'Maple Street Storage', sim: rebuildDemonstration(makeMaple(seed), TUTORIAL) };
  if (id === 'starter') return { name: 'Sandbox Starter', sim: rebuildDemonstration(makeSandbox({start:'starter'}), STARTER) };
  if (id === 'ratereset' || id === 'chainnextdoor') return {
    name: SCENARIOS[id].name, sim: rebuildDemonstration(makeScenario(id,seed), id === 'ratereset' ? HARBOR : CHAIN),
  };
  throw new Error('Unknown FO-1 demonstration: '+id);
}

export function foOakRidge(seed) { return rebuildDemonstration(makePublicMaple(seed), MAPLE); }
