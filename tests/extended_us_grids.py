"""Optional offline check of all five- and six-fund US mixes on a 10% grid.
Run from the project root with python tests/extended_us_grids.py.
No production changes, data fetches, or recommendations. Includes zero weights,
so a mix can recur in more than one fund set. Compare Sharpe scores to allow ties.
"""
import hashlib, itertools, json, math, os, subprocess, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
os.environ['OPENBLAS_NUM_THREADS']='1'
os.environ['OMP_NUM_THREADS']='1'
import numpy as np

path=Path('data/us-returns.json')
history=json.loads(path.read_text())['history']
base=Path('labs/explorer.html').read_text().split('<script>')[1].split('const funds=new Map')[0]
engine=base+r"""
const fs=require('fs'),data=JSON.parse(fs.readFileSync('data/us-returns.json','utf8')).history
const result=JSON.parse(fs.readFileSync(0,'utf8')).map(names=>{
 const dates=Object.keys(data[names[0]]).filter(d=>names.every(t=>data[t][d])).sort()
 const series=dates.map(d=>names.map(t=>data[t][d][3]/100))
 const k=names.length,zero=Array(k).fill(0)
 const c={lo:zero,hi:Array(k).fill(1),step:10,rf:.03,fees:zero,mode:'history',au:zero,cap:1,intl:1,current:Array(k).fill(1/k),goal:'sh'}
 const q=search(series,c,true),solution=makePair(series,c,q)[1]
 return [dates.length,q.count,solution.w,solution.sh]
})
console.log(JSON.stringify(result))
"""
def evaluate(chunk):
    req=subprocess.run(['node','-e',engine],text=True,input=json.dumps(chunk),capture_output=True,timeout=600)
    if req.returncode:raise RuntimeError(req.stderr[-600:])
    results=json.loads(req.stdout)
    error=0
    for names,(n,points,w,sharpe) in zip(chunk,results,strict=True):
        ds=sorted(set.intersection(*(set(history[t]) for t in names)))
        assert len(ds)==n>=12 and points==len(grid)-1
        assert all(int(b[:4])*12+int(b[5:])-int(a[:4])*12-int(a[5:])==1 for a,b in zip(ds,ds[1:]))
        series=np.array([[history[t][d][3]/100 for t in names] for d in ds])
        assert min(w)>=0 and abs(sum(w)-1)<1e-9
        assert np.allclose(w,grid[-1]) or np.allclose(np.array(w)*10,np.rint(np.array(w)*10))
        risk=np.sqrt(np.einsum('ij,ij->i',grid@np.cov(series.T),grid)*12)
        best=np.max((grid@series.mean(axis=0)*12-.03)/risk)
        actual=series@w
        calculated=(actual.mean()*12-.03)/(actual.std(ddof=1)*math.sqrt(12))
        error=max(error,abs(best-sharpe),abs(calculated-sharpe))
        assert math.isfinite(calculated) and math.isfinite(best) and error<1e-8,(names,error)
    return len(chunk),error

if __name__=='__main__':
    print('US snapshot',hashlib.sha256(path.read_bytes()).hexdigest(),flush=True)
    for size in (5,6):
        start=time.monotonic()
        # Stars and bars for every set of non-negative 10% increments.
        bars=itertools.combinations(range(1,10+size),size-1)
        grid=(np.diff(np.array([[0,*r,10+size] for r in bars]),axis=1)-1)/10
        assert len(grid)==math.comb(9+size,size-1) and np.allclose(grid.sum(axis=1),1)
        grid=np.vstack([grid,np.full(size,1/size)])
        mixes=list(itertools.combinations(sorted(history),size))
        threads=min(7,os.cpu_count() or 1)
        count=0
        largest=0
        with ThreadPoolExecutor(threads) as pool:
            for n,err in pool.map(evaluate,[mixes[i::threads*3] for i in range(threads*3)]):
                count+=n
                largest=max(largest,err)
                if count%(len(mixes)//3 or 1)<n:print('Checked',size,count,round(time.monotonic()-start,1),flush=True)
        assert count==math.comb(len(history),size)
        print('PASS',size,'funds',count,'sets',count*(len(grid)-1),'grid points','max error',largest,'seconds',round(time.monotonic()-start,1),flush=True)
