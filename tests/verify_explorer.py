from pathlib import Path
import numpy as np, subprocess, json
path=Path(__file__).resolve().parents[1]/'labs'/'explorer.html'
engine=path.read_text().split('<script>')[1].split('const funds=new Map')[0]
payload=json.loads(subprocess.check_output(['node','-e',engine+"""
const assert=require('node:assert/strict')
const rows=parse(sample).rows.map((r,i)=>[...r,.002+.04*Math.cos(i*.21),.005+.01*Math.sin(i*.92)])
const c={lo:Array(6).fill(0),hi:Array(6).fill(1),step:10,rf:.03,goal:'sh',fees:Array(6).fill(.001),mode:'history',au:[1,0,0,1,0,0],cap:.3,intl:.9,policy:'hold',cost:.001,block:3}
const results={}
for(const goal of ['sh','sort','risk','div','min','return','vol','equal']){
 const q=search(rows,{...c,goal,target:.065})
 results[goal]=q.pick?.w||null
}
const z=search(rows,c)
assert.equal(search(rows,{...c,cap:1,intl:1,step:5}).count,53130)
assert.equal(search(rows,{...c,lo:Array(6).fill(.2)}).count,0)
assert.deepEqual(bands(rows,c,z.pick.w),bands(rows,c,z.pick.w))
assert.throws(()=>parse(sample.replace('2019-03','2019-04')))
const paths=validate(rows,c)
const later=rows.map((r,i)=>i<48?r:r.map(x=>-x))
assert.deepEqual(validate(later,c)[0].w,paths[0].w)
console.log(JSON.stringify({rows,results,paths,count:z.count,robust:search(rows,{...c,mode:'robust'}).pick.w,forward:search(rows,{...c,mode:'forward',forecast:[.04,.05,.03,.01,.09,.07]}).pick.w}))
"""]))
from itertools import combinations
w=np.diff(np.array([[0,*v,16] for v in combinations(range(1,16),5)]),axis=1)-1
w=w[((w[:,0]+w[:,3])>=1)&((w[:,0]+w[:,3])<=3)]/10
assert len(w)==payload['count']
r=np.array(payload['rows'])
cov=np.cov(r.T)*12
p=w@r.T
sd=p.std(axis=1,ddof=1)*np.sqrt(12)
mu=p.mean(axis=1)*12-.001
risk=w*(w@cov)/sd[:,None]**2
down=np.sqrt(12*np.mean(np.minimum(0,p-.031/12)**2,axis=1))
metrics=dict(sh=(mu-.03)/sd,sort=(mu-.03)/down,min=-sd,div=w@np.sqrt(np.diag(cov))/sd,risk=-((risk-1/6)**2).sum(axis=1),vol=np.where(sd<=.065,mu,-np.inf),forward=(w@[.04,.05,.03,.01,.09,.07]-.031)/sd,robust=(mu-.03)/np.sqrt(.65*sd**2+.35*w**2@np.diag(cov)))
metrics['return']=np.where(mu>=.065,-sd,-np.inf)
for key,values in metrics.items():
 actual=payload['results'].get(key,payload.get(key))
 np.testing.assert_allclose(actual,w[values.argmax()],err_msg=key)
assert payload['results']['equal'] is None
result=payload['paths'][0]
np.testing.assert_allclose(result['wealth'],10000*np.prod(1+r[48:]-.001/12,axis=0)@result['w'])
print('All six-fund optimisation, constraints, stability and holdout checks passed')
