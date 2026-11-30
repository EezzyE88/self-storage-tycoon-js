import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {stock,replacement} from './fixture.mjs';
import {curBeat,tutorialTick,lessonTick} from '../../js/tutorial.js';
import {authoredPlacement} from '../../js/blueprint.js';
function play(create, seed) {
  const sim = create('maple',seed), s = sim.s;
  const ui = { tab: null, cat: 'site', tool: null, plan: null, sel: null, climate: false, rend: { view: 'ext', overlay: null }, tutLooked: false };
  const tt = () => tutorialTick(sim);
  const tick = (n = 1) => { for (let i = 0; i < n; i++) { sim.step(); tt(); lessonTick(sim); sim.events.length = 0;  } };
  const until = (fn, max = 1440 * 8) => { let i = 0; while (!fn() && i < max) { tick(); i++; } assert.ok(fn(), 'reached state, currently '+curBeat(sim)?.id+' on day '+sim.day+' '+JSON.stringify(sim.objs('elevator').map(e=>[e.x,e.y]))+' '+JSON.stringify(sim.objs('unit').filter(u=>u.f).map(u=>[u.x,u.y,u.dir,u.missing]))); };
  const d = (a) => { const r = sim.dispatch(a); tt(); return r; };
  const useGuide = (tool, f=0) => { const p=curBeat(sim).steps.find(st=>st.placement?.tool===tool&&st.placement.f===f)?.placement; assert(p,tool); const a=authoredPlacement(sim,{placement:p}); assert(a,tool+' has no valid suggestion'); const r=d({type:'build',...a}); assert(r.ok,tool+': '+r.msg); };
  const beat = (id) => until(() => { const b = curBeat(sim); return !b || b.id !== id; });
  tick(2); ui.tutLooked = true; d({ type: 'tutFlag', flag: 'welcome' }); tick();
  const u107 = s.objects[s.unitRoles.mapleTurnover]; d({ type: 'ownerMakeReady', unit: u107.id }); s.speed = 4; beat('makeready');
  beat('lease');
  d({ type: 'tutFlag', flag: 'businessOpened' }); tick(); d({ type: 'tutFlag', flag: 'moneyAck' }); tick();
  d({ type: 'tutFlag', flag: 'pricingSeen' }); tick(); d({ type: 'tutFlag', flag: 'pricingAck' }); tick(); beat('pricing');
  d({ type: 'tutFlag', flag: 'actI_break' }); tick(); beat('actI_break');
  useGuide('du10x10');
  until(() => !!s.milestones.first_expansion); beat('expand');
  tick(2); const L = sim.objs('light').find((l) => (s.lc01 ? l.x === 21 && l.y === 5 : l.x === 20 && l.y === 8)); const t = s.tasks.find((x) => x.obj === L.id); d({ type: 'ownerTask', task: t.id }); beat('repair');
  d({ type: 'hire', role: 'porter' }); beat('hire');
  // Act II break: Continue, then answer any owner reviews it released (first choice), still paused, until Act III.
  const brk = (id) => { d({ type: 'tutFlag', flag: id }); for (let i = 0; i < 20 && curBeat(sim)?.id === id; i++) { const c = s.convos.find((x) => x.released); if (c) d({ type: 'convo', id: c.id, i: 0 }); tt(); } };
  brk('actII_break'); assert.equal(curBeat(sim).id, 'interior_customer');
  // Act III (campaign Unit 6, same guided actions as tact3's integrated path), with the game's own cash.
  const hall = () => sim.objs('light').find((l) => (s.lc01 ? l.x === 21 && l.y === 5 : l.x === 20 && l.y === 8));
  d({ type: 'tutFlag', flag: 'corralInspected' }); s.speed = 4; beat('interior_customer');
  until(() => s.thoughts.some((x) => x.kind === 'bad' && x.text === 'The hallway is dark.')); d({ type: 'tutFlag', flag: 'feedbackAck' }); beat('feedback');
  d({ type: 'tutFlag', flag: 'securityOverlaySeen' }); d({ type: 'ownerTask', task: s.tasks.find((x) => x.obj === hall().id && x.type !== 'makeready').id });
  until(() => sim.works(hall())); assert.equal(d({ type: 'build', tool: 'camera', a: s.lc01 ? {x:21,y:12} : {x:22,y:14}, b: s.lc01 ? {x:21,y:12} : {x:22,y:14}, f: 0 }).ok, true); beat('overlays');
  d({ type: 'tutFlag', flag: 'climateDemandAck' });
  for(const tool of ['hvac','light','iu5x5']) { useGuide(tool); until(()=>!s.orders.some(o=>o.st==='construction')); }
  beat('climate'); brk('actIII_break');
  // Act IV Beat 13 (campaign Unit 7a, as tact4): structure-only Go Vertical with the game's own cash (waiting for rent if
  // the quote does not fit yet), then one F2 hallway, light and Interior 5x10 through the normal build actions.
  assert.equal(curBeat(sim).id, 'vertical');
  const sh = sim.objs('shell')[0], q = () => sim.verticalPlan(sh.id, { fitout: false }), idle = () => !s.orders.some((o) => o.st === 'construction');
  s.speed = 4; until(() => s.cash >= q().cost + 600, 1440 * 120);
  assert.equal(d({ type: 'verticalUpgrade', shell: sh.id, fitout: false, stairs: false, stamp: q().stamp }).ok, true); until(idle, 1440 * 8);
  if(s.lc01 && process.env.LC01_MAPLE_CHECKPOINT)writeFileSync(process.env.LC01_MAPLE_CHECKPOINT,JSON.stringify(s));
  for(const tool of ['hall','light','iu5x10']) { useGuide(tool,1); until(idle); } beat('vertical');
  // Act IV Beat 14 (campaign Unit 7b, as tact4b): one real returned payment, then the collections lesson's Got it.
  assert.equal(curBeat(sim).id, 'collections'); until(() => s.tut.flags.act4Account != null, 1440 * 40);
  d({ type: 'tutFlag', flag: 'act4Seen' }); d({ type: 'tutFlag', flag: 'collAck' }); beat('collections');
  // Act IV Beat 15 (campaign Unit 7c, as tact4c): review the financing (inspection only), continue without borrowing; Act IV break.
  assert.equal(curBeat(sim).id, 'financing'); d({ type: 'tutFlag', flag: 'finSeen' }); d({ type: 'tutFlag', flag: 'finAck' }); beat('financing');
  brk('actIV_break');
  assert.equal(curBeat(sim).id, 'grad');
  d({ type: 'tutFlag', flag: 'grad' }); tick(2);
  assert(s.tut.done); return {day:sim.day,cash:s.cash,units:sim.occupancy().n,upper:sim.objs('unit').filter(u=>u.f>0&&u.cstate==='operating').length};
}
for(const seed of [20261101,20260929])for(const create of [stock,replacement]){
 try { console.log(JSON.stringify({seed,layout:create.name,...play(create,seed)})); }
 catch(error) {console.log(JSON.stringify({seed,layout:create.name,error:error.message}));process.exitCode=1;}
}
