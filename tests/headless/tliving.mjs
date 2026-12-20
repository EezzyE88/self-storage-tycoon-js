import {catalogueStarter} from '../../js/fo1catalogue.js'
import {Rhythm} from '../../js/rhythm.js'
import {movingOffers} from '../../js/moving.js'
import {customerHistory} from '../../js/customeraccounts.js'
import fs from 'node:fs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const main=fs.readFileSync('js/main.js','utf8')
const src=main.slice(main.indexOf('const BG_EVENTS ='),main.indexOf('let last = performance.now()'))
function setup(cash=60000,hire=false){
 const sim=catalogueStarter({kind:'business',start:'starter',cash});sim.joinCompany()
 if(hire)assert(sim.dispatch({type:'hire',role:'porter'}).ok)
 const modal={querySelector:()=>({focus(){}})}
 const ui={sim,ptAttr:()=>'',careEnabled:()=>true,modalOpen:()=>false,requestSpeed:v=>sim.s.speed=v,notePause(){},toast:m=>ui.msg=m,renderFeed(){},pauseForPopup(){},$:()=>modal}
 const game=ui.g={sim,ui,acc:0,company:{props:[{sim}],ownerSite:0},drain(){sim.events.length=0},syncTier(){}}
 const c=ui.rhythm=new Rhythm(ui)
 const tick=vm.runInNewContext(src+'; stepTicks',{game})
 const run=()=>{ui.msg='';modal.innerHTML='';c.start();let frames=0;while(c.run){c.batch(()=>tick(1));assert(++frames<1500)}return modal.innerHTML}
 return {c,sim,ui,run,tick}
}
import {chooseStoryGoal,follow,accountFor,chapter,pages,journal,progressInfo} from '../../js/stories.js'
import {arrange} from '../../js/packing.js'
import {openMove,forecast} from '../../js/moving.js'
import {portfolioCareer} from '../../js/career.js'
import * as old from '../../js/fo1catalogue.js'
import * as bm from '../../js/moving.js'
for(const delegate of [false,true]){
 const {sim,tick,ui,c}=setup(50000,true)
 const baseline=old.catalogueStarter({kind:'business',start:'starter',cash:50000})
 baseline.joinCompany();baseline.dispatch({type:'hire',role:'porter'})
 const s=sim.s
 c.start('watch');assert(c.watch);assert.equal(s.speed,0)
 tick(30);assert.equal(s.t,420)
 s.speed=4;tick(600)
 assert.equal(s.speed,0);assert(!c.watch)
 const q=movingOffers(sim)[0]
 console.log('Watch',s.t,q?.name,q?.key,q?.lease,s.agents.find(a=>a.id==q?.key.split('-')[0])?.x)
 baseline.s.speed=4
 while(baseline.s.t<s.t)baseline.step()
 baseline.s.speed=0;baseline.s.peopleIntro=true
 assert.deepEqual(s,baseline.s)
 c.pass(q);assert(c.declined(q))
 assert(follow(sim,q.lease,true))
 const a=accountFor(s,q.lease)
 assert(a.bookmark)
 assert(chooseStoryGoal(sim,q.lease,"help"))
 console.log('account',a.name,a.bookmark,chapter(s,a).title,progressInfo(portfolioCareer(ui.g.company.props)))
 assert(!follow(sim,-5,true))
 assert(journal(ui,String).includes('Following since'))
 const plan=arrange(q.box,true)
 for(const [mod,world] of [[bm,baseline],[{openMove},sim]]){
  const {token}=mod.openMove(world,q.key)
  const work={type:'moving',token,delegate,plan}
  const r=world.dispatch(work);console.log(r);assert(r.ok)
  assert(!world.dispatch(work).ok)
 }
 assert(chapter(s,a).helped)
 assert.equal(a.bookmark.goal.result.note,chapter(s,a).helped.note)
 console.log(pages(s,a))
 const archived=structuredClone(a)
 for(let i=0;i<32;i++)customerHistory(archived,sim.day+i,'request','Next request')
 assert.equal(archived.events.length,24)
 assert.equal(chapter(s,archived).helped.note,a.bookmark.goal.result.note)
 assert(follow(sim,q.lease,false))
 assert.deepEqual(s,baseline.s)
 s.speed=1;baseline.s.speed=1
 for(let i=0;i<1440;i++){sim.step();baseline.step()}
 assert.deepEqual(s,baseline.s)
}
console.log('PASS')
