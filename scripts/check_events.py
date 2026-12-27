"""Second-pass diagnostics for the explorer, never replacements for the source data."""
import datetime as dt,math,io,urllib.request,csv,calendar,time,json,re,collections
from pathlib import Path
from zoneinfo import ZoneInfo
import fitz
def fetch(url):
    time.sleep(.6)
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'ScienceOfEBI ETF research (github.com/michaelshares123/scienceofebi)'}),timeout=25) as res:
        return res.read()
def mkey(d):
    return 12*int(d[:4])+int(d[5:7])-1
def month(k):
    return f'{k//12:04}-{k%12+1:02}'
def date(x):
    return dt.datetime.fromtimestamp(x,ZoneInfo('America/New_York')).date().isoformat()
def usdate(x):
    return dt.datetime.strptime(x,'%m/%d/%Y').date().isoformat()
def csvfile(url):
    return csv.DictReader(io.StringIO(fetch(url).decode('utf-8-sig')))
def maximum(x):
    return max([abs(v) for v in x],default=None)
def previous(d):
    return month(mkey(d)-1)
def check_usa(t,h,issuer):
    src='https://query1.finance.yahoo.com/v8/finance/chart/'+t+'?range=10y&interval=1d&includeAdjustedClose=true&events=div%2Csplits%2CcapitalGains'
    r=json.loads(fetch(src))['chart']['result'][0]
    assert r['meta']['symbol']==t and r['meta']['currency']=='USD'
    daily={date(ts):(a,p) for ts,a,p in zip(r['timestamp'],r['indicators']['adjclose'][0]['adjclose'],r['indicators']['quote'][0]['close'],strict=True) if a and p and a>0 and p>0}
    ends={k[:7]:k for k in sorted(daily)}
    cash=collections.defaultdict(float)
    splits={}
    for kind in ('dividends','capitalGains','splits'):
        for event in r.get('events',{}).get(kind,{}).values():
            day=date(event['date'])
            if kind=='splits':
                splits[day]=event['numerator']/event['denominator']
            else:cash[day]+=float(event['amount'])
    nav={}
    if issuer:
        for row in csvfile('https://accounts.profunds.com/etfdata/ByFund/'+t+'-historical_nav.csv'):
            if row['Ticker']==t:nav[usdate(row['Date'])]=float(row['NAV'])
    navends={d[:7]:d for d in sorted(nav)}
    out={}
    for m,rec in sorted(h.items()):
        prev=previous(m)
        if m not in ends or prev not in ends:continue
        last,first=ends[m],ends[prev]
        if any(calendar.monthrange(int(d[:4]),int(d[5:7]))[1]-int(d[-2:])>4 for d in (first,last)):continue
        # The provider publishes split-adjusted close, distributions and adjusted close.
        cashdays=[d for d in cash if d[:7]==m]
        splitdays=[d for d in splits if d[:7]==m]
        z=daily[last][0]/daily[first][0]
        x={'marketGap':round(rec[2]-(z-1)*100,5)}
        if cashdays:x['cash']=sorted(cashdays)
        if splitdays:x['splits']={d:splits[d] for d in splitdays}
        if all(d in daily for d in cashdays):
            y=daily[last][1]/daily[first][1]*math.prod(1+cash[d]/daily[d][1] for d in cashdays)
            x['rebuildGap']=round(100*(z-y),5)
        # Reject calendars which do not share actual end dates.
        if navends.get(m)==last and navends.get(prev)==first and all(d in nav for d in cashdays):
            # Both data providers must use a consistent split basis for cash and NAV.
            if (m in issuer['split'])!=bool(splitdays) or issuer['split'].get(m)=='Applied issuer split':
                x['review']='Conflicting split treatment'
            elif abs((nav[last]/nav[first]-1)*100+issuer['navGap'].get(m,1e4)-rec[2])<.0001:
                z0=nav[last]/nav[first]*math.prod(1+cash[d]/nav[d] for d in cashdays)
                x['navGap']=round(rec[2]-100*(z0-1),6)
        out[m]=x
    if not out:raise ValueError('No shared periods')
    return out
def cboe(d,universe):
    url='https://cdn.cboe.com/resources/au/reports/funds_monthly/Monthly-Funds-Report-'+d+'.pdf'
    pdf=fitz.open(stream=fetch(url),filetype='pdf')
    # Reconstruct printed rows by horizontal baseline, not text extraction order.
    values={}
    for page in pdf:
        lines=collections.defaultdict(list)
        for w in page.get_text('words'):
            lines[round(w[1])].append(w)
        for words in lines.values():
            words.sort(key=lambda w:w[0])
            parts=[w[4] for w in words]
            t=parts[0]
            if t not in universe or not any(x in parts for x in ('ASX','CXA')):continue
            # Older editions printed three or four return horizons, with the spread
            # before the price columns. Newer editions put the spread just before 1M.
            count=0
            for x in reversed(parts):
                if not re.fullmatch(r'-?\d+(?:\.\d+)?%',x):break
                count+=1
            if len(parts)<12 or count not in (3,4,5):continue
            if (d>='2026-07')!=(count==5):continue
            v=float(parts[-min(4,count)][:-1])
            if t in values and values[t]!=v:raise ValueError('Duplicate fund')
            if v and d>universe[t]['listingDate'][:7]:values[t]=v
    # July 2025 prints placeholder zeros for A200. Do not use that cell or
    # discard the whole report if the VGS reference and other rows are valid.
    if len(values)<150 or ('A200' not in values and d!='2025-07') or 'VGS' not in values:raise ValueError('No comparable Cboe table')
    if d=='2025-07':assert values['VGS']==3.84
    if d=='2026-06':assert values['VGS']==3.06
    if d=='2025-03':assert values['VGS']==-4.86
    return url,values
root=Path('data')
base=json.loads((root/'etf-checks.json').read_text())
us=json.loads((root/'us-returns.json').read_text())
directory=json.loads((root/'etf-universe.json').read_text())
funds={x['ticker']:x for x in directory['funds']}
reports={}
for t,h in us['history'].items():
    try:
        import hashlib
        token='|'.join(m+'='+format(v[2],'.4f') for m,v in sorted(h.items()))
        assert hashlib.sha256(token.encode()).hexdigest()==base['usSource'][t]
        o=check_usa(t,h,base['nav'].get(t))
        reports[t]=o
        print('CHECK US',t,len(o),sum('cash' in x for x in o.values()),sum('splits' in x for x in o.values()),maximum([x['navGap'] for x in o.values() if 'navGap' in x]))
    except Exception as e:
        print('WARN US',t,str(e)[:90])
# Compare issuer performance in the US with distribution and split-adjusted market histories.
# For Australia, compare the exchange reports to each other independently of the vendor.
from openpyxl import load_workbook
cboelinks,exchanges={},{}
for m,u in sorted(base['asxLinks'].items(),reverse=True):
    try:
        url,cv=cboe(m,funds)
        if m==directory['asOf']:
            mismatch=[t for t,v in cv.items() if v!=funds[t]['return1mPct']]
            assert not mismatch, mismatch[:3]
        book=load_workbook(io.BytesIO(fetch(u)),read_only=True,data_only=True)
        col=None
        pairs={}
        for row in book['Spotlight ETP List'].values:
            if col is None:
                col=next((i for i,v in enumerate(row) if ' '.join(str(v).lower().split())=='1 month total return'),None)
                continue
            t=str(row[1]).strip(' ^*#')
            if t in cv and isinstance(row[col],(int,float)):pairs[t]=round(cv[t]-100*row[col],5)
        book.close()
        if len(pairs)<100:raise ValueError('Too few shared codes')
        cboelinks[m]=url
        for t,g in pairs.items():exchanges.setdefault(t,{})[m]=g
        print('CHECK exchange',m,len(pairs),sum(abs(v)>.01 for v in pairs.values()))
    except Exception as e:
        print('WARN exchange',m,str(e)[:80])
print('SUMMARY',len(reports),'US funds',len(cboelinks),'exchange reports')
if not reports and not exchanges:raise ValueError('No new independent comparisons')
path=root/'etf-events.json'
if path.exists():
    prior=json.loads(path.read_text())
    assert len(reports)>=.9*len(prior.get('us',{})) and len(cboelinks)>=.85*len(prior.get('links',{}))
result=dict(asOf=dt.date.today().isoformat(),parent=base['asOf'],usSource=base['usSource'],us=reports,links=cboelinks,exchanges=exchanges)
path.write_text(json.dumps(result,sort_keys=True,separators=(',',':'),allow_nan=False)+'\n')
