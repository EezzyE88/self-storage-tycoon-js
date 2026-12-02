import { G } from './data.js';

function editGround(site, { W: width, H: height }) {
  // Street and public sidewalk are supplied by the base map outside the parcel.
  const cells = Array(width * height).fill(G.GRASS);
  for (const [start, length, surface] of site.grounds) cells.fill(surface, start, start + length);
  return {
    rect(x, y, w, h, surface) {
      for (let row = y; row < y + h; row++) cells.fill(surface, row * width + x, row * width + x + w);
    },
    finish() {
      const spans = [];
      for (let start = 0; start < cells.length;) {
        let end = start + 1;
        while (end < cells.length && cells[end] === cells[start]) end++;
        if (cells[start] !== G.GRASS) spans.push([start, end - start, cells[start]]);
        start = end;
      }
      site.grounds = spans;
    },
  };
}

function stormSeason(site, state) {
  const ground = editGround(site, state);

  // The small units back onto the middle row. Face both outer rows into
  // paired courts so loading no longer relies on a narrow loose strip.
  for (const asset of site.objects) {
    if (asset.type !== 'unit') continue;
    if (asset.y === 7) asset.y = 9;
    if (asset.y === 25) asset.y = 19;
  }
  ground.rect(33, 4, 8, 9, G.GRASS);
  ground.rect(3, 7, 30, 2, G.ASPHALT);
  ground.rect(28, 9, 5, 6, G.ASPHALT);
  ground.rect(3, 13, 35, 6, G.ASPHALT);

  // Retire the paved frontage along the former southern row. Its west
  // corner is open landscape inside security. Keep the gate throat and
  // the visitor aisle separate.
  ground.rect(3, 19, 24, 10, G.GRASS);
  ground.rect(28, 20, 6, 10, G.ASPHALT);
  ground.rect(34, 28, 4, 1, G.PARKING);
  ground.rect(38, 25, 3, 5, G.CONCRETE);
  ground.rect(37, 29, 1, 1, G.CONCRETE);

  for (const asset of site.objects) {
    if ((asset.type === 'light' || asset.type === 'camera') && asset.y === 23) asset.y = 18;
  }
  ground.finish();
}

function chainNextDoor(site, state) {
  const ground = editGround(site, state);

  // Compress the two outdoor rows back to back to widen both courts.
  // A three-cell collector reaches the front court and leaves a shallow
  // reserve along the back fence.
  for (const asset of site.objects) {
    if (asset.type !== 'unit' || asset.f !== 0) continue;
    if (asset.y === 11) asset.y = 12;
    if (asset.y === 15) asset.y = 14;
  }
  ground.rect(3, 8, 38, 4, G.ASPHALT);
  ground.rect(38, 12, 3, 6, G.ASPHALT);
  ground.rect(3, 16, 38, 1, G.ASPHALT);

  // A walk connects the sidewalk to the visitor stalls. The raised
  // divider between gate approaches leaves four continuous driving
  // cells along the visitor edge of the access aisle.
  ground.rect(10, 28, 4, 2, G.CONCRETE);
  ground.rect(18, 23, 2, 2, G.CONCRETE);
  ground.finish();
}

export const yardLayouts = {
  stormseason: stormSeason,
  chainnextdoor: chainNextDoor,
};
