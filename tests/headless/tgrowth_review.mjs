// Day 91 staged career snapshots from the retained PX02D 1cc84cf study.
// Historical evidence fixtures, not a promise to load obsolete player saves.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Sim} from '../../js/sim.js';
import {G} from '../../js/data.js';
import {growthReview} from '../../js/growthreview.js';
import {careerDriveOpportunity} from '../../js/careeropportunity.js';
const sample = (seed=501) => {
  const sim = new Sim(JSON.parse(gunzipSync(readFileSync(new URL('../fixtures/px02d1/maple-'+seed+'-91.json.gz',import.meta.url)))));
  sim.ensure(); return sim;
};
const co = sim => ({active:0,props:[{sim}]});
const entry = sim => growthReview(sim,co(sim),careerDriveOpportunity(sim,co(sim)));
for(const [seed,size,cost] of [[501,'5x10',620],[502,'10x10',980]]){
  const s=sample(seed), before=JSON.stringify(s.s), e=entry(s);
  assert.equal(e.action,'careerDrivePreview'); assert.match(e.title,new RegExp(size));
  assert.match(e.why,/8 matching turnaways on days 62–91/);assert.equal(careerDriveOpportunity(s,co(s)).plan.cost,cost);
  assert.deepEqual(entry(s),e);assert.equal(JSON.stringify(s.s),before);
  console.log('PASS retained Maple '+seed+' validated offer and read-only repeat');
}
const s=sample(), unit=s.objs('unit').find(u=>u.size==='5x10');
s.s.mkt.lostLog=s.s.mkt.lostLog.filter(l=>l.sz==='5x10'&&!l.climate);
s.endLease(s.s.leases[unit.lease],'moveout');
assert.equal(entry(s).value,unit.id);assert.match(entry(s).why,/preparation/);
unit.commercial='ready';assert.equal(entry(s).heading,'New-tenant rents');assert.match(entry(s).why,/1 ready now \(5x10 standard\)/);
unit.blocked=true;assert.equal(entry(s).value,unit.id);assert.match(entry(s).why,/access/);
console.log('PASS turnover, ready vacancy and blocked unit take existing-stock routes');
const gate=s.objs('gate')[0];gate.cond=0;assert.equal(entry(s).value,gate.id);gate.unpowered=true;assert.equal(entry(s).heading,'Overlays');
console.log('PASS failed and unpowered equipment override expansion');
const thin=sample();thin.s.mkt.lostLog.forEach(l=>l.d=1);assert.equal(entry(thin).title,'Hold cash');thin.s.mkt.lostLog=[];assert.equal(entry(thin).heading,'Your market');
const site=sample();site.s.ground=site.s.ground.map(g=>g===G.GRASS||g===G.CONCRETE?G.SIDEWALK:g);site.markDirty();site.ensure();assert.equal(entry(site).title,'Hold cash');assert.match(entry(site).why,/placement/);
console.log('PASS stale, absent and no-placement evidence support holding cash');
const tut=sample();tut.s.tut.on=true;assert.equal(entry(tut),null);tut.s.tut.on=false;tut.s.open=false;assert.equal(entry(tut),null);
assert.equal(growthReview(s,{active:1,props:[{sim:s},{sim:tut}]},null),null);
console.log('PASS active career and tutorial scope');
console.log('6 Growth review groups passed');
