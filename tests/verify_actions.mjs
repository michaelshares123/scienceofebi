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
