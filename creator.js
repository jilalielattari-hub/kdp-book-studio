/* KDP Book Studio — complete book creator (original code, no external library).
   Procedural vector pages: same primitives render to SVG preview and to a
   vector PDF (resolution-independent, i.e. sharper than 300dpi raster).
   Uniqueness: seeded variation + signature dedup; no repeated page. */
(function(){
'use strict';
const W=850,H=1100; // design units = 8.5x11in at 100/inch
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
const R=(r,a,b)=>a+r()*(b-a), RI=(r,a,b)=>Math.floor(R(r,a,b+1)), pick=(r,a)=>a[Math.floor(r()*a.length)];
const escT=s=>String(s||'').replace(/[^\x20-\x7E]/g,'').replace(/\s+/g,' ').trim();
/* primitives: {k:'p',d:[[M,x,y],[C,x1,y1,x2,y2,x,y],[L,x,y],[Z]],f:fill,s:stroke,w,dash}
   {k:'e',cx,cy,rx,ry} ellipse  {k:'r',x,y,w,h,rad}  {k:'l',x1,y1,x2,y2}
   {k:'t',x,y,txt,size,anchor,bold,color,rot} */
const P=(d,f,s,w,dash)=>({k:'p',d,f:f||'none',s:s||'#111',w:w||5,dash});
const E=(cx,cy,rx,ry,f,s,w)=>({k:'e',cx,cy,rx,ry,f:f||'none',s:s||'#111',w:w||5});
const C=(cx,cy,r,f,s,w)=>E(cx,cy,r,r,f,s,w);
const L=(x1,y1,x2,y2,s,w,dash)=>({k:'l',x1,y1,x2,y2,s:s||'#111',w:w||4,dash});
const TX=(x,y,txt,size,o)=>Object.assign({k:'t',x,y,txt:String(txt),size:size||34,anchor:'middle',bold:false,color:'#111'},o||{});
const M=(x,y)=>['M',x,y],LN=(x,y)=>['L',x,y],CV=(a,b,c,d,x,y)=>['C',a,b,c,d,x,y],Z=['Z'];
function blob(cx,cy,rx,ry,wob,r){const d=[];const n=8;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,rr=1+(r()-.5)*wob;
 const x=cx+Math.cos(a)*rx*rr,y=cy+Math.sin(a)*ry*rr;
 if(i===0)d.push(M(x,y));else{const pa=(i-.5)/n*Math.PI*2;d.push(CV(cx+Math.cos(pa)*rx*1.08,cy+Math.sin(pa)*ry*1.08,cx+Math.cos(pa)*rx*1.08,cy+Math.sin(pa)*ry*1.08,x,y))}}d.push(Z);return d}
function star(cx,cy,r1,r2,n,rot){const d=[];for(let i=0;i<n*2;i++){const a=(rot||-Math.PI/2)+i*Math.PI/n,rr=i%2?r2:r1;const x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;d.push(i?LN(x,y):M(x,y))}d.push(Z);return d}
function heart(cx,cy,s){return[M(cx,cy+s*.85),CV(cx-s*1.25,cy+s*.05,cx-s*.95,cy-s*.95,cx,cy-s*.28),CV(cx+s*.95,cy-s*.95,cx+s*1.25,cy+s*.05,cx,cy+s*.85),Z]}
function eye(x,y,s,col){return[C(x,y,13*s,'#fff'),C(x+3*s,y-2*s,6.5*s,col?'#111':'#111'),C(x+5*s,y-5*s,2.2*s,'#fff','none',0)]}
function smile(x,y,s){return[P([M(x-26*s,y),CV(x-10*s,y+20*s,x+12*s,y+20*s,x+28*s,y)],'none','#111',4.5*s)]}
function cheek(x,y,s,col){return[E(x,y,17*s,10*s,col?'#ffb3c1':'none',col?'none':'#111',3)]}

/* ---------- characters (smooth bezier, detailed) ---------- */
function dino(x,y,s,r,col,variant){
 const body=col?pick(r,['#7ac74f','#4fb3a9','#f2b134','#8e7cc3']):'#fff',belly=col?'#fff3d6':'#fff',acc=col?'#ff8fa3':'#fff';
 const flip=r()<.5?-1:1,fx=v=>x+flip*v*s;let o=[];
 if(variant===1){ // triceratops
  o.push(P([M(fx(-150),y+40*s),CV(fx(-230),y+10*s,fx(-250),y+90*s,fx(-165),y+105*s),CV(fx(-120),y+112*s,fx(-110),y+70*s,fx(-130),y+45*s),Z],body));
  o.push(E(x,y+55*s,155*s,105*s,body));o.push(E(x,y+95*s,105*s,62*s,belly));
  [-105,-35,45,110].forEach(dx=>{o.push(P([M(fx(dx-34),y+125*s),CV(fx(dx-38),y+185*s,fx(dx-30),y+205*s,fx(dx-8),y+205*s),LN(fx(dx+34),y+205*s),CV(fx(dx+42),y+170*s,fx(dx+36),y+140*s,fx(dx+30),y+122*s),Z],body));
   [-18,0,18].forEach(t=>o.push(P([M(fx(dx+t),y+205*s),CV(fx(dx+t),y+188*s,fx(dx+t+8),y+188*s,fx(dx+t+9),y+205*s)],'none')) )});
  // frill + head
  o.push(P(blob(fx(150),y-35*s,105*s,112*s,.12,r),acc));
  for(let i=0;i<9;i++){const a=-2.4+i*.6;o.push(C(fx(150)+Math.cos(a)*88*s*flip,y-35*s+Math.sin(a)*94*s,13*s,belly))}
  o.push(E(fx(168),y-18*s,76*s,70*s,body));o.push(E(fx(205),y+18*s,48*s,38*s,belly));
  o.push(P([M(fx(150),y-78*s),CV(fx(160),y-135*s,fx(185),y-140*s,fx(190),y-82*s),CV(fx(172),y-70*s,fx(158),y-70*s,fx(150),y-78*s),Z],belly));
  o.push(P([M(fx(112),y-8*s),LN(fx(72),y-2*s),LN(fx(114),y+16*s),Z],belly));o.push(P([M(fx(238),y-2*s),LN(fx(282),y+8*s),LN(fx(240),y+24*s),Z],belly));
  o.push(...eye(fx(178),y-34*s,s,col),...smile(fx(212),y+22*s,.8*s),...cheek(fx(150),y+8*s,s,col));
  for(let i=0;i<6;i++)o.push(C(fx(-90+i*34),y+(i%2?18:-16)*s,17*s,acc));
 }else if(variant===2){ // stegosaurus
  o.push(P([M(fx(-140),y+30*s),CV(fx(-270),y-30*s,fx(-300),y+60*s,fx(-190),y+95*s),CV(fx(-150),y+100*s,fx(-130),y+65*s,fx(-140),y+30*s),Z],body));
  [[-255,-5],[-225,28]].forEach(p=>o.push(P([M(fx(p[0]),y+p[1]*s),LN(fx(p[0]-42),y+(p[1]-28)*s),LN(fx(p[0]+6),y+(p[1]+34)*s),Z],belly)));
  o.push(E(x,y+55*s,175*s,100*s,body));o.push(E(x,y+98*s,120*s,56*s,belly));
  [-110,-40,55,120].forEach(dx=>o.push(P([M(fx(dx-32),y+128*s),LN(fx(dx-28),y+205*s),LN(fx(dx+34),y+205*s),LN(fx(dx+30),y+124*s),Z],body)));
  for(let i=0;i<6;i++){const px=-135+i*52,py=-38-Math.sin(i/5*Math.PI)*38;
   o.push(P([M(fx(px-30),y+(py+55)*s),CV(fx(px-26),y+py*s,fx(px+22),y+py*s,fx(px+30),y+(py+55)*s),CV(fx(px),y+(py+72)*s,fx(px-18),y+(py+66)*s,fx(px-30),y+(py+55)*s),Z],acc))}
  o.push(P([M(fx(150),y+5*s),CV(fx(215),y-25*s,fx(262),y+5*s,fx(258),y+48*s),CV(fx(220),y+82*s,fx(168),y+78*s,fx(148),y+45*s),Z],body));
  o.push(...eye(fx(218),y+18*s,s,col),...smile(fx(238),y+48*s,.7*s));
 }else{ // long-neck
  o.push(P([M(fx(-135),y+35*s),CV(fx(-255),y+5*s,fx(-285),y+95*s,fx(-180),y+112*s),CV(fx(-135),y+112*s,fx(-118),y+70*s,fx(-135),y+35*s),Z],body));
  o.push(E(x,y+58*s,160*s,102*s,body));o.push(E(x,y+100*s,108*s,58*s,belly));
  [-105,-35,50,112].forEach(dx=>{o.push(P([M(fx(dx-34),y+128*s),CV(fx(dx-36),y+182*s,fx(dx-28),y+205*s,fx(dx-6),y+205*s),LN(fx(dx+34),y+205*s),CV(fx(dx+40),y+168*s,fx(dx+36),y+142*s,fx(dx+30),y+124*s),Z],body));
   [-16,2,18].forEach(t=>o.push(P([M(fx(dx+t),y+205*s),CV(fx(dx+t),y+190*s,fx(dx+t+8),y+190*s,fx(dx+t+9),y+205*s)],'none')))});
  o.push(P([M(fx(105),y+18*s),CV(fx(150),y-95*s,fx(178),y-150*s,fx(228),y-158*s),CV(fx(262),y-160*s,fx(272),y-118*s,fx(238),y-102*s),CV(fx(198),y-82*s,fx(185),y-5*s,fx(168),y+42*s),CV(fx(140),y+58*s,fx(112),y+48*s,fx(105),y+18*s),Z],body));
  o.push(E(fx(240),y-128*s,44*s,34*s,body));
  for(let i=0;i<5;i++)o.push(P([M(fx(118+i*17),y-(8+i*31)*s),CV(fx(104+i*17),y-(34+i*31)*s,fx(128+i*17),y-(40+i*31)*s,fx(140+i*17),y-(16+i*31)*s),Z],acc));
  o.push(...eye(fx(246),y-136*s,s,col),...smile(fx(256),y-112*s,.65*s),...cheek(fx(224),y-112*s,s,col));
  for(let i=0;i<7;i++)o.push(C(fx(-105+i*34),y+(i%2?22:-20)*s,16*s,acc));
 }
 return o}
function ocean(x,y,s,r,col,variant){
 const body=col?pick(r,['#4fb3d9','#39c2a5','#f28b82','#7c9eff']):'#fff',belly=col?'#e8fbff':'#fff',acc=col?'#ffd166':'#fff';let o=[];
 if(variant===1){ // turtle
  o.push(E(x,y+20*s,175*s,125*s,body));o.push(P(blob(x,y+15*s,132*s,92*s,.08,r),acc));
  [[0,-45],[-72,-12],[72,-12],[-42,48],[42,48],[0,12]].forEach(p=>o.push(P(blob(x+p[0]*s,y+p[1]*s,38*s,30*s,.15,r),belly)));
  o.push(C(x+205*s,y-5*s,52*s,body));o.push(...eye(x+222*s,y-18*s,s,col),...smile(x+228*s,y+12*s,.7*s),...cheek(x+198*s,y+10*s,s,col));
  [[-150,105,-1],[150,105,1],[-165,-55,-1],[120,-95,1]].forEach(p=>o.push(P([M(x+p[0]*s,y+p[1]*s),CV(x+(p[0]+p[2]*70)*s,y+(p[1]+38)*s,x+(p[0]+p[2]*88)*s,y+(p[1]-18)*s,x+(p[0]+p[2]*28)*s,y+(p[1]-38)*s),Z],body)));
 }else if(variant===2){ // octopus
  o.push(P([M(x-130*s,y+55*s),CV(x-145*s,y-120*s,x-60*s,y-185*s,x,y-185*s),CV(x+70*s,y-185*s,x+145*s,y-115*s,x+130*s,y+55*s),CV(x+70*s,y+88*s,x-70*s,y+88*s,x-130*s,y+55*s),Z],body));
  for(let i=0;i<6;i++){const tx=-118+i*47;o.push(P([M(x+(tx-20)*s,y+62*s),CV(x+(tx-30)*s,y+150*s,x+(tx+22)*s,y+150*s,x+(tx+20)*s,y+62*s),CV(x+tx*s,y+88*s,x+(tx-12)*s,y+84*s,x+(tx-20)*s,y+62*s),Z],body));
   o.push(C(x+tx*s,y+122*s,11*s,belly));o.push(C(x+tx*s,y+88*s,8*s,belly))}
  o.push(...eye(x-48*s,y-55*s,1.25*s,col),...eye(x+48*s,y-55*s,1.25*s,col),...smile(x,y-12*s,s),...cheek(x-88*s,y-18*s,s,col),...cheek(x+88*s,y-18*s,s,col));
  for(let i=0;i<8;i++)o.push(C(x+R(r,-95,95)*s,y+R(r,-155,-95)*s,R(r,9,18)*s,acc));
 }else{ // whale
  o.push(P([M(x-230*s,y+10*s),CV(x-150*s,y-115*s,x+80*s,y-135*s,x+190*s,y-45*s),CV(x+245*s,y+5*s,x+215*s,y+82*s,x+120*s,y+105*s),CV(x-40*s,y+135*s,x-190*s,y+105*s,x-230*s,y+10*s),Z],body));
  o.push(P([M(x-225*s,y+5*s),CV(x-300*s,y-72*s,x-330*s,y-62*s,x-312*s,y+2*s),CV(x-338*s,y+55*s,x-292*s,y+78*s,x-228*s,y+38*s),Z],body));
  o.push(P([M(x-185*s,y+72*s),CV(x-60*s,y+128*s,x+110*s,y+122*s,x+185*s,y+55*s),CV(x+90*s,y+92*s,x-90*s,y+98*s,x-185*s,y+72*s),Z],belly));
  for(let i=0;i<5;i++)o.push(P([M(x+(-120+i*62)*s,y+92*s),CV(x+(-92+i*62)*s,y+108*s,x+(-62+i*62)*s,y+108*s,x+(-38+i*62)*s,y+88*s)],'none','#111',3.5));
  o.push(P([M(x+25*s,y+92*s),CV(x+70*s,y+165*s,x+128*s,y+168*s,x+132*s,y+118*s),CV(x+92*s,y+88*s,x+48*s,y+80*s,x+25*s,y+92*s),Z],acc));
  o.push(...eye(x+145*s,y-22*s,1.15*s,col),...smile(x+182*s,y+18*s,.8*s),...cheek(x+112*s,y+12*s,s,col));
  for(let i=0;i<4;i++)o.push(P([M(x+(55+i*22)*s,y-112*s),CV(x+(35+i*28)*s,y-168*s,x+(78+i*26)*s,y-178*s,x+(92+i*20)*s,y-128*s)],'none',col?'#4fb3d9':'#111',5));
 }
 return o}
function farm(x,y,s,r,col,variant){
 const body=col?pick(r,['#ffffff','#ffd6a5','#f4a7b9','#ffe29a']):'#fff',acc=col?'#e76f51':'#fff',dark=col?'#5a4632':'#fff';let o=[];
 if(variant===1){ // pig
  o.push(E(x,y+45*s,165*s,118*s,col?'#f7a8b8':'#fff'));o.push(C(x+165*s,y-5*s,88*s,col?'#f7a8b8':'#fff'));
  o.push(P([M(x+105*s,y-72*s),CV(x+92*s,y-128*s,x+150*s,y-132*s,x+158*s,y-78*s),Z],col?'#f28ba0':'#fff'));
  o.push(P([M(x+198*s,y-78*s),CV(x+225*s,y-126*s,x+268*s,y-104*s,x+248*s,y-58*s),Z],col?'#f28ba0':'#fff'));
  o.push(E(x+205*s,y+18*s,46*s,34*s,col?'#ffc2d1':'#fff'));o.push(C(x+190*s,y+18*s,8*s,dark),C(x+220*s,y+18*s,8*s,dark));
  o.push(...eye(x+148*s,y-28*s,s,col),...eye(x+228*s,y-28*s,s,col),...cheek(x+118*s,y+18*s,s,col));
  [-105,-35,55,112].forEach(dx=>o.push(P([M(x+(dx-28)*s,y+132*s),LN(x+(dx-24)*s,y+205*s),LN(x+(dx+30)*s,y+205*s),LN(x+(dx+26)*s,y+130*s),Z],col?'#f7a8b8':'#fff')));
  o.push(P([M(x-162*s,y+5*s),CV(x-218*s,y-42*s,x-252*s,y+18*s,x-202*s,y+28*s),CV(x-238*s,y+58*s,x-198*s,y+72*s,x-168*s,y+42*s)],'none','#111',6));
 }else if(variant===2){ // chicken
  o.push(P([M(x-150*s,y+80*s),CV(x-190*s,y-45*s,x-70*s,y-110*s,x+35*s,y-88*s),CV(x+145*s,y-62*s,x+175*s,y+45*s,x+105*s,y+118*s),CV(x+10*s,y+168*s,x-118*s,y+150*s,x-150*s,y+80*s),Z],body));
  o.push(P([M(x-128*s,y-28*s),CV(x-228*s,y-112*s,x-262*s,y-58*s,x-196*s,y+2*s),CV(x-248*s,y+42*s,x-196*s,y+82*s,x-140*s,y+45*s),Z],acc));
  o.push(P(blob(x-8*s,y+28*s,88*s,66*s,.1,r),col?'#ffe8c2':'#fff'));
  for(let i=0;i<4;i++)o.push(P([M(x+(-62+i*36)*s,y+2*s),CV(x+(-42+i*36)*s,y+42*s,x+(-12+i*36)*s,y+42*s,x+(8+i*36)*s,y+2*s)],'none'));
  o.push(C(x+128*s,y-92*s,58*s,body));
  [-28,0,28].forEach(dx=>o.push(C(x+(128+dx)*s,y-148*s,24*s,col?'#e63946':'#fff')));
  o.push(P([M(x+178*s,y-92*s),LN(x+238*s,y-72*s),LN(x+180*s,y-48*s),Z],col?'#f59e0b':'#fff'));
  o.push(P([M(x+150*s,y-42*s),CV(x+178*s,y-5*s,x+150*s,y+28*s,x+128*s,y-8*s),Z],col?'#e63946':'#fff'));
  o.push(...eye(x+140*s,y-102*s,s,col));
  [-45,45].forEach(dx=>{o.push(L(x+dx*s,y+152*s,x+dx*s,y+208*s,'#111',6));[-24,0,24].forEach(t=>o.push(L(x+dx*s,y+208*s,x+(dx+t)*s,y+226*s,'#111',5)))});
 }else{ // cow
  o.push(E(x,y+50*s,172*s,112*s,body));
  [[-95,0],[15,42],[88,-28],[-15,-48]].forEach(p=>o.push(P(blob(x+p[0]*s,y+(50+p[1])*s,48*s,34*s,.35,r),col?'#8a6642':'#fff')));
  [-110,-38,58,118].forEach(dx=>{o.push(P([M(x+(dx-30)*s,y+132*s),LN(x+(dx-26)*s,y+205*s),LN(x+(dx+32)*s,y+205*s),LN(x+(dx+28)*s,y+128*s),Z],body));
   o.push(P([M(x+(dx-27)*s,y+182*s),LN(x+(dx+31)*s,y+182*s),LN(x+(dx+32)*s,y+205*s),LN(x+(dx-26)*s,y+205*s),Z],dark))});
  o.push(P([M(x-168*s,y+8*s),CV(x-205*s,y+82*s,x-198*s,y+150*s,x-178*s,y+188*s)],'none','#111',7));
  o.push(P(blob(x-178*s,y+202*s,24*s,34*s,.2,r),dark));
  o.push(E(x+188*s,y-28*s,82*s,78*s,body));
  o.push(P([M(x+128*s,y-82*s),CV(x+82*s,y-128*s,x+62*s,y-82*s,x+112*s,y-58*s),Z],col?'#f7c8d0':'#fff'));
  o.push(P([M(x+248*s,y-82*s),CV(x+292*s,y-128*s,x+312*s,y-82*s,x+262*s,y-58*s),Z],col?'#f7c8d0':'#fff'));
  o.push(P([M(x+142*s,y-96*s),CV(x+128*s,y-142*s,x+162*s,y-150*s,x+172*s,y-104*s),Z],col?'#ffe29a':'#fff'));
  o.push(P([M(x+222*s,y-96*s),CV(x+238*s,y-142*s,x+268*s,y-146*s,x+262*s,y-100*s),Z],col?'#ffe29a':'#fff'));
  o.push(E(x+190*s,y+22*s,58*s,42*s,col?'#f7c8d0':'#fff'));o.push(C(x+168*s,y+22*s,9*s,dark),C(x+212*s,y+22*s,9*s,dark));
  o.push(...eye(x+152*s,y-42*s,s,col),...eye(x+228*s,y-42*s,s,col));
  o.push(P([M(x+158*s,y-92*s),CV(x+180*s,y-66*s,x+202*s,y-66*s,x+222*s,y-92*s),CV(x+202*s,y-112*s,x+178*s,y-112*s,x+158*s,y-92*s),Z],acc));
 }
 return o}
function space(x,y,s,r,col,variant){
 const body=col?pick(r,['#e63946','#4361ee','#f59e0b','#7209b7']):'#fff',acc=col?'#ffd166':'#fff',glass=col?'#bde0fe':'#fff';let o=[];
 if(variant===1){ // planet
  o.push(C(x,y,150*s,col?'#f4a261':'#fff'));
  [[-62,-52,42],[48,-78,30],[78,38,48],[-38,66,36],[8,-8,24]].forEach(p=>o.push(C(x+p[0]*s,y+p[1]*s,p[2]*s,acc)));
  o.push(P([M(x-268*s,y+72*s),CV(x-120*s,y+158*s,x+150*s,y+158*s,x+268*s,y+58*s),CV(x+150*s,y+112*s,x-130*s,y+112*s,x-268*s,y+72*s),Z],col?'#ffd166':'#fff'));
  o.push(P([M(x-238*s,y+66*s),CV(x-90*s,y+128*s,x+130*s,y+128*s,x+238*s,y+54*s)],'none'));
  o.push(...eye(x-42*s,y-18*s,1.2*s,col),...eye(x+42*s,y-18*s,1.2*s,col),...smile(x,y+28*s,s),...cheek(x-82*s,y+22*s,s,col),...cheek(x+82*s,y+22*s,s,col));
 }else if(variant===2){ // alien
  o.push(P([M(x-105*s,y-28*s),CV(x-118*s,y-152*s,x-48*s,y-205*s,x,y-205*s),CV(x+55*s,y-205*s,x+120*s,y-148*s,x+105*s,y-28*s),CV(x+72*s,y+48*s,x-72*s,y+48*s,x-105*s,y-28*s),Z],col?'#7ac74f':'#fff'));
  o.push(E(x-42*s,y-88*s,30*s,44*s,col?'#123':'#fff'));o.push(E(x+42*s,y-88*s,30*s,44*s,col?'#123':'#fff'));
  o.push(C(x-34*s,y-104*s,8*s,'#fff','none',0),C(x+50*s,y-104*s,8*s,'#fff','none',0));
  o.push(...smile(x,y-22*s,.9*s),...cheek(x-78*s,y-30*s,s,col),...cheek(x+78*s,y-30*s,s,col));
  [-55,55].forEach(dx=>{o.push(P([M(x+dx*s,y-188*s),CV(x+(dx*1.7)*s,y-252*s,x+(dx*2)*s,y-262*s,x+(dx*2.15)*s,y-228*s)],'none','#111',6));o.push(C(x+(dx*2.15)*s,y-232*s,20*s,acc))});
  o.push(P([M(x-72*s,y+48*s),CV(x-92*s,y+142*s,x-52*s,y+198*s,x,y+198*s),CV(x+55*s,y+198*s,x+92*s,y+140*s,x+72*s,y+48*s),Z],body));
  o.push(C(x,y+112*s,34*s,acc));o.push(P(star(x,y+112*s,24*s,10*s,5),col?'#fff':'none'));
  o.push(P([M(x-72*s,y+82*s),CV(x-158*s,y+105*s,x-178*s,y+160*s,x-148*s,y+188*s),CV(x-112*s,y+168*s,x-82*s,y+128*s,x-62*s,y+108*s),Z],body));
  o.push(P([M(x+72*s,y+82*s),CV(x+158*s,y+55*s,x+188*s,y+5*s,x+162*s,y-28*s),CV(x+122*s,y+18*s,x+88*s,y+58*s,x+62*s,y+108*s),Z],body));
 }else{ // rocket
  o.push(P([M(x,y-245*s),CV(x+92*s,y-150*s,x+112*s,y-18*s,x+88*s,y+118*s),CV(x+42*s,y+158*s,x-42*s,y+158*s,x-88*s,y+118*s),CV(x-112*s,y-18*s,x-92*s,y-150*s,x,y-245*s),Z],col?'#f1faee':'#fff'));
  o.push(P([M(x-78*s,y-118*s),CV(x-38*s,y-190*s,x+38*s,y-190*s,x+78*s,y-118*s),CV(x+30*s,y-92*s,x-30*s,y-92*s,x-78*s,y-118*s),Z],body));
  o.push(C(x,y-18*s,56*s,glass));o.push(C(x,y-18*s,40*s,col?'#fff':'none'));
  o.push(C(x,y-28*s,24*s,col?'#ffd6a5':'#fff'));o.push(P([M(x-24*s,y+22*s),CV(x,y-2*s,x+24*s,y+22*s,x+20*s,y+34*s),LN(x-20*s,y+34*s),Z],body));
  o.push(P([M(x-88*s,y+62*s),CV(x-178*s,y+128*s,x-192*s,y+205*s,x-118*s,y+198*s),CV(x-92*s,y+160*s,x-84*s,y+112*s,x-88*s,y+62*s),Z],body));
  o.push(P([M(x+88*s,y+62*s),CV(x+178*s,y+128*s,x+192*s,y+205*s,x+118*s,y+198*s),CV(x+92*s,y+160*s,x+84*s,y+112*s,x+88*s,y+62*s),Z],body));
  o.push(P([M(x-62*s,y+132*s),LN(x+62*s,y+132*s),LN(x+48*s,y+172*s),LN(x-48*s,y+172*s),Z],acc));
  o.push(P([M(x-42*s,y+178*s),CV(x-28*s,y+245*s,x,y+285*s,x+8*s,y+238*s),CV(x+28*s,y+278*s,x+48*s,y+225*s,x+42*s,y+178*s),Z],col?'#ff9f1c':'#fff'));
  o.push(P([M(x-20*s,y+182*s),CV(x-8*s,y+228*s,x+12*s,y+238*s,x+22*s,y+184*s),Z],col?'#ffe66d':'#fff'));
  [-52,52].forEach(dx=>o.push(C(x+dx*s,y+78*s,17*s,acc)));
 }
 return o}
function mandala(x,y,s,r,col,detailed){
 const cols=['#e63946','#f59e0b','#2a9d8f','#4361ee','#9b5de5'];let o=[];
 const rings=detailed?6:4;
 for(let ring=rings;ring>=1;ring--){const rad=ring*46*s,n=8+ring*4,pet=34*s+ring*4*s;
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+ring*.18,px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad;
   o.push(P([M(px,py),CV(px+Math.cos(a-.55)*pet,py+Math.sin(a-.55)*pet,px+Math.cos(a)*pet*1.25,py+Math.sin(a)*pet*1.25,px+Math.cos(a)*pet*1.45,py+Math.sin(a)*pet*1.45),
             CV(px+Math.cos(a+.55)*pet,py+Math.sin(a+.55)*pet,px,py,px,py),Z],col?cols[ring%cols.length]:'#fff','#111',3.5))}}
 o.push(C(x,y,58*s,col?'#ffd166':'#fff'));o.push(P(star(x,y,42*s,18*s,8),col?'#e63946':'#fff'));
 o.push(C(x,y,16*s,col?'#fff':'#fff'));
 return o}
function generic(x,y,s,r,col,topic,variant){
 const body=col?pick(r,['#ffd166','#8ecae6','#ffb703','#90e0a8']):'#fff',acc=col?'#ef476f':'#fff';let o=[];
 const shapes=[()=>P(star(x,y,190*s,84*s,5),body),()=>P(heart(x,y,165*s),body),
  ()=>{o.push(E(x,y-42*s,128*s,158*s,body));o.push(P([M(x-22*s,y+112*s),LN(x+22*s,y+112*s),LN(x,y+152*s),Z],acc));o.push(P([M(x,y+152*s),CV(x-52*s,y+205*s,x+48*s,y+232*s,x,y+292*s)],'none'));return null},
  ()=>{o.push(P([M(x-185*s,y+82*s),CV(x-185*s,y-22*s,x-92*s,y-52*s,x-38*s,y-112*s),CV(x+22*s,y-168*s,x+118*s,y-142*s,x+150*s,y-62*s),CV(x+215*s,y-38*s,x+228*s,y+42*s,x+198*s,y+82*s),Z],body));
       o.push(C(x-105*s,y+92*s,48*s,acc));o.push(C(x+118*s,y+92*s,48*s,acc));o.push(C(x-105*s,y+92*s,20*s,'#fff'));o.push(C(x+118*s,y+92*s,20*s,'#fff'));
       o.push(P([M(x-28*s,y-96*s),LN(x+72*s,y-112*s),LN(x+112*s,y-48*s),LN(x-58*s,y-42*s),Z],col?'#bde0fe':'#fff'));return null}];
 const sh=shapes[variant%shapes.length]();if(sh)o.push(sh);
 o.push(...eye(x-42*s,y-18*s,1.1*s,col),...eye(x+42*s,y-18*s,1.1*s,col),...smile(x,y+30*s,s),...cheek(x-82*s,y+24*s,s,col),...cheek(x+82*s,y+24*s,s,col));
 for(let i=0;i<6;i++)o.push(P(star(x+R(r,-230,230)*s,y+R(r,-220,190)*s,R(r,14,28)*s,R(r,6,12)*s,5),acc,'#111',3));
 return o}
const CHAR={dino,ocean,farm,space};
function nicheOf(topic){const q=String(topic||'').toLowerCase();
 if(/dino|triceratops|stegosaurus|ديناصور/.test(q))return'dino';
 if(/ocean|sea|whale|turtle|octopus|marine|shark|dolphin|بحر|حوت|سلحفاة|أخطبوط/.test(q))return'ocean';
 if(/farm|cow|pig|chicken|barn|مزرعة|بقرة|دجاج/.test(q))return'farm';
 if(/space|planet|rocket|astronaut|فضاء|كواكب|صاروخ/.test(q))return'space';
 if(/mandala|ماندالا/.test(q))return'mandala';
 return'generic'}
const NICHE_TITLES={dino:'Dinosaurs',ocean:'Ocean Animals',farm:'Farm Animals',space:'Space and Planets',mandala:'Mandala',generic:'Cute Animals'};
function character(niche,x,y,s,r,col,variant,topic){
 if(niche==='mandala')return mandala(x,y,s*.82,r,col,variant>0);
 if(CHAR[niche])return CHAR[niche](x,y,s,r,col,variant%3);
 return generic(x,y,s,r,col,topic,variant)}
function scene(niche,r,col,detailed){
 let o=[];const sky=col?'#dff6ff':'#fff',gr=col?'#b7e4a8':'#fff',sea=col?'#bde0fe':'#fff';
 if(niche==='ocean'){o.push({k:'r',x:0,y:0,w:W,h:H,f:sea,s:'none',sw:0});
  for(let i=0;i<7;i++){const y=150+i*128;o.push(P([M(-20,y),CV(180,y-42,340,y+42,540,y),CV(690,y-36,800,y+30,875,y-8)],'none',col?'#4fb3d9':'#111',4))}
  for(let i=0;i<14;i++)o.push(C(R(r,60,790),R(r,120,1000),R(r,9,30),col?'#ffffff':'#fff','#111',3));
  for(let i=0;i<5;i++){const x=70+i*175+R(r,-25,25);o.push(P([M(x,1085),CV(x-42,965,x+38,905,x-8,800),CV(x+42,900,x-30,980,x+28,1085),Z],col?'#2a9d8f':'#fff'));
   o.push(P(star(x+58,1035,34,15,5),col?'#ff9f1c':'#fff'))}
 }else if(niche==='space'){o.push({k:'r',x:0,y:0,w:W,h:H,f:col?'#14213d':'#fff',s:'none',sw:0});
  for(let i=0;i<42;i++)o.push(P(star(R(r,35,815),R(r,45,1055),R(r,9,24),R(r,4,10),5),col?'#ffe66d':'#fff','#111',2.5));
  o.push(C(R(r,110,740),R(r,110,260),R(r,42,68),col?'#f4a261':'#fff'));
  o.push(P([M(0,1010),CV(220,920,430,1040,650,965),CV(760,930,830,975,850,955),LN(850,1100),LN(0,1100),Z],col?'#6c757d':'#fff'));
  for(let i=0;i<6;i++)o.push(E(R(r,70,780),R(r,990,1070),R(r,28,62),R(r,10,20),col?'#adb5bd':'#fff'));
 }else if(niche==='mandala'){o.push({k:'r',x:0,y:0,w:W,h:H,f:col?'#fff8e7':'#fff',s:'none',sw:0});
  [[70,80],[780,80],[70,1020],[780,1020]].forEach(p=>o.push(P(star(p[0],p[1],42,18,8),col?'#ffd166':'#fff')));
 }else{o.push({k:'r',x:0,y:0,w:W,h:H,f:sky,s:'none',sw:0});
  o.push(C(R(r,650,760),R(r,105,175),58,col?'#ffd60a':'#fff'));
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2;o.push(L(705+Math.cos(a)*72,140+Math.sin(a)*72,705+Math.cos(a)*98,140+Math.sin(a)*98,'#111',5))}
  for(let i=0;i<3;i++){const cx=130+i*260+R(r,-45,45),cy=125+R(r,0,85);
   o.push(P(blob(cx,cy,92,38,.25,r),col?'#ffffff':'#fff'))}
  if(niche==='dino'){o.push(P([M(585,760),LN(690,430),LN(800,760),Z],col?'#bc6c25':'#fff'));
   o.push(P([M(648,545),CV(672,500,710,500,734,545),CV(706,570,676,570,648,545),Z],col?'#e63946':'#fff'));
   o.push(P([M(690,430),CV(660,360,720,330,700,270)],'none','#111',6))}
  if(niche==='farm'){o.push({k:'r',x:52,y:560,w:230,h:205,f:col?'#e63946':'#fff',s:'#111',sw:5});
   o.push(P([M(32,565),LN(167,452),LN(302,565),Z],col?'#9d0208':'#fff'));
   o.push({k:'r',x:128,y:640,w:78,h:125,f:col?'#fff3d6':'#fff',s:'#111',sw:5});
   o.push(L(128,640,206,765),L(206,640,128,765))}
  o.push(P([M(0,860),CV(210,770,390,900,600,825),CV(725,785,810,830,850,810),LN(850,1100),LN(0,1100),Z],gr));
  for(let i=0;i<4;i++){const x=72+i*225+R(r,-35,35);
   o.push(P([M(x-13,905),LN(x-8,790),LN(x+14,790),LN(x+18,905),Z],col?'#8a6642':'#fff'));
   o.push(C(x,735,72,col?'#57a773':'#fff'));o.push(C(x-52,775,48,col?'#57a773':'#fff'));o.push(C(x+54,775,48,col?'#57a773':'#fff'));
   for(let j=0;j<5;j++)o.push(C(x+R(r,-62,62),735+R(r,-48,48),11,col?'#ef476f':'#fff'))}
  for(let i=0;i<16;i++){const x=R(r,35,815),y=R(r,920,1065);
   o.push(L(x,y,x,y-28,'#111',3));o.push(C(x,y-38,13,col?pick(r,['#ef476f','#ffd166','#9b5de5']):'#fff'))}
 }
 if(detailed){for(let i=0;i<18;i++)o.push(P(star(R(r,45,805),R(r,60,1040),R(r,10,22),R(r,5,10),5),'none','#111',2.5))}
 return o}
const TYPE_NAMES=['Bold-line coloring','Detailed coloring','Mandala','Dot-to-dot','Maze','Tracing','Count & color','Find & color','Spot the difference','Match the shadow','Cut & paste','Step-by-step drawing','Complete the picture','Pixel art','Word search','Kids sudoku','Color by numbers','Match & connect'];
function header(txt,sub){return[TX(W/2,72,txt,40,{bold:true}),sub?TX(W/2,118,sub,27):null].filter(Boolean)}
function pagePrims(spec){
 const r=rng(spec.seed),n=spec.niche,type=spec.type,v=spec.variant;
 const title=spec.topic;let o=[];
 const small=(x,y,s,col)=>character(n,x,y,s,r,col,v,title);
 if(type===4){ // maze
  o.push(...header('Help your friend!','Find the path through the maze'));
  const cols=13,rows=16,cw=54,ch=54,x0=(W-cols*cw)/2,y0=170;
  const cells=Array.from({length:rows},()=>Array.from({length:cols},()=>({v:false,w:[1,1,1,1]})));
  const stack=[[0,0]];cells[0][0].v=true;
  while(stack.length){const[cx,cy]=stack[stack.length-1];const nb=[];
   [[0,-1,0],[1,0,1],[0,1,2],[-1,0,3]].forEach(d=>{const nx=cx+d[0],ny=cy+d[1];
    if(nx>=0&&ny>=0&&nx<cols&&ny<rows&&!cells[ny][nx].v)nb.push([nx,ny,d[2]])});
   if(!nb.length){stack.pop();continue}const[nx,ny,dir]=pick(r,nb);
   cells[cy][cx].w[dir]=0;cells[ny][nx].w[(dir+2)%4]=0;cells[ny][nx].v=true;stack.push([nx,ny])}
  cells[0][0].w[3]=0;cells[rows-1][cols-1].w[1]=0;
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const c=cells[y][x],px=x0+x*cw,py=y0+y*ch;
   if(c.w[0])o.push(L(px,py,px+cw,py,'#111',6));if(c.w[3])o.push(L(px,py,px,py+ch,'#111',6));
   if(y===rows-1&&c.w[2])o.push(L(px,py+ch,px+cw,py+ch,'#111',6));
   if(x===cols-1&&c.w[1])o.push(L(px+cw,py,px+cw,py+ch,'#111',6))}
  o.push(...character(n,105,1055,.13,r,false,v,title));o.push(P(star(742,1062,30,13,5),'#fff'));
  o.push(TX(70,150,'START',24,{bold:true}),TX(745,1052,'FINISH',24,{bold:true}));
 }else if(type===3){ // dot to dot: star/heart outline points
  o.push(...header('Connect the dots!','1 to 30 — then color the picture'));
  const pts=[];const shape=v%2?heart(W/2,590,330):star(W/2,590,360,165,5);
  // sample polyline
  const poly=[];let cur=null;
  shape.forEach(c=>{if(c[0]==='M')cur=[c[1],c[2]];else if(c[0]==='L'){poly.push([cur,[c[1],c[2]]]);cur=[c[1],c[2]]}
   else if(c[0]==='C'){let p0=cur;for(let i=1;i<=8;i++){const t=i/8,mt=1-t;
    const x=mt**3*p0[0]+3*mt*mt*t*c[1]+3*mt*t*t*c[3]+t**3*c[5];
    const y=mt**3*p0[1]+3*mt*mt*t*c[2]+3*mt*t*t*c[4]+t**3*c[6];
    poly.push([cur,[x,y]]);cur=[x,y]}}});
  let total=0;poly.forEach(sg=>total+=Math.hypot(sg[1][0]-sg[0][0],sg[1][1]-sg[0][1]));
  for(let i=0;i<30;i++){let d=total*i/30;
   for(const sg of poly){const len=Math.hypot(sg[1][0]-sg[0][0],sg[1][1]-sg[0][1]);
    if(d<=len){pts.push([sg[0][0]+(sg[1][0]-sg[0][0])*d/len,sg[0][1]+(sg[1][1]-sg[0][1])*d/len]);break}d-=len}}
  pts.forEach((p,i)=>{o.push(C(p[0],p[1],7,'#111','none',0));o.push(TX(p[0]+24,p[1]-14,i+1,25,{bold:true}))});
  o.push(...character(n,W/2,610,.55,r,false,v,title));
 }else if(type===6){ // count
  const count=RI(r,4,10);spec.count=count;
  o.push(...header('Count & color!','How many do you see? Write the number: ___'));
  const pos=[];let guard=0;
  while(pos.length<count&&guard++<500){const x=R(r,150,700),y=R(r,285,800);
   if(pos.every(p=>Math.hypot(p[0]-x,p[1]-y)>215)){pos.push([x,y]);o.push(...character(n,x,y,.34,r,false,(v+pos.length)%3,title))}}
  while(pos.length<count){const gx=170+(pos.length%3)*255,gy=300+Math.floor(pos.length/3)*240;pos.push([gx,gy]);o.push(...character(n,gx,gy,.3,r,false,(v+pos.length)%3,title))}
  o.push({k:'r',x:355,y:930,w:140,h:95,f:'#fff',s:'#111',sw:6});
 }else if(type===5){ // tracing
  const chars=spec.age==='Adults'?'AaBbCc':'ABCDEFGHIJ';const start=RI(r,0,Math.max(0,chars.length-4));
  o.push(...header('Trace the letters','Follow the dotted lines'));
  for(let row=0;row<4;row++){const ch=chars[(start+row)%chars.length];
   o.push(L(80,300+row*205,770,300+row*205,'#999',3,[10,10]),L(80,445+row*205,770,445+row*205,'#999',3,[10,10]));
   for(let i=0;i<4;i++)o.push(TX(150+i*185,438+row*205,i===0?ch:ch,150,{color:i===0?'#111':'#bbb',bold:true}))}
 }else if(type===8){ // spot difference
  o.push(...header('Spot 5 differences','Circle what changed in the bottom picture'));
  o.push({k:'r',x:55,y:150,w:740,h:400,f:'#fff',s:'#111',sw:5},{k:'r',x:55,y:585,w:740,h:400,f:'#fff',s:'#111',sw:5});
  const r2=rng(spec.seed);
  const top=character(n,330,385,.72,r2,false,v,title);
  o.push(...top);
  const bot=character(n,330,820,.72,rng(spec.seed),false,v,title);
  o.push(...bot);
  // 5 deliberate differences in bottom panel
  o.push(P(star(665,700,42,18,5),'#fff'),C(665,860,38,'#fff'),P(heart(150,905,42),'#fff'),
         TX(680,950,'5',54,{bold:true}),P(star(150,680,34,15,6),'#fff'));
 }else if(type===9){ // shadow match
  o.push(...header('Match the shadow','Draw a line to the correct shadow'));
  o.push(...character(n,235,430,.62,rng(spec.seed+v*31),false,v,title));
  const order=[0,1,2].sort(()=>r()-.5);
  order.forEach((vv,i)=>{const sh=character(n,620,300+i*300,.5,rng(spec.seed+i*31),false,vv,title);
   sh.forEach(p=>{p.f=p.k==='t'?'#111':'#333';p.s='#333';if(p.k==='t')p.color='#333'});o.push(...sh);
   o.push(C(455,300+i*300,10,'#111','none',0))});
  o.push(C(420,430,10,'#111','none',0));
 }else if(type===10){ // cut & paste
  o.push(...header('Cut & paste','Cut on the dashed lines and glue in your notebook'));
  for(let i=0;i<4;i++){const x=225+(i%2)*400,y=390+Math.floor(i/2)*430;
   o.push({k:'r',x:x-185,y:y-190,w:370,h:380,f:'#fff',s:'#111',sw:4,dash:[16,12]});
   o.push(...character(n,x,y,.58,r,false,(v+i)%3,title))}
 }else if(type===11){ // step by step
  o.push(...header('Draw step by step','Copy each step, then draw your own!'));
  for(let i=0;i<4;i++){const x=225+(i%2)*400,y=390+Math.floor(i/2)*430;
   o.push({k:'r',x:x-185,y:y-190,w:370,h:380,f:'#fff',s:'#111',sw:4});
   o.push(TX(x-145,y-135,'Step '+(i+1),30,{bold:true}));
   const parts=character(n,x,y+25,.58,rng(spec.seed),false,v,title);
   const cut=Math.max(2,Math.floor(parts.length*(i+1)/4));
   o.push(...parts.slice(0,i===3?parts.length:cut))}
 }else if(type===12){ // complete picture (mirror guide)
  o.push(...header('Complete the picture','Draw the missing half'));
  o.push(L(W/2,170,W/2,1010,'#999',4,[14,12]));
  const parts=character(n,W/2,600,.95,r,false,v,title);
  o.push(...parts); // full faint guide on right via overlay handled visually by white cover
  o.push({k:'r',x:W/2+3,y:165,w:W/2-60,h:850,f:'#fff',s:'none',sw:0});
  o.push(L(W/2,170,W/2,1010,'#999',4,[14,12]));
 }else if(type===13){ // pixel art
  o.push(...header('Pixel art','Color the squares to reveal the picture'));
  const gx=125,gy=230,cell=50,nn=12;
  const pat=[];for(let y=0;y<nn;y++){pat.push([]);for(let x=0;x<nn;x++){
   const dx=x-5.5,dy=y-5.5;const shapes=[Math.hypot(dx,dy)<4.6,Math.abs(dx)+Math.abs(dy)<5.2,(Math.abs(dx)<1.6||Math.abs(dy)<1.6)&&Math.hypot(dx,dy)<5.4,Math.hypot(dx,dy)>2.4&&Math.hypot(dx,dy)<5];pat[y].push(shapes[v%4]&&!(Math.abs(dx)<1&&dy<-1&&v%4===0))}}
  for(let y=0;y<nn;y++)for(let x=0;x<nn;x++){
   o.push({k:'r',x:gx+x*cell,y:gy+y*cell,w:cell,h:cell,f:'#fff',s:'#bbb',sw:2});
   if(pat[y][x])o.push(C(gx+x*cell+25,gy+y*cell+25,6,'#111','none',0))}
  o.push(TX(W/2,925,'Color every square with a dot',30));
  o.push(...character(n,W/2,1015,.22,r,false,v,title));
 }else if(type===14){ // word search
  const words=(title.toUpperCase().replace(/[^A-Z ]/g,'').split(/\s+/).filter(w=>w.length>=3).slice(0,3));
  const list=[...new Set([...words,'COLOR','FUN','PLAY','ART','BOOK'].filter(w=>w.length>=3&&w.length<=12))].slice(0,6);
  o.push(...header('Word search','Find: '+list.join('  ·  ')));
  const nn=12,cell=56,gx=(W-nn*cell)/2,gy=215,grid=Array.from({length:nn},()=>Array(nn).fill(''));
  list.forEach((w,i)=>{const y=i*2%nn,x=RI(r,0,Math.max(0,nn-w.length));
   for(let j=0;j<w.length&&x+j<nn;j++)grid[y][x+j]=w[j]});
  const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for(let y=0;y<nn;y++)for(let x=0;x<nn;x++){
   o.push({k:'r',x:gx+x*cell,y:gy+y*cell,w:cell,h:cell,f:'#fff',s:'#ccc',sw:2});
   o.push(TX(gx+x*cell+cell/2,gy+y*cell+40,grid[y][x]||letters[RI(r,0,25)],34,{bold:true}))}
 }else if(type===15){ // sudoku 4x4
  o.push(...header('Kids sudoku','Use 1, 2, 3, 4 once in every row, column and box'));
  const base=[[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]];
  const perm=[1,2,3,4].sort(()=>r()-.5),cell=145,gx=(W-4*cell)/2,gy=250;
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){
   o.push({k:'r',x:gx+x*cell,y:gy+y*cell,w:cell,h:cell,f:'#fff',s:'#111',sw:(x%2===0&&y%2===0)?7:3});
   if(r()<.45)o.push(TX(gx+x*cell+cell/2,gy+y*cell+98,perm[base[y][x]-1],76,{bold:true}))}
  o.push(...character(n,W/2,975,.3,r,false,v,title));
 }else if(type===16){ // color by numbers
  o.push(...header('Color by numbers','1 = Red   2 = Blue   3 = Green   4 = Yellow   5 = Pink'));
  o.push(...scene(n,r,false,true));
  o.push(...character(n,W/2,600,.95,r,false,v,title));
  for(let i=0;i<9;i++)o.push(TX(R(r,180,670),R(r,330,850),RI(r,1,5),44,{bold:true}));
 }else if(type===17){ // match & connect
  o.push(...header('Match & connect','Draw a line between the matching pictures'));
  const order=[0,1,2].sort(()=>r()-.5);
  for(let i=0;i<3;i++){o.push(...character(n,220,320+i*300,.5,rng(spec.seed+i*17),false,i,title));
   o.push(C(405,320+i*300,10,'#111','none',0),C(450,320+i*300,10,'#111','none',0));
   o.push(...character(n,635,320+i*300,.5,rng(spec.seed+order[i]*17),false,order[i],title))}
 }else if(type===7){ // find & color
  o.push(...header('Find & color','Find and color 5 hidden stars'));
  o.push(...scene(n,r,false,true));
  o.push(...character(n,W/2,620,.92,r,false,v,title));
  for(let i=0;i<5;i++)o.push(P(star(R(r,90,760),R(r,220,960),30,13,5),'#fff','#111',4));
 }else if(type===2){ // mandala page
  o.push(...header('Mandala','Relax and color'));
  o.push(...mandala(W/2,600,1.05,r,false,true));
 }else{ // coloring (0 bold, 1 detailed)
  o.push(...scene(n,r,false,type===1));
  const cx=W/2+R(r,-55,55),cy=610+R(r,-35,35),sc=R(r,.88,1.02);
  o.push(...character(n,cx,cy,sc,r,false,v,title));
  if(r()<.65)o.push(...character(n,R(r,135,205),R(r,735,790),.3,r,false,(v+1)%3,title));
  if(r()<.5)o.push(...character(n,R(r,645,715),R(r,730,785),.28,r,false,(v+2)%3,title));
 }
 o.push(TX(W/2,1062,spec.label||'',24,{color:'#555'}));
 return o}
/* ---------- book generation with dedup ---------- */
function generateBook(opts){
 const niche=nicheOf(opts.topic),topic=escT(opts.topic)||NICHE_TITLES[niche];
 const pages=Math.max(24,Math.min(200,Math.round(opts.pages||96)));
 let types=[...new Set((opts.types||[]).map(Number).filter(t=>Number.isInteger(t)&&t>=0&&t<18))];if(!types.length)types=[0,4,6];
 const seedBase=parseInt(hash(topic+pages+types.join(',')),36);
 const seen=new Set(),specs=[],warnings=[];
 const contentTarget=opts.blankBacks?Math.floor((pages-2)/2):pages-2;
 let attempt=0;
 while(specs.length<contentTarget&&attempt<contentTarget*40){
  const i=specs.length,type=types[attempt%types.length];
  const seed=seedBase+attempt*7919+type*104729;
  const variant=attempt%3;
  // signature: type+variant+seed-bucket composition fingerprint
  const sig=hash(JSON.stringify(pagePrims({type,seed,variant,niche,topic,age:opts.age||'4-8',label:''})));
  attempt++;
  if(seen.has(sig))continue;
  seen.add(sig);
  specs.push({type,seed,variant,niche,topic,age:opts.age||'4-8',
   label:TYPE_NAMES[type]+' · '+(specs.length+1)});
 }
 const uniqueVariants=types.length*3;
 if(contentTarget>uniqueVariants*8)warnings.push(
  'Niche library is small for '+pages+' pages: pages stay unique by seeded scene/pose/activity variation, but add more page types or AI/CC0 art for a richer book.');
 const book={topic,niche,age:opts.age||'4-8',pages,types,author:escT(opts.author)||'Jilali Elattari',
  blankBacks:!!opts.blankBacks,specs,warnings,seedBase,
  title:opts.title||(topic+' Coloring and Activity Book')};
 book.totalPages=pages;book.extraBlank=pages-(2+specs.length+(book.blankBacks?specs.length:0));
 // if blank backs made odd, trim/pad handled by totalPages reporting
 return book}
function bookPages(book){ // array of prims arrays, exact interior order
 const out=[];
 out.push([TX(W/2,300,book.topic.toUpperCase(),64,{bold:true}),
   TX(W/2,385,'Coloring and Activity Book',44,{bold:true}),
   TX(W/2,455,'Ages '+book.age+'  ·  '+book.pages+' Pages',34),
   ...character(book.niche,W/2,700,.78,rng(book.seedBase),false,0,book.topic),
   TX(W/2,1010,book.author,36,{bold:true})]);
 const year=new Date().getFullYear();
 out.push([TX(W/2,320,'Copyright (c) '+year+' '+book.author,34,{bold:true}),
   TX(W/2,400,'All rights reserved.',30),
   TX(W/2,470,'No part of this book may be reproduced',28),
   TX(W/2,512,'without written permission, except for',28),
   TX(W/2,554,'personal coloring use of single pages.',28),
   TX(W/2,650,'Original procedural artwork created',28),
   TX(W/2,692,'with KDP Book Studio.',28),
   TX(W/2,790,'This book belongs to:',30),
   L(225,870,625,870,'#111',4)]);
 book.specs.forEach(sp=>{out.push(pagePrims(sp));
  if(book.blankBacks)out.push([])});
 for(let i=0;i<(book.extraBlank||0);i++)out.push([]);
 return out}
/* ---------- SVG preview ---------- */
function primSVG(p){
 const dash=p.dash?' stroke-dasharray="'+p.dash.join(' ')+'"':'';
 if(p.k==='p'){const d=p.d.map(c=>c[0]+c.slice(1).map(v=>Math.round(v*10)/10).join(' ')).join(' ');
  return '<path d="'+d+'" fill="'+p.f+'" stroke="'+p.s+'" stroke-width="'+p.w+'" stroke-linejoin="round" stroke-linecap="round"'+dash+'/>'}
 if(p.k==='e')return '<ellipse cx="'+p.cx+'" cy="'+p.cy+'" rx="'+p.rx+'" ry="'+p.ry+'" fill="'+p.f+'" stroke="'+p.s+'" stroke-width="'+p.w+'"/>';
 if(p.k==='r')return '<rect x="'+p.x+'" y="'+p.y+'" width="'+p.w+'" height="'+p.h+'" fill="'+p.f+'" stroke="'+p.s+'" stroke-width="'+(p.sw||0)+'"'+dash+'/>';
 if(p.k==='l')return '<line x1="'+p.x1+'" y1="'+p.y1+'" x2="'+p.x2+'" y2="'+p.y2+'" stroke="'+p.s+'" stroke-width="'+p.w+'" stroke-linecap="round"'+dash+'/>';
 if(p.k==='t')return '<text x="'+p.x+'" y="'+p.y+'" font-size="'+p.size+'" text-anchor="'+p.anchor+'" font-family="Arial,sans-serif" font-weight="'+(p.bold?'700':'400')+'" fill="'+p.color+'">'+
  String(p.txt).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</text>';
 return ''}
const pageSVG=prims=>'<svg viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" role="img"><rect width="'+W+'" height="'+H+'" fill="#fff"/>'+prims.map(primSVG).join('')+'</svg>';
/* ---------- vector PDF writer (original, MIT-style own code) ---------- */
function hexRGB(h){if(!h||h==='none')return null;
 const named={white:'#ffffff',black:'#111111'};h=named[h]||h;
 if(/^#[0-9a-f]{3}$/i.test(h))h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];
 const m=/^#([0-9a-f]{6})$/i.exec(h);if(!m)return[0,0,0];
 const n=parseInt(m[1],16);return[((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255]}
function primPDF(p,scale,ox,oy,pageH){
 const X=v=>(ox+v*scale).toFixed(2),Y=v=>(pageH-(oy+v*scale)).toFixed(2);
 let s='';
 const fill=hexRGB(p.f),stroke=hexRGB(p.s);
 if(p.k==='t'){const c=hexRGB(p.color)||[0,0,0];
  const txt=escT(p.txt).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
  const size=p.size*scale,approx=txt.length*size*(p.bold?.58:.52);
  let x=ox+p.x*scale;if(p.anchor==='middle')x-=approx/2;else if(p.anchor==='end')x-=approx;
  if(p.rot)return 'BT /F'+(p.bold?'2':'1')+' '+size.toFixed(2)+' Tf '+c.map(v=>v.toFixed(3)).join(' ')+' rg 0 1 -1 0 '+
   (ox+p.x*scale).toFixed(2)+' '+(pageH-(oy+p.y*scale)-approx/2).toFixed(2)+' Tm ('+txt+') Tj ET\n';
  return 'BT /F'+(p.bold?'2':'1')+' '+size.toFixed(2)+' Tf '+c.map(v=>v.toFixed(3)).join(' ')+' rg '+
   x.toFixed(2)+' '+Y(p.y)+' Td ('+txt+') Tj ET\n'}
 let path='';
 if(p.k==='p'){p.d.forEach(c=>{if(c[0]==='M')path+=X(c[1])+' '+Y(c[2])+' m\n';
   else if(c[0]==='L')path+=X(c[1])+' '+Y(c[2])+' l\n';
   else if(c[0]==='C')path+=X(c[1])+' '+Y(c[2])+' '+X(c[3])+' '+Y(c[4])+' '+X(c[5])+' '+Y(c[6])+' c\n';
   else if(c[0]==='Z')path+='h\n'})}
 else if(p.k==='e'){const k=.5523,cx=p.cx,cy=p.cy,rx=p.rx,ry=p.ry;
  path+=X(cx-rx)+' '+Y(cy)+' m\n'+X(cx-rx)+' '+Y(cy-ry*k)+' '+X(cx-rx*k)+' '+Y(cy-ry)+' '+X(cx)+' '+Y(cy-ry)+' c\n'+
   X(cx+rx*k)+' '+Y(cy-ry)+' '+X(cx+rx)+' '+Y(cy-ry*k)+' '+X(cx+rx)+' '+Y(cy)+' c\n'+
   X(cx+rx)+' '+Y(cy+ry*k)+' '+X(cx+rx*k)+' '+Y(cy+ry)+' '+X(cx)+' '+Y(cy+ry)+' c\n'+
   X(cx-rx*k)+' '+Y(cy+ry)+' '+X(cx-rx)+' '+Y(cy+ry*k)+' '+X(cx-rx)+' '+Y(cy)+' c\nh\n'}
 else if(p.k==='r'){path+=X(p.x)+' '+Y(p.y+p.h)+' '+(p.w*scale).toFixed(2)+' '+(p.h*scale).toFixed(2)+' re\n'}
 else if(p.k==='l'){path+=X(p.x1)+' '+Y(p.y1)+' m\n'+X(p.x2)+' '+Y(p.y2)+' l\n'}
 if(fill)s+=fill.map(v=>v.toFixed(3)).join(' ')+' rg\n';
 if(stroke&&(p.k==='r'?p.sw:p.w))s+=stroke.map(v=>v.toFixed(3)).join(' ')+' RG\n'+(((p.k==='r'?p.sw:p.w)||5)*scale).toFixed(2)+' w\n1 J 1 j\n';
 if(p.dash)s+='['+p.dash.map(v=>(v*scale).toFixed(2)).join(' ')+'] 0 d\n';
 s+=path+(fill&&stroke&&(p.k==='r'?p.sw:p.w)?'B':fill?'f':stroke?'S':'n')+'\n';
 if(p.dash)s+='[] 0 d\n';
 return s}
function buildPDF(pages){ // pages: {w,h,prims,scale,ox,oy}
 const objs=[];const add=s=>{objs.push(s);return objs.length};
 const font1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
 const font2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
 const pageIds=[];
 pages.forEach(pg=>{
  const content=pg.prims.map(p=>primPDF(p,pg.scale,pg.ox||0,pg.oy||0,pg.h)).join('');
  const cid=add('<< /Length '+content.length+' >>\nstream\n'+content+'endstream');
  pageIds.push(add('<< /Type /Page /Parent PAGES /MediaBox [0 0 '+pg.w.toFixed(2)+' '+pg.h.toFixed(2)+
   '] /Resources << /Font << /F1 '+font1+' 0 R /F2 '+font2+' 0 R >> >> /Contents '+cid+' 0 R >>'))});
 const pagesId=add('<< /Type /Pages /Kids ['+pageIds.map(id=>id+' 0 R').join(' ')+'] /Count '+pageIds.length+' >>');
 // fix parent refs
 pageIds.forEach(id=>{objs[id-1]=objs[id-1].replace('PAGES',pagesId+' 0 R')});
 const catalog=add('<< /Type /Catalog /Pages '+pagesId+' 0 R >>');
 let out='%PDF-1.4\n';const offsets=[];
 objs.forEach((body,i)=>{offsets.push(out.length);out+=(i+1)+' 0 obj\n'+body+'\nendobj\n'});
 const xref=out.length;
 out+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n';
 offsets.forEach(o=>{out+=String(o).padStart(10,'0')+' 00000 n \n'});
 out+='trailer\n<< /Size '+(objs.length+1)+' /Root '+catalog+' 0 R >>\nstartxref\n'+xref+'\n%%EOF';
 const bytes=new Uint8Array(out.length);
 for(let i=0;i<out.length;i++)bytes[i]=out.charCodeAt(i)&255;
 return bytes}
function interiorPDF(book,bleed){
 const w=bleed?8.625*72:8.5*72,h=bleed?11.25*72:11*72;
 const scale=bleed?72/100:0.66,ox=(w-W*scale)/2,oy=(h-H*scale)/2;
 return buildPDF(bookPages(book).map(prims=>({w,h,prims,scale,ox,oy})))}
function coverDims(book,paper){
 const spine=book.totalPages*(paper==='cream'?0.0025:0.002252);
 return{spine,width:0.25+17+spine,height:11.25}}
function wrapText(txt,max){const words=escT(txt).split(' '),lines=[];let cur='';
 words.forEach(w=>{if((cur+' '+w).trim().length>max){lines.push(cur);cur=w}else cur=(cur+' '+w).trim()});
 if(cur)lines.push(cur);return lines}
function coverPDF(book,paper){
 const d=coverDims(book,paper),Wpt=d.width*72,Hpt=d.height*72;
 const scale=72/100; // design unit -> pt
 const frontX=(0.125+8.5+d.spine)*100,backX=12.5;
 const pal={dino:['#dff6e3','#7ac74f'],ocean:['#dff3ff','#4fb3d9'],farm:['#fff3d6','#f2b134'],
  space:['#14213d','#4361ee'],mandala:['#fff8e7','#9b5de5'],generic:['#ffeef5','#ef476f']}[book.niche];
 const r=rng(book.seedBase+99);let o=[];
 o.push({k:'r',x:0,y:0,w:d.width*100,h:1125,f:pal[0],s:'none',sw:0});
 // back cover
 wrapText(book.topic+' Coloring and Activity Book',24).forEach((ln,i)=>
  o.push(TX(backX+425,150+i*58,ln,46,{bold:true,color:book.niche==='space'?'#fff':'#123'})));
 ['Fun coloring pages and activities',book.age==='Adults'?'for adults.':'for ages '+book.age+'.','',
  '- '+book.pages+' pages','- Bold, easy outlines','- Mazes, counting and more',book.blankBacks?'- Single-sided pages':'- Activity pages throughout']
  .forEach((ln,i)=>o.push(TX(backX+425,340+i*52,ln,34,{color:book.niche==='space'?'#fff':'#234'})));
 o.push(...character(book.niche,backX+425,800,.55,r,true,1,book.topic));
 // barcode safe box (KDP places barcode here)
 o.push({k:'r',x:backX+560,y:925,w:250,h:150,f:'#ffffff',s:'#999',sw:2});
 o.push(TX(backX+685,1010,'BARCODE',26,{color:'#666'}));
 // front cover scene + character (colored)
 const scenePrims=scene(book.niche,rng(book.seedBase+5),true,true)
  .map(p=>shiftPrim(p,frontX,0));
 o.push(...scenePrims);
 o.push({k:'r',x:(0.125+8.5)*100,y:0,w:d.spine*100,h:1125,f:pal[1],s:'none',sw:0});
 // spine
 if(book.totalPages>=79){
  const sx=(0.125+8.5+d.spine/2)*100;
  o.push({k:'t',x:sx,y:560,txt:escT(book.title+' - '+book.author),size:Math.max(12,Math.min(26,d.spine*55)),anchor:'middle',bold:true,
   color:book.niche==='space'?'#fff':'#123',rot:90});
 }

 o.push({k:'r',x:frontX+45,y:52,w:760,h:215,f:book.niche==='space'?'#14213d':'#ffffff',s:'#111',sw:4});
 const titleLines=wrapText(book.topic.toUpperCase(),18).slice(0,3),ts=titleLines.length>2?44:titleLines.length>1?56:68;
 titleLines.forEach((ln,i)=>o.push(TX(frontX+425,118+i*(ts+10),ln,ts,{bold:true,color:book.niche==='space'?'#ffe66d':'#123'})));
 o.push(TX(frontX+425,118+titleLines.length*(ts+10)+16,
  'Coloring and Activity Book',42,{bold:true,color:book.niche==='space'?'#fff':'#234'}));
 o.push(...character(book.niche,frontX+425,680,.92,rng(book.seedBase+11),true,0,book.topic));
 o.push({k:'r',x:frontX+300,y:930,w:250,h:64,f:pal[1],s:'#111',sw:4});
 o.push(TX(frontX+425,974,book.age==='Adults'?'FOR ADULTS':'AGES '+book.age,36,{bold:true,color:'#fff'}));
 o.push(TX(frontX+425,1062,book.author,36,{bold:true,color:book.niche==='space'?'#fff':'#123'}));
 // rotated spine text handled specially in PDF pass below
 const pages=[{w:Wpt,h:Hpt,prims:o,scale,ox:0,oy:0}];
 const bytes=buildPDF(pages);
 return{bytes,dims:d,spineText:book.totalPages>=79}}
function shiftPrim(p,dx,dy){const q=JSON.parse(JSON.stringify(p));
 if(q.k==='p')q.d=q.d.map(c=>c[0]==='Z'?c:[c[0],...c.slice(1).map((v,i)=>v+(i%2?dy:dx))]);
 else if(q.k==='e'){q.cx+=dx;q.cy+=dy}
 else if(q.k==='r'){q.x+=dx;q.y+=dy}
 else if(q.k==='l'){q.x1+=dx;q.x2+=dx;q.y1+=dy;q.y2+=dy}
 else if(q.k==='t'){q.x+=dx;q.y+=dy}
 return q}
const api={generateBook,bookPages,pageSVG,pagePrims,interiorPDF,coverPDF,coverDims,nicheOf,TYPE_NAMES,hash};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(typeof window!=='undefined')window.KDPBook=api;
})();
