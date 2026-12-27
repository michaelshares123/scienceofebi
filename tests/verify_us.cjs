const assert=require('node:assert/strict'),fs=require('node:fs')
const src=fs.readFileSync(__dirname+'/../labs/explorer.html','utf8').split('<script>')[1]
const {readUS,usa}=new Function(src.split('const funds=new Map')[0]+src.slice(src.indexOf('const usa='),src.indexOf('function usPanel'))+src.slice(src.indexOf('function readUS'),src.indexOf('function list()'))+'; return {readUS,usa}')()
assert.equal(usa.size,24)
const file=['Month,UPRO.US,A200,SOXL,FX',...Array.from({length:12},(_,i)=>'2024-'+String(i+1).padStart(2,'0')+',10,2,-10,2')].join('\n')
const names=['SOXL.US','VGS','A200','UPRO.US']
const r=readUS(file,names,true)
assert.equal(r.size,3)
for(const [key,val] of [['UPRO.US',12.2],['SOXL.US',-8.2],['A200',2]])assert(Math.abs(r.get(key).values.get('2024-01')-val)<1e-9)
assert.equal(readUS(file.replace(',FX',',other'),names,false).get('UPRO.US').values.get('2024-02'),10)
for(const raw of [file.replace('SOXL','XXX'),file.replace('FX',''),file.replace('2024-02','2024-01'),file.replace('10,2','10,'),file.split('\n').slice(1).join('\n')])assert.throws(()=>readUS(raw,names,true))
assert.throws(()=>readUS(file,names,false))
console.log('US catalogue, mixed inputs, conversion and validation passed')