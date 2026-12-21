// Visible construction and investment outcomes. Read-only projections of existing orders,
// not a separate construction simulation. Visual stages are illustrative milestones.
import { unitStatus } from './status.js';
import { unitBuildRecord } from './investmentresults.js';

export const DRIVE_BUILD_STAGES = [
  { label: 'Site marked out', top: .32 },
  { label: 'Foundation', top: .32 },
  { label: 'Steel framing', top: 1.25 },
  { label: 'Wall panels', top: 1.25 },
  { label: 'Roof and door fit-out', top: 1.35 },
];

export function driveBuildStage(order, waiting = order?.waiting) {
  const p = waiting ? 0 : Math.max(0, Math.min(1, Number(order?.prog) || 0));
  return p < .12 ? 0 : p < .35 ? 1 : p < .65 ? 2 : p < .85 ? 3 : 4;
}

// Boxes in the reserved unit footprint only. No false obstructions or animated
// contractor agents. Rotate the local front to the actual chosen door direction.
export function driveWorksiteParts(u) {
  const layers = Array.from({length:5},()=>[]);
  const [dx,dz] = u.dir, wx = u.x+u.w/2, wz = u.y+u.h/2;
  const a = dx ? u.h : u.w, b = dx ? u.w : u.h;
  const part = (phase, mat, x,y,z,w,h,d) => layers[phase].push({
    mat, x:wx-dz*x+dx*z, y, z:wz+dx*x+dz*z,
    w:dx?d:w,h,d:dx?w:d,
  });
  // Low timber perimeter and survey stakes remain within the owned footprint.
  for(const sx of [-1,1])for(const sz of [-1,1]){
    part(0,'yellow',sx*(a/2-.095),.16,sz*(b/2-.095),.075,.32,.075);
  }
  for(const sz of [-1,1])part(0,'boxc',0,.055,sz*(b/2-.08),a-.15,.11,.08);
  for(const sx of [-1,1])part(0,'boxc',sx*(a/2-.08),.055,0,.08,.11,b-.15);
  part(1,'foundation',0,.075,0,a-.17,.15,b-.17);
  // Actual frame, with a free door opening.
  for(const sx of [-1,1])for(const sz of [-1,1])
    part(2,'metal',sx*(a/2-.12),.69,sz*(b/2-.12),.095,1.12,.095);
  for(const sz of [-1,1])part(2,'metal',0,1.2,sz*(b/2-.12),a-.15,.10,.09);
  for(const sx of [-1,1])part(2,'metal',sx*(a/2-.12),1.2,0,.09,.10,b-.18);
  part(2,'metal',0,1.2,0,a-.18,.075,.08);
  // Cream external cladding and an exposed framed door aperture.
  for(const sx of [-1,1])part(3,'unitWall',sx*(a/2-.065),.68,0,.10,1.06,b-.12);
  part(3,'unitWall2',0,.68,-b/2+.065,a-.12,1.06,.10);
  const jamb=a*.1;
  for(const sx of [-1,1])part(3,'unitWall',sx*(a/2-jamb/2-.035),.68,b/2-.07,jamb,1.06,.10);
  part(3,'unitWall2',0,1.12,b/2-.07,a-.12,.2,.10);
  part(4,'roof',0,1.29,0,a-.04,.12,b-.04);
  part(4,'roofTrim',0,1.22,b/2-.055,a-.06,.13,.10);
  part(4,'door',0,.61,b/2-.12,a*.76,.92,.045);
  // Visible temporary amber barrier, removed by ordinary commissioning.
  part(0,'yellow',0,.25,b/2-.04,a*.62,.08,.045);
  for(const sx of [-1,1])part(0,'darkMetal',sx*a*.30,.13,b/2-.06,.055,.26,.065);
  return layers;
}

export function localBuildOutcome(sim, unit) {
  if(unit?.type!=='unit'||unit.cstate==='construction'||!Number.isInteger(unit.order))return null;
  const s=sim.s, record=unitBuildRecord(sim,unit.order);
  // No invented cost or provenance for authored, creative or pruned records.
  if(!record)return null;
  const members=sim.objs('unit').filter(u=>u.order===unit.order).sort((a,b)=>a.num-b.num);
  const leases=members.map(u=>s.leases[u.lease]).filter((l,i)=>l?.unit===members[i].id);
  return {record,members:members.map(u=>({id:u.id,num:u.num,status:unitStatus(u)})),
    leased:leases.length, rent:leases.reduce((sum,l)=>sum+l.rent,0),
    ready:members.filter(u=>unitStatus(u)==='available'&&s.open).length,
    opening:members.filter(u=>u.cstate!=='operating').length};
}
