/* The house: one canvas, a camera, six people, a rope basket. Exposes window.Scene.
   World units: 390 wide, street level at y=G. Everything is drawn in code. */
{
const G=560,H=86,L=84,R=368,HL=66,HR=378,BX=22,BEAM=50,STREET=G+4;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=document.getElementById('cv'),c=cv.getContext('2d',{alpha:false});
const TAU=Math.PI*2,lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
const base=i=>G-H*i;
const W={dk:'#4d2c1a',md:'#7b4a2a',lt:'#a9713f',hi:'#c98f58'};

/* ---------- people ---------- */
const mk=(id,floor,name,o)=>({id,floor,name,x:o.home,v:0,dir:-1,phase:0,to:null,seat:0,mode:'idle',busy:false,paper:null,lit:0,bub:'',nextIdle:rnd(1,6),act:'',actT:0,hop:0,blink:rnd(1,4),look:0,...o});
const P=[
 mk('umda',0,'العمدة',{home:250,desk:268,skin:'#c68a5e',robe:'#fbf6ea',vest:'#8d3b2f',hat:'turban',hatC:'#f0b24a',beard:'#5a4a40',spots:[150,205,250]}),
 mk('research',1,'الباحث',{home:255,desk:262,skin:'#a86b45',shirt:'#e8573f',pants:'#23404f',hat:'cap',hatC:'#fff',glasses:1,spots:[140,190,320]}),
 mk('write',2,'الكاتبة',{home:240,desk:262,skin:'#d9a27a',robe:'#24565f',hat:'hijab',hatC:'#f6d9a8',spots:[130,190,238]}),
 mk('design',3,'المصممة',{home:230,desk:254,skin:'#b97a50',robe:'#c9486a',hat:'hijab',hatC:'#2f8f86',spots:[135,180,330]}),
 mk('review',4,'المدقق',{home:250,desk:260,skin:'#cf9a72',robe:'#e7ecef',vest:'#3c5a78',hat:'cap',hatC:'#dfe7ea',beard:'#f3f0ea',glasses:1,spots:[140,195,330]}),
 mk('invent',5,'المخترع',{home:210,desk:262,skin:'#8f5a3a',shirt:'#ffcf5c',pants:'#2f6f9f',bib:1,hat:'hair',hatC:'#2a1a14',spots:[120,170,215,340]})
];
const by=Object.fromEntries(P.map(p=>[p.id,p]));
const WIN=60;

/* ---------- basket ---------- */
const B={y:STREET-14,v:0,to:STREET-14,a:.03,av:0,paper:null,done:null};
const stop=i=>i<0?STREET-14:base(i)-26;

/* ---------- drawing helpers ---------- */
const rr=(g,x,y,w,h,r,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const poly=(g,f,...p)=>{g.fillStyle=f;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()};
const dot=(g,x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const line=(g,s,w,...p)=>{g.strokeStyle=s;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()};
const arch=(g,x,y,w,h,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-h+w/2);g.arc(x+w/2,y-h+w/2,w/2,Math.PI,0);g.lineTo(x+w,y);g.fill()};
const mix=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),Z=p(b);return'#'+A.map((v,i)=>Math.round(lerp(v,Z[i],k)).toString(16).padStart(2,'0')).join('')};
const lattice=(g,x,y,w,h,s=5)=>{rr(g,x,y,w,h,1,W.dk);g.save();g.beginPath();g.rect(x+1,y+1,w-2,h-2);g.clip();g.strokeStyle=W.hi;g.lineWidth=.9;g.beginPath();for(let i=-h;i<w+h;i+=s){g.moveTo(x+i,y);g.lineTo(x+i+h,y+h);g.moveTo(x+i+h,y);g.lineTo(x+i,y+h)}g.stroke();g.restore()};

/* ---------- time of day in Jeddah ---------- */
const hour=()=>{const d=new Date(Date.now()+3*36e5);return d.getUTCHours()+d.getUTCMinutes()/60};
const SKY=[[0,'#071c33','#12405a',1],[4.7,'#0c2744','#2b5a70',1],[6,'#5f9fb5','#ffc7a0',.35],[8,'#58b7cf','#d8f0ea',0],[16,'#4fafca','#e3f1e2',0],[17.6,'#4d8fae','#ffbd85',.2],[18.5,'#2a4a72','#f58a66',.6],[19.6,'#0b2542','#2a5a72',1],[24,'#071c33','#12405a',1]];
const sky=()=>{const h=hour();let i=1;while(SKY[i][0]<h)i++;const a=SKY[i-1],b=SKY[i],k=(h-a[0])/(b[0]-a[0]);return{top:mix(a[1],b[1],k),bot:mix(a[2],b[2],k),n:lerp(a[3],b[3],k),h}};
let S=sky();
const tint=()=>{const[r,g,b]=[1,3,5].map(i=>parseInt(S.top.slice(i,i+2),16));document.getElementById('top').classList.toggle('night',r*.3+g*.59+b*.11<112)};

/* ---------- static layers ---------- */
let vw=0,vh=0,dpr=1,fit=1,house=null,bg=null,hs=1,padT=66,padB=124;
const STARS=Array.from({length:70},()=>[Math.random(),Math.random()*.6,rnd(.5,1.3)]);

function drawBG(){
  bg=bg||document.createElement('canvas');bg.width=vw*dpr;bg.height=vh*dpr;
  const g=bg.getContext('2d');g.scale(dpr,dpr);const n=S.n,hz=vh-padB-48*fit;
  let q=g.createLinearGradient(0,0,0,hz);q.addColorStop(0,S.top);q.addColorStop(1,S.bot);g.fillStyle=q;g.fillRect(0,0,vw,vh);
  if(n>.4)for(const s of STARS)dot(g,s[0]*vw,s[1]*vh,s[2],`rgba(255,255,255,${(n-.4)*1.3})`);
  const u=n>.5?((S.h+24-18.5)%24)/11.5:(S.h-5.5)/13,sx=vw*(.08+.84*clamp(1-u,0,1)),sy=vh*(.23-.12*Math.sin(Math.PI*clamp(u,0,1)));
  if(n>.5){dot(g,sx,sy,15,'#fdf3d6');dot(g,sx+7,sy-4,13,mix(S.top,S.bot,sy/hz))}
  else{dot(g,sx,sy,30,'rgba(255,240,200,.35)');dot(g,sx,sy,19,'#fff3cf')}
  if(n<.6)for(const[x,y,k]of[[.16,.2,1],[.74,.13,.8],[.55,.32,.6]]){g.fillStyle='rgba(255,255,255,.55)';g.beginPath();for(const[a,b,r]of[[0,0,13],[15,-6,16],[32,0,12]])g.ellipse(x*vw+a*k,y*vh+b*k,r*k*1.3,r*k*.72,0,0,TAU);g.fill()}
  /* sea, then two rows of old-town houses */
  const row=(y,sz,col,win,seed)=>{let x=-20,i=seed;while(x<vw+20){i++;const w=sz*(.8+((i*37)%10)/16),h=sz*(1.1+((i*53)%10)/9);g.fillStyle=col;g.fillRect(x,y-h,w,h+80);g.fillRect(x+w*.2,y-h-sz*.16,w*.3,sz*.18);
    for(let r=0;r<Math.floor(h/(sz*.42));r++)for(let k=0;k<2;k++){const on=n>.45&&((i*7+r*3+k*5)%4===0);g.fillStyle=on?'#ffce7a':win;g.beginPath();g.roundRect(x+w*(.16+k*.42),y-h+sz*(.14+r*.42),w*.24,sz*.24,[sz*.1,sz*.1,0,0]);g.fill()}x+=w+((i*11)%3)*sz*.08}};
  const far=mix(mix('#e7cdb4',S.bot,.45),'#17364a',n*.78),near=mix('#d9b697','#122d40',n*.82);
  row(hz+4,34*fit+10,far,mix(far,'#4d6a70',.35),3);
  const mn=x=>{g.fillStyle=mix(far,near,.5);const h=150*fit;g.fillRect(x-7,hz-h,14,h);g.fillRect(x-11,hz-h*.72,22,5);g.fillRect(x-9,hz-h,18,4);g.beginPath();g.moveTo(x-7,hz-h);g.quadraticCurveTo(x,hz-h-26,x+7,hz-h);g.fill();line(g,mix(far,near,.5),2,x,hz-h-14,x,hz-h-28)};
  mn(vw/2-172*fit);if(vw>620)mn(vw*.86);
  row(hz+26,56*fit,near,mix(near,'#3b2a22',.38),8);
  /* street */
  const st=mix('#e9cfa9','#24404c',n*.8);g.fillStyle=st;g.fillRect(0,hz+24,vw,vh);
  g.fillStyle=mix(st,'#7a5b3e',.16);for(let r=0;r<5;r++)for(let x=(r%2)*22-20;x<vw;x+=46)g.fillRect(x,hz+34+r*13,38,1.6);
}

function shelf(g,x,y,w,rows){rr(g,x,y,w,rows*17+3,1,W.md);const C=['#e8573f','#f3d9a4','#24565f','#c9486a','#f0b24a','#3c5a78','#fbf6ea'];
  for(let r=0;r<rows;r++){rr(g,x+2,y+2+r*17,w-4,15,0,W.dk);let X=x+3,i=r*3+1;while(X<x+w-6){const bw=2.6+(i*7%3),bh=9+(i*5%4);if(i%6!==4){g.fillStyle=C[i%7];g.fillRect(X,y+17+r*17-bh,bw,bh)}X+=bw+.7;i++}}}
function table(g,x,y,w,h){rr(g,x,y-h,w,4,1.5,W.lt);g.fillStyle=W.md;g.fillRect(x+3,y-h+4,3,h-4);g.fillRect(x+w-6,y-h+4,3,h-4);g.fillStyle='rgba(60,30,10,.18)';g.fillRect(x+6,y-h+4,w-12,3)}
function plant(g,x,y,k=1){poly(g,'#c96a45',x-7*k,y-11*k,x+7*k,y-11*k,x+5*k,y,x-5*k,y);for(let i=-3;i<=3;i++){g.fillStyle=i%2?'#2f8a5c':'#3fa56e';g.save();g.translate(x,y-11*k);g.rotate(i*.33);g.beginPath();g.ellipse(0,-10*k,3*k,11*k,0,0,TAU);g.fill();g.restore()}}
function lamp(g,x,y){line(g,W.dk,1,x,y,x,y+9);poly(g,'#c98a2e',x-5,y+13,x+5,y+13,x+3,y+9,x-3,y+9);rr(g,x-5,y+13,10,10,1,'#ffe3a3');line(g,'#9c6a1e',1,x-1.6,y+13,x-1.6,y+23);line(g,'#9c6a1e',1,x+1.8,y+13,x+1.8,y+23);poly(g,'#c98a2e',x-5,y+23,x+5,y+23,x,y+27)}
function rug(g,x,y,w,a,b){rr(g,x,y-2.4,w,3,1,a);g.fillStyle=b;for(let i=6;i<w-6;i+=9)g.fillRect(x+i,y-2,4,1.8)}
function rowshan(g,i,n){ /* the bay in profile, open to the room */
  const y=base(i),t=m=>mix(m,'#0c2030',n*.45);
  poly(g,t(W.dk),HL+2,y+9,48,y,HL+2,y);
  rr(g,42,y-4,44,5,1,t(W.md));rr(g,42,y-68,44,7,2,t(W.lt));poly(g,t(W.md),38,y-61,86,y-61,82,y-68,46,y-68);
  g.fillStyle=mix(ROOM[i].wall,'#3a2418',.35);g.fillRect(48,y-61,38,57);
  lattice(g,43,y-61,6,24,4);g.fillStyle=t(W.md);g.fillRect(43,y-22,5,18);g.fillRect(43,y-38,4,2);
  lattice(g,51,y-59,30,16,5);
}
const ROOM=[{wall:'#f1d2a2',lo:'#d99f63'},{wall:'#8cc2b8',lo:'#4e958d'},{wall:'#f4b8a2',lo:'#d98068'},{wall:'#f7dc85',lo:'#dfae45'},{wall:'#a5cadf',lo:'#6a9cba'}];

const ART=[
 g=>{const y=base(0); /* ground: the omda's reception */
  arch(g,96,y,42,62,'#2a6d5f');arch(g,100,y,34,56,'#348472');line(g,'#23594e',1.4,117,y,117,y-54);for(const a of[106,128])for(const b of[14,28])rr(g,a-4,y-b-6,8,9,1,'#2a6d5f');dot(g,121,y-24,1.8,'#f0b24a');
  rr(g,152,y-13,72,13,2,W.md);rr(g,152,y-18,72,7,3,'#b83f33');for(let i=0;i<4;i++)rr(g,155+i*17,y-30,15,13,4,i%2?'#e8a33f':'#c94b3b');
  table(g,284,y,58,22);rr(g,292,y-26,20,4,1,'#fbf6ea');rr(g,291,y-24,22,2,1,'#8d3b2f');
  g.fillStyle='#c98a2e';g.beginPath();g.ellipse(330,y-28,5,6,0,0,TAU);g.fill();poly(g,'#c98a2e',326,y-32,334,y-32,331,y-38,329,y-38);line(g,'#c98a2e',1.8,325,y-29,319,y-33);
  rr(g,262,y-64,34,24,2,W.md);rr(g,265,y-61,28,18,1,'#fbf6ea');line(g,'#0c5f63',1.4,269,y-50,275,y-56,281,y-49,289,y-57);plant(g,352,y,.8);rug(g,228,y,50,'#8d3b2f','#f0b24a')},
 g=>{const y=base(1); /* research: books and a globe */
  shelf(g,96,y-71,66,4);shelf(g,330,y-71,34,4);line(g,W.lt,2,172,y,162,y-68);line(g,W.lt,2,181,y,171,y-68);for(let i=1;i<6;i++)line(g,W.lt,1.6,172-i*1.7,y-i*12,181-i*1.7,y-i*12);
  table(g,276,y,50,24);rr(g,286,y-41,24,16,1.5,'#1b2b33');rr(g,284,y-26,28,2,1,'#93a3a8');
  dot(g,216,y-42,11,'#3f8fb0');g.fillStyle='#e9cf8d';g.beginPath();g.ellipse(212,y-45,5,4,.5,0,TAU);g.ellipse(221,y-38,3.4,5,.2,0,TAU);g.fill();g.strokeStyle='#c98a2e';g.lineWidth=1.6;g.beginPath();g.arc(216,y-42,13,-1.1,2.1);g.stroke();line(g,W.md,2.4,216,y-29,216,y-2);line(g,W.md,2.4,208,y-1,224,y-1);
  rug(g,236,y,40,'#24565f','#f3d9a4')},
 g=>{const y=base(2); /* writer: pages on a line, arched window */
  arch(g,98,y-20,32,46,W.md);arch(g,101,y-22,26,41,S.n>.5?'#1c4560':'#cfeaf0');line(g,W.md,1.6,114,y-22,114,y-62);line(g,W.md,1.6,101,y-40,127,y-40);
  line(g,'#fff',1,140,y-64,220,y-66);for(let i=0;i<5;i++){rr(g,144+i*15,y-64+(i%2),11,15,1,i===2?'#ffe3a3':'#fff');for(let k=0;k<4;k++)line(g,'#c7a093',.8,146+i*15,y-60+k*3,152+i*15-(k%2)*2,y-60+k*3)}
  table(g,276,y,62,24);rr(g,286,y-27,18,3,1,'#fff');rr(g,320,y-33,8,9,2,'#24565f');line(g,'#e8573f',1.6,324,y-33,330,y-46);plant(g,352,y,.8);
  rr(g,148,y-16,34,16,4,'#24565f');rr(g,146,y-28,8,28,4,'#1c454d');rug(g,190,y,70,'#c9486a','#ffe3a3')},
 g=>{const y=base(3); /* designer: easel, swatches, cloth */
  for(let i=0;i<5;i++){const C=['#e8573f','#0c5f63','#fff','#c9486a','#3f8fb0'];rr(g,98+i*11,y-70,10,20+((i*7)%9),1,C[i])}line(g,W.md,2.4,95,y-71,156,y-71);
  rr(g,98,y-20,46,20,2,W.lt);rr(g,101,y-17,19,14,1,W.md);rr(g,122,y-17,19,14,1,W.md);dot(g,117,y-10,1.2,'#f0b24a');dot(g,125,y-10,1.2,'#f0b24a');for(let i=0;i<4;i++)rr(g,101+i*10,y-28,7,8,1,['#e8573f','#3f8fb0','#2f8a5c','#c9486a'][i]);
  line(g,W.md,3,276,y,288,y-62);line(g,W.md,3,318,y,304,y-62);rr(g,272,y-58,48,38,1.5,'#fff');rr(g,270,y-20,52,3,1,W.md);
  rr(g,180,y-60,28,22,1,W.md);rr(g,182,y-58,24,18,0,'#0c5f63');dot(g,194,y-49,6,'#ffcf5c');shelf(g,330,y-71,34,2);rr(g,336,y-22,22,22,3,'#c9486a');rr(g,334,y-24,26,5,2,'#a83857');rug(g,164,y,80,'#0c5f63','#ffcf5c')},
 g=>{const y=base(4); /* reviewer: scales, cabinets, stamps */
  for(let i=0;i<3;i++)for(let k=0;k<4;k++){rr(g,96+i*17,y-68+k*17,16,16,1,W.lt);rr(g,98+i*17,y-66+k*17,12,12,1,W.hi);line(g,W.dk,1.4,102+i*17,y-60+k*17,106+i*17,y-60+k*17)}
  line(g,'#b7802b',2.4,186,y-2,186,y-52);line(g,'#b7802b',2,168,y-48,204,y-52);line(g,'#b7802b',2.4,177,y-1,195,y-1);for(const[a,b]of[[168,-48],[204,-52]]){line(g,'#b7802b',.8,a,y+b,a-7,y+b+18);line(g,'#b7802b',.8,a,y+b,a+7,y+b+18);g.fillStyle='#d9a23f';g.beginPath();g.arc(a,y+b+18,8,0,Math.PI);g.fill()}
  table(g,274,y,60,24);for(let i=0;i<5;i++)rr(g,312,y-27-i*2.4,16,2,.5,i%2?'#fff':'#e7ecef');rr(g,284,y-27,18,3,1,'#fff');
  rr(g,276,y-68,46,26,2,W.md);rr(g,279,y-65,40,20,1,'#24565f');line(g,'#7ed0a8',2.4,290,y-55,297,y-49,309,y-61);plant(g,351,y,.8);rug(g,216,y,50,'#3c5a78','#fff')}
];

function drawHouse(){
  hs=Math.min(dpr*fit*1.8,Math.sqrt(9e6/(430*640)));
  house=house||document.createElement('canvas');house.width=430*hs;house.height=640*hs;
  const g=house.getContext('2d');g.setTransform(hs,0,0,hs,0,0);const n=S.n,t=(m,k=.62)=>mix(m,'#0f2a3c',n*k),stone=t('#f4e6cf'),sh=t('#dcc3a0');
  rr(g,HL,base(5)-2,HR-HL,H*5+6,0,stone);
  /* coral blocks on the visible outer wall */
  g.fillStyle=sh;for(let y=base(5)+4,r=0;y<G;y+=9,r++){g.fillRect(HL,y,18,1);g.fillRect(HL+(r%2?6:12),y-8,1,8);g.fillRect(R,y,10,1);g.fillRect(R+(r%2?3:7),y-8,1,8)}
  for(let i=0;i<5;i++){const y=base(i),q=ROOM[i];g.fillStyle=q.wall;g.fillRect(L,y-78,R-L,78);g.fillStyle=q.lo;g.fillRect(L,y-24,R-L,24);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(L,y-25,R-L,1.4);
    const s=g.createLinearGradient(0,y-78,0,y-54);s.addColorStop(0,'rgba(60,25,10,.28)');s.addColorStop(1,'rgba(60,25,10,0)');g.fillStyle=s;g.fillRect(L,y-78,R-L,24);
    ART[i](g);lamp(g,i%2?250:244,y-78);
    g.fillStyle=t(W.md,.5);g.fillRect(HL-3,y-86,HR-HL+6,8);g.fillStyle=t(W.dk,.5);g.fillRect(HL-3,y-80,HR-HL+6,2);g.fillStyle=t(W.lt,.5);g.fillRect(HL-3,y-86,HR-HL+6,1.6);
    if(i)rowshan(g,i,n);else{g.fillStyle=t('#e6cfae');g.fillRect(48,G,50,4);arch(g,HL,y,18,58,t(W.md,.5));arch(g,HL+3,y,15,54,t(mix(q.lo,'#3a2418',.55)))}
  }
  /* floor boards and street step */
  for(let i=0;i<5;i++){g.fillStyle=W.lt;g.fillRect(L,base(i)-1,R-L,2)}
  rr(g,HL-8,G,HR-HL+14,7,1,t('#cdb08a'));
  /* roof: parapet, awning, telescope, bench, pulley */
  const y=base(5);g.fillStyle=stone;for(let x=HL-2;x<HR+2;x+=16){g.beginPath();g.moveTo(x,y);g.lineTo(x,y-9);g.quadraticCurveTo(x+7,y-17,x+14,y-9);g.lineTo(x+14,y);g.fill()}
  rr(g,HL-3,y-4,HR-HL+6,5,1,t(W.md,.5));
  line(g,t(W.dk,.4),4,98,y,98,BEAM-6);line(g,t(W.md,.4),4,104,BEAM,BX-6,BEAM);line(g,t(W.dk,.4),2.4,98,BEAM+22,74,BEAM);dot(g,BX,BEAM+3,5,t('#b7802b',.4));dot(g,BX,BEAM+3,2,W.dk);
  line(g,t(W.dk,.4),3,296,y,296,y-66);line(g,t(W.dk,.4),3,366,y,366,y-58);
  for(let i=0;i<5;i++)poly(g,t(i%2?'#ffffff':'#e8573f',.45),290+i*16.4,y-68+i*1.7,306.4+i*16.4,y-66.3+i*1.7,306.4+i*16.4,y-54+i*1.7,290+i*16.4,y-56+i*1.7);
  table(g,306,y-4,52,18);rr(g,312,y-34,18,12,1.5,t('#24565f',.3));rr(g,336,y-26,14,4,1,'#ffcf5c');
  plant(g,136,y-3,1);plant(g,152,y-3,.75);
}

/* ---------- a person ---------- */
/* One foot over a full cycle, u 0..1. First half: planted, moving back exactly as fast as the body moves forward. Second half: lifted and passing. */
const stride=v=>6.5+4*clamp((Math.abs(v)-34)/70,0,1);
function gait(u,A){u=((u%1)+1)%1;if(u<.5)return[A*(1-4*u),0,u<.07?-.28*(1-u/.07):u>.36?(u-.36)/.14*.5:0];const k=(u-.5)*2;return[A*(2*k-1),-Math.sin(k*Math.PI)*4.6,lerp(.62,-.28,Math.min(1,k*1.25))]}
function limb(g,x1,y1,x2,y2,l,bend,w,col){let dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||.01;const m=l*2-.05;if(d>m){dx*=m/d;dy*=m/d;d=m}const h=Math.sqrt(Math.max(0,l*l-d*d/4)),kx=x1+dx/2-dy/d*h*bend,ky=y1+dy/2+dx/d*h*bend;line(g,col,w,x1,y1,kx,ky,x1+dx,y1+dy);return[x1+dx,y1+dy]}
function sheetOf(g,x,y,col='#fff',r=0){g.save();g.translate(x,y);g.rotate(r);rr(g,-5,-7,10,13,1,col);for(let i=0;i<3;i++)line(g,'#8fa9ad',.8,-3,-4+i*3,3-(i%2),-4+i*3);g.restore()}
function person(g,p,t){
  const Y=p.floor===5?base(5)-4:base(p.floor),d=p.dir,walk=clamp(Math.abs(p.v)/30,0,1),s=p.seat,ph=p.phase,wk=p.mode==='work',brt=Math.sin(t*2+p.floor)*.5;
  const hopY=p.hop>0?Math.sin((1-p.hop)*Math.PI)*9:0,sq=p.hop>.85||(p.hop>0&&p.hop<.12)?1.6:0;
  g.save();g.translate(p.x,Y);
  g.fillStyle='rgba(30,12,5,.2)';g.beginPath();g.ellipse(0,0,11-hopY*.4,2,0,0,TAU);g.fill();
  if(s>.02&&p.floor!==3&&p.floor!==5){g.globalAlpha=s;rr(g,-8,-13,16,3,1.5,W.lt);g.fillStyle=W.md;g.fillRect(-6,-10,2.4,10);g.fillRect(4,-10,2.4,10);g.globalAlpha=1}
  g.translate(0,-hopY);g.scale(d,1);
  const hipY=-15.5+sq+walk*(1-Math.abs(Math.sin(ph+.35)))*1.7+s*1,lean=walk*1.8+(p.mode==='reach'?3:0)+(1-walk)*(1-s)*Math.sin(t*.55+p.floor*2)*.8,shY=hipY-17-brt*.5*(1-walk);
  const foot=o=>{const[gx,gy,gr]=gait(-(ph+o)/TAU,stride(p.v));return[lerp(gx*walk+(o?-2.6:2.6)*(1-walk),9+(o?-1:3),s),lerp(gy*walk,0,s),gr*walk*(1-s)]};
  const f1=foot(0),f2=foot(Math.PI),shoe='#3a2418',leg=p.pants||mix(p.robe,'#000000',.25);
  const drawLeg=(f,w,k)=>{limb(g,k,hipY,f[0],f[1]-2,8.2,-1,w,leg);g.save();g.translate(f[0]+(f[2]>0?4:-1.4),f[1]);g.rotate(f[2]);rr(g,(f[2]>0?-6.4:-1),-3,7.4,3.2,1.5,shoe);g.restore()};
  /* hands */
  const hip=[-Math.cos(ph+.3)*8*walk+3,shY+15-Math.abs(Math.cos(ph+.3))*1.4*walk],opp=[Math.cos(ph+.3)*8*walk+1,shY+15-Math.abs(Math.cos(ph+.3))*1.4*walk];let h1=hip,h2=opp,k=t*1;
  if(p.mode==='reach'){h1=[17,shY+6];h2=[15,shY+8]}
  else if(p.paper){h1=[11,shY+9+Math.sin(ph*2)*walk*.7];h2=[9,shY+10]}
  else if(wk){
    if(p.id==='research'){h1=[18,shY+11+Math.sin(k*19)*1.4];h2=[15,shY+11+Math.sin(k*17+2)*1.4]}
    else if(p.id==='write'||p.id==='umda'){const u=(k*.9)%1;h1=[14+u*7,shY+11+Math.sin(k*22)*.9];h2=[12,shY+12]}
    else if(p.id==='design'){h1=[21+Math.sin(k*2.3)*3,shY+2+Math.cos(k*3.1)*8];h2=[8,shY+12]}
    else if(p.id==='review'){const u=(k*.8)%1,e=u<.55?Math.sin(u/.55*Math.PI/2)*13:u<.65?13*(1-(u-.55)*10):0;h1=[19,shY+11-e];h2=[14,shY+12]}
    else{h1=[13,shY+4+Math.sin(k*3)*1.6];h2=[11,shY+7]}
  }else if(p.act==='sip'){const e=Math.sin(clamp(p.actT/2.4,0,1)*Math.PI);h1=[lerp(9,7,e),shY+lerp(10,-3,e)]}
  else if(p.act==='stretch'){const e=Math.sin(clamp(p.actT/2,0,1)*Math.PI);h1=[lerp(3,7,e),shY+lerp(15,-15,e)];h2=[lerp(1,-5,e),shY+lerp(15,-15,e)]}
  else if(p.act==='wave'){h1=[9,shY-10];h1[0]+=Math.sin(t*12)*4}
  const top=p.robe||p.shirt,sl=mix(top,'#1a0c08',.1);
  const arm=(h,col)=>{const e=limb(g,lean+(h===h2?1:-1),shY+3,h[0]+lean,h[1],8.6,h[1]<shY?1:-1,4.6,col);dot(g,e[0],e[1],2.5,p.skin);return e};
  arm(h2,mix(top,'#1a0c08',.22));
  drawLeg(f2,4.6,-1.6);drawLeg(f1,4.8,1.6);
  /* body */
  if(p.robe){const mn=Math.min(f1[0],f2[0])-4.4,mx=Math.max(f1[0],f2[0])+4.4,hy=lerp(-4.5,-6,s);g.fillStyle=top;g.beginPath();g.moveTo(lean-6.4,shY+3);g.quadraticCurveTo(lean,shY-3,lean+6.4,shY+3);g.quadraticCurveTo(lerp(8,13,s),hipY+1,mx,hy);g.quadraticCurveTo((mn+mx)/2,hy+2.2,mn,hy);g.quadraticCurveTo(-8,hipY,lean-6.4,shY+3);g.fill();
    g.fillStyle='rgba(30,10,5,.1)';g.beginPath();g.moveTo(lean-6.4,shY+3);g.quadraticCurveTo(-8,hipY,mn,hy);g.lineTo(mn+4.6,hy+1);g.quadraticCurveTo(-3,hipY,lean-2.4,shY+1);g.fill()}
  else{g.fillStyle=top;g.beginPath();g.roundRect(lean*.6-6.6,shY,13.2,18.5,[6,6,3,3]);g.fill();g.fillStyle='rgba(30,10,5,.12)';g.fillRect(lean*.6-6.6,shY+5,3.6,13);rr(g,-6.4,hipY-2,12.8,5,2,p.pants);if(p.bib){rr(g,lean*.6-3.6,shY+7,8.6,10,1.5,p.pants);line(g,p.pants,1.8,lean*.6-3,shY+8,lean*.6-4,shY+2);line(g,p.pants,1.8,lean*.6+4,shY+8,lean*.6+3,shY+1.5)}}
  if(p.vest){g.fillStyle=p.vest;g.beginPath();g.moveTo(lean-6.6,shY+3);g.quadraticCurveTo(lean-3,shY-.5,lean,shY+.5);g.lineTo(lean+1,shY+14);g.lineTo(-7.2,shY+15);g.fill();g.beginPath();g.moveTo(lean+6.6,shY+3);g.lineTo(lean+3.4,shY+.5);g.lineTo(lean+3.4,shY+13.6);g.lineTo(7.4,shY+14);g.fill()}
  /* head trails the body a little */
  const hx=lean*1.4+1-p.lag*.03,hy=shY-8+(wk?1.2:0)+brt*.3;
  g.save();g.translate(hx,hy);g.rotate((wk&&p.id!=='design'?.14:0)+p.look*.1);
  rr(g,-2.4,4,5,6,2,mix(p.skin,'#4a1f10',.16));
  if(p.hat==='hijab'){g.fillStyle=p.hatC;g.beginPath();g.ellipse(-1,0,9.2,9.6,0,0,TAU);g.fill();g.beginPath();g.moveTo(-9,3);g.quadraticCurveTo(-10,13,-3,14);g.lineTo(6,12);g.lineTo(6,4);g.fill();g.fillStyle=p.skin;g.beginPath();g.ellipse(2.4,.6,6,6.9,0,0,TAU);g.fill()}
  else{dot(g,0,0,8,p.skin);dot(g,-3,1.4,1.9,mix(p.skin,'#4a1f10',.14));
    if(p.beard){g.fillStyle=p.beard;g.beginPath();g.moveTo(-3,1.5);g.quadraticCurveTo(-3,9.6,3,9.4);g.quadraticCurveTo(8,8.6,7.6,3.4);g.quadraticCurveTo(4,4.8,2,3.4);g.quadraticCurveTo(-1,2.8,-3,1.5);g.fill()}
    if(p.hat==='turban'){g.fillStyle=p.hatC;g.beginPath();g.ellipse(-.6,-5.6,9.6,5,-.1,0,TAU);g.fill();line(g,mix(p.hatC,'#7a3a10',.35),1,-8,-4,-1,-8.6);line(g,mix(p.hatC,'#7a3a10',.35),1,-5,-2.4,5,-8.6);dot(g,-.6,-9.6,3.2,'#fff')}
    else if(p.hat==='cap'){g.fillStyle=p.hatC;g.beginPath();g.arc(-.4,-2,8.2,Math.PI*1.02,-.04);g.fill();line(g,'rgba(40,60,70,.3)',1,-7,-3.4,6.6,-3.4)}
    else{g.fillStyle=p.hatC;g.beginPath();g.arc(-1,-1.6,8.6,Math.PI*.86,-.12);g.quadraticCurveTo(3,-5,-3,-3);g.fill();rr(g,-6,-7,14,4,2,'#c98a2e');dot(g,4.6,-5,3.1,'#9fe0ea')}}
  const ex=3+p.look*.8,open=p.blinkOn?.3:1.35;g.fillStyle='#22120c';g.beginPath();g.ellipse(ex-1.6,.2,1,open,0,0,TAU);g.ellipse(ex+2.7,.2,1,open,0,0,TAU);g.fill();
  if(p.glasses){g.strokeStyle='#22343a';g.lineWidth=.9;g.beginPath();g.arc(ex-1.8,.2,2.5,0,TAU);g.moveTo(ex+5.2,.2);g.arc(ex+2.9,.2,2.3,0,TAU);g.stroke()}
  if(!p.beard)line(g,mix(p.skin,'#5a1c10',.5),1,ex-.4,3.8,ex+1.2,4.3,ex+2.4,3.7);
  g.restore();
  const e=arm(h1,sl);
  if(p.paper){sheetOf(g,e[0]+3,e[1]-3,p.paper,.12)}
  else if(wk&&p.id==='design')line(g,'#c98f58',1.6,e[0],e[1],e[0]+6,e[1]-4);
  else if(wk&&(p.id==='write'||p.id==='umda'))line(g,'#e8573f',1.5,e[0],e[1],e[0]-3,e[1]-8);
  else if(wk&&p.id==='review'){rr(g,e[0]-2,e[1]-1,5,5,1,'#8d3b2f');dot(g,e[0]+.5,e[1]-2.4,2,W.md)}
  else if(p.act==='sip')rr(g,e[0]-.5,e[1]-4,4.4,4.4,1,'#fff');
  g.restore();
  p.headX=p.x+hx*d;p.headY=Y+hy-hopY;
}

/* ---------- camera ---------- */
const cam={x:195,y:300,z:1,tx:195,ty:300,tz:1,sy:0,tsy:0};let focus=null;
function aim(){if(focus){const p=by[focus];cam.tz=Math.min(1.75,Math.max(1.35,vw/300/fit));cam.tx=clamp(p.x,120,290);cam.ty=(p.floor===5?base(5)-36:base(p.floor)-40);cam.tsy=vh*.21+26}
  else{cam.tz=1;cam.tx=195;cam.ty=(26+G+8)/2;cam.tsy=padT+(vh-padT-padB)/2}}
const sc=()=>fit*cam.z,X=x=>(x-cam.x)*sc()+vw/2,Yy=y=>(y-cam.y)*sc()+cam.sy;

function resize(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,2.5);cv.width=vw*dpr;cv.height=vh*dpr;padB=(document.getElementById('dock').offsetHeight||112)+10;
  fit=Math.min(vw/390,(vh-padT-padB)/(G+8-26),1.5);S=sky();drawBG();drawHouse();aim();Object.assign(cam,{x:cam.tx,y:cam.ty,z:cam.tz,sy:cam.tsy});place();tint()}
function place(){for(const p of P){const b=document.getElementById('rm-'+p.id);if(!b)continue;const y=p.floor===5?base(5)-86:base(p.floor)-80,x=48,f=fit;b.style.cssText=`left:${(x-195)*f+vw/2}px;top:${(y-(26+G+8)/2)*f+padT+(vh-padT-padB)/2}px;width:${(HR-x)*f}px;height:${80*f}px`}}

/* ---------- motion ---------- */
let ideas=0,cat={x:300,dir:-1,v:0,rest:3,hop:0},birds=0,lastT=0,frames=0;
function goTo(p,x){if(RM){p.x=x;return Promise.resolve()}return Promise.race([new Promise(r=>{p.arrive?.();p.to=x;p.arrive=r}),wait(7000).then(()=>{if(p.to===x){p.x=x;p.to=null;p.v=0}})])}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let pend=0;const hurry=()=>Math.min(2.4,1+.45*Math.max(0,pend-1)); // catch up when the real work is ahead of the scene
function basketTo(i){const y=stop(i);if(RM){B.y=B.to=y;return Promise.resolve()}B.to=y;return Promise.race([new Promise(r=>{B.done?.();B.done=r}),wait(6000).then(()=>{if(B.to===y){B.y=y;B.v=0}})])}

function step(dt,t){
  let strolling=P.filter(p=>!p.busy&&p.to!=null).length;
  for(const p of P){
    p.lag=lerp(p.lag||0,p.v*p.dir,Math.min(1,dt*6));
    if(p.to!=null){const dx=p.to-p.x,want=clamp(dx*4,-1,1)*Math.min(p.busy?104*hurry():34,Math.abs(dx)*4+5);p.v+=(want-p.v)*Math.min(1,dt*9);if(Math.abs(p.v)>2)p.dir=p.v>0?1:-1;p.x+=p.v*dt;p.phase-=Math.abs(p.v)*dt*Math.PI/(2*stride(p.v)*clamp(Math.abs(p.v)/30,.25,1));
      if(Math.abs(p.to-p.x)<.7){p.x=p.to;p.to=null;p.v=0;const a=p.arrive;p.arrive=null;a?.()}}
    else p.v*=.8;
    p.seat=lerp(p.seat,p.mode==='work'&&p.floor!==3&&p.floor!==5?1:0,Math.min(1,dt*8));
    p.lit=lerp(p.lit,p.busy?1:0,Math.min(1,dt*4));
    if(p.hop>0)p.hop=Math.max(0,p.hop-dt/.45);
    p.blink-=dt;p.blinkOn=p.blink<.12;if(p.blink<0)p.blink=rnd(1.8,5);
    if(p.act){p.actT+=dt;if(p.actT>2.4)p.act=''}
    if(!p.busy&&!RM&&p.to==null){p.nextIdle-=dt;if(p.nextIdle<0){p.nextIdle=rnd(4,11);const q=Math.random();if(q<.45&&strolling<2){goTo(p,p.spots[Math.floor(Math.random()*p.spots.length)]);strolling++}else if(q<.65){p.act='sip';p.actT=0}else if(q<.78){p.act='stretch';p.actT=0}else{p.dir*=Math.random()<.4?-1:1;p.look=rnd(-1,1)}}}
  }
  /* basket: critically damped lift, pendulum sway from its own acceleration */
  const ov=B.v,dy=B.to-B.y;B.v+=(clamp(dy*3.4*hurry(),-250*hurry(),250*hurry())-B.v)*Math.min(1,dt*6);B.y+=B.v*dt;if(Math.abs(dy)<.8&&Math.abs(B.v)<6){B.y=B.to;B.v=0;const f=B.done;B.done=null;f?.()}
  B.av+=(-B.a*14-B.av*1.1+(B.v-ov)*.055+(RM?0:Math.sin(t*.7)*.01))*dt;B.a=clamp(B.a+B.av*dt,-.22,.22);
  /* cat */
  if(!RM){if(cat.rest>0){cat.rest-=dt;cat.v*=.85;if(cat.rest<=0)cat.dir=cat.x<120?1:cat.x>330?-1:Math.random()<.5?1:-1}else{cat.v=lerp(cat.v,26,dt*3);cat.x+=cat.dir*cat.v*dt;if(cat.x<100||cat.x>345||Math.random()<dt*.12)cat.rest=rnd(3,9)}if(cat.hop>0)cat.hop=Math.max(0,cat.hop-dt/.5)}
  aim();const k=RM?1:1-Math.exp(-dt*6.5);for(const[a,b]of[['x','tx'],['y','ty'],['z','tz'],['sy','tsy']])cam[a]=lerp(cam[a],cam[b],k);
}

function drawCat(g,t){const w=clamp(cat.v/26,0,1),y=STREET+17-(cat.hop>0?Math.sin((1-cat.hop)*Math.PI)*16:0),q=cat.x/7;g.save();g.translate(cat.x,y);g.scale(cat.dir,1);g.fillStyle='rgba(20,10,5,.18)';g.beginPath();g.ellipse(0,STREET+17-y,12,2,0,0,TAU);g.fill();
  const C='#e39a4b',D='#b96f2b';line(g,D,2.6,-8,-9,-14,-13-Math.sin(t*2.2)*2,-15-Math.sin(t*2.2)*2,-20);for(const[a,o]of[[-6,0],[-4,3],[5,2],[7,5]])line(g,o%2?C:D,2.4,a,-6,a+Math.sin(q+o)*3*w,-.6);
  rr(g,-9,-12,18,8,4,C);line(g,D,1.4,-3,-12,-3,-8);line(g,D,1.4,1,-12,1,-8);dot(g,11,-13,4.8,C);poly(g,C,7.4,-15,8.4,-20.5,11,-17);poly(g,C,11.4,-17,14.4,-20.5,15,-14.6);dot(g,12.6,-13.4,.8,'#22120c');g.restore()}

const FONT='600 13px "IBM Plex Sans Arabic",sans-serif';
function tag(txt,x,y,bgc,fg,arrow){c.font=FONT;const w=c.measureText(txt).width+16;x=clamp(x,w/2+6,vw-w/2-6);rr(c,x-w/2,y-12,w,23,11.5,bgc);if(arrow)poly(c,bgc,x-4,y+10,x+4,y+10,x,y+16);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.direction='rtl';c.fillText(txt,x,y+.5)}

function draw(t){
  const z=sc();c.setTransform(dpr,0,0,dpr,0,0);
  const pz=1+(cam.z-1)*.35,oy=(cam.sy-Yy(0)-(G+34)/2*fit)*0;c.drawImage(bg,vw/2-vw*pz/2-(cam.x-195)*.2,(vh-vh*pz)/2+oy,vw*pz,vh*pz);
  const wx=()=>c.setTransform(dpr*z,0,0,dpr*z,dpr*(vw/2-cam.x*z),dpr*(cam.sy-cam.y*z));wx();
  if(cam.z>1.02){c.fillStyle=mix('#e9cfa9','#24404c',S.n*.8);c.fillRect(-400,G+2,1200,500)}
  c.drawImage(house,0,0,430,640);
  /* what the screens and boards show */
  const live=by.research;if(live.mode==='work')for(let i=0;i<4;i++)line(c,i%2?'#7ed0a8':'#9fe0ea',1.1,289,base(1)-38+i*3.2,289+8+Math.abs(Math.sin(t*1.7+i*1.9))*9,base(1)-38+i*3.2);
  {const y=base(3),d=by.design.mode==='work'?(t*.22)%1:1;c.save();c.beginPath();c.rect(274,y-56,44*d+.01,34);c.clip();rr(c,274,y-56,44,34,0,'#ffe9c9');dot(c,296,y-36,11,'#f2694b');poly(c,'#0c5f63',274,y-22,290,y-40,304,y-22);poly(c,'#3f8fb0',292,y-22,306,y-34,318,y-22);c.restore()}
  for(const p of P)if(p.floor<5)person(c,p,t);
  /* light: idle rooms rest in shade, a working room is lit */
  for(const p of P){if(p.floor===5)continue;const y=base(p.floor),a=(.06+S.n*.44)*(1-p.lit);if(a>.01){c.fillStyle=`rgba(14,22,66,${a})`;c.fillRect(L,y-78,R-L,78);if(p.floor)c.fillRect(48,y-61,36,57)}
    const gl=p.lit*(.3+S.n*.22)+S.n*.3*(1-p.lit*.5);if(gl>.02){const lx=p.floor%2?250:244,q=c.createRadialGradient(lx,y-60,2,lx,y-52,92);q.addColorStop(0,`rgba(255,214,130,${gl})`);q.addColorStop(.35,`rgba(255,196,110,${gl*.5})`);q.addColorStop(1,'rgba(255,190,100,0)');c.fillStyle=q;c.fillRect(L,y-78,R-L,78);rr(c,lx-4,y-64,8,8,1,`rgba(255,240,196,${Math.min(1,gl*2.4)})`)}}
  /* roof: lantern string, telescope, inventor */
  {const y=base(5),n=Math.min(12,ideas),x0=98,x1=296,yy=u=>y-84+Math.sin(u*Math.PI)*17+Math.sin(t*1.1+u*5)*(RM?0:.7);c.strokeStyle=W.dk;c.lineWidth=1;c.beginPath();c.moveTo(x0,y-78);for(let i=0;i<=20;i++)c.lineTo(x0+(x1-x0)*i/20,yy(i/20));c.lineTo(x1,y-66);c.stroke();
    const C=['#f2694b','#ffcf5c','#3fb09b','#ff9fb0'];for(let i=0;i<n;i++){const u=(i+.5)/Math.max(n,5)*1,x=x0+(x1-x0)*clamp(u,0,.97),Y=yy(u),r=RM?0:Math.sin(t*1.3+i)*.09;c.save();c.translate(x,Y);c.rotate(r);if(S.n>.3){c.fillStyle=`rgba(255,205,110,${.2*S.n})`;c.beginPath();c.arc(0,9,13,0,TAU);c.fill()}line(c,W.dk,.8,0,0,0,3);c.fillStyle=C[i%4];c.beginPath();c.ellipse(0,9,5,6,0,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(-1.4,8,1.2,4,0,0,TAU);c.fill();rr(c,-2.4,2.4,4.8,1.6,.5,'#8a5a1e');rr(c,-2.4,14,4.8,1.6,.5,'#8a5a1e');c.restore()}
    const w=by.invent.mode==='work'?Math.sin(t*.8)*.12:0;line(c,W.dk,2,282,y-4,274,y-30);line(c,W.dk,2,266,y-4,274,y-30);c.save();c.translate(274,y-31);c.rotate(-.5+w);rr(c,-9,-3,30,6.4,2,'#c98a2e');rr(c,17,-4,7,8.4,1,'#0c5f63');rr(c,-12,-2,4,4.4,1,W.dk);c.restore();
    person(c,by.invent,t);if(by.invent.lit>.02){const q=c.createRadialGradient(330,y-40,2,330,y-36,76);q.addColorStop(0,`rgba(255,214,130,${by.invent.lit*.45})`);q.addColorStop(1,'rgba(255,190,100,0)');c.fillStyle=q;c.fillRect(250,y-112,140,108)}}
  /* rope and basket */
  {const len=B.y-14-BEAM,bx=BX+Math.sin(B.a)*Math.min(len,90)*.55,by_=B.y;c.strokeStyle='#8a6236';c.lineWidth=1.5;c.beginPath();c.moveTo(BX,BEAM);c.quadraticCurveTo(BX,(BEAM+by_)/2,bx,by_-14);c.stroke();line(c,'#8a6236',1.4,BX+4,BEAM+3,94,BEAM+34);
    c.save();c.translate(bx,by_);c.rotate(-B.a*1.4);c.strokeStyle='#a9713f';c.lineWidth=1.8;c.beginPath();c.moveTo(-10,0);c.quadraticCurveTo(-8,-14,0,-15);c.quadraticCurveTo(8,-14,10,0);c.stroke();
    if(B.paper)sheetOf(c,1,-5,B.paper,.15);
    c.fillStyle='#d9a75f';c.beginPath();c.moveTo(-12,-1);c.lineTo(12,-1);c.quadraticCurveTo(11,14,0,14);c.quadraticCurveTo(-11,14,-12,-1);c.fill();c.strokeStyle='#a9713f';c.lineWidth=1;c.beginPath();for(const k of[3,7,11]){c.moveTo(-11.4+k*.35,k);c.quadraticCurveTo(0,k+1.8,11.4-k*.35,k)}for(const k of[-7,-3.5,0,3.5,7]){c.moveTo(k,0);c.lineTo(k*.8,13)}c.stroke();rr(c,-13,-3,26,3.6,1.8,'#e8bd7a');line(c,'#f2694b',1.6,-10,5.4,10,5.4);c.restore()}
  drawCat(c,t);
  /* labels stay the same size on screen */
  c.setTransform(dpr,0,0,dpr,0,0);
  for(const p of P){if(focus&&focus!==p.id&&cam.z>1.2)continue;const y=p.floor===5?base(5)-12:base(p.floor)-68;
    if(p.floor<5)tag(p.name,X(340),Yy(y),p.busy?'#f2694b':'rgba(13,47,54,.88)',p.busy?'#2b0d05':'#fff');else tag(p.name,X(340),Yy(base(5)-84),p.busy?'#f2694b':'rgba(13,47,54,.88)',p.busy?'#2b0d05':'#fff');
    if(p.bub)tag(p.bub,X(p.headX),Yy(p.headY-15)-12,'#fff','#0d2f36',1)}
}
let acc=0;
function frame(ms){requestAnimationFrame(frame);const t=ms/1000,dt=Math.min(.05,t-lastT||.016);lastT=t;frames++;acc+=dt;if(acc>60){acc=0;const o=S.n;S=sky();if(Math.abs(o-S.n)>.004||S.n<.6){drawBG();drawHouse();tint()}}step(dt,t);draw(RM?0:t)}

/* ---------- choreography: a queue that follows the real work and never blocks it ---------- */
let q=Promise.resolve();const queue=f=>{pend++;return q=q.then(f).catch(e=>console.error(e)).finally(()=>pend--)};
window.Scene={
  people:P,by,stats:()=>({frames,cam:{...cam},basket:B.y}),
  load:col=>queue(async()=>{await basketTo(-1);B.paper=col||'#fff'}),
  begin:id=>{const p=by[id];p.busy=true;p.act='';return queue(async()=>{p.busy=true;await Promise.all([basketTo(p.floor),goTo(p,WIN)]);p.dir=-1;p.mode='reach';await wait(RM?0:260);p.paper=B.paper||'#fff';B.paper=null;p.mode='idle';await goTo(p,p.desk);p.dir=1;p.paper=null;p.mode='work'})},
  finish:(id,ok=true)=>{by[id].bub='';return queue(async()=>{const p=by[id];await wait(RM?0:200);p.mode='idle';p.bub='';p.paper=ok?'#ffe3a3':'#f3b5a5';if(ok&&!RM)p.hop=1;await wait(RM?0:420);await Promise.all([basketTo(p.floor),goTo(p,WIN)]);p.dir=-1;p.mode='reach';await wait(RM?0:240);B.paper=p.paper;p.paper=null;p.mode='idle';p.busy=false;p.nextIdle=1.5})},
  down:()=>queue(()=>basketTo(-1)),
  empty:()=>{B.paper=null},
  say:(id,s)=>{by[id].bub=s},
  focus:id=>{focus=id;document.getElementById('top').classList.toggle('near',!!id);if(id&&!by[id].busy){by[id].act='wave';by[id].actT=0}},
  ideas:n=>{ideas=n},
  cat:(x,y)=>{if(Math.hypot(x-X(cat.x),y-Yy(STREET+8))<34){cat.hop=1;return true}},
  resize
};
addEventListener('resize',resize);document.fonts?.ready.then(()=>resize());resize();requestAnimationFrame(frame);
}
