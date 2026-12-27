import numpy as np, subprocess,json
from pathlib import Path
src=(Path(__file__).resolve().parents[1]/'labs'/'optimiser.html').open().read().split('<script>')[1].split('function download')[0]
out=json.loads(subprocess.check_output(['node','-e',src+"""
const {rows}=parse(sample)
const tests=[]
for(let k=2;k<=4;k++)for(const step of [1,5,10]){
 const a=rows.map(r=>r.slice(0,k)),lo=Array(k).fill(0),hi=Array(k).fill(100)
 if(step===5){lo[0]=12;hi[1]=63}
 const {points,...q}=optimise(a,.03,step,lo,hi)
 tests.push({k,step,...q})
}
const assert=require('node:assert/strict')
assert.throws(()=>parse(sample.replace('2019-03','2019-02')))
assert.throws(()=>parse(sample.replace('2019-03','2019-04')))
assert.throws(()=>optimise(rows,.03,10,[70,40,0,0],[100,100,100,100]))
assert.equal(optimise(Array(12).fill([.01,.02]),.03,1,[0,0],[100,100]).best,null)
assert.equal(testPath([[1,0],[0,1]],[.5,.5],'hold',.01).wealth,20000)
assert.equal(testPath([[1,0],[0,1]],[.5,.5],'monthly',.01).wealth,22425)
console.log(JSON.stringify({rows,tests,paths:['annual','monthly','hold'].map(x=>testPath(rows,[.2,.3,.4,.1],x,.001))}))
"""]))
r=np.array(out['rows'])
for t in out['tests']:
 k,s=t['k'],t['step']
 def sub(left,n):
  if n==1:yield [left]
  else:
   for i in range(0,left+1,s):
    for rem in sub(left-i,n-1):yield [i]+rem
 w=np.array(list(sub(100,k)))/100
 if s==5:w=w[(w[:,0]>=.12)&(w[:,1]<=.63)]
 assert len(w)==t['count']
 p=w@r[:,:k].T
 sd=p.std(axis=1,ddof=1)*np.sqrt(12)
 sh=(12*p.mean(axis=1)-.03)/sd
 risk=w*(p-p.mean(axis=1)[:,None]).dot(r[:,:k])/(len(r)-1)*12/sd[:,None]**2
 for key,i in [('best',sh.argmax()),('min',sd.argmin()),('balanced',((risk-1/k)**2).sum(axis=1).argmin())]:
  np.testing.assert_allclose(t[key]['w'],w[i])
  np.testing.assert_allclose(t[key]['risk'],risk[i],atol=1e-10)
  np.testing.assert_allclose([t[key]['sh'],t[key]['sd']],[sh[i],sd[i]])
for period,result in zip([12,1,100],out['paths']):
 target=np.array([.2,.3,.4,.1]);v=10000*target
 for i,row in enumerate(r):
  if i and i%period==0:v=(sum(v)-.001*sum(abs(v-sum(v)*target)))*target
  v*=1+row
 np.testing.assert_allclose(sum(v),result['wealth'])
print('All nine grids, three policies and edge cases passed')
