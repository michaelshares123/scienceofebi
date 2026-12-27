"""Independent spot and series checks against public agency data. Never overwrite returns."""
import ast,calendar,csv,datetime as dt,io,json,re,time,urllib.request,zipfile
from collections import defaultdict
from decimal import Decimal
from pathlib import Path
base='https://www.sec.gov/files/dera/data/form-n-port-data-sets/'
fxurl='https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXUSAL&cosd=2019-01-01'
def request(url,headers=None):
    time.sleep(.55)
    ua='ScienceOfEBI Research michaelshares123@users.noreply.github.com'
    return urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':ua,**(headers or {})}),timeout=30)
class RemoteArchive(io.RawIOBase):
    # Ask for only the ZIP index and relevant table members. No large downloads.
    def __init__(self,url):
        self.url=url
        self.offset=0
        self.cache={}
        self.budget=16*1024*1024
        with request(url,{'Range':'bytes=-65536'}) as r:
            if r.status!=206:raise ValueError('Range requests not supported')
            self.size=int(r.headers['Content-Range'].split('/')[-1])
            assert 1e6<self.size<1e9
            self.cache[self.size-65536]=r.read(65536)
    def seekable(self):return True
    def tell(self):return self.offset
    def seek(self,n,whence=0):
        self.offset=[0,self.offset,self.size][whence]+n
        if self.offset<0:raise OSError('Negative index')
        return self.offset
    def read(self,n=-1):
        start=self.offset
        end=min(self.size,start+n if n>=0 else self.size)
        if end<=start:return b''
        length=end-start
        for p,d in self.cache.items():
            if p<=start and end<=p+len(d):
                self.offset=end
                return d[start-p:end-p]
        self.budget-=length
        if self.budget<0:raise ValueError('Range too large')
        with request(self.url,{'Range':f'bytes={start}-{end-1}'}) as r:
            if r.status!=206 or r.headers.get('Content-Range')!=f'bytes {start}-{end-1}/{self.size}':raise ValueError('Unexpected archive range')
            data=r.read(length+1)
            if len(data)!=length:raise ValueError('Short response')
            self.offset=end
            self.cache[start]=data
            return data
def month(d,n=0):
    y,m=divmod(int(d[:4])*12+int(d[5:7])-1+n,12)
    return f'{y}-{m+1:02}'
def table(z,label):
    [member]=[x for x in z.namelist() if x.upper().endswith('/'+label+'.TSV') or x.upper()==label+'.TSV']
    if z.getinfo(member).file_size>64*1024**2:raise ValueError('Unexpected member size')
    with z.open(member) as stream:
        for row in csv.DictReader(io.TextIOWrapper(stream,encoding='utf-8-sig',errors='strict'),delimiter='\t'):
            yield row
def agency_date(v):
    for fmt in ('%d-%b-%Y','%Y-%m-%d','%m/%d/%Y'):
        try:return dt.datetime.strptime(v,fmt).date().isoformat()
        except ValueError:pass
    raise ValueError('Unexpected date format')
def verify(z,expected,ids):
    meta={r['ACCESSION_NUMBER']:r for r in table(z,'SUBMISSION') if r['ACCESSION_NUMBER'] in expected}
    found=set()
    for r in table(z,'MONTHLY_TOTAL_RETURN'):
        accession=r['ACCESSION_NUMBER']
        if accession not in expected or r['CLASS_ID'] not in ids:continue
        t=ids[r['CLASS_ID']]
        end=agency_date(meta[accession]['REPORT_DATE'])
        filed=agency_date(meta[accession]['FILING_DATE'])
        for i in range(1,4):
            k=(t,month(end,i-3))
            if k not in expected[accession]:continue
            date,original=expected[accession][k]
            assert k not in found and filed==date,(k,filed,date)
            assert original==Decimal(r['MONTHLY_TOTAL_RETURN'+str(i)]),(k,'Return disagrees with agency table')
            found.add(k)
    assert len(found)==sum(len(x) for x in expected.values()),(len(found),'incomplete class and month coverage')
    return len(found)
def check_index(cik,expected):
    """Verify filing identities and release months even if return tables are unavailable."""
    def reader(name):
        if not re.fullmatch(r'CIK[0-9]{10}(-submissions-[0-9]+)?\.json',name):raise ValueError('Unexpected index name')
        with request('https://data.sec.gov/submissions/'+name) as f:return json.load(f)
    doc=reader('CIK'+cik+'.json')
    assert int(doc['cik'])==int(cik)
    found=set()
    def examine(batch):
        for acc,filing,end,form in zip(*(batch[k] for k in ['accessionNumber','filingDate','reportDate','form']),strict=True):
            if acc not in expected:continue
            assert form in ('NPORT-P','NPORT-P/A'),(acc,form)
            assert filing==expected[acc][0],(acc,'Filing date changed')
            assert end[:7]==expected[acc][1],(acc,end,'Reporting period changed')
            found.add(acc)
    examine(doc['filings']['recent'])
    for file in doc['filings']['files']:
        if not any(file['filingFrom']<=expected[a][0]<=file['filingTo'] for a in expected.keys()-found):continue
        examine(reader(file['name']))
    print('AGENCY INDEX',doc['name'],len(found),'of',len(expected),'accessions with matching form, period and filing date')
    return found
def main():
    db=json.loads(Path('data/us-returns.json').read_text(),parse_float=Decimal)
    with request(fxurl) as res:
        prices={d[:7]:(d,Decimal(v)) for d,v in list(csv.reader(io.TextIOWrapper(res,encoding='utf-8-sig')))[1:] if v not in ('','.')}
    script=ast.parse(Path('scripts/us_returns.py').read_text())
    ids=next(ast.literal_eval(node.value) for node in script.body if isinstance(node,ast.Assign) and getattr(node.targets[0],'id',None)=='classes')
    assert set(ids.values())==set(db['history'])
    required=set()
    grouped=defaultdict(lambda:defaultdict(dict))
    count=0
    for t,history in db['history'].items():
        for m,(date,acc,usd,aud) in history.items():
            earlier=month(m,-1)
            for d in (earlier,m):
                required.add(d)
                assert prices[d][1]==db['fx'][d],(d,'Revised rate')
                day=dt.date.fromisoformat(prices[d][0])
                assert 0<=calendar.monthrange(day.year,day.month)[1]-day.day<=5
            implied=((100+usd)*prices[earlier][1]/prices[m][1])-100
            assert abs(implied-aud)<=Decimal('0.0000000051'),(t,m,'Conversion mismatch')
            quarter=date[:4]+'q'+str((int(date[5:7])-1)//3+1)
            grouped[quarter][acc][t,m]=date,usd
            count+=1
    print('FRED',len(required),'monthly fixings',min(required),max(required),count,'converted fund months checked against independent decimal arithmetic')
    first=set('UPRO SSO SH SDS SPXU TQQQ QLD PSQ QID SQQQ TBT UBT'.split())
    for cik,items in [('0001174610',first),('0001424958',set(db['history'])-first)]:
        lookup={}
        for t in items:
            for m,(date,acc,usd,aud) in db['history'][t].items():
                lookup[acc]=(date,max(m,lookup.get(acc,(date,''))[1]))
        try:check_index(cik,lookup)
        except (OSError,ValueError,KeyError) as e:print('UNAVAILABLE agency index',cik,str(e)[:140])
    done=0
    for q in sorted(grouped,key=lambda x:(x not in ['2023q1','2024q1'],x)):
        try:
            with zipfile.ZipFile(RemoteArchive(base+q+'_nport.zip')) as z:
                n=verify(z,grouped[q],ids)
                done+=n
                print('SEC',q,n,'monthly filing records matched')
        except (OSError,ValueError,zipfile.BadZipFile,KeyError) as err:
            print('UNAVAILABLE SEC',q,type(err).__name__,str(err)[:110])
            break
    print('PRIMARY',done,'of',count,'US monthly returns compared with official SEC archives')
    if done!=count:print('Primary filing comparison remains incomplete.')
if __name__=='__main__':main()
