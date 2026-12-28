"""Inspect the inputs behind exceptional differences, without changing returns."""
import math,json,csv,io,urllib.request,datetime as dt,time,re
from zoneinfo import ZoneInfo
from pathlib import Path
from bs4 import BeautifulSoup
def fetch(url):
    time.sleep(.6)
    req=urllib.request.Request(url,headers={'User-Agent':'ScienceOfEBI ETF research (github.com/michaelshares123/scienceofebi)'})
    with urllib.request.urlopen(req,timeout=30) as fh:return fh.read()
def y(t):
    r=json.loads(fetch('https://query1.finance.yahoo.com/v8/finance/chart/'+t+'?range=10y&interval=1d&includeAdjustedClose=true&events=div%2Csplits%2CcapitalGains'))['chart']['result'][0]
    assert r['meta']['symbol']==t
    timez=ZoneInfo(r['meta']['exchangeTimezoneName'])
    day=lambda epoch:dt.datetime.fromtimestamp(epoch,timez).date().isoformat()
    series={day(ts):(p,a) for ts,p,a in zip(r['timestamp'],r['indicators']['quote'][0]['close'],r['indicators']['adjclose'][0]['adjclose']) if p and a}
    cash={day(e['date']):e['amount'] for kind in ['dividends','capitalGains'] for e in r.get('events',{}).get(kind,{}).values()}
    return series,cash
def asdate(s):
    return dt.datetime.strptime(s,'%m/%d/%Y').date().isoformat()
if __name__=='__main__':
    root=Path('data')
    us=json.loads((root/'us-returns.json').read_text())['history']
    base=json.loads((root/'etf-checks.json').read_text())
    events=json.loads((root/'etf-events.json').read_text())
    import openpyxl
    import sys
    if '--coverage' in sys.argv:
        import fitz,collections
        directory=json.loads((root/'etf-universe.json').read_text())
        names={r['ticker']:r for r in directory['funds']}
        absent={t for t,x in base['au'].items() if '503' in x.get('error','')}
        returns=collections.defaultdict(dict)
        for t in ['EXUS','G200']:
            url=base['au'][t]['other'][-1]['url']
            try:
                soup=BeautifulSoup(fetch(url),'html.parser')
                print('ISSUER',t,url)
                for a in soup.select('a[href]'):
                    if re.search(r'\.csv|\.xlsx|NAV history|unit prices|\.xls|historical',a['href']+a.get_text(),re.I):print('LINK',a['href'].split('?')[0][:175])
                for table in soup.select('table'):
                    if 'Distribution Unit' in table.get_text():print('PAY',t,' '.join(table.stripped_strings)[:350])
            except Exception as exc:print('WARN issuer',t,str(exc)[:90])
        from etf_reports import parse_prices,period
        months=period(directory['asOf'])
        for m in ['2024-08']+months:
            urls=[events['links'][m]] if m in events['links'] else ['https://cdn.cboe.com/resources/au/reports/funds_monthly/'+style+m+'.pdf' for style in ['MonthlyFunds_','MonthlyFunds-','Monthly-Funds-Report-']]
            for u in urls:
                try:pdf=fitz.open(stream=fetch(u),filetype='pdf');break
                except Exception:pass
            else:print('SKIP',m);continue
            heading=' '.join(pdf[0].get_text().split())
            verbose=m in ('2023-11','2024-01','2024-08','2024-09','2024-10','2025-07','2026-06','2026-07','2026-11')
            if verbose:print('HEADING',m,heading[:105])
            official=parse_prices(pdf,m,names)
            seen=set()
            for page in pdf:
                rows=collections.defaultdict(list)
                for w in page.get_text('words'):rows[round(w[1])].append(w)
                for line in rows.values():
                    line.sort(key=lambda w:w[0])
                    v=[w[4] for w in line]
                    t=v[0]
                    if t not in names or not set(v).intersection({'ASX','CXA'}):continue
                    if verbose and t in ('G200','A200','PMGOLD','AEAE','ETPMPD'):
                        print('ROW',m,t,[(round((w[0]+w[2])/2),w[4]) for w in line[-9:]])
                    if t in seen:print('REPEAT',m,t)
                    seen.add(t)
                    count=3 if '2026-04'<=m<='2026-06' else 4
                    if len(v)<12 or not v[-count].endswith('%'):continue
                    try:r=float(v[-count][:-1])
                    except ValueError:continue
                    if t in absent or t in ('A200','VGS','EXUS','G200'):
                        if t in official:assert r==official[t],(m,t,r,official[t])
                        if r and t in official:returns[t][m]=r
                        if r and t not in official:print('UNREAD',t,m,r)
            print('COVERAGE',m,len(seen))
            pdf.close()
        dates=months
        for t in sorted(absent|{'EXUS','G200','A200','VGS'}):
            z=returns[t]
            missing=[m for m in dates if not z.get(m)]
            actual=None if missing else round(100*(math.prod(1+z[m]/100 for m in dates)-1),4)
            print('ANNUAL',t,len(z),names[t]['return1yPct'],actual,missing)
            if t in ('G200','EXUS'):print('FOCUS',t,[z.get(m) for m in dates])
        # Inspect only discrepancies for the two-fund example.
        for t in ('EXUS','G200'):
            series,cash=y(t+'.AX')
            for m in months:
                rec=base['au'][t]
                if abs(rec['asx'].get(m,0))<=.01:continue
                b=max(d for d in series if d[:7]<m);e=max(d for d in series if d.startswith(m))
                paid=[(d,v,series.get(d,[None])[0]) for d,v in cash.items() if d.startswith(m)]
                print('REVIEW',t,m,b,round(series[b][0],5),e,round(series[e][0],5),paid,rec['asx'][m],returns[t].get(m))
        sys.exit()
    if '--layouts' in sys.argv:
        from urllib.parse import urljoin
        directory='https://www.asx.com.au/issuers/investment-products/asx-investment-products-monthly-report'
        links=[urljoin(directory,a['href']) for a in BeautifulSoup(fetch(directory),'html.parser').select('a[href]') if '.xlsx' in a['href'].lower() and 'products' in a['href'].lower() and urljoin(directory,a['href']).startswith('https://www.asx.com.au/')]
        old=set(base['asxLinks'].values())
        missing=[u for u in links if u not in old]
        print('MISSING', [u.split('/')[-1] for u in missing])
        for url in dict.fromkeys(missing+[base['asxLinks'][m] for m in ['2017-01','2017-02','2021-05','2021-08','2024-06']]):
            try:
                name=url.split('/')[-1]
                book=openpyxl.load_workbook(io.BytesIO(fetch(url)),read_only=True,data_only=True)
                print('LAYOUT',name,book.sheetnames[:6])
                sheet=next((x for x in book if 'etp' in x.title.lower() and 'list' in x.title.lower()),book.worksheets[0])
                for i,row in enumerate(sheet.values):
                    if i<9 and any(row):print('DATE',name,i,[str(v)[:43] for v in row if v is not None][:4])
                    if i<20 and any('return' in str(x).lower() for x in row):print('CODE',name,[(j,str(v)[:32]) for j,v in enumerate(row) if v and (j<=2 or 'return' in str(v).lower() or 'last' in str(v).lower())][:9])
                    if any(x in ('VGS','A200','MAET') for x in row):print('SAMPLE',name,row[:2],[(j,round(v,7)) for j,v in enumerate(row) if isinstance(v,(int,float)) and j>14][:10])
                book.close()
            except Exception as exc:print('FORMAT',name,str(exc)[:100])
        focus=['MAET','VGS','BBOZ','GPEQ','MCGG','OZF','QAU','VNGS','XALG','BAOR','SSO','GEAR']
        for t in dict.fromkeys(focus+[t for t,x in base['au'].items() if any(d>'2017-01' and abs(v)>5 for d,v in x.get('asx',{}).items())]):
            try:
                prices,amounts=y(t+'.AX')
                outliers={d for d,v in base['au'][t].get('asx',{}).items() if abs(v)>5}
                if t=='MAET':outliers.add('2024-06')
                if t in ('MAET','VGS','MCGG','XALG'):
                    print('CASHDATES',t,sorted(amounts.items()))
                for m in sorted(outliers):
                    end=max(d for d in prices if d.startswith(m))
                    start=max(d for d in prices if d[:7]<m)
                    print('EXTREME',t,m,start,end,prices[start],prices[end],[(d,v) for d,v in amounts.items() if d.startswith(m)])
            except Exception as exc:print('FORMAT',t,str(exc)[:100])
        sys.exit()
    for d in ['2026-10','2025-06']:
        b=openpyxl.load_workbook(io.BytesIO(fetch(base['asxLinks'][d])),read_only=True,data_only=True)
        print('SHEETS',d,b.sheetnames)
        for i,row in enumerate(b['Spotlight ETP List'].values):
            if i<6 or row[1] in ('A200','G200','MAET'):
                print('FIELDS',i,[(n,str(v)[:46]) for n,v in enumerate(row) if v is not None][:36])
            if i>1000:break
    for t in base['nav']:
        gaps=[m for m,x in events['us'][t].items() if abs(x.get('navGap',0))>.01]
        if not gaps:continue
        try:
            series,cash=y(t)
            rows=csv.DictReader(io.StringIO(fetch('https://accounts.profunds.com/etfdata/ByFund/'+t+'-historical_nav.csv').decode('utf-8-sig')))
            rows=list(rows)
            targets={'QLD':'2023-09-20','SH':'2022-09-21','TBT':'2019-09-25','UPRO':'2019-11-29'}
            if t in targets:
                for r in rows:
                    if asdate(r['Date'])==targets[t]:print("NAVEX",t,r)
            nav={asdate(row['Date']):float(row['NAV']) for row in rows if row['Ticker']==t}
            for m in gaps:
                start=max(d for d in nav if d[:7]<m)
                end=max(d for d in nav if d.startswith(m))
                inc=[(d,v,nav[d]) for d,v in cash.items() if d.startswith(m)]
                filing=us[t][m][2]
                print('US',t,m,'nav',nav[start],nav[end],'cash',inc,'filed',filing,'nav price move',round(100*(nav[end]/nav[start]-1),6),'implied cash',round(((1+filing/100)*nav[start]/nav[end]-1)*(inc[0][2] if inc else nav[end]),6))
        except Exception as exc:print('WARN',t,exc)
    for t in ['A200','G200','EXUS','VGS','DAVA','DGVA','MAET','MCCL','FUTR','LNAS','ASAO']:
        try:
            series,cash=y(t+'.AX')
            for m in ['2025-06','2025-07','2026-04','2026-05','2026-06','2026-07','2026-10']:
                gap=base['au'][t]['asx'].get(m,0)
                if abs(gap)<=.01:continue
                start=max(d for d in series if d[:7]<m)
                end=max(d for d in series if d.startswith(m))
                close,adj=series[end];prev,padj=series[start]
                market=100*(adj/padj-1)
                inc=[(d,v,round(series[d][0],4) if d in series else None) for d,v in cash.items() if d.startswith(m)]
                print('AU',t,m,'prices',start,round(prev,4),end,round(close,4),'cash',inc,'unadj,adj,implied ASX',*[round(v,5) for v in [100*(close/prev-1),market,market-gap]])
        except Exception as exc:print('WARN',t,exc)
    for url in ['https://www.betashares.com.au/fund/australia-200-etf/','https://www.proshares.com/our-etfs/leveraged-and-inverse/sh','https://www.proshares.com/our-etfs/leveraged-and-inverse/qld']:
        try:
            html=BeautifulSoup(fetch(url),'html.parser')
            print('SITE',url)
            for tag in html.select('script[type="application/json"]'):
                if 'distribut' in tag.get_text().lower():print('TABLE',url,len(tag.get_text()))
            for a in html.select('a[href]'):
                href=a['href']
                if re.search(r'(\.csv|\.xlsx|distribution-history|historical_nav)',href,re.I):print('RESOURCE',href.split('?')[0][:150])
            for table in html.select('table'):
                content=' '.join(table.stripped_strings)
                if re.search(r'Ex.Date|Ex-distribution|Ex Date|Distribution per|Payment.Date|Ex date',content,re.I):print('INCOME',content[:280])
        except Exception as exc:print('WARN',url,exc)

    # Cross-check Australian product pages directly. Output only exceptions, for review.
    from urllib.parse import urljoin
    origin='https://www.betashares.com.au/fund/'
    listings=BeautifulSoup(fetch(origin),'html.parser')
    source={}
    for a in listings.select('a[href]'):
        t=a.get_text(strip=True)
        link=urljoin(origin,a['href']).split('?')[0]
        if t in base['au'] and base['au'][t].get('end') and link.startswith(origin) and re.fullmatch('[a-z0-9-]+/',link[len(origin):]):
            source[t]=link
    print('ISSUERS',len(source))
    for t,link in sorted(source.items()):
        try:
            soup=BeautifulSoup(fetch(link),'html.parser')
            amounts={}
            for table in soup.select('table'):
                header=' '.join(table.stripped_strings)[:110]
                if 'Ex Date' not in header or 'Distribution Unit' not in header:continue
                for tr in table.select('tr'):
                    v=[c.get_text(strip=True) for c in tr.select('td')]
                    if len(v)<4 or not re.fullmatch(r'\d\d?-[a-zA-Z]{3}-\d\d',v[0]):continue
                    k=dt.datetime.strptime(v[0],'%d-%b-%y').date().isoformat()
                    if not re.fullmatch(r'\$\d+(\.\d+)?',v[3]):continue
                    amt=float(v[3][1:])
                    if k in amounts and amounts[k]!=amt:raise ValueError('Conflicting amounts')
                    amounts[k]=amt
            if not amounts:print('EMPTY',t);continue
            if not any(t+'_' in a['href'] or '/'+t+'.' in a['href'] for a in soup.select('a[href]')):print('IDENTITY',t);continue
            series,cash=y(t+'.AX')
            print('COVERAGE',t,min(amounts),max(amounts),len(amounts))
            for d in sorted(set(amounts)|set(cash)):
                if d[:7] not in base['au'][t]['asx'] or d<min(amounts) or d[:7]<'2024-10':continue
                v=amounts.get(d,0)
                if abs(cash.get(d,0)-v)>.00000051 or (v and abs(base['au'][t]['asx'][d[:7]])>.01):
                    print('DIFF',t,d,v,cash.get(d,0),base['au'][t]['asx'][d[:7]],link)
        except Exception as e:print('EXCEPTION',t,str(e)[:60])
    for t,row in base['au'].items():
        critical=[m for m,g in row.get('asx',{}).items() if abs(g)>5 or (m=='2026-07' and abs(g)>1)]
        if not critical:continue
        try:
            series,cash=y(t+'.AX')
            for m in critical:print('LARGE',t,m,row['asx'][m],[(d,v) for d,v in cash.items() if d[:7]==m])
        except Exception as e:print('EXCEPTION',t,str(e)[:60])
