const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.resolve(process.argv[2]);fs.mkdirSync(out,{recursive:true});
const root=process.cwd();
(async()=>{
const browser=await chromium.launch({executablePath:process.env.SST_ART_BROWSER||'/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results=[];
for(const [width,height] of [[375,667],[390,844]]){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true,recordVideo:{dir:out,size:{width,height}}});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>window.__qaHold=true);
 await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.hostname!=='sst-flow.test')return route.abort();const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return route.fulfill({status:404,body:''});return route.fulfill({body:fs.readFileSync(f),contentType:({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'})[path.extname(f)]||'application/octet-stream'});});
 await page.goto('http://sst-flow.test/');await page.waitForFunction(()=>window.__game?.ui);
 const fixture=await page.evaluate(async()=>{
  const {catalogueStarter}=await import('/js/fo1catalogue.js'),{movingOffers}=await import('/js/moving.js');
  const g=__game,sim=catalogueStarter({kind:'business',start:'starter',cash:60000});sim.joinCompany();
  let q;for(let i=0;i<12000&&!q;i++){sim.step();q=movingOffers(sim)[0];sim.events.length=0;}
  if(!q)throw Error('No natural offer');
  sim.s.speed=1;sim.s.peopleIntro=false;g.company={props:[{name:'Flow Storage',sim}],active:0,feed:[]};g.attach(sim,'flow-test');g.ui.title=false;g.ui.closeModal();g.ui.setTab(null);g.ui.select(null);g.ui.rhythm.result=null;
  g.autoQ=false;g.rend.setQuality(0);g.ui.onEvent({type:'rollup',open:true,f:0});
  const intro={modal:g.ui.modalOpen(),speed:sim.s.speed,seen:sim.s.peopleIntro};
  g.ui.requestSpeed(0);g.ui.renderFeed(true);g.ui.rhythm.paint();g.rend.frame(.016);g.ui.update(.016);
  return {name:q.name,unit:q.unit,key:q.key,minute:sim.s.t,intro};
 });
 assert.equal(fixture.intro.modal,false);assert.equal(fixture.intro.speed,1);assert.equal(fixture.intro.seen,true);
 async function paint(){await page.evaluate(()=>{const g=__game;g.ui.nextDeskPaint=0;g.ui.rhythm.paint();g.rend.frame(.016);g.ui.update(.016);});}
 await page.waitForTimeout(200);await paint();
 await page.locator('#liveLook').tap();await paint();
 assert.equal(await page.locator('#flowAction').innerText(),'Help');assert.equal(await page.locator('#flowAction').isVisible(),true);
 await page.screenshot({path:path.join(out,width+'-visit.png')});
 await page.locator('#flowAction').tap();await paint();
 assert.match(await page.locator('.move-panel h2').innerText(),new RegExp(fixture.name));
 await page.screenshot({path:path.join(out,width+'-offer.png')});
 await page.locator('.move-panel [data-v=pass]').tap();await paint();
 assert.equal(await page.evaluate(()=>__game.ui.modalOpen()),false);
 assert.equal(await page.evaluate(()=>__game.sim.s.speed),0);
 const save=await page.evaluate(async()=>{const g=__game,t=g.sim.s.t,code=await g.saveCode(),p=await g.prepareLoad(code);if(!p.ok)throw Error(p.msg);g.applyLoad(p);return {before:t,after:g.sim.s.t,speed:g.sim.s.speed};});
 assert.equal(save.before,save.after);assert.equal(save.speed,0);
 await paint();
 await page.locator('#desk').tap();await paint();
 await page.screenshot({path:path.join(out,width+'-desk.png')});
 const bounds=await page.locator('.desk-panel').evaluate(el=>({height:el.getBoundingClientRect().height,body:el.querySelector('.move-body').clientHeight,overflow:el.scrollWidth>el.clientWidth}));
 assert.equal(bounds.overflow,false);
 await page.evaluate(()=>{const g=__game;g.ui.closeModal();g.ui.requestSpeed(1);window.__qaHold=false;});
 const start=await page.evaluate(()=>__game.sim.s.t);await page.waitForTimeout(6500);
 const running=await page.evaluate(()=>({minute:__game.sim.s.t,speed:__game.sim.s.speed,modal:__game.ui.modalOpen()}));
 assert(running.minute>start);
 await page.evaluate(()=>{__game.ui.requestSpeed(0);window.__qaHold=true;});
 assert.deepEqual(errors,[]);
 results.push({width,height,fixture,save,bounds,running,start,errors});
 await context.close();
}
await browser.close();fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
