import { replayFacility } from './fo1replay.js';
import { G, MARKETS, SIZES, TOOLS } from './data.js';
import { validSecurity } from './security.js';
import { Sim, newState } from './sim.js';

export function build(tool, x, y, x2 = x, y2 = y, options = {}) {
  return { ...options, type: 'build', tool, a: { x, y }, b: { x: x2, y: y2 } };
}

export function driveRow({ x, y, sizes, facing = 'south' }) {
  if (!['north', 'south'].includes(facing)) throw new Error('Rows must face north or south.');
  return sizes.map(size => {
    const spec = SIZES[size];
    if (!spec) throw new Error('Unknown unit size.');
    const rotation = facing === 'south' ? 2 : 0;
    const command = build('du' + size, x, y + (rotation ? spec.d - 1 : 0), x, y + (rotation ? spec.d - 1 : 0), { rotation });
    x += spec.w;
    return command;
  });
}

export function interiorWing({ x, y, pairs, climate = false }) {
  if (!Number.isInteger(pairs) || pairs < 2 || pairs > 12) throw new Error('Choose 2–12 unit pairs.');
  const center = x + 3, base = y + pairs + 1;
  const commands = [
    build('shell1',x,y,x+6,base),
    build('hall',center,y+1,center,base),
    build('doorWide',center,base,center,base,{dir:[0,1]}),
  ];
  for (let row = y + 1; row < base; row++) {
    commands.push(build('iu5x10',center-1,row,center-1,row,{rotation:1,climate}));
    commands.push(build('iu5x10',center+1,row,center+1,row,{rotation:3,climate}));
  }
  for (let row = y + 2; row < base; row += 4) commands.push(build('light',center,row));
  return commands;
}

// Native editor transactions retain exact action ordering and use the same validators.
export function designerAction(a) {
  return a && (a.type === 'build' || ['remove','cancelOrder','verticalUpgrade','expandOffice','unitRetrofit','commission'].includes(a.type) ||
    (a.type === 'shop' && ['setup','on','alloc','addFixture','place','removeFixture','tier'].includes(a.op)));
}
export function replayLayout(draft, { finish = true } = {}) {
  const { width, depth, market = 'maple', commands } = draft;
  if (![width,depth].every(Number.isInteger)) throw new Error('Supply the buildable width and depth.');
  if (!Object.hasOwn(MARKETS, market) || !Array.isArray(commands) || commands.length > 10000)
    throw new Error('Supply a known market and up to 10,000 construction commands.');
  const sim = new Sim(newState({ mode: 'sandbox', creative: true, unified: true, parcelWidth: width, parcelDepth: depth, market }));
  const orders = [];
  for (const [i, action] of commands.entries()) {
    if (draft.nativeEdits === true) {
      if (!designerAction(action) || action.preview || action.projectKey != null) throw new Error('Unsupported design command ' + (i+1));
      if (action.type === 'build' && (!Object.hasOwn(TOOLS, action.tool) || ![action.a,action.b].every(p => p && Number.isInteger(p.x) && Number.isInteger(p.y) && sim.inParcel(p.x,p.y)))) throw new Error('Invalid construction coordinates.');
    } else if (action?.type !== 'build' || action.tool === 'demolish' || !(Object.hasOwn(TOOLS, action.tool) || action.tool === 'secure') ||
        ![action.a, action.b].every(point => point && sim.inParcel(point.x, point.y) && Number.isInteger(point.x) && Number.isInteger(point.y)) ||
        action.targetId != null || action.projectKey != null)
      throw new Error('Command ' + (i + 1) + ' has an unsupported tool or invalid coordinates.');
    // A replay must revalidate the exact target in the reconstructed state.
    // REL-02A: a Demolish review stamp is transient (per-session identity); review the journaled target again here.
    const replay = action.type === 'remove'
      ? { ...action, stamp: sim.placeableRemoval(action.target).stamp }
      : action.type === 'build' && action.tool === 'demolish'
        ? { ...action, quoteStamp: sim.plan(action).operation?.stamp }
        : action;
    const result = sim.dispatch(replay);
    if (!result.ok) throw new Error('Command ' + (i + 1) + ' (' + action.tool + '): ' + result.msg);
    orders.push(result.order);
  }
  if (finish && sim.objs('unit').some(u => u.cstate === 'ready')) sim.dispatch({ type: 'commission', all: true });
  return { sim, orders, report: auditLayout(sim) };
}

export function auditLayout(sim) {
  sim.ensure();
  const { s } = sim;
  const office = sim.objs('office')[0];
  const blocked = sim.objs('unit').filter(u => u.blocked || u.missing?.length).map(u => ({ id: u.id, name: u.name, reasons: u.missing || [] }));
  const gates = sim.objs('gate').map(gate => ({
    id: gate.id, feet: gate.w * 5, streetConnected: sim.D.security.lanes.some(lane =>
      lane.gate === gate && !gate.obstructed && sim.D.publicDrive.has(lane.middle.outside)),
  }));
  const floors = Math.max(1,...sim.objs('shell').map(shell => shell.floors));
  const tower = floors > 2 ? {
    levels: Array.from({length:floors},(_,f) => sim.objs('unit').filter(unit => unit.f === f).length),
    power: { demand:sim.D.power.demand, cap:sim.D.power.cap },
    elevators: sim.objs('elevator').filter(lift => sim.works(lift)).length,
  } : null;
  return {
    ...(tower ? {tower} : {}),
    securityValid: validSecurity(s), openingIssues: sim.openingIssues(),
    blocked, gates, publicBays: office ? sim.publicVisitorBays(office).length : 0,
    notices: sim.accessNotices().map(item => item.text),
    units: sim.objs('unit').length, pavedTiles: s.ground.filter(g => [G.ASPHALT, G.PARKING, G.CONCRETE, G.LOADING].includes(g)).length,
  };
}

export function exampleLayout(width = 32, depth = 24) {
  if (width < 24 || depth < 18) throw new Error('The example needs at least 24 × 18 buildable tiles.');
  const front = depth + 1, fence = front - 6;
  return { width, depth, market: 'maple', commands: [
    build('aisle', 8, 7, 18, 10),
    build('aisle', 16, 10, 18, front),
    build('aisle', 7, front - 2, 18, front - 1),
    build('parking', 7, front - 2, 9, front - 2),
    build('walk', 6, front - 4, 9, front - 3),
    build('walk', 6, front - 3, 6, front),
    build('office', 4, front - 5, 4, front - 5, { dir: [1, 0], officeFootprint: { w: 2, h: 3, door: { x: 6, y: front - 3 } } }),
    ...driveRow({ x: 8, y: 5, sizes: ['5x10', '10x10', '10x10', '5x10', '10x10'] }),
    build('gate', 16, fence, 16, fence, { gateAxis: 'h', out: [0, 1], secureBehind: false, gateFeet: 15 }),
    build('secure', 2, 2, width + 1, fence),
  ] };
}

export function mixedLayout() {
  const plan = exampleLayout();
  plan.commands.splice(-2, 0, build('aisle',18,11,30,15), ...interiorWing({x:23,y:4,pairs:5}));
  return plan;
}

export function catalogueLayout(sim) {
  const { s } = sim;
  const { x0, y0, x1, y1 } = s.parcel;
  const areas = [];
  const latest = new Map();
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (!s.secure[sim.idx(x,y)]) continue;
      const start = x;
      while (x < x1 && s.secure[sim.idx(x+1,y)]) x++;
      const key = start + ',' + x, previous = latest.get(key);
      if (previous?.[3] === y - 1) previous[3] = y;
      else {
        const rect = [start,y,x,y];
        latest.set(key,rect);
        areas.push(rect);
      }
    }
  }
  const { commands } = replayFacility(sim,{gates:sim.objs('gate'),areas});
  return { width:x1-x0+1, depth:y1-y0+1, market:s.market.id, commands };
}

export function fiveFloorLayout() {
  const layout = exampleLayout();
  const commands = [build('aisle',18,11,30,15),build('loading',25,11,28,12),build('shell2',23,4,30,10,{shellFloors:5})];
  for (let f = 0; f < 5; f++) {
    commands.push(build('hall',26,5,26,10,{f}),build('light',26,7,26,7,{f}));
    for (let y = 6; y <= 9; y++) {
      const size = f % 2 ? '5x5' : '5x10';
      for (const [x,rotation] of [[25,1],[27,3]])
        commands.push(build('iu'+size,x,y,x,y,{f,rotation,climate:f>=3}));
    }
  }
  commands.push(build('doorWide',26,10,26,10,{dir:[0,1]}),
    build('elevator',25,5),build('stairs',27,5),build('hvac',22,5),build('power',22,6),build('corral',28,12));
  layout.commands.splice(-2,0,...commands);
  return layout;
}
