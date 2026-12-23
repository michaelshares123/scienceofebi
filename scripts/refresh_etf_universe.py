import datetime as dt
import json
import pathlib
import re
import urllib.request
import fitz

today=dt.date.today().replace(day=1)
month=today
for attempt in range(4):
    month=(month-dt.timedelta(days=1)).replace(day=1)
    url=f'https://cdn.cboe.com/resources/au/reports/funds_monthly/Monthly-Funds-Report-{month:%Y-%m}.pdf'
    try:
        with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=30) as response:
            pdf=fitz.open(stream=response.read(),filetype='pdf')
        break
    except Exception as exc:
        print(url,exc)
else:
    raise SystemExit('No recent report available')
funds={}
for page in pdf:
    for table in page.find_tables().tables:
        rows=table.extract()
        for row in rows:
            cells=[' '.join((c or '').split()) for c in row]
            if len(cells)<5: continue
            ticker,name,exchange,date,fee=cells[:5]
            if not re.fullmatch(r'[A-Z0-9]{2,6}',ticker) or exchange.upper() not in ('ASX','CXA','CBOE','CBOE AUSTRALIA') or not name: continue
            if not re.fullmatch(r'\d{4}-\d{2}-\d{2}',date): continue
            try: fee=float(fee.rstrip('%'))
            except ValueError: fee=None
            def numeric(i):
                try: return float(cells[i].replace('
if len(funds)<350 or not any(f['exchange'] in ('CXA','CBOE','CBOE AUSTRALIA') for f in funds.values()) or not {'A200','DGVA','VAS'}.issubset(funds):
    raise SystemExit(f'Incomplete extraction ({len(funds)} funds); refusing to publish')
path=pathlib.Path('data/etf-universe.json')
path.parent.mkdir(exist_ok=True)
path.write_text(json.dumps({'asOf':month.strftime('%Y-%m'),'source':url,'funds':sorted(funds.values(),key=lambda f:f['ticker'])},indent=2)+'\n')
print(f'Published {len(funds)} funds')
,'').replace(',','').replace('%',''))
                except (ValueError,IndexError): return None
            funds[ticker]={'ticker':ticker,'name':name,'exchange':exchange.upper(),'listingDate':date,'fee':fee,'aumMillions':numeric(5),'monthlyLiquidityPct':numeric(11),'spreadPct':numeric(15),'return1mPct':numeric(16),'return1yPct':numeric(17),'return3yPct':numeric(18),'return5yPct':numeric(19)}
if len(funds)<350 or not any(f['exchange'] in ('CXA','CBOE') for f in funds.values()) or not {'A200','DGVA','VAS'}.issubset(funds):
    raise SystemExit(f'Incomplete extraction ({len(funds)} funds); refusing to publish')
path=pathlib.Path('data/etf-universe.json')
path.parent.mkdir(exist_ok=True)
path.write_text(json.dumps({'asOf':month.strftime('%Y-%m'),'source':url,'funds':sorted(funds.values(),key=lambda f:f['ticker'])},indent=2)+'\n')
print(f'Published {len(funds)} funds')
