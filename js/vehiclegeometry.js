// Shared physical dimensions in grid cells: length, width, height.
const DIMENSIONS = Object.freeze({
  sedan: [1.35,.62,.42], suv: [1.45,.7,.55], pickup: [1.6,.7,.5],
  van: [1.7,.75,.75], box: [2.1,.85,.95],
});

export function vehicleDimensions(type) {
  return DIMENSIONS[type] || [1.4,.65,.5];
}

export function vehicleFootprint(v, x = v.x, y = v.y, hx = v.hx, hy = v.hy) {
  const [length,width] = vehicleDimensions(v.type);
  // Vehicles travel on the four-direction grid. The hull is axis-aligned at
  // each simulation step, including when the next step changes its heading.
  const horizontal = Math.abs(hx || 0) >= Math.abs(hy || 0);
  const dx = (horizontal ? length : width)/2, dy = (horizontal ? width : length)/2;
  return {left:x-dx,right:x+dx,top:y-dy,bottom:y+dy};
}

export function overlaps(a,b) {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

export function overlapArea(a,b) {
  return Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left)) *
    Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
}
