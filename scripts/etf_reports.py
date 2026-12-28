"""Check monthly exchange reports without silently replacing a fund or date."""
from collections import Counter,defaultdict
from math import prod,isfinite
from statistics import median
import re

METALS={'ETPMPD','ETPMPT','ETPMPM','PMGOLD'}
def parse_prices(pdf,month,funds):
    # Before July 2026 the spread is to the left of the prices, followed
    # by either three or four return horizons. Thereafter an optional spread
    # sits immediately before four horizons. Require a consistent x position.
    rows=[]
    count=Counter()
    for page in pdf:
        lines=defaultdict(list)
        for word in page.get_text('words'):lines[round(word[1])].append(word)
        for line in lines.values():
            line.sort(key=lambda x:x[0])
            v=[w[4] for w in line]
            code=v[0]
            if len(v)<12 or code not in funds or funds[code]['exchange'] not in v:continue
            # Some editions print a footnote just after the last percentage.
            if v[-1]=='1' and v[-2].endswith('%'):
                v=v[:-1]
                line=line[:-1]
            n=0
            for x in reversed(v):
                if not (x in ('-','–','—') or re.fullmatch(r'-?\d+(?:\.\d+)?%',x)):break
                n+=1
            if n not in (3,4,5):continue
            count[n]+=1
            rows.append((code,line,n))
    if not count or count.most_common()[0][1]<150:raise ValueError('No comparable Cboe table')
    modern=month>='2026-07'
    mode=count.most_common()[0][0]
    if (modern and mode!=5) or (not modern and mode not in (3,4)):raise ValueError('Unexpected Cboe layout')
    k=4 if modern else mode
    x=lambda w:(w[0]+w[2])/2
    column=median(x(line[-k]) for _,line,n in rows if n==mode)
    data={}
    conflicts=set()
    for t,line,n in rows:
        if n!=mode and not (modern and n==4):continue
        if abs(x(line[-k])-column)>11 or not line[-k][4].endswith('%'):continue
        if month<=funds[t]['listingDate'][:7]:continue
        r=float(line[-k][4][:-1])
        # Zero is also the placeholder used in several editions.
        if not r or r<=-100 or r>300:continue
        if t in data and data[t]!=r:conflicts.add(t)
        data[t]=r
    for t in conflicts:del data[t]
    if conflicts:print('AMBIGUOUS',month,sorted(conflicts))
    return data

def period(end,n=12):
    y,m=map(int,end.split('-'))
    return [f'{j//12:04}-{j%12+1:02}' for j in range(y*12+m-n,y*12+m)]

def growth(z):
    return 100*(prod(1+x/100 for x in z)-1)

def coverage(base,directory,by_month,closes,asx_returns):
    end=directory['asOf']
    months=period(end)
    prev=period(end,13)
    result={}
    for f in directory['funds']:
        t=f['ticker']
        if '503' not in base['au'].get(t,{}).get('error',''):continue
        missing=[m for m in months if t not in by_month.get(m,{})]
        rec=dict(exchange=f['exchange'],listing=f['listingDate'],missing=missing)
        result[t]=rec
        annual=f.get('return1yPct')
        if not annual or f['listingDate'][:7]>=months[0]:continue
        if not missing:
            z=[by_month[m][t] for m in months]
            # Allow the full rounding interval of 12 two-decimal percentage
            # returns and of the comparison figure. This is an internal check only.
            lo,hi=(growth([v+offset for v in z]) for offset in (-.005,.005))
            rec['annual']=dict(gap=round(growth(z)-annual,6),fits=lo-.005<=annual<=hi+.005,
                               low=round(lo-annual-.005,6),high=round(hi-annual+.005,6))
        if t not in METALS or f['exchange']!='ASX':continue
        gaps={}
        series={}
        for i,m in enumerate(months):
            a=asx_returns.get(m,{}).get(t)
            begin=closes.get(prev[i],{}).get(t)
            finish=closes.get(m,{}).get(t)
            if a is None or not begin or not finish:continue
            value=100*(finish/begin-1)
            if not isfinite(value) or value<=-85 or value>300:continue
            gaps[m]={'asx':round(value-a,7)}
            if m not in missing:gaps[m]['cboe']=round(value-by_month[m][t],7)
            series[m]=round(value,9)
        rec['closeChecks']=gaps
        bad=[m for m in months if m not in gaps or max(abs(x) for x in gaps[m].values())>.01]
        rec['failed']=bad
        if len(series)==12:rec['annualCloseGap']=round(growth(series.values())-annual,7)
        # The December 2025 Cboe report omitted the commodities table. Use
        # actual closes throughout and show that missing reference explicitly.
        # All 12 ASX total returns, all available Cboe months and the Cboe
        # trailing year must tie. No monthly return is inferred from the year.
        if (not bad and missing in ([],['2025-12']) and abs(rec['annualCloseGap'])<=.01
                and (missing or rec['annual']['fits'])):
            rec['priceReturns']=series
        print('METAL',t,rec.get('annualCloseGap'),len(gaps),bad,[(m,gaps.get(m)) for m in bad][:4],bool(rec.get('priceReturns')))
    print('COVERAGE',len(result),'complete',sum('annual' in x for x in result.values()),'consistent',sum(x.get('annual',{}).get('fits',False) for x in result.values()))
    return dict(end=end,months=months,review=result)
