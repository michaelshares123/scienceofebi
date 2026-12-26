import {assets,allocation,money,pct,net,modes,goals,weights,plans,scene,step,tune,rebuild,estate,indicators,dependants,expenses,access,liquid,badges} from './model.js';
import {harbour} from './harbour.js';
const $=q=>document.querySelector(q);
const main=$('#main'),sheet=$('#sheet');
const paths={
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15',
  die:'M8 2h8q6 0 6 6v8q0 6-6 6H8q-6 0-6-6V8q0-6 6-6ZM7 7h.6M16.5 7h.6M7 17h.6M16.5 17h.6M12 12h.5',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9.2 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14M12 17h.1',
  pin:'M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8Z',arrow:'M4 12h16m-7-7 7 7-7 7',close:'M5 5l14 14M19 5 5 19',
  sliders:'M3 6h5m4 0h9M8 4v4m-5 4h12m3 0h3m-5-2v4M3 18h3m4 0h11M8 16v4',
  check:'M4 13l5 5L21 5',share:'M8 11l8-5m-8 7 8 5M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0m14-7a3 3 0 1 1-6 0 3 3 0 1 1 6 0m0 14a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  rewind:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  star:'m12 2 3 6 7 2-5 5 1 7-6-3-6 3 1-7-5-5 7-2Z',chart:'M3 20V5m0 15h18M6 15l5-5 3 3 7-9'
};
const icon=(name,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${['pause','die'].includes(name)?2.5:1.8}" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const btn=(act,title,name='',cls='',extra='')=>`<button type="button" data-a="${act}" class="${cls}" ${extra}>${name?icon(name):''}${title}</button>`;
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const signed=n=>`${Math.round(n)>0?'+':''}${money(n)}`;
const tone=n=>n<0?'bad':n>0?'good':'';
const delta=n=>`<span class="${tone(n)}">${signed(n)}</span>`;
const rows=arr=>`<dl>${arr.map(([k,v,c])=>`<div class="row"><dt>${c?`<i class="dot" style="background:${c}"></i>`:''}${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const more=(title,html,open=false)=>`<details ${open?'open':''}><summary>${title}</summary>${html}</details>`;
const label=(title,value)=>`<div><small>${title}</small>${value}</div>`;
const box=html=>`<div class="box">${html}</div>`;
const seed=()=>`AU-${Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')}`;
const seedOK=v=>/^[A-Z0-9-]{2,30}$/.test(v);
const archiveKey='ebi-investor-life-v1';
const url=new URL(location.href);
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,storage=true,shelf=[],s,game,active,worker,timer,confirmLife=null;
function read(){
  try{return JSON.parse(localStorage.getItem(archiveKey)||'[]')}catch{storage=false;return shelf}
}
shelf=read();
function save(){
  try{
    const list=read();
    shelf=[game,...list.filter(g=>g.id!==game.id)].slice(0,12);
    localStorage.setItem(archiveKey,JSON.stringify(shelf));storage=true;
  }catch{storage=false}
}
function notice(line){
  const toast=$('#toast');
  toast.textContent=line;toast.hidden=false;
  clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,3500);
}
function close(){
  if(worker){worker.terminate();worker=null}
  if(sheet.open)sheet.close();
}
sheet.addEventListener('cancel',close);
sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left)close()});
function modal(title,body){
  if(worker){worker.terminate();worker=null}
  sheet.innerHTML=`<div class="row heading"><h2 id="sheetTitle">${title}</h2>${btn('close','','close','quiet','aria-label="Close" autofocus')}</div><div class="pad stack">${body}</div>`;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
}
function openGame(g,replace=true){
  const state=rebuild(g);
  game=g;s=state;close();
  if(replace&&location.search)history.replaceState(null,'',location.pathname);
  save();render();window.scrollTo(0,0);
}
function fresh(spec,parent=null){
  const g={id:seed(),spec:{v:2,...spec},moves:[],generation:parent?parent.generation+1:1};
  if(parent)g.family=[...(parent.family||[]),{age:s.age,pool:estate(s).pool,received:spec.inheritance}].slice(-20);
  openGame(g);
}
const shareable=()=>!['custom','sandbox'].includes(s.initial.mode)&&!game.family;
function share(){
  const p=new URL(location.href);p.hash='';p.search='';
  for(const k of ['seed','mode','speed','year','goal','v'])if(game.spec[k]!=null)p.searchParams.set(k,game.spec[k]);
  if(!game.spec.v)p.searchParams.set('v','1');
  modal('Share this starting life',`<p>Anyone with this link can start from your original position. Their decisions stay on their device. Your journal and choices stay here.</p>
    <label>Starting link<input readonly id="shareURL" value="${esc(p.href)}"></label>${btn('copy','Copy link','share','primary')}`);
}
function chart(){
  if(s.history.length<2)return '';
  const a=s.history.map(h=>h.net);
  let hi=Math.max(...a),lo=Math.min(...a),span=hi-lo||1;
  const points=a.map((v,i)=>`${6+338*i/(a.length-1)},${65-58*(v-lo)/span}`).join(' ');
  return `<svg class="chart" viewBox="0 0 350 89" role="img" aria-label="Net worth, age ${s.first} ${money(a[0])} to age ${s.age} ${money(a.at(-1))}. Low ${money(lo)}, high ${money(hi)}.">
    <defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#80e2c6" stop-opacity=".26"/><stop offset="1" stop-color="#80e2c6" stop-opacity="0"/></linearGradient></defs>
    ${[9,36,64].map(y=>`<path d="M6 ${y}h338" stroke="#344057" stroke-dasharray="3 4"/>`).join('')}
    <polygon points="6,68 ${points} 344,68" fill="url(#wash)"/><polyline fill="none" stroke="#88e1c2" stroke-width="2.5" stroke-linejoin="round" points="${points}"/>
    <line class="marker" x1="344" x2="344" y1="3" y2="69" stroke="#ffce8a" opacity=".75"/><text x="5" y="85">Age ${s.first}</text><text x="345" y="85" text-anchor="end">Age ${s.age}</text></svg>`;
}
function balance(){
  return `<div class="row"><span class="subhead">Net worth</span>${s.done?btn('report','Report','book','link'):btn('plan','Your plan','sliders','link')}</div>
    <div class="big">${money(net(s))}</div>${s.story.length?`<small>${delta(net(s)-s.history[0].net)} since age ${s.first}</small>${chart()}`:'<small>Starting balance · AUD</small>'}
    <hr class="divider">${rows([['Cash',money(s.cash),'#89e4c4'],['Investments',money(s.fund),'#9cbcff'],['Super',money(s.super),'#bb9cf7'],['Home',money(s.home),'#ffd08c'],['Debts',`<span class="${s.debt+s.loan?'bad':''}">${money(-s.debt-s.loan)}</span>`,'#fd9588']])}
    ${s.done?'':btn('investments','Choose investments','chart','wide gold')}
    ${more('Your holdings',holdings())}
    ${more('Income, costs & loans',rows([['Gross pay / yr',money(s.retired?0:s.salary)],['Usual costs / yr',money(expenses(s))],['Personal debt',money(s.debt)],['Mortgage',money(s.loan)],['Accessible savings',money(liquid(s))]])+`<p class="small">Costs exclude loan repayments. ${access(s)?'Super is available.':'Super is locked in this game.'}</p>`)}
    <div class="row footline"><span>Outside · ${plans[s.plan][0]} · ${(s.fee*100).toFixed(2)}% fee</span>${btn('journal','History','','link')}</div>`;
}
function meters(){
  const data=indicators(s),keys=Object.keys(data);
  return `<div class="row"><h3>Quality of life</h3>${btn('badges',`${badges(s).filter(x=>x[2]).length} / ${badges(s).length}`,'star','link')}</div>
    <div class="meters">${keys.map((k,i)=>`<div class="meter"><div class="row"><span>${k}</span><span>${data[k]}</span></div><i><span style="width:${data[k]}%;background:${['#88e1c2','#f7a599','#b4adfc','#f3b1d4','#ffd08c','#9ebfff','#97d2d5'][i]}"></span></i></div>`).join('')}</div>
    <small>Game scores out of 100</small>
    ${s.done?'':`<hr class="divider"><div class="row"><div><small>Your priority</small>${goals[s.goal]}</div>${btn('plan','Edit','','link')}</div>`}`;
}
function economy(){
  const w=s.world;
  return `<div class="row"><h3>${w.name}</h3>${icon('chart')}</div>
    <small>${s.age===s.first?'Opening conditions':'Past year'} · fictional economy</small>
    ${rows([['Shares',`<span class="${tone(w.eq)}">${pct(w.eq)}</span>`],['Bonds',pct(w.bond)],['Bills',pct(w.cash)],['House prices',pct(w.house)],['Inflation',pct(w.infl)]])}
    <small>Returns after inflation. ${w.source?`US market sample from ${w.source}. Housing and jobs are fictional.`:'Simulated returns.'}</small>`;
}
function motion(){return btn('pause','',paused?'play':'pause','motion',`aria-label="${paused?'Play':'Pause'} animation"`)}
function art(){
  return `<div class="picture"><canvas role="img" aria-label="Pixel art of a traveller looking over a harbour at sunset"></canvas><div class="place chip">${icon('pin',15)}${s.town}, ${s.state}</div>${motion()}</div>
    <div class="bio"><div class="age">Age ${s.age}</div><div><b>${s.retired?'Retired':s.role+' · '+money(s.salary)+'/yr'}</b><small>${s.partner?'Partnered':'Single'} · ${s.children.length?s.children.length+' '+(s.children.length===1?'child':'children'):'No children'} · ${s.home?s.loan?'Mortgage':'Own home':s.shared?'Shared rent':'Renting'}</small></div></div>
    <div class="compact row">${label('Net worth',money(net(s)))}${label('Cash',money(s.cash))}${s.done?btn('report','Report','book'):btn('investments','Invest','chart')+btn('plan','Plan')}</div>`;
}
function changes(d){
  const diff=k=>d.instant[k]-d.start[k];
  const keys=['cash','fund','super','home','debt','loan','Security','Health','Wellbeing','Relationships','Experiences','Time','Knowledge'];
  const lines=keys.filter(k=>Math.abs(diff(k))>=.5).map(k=>`${({cash:'Cash',fund:'Investments',super:'Super',home:'Home',debt:'Debt',loan:'Mortgage'})[k]||k} ${k[0]===k[0].toLowerCase()?signed(diff(k)):(diff(k)>0?'+':'')+diff(k)}`);
  return lines.join(' · ')||'No immediate balance or score change';
}
function attribution(d){
  const years=d.years.map(a=>s.history[a-s.first]);
  const sum=key=>years.reduce((n,h)=>n+h[key],0);
  const parts=[['Immediate decision',d.instant.net-d.start.net],['Take-home pay',sum('takeHome')],['Super from work, net',sum('sg')],['Income support',sum('support')],
    ['Surprises & business',sum('extra')],['Gains or losses on assets',sum('assetReturn')],['Fees',-sum('fee')],['Living costs',-sum('spend')],['Interest',-sum('interest')]];
  const residual=d.end.net-d.start.net-parts.reduce((n,[k,v])=>n+v,0);
  if(Math.abs(residual)>.005)parts.push(['Follow-ups, sale costs & unfunded needs',residual]);
  return rows(parts.filter(([k,v])=>Math.abs(v)>.005).map(([k,v])=>[k,delta(v)]))+
    '<p class="small">Transfers and loan principal move money between accounts without changing net worth. Figures are rounded.</p>';
}
function recap(d){
  const num=d.end.age-d.start.age;
  return `<div class="result"><div class="row"><b class="good">${d.event.options[d.index].title}</b><small>${num} yr${num===1?'':'s'}</small></div>
  <p>${changes(d)}</p>${d.notes.slice(0,2).map(n=>`<p>${n}</p>`).join('')}
  <p>Net worth ${delta(d.end.net-d.start.net)} including ${num===1?'this year’s':'all'} income, costs and returns.</p>
  ${more(`What happened${d.notes.length>2?' · '+(d.notes.length-2)+' more events':''}`,d.notes.slice(2).map(n=>`<p>${n}</p>`).join('')+attribution(d)+`<p>${d.event.insight}</p>${btn('journal','View yearly breakdown','book','link')}`)}</div>`;
}
function play(){
  active=scene(s);
  const i=s.story.length;
  return `${comparison()}${i?recap(s.story.at(-1)):''}
    <div class="row"><span class="eyebrow">Decision ${String(i+1).padStart(2,'0')}</span><span class="tag">${active.tag}</span></div>
    <h1 tabindex="-1">${active.title}</h1><p class="story">${active.body}</p>
    <div class="choices">${active.options.map((o,j)=>btn('choice:'+j,`<span class="letter">${'ABCDE'[j]}</span><span>${o.title}<span class="hint">${o.hint}${o.reason?' · '+o.reason:''}</span></span>${icon('arrow',19)}`,'','option',o.reason?'disabled':'')).join('')}</div>
    <div class="row footline"><span>Choose to play up to ${s.initial.speed} ${s.initial.speed===1?'year':'years'}</span>${btn('tip','Think it through','help','link')}</div>`;
}
function render(){
  main.innerHTML=`<div class="layout"><div><section class="panel">${art()}<div class="scene">${s.done?end():play()}</div></section>
    <div class="row footline"><span>${modes[s.initial.mode]} · ${storage?'Saved on this device':'Storage unavailable · do not close'}</span>${shareable()?btn('share',esc(s.initial.seed),'share','link'):'<span>Private start</span>'}</div></div>
    <aside><section class="panel">${balance()}</section><section class="panel">${meters()}</section><section class="panel">${economy()}</section></aside></div>`;
  harbour($('canvas'),s,paused);
}


const select=(name,title,dict,current)=>`<label>${title}<select name="${name}" id="${name}">${Object.entries(dict).map(([id,label])=>`<option value="${id}" ${id==current?'selected':''}>${label}</option>`).join('')}</select></label>`;
const num=(name,title,value,min=0,max=1e8,step=1)=>`<label>${title}<input type="number" inputmode="${step===1&&min>=0?'numeric':'decimal'}" name="${name}" value="${Math.round(value/step)*step}" min="${min}" max="${max}" step="${step}" required></label>`;
const check=(name,title,on=false)=>`<label class="flex"><input type="checkbox" name="${name}" ${on?'checked':''}> ${title}</label>`;
const submit=title=>`<button class="primary wide" type="submit">${title}${icon('arrow')}</button>`;
const plansList=Object.fromEntries(Object.entries(plans).map(([id,[name,a,b,c]])=>[id,id==='mix'||id==='glide'?name:`${name} · ${a}% shares, ${b}% bonds${c?', '+c+'% speculative':''}`]));
const modeNotes={
  random:'Draw an age between 18 and 65, a city, a household and a financial starting point.',
  broke:'Begin at 18–22 with $800 cash and $3,400 of debt.',
  wealthy:'Start with a $1.45 million portfolio. Decide what it is for.',
  debt:'Start with $52,000 of personal debt at 10% after inflation.',
  solo:'Raise two children on a single salary.',fire:'Start young. See whether you can retire by 50 without running out of money.',
  late:'Start in your fifties with little super and no investments.',founder:'Run a business with unpredictable profits alongside your salary.',
  storm:'Face repeated downturns and more frequent emergencies.',retired:'Start at 65–71 with no pay cheque.',
  custom:'Use approximate figures. No names or account numbers. Entries and decisions are saved in this browser.',
  history:'Replay US shares, bonds, bills and inflation from a chosen year through 2025, then continue with synthetic returns. Australian life events stay fictional.',
  blocks:'Resample five consecutive years of US stocks, bonds, bills and inflation at a time. Jobs and housing are fictional.',
  hardcore:'Play without the rewind button. This is an honour system. Restarting from a seed is possible.',
  sandbox:'Set starting balances, costs and market assumptions. The future is still uncertain.'
};
function newLife(){
  modal('Start another life',`<form class="stack" id="generate">
    ${select('mode','Starting scenario',modes,'random')}<small id="modeNote"></small>
    <div id="specific"></div>
    ${select('goal','What matters most?',goals,'balance')}
    <div class="form">${select('speed','Years per decision',{1:'1 · detailed',3:'Up to 3 · classic',5:'Up to 5 · quick'},3)}
    <label>Life seed<input name="seed" id="seed" value="${seed()}" maxlength="30" required pattern="[A-Za-z0-9\\-]{2,30}" autocapitalize="characters"></label></div>
    <small>Use the same mode, inputs and seed to repeat a start. Major market falls and retirement milestones can interrupt a turn.</small>
    ${submit('Begin this life')}</form>
    <div class="box stack"><span class="eyebrow">Featured starting life</span><h3>Adelaide · 25 · Electrician</h3><p>You inherit $30,000. One friend says invest today. Another says split it across two years.</p>${btn('featured','Try the inheritance story','arrow')}</div>
    ${btn('saves','Saved lives on this device','book')}<small>Starting a life keeps your last 12 saves, including branches. The oldest rolls off when the list is full.</small>`);
  $('#mode').onchange=modeFields;modeFields();
}
function modeFields(){
  const mode=$('#mode').value;
  $('#modeNote').textContent=modeNotes[mode];
  $('#specific').innerHTML=mode==='history'?num('year','First US market year',1973,1928,2025):
    !['custom','sandbox'].includes(mode)?'':`<div class="stack box"><div class="form">
      ${num('age','Starting age',32,18,90)}${num('salary','Gross salary / yr',75000,0,350000)}
      ${num('cash','Cash',8500)}${num('fund','Investments',12000)}${num('super','Super',48000)}${num('debt','Personal debt',0)}
      ${num('home','Home value',0)}${num('loan','Mortgage',0)}${num('rent','Base rent / yr if renting',18500,0,300000)}
      ${num('basics','Other essentials / yr',19000,1000,300000)}
      ${num('spend','Extras / yr',3500,0,100000)}${num('children','Children',0,0,8)}
      ${check('partner','Have a partner')}${check('retired','Already retired')}
    </div>${mode==='sandbox'?`${num('premium','Change to yearly nominal share returns (percentage points)',0,-10,10,.5)}${num('fee','Portfolio fee (% per year)',.35,0,4,.01)}
      ${select('plan','Starting allocation',Object.fromEntries(Object.entries(plansList).filter(([k])=>k!=='mix')),'balanced')}`:''}
      <small>Amounts in AUD for your share only. Children’s ages, location and future events are generated. Retirees receive no salary. Ages 75+ are retired automatically.</small></div>`;
}
function submitNew(form){
  const d=Object.fromEntries(new FormData(form));
  const spec={seed:d.seed.toUpperCase(),mode:d.mode,speed:+d.speed,goal:d.goal};
  if(!seedOK(spec.seed))return;
  if(d.year)spec.year=+d.year;
  if(d.age){
    for(const k of ['age','salary','cash','fund','super','debt','home','loan','rent','basics','spend','children'])spec[k]=+d[k];
    if(spec.loan&&!spec.home){form.elements.home.setCustomValidity('Enter the home value for this mortgage.');form.elements.home.reportValidity();return}
    spec.retired=!!d.retired||spec.age>=75;spec.partner=!!d.partner;
    if(d.plan){spec.plan=d.plan;spec.fee=+d.fee/100;spec.premium=+d.premium}
  }
  fresh(spec);
}
function plan(){
  modal('Your plan',`<form id="strategy" class="stack">
    <div class="row">${label('Cash',money(s.cash))}${label('Investments',money(s.fund))}${label('Super',money(s.super))}</div>
    ${btn('investments','Choose investments','chart','gold wide')}
    <div class="form">${num('save','Invest spare income (%)',s.save,0,100)}${num('buffer','Cash buffer (months)',s.buffer,0,36)}
      ${num('spend','Extras budget / yr',s.spend,0,100000)}${num('pay','Repay debt now',0,0,Math.floor(Math.min(s.cash,s.debt+s.loan)))}</div>
    <div class="form">${select('direction','Move money now',{invest:'Cash to investments',sell:'Investments to cash'},'invest')}${num('amount','Transfer amount',0,0,Math.max(1e8,Math.ceil(s.fund+s.cash)))}</div>
    <small>Personal debt comes first. The game invests your chosen share of spare income once the buffer is covered. Your existing cash stays put unless you transfer it.</small>
    ${select('goal','What matters most?',goals,s.goal)}
    ${select('will','Fictional inheritance split',{equal:'Equal family shares',first:'75% to first recipient if several',give:'25% to community, rest to family'},s.will)}
    ${s.age<70?check('cover','Term life cover · $680/yr for $250,000 before 70',s.cover):''}
    ${!s.retired?check('retire','Retire now and end employment income for life'):''}
    <div class="small">No time passes when saving your plan. Changes apply to this life. ${s.initial.mode==='hardcore'?'Retirement cannot be undone here.':''}</div>
    ${submit('Apply plan')}</form>`);
}
function applyPlan(form){
  const d=Object.fromEntries(new FormData(form));
  const invalid=(field,line)=>{form.elements[field].setCustomValidity(line);form.elements[field].reportValidity()};
  const move=d.amount*(d.direction==='invest'?1:-1);
  if(move>0&&move+Number(d.pay)>s.cash||-move>s.fund)return invalid('amount','The transfers and debt payment exceed your available balance.');
  const settings={save:+d.save,buffer:+d.buffer,spend:+d.spend,pay:+d.pay,
    move,cover:!!d.cover,will:d.will,retire:!!d.retire,goal:d.goal};
  tune(s,settings);game.moves.push({settings});close();save();render();notice('Plan updated. No time has passed.');
}
function saves(){
  const list=shelf.map((g,i)=>`<div class="row box"><div><b>${modes[g.spec.mode]} · ${esc(g.spec.seed)}</b><small>${g.moves.filter(m=>!m.settings).length} decisions · Generation ${g.generation} ${g.id===game.id?'· Current':''}</small></div>${btn('resume:'+i,g.id===game.id?'Return':'Open')}</div>`).join('');
  modal('Saved lives',`<small>These saves are stored in this browser. Clearing site data will remove them.</small>${list}${btn('clear','Delete all saved lives','','quiet')}`);
}
function logRows(d){
  return d.years.map(age=>{
    const r=s.history[age-s.first];
    return more(`Age ${age-1} to ${age} · ${r.w.name} · ${money(r.net)}`,
      `<small>${r.w.source?'US market year '+r.w.source:'Fictional market'} · shares ${pct(r.w.eq)}, bonds ${pct(r.w.bond)}, CPI ${pct(r.w.infl)}</small>`+
      `<p>Outside super ${pct(r.fundReturn)} after fees</p><small>${breakdown(r.exposure)}</small><p>Super ${pct(r.superReturn)} after fees</p><small>${breakdown(r.superExposure)}</small>`+
      rows([['Gross pay',money(r.pay)],['Tax incl. employer contributions',money(r.tax)],['Employer super after tax',money(r.sg)],['Fictional income support',money(r.support)],
        ['Surprises & business',signed(r.extra)],['Living costs',money(r.spend)],['Interest',money(r.interest)],['Mortgage principal',money(r.principal)],
        ['Fees',money(r.fee)],['New automatic investments',money(r.invest)],['Cash',money(r.cash)],['Outside super',money(r.fund)],['Super',money(r.super)],['Net worth',money(r.net)]])
    );
  }).join('');
}
function inspectAge(year){
  const h=s.history[year-s.first];
  return `<div class="row"><b>Age ${h.age}</b><b>${money(h.net)}</b></div><small>Cash ${money(h.cash)} · Investments ${money(h.fund)} · Super ${money(h.super)}<br>Home ${money(h.home)} · Loans ${money(h.debt+h.loan)}</small>${h.w?`<small>${h.w.name} · Shares ${pct(h.w.eq)} · Bonds ${pct(h.w.bond)}</small>`:''}`;
}
function ageSlider(){
  if(s.history.length<2)return '';
  return `<label>Explore a year<input type="range" min="${s.first}" max="${s.age}" value="${s.age}" id="scrub"></label><output id="ageRead" for="scrub">${inspectAge(s.age)}</output>`;
}
function journal(){
  modal('Life journal',`<div class="row"><span class="eyebrow">Generation ${game.generation} · ${s.story.length} choices</span>${btn('saves','Saved lives','book')}</div>
    ${box(`Started at ${s.first} with ${money(s.history[0].net)}. ${s.done?'Finished':'Now'} at ${s.age} with ${money(net(s))}.${chart()}${ageSlider()}`)}
    <div class="tools">${btn('badges','Milestones','star')}${btn('csv','Yearly CSV')}${btn('report','Life report')}</div>
    ${game.family?.length?more('Family history',game.family.map((p,i)=>`<p>Generation ${game.generation-game.family.length+i} ended at ${p.age}. Received ${money(p.received)} of ${money(p.pool)}.</p>`).join('')):''}
    <div class="log">${[...s.story].reverse().map((d,j)=>{
      const i=s.story.length-j-1;
      return `<details class="box" ${j===0?'open':''}><summary>Age ${d.start.age} · ${d.event.title}<small>${d.event.options[d.index].title} · ${delta(d.end.net-d.start.net)}</small></summary><div class="stack">
        <p>${changes(d)}</p>${d.notes.map(n=>`<small>${n}</small>`).join('')}<p>${d.event.insight}</p>${attribution(d)}
        ${s.initial.mode!=='hardcore'?btn('rewind:'+i,'Replay from this decision','rewind'):''}</div>${logRows(d)}</details>`;
    }).join('')||'<p>Your first choice will appear here with a breakdown of each year.</p>'}</div>`);
}
function rewind(i){
  const d=s.story[i];
  modal('Try another path',`<p>Start again at age ${d.start.age}, just before “${d.event.title}”. Your original path stays in Saved lives. The market and lifespan stay the same. New choices may unlock different events.</p>${btn('branch:'+i,'Create a branch','rewind','primary')}`);
}
function branch(i){
  let count=0;
  const n=game.moves.findIndex(m=>!m.settings&&count++===i);
  const reference={from:s.story[i].start.age,title:s.story[i].event.options[s.story[i].index].title,
    history:s.history.map(v=>[v.age,v.net,v.Experiences,v.Relationships,v.Time])};
  openGame({...game,id:seed(),reference,moves:game.moves.slice(0,n)});
}
function comparison(){
  const ref=game.reference;
  if(!ref)return '';
  const original=ref.history.find(v=>v[0]===s.age);
  return box(`<b>Alternate path from age ${ref.from}</b><small>Original choice · ${esc(ref.title)}</small>`+
    (original?rows([['Original net worth',money(original[1])],['Difference now',delta(net(s)-original[1])],...['Experiences','Relationships','Time'].map((k,i)=>[k+' difference',indicators(s)[k]-original[i+2]+' pts'])]):`<p>Your original path stopped at age ${ref.history.at(-1)[0]}.</p>`)+`<small>Differences include all later choices on this branch.</small>`);
}


function legacy(){
  const e=estate(s);
  return `<h3>What you leave behind</h3>${rows([['Cash, investments & home',money(s.cash+s.fund+s.home)],['Mortgage & other debts',money(-s.debt-s.loan)],['Funeral, administration & sale',money(-e.costs)],['Ordinary estate after costs',money(Math.max(0,e.ordinary))],...(e.ordinary<0?[['Uncovered estate costs or debt',money(-e.ordinary)]]:[]),['Separate super benefit',money(s.super)],['Separate life cover',money(e.insurance)],['Combined legacy',money(e.pool)]])}
    <hr class="divider">${rows(e.shares.map(v=>[v.label,money(v.display)]))}
    <small>Fictional split before any beneficiary tax. Real super and insurance can pass separately from your will. No probate or tax advice.</small>`;
}
function reflection(){
  const d=indicators(s),t=s.totals;
  const text={
    people:`Your relationship score moved from ${s.history[0].Relationships} to ${d.Relationships}.`,
    explore:`You finished with ${d.Experiences} experience points, starting at ${s.history[0].Experiences}.`,
    freedom:`You had ${s.retired?s.age-s.retired:0} years in retirement and finished with ${d.Time} time points.`,
    legacy:`Your combined legacy was ${money(estate(s).pool)} before any beneficiary tax.`,
    secure:`Your costs exceeded available funds on ${t.yearsShort} occasions, leaving ${money(t.unmet)} uncovered.`,
    balance:`Time ${d.Time}/100, relationships ${d.Relationships}/100 and financial security ${d.Security}/100.`
  };
  const bears=s.story.filter(d=>d.event.id==='fall');
  return `<p><b>${goals[s.goal]}</b> was your priority. ${text[s.goal]}</p>
    <p>${t.crashes} years saw a real share loss of at least 20%. ${bears.length?`You switched to bills ${bears.filter(d=>d.index===0).length} of the ${bears.length} times a sell-off prompted a decision.`:'You did not face a sell-off decision.'} You sold ${money(t.lossSales)} of investments to cover gaps during market falls of over 15%.</p>
    <p>${t.unmet?`${money(t.unmet)} in needs went unfunded. A positive final balance can hide earlier hardship.`:'Your modelled spending was covered, including any borrowing.'}</p>
    <small>These are observations from this playthrough. They do not measure your personality or investing skill.</small>`;
}
function totals(){
  const t=s.totals;
  return rows([['Gross earnings',money(t.pay)],['Tax on earnings & employer super',money(t.tax)],['Employer super after tax',money(t.sg)],['Real asset gains before fees',signed(t.returns)],['Investment fees',money(t.fees)],['Interest paid',money(t.interest)],['Recurring costs & property fees',money(t.cost)],['Super drawn for gaps',money(t.draw)],['Fictional support',money(t.support)],['Unmet costs',money(t.unmet)],['Income shocks',t.shocks],['Surprise gifts / bills',t.good+' / '+t.bad]]);
}
function end(){
  const e=estate(s);
  return `<div class="stack"><span class="eyebrow">Generation ${game.generation} · Life in review</span>
    <h1 tabindex="-1">Your story ends at ${s.age}</h1>
    <p class="story">You died at ${s.age}${s.age===110?' at the game’s age limit':''}. ${s.retired?`You retired at ${s.retired} and lived ${s.age-s.retired} more years.`:'You were still working.'} Over ${s.age-s.first} years, your net worth changed by ${signed(net(s)-s.history[0].net)}.</p>
    ${recap(s.story.at(-1))}${comparison()}${reflection()}
    ${box(legacy())}
    <div class="tools">${btn('heir','Continue as an heir','arrow','primary')}${btn('new','New life','die')}</div>
    ${s.initial.mode==='hardcore'?'':btn('journal','Rewind a decision','rewind')}
    ${btn('luck','Try 10,000 other markets','chart')}
    ${btn('report','Download lifetime report','book')}${more('Lifetime totals',totals())}</div>`;
}
function heirs(){
  const e=estate(s);
  modal('The next generation',`<p>Start a fresh Australian life for a younger family member. Their own salary and assets are generated. Their inheritance is added once as cash. A child under 18 starts at 18 with their share held flat until then.</p>
    ${e.shares.map((v,i)=>{
      if(v.label==='Partner'||v.label==='Community fund')return '';
      const age=s.children[i-(s.partner?1:0)]||18;
      return btn('heir:'+i,`${v.label} · inherit ${money(v.display)}`,'arrow','',age>=100?'disabled':'');
    }).join('')||'<p>No younger family member received a share in this story. You can begin a new family with New life.</p>'}
    <small>Each generation is a separate fictional run. Earlier generations’ market years and policies do not extend into a real forecast.</small>`);
}
function inherit(i){
  const e=estate(s),age=Math.max(18,s.children[i-(s.partner?1:0)]||18);
  fresh({seed:seed(),mode:'random',age,inheritance:e.shares[i].value,retired:age>=70,goal:s.goal,speed:s.initial.speed},game);
}
function luck(){
  modal('What if markets changed?',`<p>Replay the investment accounts and super with your actual timing, mix, fees, deposits and withdrawals. Each run keeps the same length of life.</p>
    ${btn('run:blocks','10,000 historical block samples','chart','primary')}${btn('run:random','10,000 simulated markets','chart')}
    <div id="samples" aria-live="polite"></div>
    <small>Blocks use five linked years of US data. Simulated markets use fictional economic regimes. Cash outside the portfolio, housing and debt are excluded. Your decisions do not adapt if the money runs short. This isolates market risk and cannot rank your skill.</small>`);
}
function run(kind){
  if(worker)worker.terminate();
  const target=$('#samples');target.textContent='Replaying 10,000 paths…';
  worker=new Worker(new URL('./paths.js',import.meta.url),{type:'module'});
  worker.onmessage=({data:d})=>{
    target.innerHTML=box(`<h3>${kind==='blocks'?'Historical blocks':'Simulated markets'}</h3>
      <p>Your final invested balance was ${money(s.fund+s.super)}. ${(d.rank*100).toFixed(1)}% of paths ended at or below it.</p>
      ${rows(d.percentiles.map(([p,v])=>[p===50?'Median':`${p}th percentile`,money(v)]))}
      <p>In ${(100*d.failed).toFixed(1)}% of paths the accounts could not meet at least one withdrawal. Each account is tested separately and stops at zero when it falls short. Later deposits can still build a balance.</p>
      <small>5th percentile means roughly 5 in 100 simulated outcomes were at or below this balance.</small>`);
    worker.terminate();worker=null;
  };
  worker.onerror=()=>target.textContent='This browser could not start the replay worker. Your saved life is unchanged.';
  worker.postMessage({s,kind});
}
function achievements(){
  modal('Milestones',`<p>These are things to notice along the way. There is no winning balance.</p>`+
    badges(s).map(([name,rule,ok])=>`<div class="flex box ${ok?'good':'muted'}">${icon(ok?'check':'star')}<div><b>${name}</b><small>${rule}</small></div></div>`).join(''));
}
function download(name,text,type){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type}));
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function csv(){
  const fields=['age','net','cash','fund','super','home','loan','debt','pay','tax','sg','spend','interest','principal','support','fee','extra','invest','Security','Health','Wellbeing','Relationships','Time','Experiences','Knowledge'];
  fields.push('fundReturn','superReturn');
  download('investor-life.csv',[fields.join(',')+',real_shares_pct,real_bonds_pct,CPI_pct,US_sample_year,outside_mix,super_mix',
    ...s.history.map(r=>fields.map(k=>r[k]?.toFixed(2)??'').join(',')+','+(r.w?[r.w.eq,r.w.bond,r.w.infl].map(v=>(100*v).toFixed(3)).join(',')+','+(r.w.source||'')+','+breakdown(r.exposure)+','+breakdown(r.superExposure):',,,,,'))].join('\r\n'),'text/csv');
}
function annualTable(){
  return `<div id="timeline"><table><caption>Annual balances in today’s AUD</caption><thead><tr><th>Age</th><th>Cash</th><th>Portfolio</th><th>Super</th><th>Home</th><th>Loans</th><th>Net worth</th></tr></thead><tbody>${s.history.map(v=>`<tr><td>${v.age}</td>${[v.cash,v.fund,v.super,v.home,v.loan+v.debt,v.net].map(n=>`<td>${money(n)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function report(){
  modal('Life report',`<div class="tools">${btn('download','Save HTML report','book','primary')}${btn('csv','Save annual CSV')}</div>
    <small>Open the saved HTML in a browser and use Print to save a PDF. No network connection is required to read it.</small>
    <div id="reportBody" class="stack"><h2>The Investor’s Life</h2><div>${modes[s.initial.mode]} · Generation ${game.generation} · ${esc(s.initial.seed)}</div>
      <p>Age ${s.first} to ${s.age} · ${s.done?'Life ended':'In progress'} · ${s.town}, ${s.state}<br>
      Opening net worth ${money(s.history[0].net)} · Closing net worth ${money(net(s))}</p>
      ${chart()}${holdings()}${comparison()}${s.done?reflection()+legacy():''}<h3>Totals since age ${s.first}</h3>${totals()}
      <h3>Decision journal</h3>${s.story.map(d=>box(`<b>Age ${d.start.age} · ${d.event.title}</b><p>${d.event.body}</p><p>${d.event.options[d.index].title} · ${changes(d)}</p>
      <p>${d.notes.join(' ')}</p><p>Age ${d.end.age} · ${money(d.end.net)} net worth</p><p>${d.event.insight}</p>`)).join('')}
      ${more('Annual balances',annualTable())}
      <h3>Starting assumptions</h3><p>${esc(JSON.stringify(s.initial))}</p>
      ${modelText()}</div>`);
}
function exportHTML(){
  const content=$('#reportBody').cloneNode(true);
  for(const el of content.querySelectorAll('details'))el.open=true;
  download('investor-life.html',`<!doctype html><html lang="en-AU"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Investor’s Life · report</title>
    <style>body{margin:5% auto;padding:0 5%;max-width:720px;font:16px/1.5 system-ui;color:#14283f;overflow-wrap:anywhere}h2,h3{color:#0c6962}.box{border-top:1px solid #aaa;padding:14px 0;break-inside:avoid}table{width:100%;border-collapse:collapse;text-align:right;font-size:12px}td,th{padding:3px;border-bottom:1px solid #ddd}#timeline{overflow:auto}.chart{width:100%;max-width:490px;background:#19243a}.chart text{fill:white;font-size:11px}dl .row{display:flex;justify-content:space-between}small,summary{display:block;margin:12px 0}</style><body>${content.innerHTML}</body></html>`,'text/html');
}


function help(){
  modal('How to play',`<p>You're dropped into a fictional life in Australia. There’s no single way to win. Try to improve what matters to you before your time runs out.</p>
    ${box('<h3>1. Read the situation</h3><p>Choose a response. The hint shows costs or trade-offs. Some effects arrive years later. If you cannot afford an optional purchase, it stays grey.</p>')}
    ${box('<h3>2. Follow the consequences</h3><p>Each choice advances time. Unexpected bills, good breaks and market moves happen on the way. Your journal keeps the numbers for every year.</p>')}
    ${box('<h3>3. Make a plan</h3><p>Use Invest to choose holdings and Plan to change spending, insurance or priorities at any time. Check the balances and wellbeing scores below the story on a phone.</p>')}
    ${box('<h3>4. Try a different path</h3><p>Your lifespan is hidden. At death you can pass on your legacy, compare markets or use the journal to rewind. New life offers different challenges and a custom start.</p>')}
    <small>No account or purchase. This device keeps up to 12 lives. These illustrations are educational and do not give financial advice.</small>
    ${btn('model','Assumptions & sources','book')}${btn('close','Back to your life','arrow','primary')}`);
}
function modelText(){
  const links=[
    ['Moneysmart · income tax','https://moneysmart.gov.au/work-and-tax/income-tax'],
    ['Moneysmart · super contributions','https://moneysmart.gov.au/grow-your-super/super-contributions'],
    ['Moneysmart · accessing super','https://moneysmart.gov.au/how-super-works/getting-your-super'],
    ['Moneysmart · super death benefits','https://moneysmart.gov.au/how-super-works/claiming-a-super-death-benefit'],
    ['Services Australia · Age Pension','https://www.servicesaustralia.gov.au/age-pension'],
    ['ABS · life tables and life expectancy','https://www.abs.gov.au/statistics/people/population/life-expectancy/2022-2024'],
    ['Aswath Damodaran, NYU · historical returns','https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/histretSP.html'],
    ['Federal Reserve Bank of Minneapolis · CPI','https://www.minneapolisfed.org/about-us/monetary-policy/inflation-calculator/consumer-price-index-1913-'],
    ['NBER · life-cycle investing and human capital','https://www.nber.org/papers/w34966']
  ];
  return `<p>Educational simulation only. No personal financial, legal, insurance or tax advice. Amounts are AUD in starting-year purchasing power. All future prices, event chances, household costs and scores are game assumptions.</p>
  ${more('How a year works',`<p>Choices happen first. Cash and existing holdings earn a real return. The game adds pay after income tax and employer super after contributions tax, then settles shocks, costs, interest and mortgage principal. New savings start earning investment returns next year.</p>
    <p>Example: if $1,000 earns 10% while prices rise 5%, its buying power is $1,100 ÷ 1.05, about $1,048 before fees. Cash can lose buying power too.</p>
    <p>Cash gaps use investments, then released super. A large shortage may force a home sale if there is equity. Personal debt can fill gaps up to a $24,000 balance. Starting debt may be higher. Interest is 10% real. Unmet needs are recorded, with a wellbeing and health cost. Each year cash above $1,000 pays personal debt first. A share of remaining annual surplus is invested after the cash buffer.</p>`)}
  ${more('Work, housing and retirement',`<p>One person’s finances. A partner shares child costs and may inherit. Their earnings and assets are excluded. Children stop affecting regular costs at 18. Property maintenance costs 0.9% each year. New purchases use a 20% deposit, 4% purchase costs and a 30-year variable loan. Principal and interest are recalculated annually at a simulated 0.5–8% real rate. Sales cost 3%.</p>
    <p>The game freezes the Australian 2026–27 resident income tax brackets in real terms for salary alone. It omits Medicare, offsets, deductions, benefit taxes, capital gains, franking and tax on portfolio earnings. Employer contributions are simplified to 12% of up to $200,000 of salary, less 15% contributions tax. The earnings ceiling is a game choice. Personal contributions are after tax. Caps, catch-up rules, minimum withdrawals and special release conditions are omitted.</p>
    <p>Super is accessible when retired at 60 or from 65 regardless of work. Employment ends by 75. From 67 a retired character receives fictional support up to $29,200/yr, reduced by 6 cents per dollar of cash, investments and super above $280,000. This is a game safety net. It does not calculate Age Pension eligibility or rates.</p>`)}
  ${more('Markets, fees and historical data',`<p>Sixteen invented economic conditions link wages, house prices, job disruptions, share and bond returns and inflation. A state has a 41% chance of being retained before drawing again (8% for panic). Chance events are keyed to your seed and elapsed year. Their effects depend on your circumstances. These probabilities are uncalibrated.</p>
    <p>The accounts rebalance annually to their selected weights. Fees come off after returns. The speculative asset multiplies the real share return by 1.6, adds a random shock and clips the result between −97% and +200%. It is fictional.</p>
    <p>Historical modes use 1928–2025 US S&amp;P 500 returns including dividends, 10-year US Treasury bond returns, three-month bills and changes in annual average US CPI. Returns are converted to purchasing power, with no currency adjustment. Housing, jobs and loan rates remain fictional. Historical mode switches to simulated returns after 2025. Block mode samples overlapping five-year windows with replacement. Past US returns cannot predict Australian outcomes.</p>`)}
  ${more('Life scores, mortality and inheritance',`<p>Security compares cash plus 75% of investments and 50% of accessible super, less personal debts, with one year of regular costs. Scores range from 0 to 100. Other scores reflect game choices, time, health, spending and hardship. They are invented indicators.</p>
    <p>Each year uses a fictional chance of death equal to 0.00045 + 0.0029 × exp((age − 50) / 9.35), capped at 65%. The last possible age is 110. Death is recorded at year end. Health affects work capacity, not the death draw. The curve is not fitted to ABS data. It cannot estimate anyone’s lifespan.</p>
    <p>After death the game sells the home, subtracts debt and $8,500 of costs, and floors the ordinary estate at zero. Separate super and any fictional insurance are added for a combined illustration. No death-benefit tax, disputes or legal tests are modelled. A real will may not control super. Check the official sources below.</p>`)}
  ${more('Investment option assumptions',investmentRules())}
  <h3>Sources & further reading</h3>${links.map(([name,href])=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`).join(' ')}`;
}
let lastChoice=-1000;
function choose(index){
  if(s.done||performance.now()-lastChoice<370)return;
  lastChoice=performance.now();
  const old=badges(s).filter(b=>b[2]).length;
  step(s,index,active);game.moves.push({choice:index});save();render();
  const d=s.story.at(-1);
  $('#announce').textContent=`Age ${s.age}. ${changes(d)}. ${d.notes.join(' ')} Net worth ${money(net(s))}.`;
  if(!s.done&&badges(s).filter(b=>b[2]).length>old)notice('Milestone reached · see Journal');
  $('h1').focus({preventScroll:true});
  if(matchMedia('(max-width:740px)').matches||$('.scene').getBoundingClientRect().top<0) $('.bio').scrollIntoView({block:'start'});
}
function deleteAll(){
  try{localStorage.removeItem(archiveKey);shelf=[];storage=false;close();render();notice('Saves cleared. Your next action will save this life again.')}catch{notice('Could not clear storage.')}
}
document.addEventListener('input',e=>{
  if(e.target.id==='scrub'){
    const year=+e.target.value;
    $('#ageRead').innerHTML=inspectAge(year);
    const x=6+338*(year-s.first)/(s.age-s.first);
    const marker=$('#sheet .chart .marker');
    marker.setAttribute('x1',x);marker.setAttribute('x2',x);
  }
  if(e.target.form)for(const field of e.target.form.elements)field.setCustomValidity?.('')});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='strategy')applyPlan(e.target);
  if(e.target.id==='generate')submitNew(e.target);
});
document.addEventListener('click',async e=>{
  const button=e.target.closest('button[data-a]');if(!button||button.disabled)return;
  const [a,i]=button.dataset.a.split(':');
  const actions={
    investments,new:newLife,featured:()=>fresh({mode:'random',seed:'AU-U19PD',speed:3,goal:'balance'}),close,plan,journal,share,saves,help,report,csv,download:exportHTML,luck,heir:()=>i===undefined?heirs():inherit(+i),
    run:()=>run(i),model:()=>modal('Assumptions & sources',modelText()),badges:achievements,
    choice:()=>choose(+i),rewind:()=>rewind(+i),branch:()=>branch(+i),resume:()=>openGame(shelf[+i]),
    pause:()=>{paused=!paused;$('.motion').outerHTML=motion();harbour($('canvas'),s,paused);$('.motion').focus({preventScroll:true})},
    tip:()=>modal('Think it through',`<p>${active.insight}</p>${balance()}${btn('close','Back to the choice')}`),
    clear:()=>modal('Delete all saves?',`<p>This removes all saved lives in this browser. Your current life stays open in memory. You can download its report first.</p>${btn('close','Cancel')}${btn('delete','Delete all saved lives')}`),
    delete:deleteAll,shared:()=>fresh(confirmLife),
    copy:async()=>{const input=$('#shareURL');input.select();try{await navigator.clipboard.writeText(input.value);button.textContent='Copied'}catch{button.textContent='Select and copy the link above'}}
  };if(Object.hasOwn(actions,a))await actions[a]();
});
$('#journal').innerHTML=icon('book')+'<span>Journal</span>';$('#journal').setAttribute('aria-label','Journal');
$('#help').innerHTML=icon('help',21);$('#new').innerHTML=icon('die')+'<span>New life</span>';$('#new').setAttribute('aria-label','New life');
const query=url.searchParams;
if(seedOK(query.get('seed')||'')&&Object.hasOwn(modes,query.get('mode'))&&!['sandbox','custom'].includes(query.get('mode'))){
  confirmLife={v:query.get('v')==='1'?1:2,mode:query.get('mode'),seed:query.get('seed'),speed:[1,3,5].includes(+query.get('speed'))?+query.get('speed'):3,
    goal:Object.hasOwn(goals,query.get('goal'))?query.get('goal'):'balance'};
  if(confirmLife.mode==='history')confirmLife.year=Math.trunc(Math.min(2025,Math.max(1928,Number(query.get('year'))||1973)));
}
try{
  if(shelf.length){
    openGame(shelf[0]);
    if(confirmLife)modal('A shared starting life',`<p>${modes[confirmLife.mode]} · ${confirmLife.seed}. Your current life will stay in Saved lives.</p>${btn('shared','Start the shared life','die','primary')}${btn('close','Keep playing my current life')}`);
  }else fresh(confirmLife||{mode:'random',seed:seed(),speed:3,goal:'balance'});
}catch(err){
  console.error(err);
  main.innerHTML='<section class="panel pad"><h1>Unable to load this life</h1><p>Try a new starting position. Existing saves will be kept where possible.</p><button data-a="new">New life</button></section>';
}


function breakdown(v){
  return v.map((x,i)=>x?`${x}% ${assets[i]}`:'').filter(Boolean).join(' · ');
}
function holdings(){
  return ['fund','super'].map(k=>`<p><b>${k==='fund'?'Outside super':'Super'} · ${money(s[k])}</b><small>${breakdown(allocation(s,k))}</small></p>`).join('');
}
function investments(){
  const presets={mix:'Pick my own',balanced:'Balanced',growth:'Growth',shares:'All broad shares',cautious:'Defensive',reserve:'Cash & bills',venture:'Speculative tilt',glide:'Reduce shares with age',diverse:'Australian & global shares',factor:'Small & value tilt'};
  const explain=['Diversified share market','Interest and changing bond prices','Large, unpredictable swings','Shares linked to the local economy','Shares outside the US','Smaller listed businesses','Lower-priced shares relative to fundamentals','Concentrated sector exposure','Property traded on an exchange','A volatile commodity','Money held inside this account'];
  const mix=['fund','super'].map(k=>allocation(s,k));
  modal('Choose investments',`<form class="stack" id="invest">
    <small>Set each account to 100%. New contributions follow your mix. To invest cash from the bank, use Your plan.</small>
    ${select('outside','Outside super · '+money(s.fund),presets,s.plan)}
    ${select('inside','Super · '+money(s.super),{follow:'Match outside super',...Object.fromEntries(Object.entries(presets).filter(([id])=>id!=='glide'))},s.superMix?'mix':'follow')}
    <div class="weights">
    <div class="wrow totals"><strong>Allocated</strong><b id="t0"></b><b id="t1"></b></div>
    <div class="wrow small"><span>Investment</span><span>Outside %</span><span>Super %</span></div>
    ${assets.map((title,i)=>`<div class="wrow"><div>${title}<small>${explain[i]}</small></div>${mix.map((v,j)=>`<label><input aria-label="${title} ${j?'super':'outside'} %" id="wt${j}-${i}" type="number" min="0" max="100" step="0.1" required inputmode="decimal" value="${v[i]}"><small id="amt${j}-${i}"></small></label>`).join('')}</div>`).join('')}
    </div><div class="small" id="mixStatus" role="status"></div>
    ${submit('Apply investments')}
    <small>Annual rebalancing · ${(s.fee*100).toFixed(2)}% annual fee on each account. No trading taxes. A story choice that switches both accounts replaces these settings.</small>
    ${more('How returns work',investmentRules())}</form>`);
  const selectors=[$('#outside'),$('#inside')];
  const field=(j,i)=>$('#wt'+j+'-'+i);
  const read=j=>assets.map((_,i)=>field(j,i).valueAsNumber);
  function update(){
    const follow=selectors[1].value==='follow';
    let valid=true;
    for(let j=0;j<2;j++){
      assets.forEach((_,i)=>{
        const input=field(j,i);
        if(follow&&j)input.value=field(0,i).value;
        input.disabled=Boolean((follow&&j)||selectors[j].value==='glide');
        $('#amt'+j+'-'+i).textContent=money((j?s.super:s.fund)*Number(input.value)/100);
      });
      const sum=Math.round(read(j).reduce((a,b)=>a+b,0)*10)/10;
      const ok=sum===100;
      const out=$('#t'+j);
      out.textContent=Number.isFinite(sum)?sum+'%':'—';out.className=ok?'good':'bad';
      valid=valid&&ok;
    }
    $('#mixStatus').textContent=valid?'Both accounts are fully allocated.':'Each column needs exactly 100%. Enter 0 for unused options.';
    $('#invest button[type=submit]').disabled=!valid;
  }
  selectors.forEach((sel,j)=>{
    sel.onchange=()=>{
      let v=sel.value;
      const next=v==='diverse'?[0,0,0,30,70,0,0,0,0,0,0]:v==='factor'?[50,10,0,10,0,15,15,0,0,0,0]:
        ['follow','mix'].includes(v)?read(j):allocation({...s,plan:v});
      next.forEach((x,i)=>field(j,i).value=x);update();
    };
    assets.forEach((_,i)=>field(j,i).oninput=()=>{sel.value='mix';update()});
  });
  update();
  $('#invest').onsubmit=e=>{
    e.preventDefault();
    if($('#invest button[type=submit]').disabled)return;
    const settings={plan:Object.hasOwn(plans,selectors[0].value)?selectors[0].value:'mix',
      mix:read(0),superMix:selectors[1].value==='follow'?null:read(1)};
    tune(s,settings);game.moves.push({settings});save();close();render();
    notice('Investments updated for the next year.');
  };
}
function investmentRules(){
  return `<p>These are fictional investment options. Only broad shares, government bonds and bills use US market data in historical and block modes. Other returns are simulated in every mode. No individual fund, ETF or super provider is tracked.</p>
  <p>Each extra option combines a market move with its own random shock. For example, technology takes 1.28 times the broad share return plus a shock between −24 and +24 percentage points. Its performance can diverge from the market in either direction.</p>
  ${rows([['Australian','80% shares + 20% housing ±14 pts'],['Ex-US','85% of share return ±16 pts'],['Small','118% of share return ±19 pts'],['Value','92% of share return ±15 pts'],['Listed property','45% shares + 35% housing + 20% bonds ±13 pts'],['Gold','−10% of share return + 25% of inflation ±23 pts']])}
  <p>These coefficients are gameplay assumptions. The age preset holds 120 minus age in broad shares, bounded at 30% and 95%, with the rest in bonds.</p>`;
}


