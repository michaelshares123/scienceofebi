/* ETF explorer diagnostics. Inputs are monthly decimals, gaps are percentage points. */
globalThis.ETFReview=(()=>{
'use strict'
const month=(s,n=0)=>{const d=new Date(s+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7)}
const validMonth=d=>/^\d{4}-(0[1-9]|1[0-2])$/.test(d)
const validDate=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
const today=()=>new Date().toISOString().slice(0,10)
const mean=x=>sum(x)/x.length
const range=(a,l=.025,h=.975)=>{
 const z=a.filter(Number.isFinite).sort((a,b)=>a-b),n=z.length
 if(!n||n<.95*a.length)return null
 const q=p=>{let j=p*(n-1),k=Math.floor(j);return z[k]+(j-k)*(z[Math.min(k+1,n-1)]-z[k])}
 return [q(l),q(.5),q(h)]
}
function corr(rows,i,j){
 let x=0,y=0,xx=0,yy=0,xy=0,n=0
 for(const r of rows){
  const u=r[i]-x,v=r[j]-y
  x+=u/++n;y+=v/n;xx+=u*(r[i]-x);yy+=v*(r[j]-y);xy+=u*(r[j]-y)
 }
 return xx>1e-18&&yy>1e-18?Math.max(-1,Math.min(1,xy/Math.sqrt(xx*yy))):null
}
function draw(rows,L,rand){
 const z=[]
 while(z.length<rows.length){
  const k=Math.floor(rand()*(rows.length-L+1))
  for(let i=0;i<L&&z.length<rows.length;i++)z.push(rows[k+i])
 }
 return z
}
function rolling(rows,names,dates){
 const pairs=[]
 for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){
  const pair={i,j,label:names[i]+' / '+names[j],overall:corr(rows,i,j),windows:{}}
  for(const len of [12,36,60]){
   const values=[]
   for(let k=len;k<=dates.length;k++)values.push([dates[k-1],corr(rows.slice(k-len,k),i,j)])
   pair.windows[len]=values
  }
  let change=-1
  for(let k=0;k<rows.length;k++){
   const v=corr(rows.filter((_,u)=>u!==k),i,j)
   if(pair.overall!=null&&v!=null&&Math.abs(pair.overall-v)>change){
    change=Math.abs(pair.overall-v);pair.without={date:dates[k],value:v}
   }
  }
  pairs.push(pair)
 }
 return pairs
}
function intervals(rows,c,pairs,weights,B=1000){
 if(rows.length<Math.max(36,c.block*6))return null
 const rand=rng(731),res=pairs.map(()=>[]),stats=weights.map(()=>({annual:[],vol:[],sh:[]}))
 for(let b=0;b<B;b++){
  const z=draw(rows,c.block,rand)
  pairs.forEach(({i,j},p)=>res[p].push(corr(z,i,j)))
  weights.forEach((w,i)=>{
   const a=z.map(r=>dot(r,w)),m=mean(a),s=Math.sqrt(12*sum(a.map(x=>(x-m)**2))/(a.length-1)),r=12*m-dot(w,c.fees)
   stats[i].annual.push(r);stats[i].vol.push(s);stats[i].sh.push(s>1e-10?(r-c.rf)/s:null)
  })
 }
 return {B,block:c.block,corr:res.map(x=>range(x)),portfolio:stats.map(obj=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,range(v)])))}
}
function pick(rows,c){return makePair(rows,c,search(rows,c,true))[1]?.w||null}
// Measure input sensitivity on the same months with the visitor's limits.
// Do not remove isolated months or reconstruct a gap without a matching snapshot.
function compareSources(items,rows,c){
 if(c.mode!=='history'||!items.every(x=>x.kind==='au')||critical(items,c.dates))return null
 const eligible=d=>items.every(x=>(x.matches?.[d]||x.sensitivityMatches?.[d])&&Number.isFinite(x.asx[d]))
 let end=c.dates.length
 while(end&&!eligible(c.dates[end-1]))end--
 let start=end
 while(start&&eligible(c.dates[start-1]))start--
 if(end-start<12)return null
 const values=rows.slice(start,end)
 const dates=c.dates.slice(start,end)
 const exchange=values.map((r,i)=>r.map((v,j)=>v-items[j].asx[dates[i]]/100))
 if(exchange.some(r=>r.some(x=>!Number.isFinite(x)||x<=-1)))return null
 const score=z=>{
  const searchResult=search(z,c,true)
  const [original,modelled]=makePair(z,c,searchResult)
  return {weights:modelled?.w||null,originalSharpe:original.sh,originalRisk:original.sd}
 }
 const feed=score(values),asx=score(exchange)
 const shift=feed.weights&&asx.weights?Math.max(...feed.weights.map((x,i)=>Math.abs(x-asx.weights[i]))):null
 const pairs=[]
 for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
  pairs.push({i,j,feed:corr(values,i,j),asx:corr(exchange,i,j)})
 }
 const approximate=dates.filter(d=>items.some(x=>!x.matches?.[d]))
 // For a pair, isolate one input at a time. Keep the month, the other
 // asset and all user constraints exactly as they were in the base case.
 const individual=[]
 if(items.length===2&&feed.weights)for(const [i,date] of dates.entries()){
  for(let j=0;j<2;j++){
   const gap=items[j].asx[date]
   if(Math.abs(gap)<=.01)continue
   const trial=values.slice()
   trial[i]=values[i].slice()
   trial[i][j]=exchange[i][j]
   const w=score(trial).weights
   individual.push({date,fund:items[j].name,site:values[i][j],estimate:exchange[i][j],gap,weights:w,
    firstChange:w?w[0]-feed.weights[0]:null,approximate:!items[j].matches?.[date]})
  }
 }
 individual.sort((a,b)=>(b.firstChange==null?Infinity:Math.abs(b.firstChange))-(a.firstChange==null?Infinity:Math.abs(a.firstChange))||Math.abs(b.gap)-Math.abs(a.gap))
 // Use identical dates for all three sources. Recover Cboe's published
 // two-decimal cell only if the saved gap ties back to the same ASX report.
 let recent=null
 if(items.length===2&&dates.at(-1)===c.dates.at(-1)&&!items.some(x=>x.exchangeOnly)){
  const period=dates.slice(-12),site=values.slice(-12),market=exchange.slice(-12)
  const third=market.map((row,i)=>row.map((v,j)=>{
   const estimate=100*v+items[j].cboe?.[period[i]]
   const cell=Math.round(estimate*100)/100
   return Number.isFinite(estimate)&&Math.abs(estimate-cell)<.0011&&cell!==0&&cell>-100&&cell<=300?cell/100:null
  }))
  if(third.every(r=>r.every(Number.isFinite))){
   const describe=z=>({...score(z),rho:corr(z,0,1),growth:items.map((_,j)=>z.reduce((acc,r)=>acc*(1+r[j]),1)-1)})
   const panels=[site,market,third].map(describe)
   const margin=c.goal==='sh'&&panels.every(r=>r.weights)?[site,market,third].map((z,i)=>{
    const {score}=model(z,c)
    const scores=panels.map(r=>score(r.weights).sh)
    return scores.every(Number.isFinite)?scores[i]-Math.min(...scores):null
   }):null
   recent={dates:period,site:panels[0],asx:panels[1],cboe:panels[2],margin,
    approximate:period.filter(d=>approximate.includes(d)),months:period.map((date,i)=>({date,site:site[i],asx:market[i],cboe:third[i]}))}
  }
 }
 return {from:dates[0],to:dates.at(-1),months:dates.length,approximate,feed,asx,shift,pairs,individual,recent}
}
function variants(rows,c){
 const list=[]
 function test(label,z,opts={}){
  const w=pick(z,{...c,...opts})
  list.push({label,w})
 }
 for(const n of [...new Set([rows.length,60,36,24,12])])if(n<=rows.length)test('Last '+n+' months',rows.slice(-n))
 for(const offset of [-.01,.01])test('Cash '+pct(c.rf+offset),rows,{rf:c.rf+offset})
 for(const mode of ['history','robust'])if(c.mode!==mode)test(mode==='history'?'Historical':'Lower co-movement',rows,{mode})
 let ix=0
 rows.forEach((r,i)=>{if(dot(r,c.current)<dot(rows[ix],c.current))ix=i})
 test('Omit worst original month · '+c.dates[ix],rows.filter((_,i)=>i!==ix))
 return list
}
function walk(rows,c){
 if(c.mode==='forward'||!c.release||rows.length<36)return null
 // The start is fixed before inspecting later performance. Include a final partial year.
 let start=24
 while(start<rows.length&&trainingSize(c,start)<24)start++
 if(rows.length-start<12)return null
 const plan=[],a={wealth:10000,peak:10000,dd:0,fees:0},b={...a}
 function step(state,target,r,reset){
  if(!state.wealth)return
  if(!state.w)state.w=target.slice()
  else if(reset){
   const fee=c.cost*state.wealth*sum(target.map((w,i)=>Math.abs(w-state.w[i])))
   state.wealth-=fee;state.fees+=fee;state.w=target.slice()
  }
  const pos=state.w.map((w,j)=>w*Math.max(0,1+r[j]-c.fees[j]/12)),g=sum(pos)
  state.wealth*=g
  if(g)state.w=pos.map(v=>v/g)
  check(Number.isFinite(state.wealth),'Check extreme returns in the annual test.')
  state.peak=Math.max(state.peak,state.wealth);state.dd=Math.min(state.dd,state.wealth/state.peak-1)
 }
 for(let cut=start;cut<rows.length;cut+=12){
  const n=trainingSize(c,cut),stop=Math.min(rows.length,cut+12)
  const w=pick(rows.slice(0,n),c)
  if(!w)return {error:'No feasible training mix at '+c.dates[cut]+'. No years were skipped.'}
  for(let k=cut;k<stop;k++){
   step(a,c.current,rows[k],c.policy==='monthly'||(c.policy==='annual'&&k===cut))
   step(b,w,rows[k],c.policy==='monthly'||k===cut)
  }
  plan.push({n,trainEnd:c.dates[n-1],wait:cut-n,from:c.dates[cut],to:c.dates[stop-1],w,original:a.wealth,model:b.wealth})
 }
 return {plan,original:a,model:b}
}
async function stability(rows,c,progress=()=>true,B=300){
 if(rows.length<Math.max(12,3*c.block)||c.mode==='forward')return null
 const rand=rng(211),solutions=[]
 let last=0
 for(let i=0;i<B;i++){
  if(performance.now()-last>55){
   if(!progress(i,B))return null
   await new Promise(resolve=>setTimeout(resolve,1))
   last=performance.now()
  }
  const w=pick(draw(rows,c.block,rand),c)
  if(w)solutions.push(w)
 }
 return {B,used:solutions.length,weights:c.current.map((_,j)=>{
  const a=solutions.map(w=>w[j])
  return {range:range(a,.05,.95),average:a.length?mean(a):null,nonzero:a.length?a.filter(v=>v>1e-9).length/a.length:null}
 })}
}

async function digest(points,precision=4){
 if(!globalThis.crypto?.subtle)return ''
 const s=Object.keys(points).sort().map(k=>k+'='+points[k].toFixed(precision)).join('|')
 const binary=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))
 return Array.from(new Uint8Array(binary),x=>x.toString(16).padStart(2,'0')).join('')
}
function checkUS(history,fx){
 for(const [t,h] of Object.entries(history))for(const [m,row] of Object.entries(h)){
  const [filed,id,usd,aud]=row
  check(validMonth(m)&&m<today().slice(0,7)&&validDate(filed)&&filed.slice(0,7)>m&&filed<=today()&&/^\d{10}-\d\d-\d{6}$/.test(id)&&Number.isFinite(usd)&&usd>-100&&Number.isFinite(aud)&&aud>-100,t+' has invalid filing metadata or an impossible return at '+m+'.')
  const prev=fx[month(m,-1)],now=fx[m]
  check([prev,now].every(x=>Number.isFinite(x)&&x>0)&&Math.abs((100+usd)*prev/now-100-aud)<1e-7,t+' failed the independent AUD conversion at '+m+'.')
 }
}
function exchangeHistory(report,t){
 const e=report?.events,c=e?.coverage,r=c?.review?.[t]
 const codes=['ETPMPD','ETPMPT','ETPMPM','PMGOLD']
 if(!codes.includes(t)||!report?.au?.[t]?.error?.includes('503')||!report.asOf||e?.parent!==report.asOf||!r?.priceReturns||r.exchange!=='ASX')return null
 if(!validMonth(c.end)||c.end>=today().slice(0,7)||c.end<month(today().slice(0,7),-2)||c.months?.length!==12||r.failed?.length!==0||!Array.isArray(r.missing))return null
 if(!Number.isFinite(r.annualCloseGap)||Math.abs(r.annualCloseGap)>.01||!r.listing||r.listing.slice(0,7)>=c.months[0])return null
 if(r.missing.length?!(r.missing.length===1&&r.missing[0]==='2025-12'&&c.months.includes('2025-12')):!r.annual?.fits)return null
 const per={},values=new Map(),asx={},matches={}
 for(const [i,d] of c.months.entries()){
  if(d!==month(c.end,i-11)||!e.sourcebooks?.[d]||e.sourcebooks[d]!==report.asxLinks?.[d]||!e.links?.[d])return null
  const v=r.priceReturns[d],g=r.closeChecks?.[d]
  if(!Number.isFinite(v)||v<=-85||v>300||!Number.isFinite(g?.asx)||Math.abs(g.asx)>.01)return null
  if(!r.missing.includes(d)){
   const cross=e.exchanges?.[t]?.[d]
   if(!Number.isFinite(g.cboe)||Math.abs(g.cboe)>.01||!Number.isFinite(cross)||Math.abs(g.asx-g.cboe-cross)>.000006)return null
  }
  per[d]={date:d,returnPct:v,issues:r.missing.includes(d)?['Cboe monthly reference unavailable']:[],events:[],asxReport:e.sourcebooks[d],cboeReport:e.links[d]}
  asx[d]=g.asx
  values.set(d,v)
  matches[d]=true
 }
 return {values,record:{kind:'au',exchangeOnly:true,version:'exchange',asx,matches,per,review:r,listing:r.listing}}
}
async function evidence(names,maps,raw,report){
 const out=[]
 for(const [i,name] of names.entries()){
  const series=maps[i],dates=[...series.keys()].sort(),t=name.replace(/\.US$/,'')
  const r=raw.get(name)||{},sec=r.kind==='sec',au=r.kind==='au'
  const latest=dates.at(-1),first=dates[0],gaps=[]
  check(dates.length>=12&&dates.every(d=>validMonth(d)&&d<today().slice(0,7)&&series.get(d)>-100&&series.get(d)<=100000),'Invalid, incomplete or future month for '+name+'.')
  for(let m=first;m<latest;m=month(m,1))if(!series.has(m))gaps.push(m)
  if(r.exchangeOnly){
   const vetted=exchangeHistory(report,name)
   check(vetted&&dates.length===12&&dates.every(d=>series.get(d)===vetted.values.get(d)),'Exchange history changed for '+name+'. Reload the comparison.')
   out.push({...vetted.record,name,t,first,latest,gaps,matched:true,checked:report.asOf,other:[],actionCheck:report.events.asOf,source:'ASX month-end price changes · checked against ASX total returns and Cboe reports'})
   continue
  }
  const ref=au?report?.au?.[t]:null,asx=ref?.asx||{}
  const points=sec?Object.fromEntries(dates.map(d=>[d,r.per[d][2]])):Object.fromEntries(Object.keys(asx).map(d=>[d,series.get(d)]))
  const expected=sec?report?.usSource?.[t]:ref?.digest
  const matched=Boolean(expected)&&Object.keys(points).length>0&&Object.values(points).every(Number.isFinite)&&(await digest(points))===expected
  // A small vendor revision to one point must not invalidate other months.
  const matches=au?Object.fromEntries(await Promise.all(Object.entries(points).map(async([d,v])=>[d,matched||Boolean(Number.isFinite(v)&&ref.monthlyChecks?.[d]&&(await digest({[d]:v})).slice(0,16)===ref.monthlyChecks[d])]))):{}
  // Three decimal matches permit a sensitivity estimate only. They never count
  // towards coverage or release a hold on a corrected distribution.
  const sensitivityMatches={}
  if(au&&ref?.sensitivityChecks)await Promise.all(Object.entries(points).map(async([d,v])=>{
   if(matches[d]||!Number.isFinite(v)||!ref.sensitivityChecks[d])return
   if((await digest({[d]:v},3)).slice(0,16)===ref.sensitivityChecks[d])sensitivityMatches[d]=true
  }))
  const other=sec?report?.issuer?.[t]:ref?.other
  const e=report?.events
  const cboe=au&&e?.parent&&e.parent===report?.asOf?Object.fromEntries(Object.entries(e.exchanges?.[t]||{}).filter(([d,v])=>Number.isFinite(v)&&e.links?.[d]&&e.sourcebooks?.[d]&&e.sourcebooks[d]===report.asxLinks?.[d])):{}
  const actions=sec&&report?.events?.usSource?.[t]===expected?report?.events?.us?.[t]:null
  out.push({...r,name,t,first,latest,gaps,matches,actions,actionCheck:report?.events?.asOf,kind:r.kind||'input',matched,asx,checked:report?.asOf||null,other:other||[],nav:sec?report?.nav?.[t]:null,
   sensitivityMatches,cboe,paymentDate:au?report?.paymentDate:null,paymentRevision:au?report?.revision:null,priorGaps:au?ref?.payments:null,
   source:au?'Yahoo Finance · AUD market prices with selected issuer checks':sec?'SEC N-PORT · fund total return (USD) → AUD via Fed H.10':'Your file · unverified'})
 }
 return out
}
function init(d,items,fiction){
 d.evidence=items||d.names.map(name=>({name,t:name,kind:fiction?'demo':'input',first:d.dates[0],latest:d.dates.at(-1),source:fiction?'Invented example':'Your file · unverified',gaps:[],other:[],asx:{}}))
 d.release=d.dates.map(m=>{
  const dates=d.evidence.map(x=>x.kind==='sec'?x.per[m][0]:x.kind==='au'?month(m,1)+'-28':x.kind==='demo'?m+'-28':null)
  return dates.every(Boolean)?dates.sort().at(-1):null
 })
}
function critical(items,dates){
 for(const x of items){
  if((x.kind==='au'&&!Object.keys(x.asx||{}).length)||(x.kind==='sec'&&!x.actions))return x.name+' has no available second-source check. Retry when the source report is available.'
  if(x.kind==='sec'&&!x.matched)return x.name+' no longer matches the US source report. Wait for the checks to update.'
 }
 for(const x of items)for(const d of dates){
  if(x.kind==='sec'&&Math.abs(x.actions?.[d]?.navGap)>.10)return x.name+' · '+d+' has a filing and reconstructed NAV difference above 0.10 percentage points.'
  if(x.kind!=='au')continue
  const row=x.per[d]
  if(row?.paymentReview?.findings?.some(p=>p.change==='conflict'))return x.name+' · '+d+' has an unresolved payment date, amount or unit change.'
  const change=row?.paymentReview?.corrected?Math.abs(row.returnPct-row.paymentReview.original):0
  if(change>1&&(!x.matches?.[d]||Math.abs(x.asx[d])>.01||!x.priorGaps?.[d]?.corrected||x.paymentDate!==x.cashReview||x.paymentRevision!==x.revision))return x.name+' · '+d+' has a large payment correction that still needs exchange confirmation.'
  if(Math.abs(x.asx?.[d])>5)return x.name+' · '+d+' had an exchange difference above 5 percentage points in the last audit.'
  if(row?.issues?.includes('Check split adjustment')||row?.issues?.includes('Invalid event'))return x.name+' · '+d+' has an unresolved corporate action.'
  if(Math.abs(row?.rebuildGapPP)>5)return x.name+' · '+d+' has a distribution rebuild difference above 5 percentage points.'
 }
 return null
}
function recentWindow(items,dates){
 // Offer only a contiguous suffix ending on the original date. Never splice out
 // a bad observation or look for a period with more attractive performance.
 if(!dates.length||critical(items,[]))return null
 for(let i=dates.length-1;i>=0;i--){
  const reason=critical(items,[dates[i]])
  if(!reason)continue
  const length=dates.length-i-1
  if(length<12)return null
  return {length,from:dates[i+1],to:dates.at(-1),excludedFrom:dates[0],excludedTo:dates[i],reason}
 }
 return null
}
function diagnose(items,dates,rows){
 const flags=[],details=[]
 for(const [i,x] of items.entries()){
  const notes=(d,why)=>flags.push([x.name,d,why])
  if(x.kind!=='demo'&&x.latest<month(today().slice(0,7),-1))notes(x.latest,'History ends before the last completed month')
  if(x.kind==='sec'&&!x.matched)notes('—','No matching US snapshot. Open the dated fund audit for the last comparison.')
  if(x.exchangeOnly)notes('—','Limited to 12 ASX closing-price changes. The two exchanges may share data suppliers.')
  if(x.kind==='au'&&!x.matched)notes('—','One or more source observations could not be matched. The table excludes comparison gaps on changed inputs.')
  if(x.kind==='au'&&!x.version)notes('—','Event feed unavailable')
  for(const d of x.gaps)notes(d,'Missing month in source history')
  for(const z of x.omitted||[])notes(z.date,z.reason)
  for(const [k,d] of dates.entries()){
   const value=rows[k][i],row=x.per?.[d],a=x.asx?.[d]
   if(Math.abs(value)>.4)notes(d,'Large monthly move · '+pct(value))
   if(k>=2&&value===rows[k-1][i]&&value===rows[k-2][i])notes(d,'Three identical returns in a row')
   if(x.kind==='au'){
    for(const issue of row?.issues||[])notes(d,issue)
    if(row?.paymentReview?.corrected)notes(d,'Issuer cash reinvested at the ex-date close. Original feed '+pct(row.paymentReview.original/100)+', revised '+pct(value)+'.')
    if(Number.isFinite(a)&&!x.matches?.[d])notes(d,'Month differs from the report or cannot be matched at four decimal places')
    if(x.matches?.[d]&&Number.isFinite(a)&&Math.abs(a)>.01)notes(d,'ASX gap '+fmt(a)+' pp')
    const cash=row?.paymentReview?.findings||[]
    const actions=[...(row?.events||[]).filter(e=>!cash.some(p=>p.day===e.day)).map(e=>e.kind+' '+e.day),...cash.map(p=>p.day+' '+p.change+' · $'+p.amount)]
    details.push([x.name,d,pct(value),row?.closeDate||'—',actions.join(', ')||'—',fmt(row?.rebuildGapPP),x.matches?.[d]?fmt(a):'—'])
   }else if(x.kind==='sec'){
    const events=x.actions?.[d],nav=events?.navGap
    if(x.matched&&Math.abs(nav)>.01)notes(d,'Rebuilt NAV differs by '+fmt(nav)+' pp after reported payments')
    if(events?.calendar)notes(d,'Vendor cash on '+events.calendar.excluded+' is absent from the issuer calendar. Omitted from the NAV check only. Filed return unchanged.')
    if(events?.rounding?.fits)notes(d,'Rounding could explain this gap. It remains unverified.')
    if(x.matched&&Math.abs(events?.rebuildGap)>.01)notes(d,'Market rebuild gap '+fmt(events.rebuildGap)+' pp')
    if(x.matched&&Math.abs(events?.marketGap)>1)notes(d,'Fund and market differ by '+fmt(events.marketGap)+' pp')
    if(events?.review)notes(d,events.review)
    const eventsText=[...(events?.cash||[]).map(v=>(events.calendar?.excluded===v?'Excluded from NAV check ':'Payment ex ')+v),...(events?.splits?Object.keys(events.splits).map(v=>'Split '+v):[]),x.nav?.split?.[d]].filter(Boolean).join(', ')
    details.push([x.name,d,pct(value),row[0],eventsText||'—',x.matched?fmt(events?.rebuildGap):'—',x.matched?fmt(nav):'—'])
   }
  }
  for(const z of x.other)if(x.matched&&z.margin!=null&&Math.abs(z.gap)>z.margin)notes(z.end,'Issuer difference outside rounding bounds · '+fmt(z.gap)+' pp over '+z.months+' months')
 }
 return {flags,details}
}
function band(x,f=fmt){return x?f(x[0])+' to '+f(x[2]):'—'}
const escapeText=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function render(d,c,rows,chosen){
 const dates=c.dates,items=d.evidence,names=d.names
 const {flags,details}=diagnose(items,dates,rows),demo=items[0].kind==='demo',stopReason=critical(items,dates)
 const span=dates[0]+' to '+dates.at(-1)
 $('qualityTitle').textContent=demo?'Practice data only':'These returns are not fully verified'
 $('qualityText').textContent=span+' · '+rows.length+' shared months. '+(demo?'These returns are invented.':flags.length+' items to review. '+(items.some(x=>x.kind==='sec')&&items.some(x=>x.kind==='au')?'This mixes fund values and traded prices. ':'')+(rows.length<36?'Too short for a separate later test. ':'')+'Historical results can change with corrections.')
 if(stopReason){
  $('qualityTitle').textContent='Comparison withheld'
  $('qualityText').textContent=stopReason+' Check the source details or remove the affected fund.'
  d.revealed=false
 }
 const choice=$('dateChoice')
 if(choice){
  choice.replaceChildren()
  const recent=stopReason?recentWindow(items,dates):null
  const explanation=document.createElement('p'),button=document.createElement('button')
  if(recent){
   explanation.textContent='You can test the last '+recent.length+' consecutive months. This leaves out everything from '+recent.excludedFrom+' through '+recent.excludedTo+'. The shorter period can give a different result.'
   button.textContent='Check '+recent.from+' to '+recent.to
   button.onclick=()=>{
    stop()
    const select=$('window')
    if(![...select.options].some(o=>Number(o.value)===recent.length))select.add(new Option(recent.length+' months',String(recent.length)))
    select.value=String(recent.length)
    $('end').min=recent.length
    d.exclusion=recent;d.revealed=false
    paint()
   }
   choice.append(explanation,button)
  }else if(d.exclusion||stopReason&&dates.length!==d.dates.length){
   if(d.exclusion&&dates[0]>=d.exclusion.from){
    explanation.textContent='Earlier data excluded through '+d.exclusion.excludedTo+'. '+d.exclusion.reason
    choice.append(explanation)
   }
   button.textContent='Check full history again'
   button.onclick=()=>{d.revealed=false;d.exclusion=null;$('reset').click()}
   choice.append(button)
  }
 }
 $('provisional').hidden=Boolean(stopReason)||(!demo&&!d.revealed)
 $('reveal').hidden=Boolean(stopReason)||!$('provisional').hidden
 $('reveal').onclick=()=>{if(stopReason)return;d.revealed=true;$('provisional').hidden=false;$('reveal').hidden=true}
 $('qualityNames').replaceChildren()
 for(const x of items){
  const p=document.createElement('p')
  p.textContent=x.name+' · through '+x.latest+' · '+x.source
  if(x.kind==='au'||x.kind==='sec'){
   const link=document.createElement('a')
   link.href='/labs/etf-audit#'+encodeURIComponent(x.name)
   link.textContent='Check '+x.name
   p.append(' · ',link)
  }
  $('qualityNames').append(p)
 }
 const stamp=items.find(x=>x.actionCheck)?.actionCheck
 const matchCount=x=>dates.filter(m=>x.kind==='au'?x.matches?.[m]:x.matched&&Number.isFinite(x.actions?.[m]?.navGap)).length
 $('checkStamp').textContent='Source report '+(items.find(x=>x.checked)?.checked||'unavailable')+(stamp?' · event report '+stamp:'')+'. The count covers only months with a matching input and a reference gap. The Australian check uses ASX reports and the US check uses rebuilt NAV. Inputs are compared to four decimal places. Matching does not establish accuracy.'
 $('coverage').innerHTML=table(['Fund','First','Latest','Checked months in window','Filing or close at window end'],items.map(x=>[x.name,x.first,x.latest,matchCount(x)+' of '+dates.length,x.kind==='sec'?x.per[dates.at(-1)][0]:x.per?.[dates.at(-1)]?.closeDate||'—']))
 $('warningTable').innerHTML=flags.length?table(['Fund','Month','Review point'],flags.map(a=>a.map(escapeText))):'No automated flags. Source coverage can still be incomplete.'
 $('evidenceTable').innerHTML=details.length?table(['Fund','Month','AUD','Filed / close','Events','Rebuild gap','Reference gap'],details.map(a=>a.map(escapeText))):'No source records for custom inputs.'
 const refs=items.flatMap(x=>x.other.map(z=>[x.name,z.end,z.months,z.basis,fmt(z.gap),x.matched?'Matched snapshot':'Snapshot only']))
 $('externalTable').innerHTML=refs.length?table(['Fund','To','Months','Reference','Gap (pp)','Inputs'],refs.map(a=>a.map(escapeText))):'No extra checkpoints available.'
 const settings=Object.fromEntries(['mode','goal','rf','step','lo','hi','fees','cap','intl','policy','cost','block','lvr','loan','target','gross','au','exposure','forecast','group','current','dates','release'].map(k=>[k,c[k]]))
 if(c.cap===Infinity)settings.cap='unlimited'
 const report={version:2,status:demo?'Fictional':'Provisional, incomplete source verification',units:'Returns and weights in decimals. Reference and event gaps in percentage points. US source rows are [filing date, accession, USD percent, AUD percent].',names,settings,rows,flags,sources:items,selected:chosen.w,gridCount:c.result.count,reference:$('reference').selectedOptions[0].text,metrics:c.duel.stats,later:c.later??null,tests:'Not run'}
 if(d.exclusion&&dates[0]>=d.exclusion.from)report.excludedPeriod=d.exclusion
 const panel=$('sourceImpact')
 if(panel)panel.hidden=true
 panel?.replaceChildren()
 if(panel&&!stopReason&&!demo&&items.every(x=>x.kind==='au'&&!x.exchangeOnly)&&c.mode==='history'){
  const effect=compareSources(items,rows,c)
  report.sourceComparison=effect
  panel.hidden=false
  if(!effect)panel.textContent='A second calculation needs 12 consecutive months that match the audit for every fund. There is no such recent run here.'
  else{
   const {feed,asx,shift,pairs,from,to,months}=effect
   const outcome=shift==null?'One source gave no feasible result.':shift<1e-8?'The model picked the same weights.':'The biggest weight change was '+(100*shift).toFixed(2)+' percentage points.'
   panel.innerHTML='<b>Does the source change the result?</b><p>'+outcome+' We compared '+months+' months from '+from+' to '+to+'.</p><details><summary>Compare weights, risk and correlations</summary><p>We kept your rules, objective and original weights fixed. Both runs use the latest continuous overlap with matching inputs. That can be shorter than your chosen history. We estimate ASX returns by subtracting the recorded gaps. Small differences can change close results.</p>'+table(['Model weight','Site','ASX estimate'],names.map((x,i)=>[x,pct(feed.weights?.[i]),pct(asx.weights?.[i])]))+table(['Original mix','Site','ASX estimate'],[['Annual volatility',pct(feed.originalRisk),pct(asx.originalRisk)],['Sharpe',fmt(feed.originalSharpe),fmt(asx.originalSharpe)]])+table(['Correlation','Site','ASX estimate'],pairs.map(x=>[names[x.i]+' / '+names[x.j],fmt(x.feed),fmt(x.asx)]))+'<p>Gaps use five decimals in percentage points. '+effect.approximate.length+' months matched only to three decimals for at least one fund. This estimate never clears a warning. Neither result is a forecast.</p></details>'
  }
 }
 const sensitivity=report.sourceComparison
 if(sensitivity?.recent){
  const q=sensitivity.recent,choices=[q.site,q.asx,q.cboe],labels=['Site','ASX estimate','Cboe']
  const area=document.createElement('div')
  area.id='threeSources'
  const toText=x=>Number.isFinite(x)?x.toFixed(4):'—'
  const diffs=q.months.flatMap(r=>names.map((name,i)=>[name,r.date,r.site[i],r.asx[i],r.cboe[i]]))
  diffs.sort((a,b)=>Math.abs(b[2]-b[3])-Math.abs(a[2]-a[3]))
  area.innerHTML='<h4>What does a third source show?</h4><p>Same 12 months, '+q.dates[0]+' to '+q.dates.at(-1)+'. The weights use your current rules. A single year is a short sample. ASX and Cboe can share suppliers.</p>'+table(['Input',...names,'Correlation'],choices.map((x,i)=>[labels[i],...names.map((_,j)=>pct(x.weights?.[j])),toText(x.rho)]))+
   (q.margin?.every(Number.isFinite)?'<p>Using the site returns, the Sharpe ratio changes by at most '+toText(q.margin[0])+' across those three mixes. Small score differences can produce very different weights.</p>':'')+
   table(['12-month growth',...labels],names.map((name,j)=>[name,...choices.map(x=>pct(x.growth[j]))]))+
   '<p>Largest gaps between the site and ASX for these dates</p>'+table(['Fund','Month','Site','ASX estimate','Cboe'],diffs.slice(0,4).map(([name,date,...values])=>[name,date,...values.map(x=>pct(x))]))+
   '<p>We use recorded differences from the same ASX workbook to recover Cboe’s rounded monthly figures. '+q.approximate.length+' months matched only at three decimals. The audit download includes all 12 months.</p>'
  panel.querySelector('details').append(area)
 }
 if(sensitivity?.individual?.length){
  const list=sensitivity.individual
  const change=x=>x.firstChange==null?'No feasible mix':(x.firstChange>1e-8?'+':'')+(100*x.firstChange).toFixed(2)+' pp'
  const details=document.createElement('div')
  details.id='singleMonth'
  details.innerHTML='<h4>Which months move the result?</h4><p>We replaced one return at a time with the ASX estimate and kept every other input fixed. The last column shows the change in the weight of '+escapeText(names[0])+' in percentage points (pp). These changes do not add up. A difference alone cannot tell us which source is right.</p>'+table(['Fund','Month','Site','ASX estimate',escapeText(names[0])+' change'],list.slice(0,5).map(x=>[escapeText(x.fund),x.date,pct(x.site),pct(x.estimate),change(x)]))+'<p>Showing '+Math.min(5,list.length)+' of '+list.length+' gaps above 0.01 percentage points, largest weight effects first. The audit download includes every test.</p>'
  panel.querySelector('details').append(details)
 }
 c.review=report
 const live=()=>c.review===report&&config===c&&!$('output').hidden
 const run=$('runChecks')
 run.disabled=false;$('reviewResults').replaceChildren();$('stability').replaceChildren()
 $('auditFile').onclick=()=>download('ETF-audit.json',JSON.stringify(report,null,2),'application/json')
 const fire=$('resample')
 fire.disabled=rows.length<3*c.block||c.mode==='forward'
 fire.onclick=async()=>{
  stop();fire.disabled=true
  try{
   const s=await stability(rows,c,(i,b)=>{if(!live())return false;$('stability').textContent='Testing sample '+(i+1)+' of '+b+'…';return true})
   if(!live()||!s)return
   report.stability=s
   $('stability').innerHTML='<p>'+s.used+' of '+s.B+' resamples had a feasible result. The middle 90% shows how much the selected weight moved. A fixed weight cannot move.</p>'+table(['Fund','Average','Median','Middle 90%','Used'],s.weights.map((x,i)=>[names[i],pct(x.average),pct(x.range?.[1]),band(x.range,pct),pct(x.nonzero)]))
  }catch(e){if(live())$('stability').textContent=e.message}finally{if(live())fire.disabled=false}
 }
 run.onclick=async()=>{
  stop();run.disabled=true;$('reviewResults').textContent='Testing other windows and fitting each year…'
  try{
   await new Promise(resolve=>setTimeout(resolve,20))
   if(!live())return
   const pairs=rolling(rows,names,dates),ci=intervals(rows,c,pairs,[c.current,chosen.w]),stress=variants(rows,c),later=walk(rows,c)
   report.tests={pairs,ci,stress,walk:later}
   const line=z=>z.length?fmt(z.at(-1)[1]):'—'
   let html='<h3>Did they move together?</h3><p>1 means they moved in step. Negative numbers mean they tended to move in opposite directions. The last three columns use the latest complete window.</p>'
   html+=table(['Pair','All','Approx. 95% interval','12m','36m','60m'],pairs.map((a,i)=>[a.label,fmt(a.overall),band(ci?.corr[i]),...[12,36,60].map(k=>line(a.windows[k]))]))
   html+='<details><summary>Every rolling correlation and influential month</summary><p>Each row ends in the month shown. The omission check removes one month at a time and shows the largest change in the full correlation.</p>'+table(['Pair','Omit','Revised'],pairs.map(x=>[x.label,x.without?.date||'—',fmt(x.without?.value)]))+table(['Pair','End','12m','36m','60m'],pairs.flatMap(x=>dates.slice(11).map((m,k)=>[x.label,m,...[12,36,60].map(len=>fmt(x.windows[len][k+12-len]?.[1]))])))+'</details>'
   html+='<h3>How uncertain are the estimates?</h3>'+(ci?table(['Fixed split','Annual mean','Volatility','Sharpe'],ci.portfolio.map((s,i)=>[i?'Model':'Original',band(s.annual,pct),band(s.vol,pct),band(s.sh)])):'<p>Intervals require 36 months and at least six blocks. A dash also appears for undefined estimates.</p>')
   html+='<p>Approximate 95% percentile intervals use 1,000 paired resamples of '+c.block+'-month runs. They describe uncertainty in historical estimates with fixed weights. They omit selection bias and future shocks.</p>'
   html+='<h3>What changes the split?</h3><p>Each row reruns the same goal and limits. Only the listed input changes. Empty values mean no feasible solution.</p>'+table(['Test',...names],stress.map(x=>[x.label,...names.map((_,i)=>pct(x.w?.[i]))]))
   html+='<h3>What if we chose again each year?</h3>'
   if(!later||later.error)html+='<p>'+(later?.error||'Requires dated inputs, historical or robust mode, 24 eligible training months and 12 later months.')+'</p>'
   else html+='<p>Each started with $10,000 in '+later.plan[0].from+'. The original ended at '+money(later.original.wealth)+' and the yearly model at '+money(later.model.wealth)+'. Trading costs were '+money(later.original.fees)+' and '+money(later.model.fees)+', respectively.</p>'+table(['Used through','Months held back','Test period','Original','Model',...names],later.plan.map(x=>[x.trainEnd,x.wait,x.from+' – '+x.to,money(x.original),money(x.model),...x.w.map(pct)]))+'<p>The model resets annually using the expanding history. The original follows your trading rule. Monthly rebalancing, when selected, applies to both. Costs apply to purchases and sales after initial investment. Balances carry over. The final year may be partial.</p>'
   $('reviewResults').innerHTML=html
   if(!fire.disabled&&!report.stability)await fire.onclick()
  }catch(e){if(live())$('reviewResults').textContent=e.message}finally{if(live())run.disabled=false}
 }
}
return {exchangeHistory,critical,init,render,checkUS,evidence,diagnose,rolling,intervals,variants,walk,stability,month,corr,draw,validMonth,compareSources,recentWindow}
})()
