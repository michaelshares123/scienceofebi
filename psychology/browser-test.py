"""Run against a locally served copy of the repository with Playwright."""
import os
from playwright.sync_api import sync_playwright
url=os.environ.get("SITE_BASE","http://127.0.0.1:8174/") 
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':375,'height':812})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.route('https://**',lambda r:r.abort())
 t.set_default_timeout(3000)
 t.goto(url+'psychology/')
 ev=t.evaluate
 def route(name):
  t.evaluate('''n=>{location.hash=n}''',name)
  t.wait_for_timeout(30)
  assert ev("document.body.scrollWidth<=innerWidth"),name
  assert not errors,errors
 assert ev("[labList.length,toolsList.length,dimensions.length,Object.keys(papers).length]")==[20,12,12,42]
 assert ev("Object.keys(papers).every(k=>evidenceLevel(k)!=='Read the methods')")
 assert ev('glossaryRefs.length===glossary.length')
 for i in range(1,21):
  route('lab/'+str(i))
  n=ev("""()=>{let n=0;while(document.querySelector('#experiment')&&n<20){
 let f=document.querySelector('#experiment'),pick=f.querySelector('input');
 if(pick.type==='radio')pick.click();else pick.value=65;
 if(f.querySelector('select'))f.querySelector('select').selectedIndex=1;
 f.requestSubmit();n++}return n}""")
  assert 0<n<20 and t.locator('#again').count()==1,(i,n,errors)
  assert ev('db.logs.length')==i
  assert ev('document.body.scrollWidth<=innerWidth'),i
 print('20 labs complete',flush=True)
 route('assessment')
 for i in range(12):
  ev("()=>{document.querySelectorAll('input[value=\"2\"]').forEach(n=>n.click()); document.querySelector('#assessment').requestSubmit()}")
  t.wait_for_timeout(35)
 assert ev('db.answers.length')==60 and t.locator('progress').count()==12,errors
 assert ev("dimensions.every((d,i)=>score(i,db.answers)===50)")
 print('60 answers and 12 scores',flush=True)
 for i in range(1,13):
  route('tool/'+str(i))
  t.click('#calc button')
  assert t.locator('#storeRun').count()==1,(i,errors,t.inner_text('#output'))
  t.click('#storeRun')
  assert ev('document.body.scrollWidth<=innerWidth'),i
 print('12 calculators',flush=True)
 route('simulation')
 t.fill('[name=scenario]','Testing <script>text</script> & "quotes"')
 t.click('#sim button')
 t.click('#storeRun')
 t.select_option('[name=method]','bb')
 assert not t.inner_text('#output')
 t.fill('[name=history]','10, -20')
 t.click('#sim button')
 assert '12–6,000' in t.inner_text('#output')
 t.fill('[name=history]','1,2,3,4,-30,2,1,2,3,4,5,6')
 t.click('#sim button')
 t.click('#storeRun')
 assert ev("db.runs.length")==14
 assert ev("db.runs[0].params.history.startsWith('1,2,3')")
 t.pdf(path='/tmp/report.pdf')
 route('journal')
 ev("""()=>{document.querySelectorAll('textarea').forEach(x=>x.value='<b>Hello</b>'); document.querySelector('input[name=prob]').value='75';document.querySelector('#entry').requestSubmit()}""")
 assert '<b>Hello</b>' in t.inner_text('main')
 ev("()=>{db.journal[0].when='2021-01-31T12:00:00Z';save();render()}")
 for i in range(4):
  ev("""()=>{let f=document.querySelector('[data-review]'); f.querySelectorAll('textarea').forEach(x=>x.value='Good');f.requestSubmit()}""")
 assert ev('Object.keys(db.journal[0].reviews).length')==4
 route('dashboard')
 t.reload()
 assert ev("db.logs.length===20&&db.answers.length===60&&db.runs.length===14")
 ev("document.querySelector('[data-load]').click()")
 t.wait_for_selector('#storeRun')
 assert ev("document.querySelector('[name=method]').value")== 'bb'
 route('research')
 t.fill('#filter','framing')
 assert 'matching' in t.inner_text('#matches')
 t.click('#theme')
 for w in [320,390,768,1440]:
  t.set_viewport_size({'width':w,'height':850})
  for s in ['home','labs','tools','assessment','dashboard','journal','research','simulation','lab/1','tool/12']:
   route(s)
   if s=='home' and w==1440:t.screenshot(path='/tmp/desktop.png')
 t.goto(url+'custom-etf/index.html')
 ev("""()=>{selected.clear();selected.set('A200',60);selected.set('BGBL',40);render();document.querySelector('#returns').value='date,A200,BGBL\\n'+Array.from({length:12},(_,i)=>'2024-'+('0'+(i+1)).slice(-2)+',2,-1').join('\\n');document.querySelector('#sendHistory').click()}""")
 t.wait_for_selector('#sim')
 assert t.input_value('[name=history]')==', '.join(['0.8']*12)
 t.goto(url+'scenario-lab/index.html')
 ev("document.querySelector('#original').value='intent';document.querySelector('#sendPsych').click()")
 t.wait_for_selector('#sim')
 assert t.input_value('[name=scenario]').startswith('intent')
 print('Paired simulation, reopening, journal reviews, responsive widths and integration passed',errors,flush=True)
 assert not errors
