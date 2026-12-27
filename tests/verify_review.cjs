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
