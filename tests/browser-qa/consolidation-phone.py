from playwright.sync_api import sync_playwright
from pathlib import Path
import os
import json
out=Path(os.environ['RUNNER_TEMP'])/'consolidation-phone'; out.mkdir(exist_ok=True)
results=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['SST_ART_BROWSER'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for w,h in [(375,667),(390,844)]:
  ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=1)
  page=ctx.new_page(); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://127.0.0.1:8765/',wait_until='domcontentloaded')
  page.wait_for_function('window.__game?.ui')
  page.locator('.title [data-a=sandboxSetup]').tap(timeout=15000)
  none=page.locator('[data-a=sbSet][data-k=goal][data-v="null"]')
  if none.is_visible(): none.tap(); assert none.get_attribute('aria-pressed')=='true'
  page.screenshot(path=str(out/f'{w}-sandbox.png'))
  page.locator('[data-a=sbStart]').tap()
  page.wait_for_function('!__game.ui.title && __game.sim')
  page.locator('#speed [data-v="0"]').tap()
  page.locator('#desk').tap()
  page.locator('[data-a=deskPage][data-v=work]').tap()
  target=page.get_by_text('Pause at the next moving request',exact=True)
  if target.count():
   target.scroll_into_view_if_needed()
   box=target.bounding_box(); foot=page.locator('.desk-panel footer').bounding_box()
   assert box and foot and box['y']+box['height']<=foot['y']+1, (box,foot)
  page.screenshot(path=str(out/f'{w}-desk.png'))
  bounds=page.locator('.desk-panel').evaluate('(e)=>({width:e.clientWidth,scrollWidth:e.scrollWidth,height:e.clientHeight})')
  assert bounds['scrollWidth']<=bounds['width']+1
  page.evaluate('__game.ui.closeModal()')
  page.locator('[data-a=menu]').first.tap()
  page.screenshot(path=str(out/f'{w}-menu.png'))
  subtitles=page.locator('.menu-list [data-a=requests] small')
  if subtitles.count(): assert subtitles.evaluate('(e)=>getComputedStyle(e).display')=='block'
  page.evaluate('__game.ui.closeModal()')
  save=page.evaluate('''async()=>{let g=__game;g.ui.requestSpeed(0);let before=g.sim.s.t;let code=await g.saveCode();let prep=await g.prepareLoad(code);if(!prep.ok)throw Error(prep.msg);g.applyLoad(prep);return {before,after:g.sim.s.t,speed:g.sim.s.speed}}''')
  assert save['before']==save['after'] and save['speed']==0
  assert not errors,errors
  results.append({'width':w,'height':h,'desk':bounds,'work_request_control':bool(target.count()),'save':save,'page_errors':errors})
  ctx.close()
 b.close()
(out/'phone-results.json').write_text(json.dumps(results,indent=2))
print(json.dumps(results,indent=2))
