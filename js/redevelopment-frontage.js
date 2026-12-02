import { G } from './data.js';

function surfaceEditor(site, {W, H}) {
  const cells = Array(W * H).fill(G.GRASS);
  for (const [start, length, value] of site.grounds) cells.fill(value, start, start + length);
  return {
    rect(x, y, w, h, value) {
      for (let row = y; row < y + h; row++) cells.fill(value, row * W + x, row * W + x + w);
    },
    finish() {
      site.grounds = [];
      for (let start = 0; start < cells.length;) {
        const value = cells[start];
        let end = start + 1;
        while (end < cells.length && cells[end] === value) end++;
        if (value !== G.GRASS) site.grounds.push([start, end - start, value]);
        start = end;
      }
    },
  };
}

function bringOfficeToGate(site, ground, x) {
  const office = site.objects.find(asset => asset.type === 'office');
  const previousX = office.x;
  ground.rect(previousX, 28, 5, 2, G.GRASS);
  office.x = x;
  office.door = { x:x + office.w, y:25, dir:[1,0] };
  // Three nominal 10 by 20 ft stalls share a marked walk to the door.
  // The front maneuvering strip connects to the curb independently.
  ground.rect(x - 1, 23, 1, 7, G.CONCRETE);
  ground.rect(x, 28, 6, 2, G.CONCRETE);
  ground.rect(x + 5, 23, 1, 7, G.CONCRETE);
  ground.rect(x + 6, 23, 6, 4, G.PARKING);
  ground.rect(x + 6, 27, 6, 3, G.ASPHALT);
}

function turnaround(site, state) {
  const ground = surfaceEditor(site, state);
  bringOfficeToGate(site, ground, 22);
  const position = {9:5, 10:6, 11:7};
  for (const asset of site.objects) {
    if (asset.type === 'unit' && position[asset.id] !== undefined) asset.x = position[asset.id];
  }
  // Keep the facing doors on one clear court. The narrow link at its
  // far end continues to the protected shell loading apron.
  ground.rect(4, 7, 16, 5, G.ASPHALT);
  ground.finish();
}

function campus(site, state) {
  const ground = surfaceEditor(site, state);
  bringOfficeToGate(site, ground, 22);
  // Use the full depth of the east pickup court. The western
  // small-unit row needs a shallower aisle and a separate reserve.
  ground.rect(4, 11, 13, 2, G.GRASS);
  const westLamp = site.objects.find(asset => asset.type === 'light' && asset.x === 4 && asset.y === 12);
  westLamp.y = 10;
  ground.finish();
}

function grandOpening(site, state) {
  const ground = surfaceEditor(site, state);
  // Leave the two visitor banks and their maneuvering space intact.
  // Carry the public entry walk to the street and keep six gate cells clear.
  ground.rect(18, 25, 6, 5, G.CONCRETE);
  ground.rect(14, 28, 3, 2, G.GRASS);
  ground.rect(34, 24, 1, 6, G.GRASS);
  ground.finish();
}

export const frontageLayouts = { turnaround, campus, grandopening: grandOpening };
