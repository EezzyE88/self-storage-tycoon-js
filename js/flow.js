import { G, SIZES } from './data.js';
// Presentation only: all opportunities come from current authoritative state.
export function matchingOffer(offers, actor, declined = () => false) {
  return actor && offers.find(q => q.key.split('-')[0] === String(actor.id) && !declined(q));
}

// Remember slow sites during a session, not in saves. Background gaps and
// paused/inspection frames never train the active-yard controller.
export class YardPacing {
  constructor() { this.sites = new WeakMap(); this.site = null; }
  update(site, active, interval) {
    let record = this.sites.get(site);
    if (!record) this.sites.set(site, record = { slow: false, count: 0, ms: 0 });
    const switched = this.site !== site;
    this.site = site;
    if (!active || switched || interval <= 0 || interval > 5000) {
      record.count = record.ms = 0;
      return active && record.slow ? .78 : 1;
    }
    record.ms += interval;
    record.count++;
    // Severe stalls must not be discarded as if they were healthy draws.
    if ((record.count >= 3 && record.ms >= 1500 && record.ms / record.count > 100) ||
        (record.count >= 35 && record.ms / record.count < 40) || record.count >= 60) {
      const mean = record.ms / record.count;
      if (mean > 100) record.slow = true;
      else if (mean < 40) record.slow = false;
      record.count = record.ms = 0;
    }
    return record.slow ? .78 : 1;
  }
}

// Fill gaps between delivered pointer samples with cardinal steps. Doubling
// back erases the tail. Crossings survive until the simulation prices the union.
export function traceTo(path, cell) {
  const last=path.at(-1);
  if(![last?.x,last?.y,cell?.x,cell?.y].every(Number.isSafeInteger))return;
  const dx=cell.x-last.x, dy=cell.y-last.y;
  let x=last.x,y=last.y,i=0,j=0;
  while(x!==cell.x || y!==cell.y){
    if((2*i+1)*Math.abs(dy)<=(2*j+1)*Math.abs(dx)){x+=Math.sign(dx);i++;}
    else {y+=Math.sign(dy);j++;}
    const prev=path.at(-2);
    if(prev && prev.x===x && prev.y===y)path.pop();
    else path.push({x,y});
  }
}

// A tap on either bank of the last drawn lane proposes a row, never buys it.
// Start at the chosen door and grow only along that straight stretch. Ask
// the regular unit planner about each footprint, including pending ground.
export function bankRow(sim, trace, cell, size='10x10', limit=6) {
  if(!Object.hasOwn(SIZES,size)||!Number.isInteger(limit)||limit<1||limit>6)return null;
  const width=SIZES[size].w;
  if(!cell || !trace?.length)return null;
  const lane=new Set(trace.map(c=>c.x+','+c.y));
  if(lane.has(cell.x+','+cell.y))return null;
  let best=null;
  for(const [rotation,[dx,dy]] of [[0,-1],[1,0],[0,1],[-1,0]].entries()){
    const at=i=>({x:cell.x+i*Math.abs(dy),y:cell.y+i*Math.abs(dx)});
    const faces=i=>{
      const c=at(i);
      return lane.has((c.x+dx)+','+(c.y+dy));
    };
    if(!faces(0))continue;
    for(const direction of (width===1?[1]:[1,-1])){
      if(width>1&&!faces(direction))continue;
      let lo=direction>0?0:-1,hi=lo+width-1;
      const proposal=()=>({tool:'du'+size,a:at(lo),b:at(hi),rotation,f:0});
      if(sim.plan(proposal()).status!=='valid')continue;
      for(const sign of [-1,1]){
        while(hi-lo+1<limit*width){
          const next=sign<0?lo-1:hi+1;
          if(!faces(next)||(width>1&&!faces(next+sign)))break;
          if(sign<0)lo-=width;else hi+=width;
          if(sim.plan(proposal()).status!=='valid'){
            if(sign<0)lo+=width;else hi-=width;
            break;
          }
        }
      }
      if(!best||best.length<hi-lo+1)best={...proposal(),length:hi-lo+1};
    }
  }
  return best;
}


// Survey an existing bank without drawing or buying pavement again. Scan only
// straight runs of actual/pending drive aisle; all footprints still go through plan().
export function existingBankRow(sim, cell, size='10x10', limit=6) {
  if(!Object.hasOwn(SIZES,size)||!Number.isInteger(limit)||limit<1||limit>6||
    ![cell?.x,cell?.y].every(Number.isSafeInteger))return null;
  const p=sim.s.parcel, span=limit*SIZES[size].w;
  const paved=(x,y)=>{
    if(x<p.x0||x>p.x1||y<p.y0||y>p.y1)return false;
    const i=sim.idx(x,y);
    return !sim.D.solid[i]&&sim.groundAt(i)===G.ASPHALT;
  };
  let best=null;
  for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
    const x=cell.x+dx,y=cell.y+dy,ax=Math.abs(dy),ay=Math.abs(dx);
    if(!paved(x,y))continue;
    const trace=[{x,y}];
    for(const sign of [-1,1])for(let i=1;i<span;i++){
      const a=x+sign*i*ax,b=y+sign*i*ay;
      if(!paved(a,b))break;
      trace.push({x:a,y:b});
    }
    const row=bankRow(sim,trace,cell,size,limit);
    if(row&&(!best||row.length>best.length))best=row;
  }
  return best;
}
