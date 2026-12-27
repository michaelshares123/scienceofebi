const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const src=fs.readFileSync(path.join(__dirname,'../labs/explorer.html'),'utf8').split('<script>')[1].split('const funds=new Map')[0]
const {search,useGroups,splitWeights,validate}=new Function(src+';return {search,useGroups,splitWeights,validate}')()
const rows=Array.from({length:72},(_,i)=>Array.from({length:6},(_,j)=>.01+.03*Math.sin(i*(j+1))))
const g={core:[1,1,0,0,0,0],frac:[.75,.25,.25,.25,.25,.25],share:.8,max:.4}
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8)
splitWeights(g,.8).forEach((x,i)=>near(x,[.6,.2,.05,.05,.05,.05][i]))
for(const scope of ['core','sat','both','all','ratio','fixed']){
 const c={lo:Array(6).fill(0),hi:Array(6).fill(1),step:5,rf:.03,goal:'sh',fees:Array(6).fill(0),mode:'history',au:[0,1,1,0,0,0],cap:.3,intl:1,policy:'hold',cost:.001}
 useGroups(c,{...g,scope})
 const q=search(rows,c)
 assert.ok(q.count)
 for(const {w} of q.points.concat(validate(rows,c)[0])){
 assert.ok(w[1]+w[2]<=.300001)
 if(!['all','ratio'].includes(scope))near(w[0]+w[1],.8)
 if(scope==='ratio'){near(w[0],3*w[1]);near(w[2],w[5])}
 if(scope==='sat'||scope==='fixed'){near(w[0],.6);near(w[1],.2)}
 if(scope==='core'||scope==='fixed')w.slice(2).forEach(x=>near(x,.05))
 }
 console.log(scope,q.count)
}