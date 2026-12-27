"""Build AUD monthly ETF total returns from SEC N-PORT and Fed H.10 data."""
import csv, io, json, pathlib, urllib.request, zipfile, datetime, time, re

codes = 'UPRO SSO SH SDS SPXU TQQQ QLD PSQ QID SQQQ TBT UBT SOXL SOXS TECL TECS SPXL SPXS TNA TZA FAS FAZ TMF TMV'.split()
base='https://www.sec.gov/files/dera/data/form-n-port-data-sets/'
tickers='https://www.sec.gov/files/company_tickers_mf.json'
fxurl='https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXUSAL&cosd=2019-01-01'
def get(url, **headers):
    time.sleep(.45)
    req=urllib.request.Request(url,headers={'User-Agent':'ScienceOfEBI Research michaelshares123@users.noreply.github.com',**headers})
    return urllib.request.urlopen(req,timeout=90)
for url in (tickers,fxurl,base+'2026q3_nport.zip',base+'2025q4_nport.zip'):
    try:
        with get(url,**({'Range':'bytes=-65536'} if url.endswith('zip') else {})) as f:
            print('CHECK',url,f.status,f.headers.get('Content-Range'))
            if url==tickers:
                j=json.load(f)
                print('CHECK',j['fields'],[r for r in j['data'] if r[-1] in codes])
            elif url==fxurl:
                data=f.read()
                print('CHECK',data[:60],data[-70:])
            else:
                data=f.read(65536)
                print('CHECK',data[:20],re.findall(rb'[a-zA-Z_]+\.tsv',data)[:40])
    except Exception as e: print('CHECK',url,e)
raise SystemExit('Data source verification only')
