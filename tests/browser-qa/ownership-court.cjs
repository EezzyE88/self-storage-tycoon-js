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
 const args={type:'build',tool:'canopy',a:{x:18,y:13},b:{x:19,y:15},f:0};
 const r=sim.dispatch(args);if(!r.ok)throw Error(r.msg);
 for(let i=0;i<800;i++){sim.step();sim.events.length=0}
 const s=sim.s,g=__game,roof=sim.objs('canopy')[0];
 s.speed=0;s.weather='rain';
 g.company={props:[{name:'Ownership Storage',sim}],active:0,feed:[]};
 g.attach(sim,'court',{cam:{v:1,x:19,z:14.5,zoom:3,rot:0}});
 g.ui.title=false;g.ui.closeModal();g.ui.setTab(null);g.ui.select(null);g.autoQ=false;g.rend.setQuality(0);g.ui.requestSpeed(0);g.ui.scMin=true;g.ui.tutMin=true;
 g.ui.setView('ext');g.rend.todOverride=12;g.rend.zoom=3;g.rend.lookAt(18.5,14);
 g.rend.updateCamera();g.rend.frame(.016);g.ui.update(.016);
 const p=g.rend.project(19,14.5,1.55);
 const bay=sim.chooseDest({unit:26,vt:'access',exp:{walk:0}},null,true);
 return {id:roof.id,x:p.x,y:p.y,bay:bay%s.W,speed:s.speed};
});
console.log(label,width,fixture,errors);
assert.equal(fixture.bay,label==='before'?20:19);
assert.equal(fixture.speed,0);
await page.screenshot({path:path.join(out,label+'-'+width+'.png')});
if(label==='after'){
 await page.touchscreen.tap(fixture.x,fixture.y);
 await page.waitForFunction(id=>__game.ui.sel===id,fixture.id);
 const summary=await page.locator('.sheet .dock-summary').innerText();
 assert.match(summary,/2 covered/);
 await page.locator('.sheet [data-a=sheetGrow]').tap();
 const body=await page.locator('.sheet').innerText();
 assert.match(body,/four extra steps/);
 await page.screenshot({path:path.join(out,'info-'+width+'.png')});
 const parked=await page.evaluate(()=>{
   const g=__game,sim=g.sim,s=sim.s;
   g.ui.select(null);g.ui.setTab(null);
   for(let i=0;i<3600;i++){
     sim.step();s.weather='rain';sim.events.length=0;
     const car=s.vehicles.find(v=>sim.D.courtCells.has(v.parked));
     if(!car)continue;
     const a=s.agents.find(a=>a.veh===car.id);
     g.rend.frame(.016);g.ui.update(.016);
     return {minute:s.t,cell:car.parked,visit:a?.vt,tenant:a?.tenant};
   }
 });
 console.log('parked',parked);
 assert(parked?.tenant);
 await page.screenshot({path:path.join(out,'arrival-'+width+'.png')});
}
assert.deepEqual(errors,[]);
results.push({label,width,fixture,errors});
await context.close();
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
