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
 const {catalogueStarter}=await import('/js/fo1catalogue.js');
 const sim=catalogueStarter({kind:'business',start:'starter',cash:60000});sim.joinCompany();sim.ensure();
 const s=sim.s,u=s.objects[26];
 const build=(x,y)=>{const r=sim.dispatch({type:'build',tool:'corral',a:{x,y},b:{x,y},f:0});if(!r.ok)throw Error(r.msg);return sim.objs('corral').find(c=>c.x===x&&c.y===y);};
 const route=build(20,13),near=build(21,16);
 for(let i=0;i<180;i++){sim.step();sim.events.length=0}
 for(const c of [route,near]){const r=sim.dispatch({type:'buyCarts',corral:c.id,n:2});if(!r.ok)throw Error(r.msg);}
 const bay=sim.idx(21,15),car={id:sim.id(),type:'van',x:21.5,y:15.5,hx:1,hy:0,color:'#d4d9db',parked:bay,dest:bay,moving:false};
 const a={id:sim.id(),kind:'cust',unit:u.id,tenant:s.leases[u.lease].tenant,veh:car.id,vt:'bigaccess',hidden:false,f:0,x:21.5,y:15.5,needCart:true,look:12345,cart:null,carry:false,exp:{walk:0,cart:0,dirt:0,dirtN:0,elev:0,door:0,office:0,gate:0}};
 s.vehicles.push(car);s.agents.push(a);sim.afterPark(a,u);
 const g=__game;s.speed=0;g.company={props:[{name:'Ownership Storage',sim}],active:0,feed:[]};
 g.attach(sim,'cart-journey',{cam:{v:1,x:20.5,z:15,zoom:3,rot:0}});
 g.ui.title=false;g.ui.closeModal();g.ui.setTab(null);g.ui.select(null);g.autoQ=false;g.rend.setQuality(0);g.ui.requestSpeed(0);g.ui.scMin=true;g.ui.tutMin=true;
 g.ui.setView('ext');g.rend.todOverride=12;g.rend.zoom=3;g.rend.lookAt(20.5,15);g.rend.updateCamera();g.rend.frame(.016);g.ui.update(.016);
 return {route:route.id,near:near.id,customer:a.id,chosen:a.corral,speed:s.speed,path:a.path};
});
assert.equal(fixture.chosen,label==='before'?fixture.near:fixture.route);
assert.equal(fixture.speed,0);
await page.waitForTimeout(500);
const point=await page.evaluate(({route})=>{const g=__game,o=g.sim.s.objects[route];
 g.rend.zoom=3;g.rend.lookAt(20.5,15);g.rend.updateCamera();g.rend.frame(.016);g.ui.update(.016);
 const p=g.rend.project(o.x+.5,o.y+.5,.3);
 return {x:p.x,y:p.y,picked:g.ui.pickAt(g.ui.cellAtTap(p.x,p.y)),hit:document.elementFromPoint(p.x,p.y)?.tagName};
},fixture);
console.log(label,width,fixture,point);
await page.screenshot({path:path.join(out,label+'-'+width+'-stations.png')});
if(label==='after'){
 assert.equal(point.hit,'CANVAS');assert.equal(point.picked,fixture.route);
 await page.touchscreen.tap(point.x,point.y);await page.waitForFunction(id=>__game.ui.sel===id,fixture.route);
 const compact=await page.locator('.sheet .dock-summary').innerText();assert.match(compact,/Available carts\s*2/);assert.match(compact,/1 \/ 0/);
 await page.screenshot({path:path.join(out,'compact-'+width+'.png')});
 await page.locator('.sheet [data-a=sheetGrow]').tap();
 const body=await page.locator('.sheet').innerText();assert.match(body,/full trip/);
 await page.screenshot({path:path.join(out,'details-'+width+'.png')});
 const taken=await page.evaluate(async({route,customer})=>{
 const g=__game,sim=g.sim,s=sim.s,a=s.agents.find(a=>a.id===customer);g.ui.select(null);
 for(let i=0;i<120&&a.st==='toCorral';i++){s.t++;sim.updateCustomer(a);}
 if(!a.cart)throw Error('No cart claimed');
 const code=await g.saveCode(),ready=await g.prepareLoad(code);if(!ready.ok)throw Error(ready.msg);g.applyLoad(ready);
 const restored=g.sim.s.agents.find(a=>a.id===customer);g.ui.title=false;g.ui.closeModal();g.ui.setTab(null);g.ui.select(null);g.ui.requestSpeed(0);g.ui.setView('ext');
 g.rend.zoom=3;g.rend.lookAt(20.5,15);g.rend.updateCamera();g.rend.frame(.016);g.ui.update(.016);
 return {cart:restored.cart,home:g.sim.cartById(restored.cart).home,speed:g.sim.s.speed,st:restored.st,stock:g.sim.cartsAt(route).length};
 },fixture);
 assert.equal(taken.home,fixture.route);assert.equal(taken.stock,1);assert.equal(taken.speed,0);assert.equal(taken.st,'walk');
 await page.screenshot({path:path.join(out,'pickup-restored-'+width+'.png')});
 results.push({label,width,height,fixture,taken,compact,errors});
}else results.push({label,width,height,fixture,errors});
assert.deepEqual(errors,[]);
await context.close();console.log('PASS',label,width,height);
}
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
