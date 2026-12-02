import { G } from './data.js';

const north = [0, -1], east = [1, 0], south = [0, 1], west = [-1, 0];

function eachCell([x0, y0, x1, y1], visit) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) visit(x, y);
  }
}

function runs(cells, width) {
  const spans = [];
  for (let i = 0; i < cells.length; i++) {
    if (!cells[i]) continue;
    const value = cells[i];
    const start = i;
    while ((i + 1) % width && cells[i + 1] === value) i++;
    spans.push([start, i - start + 1, value]);
  }
  return spans;
}

function author(site, state, design) {
  const { W, H, parcel } = state;
  const cells = () => Array(W * H).fill(0);
  const terrain = cells(), secure = cells(), interior = cells();
  const set = (target, rect, value) => eachCell(rect, (x, y) => {
    target[y * W + x] = value;
  });
  set(secure, [parcel.x0, parcel.y0, parcel.x1, parcel.y1], 1);
  for (const rect of design.publicLot) set(secure, rect, 0);
  for (const [value, rects] of design.paving) {
    for (const rect of rects) set(terrain, rect, value);
  }

  const office = site.objects.find(asset => asset.type === 'office');
  Object.assign(office, design.office);

  const shell = site.objects.find(asset => asset.type === 'shell');
  const [sx, sy] = design.shell;
  const dx = sx - shell.x, dy = sy - shell.y;
  const inShell = asset => asset.x >= shell.x && asset.x < shell.x + shell.w &&
    asset.y >= shell.y && asset.y < shell.y + shell.h;
  const inside = site.objects.filter(asset =>
    asset.type === 'shell' || asset.type === 'door' ||
    (asset.type === 'unit' && asset.access === 'interior') ||
    (asset.type === 'light' && inShell(asset)));
  for (const asset of inside) {
    asset.x += dx;
    asset.y += dy;
  }
  for (const [start, length, value] of site.halls[0]) {
    for (let i = start; i < start + length; i++) {
      interior[(Math.floor(i / W) + dy) * W + (i % W) + dx] = value;
    }
  }

  const drives = site.objects.filter(asset => asset.type === 'unit' && asset.access === 'drive');
  for (const [i, [x, y, dir, size, w, h]] of design.storage.entries()) {
    Object.assign(drives[i], { x, y, dir });
    if (size) Object.assign(drives[i], { size, w, h });
  }

  const fittings = site.objects.filter(asset =>
    asset.type === 'camera' || asset.type === 'corral' || (asset.type === 'light' && !inside.includes(asset)));
  for (const [i, asset] of fittings.entries()) {
    const [x, y] = design.fittings[i];
    Object.assign(asset, { x, y });
  }

  const primary = site.gates[0];
  site.gates = design.gates.map(([x, y, lanes = 'two-way']) => {
    const w = lanes === 'split' ? 6 : 3;
    return { ...primary, x, y, lanes, w, open: Array(w / 3).fill(0) };
  });
  site.grounds = runs(terrain, W);
  site.secure = runs(secure, W);
  site.halls = [runs(interior, W)];
}

const cedarPoint = {
  title: 'Cedar Point Storage',
  focus: 'A trade-counter acquisition with a through loop, large north-facing drive-up units, and a separate interior loading pad.',
  expansion: [[20, 16, 31, 19]],
  expansionAccess: [[20, 20, 31, 20]],
  office: { x: 4, y: 24, w: 5, h: 4, door: { x: 9, y: 25, dir: east } },
  shell: [6, 11],
  gates: [[18, 24, 'split']],
  publicLot: [[2, 23, 16, 29], [17, 25, 23, 29], [2, 28, 41, 29]],
  paving: [
    [G.ASPHALT, [[3, 6, 39, 10], [3, 10, 5, 22], [34, 10, 39, 22], [3, 21, 39, 22], [17, 23, 23, 24], [18, 25, 23, 29], [14, 23, 16, 29]]],
    [G.PARKING, [[10, 23, 13, 28]]],
    [G.CONCRETE, [[9, 23, 9, 28], [6, 20, 16, 20]]],
    [G.LOADING, [[8, 21, 13, 21]]],
  ],
  storage: [
    [18, 11, north], [20, 11, north], [22, 11, north], [24, 11, north, '10x20', 2, 4],
    [26, 11, north, '10x20', 2, 4], [28, 11, north], [30, 11, north],
    [32, 11, north, '10x10', 2, 2], [35, 2, south, '10x20', 2, 4],
  ],
  fittings: [[13, 20], [5, 12], [38, 12], [24, 21], [18, 25]],
};

const willowCreek = {
  title: 'Willow Creek Storage',
  focus: 'A household move-in site. The south-east building loads close to the gate, and storage wings split left and right across one broad shared court.',
  expansion: [[6, 19, 15, 22]],
  expansionAccess: [[5, 13, 7, 18], [6, 17, 15, 18]],
  office: { x: 5, y: 25, w: 5, h: 3, door: { x: 10, y: 26, dir: east } },
  shell: [25, 13],
  gates: [[18, 24, 'split']],
  publicLot: [[2, 24, 15, 29], [16, 25, 23, 29], [2, 28, 41, 29]],
  paving: [
    [G.ASPHALT, [[5, 8, 38, 12], [17, 12, 23, 24], [21, 23, 37, 24], [18, 25, 23, 29], [14, 24, 16, 29]]],
    [G.PARKING, [[11, 24, 13, 28]]],
    [G.CONCRETE, [[10, 24, 10, 28], [25, 22, 35, 22]]],
    [G.LOADING, [[28, 23, 33, 23]]],
  ],
  storage: [
    [6, 6, south], [8, 6, south], [10, 6, south], [28, 6, south], [30, 6, south],
    [32, 6, south], [34, 6, south, '5x10', 1, 2], [35, 6, south, '5x10', 1, 2],
    [8, 13, north],
  ],
  fittings: [[32, 22], [6, 12], [37, 9], [23, 19], [18, 25]],
};

const pineHollow = {
  title: 'Pine Hollow Storage',
  focus: 'A compact north-south contractor court with larger units facing the spine, a turning head in the north, and separately loaded small interior lockers.',
  expansion: [[5, 11, 8, 24]],
  expansionAccess: [[9, 7, 16, 7], [9, 8, 12, 24]],
  office: { x: 27, y: 25, w: 5, h: 4, door: { x: 32, y: 26, dir: east } },
  shell: [28, 10],
  gates: [[20, 24]],
  publicLot: [[17, 25, 24, 29], [25, 24, 41, 29], [2, 28, 41, 29]],
  paving: [
    [G.ASPHALT, [[15, 4, 27, 7], [17, 7, 24, 29], [24, 20, 39, 23], [37, 24, 39, 29]]],
    [G.PARKING, [[33, 24, 36, 28]]],
    [G.CONCRETE, [[32, 24, 32, 28], [28, 19, 38, 19]]],
    [G.LOADING, [[30, 20, 35, 20]]],
  ],
  storage: [
    [13, 8, east, '10x20', 4, 2], [13, 10, east, '10x20', 4, 2], [13, 12, east, '10x20', 4, 2],
    [13, 14, east, '10x20', 4, 2], [13, 16, east, '10x20', 4, 2], [15, 18, east],
    [25, 8, west], [25, 9, west], [25, 12, west, '10x10', 2, 2],
  ],
  fittings: [[35, 19], [24, 5], [24, 16], [38, 22], [20, 25]],
};

const partner = {
  title: 'Juniper Storage (partner acquisition)',
  focus: 'A managed regional site with opposite-side gate access and a compact transfer court. The office and visitor stalls have a separate curb cut.',
  expansion: [[29, 5, 38, 8]],
  expansionAccess: [[29, 9, 38, 10], [34, 11, 38, 14]],
  office: { x: 16, y: 24, w: 5, h: 4, door: { x: 21, y: 25, dir: east } },
  shell: [16, 5],
  gates: [[8, 24, 'in'], [30, 24, 'out']],
  publicLot: [[16, 23, 28, 29], [6, 25, 12, 29], [29, 25, 35, 29], [2, 28, 41, 29]],
  paving: [
    [G.ASPHALT, [[5, 15, 38, 18], [6, 17, 12, 29], [29, 17, 35, 29], [26, 23, 28, 29]]],
    [G.PARKING, [[22, 23, 25, 28]]],
    [G.CONCRETE, [[21, 23, 21, 28], [16, 14, 26, 14]]],
    [G.LOADING, [[18, 15, 23, 15]]],
  ],
  storage: [
    [5, 13, south], [7, 13, south], [9, 13, south], [14, 19, north],
    [16, 19, north], [18, 19, north], [22, 19, north, '5x10', 1, 2], [23, 19, north, '5x10', 1, 2],
    [31, 11, south, '10x20', 2, 4],
  ],
  fittings: [[23, 14], [5, 15], [36, 15], [33, 22], [8, 25]],
};

export const portfolioDesigns = {
  'cedar-point': cedarPoint,
  'willow-creek': willowCreek,
  'pine-hollow': pineHollow,
  partner,
};

export const portfolioLayouts = Object.fromEntries(Object.entries(portfolioDesigns)
  .map(([id, design]) => [id, (site, state) => author(site, state, design)]));
