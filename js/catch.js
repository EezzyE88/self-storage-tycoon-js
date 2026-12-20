// Session-only experiment. A held clock permits exactly one audited minute at a time.
import {ReserveWait} from './reservewait.js';
import {movingOffers} from './moving.js';
import {moveAction} from './movingview.js';

export class CatchDecision {
  constructor(ui){
    this.ui=ui;
    this.guard=new ReserveWait();
    this.passed=new Set();
  }
  stop(reason){
    if(!this.run)return;
    const {sim,start}=this.run;
    this.run=null;
    this.ui.g.acc=0;
    this.ui.notePause(0);
    if(reason)this.ui.toast(reason+' · '+(sim.s.t-start)+' min');
  }
  blocked(){
    const u=this.ui,s=u.sim.s;
    if(u.g.company?.props.length!==1 || s.sb?.kind!=='business'||s.sb.start!=='starter'||s.scenario||u.g.designer?.active)
      return 'Use a single Business Starter property.';
    if(u.title||u.modalOpen()||u.popupBlocks?.size||u.tab||u.tool||u.sel||u.moving||u.hub||
       u.reserveWait?.active||u.reserveWait?.pending||u.g.showcase?.photo||u.g.saveStartup||
       u.acquisitionReview||u.creditReview||u.termLoanReview||u.transferReview||u.developmentFundingReview)
      return 'Finish or close the current activity or review.';
    if(!u.careEnabled()||u.moveQuiet===u.sim.day)return 'Moving offers are off or quiet today.';
    return '';
  }
  start(){
    if(this.run)return this.stop('Stopped');
    const u=this.ui,sim=u.sim;
    const why=this.blocked();
    if(why)return u.toast(why);
    u.requestSpeed(0);
    if(sim.s.speed!==0)return;
    u.g.acc=0;
    this.run={sim,start:sim.s.t};
    this.check([]);
  }
  check(events){
    if(!this.run)return;
    const u=this.ui,{sim,start}=this.run;
    if(sim!==u.sim||sim.s.speed!==0)return this.stop('Clock or property changed');
    const problem=this.guard.problem(sim,events)||this.blocked();
    if(problem)return this.stop(problem.startsWith('Uncovered')?(sim.hour<8?'Use 1× until 8 AM or assign work in Operate':'Review unassigned work in Operate'):problem);
    const offers=movingOffers(sim);
    const ids=new Set(offers.map(q=>q.key.split('-')[0]));
    if(ids.has(u.passedVisit))this.passed.add(u.passedVisit);
    for(const id of this.passed)if(!ids.has(id))this.passed.delete(id);
    const next=offers.find(q=>!this.passed.has(q.key.split('-')[0]));
    if(next){
      this.stop();
      sim.s.peopleIntro=true;
      moveAction(u,'list',next.key,sim.s.t-start);
    }else if(sim.s.t-start>=1440)this.stop('One day elapsed without a new moving request');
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
  paint(){
    const u=this.ui,b=u.$('catchDecision');
    b.hidden=!!(u.title||u.modalOpen()||u.tab||u.tool||u.sel||u.hub||u.popupBlocks?.size||u.g.showcase?.photo||u.sim.s.sb?.start!=='starter');
    const label=this.run?'Stop · '+(u.sim.s.t-this.run.start)+' / 1440 min':'Moving help · Advance ≤ 1 day';
    if(b.textContent!==label)b.textContent=label;
  }
}
