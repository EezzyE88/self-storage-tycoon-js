import { legacyBoundaryFields } from './securityline.js';
import { vehicleFootprint, overlapArea } from './vehiclegeometry.js';
import { G, TOOLS, VEH_GROUND } from './data.js';

export const GATE_BUILD_PRICES = Object.freeze({ 10: 3500, 15: TOOLS.gate.cost, 30: 8000 });

export const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const key = (a, b) => a < b ? a + ',' + b : b + ',' + a;
const index = (s, x, y) => x + y * s.W;
const inParcel = (s, x, y) => x >= s.parcel.x0 && x <= s.parcel.x1 && y >= s.parcel.y0 && y <= s.parcel.y1;

export function gateGeom(s, gate) {
  const { x, y, axis, w, out, lanes, inSide } = gate;
  const [dx, dy] = out;
  const cells = Array.from({ length: w }, (_, offset) => {
    const ix = x + (axis === 'h' ? offset : 0), iy = y + (axis === 'v' ? offset : 0);
    return { x: ix, y: iy, ox: ix + dx, oy: iy + dy,
      inside: index(s, ix, iy), outside: index(s, ix + dx, iy + dy) };
  });
  const firstIsRight = axis === 'h' ? dy < 0 : dx > 0;
  const inbound = Number(firstIsRight !== (inSide === 'right'));
  const panels = lanes === 'split' ? 2 : 1, span = w / panels;
  return Array.from({ length: panels }, (_, panel) => {
    const row = cells.slice(panel * span, (panel + 1) * span);
    return { gate, panel, row, middle: row[Math.floor((span - 1) / 2)], direction: lanes === 'split' ? (panel === inbound ? 'in' : 'out') : lanes };
  });
}

export function validGate(s, g) {
  if (!['h', 'v'].includes(g.axis) || !Array.isArray(g.out) || g.out.length !== 2) return false;
  const [dx, dy] = g.out;
  if (g.axis === 'h' ? dx !== 0 || Math.abs(dy) !== 1 : dy !== 0 || Math.abs(dx) !== 1) return false;
  if (!['two-way', 'in', 'out', 'split'].includes(g.lanes) || (g.lanes === 'split' ? g.w !== 6 : ![2, 3].includes(g.w))) return false;
  if (g.lanes === 'split' && !['left', 'right'].includes(g.inSide)) return false;
  if (!Array.isArray(g.open) || g.open.length !== (g.lanes === 'split' ? 2 : 1) || !g.open.every(x => Number.isFinite(x) && x >= 0 && x <= 1)) return false;
  return gateGeom(s, g).every(lane => lane.row.every(c => inParcel(s, c.x, c.y) &&
    (inParcel(s, c.ox, c.oy) || c.oy === s.parcel.y1 + 1)));
}

export function validSecurity(s) {
  if (!s.parcel || !Array.isArray(s.secure) || s.secure.length !== s.W * s.H) return false;
  if (!s.secure.every((v, i) => v === 0 || (v === 1 && inParcel(s, i % s.W, Math.floor(i / s.W))))) return false;
  if (legacyBoundaryFields().some(k => Object.hasOwn(s, k))) return false;
  if (s.gateAccess?.v !== 2 || !Array.isArray(s.gateAccess.gateIds) || !s.gateAccess.queues || !s.gateAccess.serving ||
      'connections' in s.gateAccess || 'migration' in s.gateAccess) return false;
  const gates = Object.values(s.objects).filter(o => o.type === 'gate');
  if (s.gateAccess.gateIds.length !== gates.length || gates.some(g => !s.gateAccess.gateIds.includes(g.id))) return false;
  return gates.every(g => !('serving' in g) && !('mapleCompound' in g) && validGate(s, g)) &&
    (s.orders || []).every(order => !('prevSecLine' in order) && order.tiles.every(t => t.k !== 'secure' ||
      (Number.isInteger(t.i) && inParcel(s, t.i % s.W, Math.floor(t.i / s.W)) && (t.v === 0 || t.v === 1))));
}

export function buildSecurity(s, solid, wall, office) {
  const gates = Object.values(s.objects).filter(g => g.type === 'gate');
  const edges = new Map(), lanes = [], gateLanes = new Map();
  for (const gate of gates) {
    const panels = gateGeom(s, gate);
    gateLanes.set(gate.id, panels);
    if (gate.cstate !== 'operating') continue;
    for (const lane of panels) {
      if (!lane.row.every(c => s.secure[c.inside] && !s.secure[c.outside] && !solid[c.inside] && !solid[c.outside])) continue;
      lane.box = new Set(lane.row.flatMap(c => [c.inside, c.outside, index(s, c.x - gate.out[0], c.y - gate.out[1])]));
      lanes.push(lane);
      for (const c of lane.row) edges.set(key(c.inside, c.outside), lane);
    }
  }

  const fences = [], zone = new Int32Array(s.secure.length);
  const groups = new Map();
  for (let i = 0; i < s.secure.length; i++) {
    if (!s.secure[i]) continue;
    const x = i % s.W, y = Math.floor(i / s.W);
    for (const [dx, dy] of STEPS) {
      const j = index(s, x + dx, y + dy);
      if (s.secure[j] || wall[i] || office[j] || edges.has(key(i, j))) continue;
      fences.push({ axis: dx ? 'v' : 'h', line: dx ? x + Number(dx > 0) : y + Number(dy > 0), from: dx ? y : x });
    }
    if (zone[i]) continue;
    const id = i + 1, q = [i];
    zone[i] = id;
    for (let k = 0; k < q.length; k++) {
      const n = q[k];
      for (const [dx, dy] of STEPS) {
        const j = n + dx + dy * s.W;
        if (s.secure[j] && !zone[j]) { zone[j] = id; q.push(j); }
      }
    }
    groups.set(id, q);
  }
  fences.sort((a, b) => a.axis.localeCompare(b.axis) || a.line - b.line || a.from - b.from);
  const fenceRuns = [];
  for (const edge of fences) {
    const last = fenceRuns.at(-1);
    if (last?.axis === edge.axis && last.line === edge.line && last.to === edge.from) last.to++;
    else fenceRuns.push({ ...edge, to: edge.from + 1 });
  }
  return { edges, lanes, gateLanes, fences, fenceRuns, zone, groups };
}

export function driveStep(sim, i, j, mode = {}) {
  const { s, D } = sim;
  if (mode.reverse) [i, j] = [j, i];
  const yi = Math.floor(i / s.W), yj = Math.floor(j / s.W);
  const apron = s.parcel.y1 + 1;
  const road = n => VEH_GROUND.has(s.ground[n]) && !D.solid[n];
  if (!road(i) || !road(j)) {
    if (Math.abs(i - j) !== s.W || (yi !== apron && yj !== apron)) return false;
    const outside = yi === apron ? i : j, land = outside - s.W;
    if (s.ground[outside] !== G.SIDEWALK || !road(land) || !road(yi === apron ? j : i)) return false;
  }
  if (mode.dir === 'public' && (s.secure[i] || s.secure[j])) return false;
  if (s.secure[i] === s.secure[j]) {
    if (mode.ignoreLaneDirection) return true;
    const ix = i % s.W + .5, jx = j % s.W + .5;
    const dy = yj - yi, dx = jx - ix;
    const from = D.security.lanes.find(lane => laneNear(lane, ix, yi+.5, 1.75));
    const to = D.security.lanes.find(lane => laneNear(lane, jx, yj+.5, 1.75));
    if (from && to && from !== to) return false;
    if (mode.visitor && to) return false;
    if (!to || to.direction === 'two-way') return true;
    const move = to.gate.out[0] * dx + to.gate.out[1] * dy;
    return to.direction === 'in' ? move <= 0 : move >= 0;
  }
  const lane = D.security.edges.get(key(i, j));
  if (!lane || lane.gate.obstructed || (mode.gate != null && lane.gate.id !== mode.gate)) return false;
  if (![i,j].includes(lane.middle.inside) || ![i,j].includes(lane.middle.outside)) return false;
  const dir = s.secure[i] ? 'out' : 'in';
  return (!mode.dir || dir === mode.dir) && (lane.direction === dir || lane.direction === 'two-way');
}

export const boundaryLane = (security, i, j) => security.edges.get(key(i, j));

export function planArea(sim, action, plan) {
  const { s, D } = sim;
  const { a, b } = action;
  const mask = s.secure.slice();
  const bounds = s.parcel;
  const spans = action.area === 'whole' || action.area === 'clear' || action.area === 'setback'
    ? { ...bounds, y1: bounds.y1 - (action.area === 'setback' ? Math.max(0, Math.min(bounds.y1 - bounds.y0, action.setback ?? 6)) : 0) }
    : { x0: Math.min(a.x, b.x), y0: Math.min(a.y, b.y), x1: Math.max(a.x, b.x), y1: Math.max(a.y, b.y) };
  if (spans.x0 === bounds.x0 + 1) spans.x0--;
  if (spans.x1 === bounds.x1 - 1) spans.x1++;
  if (spans.y0 === bounds.y0 + 1) spans.y0--;
  if (spans.y1 === bounds.y1 - 1 && action.area !== 'setback') spans.y1++;
  const value = Number(action.paint !== 'remove' && action.area !== 'clear');
  const occupied = new Set([...s.agents.filter(a => !a.hidden && a.f === 0), ...s.vehicles].map(o => index(s, Math.floor(o.x), Math.floor(o.y))));
  const pending = new Set(s.orders.filter(o => o.st === 'construction').flatMap(o => o.tiles.filter(t => t.k === 'secure').map(t => t.i)));
  for (let y = spans.y0; y <= spans.y1; y++) for (let x = spans.x0; x <= spans.x1; x++) {
    if (!inParcel(s, x, y)) return invalid(plan, 'Outside the property line.');
    const i = index(s, x, y);
    if (pending.has(i)) return invalid(plan, 'Finish the pending Secure Area order here first.');
    if (mask[i] === value) continue;
    if (occupied.has(i)) return invalid(plan, 'Wait for people and vehicles to clear the changed area.');
    plan.items.push({ x, y, f: 0, ok: true });
    plan.tiles.push({ k: 'secure', i, v: value });
    mask[i] = value;
  }
  if (!plan.tiles.length) return invalid(plan, 'This edit changes no secure cells.');
  const projected = buildSecurity({ ...s, secure: mask }, D.solid, D.securityWalls, D.securityOffices);
  const old = new Set(D.security.fences.map(fenceKey)), next = new Set(projected.fences.map(fenceKey));
  plan.newFence = projected.fences.filter(f => !old.has(fenceKey(f)));
  plan.removedFence = D.security.fences.filter(f => !next.has(fenceKey(f)));
  plan.count = plan.newFence.length;
  plan.cost = 20 * plan.count;
  plan.dur = 60 + 6 * plan.count;
  const reason = sim.securityImpact(plan.tiles);
  return reason ? invalid(plan, reason) : plan;
}

function fenceKey(f) { return [f.axis, f.line, f.from].join(','); }

function invalid(plan, reason) {
  plan.status = 'invalid';
  plan.reasons.push(reason);
  return plan;
}

export function planGate(sim, action, plan) {
  const { s, D } = sim, hasMask = s.secure.some(Boolean);
  const lanes = action.lanes ?? 'two-way';
  const w = action.gateFeet == null ? (lanes === 'split' ? 6 : 3) : action.gateFeet / 5;
  if (lanes === 'split' ? w !== 6 : ![2,3].includes(w)) return invalid(plan, 'Choose a 10, 15 or 30 foot gate.');
  if (action.turn != null && !Number.isInteger(action.turn)) return invalid(plan, 'Choose a valid gate orientation.');
  const candidates = [];
  const explicit = action.gateAxis && action.out;
  for (const out of explicit ? [action.out] : [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const axis = out[0] ? 'v' : 'h';
    for (let dy = explicit ? 0 : -w; dy <= (explicit ? 0 : 1); dy++) {
      for (let dx = explicit ? 0 : -w; dx <= (explicit ? 0 : 1); dx++) {
        const gate = { type: 'gate', f: 0, x: action.a.x + dx, y: action.a.y + dy,
          axis, out, lanes, w, inSide: action.inSide ?? 'right', open: lanes === 'split' ? [0, 0] : [0] };
        if (!validGate(s, gate)) continue;
        const row = gateGeom(s, gate).flatMap(l => l.row);
        const center = axis === 'h' ? [gate.x + w / 2, gate.y + Number(out[1] > 0)]
          : [gate.x + Number(out[0] > 0), gate.y + w / 2];
        const dist = Math.hypot(center[0] - (action.a.fx ?? action.a.x + 0.5), center[1] - (action.a.fy ?? action.a.y + 0.5));
        if (!explicit && (axis === 'h' ? Math.abs(center[1] - (action.a.fy ?? action.a.y + 0.5))
          : Math.abs(center[0] - (action.a.fx ?? action.a.x + 0.5))) > 1.5) continue;
        if (!explicit && (axis === 'h' ? action.a.x < gate.x || action.a.x >= gate.x + w : action.a.y < gate.y || action.a.y >= gate.y + w)) continue;
        if (!explicit && !hasMask && (out[1] !== 1 || gate.y !== action.a.y)) continue;
        const onBoundary = row.every(c => s.secure[c.inside] && !s.secure[c.outside]);
        if (row.some(c => D.solid[c.inside] || D.solid[c.outside] ||
          [...(D.at.get(c.inside) || []), ...(D.at.get(c.outside) || [])].some(id => s.objects[id].type === 'gate'))) continue;
        candidates.push({ gate, row, dist, onBoundary });
      }
    }
  }
  candidates.sort((a, b) => Number(b.onBoundary) - Number(a.onBoundary) || a.dist - b.dist);
  if (!candidates.length) return invalid(plan, 'Choose a clear boundary that can fit this gate.');
  const orientations = candidates.filter((c,i) => candidates.findIndex(other => other.gate.out.join() === c.gate.out.join()) === i);
  const { gate, row, onBoundary } = orientations[((action.turn ?? 0) % orientations.length + orientations.length) % orientations.length];
  if (!hasMask && action.secureBehind !== false) {
    for (let y = s.parcel.y0; y <= s.parcel.y1; y++) for (let x = s.parcel.x0; x <= s.parcel.x1; x++) {
      if ((x - gate.x) * gate.out[0] + (y - gate.y) * gate.out[1] <= 0)
        plan.tiles.push({ k: 'secure', i: index(s, x, y), v: 1 });
    }
    const reason = sim.securityImpact(plan.tiles);
    if (reason) return invalid(plan, reason);
  }
  for (const c of row) {
    plan.items.push({ x: c.x, y: c.y, f: 0, ok: true });
    if (!VEH_GROUND.has(sim.groundAt(c.inside))) plan.tiles.push({ k: 'ground', i: c.inside, v: G.ASPHALT });
    if (inParcel(s, c.ox, c.oy) && !VEH_GROUND.has(sim.groundAt(c.outside)))
      plan.tiles.push({ k: 'ground', i: c.outside, v: G.ASPHALT });
  }
  plan.status = 'incomplete';
  plan.missing.push(onBoundary ? 'Gate access is checked when the drive aisles are finished.' :
    'The gate can be built now. Complete its secure boundary before use.');
  plan.creates.push(gate);
  plan.cost = GATE_BUILD_PRICES[gate.w * 5];
  plan.price = [{ k: 'gate', feet: gate.w * 5, amt: plan.cost }];
  plan.dur = 480;
  plan.count = 1;
  return plan;
}

export function laneNear(lane, x, y, depth = 2.5, shoulder = 0) {
  const { gate, row } = lane, c = row[0];
  const along = gate.axis === 'h' ? x - c.x : y - c.y;
  const across = gate.axis === 'h' ? y - c.y - Number(gate.out[1] > 0) : x - c.x - Number(gate.out[0] > 0);
  return along >= -shoulder && along <= lane.row.length + shoulder && Math.abs(across) <= depth;
}

export function updatePanels(sim, gate) {
  for (const lane of sim.D.security.lanes.filter(l => l.gate === gate)) {
    const target = !gate.obstructed && sim.s.agents.some(a => {
      const v = sim.vehAt(a.veh);
      return v && laneNear(lane, v.x, v.y) && (
        a.st === 'drive' && a.gateId === gate.id && lane.direction !== 'out' ||
        a.st === 'leave' && a.exitGate === gate.id && lane.direction !== 'in');
    });
    const n = lane.panel;
    if (target && gate.open[n] === 0) sim.emit('gate', { x: gate.x, y: gate.y });
    gate.open[n] = Math.max(0, Math.min(1, gate.open[n] + (target ? 0.25 : -0.2)));
  }
}

const gateTraffic = (lanes, x, y) => lanes.some(lane => laneNear(lane, x, y, 5) || laneNear(lane, x, y, 3.5, 1));

// Admit opposite flows only when their remaining gate approaches do not
// share a single lane. Reserve at the trip origin so neither driver is
// stopped nose-to-nose in an approach with nowhere to pull aside.
export function opposingGateRoute(sim, path, vehicle, inboundPath, live = null) {
  const { s, D } = sim;
  const near = i => gateTraffic(D.security.lanes, i % s.W + .5, Math.floor(i / s.W) + .5);
  const edges = new Set();
  const driver = s.agents.find(a => a.veh === vehicle.id);
  // A public departure and a gate departure can follow the same edge into
  // a turn. The lead vehicle needs room to rotate its hull before the
  // follower commits. Hold the later trip at its bay on a shared approach.
  const publicDeparture = driver?.st === 'leave' && driver.publicVisit;
  const leaving = driver?.st === 'leave';
  const gateId = leaving ? driver.exitGate : driver?.gateId;
  const compact = D.security.lanes.find(l => l.gate.id === gateId && l.gate.w === 2 && l.direction === 'two-way');
  // Opposing trucks can meet at a turn without traversing a reversed edge.
  // Reserve shared turn cells for opposite trips using this compact throat.
  const compactTurns = compact && new Set(path.filter(i =>
    laneNear(compact, i % s.W + .5, Math.floor(i / s.W) + .5, 5, 1)));
  const publicApproach = leaving && new Set(path.filter(i => !s.secure[i] && near(i)));
  // REL-02B: a public (office) visitor leaving across a compact two-way throat and a customer arriving for that
  // gate can meet nose-to-nose on the shared drive cell (neither edge is reversed, so the edge test misses it).
  // Each holds for the other where their routes share a throat cell outside the yard: the visitor at its bay,
  // the customer at the street.
  const crossCells = (publicDeparture || !leaving && gateId != null && !driver?.publicVisit) && new Map();
  if (crossCells) for (const lane of D.security.lanes) {
    if (lane.gate.w !== 2 || lane.direction !== 'two-way' || !publicDeparture && lane.gate.id !== gateId) continue;
    for (const i of path) if (!s.secure[i] && laneNear(lane, i % s.W + .5, Math.floor(i / s.W) + .5, 5, 1)) crossCells.set(i, lane.gate.id);
  }
  for (let i = 1; i < path.length; i++) {
    const from = path[i-1], to = path[i];
    if (from !== to && (near(from) || near(to))) edges.add(from + '>' + to);
  }
  return s.vehicles.some(other => {
    if (other === vehicle || !other.path) return false;
    if (live && !live(other)) return false; // OPS-01: a stalled vehicle is not traffic to wait for
    const start = index(s, Math.floor(other.x), Math.floor(other.y));
    const remaining = other.path.slice(other.pi).concat(inboundPath(other));
    const peer = (publicApproach?.size || compactTurns?.size || crossCells?.size) && s.agents.find(a => a.veh === other.id);
    if (crossCells?.size && peer) {
      const crossing = publicDeparture
        ? peer.st !== 'leave' && !peer.publicVisit && peer.gateId != null
        : peer.st === 'leave' && peer.publicVisit;
      const shared = n => crossCells.has(n) && (publicDeparture ? crossCells.get(n) === peer.gateId : true);
      if (crossing && (shared(start) || remaining.some(shared))) return true;
    }
    if (publicApproach?.size && peer?.st === 'leave' && Boolean(publicDeparture) !== Boolean(peer.publicVisit) &&
        (publicDeparture ? peer.exitGate != null : gateId != null) &&
        (publicApproach.has(start) || remaining.some(n => publicApproach.has(n)))) return true;
    if (compactTurns?.size) {
      const opposing = leaving
        ? peer?.st !== 'leave' && peer?.gateId === gateId
        : peer?.st === 'leave' && peer.exitGate === gateId;
      if (opposing && (compactTurns.has(start) || remaining.some(n => compactTurns.has(n)))) return true;
    }
    return remaining.some((n, i) => edges.has(n + '>' + (i ? remaining[i-1] : start)));
  });
}

export function releaseClearedLaneLocks(sim, veh) {
  if (!veh.laneLocks) return;
  for (const lock of Object.keys(veh.laneLocks)) {
    const lane = sim.D.security.lanes.find(l => l.gate.id + ':' + l.panel === lock);
    if (!lane || !laneNear(lane,veh.x,veh.y,2.5)) delete veh.laneLocks[lock];
  }
}

// OPS-01: a vehicle that has been unable to move for `minutes` gives up lane claims it made on its approach while it
// is still short of the gate row (more than one cell from the gate line). It claims them again on its next allowed
// step. A vehicle standing in the gate row keeps its claim, so opposing traffic never meets it head-on there.
export function releaseStalledLaneLocks(sim, veh) {
  if (!veh.laneLocks) return;
  for (const lock of Object.keys(veh.laneLocks)) {
    const lane = sim.D.security.lanes.find(l => l.gate.id + ':' + l.panel === lock);
    if (!lane || !laneNear(lane,veh.x,veh.y,1)) delete veh.laneLocks[lock];
  }
}

// TR-01 gridlock recovery. A vehicle that other vehicles have kept from moving for RECOVER_MIN minutes (for example
// departing cars nose-to-nose on the public drive, each waiting for the other) eases through them: hull contact, lane
// claims and cars parked across its route stop holding it until its hull is clear of every other vehicle. Closed
// gates, one-way lanes and route legality still apply. Reliable business operation is preferred over vehicle realism
// here. The mark is transient like the OPS-01 stall mark, so saves are unchanged.
export const RECOVER_MIN = 40;
const transient = (v, k, value) => Object.defineProperty(v, k, { value, writable: true, configurable: true, enumerable: false });
export function recovering(sim, veh) {
  return !!veh.recover || veh.stall != null && sim.s.t - veh.stall >= RECOVER_MIN;
}
// After each step: a recovering vehicle keeps easing through until no other vehicle's hull touches its own.
export function settleRecovery(sim, veh) {
  if (!veh.recover) return;
  const hull = vehicleFootprint(veh);
  if (!sim.s.vehicles.some(v => v !== veh && overlapArea(hull, vehicleFootprint(v)) > 1e-8)) delete veh.recover;
}
export function startRecovery(sim, veh) {
  if (veh.recover) return;
  transient(veh, 'recover', sim.s.t);
  sim.emit('traffic_recover', { veh: veh.id });
}

const REAR_SWING_MIN = 10, REAR_SWING_AREA = 0.1;
export function vehicleStepAllowed(sim, veh, tx, ty, next, distance) {
  const { s, D } = sim;
  const easing = recovering(sim, veh);
  const current = index(s, Math.floor(veh.x), Math.floor(veh.y));
  if (current !== next) {
    const lane = boundaryLane(D.security, current, next);
    if (s.secure[current] !== s.secure[next] && (!lane || lane.gate.obstructed || lane.gate.open[lane.panel] < 1)) return false;
    if (!easing && s.vehicles.some(v => v !== veh && v.parked === next)) return false;
  }
  const dx = tx - veh.x, dy = ty - veh.y;
  const step = Math.hypot(dx,dy), fraction = step ? Math.min(1,distance/step) : 0;
  const px = veh.x+dx*fraction, py = veh.y+dy*fraction;
  const proposed = vehicleFootprint(veh,px,py,step ? dx : veh.hx,step ? dy : veh.hy);
  const currentHull = vehicleFootprint(veh);
  const nearGate = (x,y) => gateTraffic(D.security.lanes,x,y);
  const movingNearGate = nearGate(veh.x,veh.y) || nearGate(px,py);
  if (!easing && s.vehicles.some(v => {
    if (v === veh) return false;
    if (!movingNearGate && !nearGate(v.x,v.y)) {
      // Preserve the gap between aligned yard vehicles before they join the
      // protected approach. Ordinary crossing aisles keep their own routing.
      const aheadX = v.x - veh.x, aheadY = v.y - veh.y;
      const following = v.parked == null && s.secure[current] && s.secure[index(s,Math.floor(v.x),Math.floor(v.y))] &&
        dx * v.hx + dy * v.hy > 0 && dx * aheadX + dy * aheadY >= 0 &&
        Math.abs(dx * aheadY - dy * aheadX) < .05 * step;
      if (!following) return false;
    }
    const other = vehicleFootprint(v), after = overlapArea(proposed,other);
    if (after <= 1e-8) return false;
    // OPS-01: a vehicle stopped for REAR_SWING_MIN minutes may pull away from a vehicle behind it although its
    // turning hull brushes that vehicle's nose; otherwise a follower that closed up during a turn holds both forever.
    if (veh.stall != null && s.t - veh.stall >= REAR_SWING_MIN && after < REAR_SWING_AREA && (v.x - veh.x) * dx + (v.y - veh.y) * dy < 0) return false;
    const before = overlapArea(currentHull,other);
    if (before <= 1e-8 || after > before + 1e-8) return true;
    if (after < before - 1e-8) return false;
    // At a perpendicular merge, an existing intersection can stay level
    // until the forward vehicle is a little farther ahead. Allow that
    // separating step without allowing a new or larger intersection.
    const beforeDistance = (veh.x-v.x)**2 + (veh.y-v.y)**2;
    const afterDistance = (px-v.x)**2 + (py-v.y)**2;
    return afterDistance <= beforeDistance + 1e-8;
  })) return false;
  const claiming = [];
  for (const lane of D.security.lanes) {
    const lock = lane.gate.id + ':' + lane.panel;
    if (!laneNear(lane,tx,ty,1.75)) continue;
    const direction = dx * lane.gate.out[0] + dy * lane.gate.out[1];
    if (!veh.reversing && direction && (lane.direction === 'in' && direction > 0 || lane.direction === 'out' && direction < 0)) return false;
    if (!easing && s.vehicles.some(v => v !== veh && v.laneLocks?.[lock])) return false;
    claiming.push(lock);
  }
  for (const lock of claiming) (veh.laneLocks ??= {})[lock] = true;
  if (easing) startRecovery(sim, veh);
  return true;
}

export function accessNotices(sim) {
  const { s, D } = sim, notices = [];
  const add = (key, i, text) => notices.push({key, x:i%s.W, y:Math.floor(i/s.W), text});
  for (const [id, cells] of D.security.groups) {
    const lanes = D.security.lanes.filter(l => D.security.zone[l.middle.inside] === id && !l.gate.obstructed);
    const entry = lanes.some(l => l.direction !== 'out' && D.publicDrive.has(l.middle.outside));
    const exit = lanes.some(l => l.direction !== 'in' && D.publicDrive.has(l.middle.outside));
    const i = cells.find(i => VEH_GROUND.has(s.ground[i])) ?? cells[0];
    if (!lanes.length) add('ungated:'+id,i,"This yard has no gate, so its units can't open.");
    else if (entry && !exit) add('exit:'+id,i,'Cars can get in here but have no way out.');
    else if (exit && !entry) add('entry:'+id,i,'This yard has an exit but no entry.');
  }
  const built = new Set(D.security.lanes.map(l => l.gate.id));
  const office = sim.objs('office').find(o => o.cstate === 'operating' && o.door);
  const foot = office ? sim.distField([index(s,office.door.x,office.door.y)], n => sim.pedNbr(n,{kind:'staff'})) : new Map();
  for (const gate of sim.objs('gate')) {
    const i = index(s,gate.x,gate.y);
    if (gate.cstate === 'operating' && !built.has(gate.id)) add('off:'+gate.id,i,"This gate isn't on the fence line.");
    if (built.has(gate.id) && !gateGeom(s,gate).some(l => l.row.some(c => foot.has(c.inside)))) add('staff:'+gate.id,i,"Staff can't reach this gate to fix it.");
    for (const lane of gateGeom(s,gate)) {
      if (lane.direction === 'out') continue;
      if (sim.gateQueueSlot(gate.id) == null)
        add('queue:'+gate.id,lane.middle.outside,'Cars will wait for a clear approach here.');
    }
  }
  for (const u of sim.objs('unit')) if (u.missing?.some(m => /secure/.test(m)))
    add('unit:'+u.id,index(s,u.x,u.y),(u.name || 'Unit '+u.id)+' is outside the secure area.');
  const sidewalk = Array.from({length:s.W},(_,x) => index(s,x,s.parcel.y1+1));
  const publicWalk = sim.distField(sidewalk,n => sim.pedNbr(n));
  const dead = new Set(s.ground.keys());
  for (const i of dead) {
    if (s.secure[i] || !D.walk[0][i] || publicWalk.has(i) || D.publicDrive.has(i)) continue;
    const pocket = sim.distField([i],n => sim.pedNbr(n).filter(j => j < s.W*s.H));
    for (const j of pocket.keys()) if (i !== j) dead.delete(j);
    add('public:'+i,i,"This public area can't be reached from the street.");
  }
  return notices;
}
