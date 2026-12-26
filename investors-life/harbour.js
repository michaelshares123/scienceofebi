import {roll} from './model.js';
// A tiny pixel landscape built entirely from the life seed. Draw the fixed
// shoreline once. Only the birds, ferry, windows and water move between frames.
let timer;
function harbour(canvas,s,paused){
  clearInterval(timer);
  const W=420,H=142,sea=96,ctx=canvas.getContext('2d');
  if(!ctx)return;
  canvas.width=W;canvas.height=H;
  const base=document.createElement('canvas');base.width=W;base.height=H;
  let p=base.getContext('2d'),z=Math.floor(roll(s.initial.seed,'shore')*2147483646)+1;
  const rand=()=>((z=z*16807%2147483647)-1)/2147483646;
  const int=n=>Math.floor(rand()*n);
  function b(x,y,w,h,color){p.fillStyle=color;p.fillRect(Math.floor(x),Math.floor(y),w,h)}
  function line(x,y,x1,y1,c,width=1){
    let d=Math.max(Math.abs(x1-x),Math.abs(y1-y))||1;
    for(let i=0;i<=d;i++)b(x+(x1-x)*i/d,y+(y1-y)*i/d,width,width,c);
  }
  function disc(x,y,r,c){
    for(let i=-r;i<=r;i++){const n=Math.round(Math.sqrt(r*r-i*i));b(x-n,y+i,2*n+1,1,c)}
  }
  const dusk=s.done||s.age>=78,storm=!dusk&&s.story.length&&s.world.eq<-.14;
  const hues=dusk?['#101532','#242053','#453372','#85529a','#ea7993','#ffb18b']:
    storm?['#151c45','#364276','#6e6996','#ba8097','#f29983','#ffcd8e']:
    s.age>=55?['#131c50','#463378','#a65189','#fa816d','#ffb874','#ffe39b']:
    ['#212457','#543985','#a34f91','#ed7383','#ffaf6e','#ffe593'];
  function blend(a,d,t){
    const code=x=>parseInt(x.slice(1),16);
    const m=[16,8,0].map(n=>Math.round(((code(a)>>n)&255)*(1-t)+((code(d)>>n)&255)*t));
    return `rgb(${m.join(',')})`;
  }
  for(let y=0;y<sea;y++){
    const r=Math.min(4.99,Math.floor(y/2)*2/17),k=Math.floor(r);
    b(0,y,W,1,blend(hues[k],hues[k+1],r-k));
  }
  const sx=148+int(26),sy=dusk?40:63;
  for(let r=54;r>18;r-=4){p.globalAlpha=.045;disc(sx,sy,r,'#ffe291')}
  p.globalAlpha=1;
  disc(sx,sy,18,dusk?'#ffdcbb':'#fff4ad');
  if(dusk)disc(sx+6,sy-5,15,'#824b91');
  for(let i=0;i<85;i++)b(int(W),int(dusk?51:32),1,1,pickCol(['#f8dee2','#b998d9','#bb9fd1']));
  function pickCol(a){return a[int(a.length)]}
  for(let i=0;i<34;i++){
    let x=int(W+75)-60,y=int(65)+7,len=int(51)+8;
    if(Math.abs(x-sx)<29&&Math.abs(y-sy)<22)continue;
    p.globalAlpha=.25+rand()*.3;
    let clr=y<34?hues[2]:hues[3];
    for(let j=0;j<6;j++)b(x+int(len),y-int(3)*2,int(len*.75)+6,1+int(4),clr);
    b(x+3,y+1,len+10,1,y<36?hues[3]:hues[5]);
    b(x+len-5,y+4,15,1,hues[4]);
    p.globalAlpha=1;
  }
  for(let i=0;i<5;i++)b(sx-28+int(25),sy+8+int(9),28+int(33),1,dusk?'#79538d':'#ffce80');
  const mountain=(base,color,phase)=>{
    let h=0;
    for(let i=0;i<W;i++){
      h=h*.94+rand()*2-1;
      const y=Math.round(base-5*Math.sin(i*.042+phase)-4*Math.sin(i*.073+phase)+h);
      b(i,y,1,sea-y+1,color);
    }
  };
  mountain(81,dusk?'#573670':'#da6879',2);
  mountain(87,dusk?'#3e316b':'#a35482',.5);
  const lights=['#ffcf85','#ff9666','#e37581','#8d8bd0','#f6bd88','#63c9d9'];
  function tower(x,y,w,side,front,far){
    b(x,y,w,sea-y,front);b(x,y,Math.ceil(w*.3),sea-y,side);
    b(x,y,w,1,far?'#d17488':'#f69b79');
    if(rand()<.55)b(x+2,y-2,Math.floor(w*.54),2,side);
    if(!far&&rand()<.45){b(x+3,y-9,1,10,front);b(x+3,y-9,1,1,'#ffd36f')}
    for(let cy=y+3;cy<sea-1;cy+=3)
      for(let cx=x+1;cx<x+w-1;cx+=3)
        if(rand()<.56)b(cx,cy,2,1,far?'#f59480':pickCol(lights));
  }
  for(let x=0;x<W;x+=6+int(5)){
    let h=int(13)+3;
    if(x>214)h+=int(23);
    tower(x,sea-h,6+int(7),'#ba6387','#764b87',true);
  }
  // A collection of distinct stepped towers with warm and shaded faces.
  for(let x=214;x<W;x+=10+int(10)){
    let h=16+int(34)+Math.floor(17*Math.sin((x-220)/54));
    tower(x,sea-h,9+int(12),'#925483','#40386c',false);
  }
  tower(285,29,18,'#be607c','#383064');tower(288,22,12,'#df787c','#504179');
  b(294,9,1,14,'#2c2957');b(294,8,1,1,'#fff79a');
  tower(329,36,15,'#b4668a','#323364');
  for(let y=36;y<82;y+=4)b(330,y,13,1,'#76558a');
  for(let x=192;x<440;x+=10+int(7))tower(x,sea-6-int(26),10+int(10),'#5e4375','#272858',false);
  for(let i=0;i<100;i++)b(int(W),94-int(3),int(6)+1,3,'#2c2752');
  // Harbour and reflected windows.
  for(let y=sea;y<H;y++)b(0,y,W,1,blend(dusk?'#684e92':'#e28290','#192b5b',(y-sea)/(H-sea)));
  for(let i=0;i<1800;i++){
    const x=int(W),y=int(H-sea);
    let bright=Math.abs(x-sx)<13+y*.87;
    b(x,sea+y,int(9)+1,1,bright?pickCol(['#ffb376','#ffe28c','#ffeb9f','#ff926b']):pickCol(['#725293','#c57195','#5e5187','#47447a','#354077','#f5877c']));
  }
  for(let i=0;i<95;i++)b(235+int(120),96+int(16),1+int(4),1,pickCol(lights));
  // Bridge and its suspension cables.
  const rail='#2b2754';
  for(const x of [26,105]){
    b(x,62,3,39,rail);b(x-1,61,5,2,rail);b(x,60,1,1,'#fff19b');
    b(x-2,98,7,4,rail);line(x+1,62,x+49,90,rail);line(x+1,62,x-49,90,rail);
    for(let i=-36;i<=36;i+=9)line(x+1,63,x+i,89,rail);
  }
  b(0,89,171,3,rail);
  for(let x=8;x<170;x+=23)b(x,92,2,7,rail);
  for(let x=0;x<171;x+=9)b(x,88,2,1,'#ffd282');
  const ink='#10162e',shade='#1d2549';
  // Stone lookout and long grass.
  for(let x=0;x<W;x++){
    const y=116+Math.floor(5*Math.sin(x*.047)+Math.sin(x*.24))+int(3);
    b(x,y,1,H-y,ink);b(x,y,1,2,shade);
    if(rand()<.69)line(x,y,x+int(6)-2,y-int(9),pickCol([ink,shade,'#343056','#a95863']));
  }
  function leaf(x,y,r){
    for(let j=0;j<10;j++){
      let u=x+int(r*2)-r,v=y+int(r)-Math.floor(r/2),q=3+int(7);
      disc(u,v,q,'#45305c');disc(u-1,v+2,q,'#212044');disc(u,v+4,q,ink);
      for(let k=0;k<10;k++)b(u+int(2*q)-q,v+int(q)-q,1+int(3),1,pickCol(['#664063','#302249',ink]));
    }
  }
  for(let i=0;i<11;i++){leaf(int(36)-10,104+int(20),18);leaf(W-int(44),108+int(19),18)}
  for(let i=0;i<9;i++)leaf(235+int(96),126+int(16),13);
  for(let i=0;i<100;i++)b(int(W),115+int(25),1+int(3),1,pickCol(['#65617f','#b46467','#d89077',shade]));
  function tree(x,dir){
    line(x,124,x+dir*11,69,ink,8);line(x+dir*11,69,x+dir*3,27,ink,6);
    line(x+dir*11,77,x+dir*29,49,ink,4);line(x+dir*29,49,x+dir*54,42,ink,3);
    line(x+dir*11,82,x-dir*25,55,ink,4);
    line(x+dir*7,52,x+dir*30,23,ink,4);
    line(x+dir*6,33,x-dir*26,3,ink,5);
    for(let j=0;j<10;j++)leaf(x+dir*(int(85)-39),int(29)-6,22);
    leaf(x+dir*50,38,17);leaf(x+dir*39,47,15);leaf(x-dir*18,51,19);
  }
  tree(393,-1);tree(-9,1);
  b(52,117,73,2,'#ae6164');b(53,119,69,5,'#492c4a');b(56,124,64,10,ink);
  // Small traveller, backpack, boots and wind-blown scarf.
  function traveller(x,y,scale,hair,coat){
    const art=[
      '    ######    ','   #hhhhhh#   ','  #hhhhhhhh#  ','  #hhhhhHhh#  ','  #hhhhhhhs#  ',
      '   #hhhhsss#  ','    #hhsss#   ','   #yyyyyy#   ','  #ycccccy#   ',' ##bBBbbccc#  ',
      ' #bBBBBb#cc#  ',' #bBbbBb#cC#  ',' #bbbbbb#cs#  ','  #bBBb#cc#   ','  #ccccccc#   ',
      '   #dddddd#   ','   #dd##dd#   ','   #dd##dd#   ','   #dd##dd#   ','   ### ####   '];
    const pal={'#':'#12152a',h:hair,H:'#de976d',s:'#f3ae7e',y:'#ffcc68',c:coat,C:'#fb9c65',b:'#263555',B:'#48879a',d:'#343458'};
    art.forEach((row,j)=>[...row].forEach((k,i)=>{if(pal[k])b(x+scale*i,y+scale*j,scale,scale,pal[k])}));
  }
  traveller(76,77,2,s.age>=63?'#af9c91':'#542f44','#de6040');
  if(s.partner)traveller(61,97,1,'#4a314a','#56c3b7');
  if(s.children.length)traveller(102,97,1,'#553749','#db966a');
  p=ctx;
  let tick=0;
  function frame(){
    if(document.hidden&&!paused&&tick>0)return;
    p.drawImage(base,0,0);
    const k=tick*.1;
    for(let j=0;j<20;j++){
      const x=Math.floor((j*91+68)%345+32),y=(j*7)%34+2;
      if(Math.sin(k+j*9)>.7){b(x,y,3,1,'#fff7d7');b(x+1,y-1,1,3,'#fff7d7')}
    }
    for(let i=0;i<5;i++){
      const x=(i*13+167+k*2.1)%445-10,y=29+6*Math.sin(i*3.5+1)+Math.sin(k+i)*1.3;
      const dy=Math.round(Math.sin(k*2.8+i)*1.1);
      line(x-3,y+dy,x,y+1,rail);line(x+1,y+1,x+4,y+dy,rail);
    }
    for(let j=0;j<31;j++){
      const x=sx+Math.sin(j*18+k*.38)*21,y=97+(j*7)%18;
      if(Math.sin(j*4+k*2)>.18)b(x,y,1+j%6,1,'#fff2b3');
    }
    const x=400-(k*3.2+161)%443,y=101+Math.sin(k*.9)*.8;
    b(x,y+4,23,2,ink);b(x+2,y+6,19,1,ink);b(x+4,y,15,4,'#fbb880');
    for(let j=0;j<4;j++)b(x+5+j*3,y+1,2,2,rail);
    b(x+9,y-3,1,3,rail);b(x+22,y+6,8,1,'#ffbf93');
    for(let i=0;i<13;i++)b(81-i,92+Math.sin(i*.39-k*2)*1.6+i*.18,2,3,'#ffbb52');
    tick++;
  }
  frame();
  if(!paused)timer=setInterval(frame,115);
}
export {harbour};
