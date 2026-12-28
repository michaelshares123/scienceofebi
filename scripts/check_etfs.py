"""Cross-check the explorer against official tables. Keep only audit evidence."""
import math, hashlib, io, csv, json, datetime as dt, re, time
import urllib.request
from urllib.parse import urljoin
from pathlib import Path
from bs4 import BeautifulSoup
import openpyxl
import fitz
ASX='https://www.asx.com.au/issuers/investment-products/asx-investment-products-monthly-report'
PRO='https://accounts.profunds.com/etfdata/'
DIREX='https://www.direxion.com/product/daily-semiconductor-bull-bear-3x-etfs'
def fetch(url):
    time.sleep(.6)
    req=urllib.request.Request(url,headers={'User-Agent':'ScienceOfEBI ETF research (github.com/michaelshares123/scienceofebi)'})
    with urllib.request.urlopen(req,timeout=25) as f:return f.read()
from concurrent.futures import ThreadPoolExecutor
from zoneinfo import ZoneInfo
today=dt.datetime.now(ZoneInfo('Australia/Adelaide')).date()
payments=json.loads(Path('data/etf-payments.json').read_text())
dest=Path('data/etf-checks.json')
universe=json.loads(Path('data/etf-universe.json').read_text())
us=json.loads(Path('data/us-returns.json').read_text())
def key(s): return int(s[:4])*12+int(s[5:7])-1
def ym(k): return f'{k//12:04}-{k%12+1:02}'
def compound(values):return 100*(math.prod(1+x/100 for x in values)-1)
def digest(points):
    return hashlib.sha256('|'.join(m+'='+format(v,'.4f') for m,v in sorted(points.items())).encode()).hexdigest()
def workbook_month(url):
    name=url.split('/')[-1].split('?')[0].lower()
    match=re.fullmatch(r'asx-investment-products-([a-z]+)[-_](20\d\d)(?:[-_]abs)?\.xlsx',name)
    if match:
        m=dt.datetime.strptime(match[1][:3]+match[2],'%b%Y')
        if match[1] not in (m.strftime('%b').lower(),m.strftime('%B').lower(),'sept'):raise ValueError('Unsupported month')
    else:
        digits=re.fullmatch(r'asx-investment-products-(20\d{2}(?:0[1-9]|1[0-2]))\.xlsx',name)
        if not digits:raise ValueError('Unsupported ASX filename')
        m=dt.datetime.strptime(digits[1],'%Y%m')
    if '/'+str(m.year)+'/' not in url:raise ValueError('ASX folder disagrees with workbook year')
    return m.strftime('%Y-%m')
def get_asx(url):
    try:
        month=workbook_month(url)
        book=openpyxl.load_workbook(io.BytesIO(fetch(url)),read_only=True,data_only=True)
        sheet=book['ETPs' if month in ('2019-09','2021-06') and 'ETPs' in book.sheetnames else 'Spotlight ETP List']
        col=None
        code_col=None
        data={}
        prices={}
        price_index=None
        for row in sheet.values:
            if col is None:
                col=next((i for i,v in enumerate(row) if '1 month total return'==' '.join(str(v).lower().split())),None)
                if col is not None:
                    code_col=next((i for i,v in enumerate(row) if ''.join(str(v).lower().split()) in ('asxcode','code','asxticker','ticker')),None)
                    if code_col is None:
                        code_col=1 if month>='2024-02' else 0
                    candidates=[i for i,v in enumerate(row) if re.search(r'\b(price|close|last)\b',str(v),re.I) and not re.search(r'nav|high|low|change|average|premium|discount|spread',str(v),re.I)]
                    if len(candidates)==1:price_index=candidates[0]
                    if month in ['2026-10','2025-06'] or price_index is None:
                        print('HEADERS',month,[(i,str(v).strip()[:50]) for i,v in enumerate(row) if v and 17<=i<=26],price_index)
                continue
            t=str(row[code_col] or '').strip(' ^*#')
            if re.fullmatch('[A-Z0-9]{2,6}',t) and isinstance(row[col],(float,int)):
                if t in data and abs(data[t]-100*row[col])>.000001:raise ValueError('conflicting ETF code '+t)
                data[t]=100*row[col]
                if price_index is not None and isinstance(row[price_index],(float,int)) and row[price_index]>0:prices[t]=row[price_index]
        book.close()
        anchor='VGS' if month<'2018-06' else 'A200'
        if len(data)<100 or anchor not in data or abs(data[anchor])>50:raise ValueError('inconsistent table')
        if month=='2024-01':assert abs(data['VGS']-5.883471)<.00001 and abs(data['A200']-1.484857)<.00001
        if month=='2019-09':
            assert abs(data['VGS']-1.64849)<.00002 and abs(data['A200']-1.8705)<.00002
            assert prices['A200']==113.28 and prices['VGS']==78.31
        tests={'2018-01':1.34,'2019-01':4.74828,'2021-06':4.47343,'2021-07':3.37042}
        if month in tests:assert abs(data['VGS']-tests[month])<.00002,'Unexpected month or return units'
        return month, data,url,prices
    except Exception as e:
        print('WARN ASX',url,str(e)[:60])
directory={f['ticker']:f for f in universe['funds']}
# Dated NAV total return checkpoints, including reinvestment. Issuer pages roll forward.
issuer_au={
 'A200':([.55,-.46,3.99,7.40],'https://www.betashares.com.au/fund/australia-200-etf/'),
 'G200':([.56,-1.53,4.47,8.19],'https://www.betashares.com.au/fund/australia-200-geared-etf/'),
 'EXUS':([2.84,1.04,5.68,8.60],'https://www.betashares.com.au/fund/global-shares-ex-us-etf/'),
 'VGS':([3.08,2.95,5.77,7.33],'https://fund-docs.vanguard.com/ETF-Vanguard_MSCI_Index_International_Shares_ETF_8212_FS_VGS.pdf')
}
histories={}
def get_au(t):
    try:
        url='https://scienceofebi.pages.dev/api/etf-history?review=payments'+str(payments['revision'])+'&frequency=daily&ticker='+t
        j=json.loads(fetch(url))
        assert j['ticker']==t and j['reviewVersion']==2 and j.get('cashReview')==payments['asOf'] and j.get('revision')==payments['revision'], 'Stale or absent issuer check'
        points={r['date']:r['returnPct'] for r in j['monthly']}
        rows={r['date']:r for r in j['monthly']}
        assert len(points)==len(j['monthly']) and all(math.isfinite(v) and v>-100 for v in points.values())
        months=sorted(set(points)&set(asx))
        diffs={d:round(points[d]-asx[d][t],5) for d in months if t in asx[d]}
        summary={'start':min(points),'end':max(points),'observations':len(points),'asx':diffs,
                 'digest':digest({k:points[k] for k in diffs}),
                 'monthlyChecks':{k:digest({k:points[k]})[:16] for k in diffs},
                 'sensitivityChecks':{k:hashlib.sha256((k+'='+format(points[k],'.3f')).encode()).hexdigest()[:16] for k in diffs},
                 'actionMonths':sum(bool(x.get('events')) for x in j['monthly']),
                 'priceWarnings':sum(bool(x.get('issues')) for x in j['monthly']),
                 'eventFeed':j.get('reviewVersion',0)}
        summary['omitted']=len(j.get('omitted',[]))
        summary['rebuildWarnings']=sum(abs(x.get('rebuildGapPP') or 0)>.01 for x in j['monthly'])
        for m,row in rows.items():
            if 'paymentReview' not in row:continue
            r=row['paymentReview']
            assert all(payments['funds'][t][x['day']]['cash']==x['amount'] and payments['funds'][t][x['day']]['url']==x['source'] for x in r['findings'])
            evidence=dict(findings=r['findings'],original=round(r['original'],7),value=round(points[m],7),corrected=r['corrected'])
            if m in diffs:evidence.update(beforeGap=round(r['original']-asx[m][t],5),afterGap=diffs[m])
            summary.setdefault('payments',{})[m]=evidence
        for d,g in diffs.items():
            if abs(g)<=.01:continue
            row=rows[d]
            if any(x.get('kind') in ('dividends','capitalGains') for x in row['events']):summary.setdefault('cashMonths',[]).append(d)
            if row.get('pricePct') is not None and abs(row['pricePct']-asx[d][t])<=.01:summary.setdefault('priceOnly',[]).append(d)
            prev=ym(key(d)-1)
            if t in asx_prices.get(d,{}) and t in asx_prices.get(prev,{}) and row.get('pricePct') is not None:
                exchange_move=100*(asx_prices[d][t]/asx_prices[prev][t]-1)
                if abs(exchange_move-asx[d][t])<=.01 and abs(row['pricePct']-points[d])<=.01 and abs(exchange_move-row['pricePct'])>.01:
                    summary.setdefault('closeGaps',[]).append(d)
            nxt=ym(key(d)+1)
            if nxt in diffs and abs(diffs[nxt])>.01 and diffs[nxt]*g<0:
                two=compound([points[d],points[nxt]])-compound([asx[d][t],asx[nxt][t]])
                if abs(two)<=.01:summary.setdefault('offsets',{})[d]=round(two,6)
        summary['other']=[]
        def compare(end,n,v,basis,url):
            dates=[ym(i) for i in range(key(end)-n+1,key(end)+1)]
            if v is None or not all(m in points for m in dates):return
            value=compound([points[m] for m in dates])
            summary['other'].append(dict(end=end,months=n,gap=round(value-v,6),basis=basis,url=url))
        for n,field in [(1,'return1mPct'),(12,'return1yPct')]:
            v=directory[t].get(field)
            if v is not None and v!=0:compare(universe['asOf'],n,v,'Cboe report',universe['source'])
        if t in issuer_au:
            values,url=issuer_au[t]
            for n,v in zip([1,3,6,12],values):compare('2026-11',n,v,'Issuer NAV',url)
        if t in ('SNAS','BBUS'):
            dt0='2024-11' if t=='SNAS' else '2025-12'
            print('CHECK consolidation',t,dt0,points.get(dt0),diffs.get(dt0))
        histories[t]=points
        return t,summary
    except urllib.error.HTTPError as e:
        return t,{'error':'Fewer than 12 completed months' if e.code==422 else 'Feed unavailable · '+str(e.code)}
    except Exception as e:
        return t,{'error':str(e)[:65] or 'Unexpected response'}
links=list(dict.fromkeys(urljoin(ASX,a['href']) for a in BeautifulSoup(fetch(ASX),'html.parser').select('a[href]') if '.xlsx' in a['href'].lower() and 'products' in a['href'].lower() and urljoin(ASX,a['href']).startswith('https://www.asx.com.au/')))
print('COVER workbooks',len(links))
asx,urls,asx_prices={},{},{}
with ThreadPoolExecutor(2) as pool:
    for result in pool.map(get_asx,links):
        if result:
            date,batch,url,px=result
            if date in asx:
                if asx[date]!=batch:raise ValueError('Conflicting ASX workbooks for '+date)
                continue
            asx[date]=batch
            urls[date]=url
            asx_prices[date]=px
print('COVER ASX',len(asx),sorted(asx))
print('ASX price checks',len([d for d in asx_prices.values() if d]),asx_prices.get('2026-10',{}).get('A200'))
assert len([d for d in asx_prices.values() if len(d)>100])>=min(24,len(asx)), 'Missing ASX last-price columns'
if asx_prices.get('2026-10'):assert abs(asx_prices['2026-10']['A200']-148.76)<1e-7
assert len(asx)>=93
funds=[f['ticker'] for f in universe['funds'] if re.fullmatch('[A-Z0-9]{2,6}',f['ticker'])]
with ThreadPoolExecutor(3) as pool:
    au=dict(x for x in pool.map(get_au,funds) if x)
print('COVER AU',len(au),sum('end' in row for row in au.values()),sum(len(row.get('asx',{})) for row in au.values()))
print('CHECK A200',str(au.get('A200'))[:410])
assert sum('end' in row for row in au.values())>300
assert len(au)==len(funds)==len(directory)
for symbol in ['A200','VGS','EXUS','G200','SNAS','BBUS']:assert au[symbol].get('asx'),symbol
reviewed=[(t,d,x) for t,a in au.items() for d,x in a.get('payments',{}).items()]
print('SUMMARY payments',len(reviewed),sum(x['corrected'] for t,d,x in reviewed),'recalculated')
for t,d,x in sorted(reviewed):
    if x['corrected'] or t=='MAET':print('CASH',t,d,x['original'],x['value'],x.get('beforeGap'),x.get('afterGap'))
for d in ['2025-06','2026-06']:
    if d in asx and 'MAET' in asx[d]:assert abs(au['MAET']['asx'][d])<=.01,au['MAET'].get('payments')
assert len(reviewed)>=450
assert all(au[t].get('end') for t in ('MAET','MKAX','XALG','XASG','NNWH','LPGD','FUTR','LNAS'))
for t,m in [('FUTR','2025-06'),('FUTR','2025-07'),('FUTR','2026-06'),('FUTR','2026-07'),('MAET','2025-07'),('MAET','2026-07'),('LNAS','2026-07')]:
    if m in asx and t in asx[m]:assert abs(au[t]['asx'][m])<=.01,(t,m,'Changed independent exchange comparison')
# Issuer check points are performance facts (NAV total return in USD).
anchors=[
 ('UPRO','2025-12',12,32.04,'https://www.proshares.com/globalassets/proshares/fact-sheet/prosharesfactsheetupro.pdf'),
 ('SOXL','2026-03',12,203.60,'https://www.direxion.com/uploads/SOXL-SOXS-Fact-Sheet.pdf'),
 ('TECL','2025-09',12,42.81,'https://www.direxion.com/uploads/TECL-TECS-Fact-Sheet.pdf')]
refs={}
def record(t,end,n,ref,url,label='Issuer NAV',precision=.005):
    series=us['history'][t]
    months=[ym(k) for k in range(key(end)-n+1,key(end)+1)]
    if not all(m in series for m in months):return
    gap=compound([series[m][2] for m in months])-ref
    refs.setdefault(t,[]).append(dict(end=end,months=n,gap=round(gap,7),basis=label,margin=precision,url=url))
for item in anchors:record(*item)
def inspect_direx(pair):
    url='https://www.direxion.com/uploads/'+pair+'-Fact-Sheet.pdf'
    try:
        pdf=fitz.open(stream=fetch(url),filetype='pdf')
        txt=' '.join(pdf[0].get_text().split()).replace('−','-')
        d=dt.datetime.strptime(re.search(r'Performance \(As of (\d+/\d+/\d+)\)',txt,re.I)[1],'%m/%d/%Y')
        for t in pair.split('-'):
            p=re.search(r'\b'+t+r' NAV (-?[\d,.]+) (-?[\d,.]+) (-?[\d,.]+) (-?[\d,.]+)',txt)
            if p is None:continue
            m,q,y,a=[float(x.replace(',','')) for x in p.groups()]
            for length,value in [(1,m),(3,q),(12,a)]:record(t,d.strftime('%Y-%m'),length,value,url)
            # Undo the final quarter from rounded YTD values with rounding bounds.
            if d.month>3 and q>-99:
                f=lambda v,w:100*((100+v)/(100+w)-1)
                e=max(f(y+.005,q-.005)-f(y,q),f(y,q)-f(y-.005,q+.005))
                record(t,ym(key(d.strftime('%Y-%m'))-3),d.month-3,f(y,q),url,'Issuer NAV from YTD and quarter',round(e+.000001,6))
    except Exception as e:print('WARN issuer',pair,str(e)[:70])
for p in ['SOXL-SOXS','TECL-TECS','SPXL-SPXS','TNA-TZA','FAS-FAZ','TMF-TMV']:inspect_direx(p)
# Compare SEC to issuer NAV changes. A price change excludes cash distributions.
def us_date(x):return dt.datetime.strptime(x,'%m/%d/%Y').date().isoformat()
def csvfile(u):return list(csv.DictReader(io.StringIO(fetch(u).decode('utf-8-sig'))))
splits={}
try:
    for x in csvfile(PRO+'etf_splits.csv'):
        if x['Symbol'] in us['history']:
            splits.setdefault(x['Symbol'],{})[us_date(x['Date of Split'])]=float(x['Ratio'])**(-1 if x['Split Type'].lower()=='reverse' else 1)
except Exception as e:print('WARN split',e)
pro={}
for t in 'UPRO SSO SH SDS SPXU TQQQ QLD PSQ QID SQQQ TBT UBT'.split():
    try:
        rows=csvfile(PRO+'ByFund/'+t+'-historical_nav.csv')
        prices={us_date(x['Date']):float(x['NAV']) for x in rows if x['Ticker']==t}
        dates=sorted(prices)
        closes={d[:7]:prices[d] for d in dates}
        gaps={}
        eventChecks={}
        for m,row in us['history'][t].items():
            prev=ym(key(m)-1)
            if m not in closes or prev not in closes:continue
            ratio=closes[m]/closes[prev]
            for d,f in splits.get(t,{}).items():
                if d[:7]!=m or d not in prices:continue
                change=prices[d]/prices[dates[dates.index(d)-1]]
                if abs(math.log(change*f))<abs(math.log(change)):
                    ratio*=f
                    eventChecks[m]='Applied issuer split'
                else:eventChecks[m]='Split already reflected'
            gaps[m]=round(row[2]-(ratio-1)*100,6)
        pro[t]={'navGap':gaps,'split':eventChecks}
    except Exception as e:print('WARN NAV',t,str(e)[:80])
print('COVER NAV',len(pro),'issuer reports',len(refs))
report=dict(asOf=today.isoformat(),usSource={t:digest({d:r[2] for d,r in series.items()}) for t,series in us['history'].items()},asxLinks=urls,au=au,issuer=refs,nav=pro,usDates={t:max(series) for t,series in us['history'].items()})
print('SUMMARY sources',len(au),len(refs),len(pro))
assert len(pro)>=8 and len(refs)>=3
if dest.exists():
    old=json.loads(dest.read_text())
    assert len(asx)>=len(old['asxLinks'])*.85
    assert sum('end' in x for x in au.values())>=sum('end' in x for x in old['au'].values())*.90
from etf_pairs import sweep
def compare_inputs(histories,asx,au):
    """Measure source sensitivity without filling missing dates or changing a live input."""
    import itertools
    from etf_pairs import latest
    series={t:{d:v/100 for d,v in points.items() if t in asx.get(d,{})} for t,points in histories.items()}
    result=dict(eligible=0,defined=0,different=0,large=0,unstableCorrelation=0,unchanged=0,examples=[])
    def best(x,y):
        n=len(x)
        mx,my=math.fsum(x)/n,math.fsum(y)/n
        xx=math.fsum((v-mx)**2 for v in x)*12/(n-1)
        yy=math.fsum((v-my)**2 for v in y)*12/(n-1)
        xy=math.fsum((v-mx)*(w-my) for v,w in zip(x,y))*12/(n-1)
        if min(xx,yy)<1e-16:return None
        def score(i):
            w=i/100
            s=math.sqrt(max(0,w*w*xx+2*w*(1-w)*xy+(1-w)**2*yy))
            return (12*(w*mx+(1-w)*my)-.03)/s if s>1e-10 else -math.inf
        rates=list(map(score,range(101)))
        peak=max(rates)
        if not math.isfinite(peak):return None
        winners=[i for i,r in enumerate(rates) if peak-r<1e-10]
        if len(winners)!=1:return None
        return dict(rho=round(xy/math.sqrt(xx*yy),8),firstPct=winners[0],sharpe=round(peak,8))
    for t,u in itertools.combinations(sorted(series),2):
        days=latest(series[t],series[u])
        if len(days)<12:continue
        result['eligible']+=1
        feed=best(*[[series[k][d] for d in days] for k in [t,u]])
        reference=best(*[[asx[d][k]/100 for d in days] for k in [t,u]])
        if not feed or not reference:continue
        result['defined']+=1
        delta=abs(feed['firstPct']-reference['firstPct'])
        result['different']+=int(delta>0)
        result['unchanged']+=int(delta==0)
        result['large']+=int(delta>=5)
        result['unstableCorrelation']+=int(abs(feed['rho']-reference['rho'])>=.05)
        if (t,u) in [('A200','VGS'),('EXUS','G200'),('DAVA','G200'),('DGSM','DGVA')]:
            result['examples'].append(dict(pair=[t,u],start=days[0],end=days[-1],n=len(days),feed=feed,asx=reference))
    assert result['defined']==result['different']+result['unchanged']
    assert result['defined']>10000 and result['large']<=result['different']
    print('SENSITIVITY',result)
    return result

report['paymentDate']=payments['asOf']
report['revision']=payments['revision']
report['workbooks']=len(links)
report['monthlyReview']={}
for month in sorted(asx):
    gaps=[abs(r['asx'][month]) for r in au.values() if month in r.get('asx',{})]
    count=len(gaps)
    report['monthlyReview'][month]=dict(number=count,flags=sum(g>.01 for g in gaps),large=sum(g>5 for g in gaps),close=sum(month in r.get('closeGaps',[]) for r in au.values()))
report['sensitivity']=compare_inputs(histories,asx,au)
short_window={m:x for m,x in asx.items() if '2024-10'<=m<='2026-11'}
if len(short_window)==26 and len(asx)>26:
    report['comparisonWindow']=compare_inputs(histories,short_window,au)
report['pairs']=sweep(histories,us['history'])
flags=[(t,m,g) for t,r in au.items() for m,g in r.get('asx',{}).items() if abs(g)>.01]
edits=[(t,m,x) for t,m,x in reviewed if x['corrected']]
checked=[x for t,m,x in edits if 'afterGap' in x]
print('IMPACT',dict(edited=len(edits),funds=len(set(t for t,m,x in edits)),cash=sum(any(y['change'] in ['insert','remove','replace'] for y in x['findings']) for t,m,x in edits),checked=len(checked),resolved=sum(abs(x['beforeGap'])>.01>=abs(x['afterGap']) for x in checked),new=sum(abs(x['beforeGap'])<=.01<abs(x['afterGap']) for x in checked)))
print('UNRESOLVED',len(flags),'large',sum(abs(g)>5 for t,m,g in flags),'close differences',sum(len(x.get('closeGaps',[])) for x in au.values()),'recent flags',sum('2024-10'<=m<='2026-11' for t,m,g in flags))
print('LARGE',[v for v in flags if abs(v[2])>5])
for t in ('MAET','FUTR','A200','VGS','EXUS','G200'):
    print('REVIEW',t,len(au[t]['asx']),[m for m in au[t]['asx'] if abs(au[t]['asx'][m])>.01])
dest.write_text(json.dumps(report,sort_keys=True,separators=(',',':'))+'\n')
