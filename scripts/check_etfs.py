"""Cross-check the explorer against official tables. Keep only audit evidence."""
import io, csv, json, datetime as dt, re, time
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
for u in [ASX,PRO+'ByFund/UPRO-historical_nav.csv',DIREX,'https://www.proshares.com/our-etfs/leveraged-and-inverse/upro','https://www.direxion.com/uploads/SOXL-SOXS-Fact-Sheet.pdf','https://scienceofebi.pages.dev/api/etf-history?frequency=daily&ticker=A200']:
    try:
        b=fetch(u)
        print('CHECK',u,len(b))
        if u==ASX:
            links=[urljoin(ASX,a['href']) for a in BeautifulSoup(b,'html.parser').select('a[href]') if '.xls' in a['href'] and 'products' in a['href']]
            print('CHECK',[x.split('/')[-1] for x in links[0:96:11]])
            book=openpyxl.load_workbook(io.BytesIO(fetch(links[0])),read_only=True,data_only=True)
            for sheet in book:
                if 'ETP' in sheet.title:
                    for i,row in enumerate(sheet.values):
                        if 'A200' in row: print('CHECK',sheet.title,i)
                        if i<14 and 'total return' in str(row).lower():print('CHECK',sheet.title,i,[(j,str(c)[:36]) for j,c in enumerate(row) if 'return' in str(c).lower()][:6])
                        if i>100: break
        elif u.endswith('csv'):
            rows=list(csv.DictReader(io.StringIO(b.decode())))
            for i in range(len(rows)-1):
                r=rows[i]
                if r['Date'].endswith('2025') and abs(float(r['Prior NAV'])-float(rows[i+1]['NAV']))>.005:print('CHECK',r['Date'],r['NAV'],r['Prior NAV'],rows[i+1]['NAV'])
        elif u.endswith('pdf'):
            t=fitz.open(stream=b,filetype='pdf')[0].get_text()
            print('CHECK',repr(t[t.find('YTD')-30:t.find('YTD')+200]))
        elif 'api/' in u:print('CHECK',len(json.loads(b)['monthly']))
        else:
            html=b.decode(errors='ignore')
            print('CHECK',[(len(line),line.strip()[:100]) for line in html.splitlines() if 'ividend' in line or 'istributions' in line or ('NAV' in line and len(line)>5000)][-10:])
            print('CHECK',[line.strip()[:130] for line in html.splitlines() if 'split' in line.lower() and 'href' in line][:4])
    except Exception as e: print('WARN',u,str(e)[:100])
