const allowed=new Set(["A200","BGBL","EXUS","G200","VAS","VGS","DAVA","DGSM","DGVA","DGPR","VTS","IVV","NDQ","IOZ","VEU","VGE","VAF","VGB","IAF","QAU","GOLD","VDHG","DHHF","HGBL","QUAL","VISM","VHY","STW","VAP","VGAD","ATEC","HACK","ETHI","FAIR","VESG","IEM","IXJ","IJR","IVE","IAA","VAE","IHVV","QLTY","IOO","QOZ","MVW","VSO","ILC","VIF","VBND","VCF","AAA","BILL","GEAR","GHHF","GGUS","BOND","IGB","UMAX","TECH","FANG"]);export async function onRequestGet({request}){const ticker=new URL(request.url).searchParams.get('ticker')?.toUpperCase();const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':status===200?'public, max-age=3600':'no-store'}});if(!allowed.has(ticker)){try{const catalog=await fetch(new URL('/data/etf-universe.json',request.url));const j=await catalog.json();if(!j.funds?.some(f=>f.ticker===ticker))return reply({error:'Unsupported ticker'},400)}catch{return reply({error:'Catalogue unavailable'},503)}}
try {
 const url='https://query1.finance.yahoo.com/v8/finance/chart/'+ticker+'.AX?range=10y&interval=1d&includeAdjustedClose=true'
 const res=await fetch(url,{headers:{Accept:'application/json','User-Agent':'Mozilla/5.0'}})
 if(!res.ok)return reply({error:'Upstream data unavailable'},503)
 const j=await res.json(),r=j.chart?.result?.[0],ts=r?.timestamp,prices=r?.indicators?.adjclose?.[0]?.adjclose
 if(!Array.isArray(ts)||!Array.isArray(prices)||ts.length!==prices.length||r.meta?.currency!=='AUD')return reply({error:'Adjusted AUD history unavailable'},503)
 const local=new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'})
 const dateOf=ms=>{const obj=Object.fromEntries(local.formatToParts(ms).map(p=>[p.type,p.value]));return obj.year+'-'+obj.month+'-'+obj.day}
 const current=dateOf(Date.now()).slice(0,7),byMonth=new Map(),monthly=[]
 for(let i=0;i<ts.length;i++){
  if(!Number.isFinite(ts[i]))continue
  const day=dateOf(ts[i]*1000),date=day.slice(0,7)
  if(date>=current)continue
  if(!byMonth.has(date)||byMonth.get(date).day<=day)byMonth.set(date,{day,price:prices[i]})
 }
 let prev=null
 for(const date of [...byMonth.keys()].sort()){
  const {price,day}=byMonth.get(date)
  if(!Number.isFinite(price)||price<=0||Number(day.slice(-2))<20){prev=null;continue}
  const month=Number(date.slice(0,4))*12+Number(date.slice(5))
  if(prev&&month===prev.month+1)monthly.push({date,returnPct:100*(price/prev.price-1)})
  prev={month,price}
 }
 if(monthly.length<12)return reply({error:'Only '+monthly.length+' completed monthly returns available (12 required)'},422)
 return reply({ticker,source:'Yahoo Finance adjusted close',frequency:'daily aggregated to Sydney month end',monthly})
}catch{return reply({error:'Historical data request failed'},503)}
}