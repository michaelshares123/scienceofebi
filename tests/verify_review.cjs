// Exercise dated training, input guards, resampling, edge cases and realistic sample data.
const fs=require('node:fs'),assert=require('node:assert/strict')
const engine=fs.readFileSync('labs/explorer.html','utf8').split('<script>')[1].split('const funds=new Map')[0]
const review=fs.readFileSync('labs/etf-audit.js','utf8')
const {api,size,validate,sample,parse}=new Function(engine+'\n'+review+'\nreturn {api:ETFReview,size:trainingSize,validate,sample,parse}')()
const db=JSON.parse(fs.readFileSync('data/us-returns.json','utf8'))
const h=db.history,t=['UPRO','SOXL','TECL'],dates=Object.keys(h.UPRO).filter(d=>h.TECL[d]).sort()
const rows=dates.map(m=>t.map(s=>h[s][m][3]/100)),c={dates,release:dates.map(d=>t.map(s=>h[s][d][0]).sort().at(-1)),lo:[0,0,0],hi:[1,1,1],step:1,rf:.03,fees:[0,0,0],mode:'history',au:[0,0,0],cap:1,intl:1,policy:'hold',cost:.001,current:t.map(()=>1/3),goal:'sh',block:3}
api.checkUS(h,db.fx)
const one=dates[0]
const exampleAU={name:'A',kind:'au',per:{[one]:{issues:[]}},asx:{[one]:-6}}
assert(api.critical([exampleAU],dates))
const span=api.recentWindow([exampleAU],dates)
assert.equal(span.length,dates.length-1)
assert.equal(span.from,dates[1])
assert.equal(span.to,dates.at(-1))
assert.equal(api.recentWindow([exampleAU],dates.slice(0,12)),null)
assert.equal(api.recentWindow([exampleAU],dates.slice(0,13)).length,12)
assert.equal(api.recentWindow([exampleAU],dates.slice(1)),null)
assert.equal(api.recentWindow([{...exampleAU,asx:{}}],dates),null)
const lastHold={...exampleAU,asx:{...exampleAU.asx,[dates.at(-14)]:5.001}}
assert.equal(api.recentWindow([exampleAU,lastHold],dates).length,13)
assert.equal(api.recentWindow([exampleAU,{...lastHold,asx:{[dates.at(-1)]:-8}}],dates),null)
console.log('PASS explicit shorter window follows the most recent hold, with no skipped months')
assert.equal(api.critical([exampleAU],dates.slice(1)),null)
assert(api.critical([{...exampleAU,asx:{}}],dates))
const amended={...exampleAU,asx:{[one]:.01},matches:{[one]:true},per:{[one]:{returnPct:2,paymentReview:{corrected:true,original:18,findings:[{change:'remove'}]}}},cashReview:'2026-12-28',paymentDate:'2026-12-28',revision:2,paymentRevision:2,priorGaps:{[one]:{corrected:true}}}
const reference=t.map(name=>({name,kind:'au',asx:Object.fromEntries(dates.map(d=>[d,0])),matches:Object.fromEntries(dates.map(d=>[d,true])),per:{}}))
let compared=api.compareSources(reference,rows,c)
assert.equal(compared.months,rows.length)
assert.equal(compared.shift,0)
assert.deepEqual(compared.feed,compared.asx)
assert.equal(compared.pairs.length,3)
assert.equal(api.compareSources(reference,rows,{...c,mode:'forward'}),null)
reference[0].matches[dates.at(-13)]=false
reference[0].asx[dates.at(-1)]=3
compared=api.compareSources(reference,rows,c)
assert.equal(compared.months,12)
assert.equal(compared.from,dates.at(-12))
const revised=rows.slice(-12).map(r=>r.slice())
revised[11][0]-=.03
assert.equal(compared.pairs[0].asx,api.corr(revised,0,1))
assert.equal(compared.pairs[0].feed,api.corr(rows.slice(-12),0,1))
reference[1].matches[dates.at(-11)]=false
assert.equal(api.compareSources(reference,rows,c),null)
reference[1].sensitivityMatches={[dates.at(-11)]:true}
const estimate=api.compareSources(reference,rows,c)
assert.equal(estimate.months,12)
assert.deepEqual(estimate.approximate,[dates.at(-11)])
const two=rows.slice(-12).map(r=>r.slice(0,2)),saved=structuredClone(two)
const options={...c,dates:dates.slice(-12),lo:[0,0],hi:[1,1],fees:[0,0],current:[.5,.5],au:[0,1]}
const pair=structuredClone(reference.slice(0,2))
const single=api.compareSources(pair,two,options)
assert.equal(single.individual.length,1)
assert.equal(single.individual[0].date,dates.at(-1))
assert.deepEqual(single.individual[0].weights,single.asx.weights)
pair[1].asx[dates.at(-11)]=-1.4
pair[0].asx[dates.at(-3)]=.01
const singles=api.compareSources(pair,two,options)
assert.equal(singles.individual.length,2)
assert.equal(singles.individual.find(x=>x.date===dates.at(-11)).approximate,true)
assert.deepEqual(singles.individual.find(x=>x.date===dates.at(-1)),single.individual[0])
assert.deepEqual(saved,two)
const fixed=api.compareSources(pair,two,{...options,lo:[.6,.4],hi:[.6,.4]})
assert(fixed.individual.every(x=>Math.abs(x.firstChange)<1e-12))
console.log('PASS per-month source checks keep other dates, original data and locked weights unchanged')
assert(api.critical([{...amended,matches:{[one]:false},sensitivityMatches:{[one]:true}}],[one]))
console.log('PASS source sensitivity, matching periods, same allocation inputs and no stitching over gaps')
assert.equal(api.critical([amended],[one]),null)
assert(api.critical([{...amended,asx:{[one]:.01001}}],[one]))
assert(api.critical([{...amended,matches:{[one]:false}}],[one]))
assert(api.critical([{...amended,paymentRevision:1}],[one]))
assert(api.critical([{...amended,per:{[one]:{paymentReview:{findings:[{change:'conflict'}]}}}}],[one]))
assert(api.critical([{kind:'sec',name:'B',matched:false,actions:{}}],dates))
assert(api.critical([{kind:'sec',name:'B',matched:true,actions:{[one]:{navGap:.11}}}],dates))
assert.equal(api.critical([{kind:'sec',name:'B',matched:true,actions:{[one]:{marketGap:3,navGap:.001}}}],dates),null)
const bad=structuredClone(h)
bad.TECL[dates[0]][0]='2024-02-31'
assert.throws(()=>api.checkUS(bad,db.fx))
assert.throws(()=>api.checkUS(h,{...db.fx,[dates[0]]:0}))
assert.throws(()=>api.checkUS(h,{...db.fx,[dates[0]]:db.fx[dates[0]]+.00001}))
const cut=Math.floor(dates.length*2/3),n=size(c,cut)
assert(n<cut&&c.release.slice(0,n).every(d=>d<c.dates[cut]+'-01'))
assert.equal(size({...c,release:c.release.map((d,i)=>i===7?dates[cut]+'-01':d)},cut),7)
assert.equal(validate(rows,{...c,release:[]}).length,0)
assert.equal(validate(rows,{...c,mode:'forward'}).length,0)
const changed=rows.map((r,i)=>i<n?r:[.9,-.34,-.18])
assert.deepEqual(validate(rows,c)[0].w,validate(changed,c)[0].w)
const plan=api.walk(rows,c).plan
for(const fold of plan){
 const z=rows.map((r,i)=>i<fold.n?r:[.56,-.6,.04])
 assert.deepEqual(api.walk(z,c).plan.find(x=>x.from===fold.from).w,fold.w)
}
assert.equal(api.walk(rows,{...c,mode:'forward'}),null)
assert.equal(api.walk(rows,{...c,release:[]}),null)
assert.equal(api.corr([[1,3],[1,7]],0,1),null)
assert.equal(api.corr([[1,3],[3,1]],0,1),-1)
assert.equal(api.intervals(rows.slice(0,35),c,[],[]),null)
const pairs=api.rolling(rows,t,dates)
assert.equal(pairs[0].windows[36].length,dates.length-35)
assert.deepEqual(api.intervals(rows,c,pairs,[c.current],50),api.intervals(rows,c,pairs,[c.current],50))
assert(api.variants(rows,c).length>=8)
const example=parse(sample)
api.init(example,null,false)
assert(example.release.every(d=>d===null))
assert.throws(()=>parse(sample.replace('2019-12','2020-01')))
;(async()=>{
 const locked={...c,lo:[.203,0,0],hi:[.203,1,1],step:5}
 const s=await api.stability(rows,locked)
 assert.equal(s.used,300)
 assert(s.weights[0].range.every(v=>v===.203))
 assert.deepEqual(s,await api.stability(rows,locked))
 assert.equal(await api.stability(rows,c,()=>false),null)
 console.log('PASS release lags, holdout, annual walk, FX, correlation, sensitivity and 300 seeded block allocations')
})().catch(e=>{console.error(e);process.exitCode=1})

// Recreate the three-source comparison with a known rounding boundary.
{
 const d=options.dates
 const values=d.map((m,i)=>[(i%5-1)/100,(i%4-2)/100])
 const refs=pair.map(r=>({...r,per:{},matches:Object.fromEntries(d.map(m=>[m,true])),
  asx:Object.fromEntries(d.map(m=>[m,0])),cboe:Object.fromEntries(d.map(m=>[m,.12]))}))
 const result=api.compareSources(refs,values,options).recent
 assert.equal(result.months.length,12)
 assert(Math.abs(result.months[0].cboe[0]+.0088)<1e-10)
 assert(Math.abs(result.cboe.growth[0]-(values.reduce((s,r)=>s*(1+r[0]+.0012),1)-1))<1e-10)
 refs[0].cboe[d[2]]=.1239
 assert.equal(api.compareSources(refs,values,options).recent,null)
 delete refs[0].cboe[d[2]]
 assert.equal(api.compareSources(refs,values,options).recent,null)
 console.log('PASS same dates and rounded Cboe estimates, missing and inconsistent cells blocked')
}
{
 const end=api.month(new Date().toISOString().slice(0,7),-1)
 const months=Array.from({length:12},(_,i)=>api.month(end,i-11))
 const series=v=>Object.fromEntries(months.map(m=>[m,v]))
 const r={exchange:'ASX',listing:'2009-01-30',failed:[],missing:[],annual:{fits:true},annualCloseGap:.001,priceReturns:series(1.23),closeChecks:series({asx:.0001,cboe:.0002})}
 const fixture={au:{PMGOLD:{error:'Feed unavailable · 503'}},asOf:end,asxLinks:series('a'),events:{parent:end,sourcebooks:series('a'),links:series('c'),exchanges:{PMGOLD:series(-.0001)},coverage:{end,months,review:{PMGOLD:r}}}}
 assert.equal(api.exchangeHistory(fixture,'PMGOLD').values.size,12)
 r.annualCloseGap=.0101
 assert.equal(api.exchangeHistory(fixture,'PMGOLD'),null)
 r.annualCloseGap=.001
 r.missing=[months[3]=== '2025-12'?months[4]:months[3]]
 assert.equal(api.exchangeHistory(fixture,'PMGOLD'),null)
 r.missing=[]
 r.closeChecks[months[1]]={asx:.001,cboe:.02}
 assert.equal(api.exchangeHistory(fixture,'PMGOLD'),null)
 console.log('PASS closing-price fallback rejects annual and monthly mismatches and unapproved gaps')
}
