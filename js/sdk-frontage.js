// Frontage surface packages in parcel coordinates. Parking is placed in banked rows,
// with a dedicated aisle between street and stalls. Existing gate throats are kept clear.
export const frontagePackages = {
  comeback: { parking: [[27,25,32,25]], drives: [[27,24,32,24]], grass: [[27,22,32,23]] },
  ratereset: { parking: [[9,25,14,25]], drives: [[9,26,14,26]], grass: [[10,27,14,28]] },
  'harbor-demo': { parking: [[9,25,14,25]], drives: [[9,26,14,26]], grass: [[10,27,14,28]] },

};

export function frontageSurface(pkg, x, y, current, G) {
  const contains = key => pkg?.[key]?.some(([x0,y0,x1,y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  if (contains('walks')) return G.CONCRETE;
  if (contains('parking')) return G.PARKING;
  if (contains('drives')) return G.ASPHALT;
  if (contains('grass')) return G.GRASS;
  return current === G.PARKING && pkg ? G.ASPHALT : current;
}
