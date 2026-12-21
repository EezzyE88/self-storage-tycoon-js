from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
out=Path(os.environ['RUNNER_TEMP'])/'living-phone';out.mkdir(exist_ok=True)
results=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['SST_ART_BROWSER'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for w,h in [(375,667),(390,844)]:
  ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1)
  page=ctx.new_page(); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:8765/',wait_until='domcontentloaded');page.wait_for_function('window.__game?.ui')
  page.locator('.title [data-a=sandboxSetup]').tap();page.get_by_role('button',name='Starter facility',exact=False).first.tap();page.locator('[data-a=sbStart]').tap()
  page.wait_for_function('!__game.ui.title && __game.sim')
  page.locator('#tabs [data-v=build]').tap()
  page.locator('[data-a=livingToggle]').tap()
  initial=page.evaluate('({cash:__game.sim.s.cash,orders:__game.sim.s.orders.length,t:__game.sim.s.t})')
  row=page.evaluate("""async()=>{const g=__game,{existingBankRow}=await import('/js/flow.js');const a=existingBankRow(g.sim,{x:13,y:4},'10x10',2);if(!a)throw Error('starter row missing');g.ui.pickTool(a.tool);g.ui.buildRotation=a.rotation;g.ui.placeStart(a.a);g.ui.placeMove(a.b);g.ui.finishPlacement();return {status:g.ui.plan.status,units:g.ui.plan.units.length};}""")
  assert row['status']=='valid',row
  page.screenshot(path=str(out/f'{w}-draft-placement.png'))
  page.locator('[data-a=confirm]').tap()
  after=page.evaluate('({cash:__game.sim.s.cash,orders:__game.sim.s.orders.length,t:__game.sim.s.t,len:__game.sim.s.livingPlan.alternatives[0].commands.length})')
  assert after['cash']==initial['cash'] and after['orders']==initial['orders'] and after['len']==1,after
  page.locator('[data-a=livingAlt][data-v="1"]').tap()
  assert page.evaluate('__game.sim.s.livingPlan.active')==1
  page.locator('[data-a=livingAlt][data-v="0"]').tap()
  page.locator('[data-a=livingUndo]').tap();assert page.evaluate('__game.sim.s.livingPlan.alternatives[0].commands.length')==0
  page.locator('[data-a=livingRedo]').tap();assert page.evaluate('__game.sim.s.livingPlan.alternatives[0].commands.length')==1
  second=page.evaluate("""()=>{const g=__game;g.ui.pickTool('du5x5');g.ui.buildRotation=2;g.ui.placeStart({x:10,y:3});g.ui.placeMove({x:11,y:3});g.ui.finishPlacement();return g.ui.plan.status;}""")
  assert second=='valid',second
  page.locator('[data-a=confirm]').tap()
  page.locator('#livingName').fill('North Court');page.locator('#livingFinish').select_option('sage');page.locator('[data-a=livingIdentity]').tap()
  page.locator('[data-a=livingReview][data-v="8"]').tap()
  page.screenshot(path=str(out/f'{w}-phase.png'))
  page.locator('[data-a=livingCommit]').tap()
  committed=page.evaluate('({cash:__game.sim.s.cash,orders:__game.sim.s.orders.length,records:__game.sim.s.livingPlan.alternatives[0].orders.length})')
  assert committed['cash']<initial['cash'] and committed['orders']==initial['orders']+2 and committed['records']==2,committed
  page.locator('[data-a=livingLocate]').first.tap()
  page.locator('[data-a=livingReturn]').wait_for(state="visible")
  assert "North Court" in page.locator(".living-item").first.inner_text()
  assert page.locator('[data-a=livingReturn]').is_visible()
  page.screenshot(path=str(out/f'{w}-area-construction.png'))
  page.evaluate("""()=>{const g=__game;for(let i=0;i<6000;i++){g.sim.step();g.sim.events.length=0;}g.rend.rebuildStatic();g.ui.renderSheet(true);}""")
  assert page.evaluate("__game.sim.s.livingPlan.alternatives[0].orders.every(r=>r.status==='done')")
  page.screenshot(path=str(out/f'{w}-area-open.png'))
  save=page.evaluate("""async()=>{const g=__game;g.ui.requestSpeed(0);const code=await g.saveCode(),p=await g.prepareLoad(code);if(!p.ok)throw Error(p.msg);g.applyLoad(p);return {speed:g.sim.s.speed,orders:g.sim.s.livingPlan.alternatives[0].orders.length};}""")
  assert save=={'speed':0,'orders':2},save
  page.evaluate("()=>{const g=__game;g.ui.closeModal();g.ui.setTab(null);g.ui.select(null);g.autoQ=false;g.rend.setQuality(0);g.ui.requestSpeed(1);}")
  # A naturally generated request holds the clock on purpose. Exercise the
  # real answer path instead of removing the conversation or its pause.
  answers=page.evaluate("""()=>{const g=__game,out=[];for(let i=0;i<30;i++){const c=g.sim.s.convos.find(c=>!c.staffHandling&&!g.sim.reviewHeld(c));if(!c)break;const opts=c.actions||[];let k=opts.findIndex(a=>!g.sim.requestActionDisabled(a)&&/dismiss|decline|pass|ignore|not now|let.*leave|no thanks/i.test(a.label));if(k<0)k=opts.findIndex(a=>!g.sim.requestActionDisabled(a)&&!a.action);if(k<0)break;out.push({id:c.id,label:opts[k].label});g.ui.answerConversation(c.id,k);}g.ui.requestSpeed(1);return out;}""")
  print("Ordinary request answers",w,answers,flush=True)
  start=page.evaluate("__game.sim.s.t")
  for i in range(15):
   page.wait_for_timeout(2000)
   if page.evaluate("__game.sim.s.t")>start: break
  clock=page.evaluate("()=>({t:__game.sim.s.t,speed:__game.sim.s.speed,modal:__game.ui.modalOpen(),blocks:[...__game.ui.popupBlocks],hidden:document.hidden,qaHold:!!window.__qaHold,title:__game.ui.title})")
  print("CLOCK",w,start,clock,flush=True)
  assert clock['t']>start,clock
  page.evaluate("()=>__game.ui.requestSpeed(0)")
  assert not errors,errors
  results.append({'width':w,'height':h,'initial':initial,'draft':after,'committed':committed,'save':save,'page_errors':errors})
  ctx.close()
 b.close()
(out/'results.json').write_text(json.dumps(results,indent=2));print(json.dumps(results,indent=2))
