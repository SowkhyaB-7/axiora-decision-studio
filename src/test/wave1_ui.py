"""Wave 1 UI regressions. Run after `lovable auth-session --json --self`.
All app reads/writes and server-function calls are simulated; no inference or live mutation.
Run: python3 src/test/wave1_ui.py (the preview must run on localhost:8080).
"""
import asyncio, json
from urllib.parse import urlparse
from playwright.async_api import async_playwright, expect
from lovable_playwright_defaults import signed_in_context

D='22222222-2222-4222-8222-222222222222'
W='33333333-3333-4333-8333-333333333333'
NOTICE='This is taking longer than usual. Axiora is still working. Please wait; your result will appear here.'
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  context=await signed_in_context(browser, viewport={'width':1280,'height':1800})
  page=await context.new_page()
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  row={'id':W,'raw_goal':'Original decision now tracked as a task','title':'Linked task fixture','description':'Task description','mode':'SIMPLE','status':'UNSCHEDULED','workstream':'Product','decision_id':D,'steps':[],'user_corrections':[],'deadline_checked':True,'created_at':'2026-12-26T10:00:00Z','updated_at':'2026-12-26T10:00:00Z'}
  rows=[row]
  decision={'id':D,'title':'Linked decision fixture','context':None,'status':'OPEN','is_demo':False,'created_at':'2026-12-26T10:00:00Z'}
  request_started=asyncio.Event(); release=asyncio.Event(); calls=0
  pending_mode=False
  fail_request=False
  async def rest(route):
   table=urlparse(route.request.url).path.split('/')[-1]
   method=route.request.method
   if method=='GET':
    data={'work_items':rows,'decisions':[decision],'evidence_items':[],'decision_overrides':[],'work_item_attachments':[]}.get(table,[])
    accept=route.request.headers.get('accept','')
    if 'object' in accept: data=data[0] if data else None
   else:
    # All writes simulated locally; never reach the live backend.
    data=[rows[-1]]
   await route.fulfill(status=200,content_type='application/json',body=json.dumps(data))
  async def rpc(route):
   nonlocal calls
   if pending_mode:
    calls+=1; request_started.set(); await release.wait()
    if fail_request:
     await route.fulfill(status=503,content_type='text/plain',body='Simulated provider outage')
     return
    new={**row,'id':'44444444-4444-4444-8444-444444444444','title':'Eventual task fixture','raw_goal':'Prepare the launch checklist','decision_id':None}
    rows.append(new)
    await route.fulfill(status=200,content_type='application/json',body=json.dumps({'result':new}))
   else:
    # A valid deterministic zero-evidence briefing, not a paid inference.
    briefing={'ai_generated':False,'why':'No evidence recorded','supports':[],'contradicts':[],'missing':[],'next_action':None,'unresolved':None}
    await route.fulfill(status=200,content_type='application/json',body=json.dumps({'result':briefing}))
  await page.route('**/rest/v1/**',rest)
  async def local_requests(route):
   if route.request.method == 'POST':
    await rpc(route)
   else: await route.fallback()
  await page.route('http://localhost:8080/**',local_requests)
  await page.route('**/ai.gateway.lovable.dev/**',lambda route:route.abort())
  try:
   await page.goto('http://localhost:8080/dashboard')
   await expect(page.get_by_role('searchbox',name='Search work and decisions',exact=True)).to_be_visible()
   await page.get_by_role('button',name='Linked task fixture').click()
   dialog=page.get_by_role('dialog')
   await expect(dialog.get_by_role('link',name='Open linked decision',exact=True)).to_have_attribute('href','/decisions/'+D)
   await dialog.get_by_role('link',name='Open linked decision',exact=True).click()
   await expect(page.get_by_role('heading',name='Linked decision fixture',exact=True)).to_be_visible()
   print('PASS: non-decision work drawer opens its preserved linked decision')
   await page.goto('http://localhost:8080/dashboard')
   await expect(page.get_by_role('searchbox',name='Search work and decisions',exact=True)).to_be_visible()
   await page.clock.install()
   pending_mode=True
   await page.get_by_role('textbox',name='What are you trying to accomplish?',exact=True).fill('Prepare the launch checklist')
   submit=page.get_by_role('button',name='Let Axiora structure this',exact=True)
   await submit.click()
   await expect(submit).to_be_disabled()
   await page.clock.fast_forward(90001)
   await expect(page.get_by_role('status').filter(has_text=NOTICE)).to_be_visible()
   await expect(submit).to_be_disabled()
   await page.get_by_role('textbox',name='What are you trying to accomplish?',exact=True).press('Enter')
   assert calls==1, f'duplicate calls: {calls}'
   print('PASS: 90-second notice, disabled submit and Enter guard; one simulated request')
   release.set()
   await expect(page.get_by_role('button',name='Eventual task fixture')).to_be_visible()
   await expect(page.get_by_role('textbox',name='What are you trying to accomplish?',exact=True)).to_have_value('')
   await expect(page.get_by_text(NOTICE,exact=True)).to_have_count(0)
   print('PASS: eventual response is accepted, workspace refreshes and notice clears')
   fail_request=True; release.clear()
   await page.get_by_role('textbox',name='What are you trying to accomplish?',exact=True).fill('Keep this request after failure')
   await submit.click()
   await expect(submit).to_be_disabled()
   await page.clock.fast_forward(90001)
   await expect(page.get_by_text(NOTICE,exact=True)).to_be_visible()
   release.set()
   await expect(submit).to_be_enabled()
   await expect(page.get_by_role('textbox',name='What are you trying to accomplish?',exact=True)).to_have_value('Keep this request after failure')
   await expect(page.get_by_text(NOTICE,exact=True)).to_have_count(0)
   await expect(page.get_by_text("Axiora couldn't finish this AI request. Your input is unchanged. Please try again when you're ready.",exact=True)).to_be_visible()
   assert calls==2
   print('PASS: simulated provider failure clears waiting and preserves input with a safe error')
   await page.set_viewport_size({'width':608,'height':685})
   await page.get_by_role('button',name='Linked task fixture').click()
   await expect(page.get_by_role('dialog').get_by_role('link',name='Open linked decision',exact=True)).to_be_visible()
   await page.get_by_role('dialog').screenshot(path='/tmp/browser/wave1/mobile-drawer.png')
   print('PASS: linked-decision access remains visible on the current phone-size view')
   assert not errors, errors
  except Exception:
   print('URL:',page.url); print(await page.locator('body').aria_snapshot()); await page.screenshot(path='/tmp/browser/wave1/failure.png'); raise
  finally:
   release.set(); await browser.close()
asyncio.run(main())
