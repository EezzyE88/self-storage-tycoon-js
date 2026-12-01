// P4 demonstration openings. The operating inventory and leases come from the
// released scenarios; the secure boundaries and gate orders replay on that land.
import { makeMaple, makePublicMaple } from './maple.js';
import { makeSandbox, makeScenario, SCENARIOS } from './scenarios.js';
import { Sim } from './sim.js';

const MAPLE = {
  areas: [[2,2,41,19], [18,20,23,23]],
  gates: [{ x:19, y:23, out:[0,1], lanes:'two-way' }],
};
const TUTORIAL = {
  areas: [[2,2,41,29]],
  gates: [{ x:10, y:29, out:[0,1], lanes:'two-way' }],
};
const HARBOR = {
  areas: [[2,2,41,21], [2,22,8,23], [22,22,41,24]],
  gates: [{ x:3, y:23, out:[0,1], lanes:'split' }],
};
const CHAIN = {
  areas: [[2,2,41,18], [20,19,41,29], [2,19,2,24]],
  gates: [{ x:20, y:20, out:[-1,0], lanes:'in' }, { x:20, y:25, out:[-1,0], lanes:'out' }],
  drives: [[21,19,23,27], [24,20,24,22], [24,25,24,27]],
};
const STARTER = {
  areas: [[2,2,41,21], [10,22,12,23]],
  gates: [{ x:10, y:23, out:[0,1], lanes:'two-way' }],
};

export function rebuildDemonstration(source, plan) {
  const s = structuredClone(source.s);
  const oldGates = Object.values(s.objects).filter(o => o.type === 'gate');
  for (const g of oldGates) delete s.objects[g.id];
  for (const field of ['layout', 'mirror', 'secLine', 'gateQ']) delete s[field];
  s.secure = Array(s.W*s.H).fill(0);
  s.gateAccess = { v:2, gateIds:[], queues:{}, serving:{} };
  const flags = { creative:s.creative, open:s.open, tut:s.tut, mode:s.mode };
  const existingTasks = s.tasks;
  const existingStaff = s.staff;
  const existingAgents = s.agents;
  s.agents = []; s.staff = []; s.tasks = [];
  s.creative = true; s.open = false; s.tut = { on:false }; s.mode = 'sandbox';
  const sim = new Sim(s);
  const put = (tool,[x0,y0,x1,y1],options={}) => {
    const reply = sim.dispatch({type:'build',tool,a:{x:x0,y:y0},b:{x:x1,y:y1},...options});
    if (!reply.ok) throw new Error(tool + ' ' + [x0,y0,x1,y1] + ': ' + reply.msg);
  };
  for (const rect of plan.drives || []) put('aisle',rect);
  for (const g of plan.gates) {
    const { x,y,out,lanes } = g;
    put('gate',[x,y,x,y],{out,lanes,gateAxis:out[0]?'v':'h',secureBehind:false});
  }
  for (const area of plan.areas) put('secure',area);
  const gate = sim.objs('gate')[0];
  gate.cond = oldGates[0]?.cond ?? 1;
  for (const t of existingTasks) if (t.obj === oldGates[0]?.id) t.obj = gate.id;
  for (const o of Object.values(s.objects)) if (o.type === 'office' && o.staffDoor) o.staffDoor = undefined;
  s.tasks = existingTasks; s.staff = existingStaff; s.agents = existingAgents;
  Object.assign(s,flags);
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
