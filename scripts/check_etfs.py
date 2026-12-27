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
for url in [ASX,PRO+'ByFund/UPRO-historical_nav.csv',PRO+'etf_splits.csv',PRO+'etf_performance.csv',DIREX,'https://www.proshares.com/our-etfs/leveraged-and-inverse/upro','https://www.direxion.com/uploads/SOXL-SOXS-Fact-Sheet.pdf']:
    try:
        data=fetch(url)
        print('CHECK',url,len(data))
        if url==ASX:
            links=[urljoin(ASX,a.get('href','')) for a in BeautifulSoup(data,'html.parser').select('a[href]') if '.xls' in a['href'] and 'products' in a['href']]
            print('CHECK',links[:2])
            book=openpyxl.load_workbook(io.BytesIO(fetch(links[0])),read_only=True,data_only=True)
            print('CHECK',book.sheetnames[:15])
            for sheet in book:
                if 'ETP' in sheet.title:
                    for i,row in enumerate(sheet.values):
                        if 'A200' in row: print('CHECK',i,str(row)[:350]);break
        elif url.endswith('csv'):print('CHECK',data[:210])
        elif url.endswith('pdf'):
            text=fitz.open(stream=data,filetype='pdf')[0].get_text()
            print('CHECK',repr(text[text.find('Performance'):][:250]))
        else:
            soup=BeautifulSoup(data,'html.parser')
            print('CHECK',[a.get('href') for a in soup.select('a[href]') if 'csv' in a['href'] or 'xls' in a['href']][:8])
            print('CHECK',[t.get_text(' ',strip=True)[:120] for t in soup.select('table') if 'Dividend' in t.text or 'Ex Date' in t.text][:3])
            print('CHECK',[t[:130] for t in data.decode(errors='ignore').splitlines() if 'historical' in t.lower() and ('nav' in t.lower() or 'data-' in t)][:3])
    except Exception as e:print('WARN',url,str(e)[:110])
