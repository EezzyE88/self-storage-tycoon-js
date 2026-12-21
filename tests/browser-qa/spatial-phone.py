from playwright.sync_api import sync_playwright
from pathlib import Path
import json,os
out=Path(os.environ.get("RUNNER_TEMP",str(Path(__file__).parent)))/"spatial-phone";out.mkdir(exist_ok=True)
results=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('SST_ART_BROWSER','/usr/bin/chromium'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for w,h in [(375,667)]:
  page=b.new_page(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:8765/',wait_until='domcontentloaded');page.wait_for_function('()=>!!window.__game?.ui')
  page.locator('.title [data-a=sandboxSetup]').tap();page.get_by_role('button',name='Starter facility',exact=False).first.tap();page.locator('[data-a=sbStart]').tap()
  page.wait_for_function('()=>!__game.ui.title && !!__game.sim')
  page.locator('#tabs [data-v=build]').tap();page.locator('[data-a=livingToggle]').tap()
  page.wait_for_timeout(350)
  initial=page.evaluate('({cash:__game.sim.s.cash,orders:__game.sim.s.orders.length,t:__game.sim.s.t})')
  page.screenshot(path=str(out/f'{w}-map.png'))
  a=page.evaluate("async()=>{const g=__game,{existingBankRow}=await import('/js/flow.js');return existingBankRow(g.sim,{x:13,y:4},'10x10',2)}")
  print(w,a,flush=True)
  page.locator('[data-a=livingPanel][data-v=add]').tap()
  tool=page.locator('[data-a=tool][data-v="'+a['tool']+'"]')
  if not tool.is_visible():
   for cat in page.locator('.cats button').all():
    cat.tap()
    if tool.is_visible():break
  tool.tap()
  # Determine screen coords for known valid geometry; move camera only when needed.
  def scene(c):
   result=page.evaluate("""c=>{const g=__game,r=g.rend,p=r.project(c.x+.5,c.y+.5,0);return {x:p.x,y:p.y,cell:r.cellAt(p.x,p.y),tag:document.elementFromPoint(p.x,p.y)?.tagName,safe:g.ui.safeRect()}}""",c)
   if result['tag']!='CANVAS':
    page.evaluate("c=>__game.rend.lookAt(c.x,c.y)",c);page.wait_for_timeout(180)
    result=page.evaluate("""c=>{const r=__game.rend,p=r.project(c.x+.5,c.y+.5,0);return {x:p.x,y:p.y,cell:r.cellAt(p.x,p.y),tag:document.elementFromPoint(p.x,p.y)?.tagName,safe:__game.ui.safeRect()}}""",c)
   print('scene',result,flush=True)
   assert result['tag']=='CANVAS' and result['cell']['x']==c['x'] and result['cell']['y']==c['y'],result
   return result
  def tap(c):
   p=scene(c);page.touchscreen.tap(p['x'],p['y']);page.wait_for_timeout(400)
  # Set rotation via UI actions, not by changing source state.
  tap(a['a'])
  for _ in range(4):
   if page.evaluate("__game.ui.buildRotation")==a['rotation']:break
   page.locator('[data-a=rotateBuild]').tap()
  # Re-anchor after rotate and place end using delivered touch.
  # Rotate may alter the existing endpoint; first anchor already correct.
  tap(a['b'])
  print('review',page.evaluate('({status:__game.ui.plan?.status, args:__game.ui.plan?.args, units:__game.ui.plan?.units?.length})'),flush=True)
  assert page.evaluate('__game.ui.plan?.status')=='valid'
  page.screenshot(path=str(out/f'{w}-placement.png'))
  page.locator('[data-a=confirm]').tap()
  assert page.evaluate('__game.sim.s.livingPlan.alternatives[0].commands.length')==1
  assert page.evaluate('__game.sim.s.cash')==initial['cash']
  # locate draft via delivered map tap, not a programmatic select
  tap(a['a'])
  assert page.evaluate('__game.ui.livingSelected')==0
  page.screenshot(path=str(out/f'{w}-selected.png'))
  page.locator('[data-a=livingSpatial][data-v=copy]').tap()
  tap({'x':a['a']['x']+2,'y':a['a']['y']})
  assert page.evaluate('__game.sim.s.livingPlan.alternatives[0].commands.length')==2
  page.locator('[data-a=livingUndo]').tap()
  assert page.evaluate('__game.sim.s.livingPlan.alternatives[0].commands.length')==1
  tap(a['a'])
  assert page.evaluate('__game.ui.livingSelected')==0
  page.locator('[data-a=livingSpatial][data-v=move]').tap()
  tap({'x':a['a']['x']+2,'y':a['a']['y']})
  assert page.evaluate('__game.sim.s.livingPlan.alternatives[0].commands[0].a.x')==a['a']['x']+2
  assert page.evaluate('__game.sim.s.livingPlan.alternatives[0].commands.length')==1
  page.locator('[data-a=livingUndo]').tap()
  assert page.evaluate('__game.sim.s.livingPlan.alternatives[0].commands[0].a.x')==a['a']['x']
  page.locator('[data-a=livingPanel][data-v=compare]').tap()
  page.locator('#livingName').fill('North Court');page.locator('#livingFinish').select_option('sage');page.locator('[data-a=livingIdentity]').tap()
  page.locator('[data-a=livingAlt][data-v="1"]').tap()
  assert page.evaluate('__game.sim.s.livingPlan.active')==1
  page.locator('[data-a=livingAlt][data-v="0"]').tap()
  page.locator('[data-a=livingPanel][data-v=orders]').tap()
  page.locator('[data-a=livingReview][data-v="8"]').tap()
  page.screenshot(path=str(out/f'{w}-phase.png'))
  page.locator('[data-a=livingCommit]').tap()
  committed=page.evaluate('({cash:__game.sim.s.cash,orders:__game.sim.s.orders.length,records:__game.sim.s.livingPlan.alternatives[0].orders.length})')
  assert committed['cash']<initial['cash'] and committed['orders']==initial['orders']+1 and committed['records']==1,committed
  cam=page.evaluate('__game.rend.camState()')
  page.locator('[data-a=livingLocate]').first.tap()
  page.locator('[data-a=livingReturn]').wait_for(state='visible')
  assert 'North Court' in page.locator('.living-item').first.inner_text()
  page.screenshot(path=str(out/f'{w}-area.png'))
  page.locator('[data-a=livingReturn]').tap()
  assert page.evaluate('__game.ui.isLiving()')
  assert page.evaluate('__game.rend.camState()')==cam
  page.locator('[data-a=livingToggle]').tap()
  page.locator('#tabs [data-v=build]').tap()
  # Real foreground clock: use normal 1x and give time to run, with no direct sim.step.
  t0=page.evaluate('__game.sim.s.t')
  page.evaluate('__game.ui.requestSpeed(1)')
  page.wait_for_timeout(12000)
  t1=page.evaluate('__game.sim.s.t')
  print('ordinary foreground minutes',t0,t1,flush=True)
  assert t1>t0,(t0,t1)
  save=page.evaluate("""async()=>{const g=__game;g.ui.requestSpeed(0);const code=await g.saveCode(),p=await g.prepareLoad(code);if(!p.ok)throw Error(p.msg);g.applyLoad(p);return {speed:g.sim.s.speed,orders:g.sim.s.livingPlan.alternatives[0].orders.length};}""")
  assert save=={'speed':0,'orders':1},save
  assert not errors,errors
  results.append({'width':w,'height':h,'initial':initial,'committed':committed,'save':save,'page_errors':errors,'camera_return':True,'move':True,'ordinary_minutes':t1-t0})
  page.close()
 b.close()
(out/'results.json').write_text(json.dumps(results,indent=2));print(json.dumps(results,indent=2))
