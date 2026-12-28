from playwright.sync_api import sync_playwright
import json,math,shutil,statistics

def check_pair_download(report):
 # Recompute each trial from raw monthly returns using direct portfolio
 # arithmetic, without calling the browser's covariance or optimiser code.
 dates=report['settings']['dates']
 s=report['sourceComparison']
 included=[i for i,m in enumerate(dates) if s['from']<=m<=s['to']]
 values=[report['rows'][i] for i in included]
 assert len(included)==s['months']>=12
 assert report['settings']['step']==1 and report['settings']['fees']==[0,0]
 rate=report['settings']['rf']
 def best(z):
  def objective(k):
   series=[(a*k+b*(100-k))/100 for a,b in z]
   return (12*statistics.fmean(series)-rate)/(statistics.stdev(series)*math.sqrt(12))
  return max(range(101),key=objective)/100
 base=best(values)
 assert abs(base-s['feed']['weights'][0])<1e-9
 sources=report['sources']
 exchange=[[x-sources[j]['asx'][dates[i]]/100 for j,x in enumerate(report['rows'][i])] for i in included]
 assert abs(best(exchange)-s['asx']['weights'][0])<1e-9
 for key,z in [('feed',values),('asx',exchange)]:
  assert abs(statistics.correlation(*zip(*z))-s['pairs'][0][key])<1e-10
 expected={(dates[i],v['name']) for i in included for v in sources if abs(v['asx'][dates[i]])>.01}
 assert expected=={(x['date'],x['fund']) for x in s['individual']}
 for x in s['individual']:
  k=included.index(dates.index(x['date']))
  j=report['names'].index(x['fund'])
  trial=[r.copy() for r in values]
  trial[k][j]=exchange[k][j]
  assert abs(best(trial)-base-x['firstChange'])<1e-9
 if report['names']==['EXUS','G200']:
  q=s['recent']
  assert q['dates']==dates[-12:]==[x['date'] for x in q['months']]
  for key in ('site','asx','cboe'):
   z=[x[key] for x in q['months']]
   assert abs(best(z)-q[key]['weights'][0])<1e-9
   assert abs(statistics.correlation(*zip(*z))-q[key]['rho'])<1e-10
   for j,seq in enumerate(zip(*z)):
    assert abs(math.prod(1+x for x in seq)-1-q[key]['growth'][j])<1e-10
   print('LIVE THIRD',key,q[key])
  if dates[-1]=='2026-11':
   # Published monthly cells as checked separately in the Cboe PDFs.
   assert [round(x['cboe'][1]*100,2) for x in q['months']]==[1.80,2.47,6.22,-10.52,2.66,1.16,1.44,3.01,1.95,-3.71,1.64,.76]
 print('LIVE PAIR CHECK',report['names'],s['from'],s['to'],len(expected),s['feed'],s['asx'],s['pairs'],s['individual'][:2])
def check_locked_download(report):
 s=report['settings']
 assert report['names']==['EXUS','G200','DAVA','DGSM','DGVA']
 assert s['lo'][:2]==s['hi'][:2]==[.6,.2] and s['cap']==.3
 assert s['exposure']==[0,1,1,0,0] and not s['gross']
 assert s['current']==[.6,.2,.1,.05,.05]
 assert s['fees']==[0]*5 and s['step']==1
 dates=s['dates']
 assert len(dates)==len(report['rows'])>=12
 candidates=[[60,20,a,b,20-a-b] for a in range(11) for b in range(21-a)]
 assert len(candidates)==report['gridCount']==176
 def ratio(w,values):
  z=[math.fsum(x*k/100 for x,k in zip(m,w)) for m in values]
  return (statistics.fmean(z)*12-s['rf'])/(statistics.stdev(z)*math.sqrt(12))
 def check(values,w):
  result=max(candidates,key=lambda k:ratio(k,values))
  assert all(abs(a/100-b)<1e-10 for a,b in zip(result,w)),(result,w)
  return result,ratio(result,values)
 print('LIVE LOCKS',dates[0],dates[-1],len(candidates),'original',ratio([60,20,10,5,5],report['rows']),'best',check(report['rows'],report['selected']))
 audit=report.get('sourceComparison')
 if audit:
  indices=[i for i,m in enumerate(dates) if audit['from']<=m<=audit['to']]
  exchange=[[x-report['sources'][j]['asx'][dates[i]]/100 for j,x in enumerate(report['rows'][i])] for i in indices]
  print('LIVE LOCKS ASX',audit['from'],audit['to'],check(exchange,audit['asx']['weights']))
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
   r.fulfill(json=dict(ticker=key,reviewVersion=2,cashReview='2026-12-28',revision=6,listing='2018-05-03',monthly=[dict(date=f'{2020+i//12}-{i%12+1:02}',returnPct=1+4*math.sin(i+ord(key[-1])),issues=[],events=[]) for i in range(48)]))
  elif u.endswith('.json'):r.fulfill(path=u,content_type='application/json')
  elif '.js?' in u:r.fulfill(path=u.split('?')[0],content_type='text/javascript')
  elif 'etf-audit' in u:r.fulfill(path='labs/etf-audit.html',content_type='text/html')
  else:r.fulfill(path='labs/explorer.html',content_type='text/html')
 t.route('**/*',route)
 t.goto('https://local.test/labs/explorer#us')
 t.check('#includeUS');t.click('#usTry')
 t.wait_for_selector('#qualityTitle:visible')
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
 t.wait_for_selector('#reveal:visible')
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
 assert 'market comparisons' in t.inner_text('#result')
 t.fill('#ticker','A200')
 t.click('#find button')
 t.wait_for_selector('#result h3:has-text("A200")')
 t.click('#result details>summary')
 assert 'Cboe' in t.inner_text('#result')
 print('PASS exchange comparison references and event diagnostics')
 t.fill('#ticker','MAET')
 t.click('#find button')
 t.wait_for_selector('#result h3:has-text("MAET")')
 assert 'Issuer payments' in t.inner_text('#result')
 assert t.locator('#result a[href^="https://"]').count()>0
 assert 'Australian distributions' in t.inner_text('#reconcile')
 print(t.inner_text('#reconcile')[:340])
 if json.load(open('data/etf-checks.json')).get('sensitivity'):
  assert 'Australian fund pairs' in t.inner_text('#impact')
  t.click('#impact summary')
  assert 'A200 / VGS' in t.inner_text('#impact')
  assert t.evaluate('document.body.scrollWidth')==375
 t.fill('#ticker','SH.US')
 t.click('#find button')
 t.wait_for_selector('#result h3:has-text("SH.US")')
 assert '2022 full-year check' in t.inner_text('#result')
 assert 'rounding' in t.inner_text('#result')
 print('PASS mobile issuer evidence, US annual checks and NAV precision')
 t.fill('#ticker','DGPR')
 t.click('#find button')
 print(t.inner_text('#result'))
 assert t.evaluate('document.body.scrollWidth')==375
 assert not errors
 print('PASS mobile controls, evidence, dated holdout, seeded checks and downloaded report')

 # A separate, unmocked page checks what a visitor can currently open.
 # The source audit and calculator can deploy at different times.
 import os
 if os.environ.get('TEST_AU')=='1':
  live=b.new_page(viewport=dict(width=375,height=800))
  live.set_default_timeout(35000)
  issues=[]
  live.on('pageerror',lambda error:issues.append(str(error)))
  site='https://scienceofebi.pages.dev/labs/'
  def visit(page,selector):
   response=live.goto(site+page,wait_until='domcontentloaded')
   assert response.ok, response.status
   live.wait_for_selector(selector)
  def compare():
   live.click('#load')
   live.wait_for_selector('#qualityTitle:visible')
   print('LIVE',live.inner_text('#qualityTitle'),live.inner_text('#qualityText')[:225])
   assert live.evaluate('document.body.scrollWidth')==375
  # Give the scheduled verification time to finish when a new cash book is published.
  import time
  version=json.load(open('data/etf-payments.json'))['revision']
  for trial in range(14):
   checked=live.request.get('https://scienceofebi.pages.dev/data/etf-checks.json',headers={'Cache-Control':'no-cache'})
   if checked.ok and checked.json().get('revision')==version:break
   print('Awaiting matching public payment review',version)
   if trial<13:time.sleep(20)
  else:raise AssertionError('The published source report has not caught up to the payment ledger')
  visit('etf-audit#MAET','#result h3')
  assert 'Issuer payments' in live.inner_text('#result')
  print('LIVE AUDIT',live.inner_text('#stamp'),live.inner_text('#counts'),live.inner_text('#impact')[:220],live.inner_text('#reconcile')[:280])
  assert 'Australian distributions' in live.inner_text('#reconcile')
  assert 'Australian fund pairs' in live.inner_text('#impact')
  live.click('#byMonth summary')
  published_months=live.locator('#byMonth tbody tr').count()
  assert published_months==len(checked.json()['monthlyReview']) and published_months>=119
  assert '2019-09' in checked.json()['monthlyReview']
  assert live.locator('#byMonth tbody tr a').count()==published_months
  print('LIVE WORKBOOKS',published_months,live.locator('#byMonth p').first.inner_text()[:180])
  assert live.evaluate('document.body.scrollWidth')==375
  live.click('#coverageList summary')
  assert live.locator('#coverageList tbody tr').count()>=1
  print('LIVE COVERAGE',live.inner_text('#missing')[:510])
  assert live.evaluate('document.body.scrollWidth')==375
  visit('explorer','#load')
  compare()
  assert 'A200' in live.inner_text('#qualityNames') and 'VGS' in live.inner_text('#qualityNames')
  assert live.is_visible('#reveal') and not live.is_visible('#duel')
  live.click('#reveal')
  live.wait_for_selector('#duel:visible')
  print('LIVE A200 / VGS',live.inner_text('#duel')[:250])
  print('LIVE SOURCE TEST',live.inner_text('#sourceImpact')[:250])
  assert live.locator('#sourceImpact summary').count(), 'A200 and VGS lack a continuous matched reference period'
  if live.locator('#sourceImpact summary').count():
   live.click('#sourceImpact summary')
   assert 'ASX estimate' in live.inner_text('#sourceImpact')
   assert live.is_visible('#singleMonth')
   assert live.evaluate('document.body.scrollWidth')==375
   live.click('#checks>summary')
   with live.expect_download() as data:live.click('#auditFile')
   check_pair_download(json.load(open(data.value.path())))
  live.click('button[aria-label="Remove A200"]')
  assert not live.is_visible('#duel')
  live.fill('#query','MAET')
  live.click('#hits button:has-text("MAET")')
  compare()
  assert 'MAET' in live.inner_text('#qualityNames')
  assert 'Comparison withheld' in live.inner_text('#qualityTitle')
  assert 'MAET' in live.inner_text('#qualityText') and not live.is_visible('#reveal')
  assert live.is_visible('#dateChoice button'),live.inner_text('#qualityText')
  if live.is_visible('#dateChoice button'):
   print('LIVE PERIOD',live.inner_text('#dateChoice')[:260])
   live.click('#dateChoice button')
   assert not live.is_visible('#duel') and live.is_visible('#reveal')
   live.click('#reveal')
   live.wait_for_selector('#duel:visible')
   live.click('#checks>summary')
   with live.expect_download() as record:live.click('#auditFile')
   output=json.load(open(record.value.path()))
   dates=output['settings']['dates']
   assert dates[0]>='2024-07' and dates[0]==output['excludedPeriod']['from']
   assert len(dates)==len(output['rows'])==output['excludedPeriod']['length']
   maet=next(x for x in output['sources'] if x['name']=='MAET')
   for month in ('2025-06','2026-06'):
    if month in dates:
     assert abs(maet['asx'][month])<=.01 and maet['matches'][month]
     print('LIVE MAET',month,maet['per'][month]['returnPct'],maet['asx'][month])
   live.locator('details').filter(has=live.locator('#raw')).last.locator('summary').first.click()
   with live.expect_download() as core:live.click('#raw')
   lines=open(core.value.path()).read().splitlines()[1:]
   assert [line.split(',')[0] for line in lines]==dates
   live.click('#dateChoice button')
   assert not live.is_visible('#duel') and 'Comparison withheld' in live.inner_text('#qualityTitle')
   print('PASS explicit date exclusion, CSV and audit exports and restoration of the original hold')
  visit('explorer?check=pair#exus-g200','#qualityTitle:visible')
  assert 'EXUS' in live.inner_text('#qualityNames') and 'G200' in live.inner_text('#qualityNames')
  live.click('#reveal')
  live.click('#sourceImpact summary')
  assert live.is_visible('#threeSources')
  assert live.is_visible('#singleMonth') and live.evaluate('document.body.scrollWidth')==375
  live.click('#checks>summary')
  with live.expect_download() as data:live.click('#auditFile')
  check_pair_download(json.load(open(data.value.path())))
  visit('explorer?check=locks','#preset')
  live.click('#preset')
  live.wait_for_selector('#qualityTitle:visible')
  print('LIVE PRESET',live.inner_text('#qualityText'))
  assert live.is_visible('#reveal') and not live.is_visible('#duel')
  live.click('#reveal')
  assert live.evaluate('document.body.scrollWidth')==375
  live.click('#checks>summary')
  with live.expect_download() as record:live.click('#auditFile')
  check_locked_download(json.load(open(record.value.path())))
  for trial in range(14):
   eventfile=live.request.get('https://scienceofebi.pages.dev/data/etf-events.json',headers={'Cache-Control':'no-cache'})
   if eventfile.ok and all(eventfile.json()['annual'].get(t,{}).get('calendar') for t in ('SH','QLD')):break
   if trial<13:time.sleep(20)
  else:raise AssertionError('US issuer checks unavailable')
  visit('explorer?check=us#us','#includeUS')
  live.check('#includeUS')
  live.select_option('#usPick','SH.US')
  compare()
  assert 'SH.US' in live.inner_text('#qualityNames')
  assert live.is_visible('#reveal') and not live.is_visible('#duel')
  live.select_option('#usPick','QLD.US')
  compare()
  assert live.is_visible('#reveal') and not live.is_visible('#duel')
  live.click('#reveal')
  live.click('#checks>summary')
  with live.expect_download() as record:live.click('#auditFile')
  output=json.load(open(record.value.path()))
  for key,m in [('SH.US','2022-09'),('QLD.US','2023-09')]:
   fund=next(x for x in output['sources'] if x['name']==key)
   row=fund['actions'][m]
   assert row['calendar']['excluded'] in row['cash']
   assert abs(row['vendorNavGap'])>.10 and abs(row['navGap'])<=.01
   assert m in output['settings']['dates']
   print('LIVE US CASH',key,m,row)
   visit('etf-audit?cash='+key+'#'+key,'#issuerDates')
   assert row['calendar']['excluded'] in live.inner_text('#issuerDates')
   assert live.evaluate('document.body.scrollWidth')==375
  # Exercise real 503 responses and the corroborated monthly fallback.
  available=eventfile.json()['coverage']['review']
  metals=[t for t in ('PMGOLD','ETPMPD','ETPMPM','ETPMPT') if available.get(t,{}).get('priceReturns')]
  if metals:
   visit('explorer?check=metals','#load')
   live.click('button[aria-label="Remove VGS"]')
   for ticker in metals:
    live.fill('#query',ticker)
    live.click('#hits button:has-text("'+ticker+'")')
   compare()
   assert live.is_visible('#reveal') and not live.is_visible('#duel')
   live.click('#reveal')
   live.click('#checks>summary')
   with live.expect_download() as record:live.click('#auditFile')
   proof=json.load(open(record.value.path()))
   months=proof['settings']['dates']
   assert len(months)==12 and proof['names']==['A200']+metals
   for j,t in enumerate(metals,start=1):
    source=proof['sources'][j]
    assert source['exchangeOnly'] and source['matched']
    for i,m in enumerate(months):
     assert abs(proof['rows'][i][j]*100-available[t]['priceReturns'][m])<1e-8
     if m in available[t]['missing']:assert 'Cboe monthly reference unavailable' in source['per'][m]['issues']
    print('LIVE MONTHLY CLOSES',t,months[0],months[-1],source['review']['annualCloseGap'])
   assert live.evaluate('document.body.scrollWidth')==375
  if 'AEAE' in available:
   visit('explorer?check=withheld','#load')
   live.fill('#query','AEAE')
   live.click('#hits button:has-text("AEAE")')
   live.click('#load')
   live.wait_for_selector('#status a:visible')
   assert not live.is_visible('#duel') and not live.is_visible('#reveal')
   assert live.locator('#status a').first.get_attribute('href')=='/labs/etf-audit#AEAE'
   print('LIVE MISSING',live.inner_text('#status'))
  assert not issues,issues
  print('PASS deployed audit, mobile explorer, Australian holds, issuer evidence and US cash checks')
