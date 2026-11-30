const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {chromium}=require(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/playwright');
const state=JSON.parse(readFileSync(process.env.LC01_MAPLE_CHECKPOINT,'utf8'));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.LC01_CHROME,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 for(const [width,height] of [[375,667],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await page.route('https://api.fontshare.com/**',r=>r.abort());
  await page.goto('http://127.0.0.1:8766/');
  await page.waitForFunction(()=>window.__game?.ui);
  const start=await page.evaluate(async s=>{
   const g=window.__game;
   const {Sim}=await import('/js/sim.js');
   window.__qaHold=true;
   g.ui.title=false;g.ui.closeModal();
   s.speed=0;
   const sim=new Sim(s);
   g.company={props:[{name:'Maple Street',sim}],active:0,feed:[]};
   g.attach(sim,'load');
   g.ui.tutMin=false;
   g.ui.pickTool('hall');
   g.ui.setView(1);
   g.ui.renderTut(true);
   g.rend.frame(.016);
   return sim.s.speed;
  },state);
  assert.equal(start,0);
  await page.locator('.tut [data-a="suggestPlacement"]').tap({timeout:7500});
  const preview=await page.evaluate(()=>{const u=window.__game.ui;return {status:u.plan?.status,args:u.planArgs,f:u.toolFloor()}});
  assert.deepEqual(preview.args.a,{x:21,y:4});
  assert.equal(preview.f,1);
  assert.equal(preview.status,'valid');
  await page.screenshot({path:'tests/lc01/results/maple-F2-'+width+'.png'});
  await page.locator('#abar [data-a="confirm"]').tap({timeout:7500});
  assert(await page.evaluate(()=>window.__game.sim.s.orders.some(o=>o.tool==='hall'&&o.st==='construction')));
  assert.equal(await page.evaluate(()=>window.__game.sim.s.speed),0);
  console.log('PASS',width+'x'+height,'F2 suggestion, validation, visible Confirm and manual Pause');
  await page.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
