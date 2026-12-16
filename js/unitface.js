// Shared doorway frame for turnover and welcome. L runs along the door.
export function unitFace(u) {
  const dx = u.dir[0], dz = u.dir[1];
  const L = dx ? u.h : u.w, D = dx ? u.w : u.h; // along the door face, and depth into the unit
  const inward = { x: -dx, z: -dz }, side = { x: -dz, z: dx };
  const face = { x: u.x + u.w / 2 + dx * u.w / 2, z: u.y + u.h / 2 + dz * u.h / 2 };
  return { dx, dz, L, D, inward, side, face };
}
