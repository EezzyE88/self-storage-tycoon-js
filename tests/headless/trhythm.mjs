import {catalogueStarter} from '../../js/fo1catalogue.js'
import {Rhythm} from '../../js/rhythm.js'
import {movingOffers} from '../../js/moving.js'
import {Sim} from '../../js/sim.js'
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const main=fs.readFileSync('js/main.js','utf8')
const src=main.slice(main.indexOf('const BG_EVENTS ='),main.indexOf('let last = performance.now()'))
function setup(cash=60000,hire=false){
 const sim=catalogueStarter({kind:'business',start:'starter',cash});sim.joinCompany()
 if(hire)assert(sim.dispatch({type:'hire',role:'porter'}).ok)
 const modal={querySelector:()=>({focus(){}})}
 const ui={sim,careEnabled:()=>true,modalOpen:()=>false,requestSpeed:v=>sim.s.speed=v,notePause(){},toast:m=>ui.msg=m,renderFeed(){},pauseForPopup(){},$:()=>modal}
 const game=ui.g={sim,ui,acc:0,company:{props:[{sim}],ownerSite:0},drain(){sim.events.length=0},syncTier(){}}
 const c=ui.rhythm=new Rhythm(ui)
 const tick=vm.runInNewContext(src+'; stepTicks',{game})
 const run=()=>{ui.msg='';modal.innerHTML='';c.start();let frames=0;while(c.run){c.batch(()=>tick(1));assert(++frames<1500)}return modal.innerHTML}
 return {c,sim,ui,run,tick}
}
for(const hire of [false,true])for(const cash of [40000,50000,60000,70000,80000]){
 const d=setup(cash,hire),a=setup(cash,hire)
 const s=d.sim.s
 for(const f of [d,a]){f.sim.s.speed=1;f.tick(60);f.sim.s.speed=0}
 for(let k=0;k<3;k++){
 let start=s.t
 const card=d.run()
 assert(s.t-start<=1440 && s.speed===0)
 a.sim.s.speed=1
 while(a.sim.s.t<s.t){
 assert(!movingOffers(a.sim).some(q=>q.key.split('-')[0]!==a.ui.passedVisit),'skipped request')
 a.tick(1)
 }
 a.sim.s.speed=0
 assert.deepEqual({...s,peopleIntro:null},{...a.sim.s,peopleIntro:null})
 if(!card){console.log(cash,hire,s.t,d.c.result || d.ui.msg);if(s.t===start)break;continue}
 const q=movingOffers(d.sim).find(o=>o.key.split('-')[0]!==d.ui.passedVisit)
 assert(q&&card.includes(q.name)&&card.includes('game minutes'))
 console.log('CATCH',cash,hire,s.t,q.name,q.unit,q.wait)
 a.ui.passedVisit=d.ui.passedVisit=q.key.split('-')[0]
 }
}
const {ui,sim,c,tick,run}=setup()
run();assert.equal(sim.s.t,420);assert.match(c.result,/8 AM/)
sim.s.speed=1;tick(60);sim.s.speed=0
for(const k of ['moving','hub','creditReview','acquisitionReview','tab','tool']){
 ui[k]={};run();assert.equal(sim.s.t,480);delete ui[k]
}
ui.g.company.props.push({});run();assert.equal(sim.s.t,480);ui.g.company.props.pop()
c.start();assert(c.run);tick(1);c.stop();c.batch(()=>assert.fail());assert.equal(sim.s.t,481)
const reloaded=new Sim(JSON.parse(JSON.stringify(sim.s)));assert.equal(reloaded.s.speed,0);assert.equal(reloaded.s.t,481)
for(const e of [{type:'fault',sev:'critical'},{type:'power_shed'},{type:'access_lost'}]){
 c.start();assert(c.run);c.check([e]);assert(!c.run);assert.equal(sim.s.t,481)
}
sim.s.cash=-10000;run();assert.equal(sim.s.t,481);assert.match(c.result,/Cash/)
console.log('PASS blockers, interruption, saved clock, minute parity')
import {UI} from '../../js/ui.js'
import {arrange} from '../../js/packing.js'
import {openMove,forecast} from '../../js/moving.js'
const fresh=setup(50000,true)
fresh.sim.s.speed=1;fresh.tick(60);fresh.sim.s.speed=0
fresh.c.start();assert(fresh.c.run)
assert.equal(UI.prototype.spaceKey.call(fresh.ui),'pause')
assert(!fresh.c.run);assert.equal(fresh.sim.s.speed,0)
fresh.c.start();fresh.c.start();assert(!fresh.c.run);assert.equal(fresh.sim.s.t,480)
fresh.c.start();UI.prototype.requestSpeed.call({...fresh.ui,do:a=>fresh.sim.dispatch(a)},0)
assert(!fresh.c.run);assert.equal(fresh.sim.s.speed,0)
assert(fresh.run())
const q=movingOffers(fresh.sim)[0],plan=arrange(q.box,true)
assert(forecast(fresh.sim,q,plan).delegate)
const action={type:'moving',token:openMove(fresh.sim,q.key).token,plan,delegate:true}
assert(fresh.sim.dispatch(action).ok);assert(!fresh.sim.dispatch(action).ok)
assert.equal(fresh.sim.s.speed,0)
console.log('PASS space, touch stop, explicit Pause, delegation and exactly-once settlement')
// Strategic waits use the same production stepTicks, including background sites.
function forward(d,target){
 d.c.start(target)
 while(d.c.run)d.c.batch(()=>d.tick(1))
 assert.equal(d.sim.s.speed,0)
 console.log(target,d.sim.s.t,d.c.result || d.ui.msg)
}
function at(t){
 const d=setup(50000,true)
 d.sim.s.speed=1;d.tick(t-420);d.sim.s.speed=0
 assert.equal(d.sim.s.t,t)
 return d
}
const night=at(1200),control=at(1860)
forward(night,'morning')
assert.deepEqual(night.sim.s,control.sim.s)
const sites=at(480),other=at(480)
sites.ui.g.company.props.push({sim:other.sim,name:'Second'})
sites.ui.g.note=()=>{}
const build={type:'build',tool:'camera',a:{x:20,y:8},b:{x:20,y:8},f:0}
assert(other.sim.dispatch(build).ok)
assert(!other.sim.dispatch(build).ok)
forward(sites,'week')
assert.equal(other.sim.s.t,sites.sim.s.t)
assert.equal(sites.sim.s.t,601)
assert.match(sites.c.result,/Second.*complete/)
other.sim.s.cash=-10000
forward(sites,'week')
assert.match(sites.c.result,/Second.*Cash/)
assert.equal(sites.sim.s.t,601)
console.log('PASS overnight parity, synchronized construction, background insolvency')
const strategic=at(480)
forward(strategic,'week')
assert(strategic.sim.s.t>480 && strategic.sim.s.t<=10560)
assert.deepEqual(strategic.sim.s,at(strategic.sim.s.t).sim.s)
console.log('PASS strategic stop parity')
for(const mode of ['pass','owner','porter']){
const a=setup(50000,mode==='porter'), b=setup(50000,mode==='porter')
for(const x of [a,b]){x.sim.s.speed=1;x.tick(60);x.sim.s.speed=0}
assert(b.run())
const end=b.sim.s.t
a.sim.s.speed=1;a.tick(end-480);a.sim.s.speed=0
const equal=()=>assert.deepEqual({...a.sim.s,peopleIntro:null},{...b.sim.s,peopleIntro:null})
equal()
const q=movingOffers(b.sim)[0]
for(const x of [a,b]){
 const offer=movingOffers(x.sim)[0];assert.equal(offer.key,q.key)
 if(mode==='pass'){x.ui.passedVisit=offer.key.split('-')[0];continue}
 const plan=arrange(offer.box,true),delegate=mode==='porter'
 assert(forecast(x.sim,offer,plan)[delegate?'delegate':'owner'])
 const action={type:'moving',token:openMove(x.sim,offer.key).token,plan,delegate}
 assert(x.sim.dispatch(action).ok);assert(!x.sim.dispatch(action).ok)
}
equal()
console.log("at decision",mode,b.sim.s.staff.map(t=>[t.role,t.workUsed]))
for(const x of [a,b]){x.sim.s.speed=1;x.tick(8*1440-end);x.sim.s.speed=0}
equal()
console.log('PASS',mode,q.name,end,b.sim.s.t,b.sim.s.cash,b.sim.s.ledger.length,b.sim.s.staff.map(t=>[t.role,t.workUsed]))
}
