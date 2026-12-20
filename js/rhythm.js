// Session-only advancement. A held clock permits exactly one audited minute at a time.
import {accountFor} from './stories.js';
import {ReserveWait} from './reservewait.js';
import {movingOffers} from './moving.js';
import {moveAction} from './movingview.js';

export class Rhythm {
  constructor(ui){
    this.ui=ui;
    this.guard=new ReserveWait();
    this.declines=new WeakMap();
    this.propertyChanged();
  }
  propertyChanged(){
    this.watch=false;
    this.result=null;
    this.queue=null;
    this.passed=this.declines.get(this.ui.sim)||new Set();
    this.declines.set(this.ui.sim,this.passed);
  }
  declined(q){
    return this.passed.has(q.key.split('-')[0]);
  }
  pass(q){
    if(!q)return;
    this.passed.add(q.key.split('-')[0]);
  }
  // One session watch, scoped to this rental. An ordinary visit does not
  // create a moving offer, satisfy a story goal or advance the clock.
  watchReturn(id){
    const u=this.ui,s=u.sim.s,account=accountFor(s,id),lease=s.leases[id];
    if(!account||!this.available()||this.run)return;
    const cancel=this.watch?.rental===lease;
    u.requestSpeed(0);
    if(s.speed!==0)return;
    this.watch=cancel?false:{rental:lease,account,name:account.name,
      present:new Set(s.agents.filter(a=>a.kind==='cust'&&a.tenant===lease.tenant))};
    u.closeModal();
    u.setTab(null);
    u.select(null);
    u.toast(cancel?'Visit watch off':'Choose a speed. Watching for '+account.name+' at unit '+s.objects[lease.unit].num+' this session.');
  }
  checkReturn(){
    const u=this.ui,s=u.sim.s,{rental,account,present}=this.watch;
    if(s.leases[rental.id]!==rental||accountFor(s,rental.id)!==account){
      this.watch=false;
      return u.toast('Visit watch ended · rental changed');
    }
    if(s.speed<=0||this.blocked()||this.menu||u.lensVisit||s.convos.length)return;
    const actor=s.agents.find(a=>a.kind==='cust'&&a.tenant===rental.tenant&&a.unit===rental.unit&&
      !present.has(a)&&a.st==='atunit'&&!a.hidden&&!a.inElev&&!a.failed&&['access','bigaccess'].includes(a.vt));
    if(!actor)return;
    u.requestSpeed(0);
    if(s.speed!==0)return;
    this.watch=false;
    u.g.acc=0;
    u.visitLens(actor,true);
  }
  watchPerson(id){
    const u=this.ui, account=accountFor(u.sim.s,id);
    if(!account || !this.available() || !u.careEnabled())return;
    const cancel=this.watch===account;
    u.requestSpeed(0);
    this.watch=cancel?false:account;
    u.closeModal();
    u.setTab(null);
    u.select(null);
    u.toast(cancel?'Visit watch off':'Choose a speed. Pause for '+account.name+' at this property.');
  }
  hasFollow(){
    const s=this.ui.sim.s;
    return Object.values(s.leases).some(l=>accountFor(s,l.id)?.bookmark);
  }
  wantsVisit(){
    return ['visit','follow'].includes(this.run?.target);
  }
  stop(reason){
    this.menu=false;
    this.result=null;
    if(!this.run)return;
    const {sim,start}=this.run;
    this.run=null;
    this.ui.g.acc=0;
    this.ui.notePause(0);
    if(reason){
      this.result=reason+' · '+(sim.s.t-start)+' min';
      if(this.ui.popupBlocks?.size)this.ui.toast(this.result);
    }
  }
  blocked(){
    const u=this.ui;
    if(!this.available())
      return 'Available in Business sandbox.';
    if(u.title||u.modalOpen()||u.popupBlocks?.size||u.tab||u.tool||u.sel||u.moving||u.hub||
       u.reserveWait?.active||u.reserveWait?.pending||u.g.showcase?.photo||u.g.saveStartup||
       u.acquisitionReview||u.creditReview||u.termLoanReview||u.transferReview||u.developmentFundingReview)
      return 'Finish or close the current activity or review.';
    if(this.wantsVisit() && (!u.careEnabled()||u.moveQuiet===u.sim.day))return 'Moving offers are off or quiet today.';
    return '';
  }
  available(){
    const u=this.ui,s=u.sim.s;
    return (s.sb?.kind==='business'||this.portfolioDesk()) && !s.scenario && !s.lesson && !s.tut?.on &&
      !u.g.designer?.active && u.g.company?.props.every(p=>p.sim && !p.sim.s.scenario);
  }
  toggle(){
    if(this.run || this.menu)return this.stop('Stopped');
    const why=this.blocked();
    if(why)return this.ui.toast(why);
    this.ui.requestSpeed(0);
    this.menu=true;
    this.paint();
  }
  background(p){
    if(!this.run)return;
    const issue=this.guard.problem(p.sim,p.sim.events);
    if(issue?.startsWith('Uncovered'))this.queue=p.sim;
    if(issue || p.sim.events.some(e=>e.type==='complete'))
      this.stop(p.name+' · '+(issue||'Construction complete'));
  }
  start(target='visit'){
    this.menu=false;
    if(this.run)return this.stop('Stopped');
    const u=this.ui,sim=u.sim;
    const why=this.blocked();
    if(why)return u.toast(why);
    u.requestSpeed(0);
    if(sim.s.speed!==0)return;
    u.g.acc=0;
    if(target==='watch'){
      this.watch=!this.watch;
      return u.toast(this.watch?'Choose a speed. Play will pause at the next available moving visit.':'Visit watch off');
    }
    this.watch=false;
    const start=sim.s.t;
    const limit=target==='morning' ? (420-start%1440+1440)%1440 :
      ['week','follow'].includes(target) ? 7*1440 : 1440;
    this.queue=null;
    this.run={sim,start,target,limit};
    for(const p of u.g.company.props)if(p.sim!==sim)this.background(p);
    this.check([]);
  }
  check(events){
    if(this.watch&&!this.run){
      if(this.watch.rental)return this.checkReturn();
      const u=this.ui,s=u.sim.s;
      if(s.speed<=0||this.blocked()||!u.careEnabled()||u.moveQuiet===u.sim.day||s.convos.length)return;
      const person=this.watch===true?null:this.watch;
      if(person&&!person.leaseIds.some(id=>accountFor(s,id)===person)){
        this.watch=false;
        return u.toast('Visit watch ended · rental closed');
      }
      const q=movingOffers(u.sim).find(v=>!this.declined(v)&&(!person||accountFor(s,v.lease)===person));
      if(!q)return;
      this.watch=false;
      u.requestSpeed(0);
      u.g.acc=0;
      s.peopleIntro=true;
      u.renderFeed(true);
      return moveAction(u,'list',q.key);
    }
    if(!this.run)return;
    const u=this.ui,{sim,start,target,limit}=this.run;
    if(sim!==u.sim||sim.s.speed!==0)return this.stop('Clock or property changed');
    const problem=this.guard.problem(sim,events)||this.blocked();
    if(problem?.startsWith('Uncovered'))this.queue=sim;
    if(problem)return this.stop(problem.startsWith('Uncovered')?(sim.hour<8?'Use 1× until 8 AM or assign work in Operate':'Review unassigned work in Operate'):problem);
    if(events.some(e=>e.type==='complete'))return this.stop('Construction complete · review the site');
    if(!this.wantsVisit()){
      if(sim.s.t-start>=limit)this.stop(target==='morning'?'7 AM · paused':'One week elapsed · paused');
      return;
    }
    if(target==='follow' && !this.hasFollow())return this.stop('No followed tenants here. Follow a tenant in Business.');
    const offers=movingOffers(sim);
    const ids=new Set(offers.map(q=>q.key.split('-')[0]));
    if(ids.has(u.passedVisit))this.passed.add(u.passedVisit);
    for(const id of this.passed)if(!ids.has(id))this.passed.delete(id);
    const next=offers.find(q=>!this.declined(q) && (target!=='follow'||accountFor(sim.s,q.lease)?.bookmark));
    if(next){
      this.stop();
      sim.s.peopleIntro=true;
      moveAction(u,'list',next.key,sim.s.t-start);
    }else if(sim.s.t-start>=limit)this.stop(target==='follow'?'No moving request from a followed tenant this week':'One day elapsed without a new moving request');
  }
  batch(step){
    if(!this.run)return;
    this.check([]);
    const end=performance.now()+6;
    for(let i=0;i<240&&this.run;i++){
      const t=this.run.sim.s.t;
      step();
      if(this.run&&this.run.sim.s.t===t)this.stop('Time held');
      if(performance.now()>=end)break;
    }
  }
  // A purchased facility may not carry the originating sandbox options.
  // Borrow only eligibility, never the starting property's demand or costs.
  portfolioDesk(){
    const u=this.ui,C=u.g.company,s=u.sim.s;
    return !!(C?.props.length>1 && s.mode==='sandbox' && !s.creative &&
      !s.lesson && !s.tut?.on && !u.g.designer?.active &&
      C.props.some(p=>p.sim?.s.sb?.kind==='business') &&
      C.props.every(p=>{
        const site=p.sim?.s;
        return site?.mode==='sandbox' && !site.creative && !site.scenario &&
          !site.tut?.on && !site.lesson && site.t===s.t;
      }));
  }
  paint(){
    const u=this.ui,box=u.$('rhythm'),button=u.$('timeToggle');
    const advance=this.available();
    if(button.hidden !== !advance)button.hidden=!advance;
    box.hidden=!!(u.title||u.modalOpen()||u.tab||u.tool||u.sel||u.hub||u.popupBlocks?.size||
      u.g.showcase?.photo||u.reserveWait?.active||u.reserveWait?.pending||(!advance&&!this.portfolioDesk()));
    if(box.hidden){this.menu=false;u.paintDesk?.(true);return;}
    if(!advance){
      this.menu=false;
      for(const id of ['timeChoices','timeReview','timeResult'])u.$(id).hidden=true;
      u.paintDesk?.(false);
      return;
    }
    const result=u.$('timeResult');
    result.hidden=!this.result || this.menu || !!this.run || u.sim.s.speed!==0;
    if(!result.hidden && result.textContent!==this.result)result.textContent=this.result;
    const review=u.$('timeReview');
    review.hidden=result.hidden;
    const reviewLabel=this.queue?'View work':'Review shift';
    if(review.textContent!==reviewLabel)review.textContent=reviewLabel;
    const action=this.queue?'stoppedWork':'shiftReview';
    if(review.dataset&&review.dataset.a!==action)review.dataset.a=action;
    const choices=u.$('timeChoices');
    choices.hidden=!this.menu;
    u.paintDesk?.(this.menu||!!this.run||!result.hidden);
    if(this.menu){
      choices.querySelector('[data-v=visit]').disabled=!u.careEnabled()||u.moveQuiet===u.sim.day;
      const watch=choices.querySelector('[data-v=watch]');
      watch.disabled=!this.watch&&choices.querySelector('[data-v=visit]').disabled;
      const text=this.watch?'Cancel visit watch'+(this.watch.name?' · '+this.watch.name:''):'Pause at next moving visit during play';
      if(watch.textContent!==text)watch.textContent=text;
      const followed=choices.querySelector('[data-v=follow]');
      followed.disabled=choices.querySelector('[data-v=visit]').disabled||!this.hasFollow();
      const label=this.hasFollow()?'Followed tenants · up to 7 days':'Follow tenants in Business first';
      if(followed.textContent!==label)followed.textContent=label;
      choices.querySelector('[data-v=morning]').disabled=u.sim.hour>=7 && u.sim.hour<18;
    }
    const label=this.run?'Stop · '+(u.sim.s.t-this.run.start)+' / '+this.run.limit+' min':
      this.menu?'Close · stay paused':this.watch?'Watching · Advance':'Advance';
    if(button.textContent!==label)button.textContent=label;
    const expanded=String(!!this.menu);
    if(button.getAttribute?.('aria-expanded')!==expanded)button.setAttribute('aria-expanded',expanded);
  }
}
