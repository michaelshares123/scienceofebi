"""Offline fixtures for monthly report checks. Run from the repository root."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from etf_reports import parse_prices,coverage,period,growth
from copy import deepcopy

class Page:
    def __init__(self,rows):self.rows=rows
    def get_text(self,form):
        assert form=='words'
        return [(x,y,x+1,y+1,v) for y,row in enumerate(self.rows) for x,v in row]

def line(t,suffix,bid=False,offset=0):
    fixed=[t,'Test','ASX','2010-11-03','0.25','120','40','600','90','80','50','30','70']
    pairs=[(10*i,x) for i,x in enumerate(fixed)]
    if bid:pairs.append((170,'0.12%'))
    return pairs+[(200+25*i+offset,v) for i,v in enumerate(suffix)]
tickers=['T'+str(i) for i in range(165)]
universe={t:dict(exchange='ASX',listingDate='2010-11-03') for t in tickers}
for m,k,bid in [('2025-12',4,False),('2026-04',3,False),('2026-11',4,True)]:
    cells=['-2.13%','5.00%','45.00%','7.14%'][:k]
    lines=[line(t,cells,bid) for t in tickers[5:]]
    lines.append(line('T0',cells,False))
    lines.append(line('T1',['0.00%']+cells[1:],bid))
    lines.append(line('T2',cells,bid,offset=25))
    lines.extend([line('T3',cells,bid),line('T3',['5.12%']+cells[1:],bid)])
    lines.append(line('T4',cells,bid)+[(400,'1')])
    got=parse_prices([Page(lines)],m,universe)
    assert got['T0']==got['T4']==-2.13
    assert not set(got).intersection({'T1','T2','T3'})
    assert len(got)==162
end='2026-11'
months=period(end,13)
assert months[0]=='2025-11' and months[-1]==end
t='PMGOLD'
raw={'au':{t:{'error':'Feed unavailable · 503'}}}
record=dict(ticker=t,exchange='ASX',listingDate='2010-11-03',return1yPct=round(growth([1]*12),2))
def run(f,missing,change=False):
    closes={d:{t:30*1.01**i} for i,d in enumerate(months)}
    if change:closes['2026-04'][t]+=.1
    values={d:{t:1} for d in months}
    cboe=deepcopy(values)
    for d in missing:cboe[d].clear()
    return coverage(raw,{'asOf':end,'funds':[f]},cboe,closes,values)['review'][t]
assert len(run(record,[])['priceReturns'])==12
assert len(run(record,['2025-12'])['priceReturns'])==12
assert 'priceReturns' not in run(record,['2026-05'])
assert 'priceReturns' not in run(record,['2025-12'],True)
assert 'priceReturns' not in run({**record,'return1yPct':15},[])
assert 'priceReturns' not in run({**record,'exchange':'CXA'},[])
print('PASS historical layouts, omitted spread, conflicting rows, annual checks and missing month rules')
