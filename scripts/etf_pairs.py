"""Recheck each two-fund grid independently. No time series are persisted by this test."""
import hashlib,itertools,json,math,subprocess,time
from pathlib import Path
def idx(m):
    return int(m[:4])*12+int(m[5:])
def latest(a,b):
    months=sorted(a.keys()&b.keys())
    j=len(months)-1
    while j>0 and idx(months[j])-idx(months[j-1])==1:j-=1
    return months[j:] if months else []
def sweep(australian,us):
    start=time.time()
    series={**australian,**{t+'.US':{m:x[3] for m,x in sorted(h.items())} for t,h in us.items()}}
    base=Path('labs/explorer.html').read_text().split('<script>')[1].split('const funds=new Map')[0]
    code=base+'\n'+Path('labs/etf-audit.js').read_text()+r"""
const info=JSON.parse(require('fs').readFileSync(0,'utf8'))
const names=Object.keys(info).sort(),out=[]
const c={lo:[0,0],hi:[1,1],step:1,rf:.03,fees:[0,0],mode:'history',au:[0,0],cap:1,intl:1,policy:'hold',cost:.001,current:[.5,.5],goal:'sh'}
const ordinal=d=>12*Number(d.slice(0,4))+Number(d.slice(-2))
for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){
 const a=info[names[i]],b=info[names[j]],dates=Object.keys(a).filter(m=>m in b).sort()
 let first=0
 for(let k=1;k<dates.length;k++)if(ordinal(dates[k])-ordinal(dates[k-1])>1)first=k
 if(dates.length-first<12){out.push(null);continue}
 const r=dates.slice(first).map(m=>[a[m]/100,b[m]/100])
 const q=search(r,c,true),p=makePair(r,c,q)[1],rho=ETFReview.corr(r,0,1)
 if(q.count!==101)throw Error('Unexpected grid size')
 out.push([r.length,dates[first],dates.at(-1),rho,p?.w[0]??null,p?.sh??null])
}
console.log(JSON.stringify(out))
"""
    js=json.loads(subprocess.check_output(['node','-e',code],input=json.dumps(series).encode(),timeout=300))
    n=len(series)
    assert len(js)==n*(n-1)//2
    totals=dict(funds=n,attempted=len(js),eligible=0,missing=0,au=0,us=0,mixed=0,
                correlations=0,defined=0,grids=0,maxCorrError=0,maxSharpeError=0,short=0)
    for (t,u),result in zip(itertools.combinations(sorted(series),2),js,strict=True):
        a,b=series[t],series[u]
        dates=latest(a,b)
        size=len(dates)
        if size<12:
            assert result is None
            totals['missing']+=1
            continue
        assert result and result[:3]==[size,dates[0],dates[-1]],(t,u,'date mismatch')
        totals['eligible']+=1
        totals['short']+=int(size<36)
        totals[['au','mixed','us'][int(t.endswith('.US'))+int(u.endswith('.US'))]]+=1
        x=[a[d]/100 for d in dates]
        y=[b[d]/100 for d in dates]
        mx,my=math.fsum(x)/size,math.fsum(y)/size
        xx=math.fsum((v-mx)**2 for v in x)
        yy=math.fsum((v-my)**2 for v in y)
        xy=math.fsum((v-mx)*(w-my) for v,w in zip(x,y))
        if min(xx,yy)<=1e-18:assert result[3] is None
        else:
            diff=abs(result[3]-xy/math.sqrt(xx*yy))
            assert diff<1e-9,(t,u,'correlation',diff)
            totals['maxCorrError']=max(totals['maxCorrError'],diff)
            totals['correlations']+=1
        # Independent scalar weighted variance. Include endpoints and equal weights.
        def sharpe(k):
            w=k/100
            risk=math.sqrt(max(0,(w*w*xx+2*w*(1-w)*xy+(1-w)**2*yy)*12/(size-1)))
            return (12*(w*mx+(1-w)*my)-.03)/risk if risk>1e-10 else -math.inf
        best=max(map(sharpe,range(101)))
        totals['grids']+=101
        if best==-math.inf:assert result[4] is None and result[5] is None
        else:
            k=round(result[4]*100)
            assert 0<=k<=100 and abs(k/100-result[4])<1e-10
            err=max(abs(best-result[5]),abs(best-sharpe(k)))
            assert err<=1e-8*max(1,abs(best)),(t,u,'Sharpe',err)
            totals['maxSharpeError']=max(totals['maxSharpeError'],err)
            totals['defined']+=1
    totals['inputHash']=hashlib.sha256(json.dumps(series,separators=(',',':'),sort_keys=True).encode()).hexdigest()
    totals['engineHash']=hashlib.sha256(code.encode()).hexdigest()
    print('PASS all pairs in',round(time.time()-start,1),'seconds',totals)
    return totals
