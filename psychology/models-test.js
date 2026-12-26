// node psychology/models-test.js
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm");
const src = ["models", "reflection", "labs"]
  .map((x) => fs.readFileSync(__dirname + "/" + x + ".js", "utf8"))
  .join("\n");
vm.runInNewContext(
  src +
    `
 const close=(a,b)=>assert(Math.abs(a-b)<1e-6, a+' vs '+b);
 close(annuity(100,24,0),2400);
 close(annuity(100,12,12),Array.from({length:12},(_,i)=>100*1.12**(i/12)).reduce((s,v)=>s+v));
 close(cdf(0),.5);close(cdf(1.96),.9750021);
 assert.equal(toolsList.length,12);
 const noShock={b:1000,years:1,r:10,v:0,wait:3,threshold:20,seed:42};
 const path=simulate(noShock,10);
 close(path.base[0],1100);assert(path.diff.every(x=>x===0));
 const down=simulate({...noShock,history:[-25],block:1},1);
 close(down.base[0],1000*.75**12);close(down.changed[0],1000*.75**9);assert.equal(down.hits[0],1);
 const riskTest={...noShock,v:45};assert.deepEqual(simulate(riskTest,10),simulate(riskTest,10));
 close(quantiles([4,2,8,1])[2],3);
 for(let i=0;i<12;i++){
 assert.equal(score(i,Array.from({length:60},(_,j)=>j%5%2?4:0)),100);
 assert.equal(score(i,Array.from({length:60},(_,j)=>j%5%2?0:4)),0)
 }
 for(let variant=0;variant<3;variant++){
 session={variant};let c=crashState(Array.from({length:7},()=>({v:0})));
 assert.equal(c.match,6);c.wealth.forEach((v,i)=>close(v,c.baseline[i]));
 close(c.b,[116000,53600,39200][variant])
 }
 console.log('Model tests passed');
`,
  { assert, console },
);
