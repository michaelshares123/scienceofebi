"""Stress-test three- and four-fund searches on the filed histories.
Run from the project root with OPENBLAS_NUM_THREADS=1 python tests/verify_us_grids.py
No optimal weights are published. This is a numerical regression test.
"""
import itertools,json,subprocess,time,math
from pathlib import Path
import numpy as np
db=json.loads(Path('data/us-returns.json').read_text())['history']
engine=Path('labs/explorer.html').read_text().split('<script>')[1].split('const funds=new Map')[0]
code=engine+r"""
const h=JSON.parse(require('fs').readFileSync('data/us-returns.json','utf8')).history
const keys=Object.keys(h).sort(),out=[]
function choose(names,start,n){
 if(names.length<n){
  for(let i=start;i<=keys.length-(n-names.length);i++)choose([...names,keys[i]],i+1,n)
  return
 }
 const d=Object.keys(h[names[0]]).filter(t=>names.every(x=>h[x][t])).sort()
 const rows=d.map(t=>names.map(x=>h[x][t][3]/100))
 const c={lo:names.map(()=>0),hi:names.map(()=>1),step:n===3?1:5,rf:.03,fees:names.map(()=>0),
  mode:'history',au:names.map(()=>0),cap:1,intl:1,policy:'hold',cost:.001,current:names.map(()=>1/n),goal:'sh'}
 const q=search(rows,c,true),p=makePair(rows,c,q)[1]
 out.push([names,d.length,q.count,p.w,p.sh])
}
choose([],0,3)
choose([],0,4)
console.log(JSON.stringify(out))
"""
def compositions(size,total):
    items=itertools.combinations(range(1,total+size),size-1)
    return np.diff(np.array([[0,*v,total+size] for v in items]),axis=1)/total-1/total
start=time.time()
results=json.loads(subprocess.check_output(['node','-e',code],timeout=300))
grid_checks=[]
for k,step in [(3,1),(4,5)]:
    grid=compositions(k,100//step)
    allweights=np.vstack([grid,np.ones(k)/k])
    total=checks=0
    maximum=0
    for names,n,number,w,score in results:
        if len(names)!=k:continue
        dates=sorted(set.intersection(*(set(db[t]) for t in names)))
        assert len(dates)==n and number==len(grid)
        returns=np.array([[db[t][d][3]/100 for t in names] for d in dates])
        mu=returns.mean(axis=0)*12
        v=np.cov(returns.T)*12
        risk=np.sqrt(np.einsum('ij,ij->i',allweights@v,allweights))
        best=np.max((allweights@mu-.03)/risk)
        series=returns@w
        obtained=(series.mean()*12-.03)/(series.std(ddof=1)*12**.5)
        error=max(abs(score-best),abs(obtained-best))
        assert error<1e-8,(names,error)
        maximum=max(error,maximum)
        total+=number
        checks+=1
    assert checks==math.comb(len(db),k)
    grid_checks.append(dict(size=k,step=step,sets=checks,points=total,maxError=float(maximum)))
    print('PASS',k,'funds,',checks,'sets,',total,'grid points, largest Sharpe discrepancy',maximum,'elapsed',round(time.time()-start,1))
