// Isolated LC-01 project bindings. The kit already charges its published
// price and waits its published duration. Prepare the completed state on a
// disposable Sim, so an invalid placement cannot leave a partial project.
const site = (tool,x,y,xx=x,yy=y,options={}) => ({type:'build',tool,f:0,a:{x,y},b:{x:xx,y:yy},...options});
export const lc01Projects = {
  ratereset: {bays: [site('aisle',4,16,6,19),site('du10x20',5,8,5,15,{axis:'y',rotation:1})]},
  chainnextdoor: {security: [
    site('camera',24,5),site('camera',31,12),site('camera',33,17),site('camera',17,9),
    site('light',23,8),site('light',34,8),site('light',37,17),site('light',28,18),
  ]},
};
export function finishLC01Project(sim,id) {
  const actions=lc01Projects[sim.s.lc01]?.[id];
  if(!actions)return null;
  const copy=new sim.constructor(structuredClone(sim.s));
  let spent=0;
  for(const action of actions){
    const plan=copy.plan(action);
    if(plan.status==='invalid')return {ok:false,msg:plan.reasons[0]};
    copy.s.cash+=plan.cost;
    const result=copy.dispatch(action);
    if(!result.ok)return result;
    copy.completeOrder(copy.s.orders.find(o=>o.id===result.order));
    spent+=plan.cost;
  }
  if(id==='bays'){
    const units=copy.objs('unit').filter(o=>o.size==='10x20');
    const expected=sim.objs('unit').filter(o=>o.size==='10x20').length+4;
    copy.act_commission({all:true});
    if(units.length!==expected||units.some(u=>u.cstate!=='operating'||u.blocked))return {ok:false,msg:'The new boat bays have no operating access'};
  }
  for(const k of ['objects','ground','hall','unitNumbering','orders','nextId','milestones'])sim.s[k]=copy.s[k];
  sim.markDirty();sim.rebuild();
  if(id==='security')sim.s.exp.security=Math.min(1,sim.s.exp.security+.08);
  return {ok:true,spent};
}
