const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.resolve(process.argv[2]);fs.mkdirSync(out,{recursive:true});
const root=process.cwd();
(async()=>{
const browser=await chromium.launch({executablePath:process.env.SST_ART_BROWSER||'/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results=[];
for(const [width,height] of [[375,667],[390,844]]){
const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true});
const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>window.__qaHold=true);
await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.hostname!=='sst-ownership.test')return route.abort();const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return route.fulfill({status:404,body:''});return route.fulfill({body:fs.readFileSync(f),contentType:({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'})[path.extname(f)]||'application/octet-stream'});});
await page.goto('http://sst-ownership.test/');await page.waitForFunction(()=>window.__game?.ui);
const fixture=await page.evaluate(async()=>{
 const {catalogueStarter}=await import('/js/fo1catalogue.js');
 const {follow}=await import('/js/stories.js');
 const g=__game,sim=catalogueStarter({kind:'business',start:'starter',cash:60000});sim.joinCompany();sim.ensure();
 for(let i=0;i<400&&!sim.s.cr01.pending;i++){if(!sim.offerReturningCustomer({kind:'online',size:'10x10',climate:false}))sim.step();}
 const p=sim.s.cr01.pending;if(!p||sim.returnOptions().length)throw Error('Expected unsatisfied inquiry');
 const a=sim.s.customerAccounts[p.accountId];follow(sim,a.leaseIds[0],true);
 sim.s.speed=0;sim.s.policies.manualRequests=true;g.company={props:[{name:'Ownership Storage',sim}],active:0,feed:[]};
 g.attach(sim,'frontage-test');g.ui.title=false;g.ui.closeModal();g.ui.setTab(null);g.ui.select(null);g.autoQ=false;g.rend.setQuality(0);
 g.ui.requestSpeed(0);g.ui.renderFeed(true);g.ui.showRequests();g.ui.update(.016);g.rend.frame(.016);
 return {id:p.id,accountId:a.id,name:a.name,cash:sim.s.cash,minute:sim.s.t};
});
await page.locator('[data-a=returnPlanSpace]').waitFor();
await page.screenshot({path:path.join(out,width+'-request.png')});
await page.locator('[data-a=returnPlanSpace]').tap();
await page.waitForFunction(()=>__game.ui.drawnLane?.existing);
const point=await page.evaluate(()=>{
 const g=__game;g.rend.lookAt(13.5,4.5);g.rend.frame(.016);g.ui.update(.016);
 const q=g.rend.project(13.5,4.5,0),cell=g.rend.cellAt(q.x,q.y);
 return {x:q.x,y:q.y,cell,safe:g.ui.safeRect(),tool:g.ui.tool};
});
assert.equal(point.cell.x,13);assert.equal(point.cell.y,4);assert.equal(point.tool,'aisle');
await page.screenshot({path:path.join(out,width+'-survey.png')});
await page.touchscreen.tap(point.x,point.y);
await page.waitForFunction(()=>__game.ui.plan?.status==='valid',{},{timeout:15000});
const pre=await page.evaluate(()=>{const g=__game;return {cash:g.sim.s.cash,count:g.ui.plan.count,cost:g.ui.plan.cost,front:g.ui.plan.surveyFront,minute:g.sim.s.t,request:g.sim.s.cr01.pending.id};});
assert.equal(pre.cash,fixture.cash);assert.equal(pre.count,1);assert.equal(pre.minute,fixture.minute);assert(pre.front.length);
await page.screenshot({path:path.join(out,width+'-review.png')});
await page.locator('[data-a=confirm]').tap();
const after=await page.evaluate(id=>{const g=__game,a=g.sim.s.customerAccounts[id];return {cash:g.sim.s.cash,minute:g.sim.s.t,speed:g.sim.s.speed,request:g.sim.s.cr01.pending.id,event:a.events.at(-1),units:g.sim.s.orders.at(-1).objs};},fixture.accountId);
assert.equal(after.cash,fixture.cash-pre.cost);assert.equal(after.minute,fixture.minute);assert.equal(after.speed,0);
assert.equal(after.request,fixture.id);assert.equal(after.event.kind,'capacity_ordered');
await page.locator('[data-a=cancelTool]').tap();
await page.evaluate(()=>{__game.rend.frame(.016);__game.ui.update(.016);});
await page.screenshot({path:path.join(out,width+'-built.png')});
const saved=await page.evaluate(async id=>{const g=__game,code=await g.saveCode(),p=await g.prepareLoad(code);if(!p.ok)throw Error(p.msg);g.applyLoad(p);return {event:g.sim.s.customerAccounts[id].bookmark.memory.capacity_ordered,minute:g.sim.s.t,speed:g.sim.s.speed};},fixture.accountId);
assert.equal(saved.event.orderId,after.event.orderId);assert.equal(saved.minute,fixture.minute);assert.equal(saved.speed,0);
assert.deepEqual(errors,[]);
results.push({width,height,fixture,point,pre,after,saved,errors});
await context.close();console.log('PASS rendered phone',width,height);
}
await browser.close();fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify(results,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
