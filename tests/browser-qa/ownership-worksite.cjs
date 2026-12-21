const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.resolve(process.argv[2]),base=process.argv[3]&&path.resolve(process.argv[3]),candidate=process.cwd();
fs.mkdirSync(out,{recursive:true});
(async()=>{
const browser=await chromium.launch({executablePath:process.env.SST_ART_BROWSER,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results=[];
for(const [label,root,width,height] of [...(base?[['before',base,390,844]]:[]),['after',candidate,375,667],['after',candidate,390,844]]){
const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>window.__qaHold=true);
await page.route('**/*',route=>{const url=new URL(route.request().url());if(url.hostname!=='sst-worksite.test')return route.abort();
const f=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return route.fulfill({status:404,body:''});
return route.fulfill({body:fs.readFileSync(f),contentType:({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'})[path.extname(f)]||'application/octet-stream'});});
await page.goto('http://sst-worksite.test/');await page.waitForFunction(()=>window.__game?.ui);
const fixture=await page.evaluate(async()=>{
 const {catalogueStarter}=await import('/js/fo1catalogue.js');const {existingBankRow,traceTo}=await import('/js/flow.js');
 const sim=catalogueStarter({kind:'business',start:'starter',cash:60000});sim.joinCompany();sim.ensure();
 const trace=[{x:25,y:16}];traceTo(trace,{x:32,y:16});traceTo(trace,{x:32,y:22});
 const paving=sim.dispatch({type:'build',tool:'aisle',a:trace[0],b:trace.at(-1),f:0,trace});if(!paving.ok)throw Error(paving.msg);
 for(let i=0;sim.s.orders.find(o=>o.id===paving.order)?.st==='construction'&&i<500;i++)sim.step();
 const args=existingBankRow(sim,{x:28,y:17},'10x10',2);if(!args)throw Error('No bank');
 const q=sim.plan(args),cash=sim.s.cash,r=sim.dispatch({type:'build',...args});if(!r.ok)throw Error(r.msg);
 const ids=sim.s.orders.find(o=>o.id===r.order).objs.filter(id=>sim.s.objects[id].type==='unit'),u=sim.s.objects[ids[0]];
 const g=__game;sim.s.speed=0;g.company={props:[{name:'Ownership Storage',sim}],active:0,feed:[]};g.attach(sim,'worksite',{cam:{v:1,x:u.x+u.w/2,z:u.y+u.h/2,zoom:2.5,rot:2}});
 g.ui.title=false;g.ui.closeModal();g.ui.setTab(null);g.ui.select(null);g.autoQ=false;g.rend.setQuality(0);g.ui.requestSpeed(0);g.ui.scMin=true;g.ui.tutMin=true;
 g.ui.setView('ext');g.rend.todOverride=12;g.rend.zoom=2.5;g.rend.lookAt(u.x+u.w/2-.5,u.y+u.h/2-.5);g.rend.azimuth=g.rend.targetAz=g.rend.azBase+Math.PI;g.rend.rot=2;g.rend.updateCamera();g.rend.frame(.016);g.ui.update(.016);
 return {ids,order:r.order,charge:q.cost,cashBefore:cash,cashAfter:sim.s.cash,minute:sim.s.t};
});
assert.equal(fixture.cashAfter,fixture.cashBefore-fixture.charge);
const series=[];
for(const [name,target,phase] of (label==='before'?[['frame',.48,2]]:[['marked',0,0],['foundation',.2,1],['frame',.48,2],['walls',.72,3],['fitout',.91,4],['open',1,5]])){
 const step=await page.evaluate(({fixture,target})=>{
   const g=__game,sim=g.sim,ord=sim.s.orders.find(o=>o.id===fixture.order);
   for(let i=0;ord.st==='construction'&&ord.prog<target&&i<2000;i++){sim.step();sim.events.length=0;}
   if(target===1)for(let i=0;i<5;i++)sim.step();
   g.ui.closeModal();g.ui.setTab(null);g.ui.select(null);g.rend.frame(.016);g.ui.update(.016);
   const u=sim.s.objects[fixture.ids[0]],root=g.rend.staticG.children.find(c=>c.userData.driveWorksite===fixture.order);
   const p=g.rend.project(u.x+u.w/2,u.y+u.h/2,g.ui.objTop(u)-.04);
   return {minute:sim.s.t,prog:ord.prog,st:u.cstate,visible:root?.children.map(c=>c.visible)||null,point:{x:p.x,y:p.y},picked:g.ui.pickAt(g.ui.cellAtTap(p.x,p.y)),speed:sim.s.speed};
 },{fixture,target});
 if(label==='after'){assert.equal(step.speed,0);assert.deepEqual(step.visible,phase===5?null:Array.from({length:5},(_,i)=>i<=phase));if(phase===5)assert.equal(step.st,'operating');}
 await page.screenshot({path:path.join(out,label+'-'+width+'-'+name+'.png')});
 if(label==='after'&&[2,5].includes(phase)){
   assert(fixture.ids.includes(step.picked),'camera target must be this project');
   const hit=await page.evaluate(({x,y})=>({tag:document.elementFromPoint(x,y)?.tagName,id:document.elementFromPoint(x,y)?.id,cam:__game.rend.camState(),sel:__game.ui.sel}),step.point);
   console.log('TOUCH',label,width,name,JSON.stringify({point:step.point,hit}));
   assert.equal(hit.tag,'CANVAS','touch must reach map');
   await page.touchscreen.tap(step.point.x,step.point.y);
   await page.waitForFunction(id=>__game.ui.sel===id,step.picked);
   const compact=await page.locator('.sheet .dock-summary').innerText();
   assert(compact.includes(phase===2?'Steel framing':'0/2 leased'));
   await page.screenshot({path:path.join(out,label+'-'+width+'-'+name+'-compact.png')});
   await page.locator('.sheet [data-a=sheetGrow]').tap();
   const locator=page.locator(phase===2?'[data-qa=worksite-phase]':'[data-qa=local-build-outcome]');
   try{await locator.waitFor({timeout:15000});}catch(e){await page.screenshot({path:path.join(out,label+'-'+width+'-'+name+'-failed-touch.png')});console.log('AFTER TOUCH',await page.evaluate(()=>({sel:__game.ui.sel,tool:__game.ui.tool,modal:__game.ui.modalOpen(),view:__game.rend.view,body:document.querySelector('#sheet')?.innerText})));throw e;}
   const copy=await locator.innerText();assert(copy.includes(phase===2?'Steel framing':'0 of 2 retained units leased'));
   await page.screenshot({path:path.join(out,label+'-'+width+'-'+name+'-inspector.png')});
   step.copy=copy;
 }
 series.push({name,...step});
}
if(label==='after'){
 const lease=await page.evaluate(async({ids})=>{
   const g=__game,sim=g.sim,u=sim.s.objects[ids[0]],l=sim.signLease(u,{kind:'online'});
   g.ui.select(u.id);g.ui.update(.016);g.rend.frame(.016);
   const code=await g.saveCode(),prepared=await g.prepareLoad(code);if(!prepared.ok)throw Error(prepared.msg);g.applyLoad(prepared);
   g.ui.select(ids[0]);g.ui.sheetTall=true;g.ui.renderSheet(true);g.ui.update(.016);g.rend.frame(.016);
   return {rent:l.rent,minute:g.sim.s.t,speed:g.sim.s.speed,lease:g.sim.s.objects[ids[0]].lease,record:g.sim.s.unitBuilds[u.order]};
 },fixture);
 assert.equal(lease.speed,0);assert.equal(lease.record.r,lease.rent);
 const copy=await page.locator('[data-qa=local-build-outcome]').innerText();assert(copy.includes('1 of 2 retained units leased'));assert(copy.includes('$'+Number(lease.rent).toLocaleString(undefined,{maximumFractionDigits:0})));
 await page.locator('[data-qa=local-build-outcome]').scrollIntoViewIfNeeded();
 await page.screenshot({path:path.join(out,label+'-'+width+'-leased.png')});
 await page.locator('[data-qa=local-build-outcome] [data-a=yardUnit]').tap();
 await page.waitForFunction(id=>__game.ui.sel===id,fixture.ids[1]);
 series.push({name:'leased reload',lease,copy});
}
assert.deepEqual(errors,[]);results.push({label,width,height,fixture,series,errors});await context.close();console.log('PASS',label,width,height);
fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify(results,null,2));
}
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
