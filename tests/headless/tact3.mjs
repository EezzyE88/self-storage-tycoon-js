// Campaign Unit 6: Act III "Improve" (beats 9-12), Act III break and D4 migration.
// Focus: real interior visit + complaint, feedback/satisfaction, Security overlay on->off,
// security fail-forward, climate demand/HVAC/units fail-forward, save/reload semantics,
// lesson registry, tool unlocks and migration from the pre-Act-III graduation.
import assert from 'node:assert/strict';
import { makeMaple } from '../../js/maple.js';
import { Sim } from '../../js/sim.js';
import { TOOLS } from '../../js/data.js';
import { UI } from '../../js/ui.js';
import { BEATS, LESSONS, beatIndex, beatHeader, beatGroup, beatOwnsRequest, curBeat, stepState, syncTutBeat, tutorialTick, toolUnlocked } from '../../js/tutorial.js';

globalThis.innerWidth = 390; globalThis.innerHeight = 844;
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('PASS', name); };
const clone = (x) => JSON.parse(JSON.stringify(x));
const ui = (o={}) => ({tab:null,sel:null,tool:null,plan:null,sectionChoice:null,rend:{view:'ext',overlay:null},...o});
const setBeat = (sim,id,{enter=false}={}) => { const i=beatIndex(id); sim.s.tut.beat=i; sim.s.tut.beatId=id; sim.s.tut.beatAt=i; sim.s.tut.entered=enter; sim.s.tut.enteredAt=sim.s.t; return i; };
const runUntil = (sim, fn, max=5000) => { for(let i=0;i<max&&!fn();i++){sim.step();tutorialTick(sim);} assert.ok(fn(),'expected state reached'); };
const dark = (sim) => sim.s.thoughts.some((t)=>t.kind==='bad'&&t.text==='The hallway is dark.');
const hallLight = (sim) => sim.objs('light').find((l)=>l.x===20&&l.y===8);
const failHall = (sim) => { const L=hallLight(sim); if(sim.works(L)){sim.wear(L,Math.max(0,L.cond-0.19));sim.ensureRepairTask(L);} return L; };
const ACT3=['interior_customer','feedback','overlays','climate'];

test('Act III is beats 9-12 under Improve, then a paused Act III break and graduation',()=>{
  assert.deepEqual(BEATS.map(b=>b.id),['welcome','makeready','lease','money','pricing','actI_break','expand','repair','hire','actII_break',...ACT3,'actIII_break','vertical','collections','financing','actIV_break','grad']); // Act IV Beats 13-14 since campaign Unit 7a/7b (tact4, tact4b)
  for(const id of [...ACT3,'actIII_break']){const b=BEATS[beatIndex(id)];assert.equal(b.act,'III');assert.equal(b.chapter,'Improve'); if(ACT3.includes(id)) assert.equal('focus' in b,false,`${id} must not move the camera automatically`);}
  assert.deepEqual(ACT3.map(id=>beatHeader(beatIndex(id))),[9,10,11,12].map(n=>`Act III · Improve · Beat ${n}`));
  assert.equal(beatHeader(beatIndex('actIII_break')),'Act III · Improve · Chapter break');
  assert.deepEqual([...new Set(BEATS.map(beatGroup))],['Act I · Take Over','Act II · Stabilize','Act III · Improve','Act IV · Grow', 'Act V · Graduate']); // Act IV since campaign Unit 7a (tact4)
  const brk=BEATS[beatIndex('actIII_break')]; assert.equal(brk.pause,true); assert.equal(brk.brk,true); assert.match(brk.why,/feedback records real events/); assert.match(brk.why,/overlays turn hidden systems into visible evidence/);
});

test('D4: active pre-Act-III graduation saves resume from the Act II break; graduated saves stay graduated',()=>{
  const sim=makeMaple(11),t=sim.s.tut; t.beat=10;t.beatId='grad';t.beatAt=10;t.entered=true;syncTutBeat(t,sim.s);assert.equal(t.beatId,'actII_break');assert.equal(t.beat,beatIndex('actII_break'));assert.equal(t.entered,false);
  const legacy=makeMaple(12),lt=legacy.s.tut;delete lt.beatId;delete lt.beatAt;lt.beat=7;lt.entered=true;syncTutBeat(lt);assert.equal(lt.beatId,'actII_break');assert.equal(lt.beat,beatIndex('actII_break'));
  const done=makeMaple(13);done.s.tut={...done.s.tut,on:false,done:true,beat:10,beatId:'grad',beatAt:10};syncTutBeat(done.s.tut,done.s);assert.equal(done.s.tut.beatId,'grad');assert.equal(done.s.tut.done,true);
});

test('Beat 9 reuses the real interior route and a normal big-access visit completes the cart-trip evidence',()=>{
  const sim=makeMaple(21);setBeat(sim,'interior_customer');sim.s.speed=4;tutorialTick(sim);const b=curBeat(sim);assert.match(b.why,/vehicle → loading stall → cart/);assert.ok(sim.s.visits.some(v=>v.kind==='bigaccess'),'authored normal visit');
  sim.dispatch({type:'tutFlag',flag:'corralInspected'});runUntil(sim,()=>!!sim.s.milestones.first_cart_trip,3000);
  runUntil(sim,()=>curBeat(sim).id!=='interior_customer',3000);const ff=makeMaple(22);setBeat(ff,'interior_customer',{enter:true});ff.s.tut.flags.corralInspected=true;ff.s.milestones.first_cart_trip=1;assert.equal(BEATS[beatIndex('interior_customer')].check(ff),false,'an earlier cart trip is not this visitor: the part no longer ends on one tap');
});

test('Beat 10 creates no fake complaint: the normal visitor path deterministically records the authored dark-hall condition, then feedback requires reading it',()=>{
  const sim=makeMaple(31);setBeat(sim,'feedback');sim.s.speed=4;tutorialTick(sim);assert.ok(hallLight(sim).cond<0.2,'authored light condition crosses the normal fault threshold');assert.equal(dark(sim),false,'no complaint fabricated at enter');
  runUntil(sim,()=>dark(sim),2500);assert.equal(dark(sim),true);const b=curBeat(sim);assert.equal(b.id,'feedback');assert.equal(stepState(sim,ui()).cur,1,'after complaint, navigate to Operate');assert.equal(stepState(sim,ui({tab:'feedback'})).cur,3,'real feedback sheet reaches read step');
  assert.match(b.steps[3].d,/[0-9]+%<\/b> satisfaction/,'card uses live tenant satisfaction');sim.dispatch({type:'tutFlag',flag:'feedbackAck'});assert.equal(BEATS[beatIndex('feedback')].check(sim),true);
});

test('Beat 11 requires Security overlay on, explicit acknowledgement, then off before improvement; secrisk is lesson-owned',()=>{
  const sim=makeMaple(41);failHall(sim);setBeat(sim,'overlays',{enter:true});const b=BEATS[beatIndex('overlays')];
  assert.equal(stepState(sim,ui({tab:'operate'})).cur,1);assert.equal(stepState(sim,ui({tab:'operate',sheetTall:true,rend:{view:'ext',overlay:'security'}})).cur,2,'the expanded Operate panel is collapsed with Back to map before inspecting the coverage map');assert.match(b.steps[2].sel,/sheetGrow/,'step 2 is Back to map');assert.match(b.steps[3].t,/Inspect the coverage map/);assert.equal(b.buttonWhen(sim,ui({tab:'operate',sheetTall:true,rend:{view:'ext',overlay:'security'}})),false,'Got it waits until the map is visible');assert.equal(stepState(sim,ui({tab:'operate',rend:{view:'ext',overlay:'security'}})).cur,3);assert.equal(b.buttonWhen(sim,ui({tab:'operate',rend:{view:'ext',overlay:'security'}})),true);
  sim.dispatch({type:'tutFlag',flag:'securityOverlaySeen'});assert.equal(stepState(sim,ui({tab:'operate',rend:{view:'ext',overlay:'security'}})).cur,5,'straight to the reported light: the marks stay on, nothing is switched off and on again');assert.equal(stepState(sim,ui({tab:'operate',rend:{view:'ext',overlay:null}})).cur,5,'and turning them off early is harmless');assert.equal(stepState(sim,ui({tab:'operate',sheetTall:true,rend:{view:'ext',overlay:'security'}})).cur,4,'an expanded Operate panel is collapsed first');assert.equal(b.steps.filter(x=>/overlay off|overlay back on/.test(x.t)).length,0);
  assert.equal(beatOwnsRequest(sim,{key:'secrisk'}),true);assert.equal(beatOwnsRequest(sim,{key:'other'}),false);
  assert.equal(toolUnlocked(sim,'camera'),true);assert.equal(toolUnlocked(sim,'hvac'),false);
});

test('Beat 11 repairs the reported hallway first; an earlier player-built light/camera avoids a duplicate coverage build but never skips overlay diagnosis',()=>{
  const sim=makeMaple(42);setBeat(sim,'overlays',{enter:true});const L=hallLight(sim);sim.wear(L,Math.max(0,L.cond-0.19));sim.ensureRepairTask(L);sim.s.tut.built=[{tool:'camera',f:0,id:999}];
  assert.equal(stepState(sim,ui({tab:'operate'})).cur,1,'prebuilt camera does not skip diagnosis');sim.s.tut.flags.securityOverlaySeen=true;assert.equal(stepState(sim,ui({tab:'operate',rend:{view:'ext',overlay:null}})).cur,5,'the failed hallway still has to be repaired');
  const t=sim.s.tasks.find(x=>x.obj===L.id&&x.type!=='makeready');assert.equal(sim.dispatch({type:'ownerTask',task:t.id}).ok,true);sim.s.speed=4;runUntil(sim,()=>sim.works(L),1200);
  assert.equal(curBeat(sim).id,'climate','prebuilt coverage skips a duplicate build after the real complaint is fixed');assert.equal(BEATS[beatIndex('overlays')].check(sim),true,'repaired hall plus prior completed coverage satisfies the beat');
});

test('Reload mid-overlay never leaves progress stuck: the coach asks to turn Security on again unless the inspection acknowledgement was saved',()=>{
  const sim=makeMaple(43);failHall(sim);setBeat(sim,'overlays',{enter:true});const restored=new Sim(clone(sim.s));
  assert.equal(stepState(restored,ui({tab:'operate',rend:{view:'ext',overlay:null}})).cur,1,'transient overlay is off after reload, so turn-on step returns');const rb=BEATS[beatIndex('overlays')],tall=ui({tab:'operate',sheetTall:true,rend:{view:'ext',overlay:'security'}});assert.equal(stepState(restored,tall).cur,2,'after reload, Security on again in the expanded panel stops at Back to map');assert.equal(rb.buttonWhen(restored,tall),false,'after reload, Got it waits for the map');
  restored.s.tut.flags.securityOverlaySeen=true;assert.equal(stepState(restored,ui({tab:'operate',rend:{view:'ext',overlay:null}})).cur,5,'saved acknowledgement resumes at the repair');
});

test('Beat 12 tells the truth about climate demand and unlocks HVAC/interior only when the climate beat begins',()=>{
  const sim=makeMaple(51);setBeat(sim,'overlays',{enter:true});assert.equal(toolUnlocked(sim,'hvac'),false);assert.equal(toolUnlocked(sim,'iu5x5'),false);
  setBeat(sim,'climate',{enter:true});assert.equal(toolUnlocked(sim,'hvac'),true);assert.equal(toolUnlocked(sim,'iu5x5'),true);const b=curBeat(sim);assert.match(b.steps[0].d,/Some shoppers specifically ask for climate control/);assert.doesNotMatch(b.steps[0].d,/shopper[s]? left/);
  sim.s.mkt.lostLog.push({d:sim.day,r:'noClimate',sz:'5x10',climate:true});const live=curBeat(sim);assert.match(live.steps[0].d,/1<\/b> shopper left in the last 14 days/);
});

test('Beat 12 real build path can add HVAC, west-corridor light and climate units, then open them automatically',()=>{
  const sim=makeMaple(52),s=sim.s;s.cash=1e6;setBeat(sim,'climate');tutorialTick(sim);sim.dispatch({type:'tutFlag',flag:'climateDemandAck'});
  for(const a of [{tool:'hvac',a:{x:14,y:8},b:{x:14,y:8},f:0},{tool:'light',a:{x:17,y:8},b:{x:17,y:8},f:0},{tool:'iu5x5',a:{x:16,y:5},b:{x:16,y:11},f:0,axis:'y',climate:true}]){const p=sim.plan(a);assert.notEqual(p.status,'invalid',`${a.tool} plan valid/incomplete`);assert.equal(sim.dispatch({type:'build',...a}).ok,true);}
  s.speed=4;runUntil(sim,()=>!!s.milestones.first_climate,4000);assert.ok(sim.objs('hvac').some(o=>o.cstate==='operating'));assert.ok(sim.objs('unit').some(u=>u.env==='climate'&&u.cstate==='operating'));assert.notEqual(curBeat(sim)?.id,'climate');
});

test('Beat 12 fail-forwards pre-existing HVAC and climate units instead of demanding duplicates',()=>{
  const sim=makeMaple(53),s=sim.s;setBeat(sim,'climate',{enter:true});
  s.objects[s.nextId]={id:s.nextId++,type:'hvac',x:14,y:8,f:0,cstate:'operating',cond:1};
  s.objects[s.nextId]={id:s.nextId++,type:'unit',access:'interior',env:'climate',size:'5x5',x:16,y:5,w:1,h:1,dir:[1,0],f:0,cstate:'operating',commercial:'ready',lease:null,cond:1};
  s.tut.flags.climateDemandAck=true;sim.markDirty();sim.rebuild();const st=stepState(sim,ui({tab:'build'}));assert.ok(st.cur>=7,'HVAC build steps skipped when present');assert.equal(BEATS[beatIndex('climate')].check(sim),true,'existing operating climate unit completes Beat 12');
});

test('Campaign completion records interior/quality/climate lessons as truly completed; legacy graduates are not rewritten',()=>{
  const mark=(id,setup)=>{const sim=makeMaple(61+beatIndex(id));setBeat(sim,id,{enter:true});setup(sim);tutorialTick(sim);return sim;};
  const a=mark('interior_customer',sim=>{sim.s.tut.flags.corralInspected=true;sim.s.milestones.first_cart_trip=1;});assert.ok(a.s.lessonsDone?.interior);
  const b=mark('overlays',sim=>{sim.s.tut.flags.securityOverlaySeen=true;sim.s.tut.built=[{tool:'camera',f:0,id:999}];});assert.ok(b.s.lessonsDone?.quality);
  const c=mark('climate',sim=>{sim.s.milestones.first_climate=1;});assert.ok(c.s.lessonsDone?.climate);
  const legacy=makeMaple(70);legacy.s.tut.on=false;legacy.s.tut.done=true;legacy.s.lessonsDone={};assert.deepEqual(legacy.s.lessonsDone,{},'graduated legacy save keeps optional lessons');
  assert.ok(LESSONS.find(l=>l.id==='interior')&&LESSONS.find(l=>l.id==='quality')&&LESSONS.find(l=>l.id==='climate'));
});

test('Reload during the climate build preserves orders and resumes the climate beat without fabricating completion',()=>{
  const sim=makeMaple(71),s=sim.s;s.cash=1e6;setBeat(sim,'climate');tutorialTick(sim);sim.dispatch({type:'tutFlag',flag:'climateDemandAck'});assert.equal(sim.dispatch({type:'build',tool:'hvac',a:{x:14,y:8},b:{x:14,y:8},f:0}).ok,true);
  const restored=new Sim(clone(s));assert.equal(curBeat(restored).id,'climate');assert.ok(restored.s.orders.some(o=>o.tool==='hvac'&&o.st==='construction'));assert.equal(BEATS[beatIndex('climate')].check(restored),false);
});

// D1-D3 tutorial repairs (2026-11-03).
const title = (sim, u) => { const st = stepState(sim, u); return st.b.steps[st.cur].t.replace(/<[^>]+>/g, ''); };
test('D1 Beat 11: an open Build panel never completes "Improve one weak spot"; the camera/light build sequence does',()=>{
  const sim=makeMaple(81),s=sim.s;s.cash=1e6;setBeat(sim,'overlays',{enter:true});s.tut.flags.securityOverlaySeen=true;s.tut.built=[];
  assert.ok(sim.works(hallLight(sim)),'hall light works in this setup');
  assert.equal(title(sim,ui()),'Improve one weak spot: open Build','after the hallway repair the player goes straight to building');
  assert.equal(title(sim,ui({tab:'build',cat:'security',tool:'camera'})),'Place it on a weak spot and Confirm','an armed Camera fails forward: never sent back to Operate');
  assert.equal(title(sim,ui({tab:'operate',rend:{view:'ext',overlay:'security'}})),'Improve one weak spot: open Build','with the marks showing the step is the same');
  const on={view:'ext',overlay:'security'};
  assert.equal(title(sim,ui({tab:'build',rend:on})),'Choose Access & Security','Build open alone is navigation only');
  assert.notEqual(title(sim,ui({tab:'build',rend:on})),'Let the improvement finish');
  assert.equal(title(sim,ui({tab:'build',cat:'security',rend:on})),'Pick Camera or Light');
  assert.equal(title(sim,ui({tab:'build',cat:'security',tool:'camera'})),'Place it on a weak spot and Confirm');
  assert.equal(title(sim,ui({tab:'build',cat:'security',tool:'light'})),'Place it on a weak spot and Confirm','a Light works too');
  // The real coach (UI.resolveStep) must not tell the player to put the armed Camera/Light away during this sequence.
  const R=(tool)=>({sim,tool,tab:'build',timeLocked:()=>false,placementMismatch:UI.prototype.placementMismatch,stepPlacement:UI.prototype.stepPlacement,root:{}});
  for(const tool of ['camera','light']){const raw=BEATS[beatIndex('overlays')].steps[stepState(sim,ui({tab:'build',cat:'security',tool})).cur];const r=UI.prototype.resolveStep.call(R(tool),raw);
    assert.notEqual(r.redirect,'tool',`armed ${tool}: coach keeps the place step`);assert.equal(r.t,raw.t);}
  let a=null;for(let y=4;y<=16&&!a;y++)for(let x=16;x<=30&&!a;x++){const c={tool:'camera',a:{x,y},b:{x,y},f:0};if(sim.plan(c).status==='valid')a=c;}
  assert.ok(a,'a valid camera cell exists');assert.equal(sim.dispatch({type:'build',...a}).ok,true);
  assert.equal(title(sim,ui({tab:'build'})),'Let the improvement finish','ordered camera advances to the wait step');
  s.speed=4;runUntil(sim,()=>curBeat(sim)?.id!=='overlays',3000);assert.equal(curBeat(sim).id,'climate');
});
test('D2 every coached build category contains the tool it points at; Interior 5x5 is under Units in Act III and the climate lesson',()=>{
  let pairs=0;for(const b of [...BEATS,...LESSONS])for(let i=0;i+1<(b.steps||[]).length;i++){const c=/^\.cats \[data-v="(\w+)"\]$/.exec(b.steps[i].sel||''),t=/^\[data-a="tool"\]\[data-v="(\w+)"\]$/.exec(b.steps[i+1].sel||'');
    if(c&&t){pairs++;assert.equal(TOOLS[t[1]].cat,c[1],`${b.id}: ${t[1]} is not in category ${c[1]}`);}}
  assert.ok(pairs>=8,'category/tool pairs found');
  const sim=makeMaple(82);setBeat(sim,'climate',{enter:true});sim.s.tut.flags.climateDemandAck=true;sim.s.tut.act3Mark=sim.s.nextId;sim.s.tut.built=[{tool:'hvac',f:0,id:9001},{tool:'light',f:0,id:9002}];
  assert.equal(title(sim,ui({tab:'build',cat:'interior'})),'Choose Units for the Interior 5x5');assert.equal(title(sim,ui({tab:'build',cat:'units'})),'Pick Interior 5x5');
});
test('D3 "Turn Climate on" follows the placement review (where the toggle exists) and precedes Confirm, in Act III and the climate lesson',()=>{
  for(const b of [BEATS[beatIndex('climate')],LESSONS.find(l=>l.id==='climate')]){const ts=b.steps.map(st=>st.t.replace(/<[^>]+>/g,''));const k=ts.indexOf('Turn Climate on');
    assert.ok(k>0,b.id);assert.ok(b.steps[k-1].placement&&!b.steps[k-1].sel,`${b.id}: placement step before the toggle`);assert.equal(ts[k+1],'Tap Confirm',b.id);assert.equal(b.steps[k].placement.tool,'iu5x5');}
  const sim=makeMaple(83);setBeat(sim,'climate',{enter:true});sim.s.tut.flags.climateDemandAck=true;sim.s.tut.act3Mark=sim.s.nextId;sim.s.tut.built=[{tool:'hvac',f:0,id:9001},{tool:'light',f:0,id:9002}];
  const u=(o)=>ui({tab:'build',cat:'units',tool:'iu5x5',...o});
  assert.equal(title(sim,u()),'Build climate units along the west corridor','armed with no plan: place first');
  assert.equal(title(sim,u({plan:{status:'valid'}})),'Turn Climate on','review open, climate off: toggle now');
  assert.equal(title(sim,u({plan:{status:'valid'},climate:true})),'Tap Confirm');
});

// D5: a successful tutorial Confirm puts the finished tool away only when the coach's next step needs another category/tool.
const confirmUI=(sim,o={})=>{const u=Object.create(UI.prototype);const rend={view:'ext',overlay:null,setPreview(){},setSelection(){}};
  Object.assign(u,{g:{sim,rend,audio:{play(){}},autosavePaused(){}},title:false,sel:null,tab:'build',cat:null,tool:null,plan:null,planArgs:null,toasts:[],popupBlocks:new Set(),upgradeOptions:{},sheetTall:false,...o});
  for(const k of ['renderTut','renderSheet','renderActionBar','renderFeed','syncFloorUi','resumePopup','pauseForPopup','notePause','endRetrofit','replan'])u[k]=()=>{};
  u.sounds=[];u.toastsSeen=[];u.sfx=(k)=>u.sounds.push(k);u.toast=(m,kind)=>u.toastsSeen.push(kind||'info');
  u.root={classList:{remove(){},toggle(){}},querySelector:()=>null};u.$=()=>({querySelector:()=>null,firstChild:null});return u;};
const arm=(u,args)=>{u.tool=args.tool;u.cat=TOOLS[args.tool].cat;u.plan=u.sim.plan(args);u.plan.args=args;u.planArgs={a:args.a,b:args.b};return u.plan.status;};
const HVAC={tool:'hvac',a:{x:14,y:8},b:{x:14,y:8},f:0},LIGHT={tool:'light',a:{x:17,y:8},b:{x:17,y:8},f:0},IU={tool:'iu5x5',a:{x:16,y:5},b:{x:16,y:11},f:0,axis:'y',climate:true};
test('D5 Act III: Confirm puts HVAC and the corridor light away so Choose Access & Security / Choose Units show; the last climate build is put away too',()=>{
  const sim=makeMaple(91);sim.s.cash=1e6;setBeat(sim,'climate');tutorialTick(sim);sim.dispatch({type:'tutFlag',flag:'climateDemandAck'});sim.s.speed=0;
  const u=confirmUI(sim),pre=JSON.stringify({t:sim.s.t,speed:sim.s.speed,tut:sim.s.tut.beatId});
  assert.notEqual(arm(u,HVAC),'invalid');u.confirmPlan();assert.equal(u.tool,null,'HVAC put away after Confirm');assert.equal(u.plan,null);assert.equal(u.tab,'build','Build panel stays open');
  assert.equal(title(sim,u),'Choose Access & Security for the Light','category row is the next coached target (PX-02A: names the next item)');
  assert.notEqual(arm(u,LIGHT),'invalid');u.confirmPlan();assert.equal(u.tool,null,'light put away after Confirm');assert.equal(title(sim,u),'Choose Units for the Interior 5x5');
  assert.notEqual(arm(u,IU),'invalid');u.climate=true;u.confirmPlan();assert.equal(u.tool,null,'the coached row is placed: the tool is put away so a stray tap cannot buy a second one');
  assert.equal(JSON.stringify({t:sim.s.t,speed:sim.s.speed,tut:sim.s.tut.beatId}),pre,'manual Pause, clock and beat id untouched by Confirm');
  assert.deepEqual(u.sounds.filter(k=>k!=='click'),['confirm','confirm','confirm'],'each success plays confirm only, never refuse');assert.deepEqual(u.toastsSeen,['good','good','good'],'success toasts only');
  assert.deepEqual((sim.s.tut.built||[]).map(b=>b.tool),['hvac','light','iu5x5']);
});
test('D5 unchanged: failed Confirm keeps the tool and plan; overlays camera Confirm puts it away',()=>{
  const sim=makeMaple(92);sim.s.cash=1e6;setBeat(sim,'climate');tutorialTick(sim);sim.dispatch({type:'tutFlag',flag:'climateDemandAck'});
  const u=confirmUI(sim);let replanned=0;u.replan=()=>{replanned++;};const bad={tool:'hvac',a:{x:-1,y:-1},b:{x:-1,y:-1},f:0};arm(u,bad);const n=(sim.s.tut.built||[]).length;
  u.confirmPlan();assert.equal(u.tool,'hvac','failed Confirm keeps the tool');assert.deepEqual(u.sounds,['refuse'],'failed Confirm still refuses');assert.deepEqual(u.toastsSeen,['bad']);assert.equal(replanned,1,'failed Confirm replans as before');assert.equal((sim.s.tut.built||[]).length,n);
  const ov=makeMaple(93);ov.s.cash=1e6;setBeat(ov,'overlays',{enter:true});const L=hallLight(ov);ov.wear(L,Math.max(0,L.cond-0.19));ov.ensureRepairTask(L);ov.s.tut.flags.securityOverlaySeen=true;
  let a=null;for(let y=4;y<=16&&!a;y++)for(let x=16;x<=30&&!a;x++){const c={tool:'camera',a:{x,y},b:{x,y},f:0};if(ov.plan(c).status==='valid')a=c;}
  const v=confirmUI(ov);arm(v,a);v.confirmPlan();assert.equal(v.tool,null,'overlays: placed, so the camera is put away');
});
// Climate lesson: the same carryover as D5. After graduation the optional lesson's coach steps follow the same build sequence.
const lessonSim=(seed,id)=>{const sim=makeMaple(seed);sim.s.cash=1e6;sim.dispatch({type:'tutSkip'});assert.equal(sim.dispatch({type:'lesson',op:'start',id}).ok,true,'lesson starts');sim.poll();sim.s.speed=0;return sim;};
test('Climate lesson: Confirm puts HVAC and the corridor light away so Choose Access & Security / Choose Units show; the last climate build is put away too',()=>{
  const sim=lessonSim(94,'climate');const u=confirmUI(sim),pre=JSON.stringify({t:sim.s.t,speed:sim.s.speed,tut:sim.s.tut,lesson:sim.s.lesson.id});
  assert.equal(title(sim,u),'Choose Utilities','Build open: coach asks for Utilities');
  assert.notEqual(arm(u,HVAC),'invalid');u.confirmPlan();assert.equal(u.tool,null,'HVAC put away after Confirm');assert.equal(u.plan,null);assert.equal(u.tab,'build','Build panel stays open');
  assert.equal(title(sim,u),'Choose Access & Security for the Light','category row is the next coached target (PX-02A: names the next item)');
  assert.notEqual(arm(u,LIGHT),'invalid');u.confirmPlan();assert.equal(u.tool,null,'light put away after Confirm');assert.equal(title(sim,u),'Choose Units for the Interior 5x5');
  assert.notEqual(arm(u,IU),'invalid');u.climate=true;u.confirmPlan();assert.equal(u.tool,null,'the coached row is placed: the tool is put away so a stray tap cannot buy a second one');
  assert.equal(JSON.stringify({t:sim.s.t,speed:sim.s.speed,tut:sim.s.tut,lesson:sim.s.lesson.id}),pre,'manual Pause, clock, tutorial state and lesson untouched by Confirm');
  assert.deepEqual(u.sounds.filter(k=>k!=='click'),['confirm','confirm','confirm'],'each success plays confirm only, never refuse');assert.deepEqual(u.toastsSeen,['good','good','good'],'success toasts only');
  assert.deepEqual(sim.s.lesson.built.map(b=>b.tool),['hvac','light','iu5x5']);
});
test('Lessons unchanged: failed lesson Confirm keeps the tool; Coverage lesson camera Confirm keeps the tool (next step is the wait step)',()=>{
  const sim=lessonSim(96,'climate');const u=confirmUI(sim);let replanned=0;u.replan=()=>{replanned++;};arm(u,{tool:'hvac',a:{x:-1,y:-1},b:{x:-1,y:-1},f:0});
  u.confirmPlan();assert.equal(u.tool,'hvac','failed Confirm keeps the tool');assert.deepEqual(u.sounds,['refuse']);assert.equal(replanned,1);assert.equal(sim.s.lesson.built.length,0);
  const q=lessonSim(97,'quality');let a=null;for(let y=4;y<=16&&!a;y++)for(let x=16;x<=30&&!a;x++){const c={tool:'camera',a:{x,y},b:{x,y},f:0};if(q.plan(c).status==='valid')a=c;}
  const v=confirmUI(q);arm(v,a);v.confirmPlan();assert.equal(v.toastsSeen[0],'good');assert.equal(v.tool,null,'quality lesson: placed, so the camera is put away');
});
test('D5 unchanged: free-play repeat building keeps the tool armed after each Confirm',()=>{
  const sim=makeMaple(95);sim.s.cash=1e6;sim.dispatch({type:'tutSkip'});assert.equal(sim.s.tut.on,false);const u=confirmUI(sim);let ok=0;
  const n0=sim.objs('light').length;
  for(let y=2;y<sim.s.H-2&&ok<3;y+=3)for(let x=2;x<sim.s.W-2&&ok<3;x+=3){const args={tool:'light',a:{x,y},b:{x,y},f:0};if(sim.plan(args).status!=='valid')continue;arm(u,args);u.confirmPlan();assert.equal(u.tool,'light','tool stays armed for the next placement');ok++;}
  assert.equal(ok,3,'three repeat builds confirmed with the same armed tool');assert.ok(!u.sounds.includes('refuse')&&u.toastsSeen.every(k=>k==='good'),'free-play success feedback unchanged');assert.equal(sim.objs('light').length,n0+3);
});
// Climate construction wait: units steps reached while the just-ordered HVAC Plant / light are still under construction show the
// existing 'ordered' prerequisite wait (ringed on 4x) in climate wording, instead of a drag that can only preview amber while the
// placement review holds time. Read-only guidance: no clock, speed, save or construction change.
const resolved=(sim,u)=>{const st=stepState(sim,u);return u.resolveStep(st.b.steps[st.cur]);};
const plain=(x)=>(x||'').replace(/<[^>]+>/g,'');
const climateWaitWalk=(label,sim,u)=>{
  assert.notEqual(arm(u,HVAC),'invalid');u.confirmPlan();assert.notEqual(arm(u,LIGHT),'invalid');u.confirmPlan();
  assert.equal(u.tool,null,`${label}: PR #25 still puts the light away`);assert.equal(title(sim,u),'Choose Units for the Interior 5x5',`${label}: raw coach step unchanged (D5 reads it)`);
  assert.deepEqual([sim.objs('hvac').map(o=>o.cstate),sim.objs('light').filter(l=>l.x===17&&l.y===8).map(l=>l.cstate)],[['construction'],['construction']]);
  const before=JSON.stringify(sim.s);let r=resolved(sim,u);assert.equal(JSON.stringify(sim.s),before,`${label}: prerequisite is read-only`);
  assert.equal(r.redirect,'wait',`${label}: wait card while HVAC + light are building`);assert.equal(plain(r.t),'Let the HVAC Plant and light finish');
  assert.match(plain(r.d),/still under construction\. Tap 4x to run time/);assert.equal(r.sel,'#speed [data-v="4"]');assert.equal(r.placement,undefined);assert.equal(u.currentBlueprintPlan(),null,`${label}: no placement cue while waiting`);
  u.cat='units';r=resolved(sim,u);assert.equal(r.redirect,'wait',`${label}: Units chosen: still waiting`);
  assert.equal(arm(u,IU),'incomplete',`${label}: a drag now previews amber`);u.popupBlocks.add('review');
  r=resolved(sim,u);assert.equal(r.redirect,'tool',`${label}: review holding time: put the tool away first`);assert.match(plain(r.d),/Time is held while the Interior 5x5 placement review is open/);
  u.popupBlocks.delete('review');u.tool=null;u.plan=null;
  const restored=new Sim(clone(sim.s));const ur=confirmUI(restored,{cat:'units'});assert.equal(plain(resolved(restored,ur).t),'Let the HVAC Plant and light finish',`${label}: save/reload mid-wait shows the same card`);
  assert.equal(sim.s.speed,0,`${label}: manual Pause kept`);sim.s.speed=4;let n=0;
  while(n<5000&&[...sim.objs('hvac'),...sim.objs('light')].some(o=>o.cstate==='construction')){sim.step();tutorialTick(sim);n++;}
  assert.ok(n<5000);sim.s.speed=0;r=resolved(sim,u);assert.equal(r.redirect,undefined,`${label}: built: real units step returns`);assert.equal(plain(r.t),'Pick Interior 5x5');
  assert.equal(arm(u,IU),'valid',`${label}: units plan green on the first drag after the wait`);
};
test('Climate wait card: Act III beat 12 waits for the ordered HVAC Plant and light before placing climate units',()=>{
  const sim=makeMaple(97);sim.s.cash=1e6;setBeat(sim,'climate');tutorialTick(sim);sim.dispatch({type:'tutFlag',flag:'climateDemandAck'});sim.s.speed=0;
  climateWaitWalk('Act III',sim,confirmUI(sim));assert.equal(curBeat(sim).id,'climate');assert.equal(sim.s.tut.beatId,'climate','beat id unchanged');
});
test('Climate wait card: the Climate lesson waits for the ordered HVAC Plant and light before placing climate units',()=>{
  const sim=lessonSim(98,'climate');climateWaitWalk('lesson',sim,confirmUI(sim));assert.equal(sim.s.lesson.id,'climate');
});
test('Climate wait card unchanged paths: confirmed amber units, single pending item wording, two-floor hallway wording',()=>{
  for(const mk of [()=>{const s=makeMaple(99);s.s.cash=1e6;setBeat(s,'climate');tutorialTick(s);s.dispatch({type:'tutFlag',flag:'climateDemandAck'});s.s.speed=0;return s;},()=>lessonSim(100,'climate')]){
    const sim=mk(),u=confirmUI(sim);arm(u,HVAC);u.confirmPlan();arm(u,LIGHT);u.confirmPlan();
    const b=curBeat(sim),units=b.steps.filter(st=>st.prereq);assert.ok(units.length>=5,'every climate units step carries the wait');
    assert.equal(arm(u,IU),'incomplete');u.climate=true;u.confirmPlan();assert.equal(u.tool,null,'amber Confirm still builds; the coached row is placed, so the tool is put away');
    assert.ok(units.every(st=>st.prereq(sim)===null),'confirmed amber units: no wait card');const r=resolved(sim,u);assert.notEqual(r.redirect,'wait');assert.match(plain(r.t),/Let construction finish and the climate units open/);
  }
  const one=lessonSim(101,'climate'),u1=confirmUI(one);arm(u1,HVAC);u1.confirmPlan();one.s.speed=4;let n=0;while(n<5000&&one.objs('hvac').some(o=>o.cstate==='construction')){one.step();n++;}one.s.speed=0;
  arm(u1,LIGHT);u1.confirmPlan();assert.equal(plain(resolved(one,u1).t),'Let the light finish','only the pending item is named');
  const up=confirmUI(makeMaple(102));const w=up.resolveStep({t:'x',d:'y',sel:null,prereq:()=>({state:'ordered',floor:2,committed:false})});
  assert.equal(w.t,'F2 hallway ordered: let construction finish','two-floor lesson wording unchanged');assert.match(w.d,/F2's hallway is ordered but still under construction/);
});
console.log(`${passed} Act III checks passed`);
