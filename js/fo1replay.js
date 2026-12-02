import { G, SIZES } from './data.js';
import { Sim, newState } from './sim.js';

const orientations = [[0,-1],[1,0],[0,1],[-1,0]];
const shapeKeys = ['type','x','y','w','h','f','dir','floor','floors','kind','access','size','env','door'];

export function replayFacility(source, plan) {
  const { s } = source;
  const fresh = newState({ mode:'sandbox', unified:true, creative:true, seed:s.seed, market:s.market.id, W:s.W, H:s.H });
  const sim = new Sim(fresh);
  const built = new Map();
  const commands = [];
  const put = (tool, [x,y,x1=x,y1=y], args = {}) => {
    const action = { type:'build', tool, a:{x,y}, b:{x:x1,y:y1}, ...args };
    const result = sim.dispatch(action);
    if (!result.ok) throw new Error(tool+' at '+[x,y,x1,y1].join(',')+': '+result.msg);
    commands.push(action);
    return fresh.orders.find(o => o.id === result.order)?.objs.map(id => sim.obj(id)) || [];
  };
  const paint = (tool, mask, options = {}) => {
    for (let y = s.parcel.y0; y <= s.parcel.y1; y++) {
      for (let x = s.parcel.x0; x <= s.parcel.x1; x++) {
        if (!mask(x,y)) continue;
        const start = x;
        while (x < s.parcel.x1 && mask(x+1,y)) x++;
        put(tool, [start,y,x,y], options);
      }
    }
  };
  const includes = (rects,x,y) => rects?.some(([x0,y0,x1,y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  const ground = (x,y) => {
    if (includes(plan.walks,x,y)) return G.CONCRETE;
    if (includes(plan.parking,x,y)) return G.PARKING;
    if (includes(plan.grass,x,y)) return G.GRASS;
    return s.ground[source.idx(x,y)];
  };
  paint('walk', (x,y) => ground(x,y) === G.CONCRETE);
  paint('aisle', (x,y) => [G.ASPHALT,G.LOADING,G.PARKING].includes(ground(x,y)));
  paint('loading', (x,y) => ground(x,y) === G.LOADING);
  paint('parking', (x,y) => ground(x,y) === G.PARKING);

  const place = (o, tool, coords, args) => {
    const made = put(tool, coords, args)[0];
    if (!made) throw new Error('No constructed object for '+o.type+' '+o.id);
    for (const key of shapeKeys) {
      if (o[key] !== undefined && JSON.stringify(o[key]) !== JSON.stringify(made[key]))
        throw new Error('Replayed '+o.type+' '+o.id+' differs in '+key+': '+JSON.stringify(made[key]));
    }
    built.set(o.id, made);
  };
  for (const o of source.objs('shell')) place(o, 'shell'+Math.min(o.floors,2), [o.x,o.y,o.x+o.w-1,o.y+o.h-1], o.floors > 2 ? {shellFloors:o.floors} : {});
  for (let f = 0; f < s.hall.length; f++) paint('hall', (x,y) => s.hall[f][source.idx(x,y)] === 1, {f});
  for (const o of source.objs('office')) place(o,'office',[o.x,o.y],{
    dir:o.door.dir, officeFootprint:{w:o.w,h:o.h,door:{x:o.door.x,y:o.door.y}},
  });
  for (const o of source.objs('unit')) {
    const rotation = orientations.findIndex(d => d[0] === o.dir[0] && d[1] === o.dir[1]);
    const x = o.x + (rotation === 1 ? o.w-1 : 0), y = o.y + (rotation === 2 ? o.h-1 : 0);
    const wideFace = o.access === 'drive' && (o.dir[0] ? o.h : o.w) !== SIZES[o.size].w;
    place(o,(o.access === 'drive' ? 'du' : 'iu')+o.size, [x,y], {rotation, wideFace, f:o.f || 0, climate:o.env==='climate'});
  }
  for (const o of source.objs('canopy')) place(o,'canopy',[o.x,o.y,o.x+o.w-1,o.y+o.h-1]);
  for (const o of source.objs('door')) place(o,{std:'doorStd',wide:'doorWide',auto:'doorAuto'}[o.kind],[o.x,o.y],{dir:o.dir});
  for (const type of ['power','hvac','elevator','stairs','light','camera','corral']) {
    for (const o of source.objs(type)) place(o,type,[o.x,o.y],{f:o.f || 0});
  }
  for (const rect of plan.drives || []) put('aisle',rect);
  for (const {x,y,out,lanes,w,inSide} of plan.gates)
    put('gate',[x,y],{out,lanes,gateAxis:out[0]?'v':'h',gateFeet:w == null ? undefined : w * 5,inSide,secureBehind:false});
  for (const area of plan.areas) put('secure',area);
  const unsupported = Object.values(s.objects).filter(o => o.type !== 'gate' && !built.has(o.id));
  if (unsupported.length) throw new Error('Unsupported demonstration objects: '+unsupported.map(o=>o.type).join(', '));
  return { sim, built, commands };
}
