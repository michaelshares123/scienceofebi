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
def rounding_range(t,nav,first,last,cash,cashdays,reported):
    # A sensitivity check, conditional on precision in original share units.
    # Hold distributions fixed. Use a wider interval only where the value
    # converts exactly to original cents. Do not count a fit as verification.
    def bounds(d):
        scale=1/math.prod(f for k,f in issuer_splits[t].items() if k>d)
        original=nav[d]/scale
        half=0.
        for places in [2,4]:
            if abs(original-round(original,places))<1e-8:
                half=.5*scale*10**(-places)
                break
        return (nav[d]-half,nav[d]+half)
    def edge(i):
        z=bounds(last)[i]/bounds(first)[1-i]
        for d in cashdays:z*=1+cash[d]/bounds(d)[1-i]
        return (z-1)*100
    lo,hi=edge(0),edge(1)
    return dict(low=round(lo,7),high=round(hi,7),filed=reported,fits=lo<=reported<=hi)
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
                if m.startswith('2019-') and abs(x['navGap'])>.01 and not splitdays and last not in cashdays:
                    x['rounding']=rounding_range(t,nav,first,last,cash,cashdays,rec[2])
                    print('RANGE',t,m,x['rounding'])
        out[m]=x
    if not out:raise ValueError('No shared periods')
    return out
def cboe(d,universe):
    root='https://cdn.cboe.com/resources/au/reports/funds_monthly/'
    templates=['Monthly-Funds-Report-'] if d>='2024-10' else ['MonthlyFunds_','MonthlyFunds-','Monthly-Funds-Report-']
    if d=='2023-12':templates=['MonthlyFunds-']
    for prefix in templates:
        url=root+prefix+d+'.pdf'
        try:
            raw=fetch(url)
            if raw.startswith(b'%PDF-'):break
        except urllib.error.HTTPError as e:
            if e.code not in [403,404]:raise
    else:raise ValueError('Missing monthly report')
    pdf=fitz.open(stream=raw,filetype='pdf')
    heading=' '.join(pdf[0].get_text().split()).lower()
    if d<'2024-10':
        expected=dt.datetime.strptime(d,'%Y-%m')
        assert expected.strftime('%B').lower() in heading and str(expected.year) in heading, 'Unrecognised report period'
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
                if x not in ('-','–','—') and not re.fullmatch(r'-?\d+(?:\.\d+)?%',x):break
                count+=1
            if len(parts)<12 or count not in (3,4,5):continue
            if (d>='2026-07')!=(count==5):continue
            cell=parts[-min(4,count)]
            if not cell.endswith('%'):continue
            v=float(cell[:-1])
            if t in values and values[t]!=v:raise ValueError('Duplicate fund')
            if v and d>universe[t]['listingDate'][:7]:values[t]=v
    # July 2025 prints placeholder zeros for A200. Do not use that cell or
    # discard the whole report if the VGS reference and other rows are valid.
    if len(values)<150 or ('A200' not in values and d!='2025-07') or 'VGS' not in values:raise ValueError('No comparable Cboe table')
    if d=='2025-07':assert values['VGS']==3.84
    if d=='2026-06':assert values['VGS']==3.06
    if d=='2025-03':assert values['VGS']==-4.86
    if d=='2023-12':assert values['A200']==7.31
    return url,values
root=Path('data')
base=json.loads((root/'etf-checks.json').read_text())
us=json.loads((root/'us-returns.json').read_text())
directory=json.loads((root/'etf-universe.json').read_text())
funds={x['ticker']:x for x in directory['funds']}
reports={}
issuer_splits=collections.defaultdict(dict)
for x in csvfile('https://accounts.profunds.com/etfdata/etf_splits.csv'):
    if x['Symbol'] in base['nav']:
        issuer_splits[x['Symbol']][usdate(x['Date of Split'])]=float(x['Ratio'])**(-1 if x['Split Type'].lower()=='reverse' else 1)
assert len(issuer_splits)>=8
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
# ProShares distribution tables, reviewed by selecting the specified calendar
# years on 28 Dec 2026. Amounts are displayed in the issuer's units. Use the
# payment dates only. Never apply cash on an unverified split basis.
calendar_checks={
    'SH':('2022-09-21','2022-12-22',.203924),
    'QLD':('2023-09-20','2023-12-20',.039111),
}
# Check the complete calendar year before considering any change to a rebuild.
annual={}
for t,year,ref,url in [
    ('SH',2022,17.98,'https://www.sec.gov/Archives/edgar/data/1174610/000168386323006682/f36293d1.htm'),
    ('QLD',2023,117.08,'https://www.sec.gov/Archives/edgar/data/1174610/000168386324005628/f39474d1.htm')]:
    periods=[f'{year}-{i:02}' for i in range(1,13)]
    history=us['history'][t]
    assert all(m in history for m in periods)
    def compound(z):return round(100*(math.prod(1+v/100 for v in z)-1),6)
    filed=compound([history[m][2] for m in periods])
    rebuilt=None
    if all('navGap' in reports.get(t,{}).get(m,{}) for m in periods):
        rebuilt=compound([history[m][2]-reports[t][m]['navGap'] for m in periods])
    annual[t]=dict(year=year,published=ref,filed=filed,rebuilt=rebuilt,agrees=abs(filed-ref)<=.005,url=url)
    vendor,december,amount=calendar_checks[t]
    m=vendor[:7]
    row=reports.get(t,{}).get(m,{})
    if rebuilt is not None and row.get('cash')==[vendor] and not row.get('splits'):
        site='https://www.proshares.com/our-etfs/leveraged-and-inverse/'+t.lower()
        dates=sorted(d for k in periods for d in reports[t][k].get('cash',[]))
        price_gap=base['nav'][t]['navGap'].get(m)
        if dates==[vendor,december] and price_gap is not None and abs(price_gap)<=.01:
            checked=compound([history[k][2]-(price_gap if k==m else reports[t][k]['navGap']) for k in periods])
            # Keep both gaps. Change only the cash adjustment in the secondary
            # NAV check, and only if both annual returns agree at published precision.
            if annual[t]['agrees'] and abs(checked-ref)<=.005:
                row.update(vendorNavGap=row['navGap'],navGap=price_gap,
                    calendar=dict(reviewed='2026-12-28',url=site,excluded=vendor,listed=december,amount=amount))
                annual[t].update(calendarRebuilt=checked,month=m,calendar=row['calendar'])
                print('CALENDAR',t,m,row)
    print('ANNUAL',t,annual[t])
# Compare issuer performance in the US with distribution and split-adjusted market histories.
# For Australia, compare the exchange reports to each other independently of the vendor.
from openpyxl import load_workbook
cboelinks,exchanges,sourcebooks={},{},{}
books=base['asxLinks'].copy()
# Source reports are independent of feed returns. Read historical links directly,
# retaining only comparisons for precisely the same ASX workbook editions.
from urllib.parse import urljoin
directory_url='https://www.asx.com.au/issuers/investment-products/asx-investment-products-monthly-report'
try:
    page=fetch(directory_url).decode('utf-8')
    for path in re.findall(r'href="([^"]+\.xlsx)"',page):
        url=urljoin(directory_url,path)
        found=re.search(r'products-([a-z]+)-(20\d\d)',url.lower())
        if not (found and url.startswith('https://www.asx.com.au/')):continue
        m=dt.datetime.strptime(found[1][:3]+found[2],'%b%Y').strftime('%Y-%m')
        if '2023-01'<=m<min(base['asxLinks']):books.setdefault(m,url)
except Exception as e:print('WARN older listings',str(e)[:80])
for m,u in sorted(books.items(),reverse=True):
    if m<'2023-01':continue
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
                code=next((i for i,v in enumerate(row) if ''.join(str(v).lower().split()) in ('asxcode','code','asxticker','ticker')),1 if m>='2024-02' else 0)
                continue
            t=str(row[code]).strip(' ^*#')
            if t in cv and isinstance(row[col],(int,float)):pairs[t]=round(cv[t]-100*row[col],5)
        book.close()
        if len(pairs)<100:raise ValueError('Too few shared codes')
        cboelinks[m]=url
        sourcebooks[m]=u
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
result=dict(asOf=dt.datetime.now(ZoneInfo('Australia/Adelaide')).date().isoformat(),parent=base['asOf'],usSource=base['usSource'],annual=annual,us=reports,links=cboelinks,exchanges=exchanges,sourcebooks=sourcebooks)
path.write_text(json.dumps(result,sort_keys=True,separators=(',',':'),allow_nan=False)+'\n')
