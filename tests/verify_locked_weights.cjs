const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const src=fs.readFileSync(path.join(__dirname,'../labs/explorer.html'),'utf8').split('<script>')[1].split('const funds=new Map')[0]
const {search,validate}=new Function(src+';return {search,validate}')()
const rows=Array.from({length:72},(_,i)=>Array.from({length:5},(_,j)=>.004+j*.002+.035*Math.sin(i*(1+j*.25))))
const c={current:[.6,.2,.1,.05,.05],lo:[.6,.2,0,0,0],hi:[.6,.2,1,1,1],step:1,cap:.3,au:[0,1,1,0,0],intl:1,fees:[0,0,0,0,0],rf:.03,policy:'hold',cost:.001,goal:'sh',mode:'history',target:.04}
function check(w){
 assert.equal(w[0],.6);assert.equal(w[1],.2)
 assert.ok(w[2]<=.10000001)
 assert.ok(Math.abs(w.reduce((a,b)=>a+b)-1)<1e-9)
}
for(const goal of ['sh','sort','risk','div','min','return','vol']){
 const x={...c,goal,target:goal==='vol'?.5:-.1},q=search(rows,x)
 assert.equal(q.count,176)
 q.points.forEach(p=>check(p.w));check(q.pick.w)
 for(const i of [0,2,3])check(validate(rows,x)[i].w)
 assert.equal(q.allowed([0,0,0,0,1]),false)
}
assert.equal(search(rows,{...c,exposure:[0,1/.65,1,0,0]}).count,0)
const off=search(rows,{...c,lo:[.613,.2,0,0,0],hi:[.613,.2,1,1,1],step:5})
assert.ok(off.count);assert.ok(off.points.every(p=>p.w[0]===.613))
assert.equal(search(rows,{...c,lo:c.current,hi:c.current}).count,1)
assert.equal(search(rows,{...c,cap:.199}).count,0)
console.log('176 eligible allocations, 7 objectives, later test, off-grid locks, fixed portfolio and impossible caps passed')
