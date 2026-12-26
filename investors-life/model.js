import {historyUS} from './history.js';
import {crossroads} from './crossroads.js';

// A keyed draw keeps the world independent of how many choices the player makes.
const clamp = (n, lo=0, hi=100) => Math.max(lo, Math.min(hi, n));
function roll(seed, key, t=0) {
  const k = `${seed}/${key}/${t}`;
  let h = 2166136261;
  for(let i=0;i<k.length;i++) h = Math.imul(h ^ k.charCodeAt(i),16777619);
  h = Math.imul(h ^ h>>>16,0x7feb352d);
  h = Math.imul(h ^ h>>>15,0x846ca68b);
  return ((h ^ h>>>16)>>>0)/4294967296;
}
const pick = (arr,r) => arr[Math.floor(r*arr.length)];
const modes = {
  random:'Random life', broke:'Starting from scratch', wealthy:'Generational wealth',
  debt:'Debt trap', solo:'Single parent', fire:'Retire by 50', late:'Late starter',
  founder:'Entrepreneur', storm:'Perfect storm', retired:'Retirement survival',
  custom:'My life', history:'Historical markets', blocks:'Block bootstrap',
  hardcore:'One chance', sandbox:'Sandbox'
};
const goals = {
  balance:'A balanced life', legacy:'Leave a legacy', freedom:'Time to yourself',
  secure:'Financial breathing room', people:'Family and friends', explore:'See the world'
};
const plans = {
  reserve:['Cash & bills',0,0,0], cautious:['Defensive',25,65,0],
  balanced:['Balanced',60,40,0], growth:['Growth',85,15,0],
  shares:['All shares',100,0,0], venture:['Speculative tilt',75,0,25],
  glide:['Reduce shares with age',0,0,0], mix:['Custom mix',0,0,0]
};
function weights(s) {
  if(s.plan==='glide'){const x=clamp(120-s.age,30,95);return [x,100-x,0]}
  if(s.plan==='mix')return s.mix;
  return plans[s.plan].slice(1);
}
// Name, nominal shares, bonds, bills, CPI, real house prices, wage trend, job disruption (%)
const regimes=[
  ['Steady growth',9,4,3,2.5,2,1,3],['Recovery',17,6,2,2,4,2,5],
  ['Recession',-14,9,2,1,-5,-2,18],['Credit squeeze',-9,-2,6,4,-7,-1,12],
  ['Inflation shock',-6,-8,5,8,-4,-3,8],['Property boom',12,3,4,4,9,2,4],
  ['Tech boom',21,2,3,2,3,3,3],['Market panic',-31,7,2,2,-9,-3,22],
  ['Quiet markets',3,3,2,2,0,0,4],['Stagflation',-1,-3,6,7,-2,-2,10],
  ['Disinflation',11,10,4,1,2,1,4],['Deflation',-3,6,1,-1,-3,-1,9],
  ['Construction slump',5,3,3,3,-10,0,8],['Export boom',16,5,4,3,5,4,3],
  ['Speculative rush',26,0,4,4,5,1,3],['Productivity boom',14,4,3,2,2,4,2]
];
const regular=[0,0,0,0,0,0,1,1,1,1,2,3,4,5,6,7,8,8,8,9,10,11,12,13,14,15];
function market(spec,t,prev=-1){
  const r=k=>roll(spec.seed,k,t);
  const noise=k=>r(k+'a')+r(k+'b')+r(k+'c')-1.5;
  let id = prev>=0 && r('persist')<(prev===7?.08:.41) ? prev :
    pick(spec.mode==='storm' && t%6<3?[2,3,4,7,9,12]:regular,r('regime'));
  const [name,shares,bonds,bills,cpi,house,pay,job]=regimes[id];
  let eq=shares+noise('eq')*18+(spec.premium||0), fixed=bonds+noise('fixed')*7;
  let cash=Math.max(0,bills+noise('cash')),infl=cpi+noise('prices')*1.6, source=0;
  if(spec.mode==='history'||spec.mode==='blocks'){
    let idx=spec.mode==='history'?spec.year-1928+t:Math.floor(roll(spec.seed,'block',Math.floor(t/5))*94)+t%5;
    if(idx>=0 && idx<historyUS.length)[source,eq,fixed,cash,infl]=historyUS[idx];
  }
  const real=x=>(100+x)/(100+infl)-1;
  return {id,name,source,eq:real(eq),bond:real(fixed),cash:real(cash),infl:infl/100,
    spec:clamp(real(eq)*1.6+noise('spec')*.82,-.97,2),house:(house+noise('land')*8)/100,
    pay:(pay+noise('pay')*3)/100,rate:clamp((bills-cpi+2.5)/100,.005,.08),job:job/100};
}
function tax(pay){
  return .15*clamp(pay-18200,0,26800)+.30*clamp(pay-45000,0,90000)
    +.37*clamp(pay-135000,0,55000)+.45*Math.max(0,pay-190000);
}
const net=s=>s.cash+s.fund+s.super+s.home-s.loan-s.debt;
const access=s=>s.age>=65 || (s.age>=60 && !!s.retired);
const dependants=s=>s.children.filter(a=>a<18).length;
const liquid=s=>s.cash+s.fund+(access(s)?s.super:0);
const housing=s=>s.home?s.home*.009:s.rent*(s.shared?.68:1);
function expenses(s){
  return s.basics+housing(s)+dependants(s)*(s.partner?3400:5700)+s.spend+(s.cover&&s.age<70?680:0)+s.care;
}
function indicators(s){
  const security=clamp((s.cash+s.fund*.75+(access(s)?s.super*.5:0)-s.debt)/Math.max(1,expenses(s))*100);
  return {Security:Math.round(security),Health:Math.round(s.health),Wellbeing:Math.round(s.mood),
    Relationships:Math.round(s.ties),Experiences:Math.round(s.joy),Time:Math.round(s.time),Knowledge:Math.round(s.skill)};
}
function point(s){
  return {age:s.age,net:net(s),cash:s.cash,super:s.super,fund:s.fund,debt:s.debt,home:s.home,
    loan:s.loan,...indicators(s)};
}
const towns=[['Adelaide','SA',17400,455000],['Perth','WA',18200,490000],['Melbourne','Vic',20300,595000],
 ['Hobart','Tas',16200,430000],['Newcastle','NSW',19000,525000],['Brisbane','Qld',19200,510000],
 ['Sydney','NSW',23500,680000],['Geelong','Vic',16800,465000],['Darwin','NT',18700,420000],['Fremantle','WA',18300,485000]];
const roles=[['Apprentice',43000],['Café supervisor',56500],['Warehouse operator',63700],
  ['Childcare educator',61300],['Electrician',86400],['Paramedic',90800],['Groundskeeper',57700],
  ['Teacher',81200],['Lab technician',75500],['Project manager',119000],['Data analyst',94100],['Chef',68900]];
const starts={broke:[18,22],debt:[24,38],solo:[26,45],late:[50,56],fire:[22,32],retired:[65,71],founder:[25,40]};
function create(spec){
  const mode=spec.mode;
  const r=k=>roll(spec.seed,k);
  const [lo,hi]=starts[mode]||[18,65];
  const age=spec.age??(lo+Math.floor((hi-lo+1)*r('age')));
  const [town,state,rent,price]=pick(towns,r('city'));
  const [role,base]=pick(roles.slice(age<23?0:1,age<23?4:undefined),r('job'));
  const partner=spec.partner??(mode!=='solo' && age>=23 && r('family')<.52);
  const children=spec.children!=null?Array.from({length:spec.children},(_,i)=>Math.max(0,(spec.v>=2?age-25:Math.min(24,age-24))-i*3)):
    mode==='solo'?[3,6]:age>26 && r('kids')<.54?[Math.max(0,age-26-Math.floor(r('child')*7))]:[];
  const salary=spec.salary??Math.round(base*(.86+.26*r('salary')+Math.min(.22,(age-18)*.01))/100)*100;
  const years=age-18;
  const poor=['debt','broke','late'].includes(mode);
  const rich=mode==='wealthy'||(!poor&&r('lucky')<.035);
  const home=spec.home??(!poor&&age>=28&&(rich||r('owner')<Math.min(.78,(age-20)/50))?price:0);
  const loan=spec.loan??(home&&!rich?Math.round(home*clamp(.82-(age-28)*.019,.0,.85)*(.6+.4*r('loan'))):0);
  const retired=(mode==='retired'||spec.retired)?age:0;
  const initial={...spec};
  const s={initial,age,first:age,role:mode==='founder'?'Shop owner':(spec.salary!=null?'Employee':role),
    town,state,price,rent:spec.rent??rent,partner,children,salary,retired,home,loan,term:loan?Math.max(8,Math.min(30,75-age)):0,
    debt:spec.debt??(mode==='debt'?52000:mode==='broke'?3400:r('debt')<.42?Math.round(500+r('balance')*15800):0),
    cash:(spec.cash??(poor?800:Math.round(750+r('savings')**2*(6500+years*1400))))+(spec.inheritance||0),
    super:spec.super??(poor?years*620:Math.round(years*salary*.101*(.33+1.3*r('pension')))),
    fund:spec.fund??(poor?0:rich?1450000:Math.round(years*5200*r('stocks')**3)),business:mode==='founder',
    basics:spec.basics??(age<23?14900:18500),spend:spec.spend??3400,
    care:0,shared:age<23&&!home&&!(spec.v>=2&&spec.rent!=null),goal:spec.goal||'balance',cover:false,will:'equal',fee:spec.fee??.0035,
    plan:spec.plan||'balanced',mix:[60,30,5],save:spec.save??60,buffer:spec.buffer??3,
    health:Math.round(72+22*r('health')-.32*years),mood:Math.round(52+27*r('mood')),
    ties:Math.round(53+28*r('ties')),joy:Math.round(23+31*r('joy')),time:retired?85:Math.round(38+26*r('time')),
    skill:Math.round(18+46*r('learn')),flags:{},pending:[],counts:{},story:[],done:false,
    totals:{pay:0,tax:0,sg:0,cost:0,fees:0,interest:0,returns:0,support:0,unmet:0,draw:0,
    shocks:0,crashes:0,good:0,bad:0,yearsShort:0,sales:0,lossSales:0},world:market(spec,-1),history:[]};
  s.history.push(point(s));return s;
}


// All entries are in start-year purchasing power. Shortfalls are never silently
// paid out of preserved super. Unsatisfied spending is logged, not capitalised.
function settle(s,notes){
  if(s.cash<0){
    const v=Math.min(-s.cash,s.fund);s.fund-=v;s.cash+=v;
    if(v>0){s.totals.sales+=v;if(s.world.eq<-.15)s.totals.lossSales+=v}
  }
  if(s.cash<0&&access(s)){
    const v=Math.min(-s.cash,s.super);s.super-=v;s.cash+=v;s.totals.draw+=v;
  }
  if(s.cash<0&&s.home&&s.debt-s.cash>24000&&s.home*.97>s.loan){
    const sale=s.home*.97-s.loan;
    s.cash+=sale;s.totals.cost+=s.home*.03;s.home=s.loan=s.term=0;
    notes.push(`A cash crisis forces a home sale. After costs and the mortgage, ${money(sale)} goes to cash. You rent again.`);
    s.mood-=8;
  }
  if(s.cash<0){
    const loan=Math.min(-s.cash,Math.max(0,24000-s.debt));
    s.cash+=loan;s.debt+=loan;
    if(loan>0)notes.push(`You borrow ${money(loan)} to cover the gap.`);
  }
  if(s.cash<0){
    notes.push(`${money(-s.cash)} of needs went unmet. You have no credit left.`);
    s.totals.unmet-=s.cash;s.totals.yearsShort++;s.cash=0;s.mood-=6;s.health-=2;
  }
}
function retire(s){if(!s.retired){s.retired=s.age;s.time+=32;s.business=false;s.ties+=4}}
const cashFmt=new Intl.NumberFormat('en-AU',{maximumFractionDigits:0});
const money=n=>(Math.round(n)<0?'−':'')+'$'+cashFmt.format(Math.abs(Math.round(n)));
const pct=n=>(n>0?'+':'')+(100*n).toFixed(1)+'%';
const bars=['health','mood','joy','time','ties','skill'];
function normalise(s){
  for(const key of bars)s[key]=clamp(s[key]);
  s.salary=clamp(s.salary,0,350000);
  s.spend=clamp(s.spend,0,100000);
}
function payout(s,amt){
  const v=Math.min(amt,s.debt);s.debt-=v;s.cash-=v;
  const l=Math.min(amt-v,s.loan);s.loan-=l;s.cash-=l;
}
function apply(s,e,notes,rollKey){
  if(!e)return;
  if(e.chance!=null){
    const ok=roll(s.initial.seed,rollKey,s.age)<e.chance;
    apply(s,ok?e.yes:e.no,notes,rollKey+'2');return;
  }
  if(e.note)notes.push(e.note);
  if(e.stage){
    const amount=Math.max(0,Math.min(s.cash,e.stage));
    s.cash-=amount;s.fund+=amount;
    notes.push(`Your second instalment moves ${money(amount)} into investments.${amount<e.stage?' Earlier costs left less cash than planned.':''}`);
  }
  if(e.flag)s.flags[e.flag]=true;
  for(const key of [...bars,'spend','salary','debt','care','cash','rent','fund','super','basics'])if(e[key])s[key]+=e[key];
  if(e.mult)s.salary*=e.mult;
  if(e.plan){s.plan=e.plan;s.superMix=null;notes.push('Both accounts now use '+plans[e.plan][0]+'.')}
  if(e.save!=null)s.save=e.save;
  if(e.fee!=null)s.fee=e.fee;
  if(e.retire)retire(s);
  if(e.invest){s.cash-=e.invest;s.fund+=e.invest}
  if(e.lock){s.cash-=e.lock;s.super+=e.lock}
  if(e.sell){const v=s.fund*e.sell;s.fund-=v;s.cash+=v}
  if(e.repay)payout(s,Math.min(e.repay,Math.max(0,s.cash+s.fund)));
  if(e.partner!=null)s.partner=e.partner;
  if(e.child)s.children.push(0);
  if(e.shared!=null)s.shared=e.shared;
  if(e.business!=null)s.business=e.business;
  if(e.role)s.role=e.role;
  if(e.cover!=null)s.cover=e.cover;
  if(e.will)s.will=e.will;
  if(e.buy){
    s.home=s.price;s.loan=s.home*.8;s.cash-=s.home*.24;s.term=30;s.shared=false;
    s.totals.cost+=.04*s.home;
  }
  if(e.vacate){
    s.cash+=.97*s.home-s.loan;s.totals.cost+=.03*s.home;s.loan=s.home=s.term=0;
  }
  if(e.after)s.pending.push({at:s.age+e.after[0],action:e.after[1],key:rollKey});
  normalise(s);
}
// Illustrative annual mortality hazard. This is not an Australian life table.
const hazard=age=>age>=109?1:Math.min(.65,.00045+.0029*Math.exp((age-50)/9.35));
function portfolio(s,w){
  const [a,b,c]=weights(s);
  return (a*w.eq+b*w.bond+c*w.spec+(100-a-b-c)*w.cash)/100;
}
function shock(s,t,notes){
  const r=k=>roll(s.initial.seed,k,t);
  let delta=0;
  const bad=[['The fridge gives up',890],['A burst pipe ruins the carpet',1760],['A relative needs urgent help',1350],
    ['Dental work costs more than expected',2100],['A storm damages your belongings',3200],
    ['Your car needs a new transmission',3650],['An emergency trip home',1480],['A stolen laptop needs replacing',1280]];
  const good=[['A relative leaves you a small gift',4600],['You sell an old collection',2590],
    ['A community raffle pays out',950],['An insurance refund arrives',660],
    ['You clear the shed and sell unused gear',1450],['A family inheritance arrives',28000]];
  if(r('surprise')<(s.initial.mode==='storm'?.6:.32)){
    const up=r('sign')>(s.initial.mode==='storm'?.8:.55);
    const [label,v]=pick(up?good:bad,r('which'));delta=up?v:-v;
    s.totals[up?'good':'bad']++;notes.push(`${label} (${up?'+':'−'}${money(v)}).`);
  }
  if(s.business&&!s.retired){
    const v=Math.round((r('sales')-.4+s.world.pay*3)*39000);
    notes.push(`Your business ${v<0?'loses':'nets'} ${money(Math.abs(v))} after costs and tax.`);delta+=v;
  }
  return delta;
}
function annual(s){
  const t=s.age-s.first;
  const r=k=>roll(s.initial.seed,k,t);
  const notes=[],tot=s.totals;
  const begin=net(s);
  if(!(s.initial.v>=2)){
    for(const due of s.pending.filter(d=>d.at<=s.age))apply(s,due.action,notes,due.key);
    s.pending=s.pending.filter(d=>d.at>s.age);
  }
  if(!s.retired && s.age>=75){retire(s);notes.push('Your last contract ends. You retire at 75.')}
  if(s.age===70&&s.cover){s.cover=false;notes.push('Your term life cover ends at 70.')}
  const w=market(s.initial,t,s.world.id);s.world=w;
  const exposure=allocation(s),superExposure=allocation(s,'super');
  const rates=returns(w,s.initial.seed,t),startFund=s.fund,startSuper=s.super;
  const open=s.fund+s.super;
  const rate=basket(exposure,rates),superRate=basket(superExposure,rates);
  const fee=s.fee*(s.fund*(1+rate)+s.super*(1+superRate));
  const assetReturn=s.fund*rate+s.super*superRate+s.cash*w.cash+s.home*w.house;
  s.fund*=(1+rate)*(1-s.fee);s.super*=(1+superRate)*(1-s.fee);
  const grownFund=s.fund,grownSuper=s.super;
  s.cash*=1+w.cash;s.home*=1+w.house;s.price*=1+w.house;
  tot.fees+=fee;tot.returns+=assetReturn;
  if(w.eq<=-.2)tot.crashes++;
  const disrupted=!s.retired && s.salary>0 && r('work')<w.job+(s.health<35?.08:0);
  const pay=s.retired?0:s.salary*(disrupted?.52:1);
  if(disrupted){tot.shocks++;notes.push(`Your hours are cut. Gross pay falls to ${money(pay)} for one year.`);s.mood-=4}
  const taxPay=tax(pay),sg=.12*Math.min(pay,200000);
  s.super+=sg*.85;
  tot.pay+=pay;tot.tax+=taxPay+sg*.15;tot.sg+=sg*.85;
  // Fictional safety net instead of a claim about actual pension eligibility.
  const support=s.age>=67&&s.retired?clamp(29200-Math.max(0,s.cash+s.fund+s.super-280000)*.06,0,29200):0;
  tot.support+=support;
  const extra=shock(s,t,notes);
  const out=expenses(s);
  const interest=s.loan*w.rate, consumer=s.debt*.10;
  const principal=s.loan?(s.term<=1?s.loan:Math.min(s.loan,interest/(1-(1+w.rate)**-s.term)-interest)):0;
  s.loan-=principal;if(s.term)s.term--;
  const available=pay-taxPay+support+extra-out-interest-principal-consumer;
  s.cash+=available;
  tot.interest+=consumer+interest;tot.cost+=out;
  settle(s,notes);
  const repay=Math.min(s.debt,Math.max(0,s.cash-1000));
  if(repay>0)payout(s,repay);
  const invest=Math.max(0,Math.min(available,s.cash-expenses(s)*s.buffer/12))*s.save/100;
  s.cash-=invest;s.fund+=invest;
  if(!s.retired)s.salary*=1+w.pay+(s.age<36?.012:0);
  s.rent*=1+clamp(w.house*.12,-.02,.035);
  s.children=s.children.map(a=>a+1);
  if(s.children.includes(18))notes.push('A child turns 18. Their regular support costs end.');
  s.health-=s.age>=70?1.1:s.age>=50?.55:.15;
  s.mood+=(58-s.mood)*.045+(s.debt>5000?-1.9:0)+(s.spend>=4000?.4:0)+(s.time<25?-1:0);
  s.joy+=Math.min(1.2,s.spend/9500);
  s.ties+=(s.time>70?.35:s.time<25?-.55:0);
  normalise(s);
  const dead=r('mortality')<hazard(s.age);
  s.age++;
  if(s.initial.v>=2){
    const pending=s.pending.filter(d=>d.at<=s.age);
    s.pending=s.pending.filter(d=>d.at>s.age);
    for(const d of pending)apply(s,d.action,notes,d.key);
    if(s.cash<0)settle(s,notes);
    if(!dead&&!s.retired&&s.age===75){
      retire(s);notes.push('Your last contract ends. You retire at 75.');
    }
    normalise(s);
  }
  if(s.age===70 && s.cover){s.cover=false;notes.push('Your term life cover ends at 70.')}
  const row={...point(s),begin,open,exposure,feeRate:s.fee,superExposure,rates,startFund,startSuper,
    fundFlow:s.fund-grownFund,superFlow:s.super-grownSuper,
    fundReturn:(1+rate)*(1-s.fee)-1,superReturn:(1+superRate)*(1-s.fee)-1,
    w,pay,tax:taxPay+sg*.15,sg:sg*.85,takeHome:pay-taxPay,assetReturn,support,interest:interest+consumer,principal,
    spend:out,available,extra,fee,invest,repay,notes};
  s.history.push(row);s.done=dead;
  return row;
}
function estate(s){
  const insurance=s.cover&&s.age<70?250000:0;
  const costs=8500+s.home*.03;
  const ordinary=s.home+s.cash+s.fund-s.loan-s.debt-costs;
  const pool=Math.max(0,ordinary)+insurance+s.super;
  const family=[...(s.partner?['Partner']:[]),...s.children.map((a,i)=>`Child ${i+1} (age ${a})`)];
  if(!family.length)family.push('Nominated relative');
  const community=s.will==='give'?pool*.25:0;
  const shares=family.map((label,i)=>({label,value:s.will==='first'&&family.length>1?
    (i===0?pool*.75:pool*.25/(family.length-1)):(pool-community)/family.length}));
  if(community)shares.push({label:'Community fund',value:community});
  // Round running totals for display so the visible parts sum to the total.
  let running=0;
  for(const share of shares){
    const last=Math.round(running);running+=share.value;
    share.display=Math.round(running)-last;
  }
  return {insurance,costs,ordinary,pool,shares};
}

function scene(s){
  const {age:a,first,flags:f,town}=s;
  const t=a-first, working=!s.retired, cash=s.cash+s.fund;
  const rng=k=>roll(s.initial.seed,k,t);
  const amt=(k,lo,hi)=>100*Math.round((lo+(hi-lo)*rng(k))/100);
  const opt=(title,hint,e={},reason='')=>({title,hint,e,reason});
  const buy=(cost,title,hint,e={})=>opt(title,`${money(cost)} · ${hint}`,{...e,cash:-cost},
    cash<cost?'Needs more cash or investments':'');
  const pool=[];
  function event(id,tag,title,body,insight,options,priority=1){
    if(t-(f['last-'+id]??-20)<10)return;
    if(options.filter(o=>!o.reason).length>=2)pool.push({id,tag,title,body,insight,options,priority});
  }
  const risk=(chance,yes,no)=>({chance,yes,no});
  const keep=opt('Keep the current plan','No immediate change',{skill:1});
  const bonus=amt('windfall',2300,13800);
  const wind=(id,tag,title,body,priority)=>event(id,tag,title,body,
    'Cash buys time in a crisis. Investing exposes the whole amount to the next market move. Spending creates an experience you cannot buy back later.',[
      opt('Keep it in the bank',`+${money(bonus)} cash · a larger safety net`,{cash:bonus,mood:3}),
      opt('Invest the lot',`+${money(bonus)} in your ${plans[s.plan][0].toLowerCase()} portfolio`,{fund:bonus,skill:2}),
      opt('Take a trip with friends','Spend half · keep half · more time together',{cash:bonus/2,joy:8,ties:5,mood:4}),
      ...(s.debt+s.loan>0?[opt('Bring down your debt','Any money left over goes to cash',{cash:bonus,repay:bonus,mood:4})]:
        working&&a<60?[opt('Add it to super','After-tax contribution · locked until release',{super:bonus,skill:2})]:[])
    ],priority);
  wind('letter','Windfall','An envelope in the letterbox',`A distant relative has left you ${money(bonus)} after expenses. The money clears on Friday. Your friends have a spare seat on a road trip up the coast.`,1.5);
  if(working){
    wind('bonus','Work','A better payday than usual',`Your team finishes a job weeks ahead of schedule. Your share of the after-tax bonus is ${money(bonus)}. Where should it go?`,1.3);
    const raise=amt('raise',5800,18400);
    if(!f.nights)event('shift','Career','The night shift pays more',`Your manager needs someone to run the late shift in ${town}. It pays another ${money(raise)} a year. You would miss most evenings with the people closest to you.`,
      'A pay rise can keep paying for decades. Time and energy are also scarce resources.',[
        opt('Take the promotion',`+${money(raise)}/yr gross · less time and energy`,{salary:raise,time:-13,health:-4,skill:3,ties:-4,flag:'nights'}),
        opt('Ask for a job share',`+${money(raise*.4)}/yr gross · weekends free`,{salary:raise*.4,time:-3,skill:3}),
        opt('Keep your evenings','Same pay · stronger relationships',{mood:3,ties:7,joy:3})
      ],1.7);
    if(a<60&&!f.trained)event('course','Education','One place left in the course',`A training provider in ${town} offers a qualification your employer values. The final exam is in two years. A classmate says the last intake found better jobs.`,
      'Earning power is part of your wealth. Training costs time and money today, and the return is uncertain.',[
        buy(2600,'Enrol after work','Study evenings · 75% chance of a pay rise',{time:-9,skill:8,flag:'trained',after:[2,risk(.75,
          {salary:11500,time:9,note:'Two years of study pay off. Your qualification adds $11,500 to annual gross pay.'},
          {time:9,skill:3,note:'You finish the course, but the promised vacancies disappear. Your evenings are free again.'})]}),
        opt('Join a free mentoring group','Give up Saturdays · build skills',{skill:6,time:-3,ties:3,flag:'mentor'}),
        opt('Leave the place for someone else','Protect your free time',{time:4,mood:2})
      ],1.6);
    if(!s.business&&a<64)event('venture','Business','Your mate has the keys',`A small workshop near the ${town} waterfront is up for lease. Your friend knows the trade. They want someone to handle the accounts. A bad year could eat into your wages.`,
      'A business can put both invested money and future earnings at risk.',[
        buy(6800,'Become a working partner','Variable annual profits or losses · less time',{business:true,skill:8,time:-14,role:'Business partner'}),
        opt('Help with the opening','Build contacts · lose two weekends',{ties:5,skill:4,mood:-2,flag:'mentor'}),
        opt('Stick with your job','No business risk · time for yourself',{mood:2,time:3})
      ]);
    if(s.business)event('contract','Business','The biggest order yet','A national retailer wants a bulk order. They pay on delivery. You will need to cover wages and stock before you see a cent.',
      'Even a profitable business can struggle to pay the bills while waiting for customers to pay.',[
        buy(9000,'Fill the whole order','70% chance of $18,000 back next year',{after:[1,risk(.7,{cash:18000,note:'The retailer settles in full. The $18,000 payment arrives.'},{cash:1100,note:'The retailer fails. Liquidators recover only $1,100 for you.'})]}),
        opt('Ask for a deposit','A smaller order nets $1,800 now',{cash:1800,skill:3}),
        opt('Sell your stake','Receive $6,000 · end annual business swings',{cash:6000,business:false,role:'Employee',time:11})
      ],4);
    if(s.world.job>.1||s.salary===0)event('cuts','Work','The branch is closing','Your workplace disappears in a restructure. Another branch has an opening, but it is a long commute. A former colleague offers a lead closer to home.',
      'A pay shock can arrive when markets are falling. Selling investments to buy groceries then leaves fewer units to recover.',[
        opt('Transfer across town','Longer commute · keep a salary',{time:-11,mood:-4,salary:s.salary?0:47000}),
        opt('Take a local position','New gross salary of $58,000 · more time at home',{salary:58000-s.salary,time:7,role:'Local coordinator'}),
        opt('Take a year to retrain','No salary this year · a new job next year',{salary:-s.salary,time:5,skill:6,after:[1,{salary:Math.max(52000,s.salary*1.08),role:'Technical officer',note:'Your work placement becomes a paid position.'}]})
      ],2.8);
    if(f.nights&&!f.days)event('fatigue','Health','The alarm goes at 3 pm','Years on the late shift have taken a toll. A daytime role has just come up. It pays less and gets you home for dinner.',
      'The effect of a choice can outlast the first pay rise. Look back at the hours you exchanged for it.',[
        opt('Move back to days','Give up 8% of salary · recover time',{mult:.92,time:14,health:6,ties:5,flag:'days'}),
        opt('Stay on nights','Keep the pay · protect one evening a week',{time:3,ties:2,health:-3,flag:'days'})
      ],5);
    if(f.mentor&&!f.network)event('network','Career','A familiar name on your phone','Someone you helped years ago has recommended you for a team lead job. The application closes tonight.',
      'Skills and relationships can open opportunities that do not appear on your balance sheet.',[
        opt('Accept the offer','12% pay rise · more responsibility',{mult:1.12,time:-5,role:'Team leader',flag:'network'}),
        opt('Negotiate a shorter week','Keep your salary · gain time',{time:12,flag:'network'})
      ],8);
    if(a<60)event('super','Super','The annual statement arrives',`You have ${money(s.super)} in super. You can add money after tax today or keep it available outside super. Check the investment mix for each account before deciding.`,
      'Money set aside for retirement may be unavailable when something goes wrong today. This choice does not model a tax deduction.',[
        buy(3000,'Move $3,000 into super','Locked until eligible · uses your super mix',{super:3000,skill:2}),
        buy(3000,'Invest outside super','Available if you need to sell',{fund:3000}),
        opt('Keep the money accessible','No transfer · review your balance',{skill:2}),
        opt('Read the fund guide','No transfer · use a 0.18% annual fee model',{fee:.0018,skill:4})
      ]);
  }


  if(working&&a>=50&&(a<75||!(s.initial.v>=2))){
    const priority=([60,65,67,70].includes(a)||a===50&&s.initial.mode==='fire'||a===first&&a>=60)?20:.85;
    event('retire'+a,'Retirement','Is this your last pay cheque?',`Your accessible savings total ${money(liquid(s))}. Regular costs are ${money(expenses(s))} a year before repayments. ${a<60?'Super stays locked until 60 if you retire now.':'If you retire now you can use super to cover gaps.'}`,
      'Retiring means one less year of pay and one more year to fund. A market fall near retirement can matter more than the long-run average.',[
        opt('Retire now','Stop wages and employer super · reclaim your time',{retire:true,mood:5}),
        opt('Move to part-time work','70% of current pay · shorter weeks',{mult:.7,time:15,health:3}),
        opt('Stay in your role','Keep working · keep employer contributions',{skill:2})
      ],priority);
  }
  if(s.retired){
    event('draw','Retirement','A blank page in your diary',`There is no roster to follow. You could spend another $5,000 each year exploring Australia, or keep next year’s expenses low. Your current extras budget is ${money(s.spend)} a year.`,
      'A recurring cost follows you every year. If markets fall early, paying for it can mean selling more of your portfolio.',[
        opt('Plan an annual trip','+$5,000 spending each year · more experiences',{spend:5000,joy:11,ties:3}),
        opt('Volunteer at the local library','Regular company · a little less free time',{ties:10,time:-4,skill:5}),
        opt('Enjoy a slower routine','Cut extras by up to $2,000 per year',{spend:-2000,health:4})
      ],2.1);
    if(a>=74&&!s.care)event('care','Later life','The stairs are getting harder','You need regular help at home. A community service has an opening, and a relative is willing to help if you cover travel.',
      'Care changes annual costs and the demands on people around you. These prices are invented for this story.',[
        opt('Arrange home support','+$7,200/yr · maintain independence',{care:7200,health:10,mood:4}),
        opt('Share care with family','+$2,400/yr · family gives up some time',{care:2400,ties:-4,health:5}),
        buy(12500,'Adapt your home','One-off modifications · $1,200/yr for help',{health:7,care:1200})
      ],a>=80?10:3);
  }
  if(s.debt>900){
    const part=Math.round(Math.min(s.debt,cash)*.5);
    event('debt','Debt','The balance barely budges',`There is ${money(s.debt)} of personal debt at a simulated 10% real rate. A free debt counselling session is available this week. Your next bill is on its way.`,
      'Paying down debt reduces the next interest bill. Drawing down your emergency cash to do it leaves less for unexpected bills.',[
        opt('Pay half of what you can',`${money(part)} from cash or investments · reduce interest`,{repay:part,mood:4},part<1?'No money available':''),
        opt('Make a tighter budget','Reduce extras by up to $2,400/yr · fewer outings',{spend:-2400,skill:5,joy:-3,mood:3}),
        opt('Take a side job for a month','Earn $1,650 after tax · give up weekends',{cash:1650,repay:1650,time:-3,health:-2})
      ],s.initial.mode==='debt'&&t===0?15:2.2);
  }
  const price=s.price;
  if(!s.home){
    if(cash>=price*.24&&working&&a<=65)event('house','Housing','A place of your own',`A small unit in ${town} is listed for ${money(price)}. You have enough for a 20% deposit and 4% purchase costs. A 30-year mortgage would fund the rest.`,
      'Buying replaces rent with maintenance, interest and repayments. A deposit becomes equity. Purchase costs leave your balance sheet.',[
        opt('Buy the unit',`${money(price*.24)} upfront · borrow ${money(price*.8)}`,{buy:true,mood:6}),
        opt('Keep renting and invest',`Move ${money(Math.min(s.cash,price*.2))} from cash into your portfolio`,{invest:Math.min(s.cash,price*.2)}),
        keep
      ],5);
    const rise=amt('rise',1100,3800);
    event('lease','Housing','The lease is up',`Your landlord wants another ${money(rise)} a year before any sharing discount. A smaller flat is available across town. Moving will take two weekends.`,
      'Moving has an upfront cost. A lasting reduction in rent can free up money in every future year.',[
        opt('Renew here',`+${money(rise)}/yr base rent · stay near friends`,{rent:rise,ties:4}),
        buy(1500,'Move across town','Reduce base rent by up to $1,200/yr',{rent:-Math.min(1200,Math.max(s.rent-9000,0)),time:-4}),
        opt(s.shared?'Negotiate together':'Share a bigger place',s.shared?'Keep the current rent · give up weekends':'Pay 68% of base rent · less privacy',{shared:true,time:-4,mood:-3,ties:3})
      ]);
  } else {
    event('roof','Housing','Rain in the hallway','Water seeps through the ceiling during a storm. The roofer can patch the leak today. A full repair is more expensive.',
      'Deferring a cost can buy flexibility. It also leaves you exposed to a second repair later.',[
        buy(4100,'Replace the damaged section','Pay once · fix the leak',{mood:4}),
        opt('Arrange a temporary patch','Pay $480 now · 55% chance of another repair',{cash:-480,after:[2,risk(.55,
          {cash:-6700,note:'The patch gives way in a storm. The repair costs $6,700.'},
          {note:'The patch holds through another wet season.'})]}),
        opt('Ask family to help','Spend $900 on materials · a weekend together',{cash:-900,ties:4,time:-4})
      ]);
    if(s.loan>0)event('loan','Mortgage','An extra repayment window',`You owe ${money(s.loan)} on your place. Your bank will let you make an extra payment this month. Personal debt is repaid first.`,
      'Reducing loan principal lowers future interest. It also ties up money that you could otherwise spend.',[
        opt('Make an extra repayment',`Up to ${money(Math.min(9000,cash,s.loan+s.debt))} from liquid savings`,{repay:9000},cash<50?'Insufficient savings':''),
        opt('Hold a larger cash reserve','Keep more of future surpluses in cash',{save:25,mood:3}),
        keep
      ],2);
    if(a>=60&&s.home*.97>s.loan)event('vacate','Housing','An offer at the front door',`A buyer offers ${money(s.home)} for your place. You could release ${money(s.home*.97-s.loan)} after selling costs and debt, then rent near your friends.`,
      'Releasing equity makes money easier to spend. Rent will replace maintenance and loan payments.',[
        opt('Sell and rent nearby',`Base rent ${money(s.rent)}/yr · more time with friends`,{vacate:true,ties:6}),
        opt('Stay and tend the garden','Keep your home · enjoy the routine',{health:3,joy:3}),
        opt('Take in a boarder for a year','Receive $5,200 after costs · less privacy',{cash:5200,mood:-3,ties:2})
      ],2);
  }


  if(s.partner && a<41&&s.children.length<3)event('baby','Family','One more at the table','You and your partner have been talking about another place at the dinner table. Raising a child changes your annual costs and how you spend your week.',
    'Sometimes success means willingly taking on a large cost for something you value.',[
      opt('Welcome a child','+$3,400/yr to age 18 · less free time',{child:true,joy:9,ties:7,time:-11}),
      opt('Keep the household as it is','Make more time for each other',{ties:6,time:3})
    ]);
  if(!s.partner)event('meet','Relationships','A spare ticket to the gig','A friend introduces you to someone at a local gig. You hit it off. A few months later you are talking about building a life together.',
    'A partner changes the family story and potential beneficiaries. Only your own assets and income appear in the game.',[
      opt('Build a life together','Add a partner · share family responsibilities',{partner:true,ties:10,joy:6,time:-4}),
      opt('Stay friends','Keep your independence · expand your circle',{ties:4,joy:3,time:2})
    ],1.4);
  if(s.partner)event('partner','Relationships','Two calendars, no free weekends','You and your partner are struggling to find time together. A counsellor has an opening on Tuesday. You need to decide what happens next.',
    'Changes at home can affect spending, support and who shares a legacy. The game does not model a property settlement.',[
      buy(1200,'Try counselling','Make time for each other',{ties:11,mood:4}),
      opt('Reserve one evening a week','More time together · fewer personal projects',{time:-5,ties:7}),
      opt('Separate households','Moving costs $2,000 · revisit your beneficiaries',{partner:false,cash:-2000,time:5,mood:-5,ties:-6})
    ],.9);
  if(dependants(s))event('camp','Family','The note from school','There is a place on the school camp. A parent volunteer can go too, but you would need to rearrange your week. The permission slip is due tomorrow.',
    'Time can sometimes replace cash. A family choice can have value even when it reduces wealth.',[
      buy(790,'Pay for camp','A first trip away from home',{joy:6,ties:6}),
      opt('Volunteer on the trip','Fee waived · lose some time and go together',{time:-6,ties:10,joy:7}),
      opt('Plan a weekend outdoors','A local adventure instead',{ties:3,health:3})
    ],2);
  if(s.children.some(v=>v>=18))event('child','Family','A call about a deposit','Your adult child has found a unit. They are short of a deposit and ask if you can help. They offer to pay you back in three years.',
    'A family loan ties up savings. It can affect your relationship as well as your ability to meet unexpected costs.',[
      buy(12000,'Give a deposit gift','No repayment expected',{ties:10,joy:6}),
      buy(8000,'Offer a smaller loan','75% chance of repayment in three years',{ties:4,after:[3,risk(.75,
        {cash:8000,note:'Your child repays the $8,000 deposit loan in full.'},
        {ties:-7,note:'A job loss means your child cannot repay the deposit loan.'})]}),
      opt('Help them review the budget','Keep your savings · spend time together',{ties:3,skill:3}),
      opt('Decline','Protect your financial boundaries',{mood:3})
    ],2);
  if(a>=29&&a<65)event('parent','Family','Mum needs a hand','Your mum needs help at home for a year. A neighbour can help on weekdays. You could cover the bill or take on the visits yourself.',
    'Caring commitments compete for time and money. Their effect can extend beyond a single year.',[
      buy(5400,'Pay for weekday support','Preserve your schedule',{ties:5}),
      opt('Visit each weekday','Give up personal time for a year',{time:-14,ties:10,after:[1,{time:14,note:'Mum is independent again. Your weekdays open up.'}]}),
      opt('Split the visits with family','More travel · shared responsibility',{cash:-800,ties:6,time:-3})
    ]);
  if(a<69&&!s.cover)event('cover','Protection','A question from a friend','A friend asks what would happen to the people you care about if you died unexpectedly. A fictional term policy is available for $680 a year.',
    'Insurance trades regular spending for protection against a large loss. This flat premium and automatic payout are game rules.',[
      opt('Take out cover','$250,000 on death before 70 · $680/yr',{cover:true,mood:4}),
      opt('Build your own reserve','Keep 75% of future spare income in cash',{save:25,skill:2}),keep
    ]);
  event('will','Legacy','Who gets what you leave?',`A family lunch turns into a conversation about inheritance. ${s.partner||s.children.length?'You sketch a plan for the people closest to you.':'Your nominated relative is currently the only recipient.'} You can revise this in your plan.`,
    'Super can pass separately from a will. This game uses a fictional combined split after accounting separately for super, property and insurance.',[
      opt('Divide it equally','Equal portions for all family recipients',{will:'equal',skill:3}),
      opt('Prioritise one person','75% to your partner or first recipient if several',{will:'first',ties:3}),
      opt('Give something back','25% to the community · split the rest equally',{will:'give',joy:5})
    ],a>=66&&!s.counts.will?7:1);
  if(s.world.eq<=-.15&&s.fund+s.super>0)event('fall','Markets','Red across the screen',`Shares lost ${pct(-s.world.eq).slice(1)} after inflation in the last year. A friend messages, “I’m out. Are you still holding?” Nobody knows what tomorrow brings.`,
    'A fall is already in your balance. Reducing exposure now changes the risk you face from here, including the risk of missing a recovery.',[
      opt('Move the portfolio to bills','Switch both accounts to cash and bills',{plan:'reserve',mood:4}),
      opt('Stick to your strategy','Keep the current allocation',{skill:3}),
      opt('Tilt towards shares','85% shares · 15% bonds in both accounts',{plan:'growth',skill:2,mood:-3})
    ],s.initial.v>=2?14:10);
  if(s.world.eq>.13)event('hype','Markets','Everyone at the barbecue is up',`Shares just returned ${pct(s.world.eq)} in real terms. A neighbour reckons the next winner will triple in a year. Their phone is full of screenshots.`,
    'Recent winners are easy to spot after the fact. A concentrated bet changes the range of future outcomes.',[
      opt('Try a speculative tilt','Both accounts · 25% speculative assets and 75% shares',{plan:'venture',mood:2}),
      opt('Diversify the portfolio','Both accounts · 60% shares · 40% bonds',{plan:'balanced',skill:3}),keep
    ],3.2);
  event('fee','Investing','Two funds, very different bills',`You have ${money(s.fund+s.super)} across your portfolio and super. A fund offers a similar mix for a lower fee than its full-service rival. Your current fee is ${(s.fee*100).toFixed(2)}% a year.`,
    'Fees reduce what is left to compound. In this comparison the funds have identical gross returns. Real funds can differ in other ways.',[
      opt('Manage the mix yourself','0.12% annual fee · some time to learn',{fee:.0012,time:-3,skill:6}),
      opt('Use the guided service','0.95% annual fee · reclaim personal time',{fee:.0095,time:4,mood:4}),keep
    ],1.3);
  event('scam','Investing','“Only three places left”',`An old friend forwards an offer to turn $2,000 into $4,000 in a month. The promoter says a licence check will take too long. Your friend has already transferred money.`,
    'Pressure and implausible guarantees are warning signs. An apparent early payout does not prove an offer is genuine.',[
      opt('Check the promoter','Spend time verifying the offer',{skill:7,ties:2,note:'The licence number belongs to another business. Your friend calls the bank.'}),
      buy(2000,'Send the money','All of it is at risk',{mood:-7,note:'The website vanishes. You lose the full $2,000.'}),
      opt('Walk away','Keep your money',{mood:2})
    ]);
  // Local opportunities combine a changing cost, setting and consequence.
  const outings=[
    ['The last ferry','A group of friends are heading to an island for a week. The last ferry leaves tomorrow.','Take the ferry','Organise a beach walk'],
    ['A table by the water','Your oldest friend is getting married interstate. You have just enough time to book a flight.','Fly to the wedding','Host a video dinner'],
    ['The road west','A cousin has a spare seat on a long drive across the Nullarbor. You would split petrol and accommodation.','Pack your bag','Meet up when they return'],
    ['A telescope in the shed','Your local astronomy club has a place on a dark-sky field trip. You would be away for five nights.','Go stargazing','Join the local night walk'],
    ['A year behind the camera','A photographer offers to teach a small group how to capture the changing seasons. The fee includes a camera.','Join the course','Borrow a camera'],
    ['Back to the old street','The house you grew up in is being sold. Your family wants to meet there for one last weekend.','Travel home','Collect everyone’s photos'],
    ['Opening night','A friend offers you a role in a travelling theatre production. You would have to cover your own accommodation.','Go on tour','Help backstage locally'],
    ['The long way round','A walking group is hiking a coastal trail over several weekends. There is room for one more.','Join the hike','Train in the local park']
  ];
  const life=[
    ['The engine light','Your car shudders at every set of lights. The mechanic has found a worn gearbox.','Book a rebuild','Try a short-term repair','Switch to public transport'],
    ['Heat through the roof','The cooling system gives up in the middle of a heatwave. You can replace it before the next hot spell.','Replace the unit','Have it serviced','Spend afternoons at the library'],
    ['A sudden move','A storm has damaged your furniture. You need somewhere to stay while the damage is assessed.','Book a serviced flat','Hire a short-term rental','Stay with friends'],
    ['A room full of boxes','A relative has left boxes of family photos and fragile furniture in storage. The lease is ending.','Arrange proper storage','Hire a small shed','Sort it all yourself'],
    ['A weekend without power','A series of local blackouts leaves you looking at backup power for essential appliances.','Buy a battery system','Buy a small backup unit','Use a neighbour’s setup'],
    ['A very old laptop','Your laptop stops booting. You need access to your records by next week.','Buy a replacement','Try a repair','Use a library computer']
  ];
  for(const [i,[title,body,yes,cheap]] of outings.entries()){
    const n=amt('trip'+i,850,3500);
    event('trip'+i,'Experience',title,body,'Time with people you care about is one use for savings. Compare the effect on your budget and your experiences.',[
      buy(n,yes,'Make lasting memories',{joy:10,ties:6,mood:6,time:-2}),
      opt(cheap,'No fee · give up a little time',{time:-3,ties:4,joy:4}),
      opt('Pass this time','Save your energy and cash',{time:4,health:2})
    ],.43);
  }
  for(const [i,[title,body,yes,cheap,free]] of life.entries()){
    const cost=amt('issue'+i,1300,4900);
    event('issue'+i,'Unexpected cost',title,body,'Paying less today leaves room for another bill. It can also create a chance of having to pay twice.',[
      buy(cost,yes,'Resolve the problem now',{mood:5,time:2}),
      opt(cheap,`${money(cost*.3)} · 45% chance of another bill`,{cash:-cost*.3,after:[2,risk(.45,
        {cash:-cost,note:`${title} — the temporary fix fails. You pay ${money(cost)}.`},{note:`${title} — the cheaper solution holds up.`})]}),
      opt(free,'No bill · give up some independence',{time:-6,mood:-2,ties:3})
    ],.45);
  }
  if(s.initial.v>=2)crossroads({s,a,working,f,rng,amt,opt,buy,risk,money,event});
  // A scenario ineligible on another path cannot consume the next random draw.
  const score=e=>e.priority>=10?-e.priority:-Math.log(Math.max(1e-10,rng('event-'+e.id)))*(1+(s.counts[e.id]||0)*1.8)/e.priority;
  pool.sort((x,y)=>score(x)-score(y));
  return pool[0];
}
 
function step(s,index,event=scene(s)){
  if(s.done||!event?.options[index]||event.options[index].reason)throw Error('Choice unavailable');
  const o=event.options[index],start=point(s),notes=[];
  s.flags['last-'+event.id]=s.age-s.first;
  s.counts[event.id]=(s.counts[event.id]||0)+1;
  apply(s,o.e,notes,event.id);settle(s,notes);
  const instant=point(s);
  const years=[];
  const speed=s.initial.speed||3;
  for(let i=0;i<speed&&!s.done;i++){
    const row=annual(s);
    years.push(row.age);
    notes.push(...row.notes.map(line=>`${row.age} · ${line}`));
    if((!s.retired&&[50,60,65,67,70,75].includes(s.age))||row.w.eq<=-.2)break;
  }
  s.story.push({start,instant,end:point(s),event,index,notes,years});
}
function tune(s,params){
  for(const key of ['mix','plan','save','buffer','spend','goal','will','cover'])if(params[key]!=null)s[key]=params[key];
  if(Object.hasOwn(params,'superMix'))s.superMix=params.superMix;
  if(params.retire)retire(s);
  if(params.move>0){const v=Math.min(params.move,s.cash);s.cash-=v;s.fund+=v}
  if(params.move<0){const v=Math.min(-params.move,s.fund);s.fund-=v;s.cash+=v}
  if(params.pay)payout(s,Math.min(params.pay,s.cash));
  normalise(s);
}
function rebuild(game,depth=game.moves.length){
  const s=create(game.spec);
  for(const m of game.moves.slice(0,depth)){
    if(m.settings)tune(s,m.settings);
    else step(s,m.choice);
  }
  return s;
}
// Investment-only replay. Preserve contributions, withdrawals and allocations
// exactly as logged, even when the simulated portfolio cannot fund a withdrawal.
function replay(s,n=10000,kind='blocks'){
  const flows=s.history.slice(1);
  const totals=[];
  let failed=0,rank=0;
  for(let i=0;i<n;i++){
    let fund=s.history[0].fund,pension=s.history[0].super,miss=false,prev=-1;
    const spec={...s.initial,mode:kind,seed:s.initial.seed+'|replay|'+i};
    for(let t=0;t<flows.length;t++){
      const row=flows[t];
      let rates=row.rates;
      if(kind!=='actual'){
        const w=market(spec,t,prev);prev=w.id;
        rates=returns(w,spec.seed,t);
      }
      const prior=s.history[t];
      const f=fund+row.startFund-prior.fund,p=pension+row.startSuper-prior.super;
      if(f<-.001||p<-.001)miss=true;
      fund=Math.max(0,f)*(1+basket(row.exposure,rates))*(1-row.feeRate)+row.fundFlow;
      pension=Math.max(0,p)*(1+basket(row.superExposure,rates))*(1-row.feeRate)+row.superFlow;
      if(fund<-.001||pension<-.001)miss=true;
      fund=Math.max(0,fund);pension=Math.max(0,pension);
    }
    const value=fund+pension;
    if(miss)failed++;
    if(value<=s.fund+s.super+.001)rank++;
    totals.push(value);
  }
  totals.sort((a,b)=>a-b);
  return {rank:rank/n,failed:failed/n,percentiles:[5,10,25,50,75,95].map(p=>[p,totals[Math.floor((n-1)*p/100)]])};
}
function badges(s){
  const awards=[
    ['First steps','Invest outside super',s.history.some(h=>h.fund>0)],
    ['Room to breathe','Reach a full year of accessible reserves',s.history.some(h=>h.Security===100)],
    ['Debt free','Clear a starting personal debt',s.history[0].debt>0&&!s.debt],
    ['Home sweet home','Own a home outright',s.home&&!s.loan],
    ['A new chapter','Retire by age 50',s.retired&&s.retired<=50],
    ['Bear witness','Live through three 20% real share falls',s.totals.crashes>=3],
    ['Seven figures','Reach $1m of real net worth',s.history.some(h=>h.net>=1e6)],
    ['Curious mind','Reach 80 knowledge points',s.skill>=80],
    ['In good company','Reach 80 relationship points',s.ties>=80],
    ['A full diary','Reach 80 experience points',s.joy>=80],
    ['Time is yours','Reach 80 free time points',s.time>=80],
    ['Second act','Change careers through your network',s.flags.network],
    ['Weatherproof','Get through 20 years without unmet costs',s.age-s.first>=20&&!s.totals.unmet],
    ['Pay it forward','Leave something to the community',s.done&&s.will==='give'&&estate(s).pool>0],
    ['Balance','Finish with all seven indicators at 50+',s.done&&Math.min(...Object.values(indicators(s)))>=50]
  ];return awards;
}
export {money,pct,net,modes,goals,weights,plans,create,scene,step,tune,rebuild,roll,market,estate,indicators,dependants,expenses,access,liquid,badges,replay,tax,annual,hazard};

const assets=['Broad shares','Government bonds','Speculative assets','Australian shares','International ex-US','Small companies','Value shares','Technology','Listed property','Gold','Cash & bills'];
function allocation(s,key='fund'){
  if(key==='super'&&s.superMix)return s.superMix;
  const v=weights(s);
  if(v.length===assets.length)return v;
  return [...v,0,0,0,0,0,0,0,100-v.reduce((a,b)=>a+b,0)];
}
function returns(w,seed,t){
  // Fictional sleeves share market risk. The independent shocks use the
  // same keyed draws on alternate branches even if no units are held.
  const z=k=>roll(seed,k,t)*2-1;
  const r=w.eq;
  return [r,w.bond,w.spec,.8*r+.2*w.house+.14*z('aus'),.85*r+.16*z('intl'),
    1.18*r+.19*z('size'),.92*r+.15*z('value'),1.28*r+.24*z('tech'),
    .45*r+.35*w.house+.2*w.bond+.13*z('reit'),-.1*r+.25*w.infl+.23*z('gold'),w.cash].map(x=>Math.max(-.98,x));
}
function basket(v,rs){
  let sum=0;
  for(let i=0;i<v.length;i++)sum+=v[i]*rs[i];
  return sum/100;
}
export {assets,allocation,returns,basket};
