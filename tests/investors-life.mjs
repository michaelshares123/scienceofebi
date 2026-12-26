// From repository root, run node tests/investors-life.mjs on Node 24+.
import assert from 'node:assert/strict';
import * as g from '../investors-life/model.js';
import {historyUS} from '../investors-life/history.js';

const almost=(a,b)=>assert.ok(Math.abs(a-b)<.01,`${a} != ${b}`);
const base={seed:'AU-CAMPFIRE',speed:3,mode:'random',goal:'balance'};
assert.equal(g.tax(18200),0);assert.equal(g.tax(45000),4020);
assert.equal(g.tax(135000),31020);assert.equal(g.tax(190000),51370);
assert.equal(historyUS.length,98);
historyUS.forEach((row,i)=>{
  assert.equal(row[0],1928+i);
  assert.ok(row.every(Number.isFinite));
  const w=g.market({...base,mode:'history',year:1928},i);
  almost(w.eq,(100+row[1])/(100+row[4])-1);
  assert.equal(w.source,row[0]);
});
assert.equal(g.market({...base,mode:'history',year:2025},1).source,0);
for(let t=0;t<90;t+=5){
  const years=Array.from({length:5},(_,i)=>g.market({...base,mode:'blocks'},t+i).source);
  assert.equal(years[4]-years[0],4);assert.ok(years[4]<=2025);
}
const born=g.create({...base,age:59,retired:true,super:850000,cash:1000,home:0,fund:0});
assert.equal(g.access(born),false);assert.equal(g.liquid(born),1000);
born.age=60;assert.equal(g.access(born),true);
born.retired=0;assert.equal(g.access(born),false);born.age=65;assert.equal(g.access(born),true);
const debtor=g.create({...base,debt:50000,loan:0,home:0,cash:1000,super:12345,fund:0,children:2,partner:true});
const split=g.estate(debtor);
assert.equal(split.pool,12345);assert.equal(split.shares.length,3);
const test=g.create({...base,home:350000,loan:225000,cash:25000,fund:24000,debt:13500});
const opening=g.net(test);
g.tune(test,{move:1500,pay:9000});almost(opening,g.net(test));
g.tune(test,{move:-10000,pay:18000});almost(opening,g.net(test));
const left=g.create(base),right=g.create(base);assert.deepEqual(left,right);
g.tune(left,{plan:'shares'});g.tune(right,{plan:'reserve'});
for(let year=0;year<12&&!left.done;year++){
  const l=g.annual(left),r=g.annual(right);assert.deepEqual(l.w,r.w);assert.equal(left.done,right.done);
}
const keys=Object.keys(g.modes);
let decisions=0,years=0,ends=0,early=0;
const ids=new Set();
for(let n=0;n<1500;n++){
  const mode=keys[n%keys.length],spec={...base,seed:'CHECK-'+n,mode,speed:[1,3,5][Math.floor(n/keys.length)%3]};
  if(mode==='history')spec.year=1928+n%98;
  const s=g.create(spec),moves=[];
  while(!s.done){
    const e=g.scene(s);assert.ok(e);
    ids.add(e.id.replace(/^retire\d+$/,'retire'));
    const eligible=e.options.map((o,j)=>o.reason?null:j).filter(v=>v!==null);
    assert.ok(eligible.length>=2);
    const choice=eligible[Math.floor(g.roll(spec.seed,'player',s.age)*eligible.length)];
    g.step(s,choice,e);moves.push({choice});decisions++;
    assert.ok(s.age<=110&&s.story.length<=93);
    for(const k of ['home','cash','fund','super','loan','debt','salary','rent'])assert.ok(s[k]>=-.00001&&Number.isFinite(s[k]),`${spec.seed}: ${k}=${s[k]}`);
    for(const score of Object.values(g.indicators(s)))assert.ok(score>=0&&score<=100);
  }
  if(n%15===0)assert.deepEqual(g.rebuild({spec,moves}),s);
  for(const row of s.history)almost(row.net,row.home+row.cash+row.fund+row.super-row.loan-row.debt);
  almost(g.estate(s).shares.reduce((x,h)=>x+h.value,0),g.estate(s).pool);
  almost(g.replay(s,1,'actual').percentiles[0][1],s.fund+s.super);
  years+=s.history.length-1;ends++;if(s.age<50)early++;
}
console.log({ends,decisions,years,early,distinctScenes:ids.size});

