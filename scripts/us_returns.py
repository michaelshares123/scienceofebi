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
import site
site.addsitedir(site.getusersitepackages())
import duckdb
con=duckdb.connect()
hf='https://huggingface.co/datasets/trader298/sec-nport/'
def table(name,year,q):
    path=f'{name}/year={year}/quarter={q}/data.parquet'
    with get(hf+'resolve/main/'+path) as f:
        p=pathlib.Path('/tmp',name+'.parquet')
        p.write_bytes(f.read())
    return con.read_parquet(str(p)).fetchall(),con.read_parquet(str(p)).columns
# SEC EDGAR class identifiers, one class per listed fund
classes={
  "C000074109": "UPRO",
  "C000018459": "SSO",
  "C000018466": "SH",
  "C000018470": "SDS",
  "C000074101": "SPXU",
  "C000074098": "TQQQ",
  "C000018465": "QLD",
  "C000018469": "PSQ",
  "C000018462": "QID",
  "C000074099": "SQQQ",
  "C000051863": "TBT",
  "C000082081": "UBT",
  "C000084845": "SOXL",
  "C000084846": "SOXS",
  "C000070000": "TECL",
  "C000070001": "TECS",
  "C000065895": "SPXL",
  "C000065893": "SPXS",
  "C000065914": "TNA",
  "C000065898": "TZA",
  "C000065889": "FAS",
  "C000065909": "FAZ",
  "C000075253": "TMF",
  "C000075254": "TMV"
}
def month(d,offset=0):
    y,m=divmod(d.year*12+d.month-1+offset,12)
    return f'{y}-{m+1:02}'
today=datetime.date.today()
dest=pathlib.Path('data/us-returns.json')
old=json.loads(dest.read_text()) if dest.exists() else {}
fx={}
with get(fxurl) as res:
    for date,value in list(csv.reader(io.StringIO(res.read().decode())))[1:]:
        if value and value!='.' and date[:7]<month(today):
            fx[date[:7]]=float(value)
# Never silently rewrite a past AUD series when a provider revises FX.
for m,v in old.get('fx',{}).items():
    if m not in fx or abs(fx[m]-v)>1e-10:
        raise ValueError('Missing or revised historical FX at '+m+' requires review')
history=old.get('history',{t:{} for t in codes})
seen=set(old.get('quarters',[]))
for num in range(2020*4,today.year*4+(today.month-1)//3+1):
    year,index=divmod(num,4)
    tag=f'{year}Q{index+1}'
    if tag in seen:continue
    try:
        rows,cols=table('MONTHLY_TOTAL_RETURN',year,index+1)
        returns=[dict(zip(cols,r)) for r in rows if r[cols.index('CLASS_ID')] in classes]
        rows,cols=table('SUBMISSION',year,index+1)
    except urllib.error.HTTPError as err:
        print('WARN',tag,err)
        if err.code==404:continue
        raise
    dates={r[cols.index('ACCESSION_NUMBER')]:dict(zip(cols,r)) for r in rows}
    print('COVER',tag,len(returns))
    if not returns:continue
    for r in returns:
        code=classes[r['CLASS_ID']]
        acc=r['ACCESSION_NUMBER']
        entry=dates[acc]
        d=datetime.date.fromisoformat(str(entry['REPORT_DATE'])[:10])
        filed=str(entry['FILING_DATE'])[:10]
        for k in (1,2,3):
            key=month(d,k-3)
            val=r[f'MONTHLY_TOTAL_RETURN{k}']
            if val is None or key>=month(today) or month(d,k-4) not in fx or key not in fx:continue
            usd=float(val)
            aud=100*((1+usd/100)*fx[month(d,k-4)]/fx[key]-1)
            assert -100<=aud<2000 and -100<=usd<2000
            record=[filed,acc,usd,round(aud,8)]
            original=history[code].get(key)
            if original and abs(original[2]-usd)>1e-9:
                raise ValueError(f'Changed filing for {code} {key} requires source review')
            if not original or record[:2]<original[:2]:history[code][key]=record
    if {classes[r['CLASS_ID']] for r in returns}==set(codes):seen.add(tag)
    else:print('WARN Partial quarter kept open for retry',tag)
for t in codes:
    h=history[t]
    print('SUMMARY',t,len(h),min(h,default=None),max(h,default=None),h.get('2025-04'))
assert all(len(history[t])>=12 for t in codes)
# Check every month in the candidate release before publishing it.
for t,h in history.items():
    last=None
    for m,(filed,acc,usd,aud) in sorted(h.items()):
        d=datetime.date.fromisoformat(m+'-01')
        assert (last is None or last==month(d,-1)) and m<month(today), (t,m)
        assert m<filed[:7] and datetime.date.fromisoformat(filed)<=today and re.fullmatch(r'\d{10}-\d{2}-\d{6}',acc)
        assert fx[m]>0 and fx[month(d,-1)]>0 and usd>-100 and aud>-100
        assert abs((100+usd)*fx[month(d,-1)]/fx[m]-100-aud)<1e-7
        last=m
dest.write_text(json.dumps(dict(history=history,quarters=sorted(seen),fx=fx),sort_keys=True,separators=(',',':'))+'\n')
