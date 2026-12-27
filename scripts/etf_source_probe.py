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
    for t in base['nav']:
        gaps=[m for m,x in events['us'][t].items() if abs(x.get('navGap',0))>.01]
        if not gaps:continue
        try:
            series,cash=y(t)
            rows=csv.DictReader(io.StringIO(fetch('https://accounts.profunds.com/etfdata/ByFund/'+t+'-historical_nav.csv').decode('utf-8-sig')))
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
            for a in html.select('a[href]'):
                href=a['href']
                if re.search(r'(\.csv|\.xlsx|distribution-history|historical_nav)',href,re.I):print('RESOURCE',href.split('?')[0][:150])
            for table in html.select('table'):
                content=' '.join(table.stripped_strings)
                if re.search(r'Ex.Date|Ex-distribution|Ex Date|Distribution per|Payment.Date|Ex date',content,re.I):print('INCOME',content[:280])
        except Exception as exc:print('WARN',url,exc)
