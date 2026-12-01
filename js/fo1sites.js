import { G, SIZES } from './data.js';
import { rebuildDemonstration } from './fo1demos.js';

// Each entry has its own office frontage, storage courts and building siting.
const layouts = {
  turnaround: {
    office:5, gate:18, building:[24,5],
    banks:[[5,5,6,0,1],[5,12,2,0,-1],[12,12,1,0,-1]],
    roads:[[4,7,19,11],[17,12,20,17],[17,14,35,16]],
  },
  'cedar-point': {
    office:30, gate:20, building:[5,4],
    banks:[[23,5,6,0,1],[23,12,2,0,-1],[29,12,1,0,-1]],
    roads:[[22,7,37,11],[17,10,22,16],[5,14,22,16]],
  },
  'willow-creek': {
    office:8, gate:23, building:[15,3],
    banks:[[7,16,6,0,-1],[29,5,2,0,1],[34,4,1,0,1]],
    roads:[[7,13,39,15],[27,7,33,7],[27,8,39,14],[23,15,25,22]],
  },
  'pine-hollow': {
    office:9, gate:19, building:[5,6],
    banks:[[27,4,6,1,0],[33,5,2,-1,0],[33,12,1,-1,0]],
    roads:[[29,4,32,18],[5,16,30,18]],
  },
  juniper: {
    office:32, gate:22, building:[24,3],
    banks:[[4,17,6,0,-1],[5,8,2,0,1],[9,7,1,0,1]],
    roads:[[4,10,8,10],[4,11,23,16],[22,12,36,15]],
  },
  partner: {
    office:29, gate:14, building:[21,7],
    banks:[[6,4,6,1,0],[12,5,2,-1,0],[13,12,1,-1,0]],
    roads:[[8,4,11,17],[12,12,12,13],[8,16,32,19]],
  },
  campus: {
    office:29, gate:18,
    banks:[[6,5,15,0,1],[22,13,14,0,-1],[23,5,14,0,1]],
    roads:[[4,7,38,12],[23,6,36,6],[17,9,20,19]],
  },
};

function placeBanks(units, banks) {
  let next = 0;
  for (const [originX,originY,count,dx,dy] of banks) {
    let x=originX, y=originY;
    for (let j=0;j<count;j++) {
      const u=units[next++], size=u&&SIZES[u.size];
      if (!size) throw new Error('Storage bank has more slots than the original inventory');
      const w=dx ? size.d : size.w, h=dx ? size.w : size.d;
      Object.assign(u,{x,y,w,h,dir:[dx,dy]});
      if (dx) y+=h; else x+=w;
    }
  }
  if (next!==units.length) throw new Error('Storage banks must account for all drive-up units');
}

export function rebuildCatalogueSite(source, id) {
  const site=layouts[id], s=structuredClone(source.s), p=s.parcel;
  const index=(x,y)=>x+y*s.W, objects=Object.values(s.objects);
  const ofType=type=>objects.filter(o=>o.type===type);
  const paint=(x0,y0,x1,y1,value)=>{
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) s.ground[index(x,y)]=value;
  };
  paint(p.x0,p.y0,p.x1,p.y1,G.GRASS);
  paint(0,p.y1+1,s.W-1,p.y1+1,G.SIDEWALK);
  for (const road of site.roads) paint(...road,G.ASPHALT);
  paint(site.gate,14,site.gate+2,p.y1,G.ASPHALT);
  const office=ofType('office')[0], officeW=office.w;
  Object.assign(office,{x:site.office,y:28-office.h,
    door:{x:site.office+Math.floor(officeW/2),y:28,dir:[0,1]}});
  paint(site.office,29,site.office+officeW-1,29,G.ASPHALT);
  paint(site.office,28,site.office+officeW-1,28,G.PARKING);

  const shell=ofType('shell')[0], insideLight=shell && ofType('light').find(o=>
    o.x>=shell.x&&o.x<shell.x+shell.w&&o.y>=shell.y&&o.y<shell.y+shell.h);
  if (shell) {
    const [x,y]=site.building, dx=x-shell.x, dy=y-shell.y;
    const hall=s.hall.map(layer=>layer.map(()=>0));
    const dirt=s.dirt.map(layer=>layer.map(()=>0));
    for(let f=0;f<shell.floors;f++) for(let cy=shell.y;cy<shell.y+shell.h;cy++) for(let cx=shell.x;cx<shell.x+shell.w;cx++){
      hall[f][index(cx+dx,cy+dy)]=s.hall[f][index(cx,cy)];
      dirt[f][index(cx+dx,cy+dy)]=s.dirt[f][index(cx,cy)];
    }
    const shellObjects=[shell,insideLight,...ofType('door'),...ofType('unit').filter(u=>u.access==='interior')];
    for (const o of shellObjects) if(o) { o.x+=dx; o.y+=dy; }
    s.hall=hall; s.dirt=dirt;
    paint(x,y+shell.h,x+shell.w-1,y+shell.h,G.CONCRETE);
    paint(x,y+shell.h+1,x+shell.w-1,y+shell.h+1,G.ASPHALT);
    const door=ofType('door')[0];
    paint(door.x-2,y+shell.h+1,door.x+1,y+shell.h+1,G.LOADING);
    const corral=ofType('corral')[0];
    if (corral) {
      Object.assign(corral,{x:door.x+2,y:y+shell.h});
      for(const cart of s.carts) if(cart.corral===corral.id) Object.assign(cart,{x:corral.x,y:corral.y});
    }
  }
  placeBanks(ofType('unit').filter(u=>u.access==='drive'),site.banks);
  const lights=ofType('light').filter(o=>o!==insideLight);
  const anchor=site.roads.find(([x0,y0,x1,y1])=>x0<x1 && y0<y1);
  const lightLocations=[[anchor[0],anchor[1]],[anchor[2],anchor[1]],
    [anchor[2],anchor[3]],[anchor[0],anchor[3]],[site.gate,18]];
  for (const [i,o] of lights.entries()) [o.x,o.y]=lightLocations[i];
  for (const o of ofType('camera')) {o.x=site.gate; o.y=22;}
  for (const a of s.agents) if (a.kind==='staff' && !a.hidden) {
    a.x=office.door.x+.5; a.y=office.door.y+.5;
  }
  if(id==='turnaround'){
    const dirt=source.s.dirt[0].filter((amount,i)=>amount>0&&!source.s.hall[0][i]);
    let j=0;
    for(let i=0;i<s.ground.length;i++) if([G.LOADING,G.CONCRETE].includes(s.ground[i])) s.dirt[0][i]=dirt[j++%dirt.length];
  }

  const assets={s,idx:index,objs:ofType};
  return rebuildDemonstration(assets,{
    areas:[[p.x0,p.y0,p.x1,21],[site.gate,22,site.gate+2,22]],
    gates:[{x:site.gate,y:22,out:[0,1],lanes:'two-way'}],
  });
}
