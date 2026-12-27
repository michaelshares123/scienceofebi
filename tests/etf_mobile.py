from playwright.sync_api import sync_playwright
import json,math,shutil
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
 t=b.new_page(viewport=dict(width=375,height=800))
 t.set_default_timeout(12000)
 errors=[]
 t.on('pageerror',lambda e:(errors.append(str(e)),print(str(e))))
 def route(r):
  u=r.request.url.split('local.test/')[-1]
  if 'ticker=' in u:
   key=u.split('ticker=')[1]
   r.fulfill(json=dict(ticker=key,reviewVersion=2,listing='2018-05-03',monthly=[dict(date=f'{2020+i//12}-{i%12+1:02}',returnPct=1+4*math.sin(i+ord(key[-1])),issues=[],events=[]) for i in range(48)]))
  elif u.endswith('.json'):r.fulfill(path=u,content_type='application/json')
  elif '.js?' in u:r.fulfill(path=u.split('?')[0],content_type='text/javascript')
  elif 'etf-audit' in u:r.fulfill(path='labs/etf-audit.html',content_type='text/html')
  else:r.fulfill(path='labs/explorer.html',content_type='text/html')
 t.route('**/*',route)
 t.goto('https://local.test/labs/explorer#us')
 t.check('#includeUS');t.click('#usTry')
 t.wait_for_timeout(500)
 print(t.inner_text('#error'),t.inner_text('#status'),t.inner_text('#usError'))
 assert t.is_visible('#qualityTitle') and not t.is_visible('#duel')
 print(t.inner_text('#qualityText'),t.inner_text('#checkStamp'))
 t.click('#reveal')
 print(t.inner_text('#future')[:480])
 t.click('#checks>summary')
 t.click('#runChecks')
 t.wait_for_function('!document.getElementById("runChecks").disabled',timeout=35000)
 print(t.inner_text('#reviewResults')[:370],t.inner_text('#stability')[:170])
 assert '300 of 300' in t.inner_text('#stability')
 print(t.evaluate('document.body.scrollWidth'))
 assert t.evaluate('document.body.scrollWidth')==375
 with t.expect_download() as result:t.click('#auditFile')
 report=json.load(open(result.value.path()))
 assert report['later']['used']<report['later']['cut'] and len(report['tests']['walk']['plan'])>1
 print('holdout',report['later'],'walk',report['tests']['walk']['model']['wealth'])
 t.goto('https://local.test/labs/explorer?groups#sleeves')
 t.click('#applyGroups')
 t.wait_for_timeout(250)
 print('groups',t.inner_text('#status'),t.inner_text('#error'),t.inner_text('#groupSummary'))
 assert t.is_visible('#reveal')
 t.click('#reveal')
 assert t.is_visible('#groupSummary')
 t.click('#sleeves>summary')
 t.click('#chips button:first-child')
 assert not t.is_visible('#output')
 t.goto('https://local.test/labs/etf-audit#SOXL.US')
 t.wait_for_selector('#result h3')
 print(t.inner_text('#result')[:220])
 assert 'SOXL.US' in t.inner_text('#result')
 assert 'portfolio statistics' in t.inner_text('#math')
 t.fill('#ticker','DGPR')
 t.click('#find button')
 print(t.inner_text('#result'))
 assert t.evaluate('document.body.scrollWidth')==375
 assert not errors
 print('PASS mobile controls, evidence, dated holdout, seeded checks and downloaded report')
