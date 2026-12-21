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
  page.locator('[data-a=livingReview]').tap()
  page.screenshot(path=str(out/f'{w}-phase.png'))
  page.locator('[data-a=livingCommit]').tap()
  committed=page.evaluate('({cash:__game.sim.s.cash,orders:__game.sim.s.orders.length,records:__game.sim.s.livingPlan.alternatives[0].orders.length})')
  assert committed['cash']<initial['cash'] and committed['orders']==initial['orders']+1 and committed['records']==1,committed
  save=page.evaluate("""async()=>{const g=__game;g.ui.requestSpeed(0);const code=await g.saveCode(),p=await g.prepareLoad(code);if(!p.ok)throw Error(p.msg);g.applyLoad(p);return {speed:g.sim.s.speed,orders:g.sim.s.livingPlan.alternatives[0].orders.length};}""")
  assert save=={'speed':0,'orders':1},save
  assert not errors,errors
  results.append({'width':w,'height':h,'initial':initial,'draft':after,'committed':committed,'save':save,'page_errors':errors})
  ctx.close()
 b.close()
(out/'results.json').write_text(json.dumps(results,indent=2));print(json.dumps(results,indent=2))
