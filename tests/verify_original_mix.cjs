// Run with node tests/verify_original_mix.cjs
const fs=require('node:fs'),path=require('node:path')
const code=fs.readFileSync(path.join(__dirname,'../labs/explorer.html'),'utf8').split('<script>')[1].split('const funds=new Map')[0]
const {search,makePair,describeMix,validate,fitExposure}=new Function(code+';return {search,makePair,describeMix,validate,fitExposure}')()
const assert=require('node:assert/strict')
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-9,x+' ≠ '+y)
const c={lo:[0,0],hi:[1,1],fees:[0,0],step:1,goal:'sh',rf:.03,au:[1,0],cap:1,intl:1,current:[.5,.5],cost:.001,policy:'hold',mode:'history'}
const rows=Array.from({length:60},(_,i)=>{
 const move=i%2?.03:-.03
 return [move+(i<40?-.01:.012),move+(i<40?.02:-.004)]
})
const q=search(rows,c)
assert.deepEqual(q.best.w,[0,1])
const tests=validate(rows,c)
assert.deepEqual(tests[4].w,[.5,.5])
assert.deepEqual(tests[0].w,[0,1])
assert.ok(tests[4].wealth>tests[0].wealth)
const custom={...c,current:[.7,.3]}
assert.deepEqual(validate(rows,custom)[4].w,[.7,.3])
assert.deepEqual(validate(rows,custom)[0].w,[0,1])
const bench=rows.map(r=>r[1]),stats=describeMix(rows,[0,1],c,bench)
near(stats.beta,1);near(stats.r2,1);near(stats.alpha,0)
assert.equal(stats.ir,null)
const relative=describeMix(rows,[.7,.3],c,bench)
near(relative.beta,.7*describeMix(rows,[1,0],c,bench).beta+.3)
const x=Array.from({length:60},(_,i)=>Math.sin(i*1.47)*.02)
const y=x.map(v=>.001+1.6*v)
const fit=fitExposure(y,[x])
near(fit.beta[0],.001);near(fit.beta[1],1.6);near(fit.r2,1)
const zero=describeMix(rows.map(()=>[0,0]),[.5,.5],c,rows.map(()=>0))
assert.equal(zero.beta,null);assert.equal(zero.calmar,null);assert.equal(zero.sh,null)
const cap={...c,hi:[1,.6]}
near(makePair(rows,cap,search(rows,cap))[1].w[1],.6)
console.log('Original, custom, later reversal, cap, beta, alpha, R-squared and undefined ratios passed')
