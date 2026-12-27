import numpy as np,itertools,json,subprocess,datetime,hashlib,os
from zoneinfo import ZoneInfo
from pathlib import Path
data=json.load(open('data/us-returns.json'))
db=data['history']; symbols=list(db)
def idx(m):return 12*int(m[:4])+int(m[-2:])
def get(t,units=3,months=None):
    ds=sorted(set.intersection(*(set(db[a]) for a in t)))
    assert np.all(np.diff(list(map(idx,ds)))==1)
    return ds,np.array([[db[f][d][units]/100 for f in t] for d in ds])
def stats(p,bench,weights):
    path=np.r_[1,(1+p).cumprod()]; draw=1-path/np.maximum.accumulate(path)
    growth=path[-1]**(12/len(p))-1
    excess=(p.mean()*12-.03);sd=p.std(ddof=1)*np.sqrt(12)
    b,a=np.linalg.lstsq(np.c_[bench-.0025,np.ones(len(p))],p-.0025,rcond=None)[0]
    d=np.sqrt(12*(np.minimum(p-.0025,0)**2).mean())
    r=dict(sh=excess/sd,vol=sd,wealth=path[-1]*1e4,worst=draw.max(),growth=growth,down=d,sort=excess/d,beta=b,alpha=a*12,r2=np.corrcoef(p,bench)[0,1]**2,omega=(p-.0025).clip(min=0).sum()/(.0025-p).clip(min=0).sum(),calmar=growth/draw.max(),tracking=(p-bench).std(ddof=1)*12**.5)
    n=len(p)
    def capture(idx):
        if not idx.any():return None
        geo=lambda v:np.expm1(np.log1p(v[idx]).mean())
        return geo(p)/geo(bench) if abs(geo(bench))>1e-10 else None
    active=p-bench
    below=draw[1:]>1e-12
    lengths=[len(list(g)) if a else 0 for a,g in itertools.groupby(below)]
    ulcer=np.sqrt(np.mean(np.square(draw[1:])))
    z=(p-p.mean())/p.std(ddof=0)
    r.update(treynor=excess/b if b>1e-10 else None,
        ir=active.mean()*12/r['tracking'] if r['tracking']>1e-10 else None,
        up=capture(bench>0),downcap=capture(bench<0),
        tail=np.sort(p)[:int(np.ceil(n*.05))].mean() if n>=60 else None,
        ulcer=ulcer,martin=(growth-.03)/ulcer if ulcer>1e-10 else None,
        skew=(z**3).mean() if n>=36 else None,kurt=(z**4).mean()-3 if n>=36 else None,
        months=int(below.sum()),longest=max(lengths),under=lengths[-1],
        effective=1/np.square(weights).sum(),annual=p.mean()*12)
    return r
js=Path('labs/explorer.html').read_text().split('<script>')[1].split('const funds=new Map')[0]+'\n'+Path('labs/etf-audit.js').read_text()+'''
const hist=JSON.parse(require('fs').readFileSync('data/us-returns.json','utf8')).history
const checkAudit=t=>{
 let dates=Object.keys(hist[t[0]]).filter(d=>t.every(x=>hist[x][d])).sort()
 let data=parse(['Month,'+t.join(','),...dates.map(d=>[d,...t.map(x=>hist[x][d][3])].join(','))].join('\\n'))
 let rows=data.rows,n=t.length,c={lo:t.map(()=>0),hi:t.map(()=>1),step:1,rf:.03,fees:t.map(()=>0),mode:'history',au:t.map(()=>0),cap:1,intl:1,policy:'hold',cost:.001,current:t.map(()=>1/n),goal:'sh'}
 let q=search(rows,c),pair=makePair(rows,c,q),{cov}=model(rows,c)
 let both=pair.map(x=>({w:x.w,...describeMix(rows,x.w,c,rows.map(y=>sum(y)/n))}))
 c.block=3
 c.dates=dates
 c.release=dates.map(d=>t.map(x=>hist[x][d][0]).sort().at(-1))
 const pairs=ETFReview.rolling(rows,t,dates)
 const cut=Math.floor(rows.length*2/3)
 return {t,both,cov,count:q.count,pairs,used:trainingSize(c,cut),h:validate(rows,c),walk:n===3?ETFReview.walk(rows,c):null,
 ci:n===3?ETFReview.intervals(rows,c,pairs,both.map(a=>a.w)):null}

}
const keys=Object.keys(hist)
console.log(JSON.stringify([...keys.flatMap((a,i)=>keys.slice(i+1).map(b=>checkAudit([a,b]))),checkAudit(['UPRO','SOXL','TECL'])]))
'''
out=json.loads(subprocess.check_output(['node','-e',js]))
maxerr={};nchecks=0;rolling=0;holdouts=0;summary={}
for a in out:
    t=a['t'];ds,r=get(t);n=len(t)
    cov=np.array(a['cov']);corr=cov/np.outer(cov.diagonal()**.5,cov.diagonal()**.5)
    maxerr['corr']=max(maxerr.get('corr',0),abs(np.corrcoef(r.T)-corr).max())
    assert np.max(np.abs(np.corrcoef(r.T)-corr))<1e-11
    for pair in a['pairs']:
        i,j=pair['i'],pair['j']
        for size,records in pair['windows'].items():
            size=int(size)
            assert len(records)==max(0,len(ds)-size+1)
            for end,(stamp,v) in enumerate(records,size):
                assert stamp==ds[end-1]
                expected=np.corrcoef(r[end-size:end,i],r[end-size:end,j])[0,1]
                assert abs(expected-v)<1e-10
                rolling+=1
    if n==2:w=np.array([[i,100-i] for i in range(101)])/100
    else:w=np.array([[i,j,100-i-j] for i in range(101) for j in range(101-i)])/100
    assert len(w)==a['count']
    w=np.vstack([w,np.ones(n)/n])
    def best(z):
        ret=z@w.T
        return w[np.argmax((12*ret.mean(axis=0)-.03)/(ret.std(axis=0,ddof=1)*np.sqrt(12)))]
    bestw=best(r)
    np.testing.assert_allclose(bestw,a['both'][1]['w'],atol=1e-10)
    for ix,x in enumerate(a['both']):
        m=stats(r@bestw if ix else r.mean(axis=1),r.mean(axis=1),bestw if ix else np.ones(r.shape[1])/r.shape[1])
        for k,v in m.items():
            if v is None:
                assert x[k] is None,(t,k,x[k])
                continue
            nchecks+=1
            maxerr[k]=max(maxerr.get(k,0),abs(v-x[k]))
            np.testing.assert_allclose(v,x[k],rtol=1e-10,atol=1e-10)
    def used(cut):
        return next((i for i in range(cut) if max(db[x][ds[i]][0] for x in t)>=ds[cut]+'-01'),cut)
    cut=len(ds)*2//3
    assert used(cut)==a['used']
    def hold(w):return float(10000*w@np.prod(1+r[cut:],axis=0))
    chosen=best(r[:used(cut)])
    np.testing.assert_allclose(chosen,a['h'][0]['w'],atol=1e-12)
    for weight,path in [(chosen,a['h'][0]),(np.ones(n)/n,a['h'][4])]:
        assert abs(hold(weight)-path['wealth'])<.000001
        holdouts+=1
    if n==3:
        # Independently simulate fund balances rather than portfolio weights.
        start=next(i for i in range(24,len(ds)) if used(i)>=24)
        previous=None
        plan=a['walk']['plan']
        for fold,i in enumerate(range(start,len(ds),12)):
            z=best(r[:used(i)])
            assert plan[fold]['from']==ds[i] and plan[fold]['trainEnd']==ds[used(i)-1]
            np.testing.assert_allclose(z,plan[fold]['w'],atol=1e-12)
            dollars=10000 if previous is None else previous.sum()-.001*abs(previous.sum()*z-previous).sum()
            previous=dollars*z*np.prod(1+r[i:i+12],axis=0)
            assert abs(previous.sum()-plan[fold]['model'])<.000001
        assert abs(a['walk']['original']['wealth']-10000*np.prod(1+r[start:],axis=0).mean())<.000001
        assert len(plan)==fold+1
        state=731
        sims=[]
        for _ in range(1000):
            ix=[]
            while len(ix)<len(ds):
                state=(1664525*state+1013904223)%(2**32)
                k=state*(len(ds)-2)//(2**32)
                ix.extend(range(k,k+3))
            z=r[ix[:len(ds)]]
            sims.append(np.corrcoef(z.T)[np.triu_indices(3,1)])
        np.testing.assert_allclose(np.quantile(sims,[.025,.5,.975],axis=0).T,a['ci']['corr'],rtol=0,atol=1e-10)
        summary=dict(symbols=t,start=ds[0],end=ds[-1],months=len(ds),split=ds[cut],trainThrough=ds[used(cut)-1],lag=cut-used(cut),
                     chosen=chosen.tolist(),original=hold(np.ones(n)/n),model=hold(chosen),walkStart=ds[start],folds=len(plan),
                     walkOriginal=a['walk']['original']['wealth'],walkModel=previous.sum(),inSample=bestw.tolist(),
                     correlations=[dict(pair=p['label'],rho=p['overall'],interval=a['ci']['corr'][i]) for i,p in enumerate(a['pairs'])])
def identity(name):return hashlib.sha256(Path(name).read_bytes()).hexdigest()
report=dict(asOf=datetime.datetime.now(ZoneInfo('Australia/Adelaide')).date().isoformat(),source=os.environ.get('GITHUB_SHA','local'),
            files={x:identity(x) for x in ['labs/explorer.html','labs/etf-audit.js','functions/api/etf-history.js','data/etf-payments.json','data/us-returns.json']},
            pairs=len(out)-1,portfolios=len(out),comparisons=nchecks,errors=maxerr,rolling=rolling,holdouts=holdouts,example=summary)
print('PASS',report['pairs'],'pairs,',nchecks,'portfolio values,',rolling,'rolling correlations,',holdouts,'later balances and',summary['folds'],'walk-forward folds')
print('CHECK',summary)
if os.environ.get('TEST_AU'):
    import urllib.request,time
    payment_version=json.loads(Path('data/etf-payments.json').read_text())['revision']
    aussie={}
    for ticker in ('A200','VGS','EXUS','G200','DGVA','DGSM','DAVA'):
        time.sleep(.6)
        req=urllib.request.Request('https://scienceofebi.pages.dev/api/etf-history?review=payments'+str(payment_version)+'&frequency=daily&ticker='+ticker,headers={'User-Agent':'ScienceOfEBI ETF research (github.com/michaelshares123/scienceofebi)'})
        with urllib.request.urlopen(req,timeout=25) as res:data=json.load(res)
        assert data['reviewVersion']==2 and data['revision']==payment_version and data['cashReview'] and data['ticker']==ticker
        aussie[ticker]={r['date']:r['returnPct'] for r in data['monthly']}
    code=js.split('const hist=JSON')[0]+"""
const history=JSON.parse(require('fs').readFileSync(0,'utf8')),list=Object.keys(history)
const out=[]
for(const [i,t] of list.entries())for(const u of list.slice(i+1)){
 const dates=Object.keys(history[t]).filter(m=>m in history[u]).sort()
 const rows=dates.map(d=>[history[t][d]/100,history[u][d]/100])
 const c={lo:[0,0],hi:[1,1],step:1,rf:.03,fees:[0,0],mode:'history',au:[0,0],cap:1,intl:1,policy:'hold',cost:.001,current:[.5,.5],goal:'sh',block:3,dates}
 const q=search(rows,c),pair=makePair(rows,c,q)
 out.push({t,u,dates,rho:ETFReview.corr(rows,0,1),w:pair[1].w,values:pair.map(x=>describeMix(rows,x.w,c,rows.map(y=>sum(y)/2)))})
}
console.log(JSON.stringify(out))
"""
    payload=json.loads(subprocess.check_output(['node','-e',code],input=json.dumps(aussie).encode()))
    count=0
    for pair in payload:
        t,u=pair['t'],pair['u']
        ds=pair['dates']
        assert np.all(np.diff(list(map(idx,ds)))==1)
        r=np.array([[aussie[t][d]/100,aussie[u][d]/100] for d in ds])
        assert abs(pair['rho']-np.corrcoef(r.T)[0,1])<1e-10
        w=np.array([[i,100-i] for i in range(101)])/100
        bestw=best(r)
        np.testing.assert_allclose(bestw,pair['w'],atol=1e-10)
        for ix,x in enumerate(pair['values']):
            m=stats(r@bestw if ix else r.mean(axis=1),r.mean(axis=1),bestw if ix else np.ones(r.shape[1])/r.shape[1])
            for k,v in m.items():
                if v is None or not np.isfinite(v):
                    assert x[k] is None
                else:
                    np.testing.assert_allclose(v,x[k],atol=1e-10,rtol=1e-10)
                    count+=1
        if [t,u]==['A200','VGS']:
            report['auExample']=dict(start=ds[0],end=ds[-1],corr=pair['rho'],grid=pair['w'])
    report.update(auPairs=len(payload),auChecks=count,auFunds=list(aussie))
    print('PASS Australian checks',len(payload),count,report.get('auExample'))
import runpy
report['moreGrids']=runpy.run_path('tests/verify_us_grids.py')['grid_checks']
Path('data/etf-maths.json').write_text(json.dumps(report,indent=2,allow_nan=False)+'\n')
