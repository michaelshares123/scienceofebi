import assert from 'node:assert/strict'
import fs from 'node:fs'
const {reconcile} = await import('data:text/javascript;base64,'+fs.readFileSync(new URL('../functions/api/etf-history.js',import.meta.url)).toString('base64'))
const d=(m,day)=>Date.UTC(2024,m-1,day,4)/1000
function sample(){
 const ts=[d(1,31),...Array.from({length:22},(_,i)=>d(2,i+1)),d(2,29),d(3,31)]
 const close=ts.map((v,i)=>i>6?98:100)
 const adjclose=ts.map(()=>98)
 const events={dividends:{ex:{date:d(2,7),amount:2}},splits:{s:{date:d(2,18),numerator:2,denominator:1}}}
 return {timestamp:ts,indicators:{quote:[{close}],adjclose:[{adjclose}]},events}
}
let run=r=>reconcile(r,'2024-03')
let base=sample(),q=run(base)
assert.equal(q.monthly.length,1)
assert.deepEqual(q.monthly[0].issues,[])
assert.equal(q.monthly[0].events.length,2)
assert.equal(q.monthly[0].returnPct,0)
base.indicators.quote[0].close[18]/=2
assert(run(base).monthly[0].issues.includes('Check split adjustment'))
base=sample();delete base.events.dividends
assert(run(base).monthly[0].issues.includes('Distribution or price mismatch'))
base=sample();base.indicators.adjclose[0].adjclose[23]=NaN
assert.equal(run(base).monthly.length,0)
assert.equal(run(base).omitted.length,1)
base=sample();base.timestamp.splice(23,1)
assert.equal(run(base).monthly.length,0)
base=sample();base.timestamp[11]=NaN
assert.throws(()=>run(base))
console.log('PASS corporate actions, price gaps, missing and incomplete months')

for(const [t,year,m,f] of [['SNAS',2024,11,20],['BBUS',2025,12,10],['BBOZ',2024,'05',10]]){
 const ts=[Date.UTC(year,m-1,0,4)/1000,Date.UTC(year,m,0,4)/1000]
 const r={meta:{symbol:t+'.AX'},timestamp:ts,indicators:{quote:[{close:[100,96*f]}],adjclose:[{adjclose:[100,96*f]}]}}
 const one=()=>reconcile(r,'2026-01').monthly[0]
 assert(Math.abs(one().returnPct+4)<1e-8)
 assert(Math.abs(one().rebuildGapPP)<1e-8)
 r.indicators.adjclose[0].adjclose[1]=96
 assert(Math.abs(one().returnPct+4)<1e-8)
 assert.equal(reconcile(r,'2026-01',year+'-'+m+'-01').monthly.length,0)
 r.meta.symbol='OTHER.AX'
 r.indicators.adjclose[0].adjclose[1]=96*f
 assert.equal(reconcile(r,'2026-01').monthly.length,0)
}
console.log('PASS three known consolidations, pre-adjusted series, listing dates and extreme moves')

const book=JSON.parse(fs.readFileSync(new URL('../data/etf-payments.json',import.meta.url)))
for(const [t,series] of Object.entries(book.funds))for(const [day,e] of Object.entries(series)){
 assert.match(day,/^20\d\d-\d\d-\d\d$/)
 assert(Number.isFinite(e.cash)&&e.cash>=0)
 assert(new URL(e.url).protocol==='https:')
 if(e.exDate)assert.equal(series[e.exDate].cash,e.dropIf)
}
const correction=(source,cash,opts={})=>reconcile(source,'2024-03',undefined,{'2024-02-07':{cash,url:'https://example.org/notice',...opts}}).monthly[0]
let r=sample()
assert.equal(correction(r,2).paymentReview.corrected,false)
assert.equal(correction(r,3).paymentReview.findings[0].change,'conflict')
delete r.events.splits
const changed=correction(r,3)
assert(Math.abs(changed.returnPct-1)<1e-10)
assert.equal(changed.paymentReview.original,0)
assert(Math.abs(correction(r,0,{dropIf:2}).returnPct+2)<1e-10)
assert.equal(correction(r,0,{dropIf:3}).paymentReview.corrected,false)
delete r.events.dividends
assert(Math.abs(correction(r,2).returnPct)<1e-10)
assert.equal(correction(r,2).paymentReview.findings[0].change,'insert')
r.events.dividends={ex:{date:d(2,9),amount:.5}}
assert.equal(correction(r,2).paymentReview.findings[0].change,'conflict')
assert(Math.abs(correction(r,2,{supplement:true}).returnPct-50/98)<1e-10)
console.log('PASS issuer evidence, no double counting, split safety, price-only months and additional cash')
r=sample()
delete r.events.splits
r.indicators.adjclose[0].adjclose[23]=99
assert.equal(correction(r,2).paymentReview.findings[0].change,'reinvest')
assert(Math.abs(correction(r,2).returnPct)<1e-10)
assert.equal(correction(r,0,{verifyZero:true}).paymentReview.findings[0].change,'conflict')
r.events.splits={s:{date:d(3,31),numerator:2,denominator:1}}
assert.equal(reconcile(r,'2024-04',undefined,{'2024-02-07':{cash:3,url:'https://example.org'}}).monthly[0].paymentReview.findings[0].change,'conflict')
console.log('PASS issuer reinvestment, unexpected cash and later unit changes')
{
 const s=sample()
 delete s.events.splits
 s.events.dividends={cash:{date:d(2,26),amount:2}}
 const rules={'2024-02-26':{cash:0,dropIf:2,onlyIfPresent:true,exDate:'2024-03-01',url:'https://example.org'},'2024-03-01':{cash:2,url:'https://example.org'}}
 const m=reconcile(s,'2024-03',undefined,rules).monthly[0]
 assert(m.paymentReview.corrected&&m.paymentReview.findings[0].offMarket)
 assert(Math.abs(m.returnPct+2)<1e-9)
 s.events.dividends.cash.amount=5
 assert.equal(reconcile(s,'2024-03',undefined,rules).monthly[0].paymentReview.findings[0].change,'conflict')
}
{
 const s=sample()
 s.events.splits={later:{date:d(3,31),numerator:1,denominator:10}}
 const anchored=priorPrice=>reconcile(s,'2024-04',undefined,{'2024-02-07':{cash:.2,priorPrice,url:'https://example.org'}}).monthly[0]
 assert(Math.abs(anchored(100).returnPct+1.8)<1e-9)
 assert.equal(anchored(10).paymentReview.findings[0].change,'conflict')
}
console.log('PASS non-trading day cash, amount guards and pre-consolidation price checks')
