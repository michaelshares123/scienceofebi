export async function onRequestGet({request}){const ticker=new URL(request.url).searchParams.get('ticker')?.toUpperCase();const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':status===200?'public, max-age=3600':'no-store'}});let listing;try{const catalog=await fetch(new URL('/data/etf-universe.json',request.url));const j=await catalog.json();listing=j.funds?.find(f=>f.ticker===ticker)?.listingDate;if(!listing)return reply({error:'Unsupported ticker'},400)}catch{return reply({error:'Catalogue unavailable'},503)}
try {
 const url='https://query1.finance.yahoo.com/v8/finance/chart/'+ticker+'.AX?range=10y&interval=1d&includeAdjustedClose=true&events=div%2Csplits%2CcapitalGains'
 const res=await fetch(url,{headers:{Accept:'application/json','User-Agent':'Mozilla/5.0'}})
 if(!res.ok)return reply({error:'Upstream data unavailable'},503)
 const j=await res.json(),r=j.chart?.result?.[0],ts=r?.timestamp,prices=r?.indicators?.adjclose?.[0]?.adjclose
 if(!Array.isArray(ts)||!Array.isArray(prices)||ts.length!==prices.length||r.meta?.currency!=='AUD'||r.meta?.symbol!==ticker+'.AX')return reply({error:'Adjusted AUD history unavailable'},503)
 const ledger=await fetch(new URL('/data/etf-payments.json',request.url))
 if(!ledger.ok)throw Error('Missing issuer checks')
 const paymentData=await ledger.json()
 if(!paymentData.funds||!paymentData.asOf)throw Error('Invalid issuer checks')
 const {monthly,omitted}=reconcile(r,undefined,listing,paymentData.funds[ticker]||{})
 if(monthly.length<12)return reply({error:'Only '+monthly.length+' completed monthly returns available (12 required)'},422)
 return reply({ticker,source:'Yahoo Finance adjusted close with dated issuer cash corrections',frequency:'daily aggregated to Sydney month end',monthly,omitted,listing,reviewVersion:2,cashReview:paymentData.asOf,revision:paymentData.revision})
}catch{return reply({error:'Historical data request failed'},503)}
}
// Provider closes already account for splits. Test continuity on split dates.
// Reinvest the cash distribution on the ex-date and compare the two return paths.
export function reconcile(r, current, listing, notices={}){
 const ts=r.timestamp, raw=r.indicators.quote?.[0]?.close, adj=r.indicators.adjclose[0].adjclose
 const local=new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'})
 function dateOf(seconds){
  const p=Object.fromEntries(local.formatToParts(seconds*1000).map(x=>[x.type,x.value]))
  return p.year+'-'+p.month+'-'+p.day
 }
 current=current||dateOf(Date.now()/1000).slice(0,7)
 const buckets=new Map(),actions=new Map(),monthly=[],omitted=[]
 function bucket(m){
  if(!buckets.has(m))buckets.set(m,{points:new Map(),issues:new Set(),events:[]})
  return buckets.get(m)
 }
 for(let i=0;i<ts.length;i++){
  if(!Number.isFinite(ts[i]))throw Error('Invalid price date')
  const day=dateOf(ts[i]),m=day.slice(0,7)
  if(m>=current||listing&&day<listing)continue
  const b=bucket(m)
  if(b.points.has(day)&&(b.points.get(day).p!==adj[i]||b.points.get(day).raw!==raw?.[i]))b.issues.add('Conflicting closes')
  b.points.set(day,{day,p:adj[i],raw:raw?.[i]})
 }
 for(const kind of ['dividends','capitalGains','splits']){
  for(const e of Object.values(r.events?.[kind]||{})){
   if(!Number.isFinite(e.date))throw Error('Undated fund event')
   const day=dateOf(e.date),m=day.slice(0,7)
   if(m>=current||listing&&day<listing)continue
   const b=bucket(m),a=actions.get(day)||{cash:0,ratio:1}
   const x=kind==='splits'?e.numerator/e.denominator:e.amount
   if(!Number.isFinite(x)||x<0||kind==='splits'&&!x){b.issues.add('Invalid event');continue}
   if(kind==='splits')a.ratio*=x
   else a.cash+=x
   actions.set(day,a)
   b.events.push({day,kind,...(kind==='splits'?{ratio:x}:{})})
   if(!b.points.has(day))b.issues.add('Event without close')
  }
 }
 const splitDates=[...actions].filter(([,a])=>a.ratio!==1).map(([d])=>d)
 let last=null
 const good=x=>Number.isFinite(x)&&x>0
 for(const m of [...buckets.keys()].sort()){
  const b=buckets.get(m),points=[...b.points.values()].sort((a,b)=>a.day.localeCompare(b.day)),end=points.at(-1)
  const n=+m.slice(0,4)*12+Number(m.slice(5)),days=new Date(Date.UTC(+m.slice(0,4),+m.slice(5),0)).getUTCDate()
  if(!end||!good(end.p)||days-Number(end.day.slice(-2))>4||b.issues.has('Conflicting closes')){
   omitted.push({date:m,reason:'Missing, conflicting or stale month-end close'});last=null;continue
  }
  if(last&&last.n+1===n){
   let prior=last.close,rebuilt=1,ok=true
   if(points.length<14)b.issues.add('Few daily observations')
   for(const pt of points){
    const a=actions.get(pt.day)||{cash:0,ratio:1}
    if(!good(pt.raw)||!good(prior)||!good(pt.p)){
     b.issues.add('Incomplete daily history');ok=false
    }else{
     const step=(pt.raw+a.cash)/prior
     if(a.ratio!==1&&Math.abs(Math.log(step*a.ratio))<Math.abs(Math.log(step)))b.issues.add('Check split adjustment')
     if(Math.abs(step-1)>.4)b.issues.add('Large daily move')
     rebuilt*=step
    }
    prior=pt.raw
   }
   // Documented consolidations. Apply once only when the feed still shows the unit jump.
   // Global X SNAS 1:20 Nov 2024 and Betashares BBUS 1:10 Dec 2025.
   const factor=({'SNAS.AX/2024-11':20,'BBUS.AX/2025-12':10,'BBOZ.AX/2024-05':10})[r.meta?.symbol+'/'+m]
   let growth=end.p/last.p
   if(factor&&growth>factor*.6&&growth<factor*1.4){
    growth/=factor
    if(rebuilt>factor*.6&&rebuilt<factor*1.4)rebuilt/=factor
    b.events.push({day:m,kind:'Documented unit consolidation applied',ratio:1/factor})
    b.issues.add('Check against exchange after consolidation')
   }
   let returnPct=100*(growth-1)
   if(growth>4||growth<.15){
    omitted.push({date:m,reason:'Unresolved extreme price change'});last={n,close:end.raw,p:end.p};continue
   }
   const pricePct=good(last.close)&&good(end.raw)?100*(end.raw/last.close-1):null
   let gap=ok?returnPct-100*(rebuilt-1):null,paymentReview
   // Only edit documented ex-dates. Keep the original path visible for audit.
   const findings=[]
   for(const [day,e] of Object.entries(notices)){
    if(!day.startsWith(m+'-'))continue
    const actual=actions.get(day)?.cash||0,amount=e.cash
    if(e.onlyIfPresent&&!actual)continue
    if(!Number.isFinite(amount)||amount<0||!e.url)throw Error('Invalid cash notice')
    let change='match'
    const extra=b.events.some(a=>a.kind!=='splits'&&a.day!==day&&!notices[a.day])
    const suspect=extra&&!e.supplement
    // A distribution reported on a non-trading day never entered the close-based rebuild.
    const displaced=Boolean(!amount&&e.dropIf&&e.exDate&&notices[e.exDate]?.cash===e.dropIf&&!b.points.has(day))
    // Use an independent historical close to establish the pre-consolidation unit basis.
    const anchored=e.priorPrice!=null&&good(last.close)&&Math.abs(last.close-e.priorPrice)<.00001
    const unsafe=!ok||(!displaced&&!good(b.points.get(day)?.raw))||b.events.some(a=>a.ratio)||(e.priorPrice!=null?!anchored:splitDates.some(d=>d>day))||b.issues.has('Few daily observations')
    if(suspect||e.verifyZero&&actual)change='conflict'
    else if(Math.abs(actual-amount)>.00000051){
     const known=!e.dropIf||Math.abs(actual-e.dropIf)<=.0001
     if(!known||unsafe)change='conflict'
     else change=amount===0?'remove':actual?'replace':'insert'
    }else if(actual&&!unsafe&&Math.abs(gap)>.00001)change='reinvest'
    findings.push({day,actual,amount,change,source:e.url,exDate:e.exDate,timetable:e.timetable,priorPrice:e.priorPrice,priceSource:e.priceSource,...(displaced?{offMarket:true}:{})})
   }
   if(findings.length){
    paymentReview={findings,original:returnPct,corrected:false}
    if(findings.some(a=>a.change==='conflict'))b.issues.add('Unresolved issuer cash discrepancy')
    else if(findings.some(a=>a.change!=='match')){
     // Rebuild from daily closes once. No cash is added to adjusted closes.
     let revised=rebuilt
     for(const x of findings){
      if(x.change==='match'||x.offMarket)continue
      const raw=b.points.get(x.day).raw
      revised*=(raw+x.amount)/(raw+x.actual)
     }
     if(revised>4||revised<.15||!good(revised))throw Error('Unresolved cash adjustment')
     paymentReview.corrected=true
     paymentReview.feedRebuildGap=gap
     returnPct=100*(revised-1)
     gap=null
    }
   }
   if(!Number.isFinite(returnPct)||returnPct<=-100)throw Error('Invalid return')
   if(gap!==null&&Math.abs(gap)>.01)b.issues.add('Distribution or price mismatch')
   monthly.push({date:m,returnPct,pricePct,closeDate:end.day,events:b.events,rebuildGapPP:gap,issues:[...b.issues],paymentReview})
  }
  last={n,close:end.raw,p:end.p}
 }
 return {monthly,omitted}
}
