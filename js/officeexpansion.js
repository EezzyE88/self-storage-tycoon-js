export function expandOffice(sim, action) {
  const { s } = sim;
  const office = sim.obj(action.id);
  const refuse = msg => ({ ok: false, msg });
  if (!s.secure || office?.type !== 'office' || office.cstate !== 'operating')
    return refuse('Choose an operating office on a unified parcel.');
  const { tiles = 1 } = action;
  if (!Number.isInteger(tiles) || tiles < 1 || tiles > 8) return refuse('Choose a whole number of expansion tiles.');
  // Extend behind the entrance to preserve the customer door and the sales floor's lateral frame.
  const [dx, dy] = office.door.dir;
  const footprint = {
    x: office.x - Math.max(0, dx) * tiles, y: office.y - Math.max(0, dy) * tiles,
    w: office.w + Math.abs(dx) * tiles, h: office.h + Math.abs(dy) * tiles,
  };
  if (footprint.w > 10 || footprint.h > 10) return refuse('An office cannot exceed 10 × 10 tiles.');
  const cells = [];
  for (let y = footprint.y; y < footprint.y + footprint.h; y++) {
    for (let x = footprint.x; x < footprint.x + footprint.w; x++) {
      if (x >= office.x && x < office.x + office.w && y >= office.y && y < office.y + office.h) continue;
      if (!sim.inParcel(x, y)) return refuse('The addition extends outside the property line.');
      cells.push({ x, y });
    }
  }
  // Quote the addition as an ordinary office footprint on a projection, keeping the
  // existing office in the real simulation until the entire edit has been validated.
  const copy = structuredClone(s);
  delete copy.objects[office.id];
  const after = new sim.constructor(copy);
  const { x, y, w, h } = footprint;
  const quote = after.plan({tool:'office', a:{x,y}, b:{x,y}, dir:office.door.dir, officeFootprint:{w,h,door:office.door}});
  if (quote.status === 'invalid') return refuse(quote.reasons[0]);
  const addition = new Set(cells.map(cell => sim.idx(cell.x,cell.y)));
  if (s.orders.some(order => order.st === 'construction' && order.cells.some(cell => cell.f === 0 && addition.has(sim.idx(cell.x,cell.y)))))
    return refuse('Wait for construction in the expansion footprint to finish.');
  copy.objects[office.id] = { ...office, ...footprint };
  after.markDirty();
  after.ensure();
  if (sim.foOfficeReach(office) && !after.foOfficeReach(after.obj(office.id)))
    return refuse('Keep customer access to the office.');
  const stranded = sim.staffReturnLost(after, office);
  if (stranded) return refuse(stranded);
  if (sim.objs('unit').some(unit => !unit.blocked && !unit.missing?.length && after.obj(unit.id).missing?.length))
    return refuse('Keep existing storage access.');
  const cost = Math.round(quote.cost * cells.length / (w * h));
  if (action.preview) return { ok: true, cost, w, h };
  if (action.expectedCost != null && action.expectedCost !== cost) return refuse('Office expansion cost changed. Review the updated price.');
  if (!sim.unlimited() && s.cash < cost) return refuse('Not enough cash for the office expansion.');
  if (!s.creative) sim.money(-cost, 'capex', 'Office expansion');
  Object.assign(office, footprint);
  sim.markDirty();
  sim.emit('complete', { label:'Office expansion', cells:cells.map(cell => ({ ...cell, f:0 })) });
  return { ok: true, cost, msg: 'Office expanded to ' + w + ' × ' + h + ' tiles' };
}
