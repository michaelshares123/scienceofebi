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
import subprocess, sys
subprocess.run([sys.executable,'-m','pip','install','--only-binary=:all:','duckdb==1.4.4','-q'],check=True)
import duckdb
con=duckdb.connect()
hf='https://huggingface.co/datasets/trader298/sec-nport/'
def table(name,year,q):
    path=f'{name}/year={year}/quarter={q}/data.parquet'
    with get(hf+'resolve/main/'+path) as f:
        p=pathlib.Path('/tmp',name+'.parquet')
        p.write_bytes(f.read())
    return con.read_parquet(str(p)).fetchall(),con.read_parquet(str(p)).columns
for name in ('FUND_REPORTED_INFO','SUBMISSION','MONTHLY_TOTAL_RETURN'):
    try:
        rows,cols=table(name,2025,4)
        print('CHECK',name,cols[:15],str(rows[0])[:140])
        if name=='FUND_REPORTED_INFO':
            print('CHECK',[(r[cols.index('SERIES_ID')],r[cols.index('SERIES_NAME')]) for r in rows if re.search('proshares (ultra|short)|direxion daily',str(r),re.I)][:8])
    except Exception as e: print('CHECK',name,e)
try:
    with get(hf+'tree/main/MONTHLY_TOTAL_RETURN/year=2026') as f:print('CHECK',set(re.findall('quarter=[1-4]',f.read().decode())))
except Exception as e:print('CHECK',e)
raise SystemExit('Checking fund identities before writing')
