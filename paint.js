'use strict';
const Paint=(()=>{
 const canvas=document.getElementById('sky'),ctx=canvas.getContext('2d');
 let c=ctx,w,h,u,d,back,old,shift=0,seed=1,scene=0;
 const {sin,cos,PI}=Math,T=2*PI;
 const ink='#100c2d',gold='#ffcf77',cream='#fff4cc',coral='#ff685e',rose='#fa509d',aqua='#65fbe9';
 const rand=()=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296};
 function at(x,y,r=0,xs=1,ys=xs){c.save();c.translate(x,y);if(r)c.rotate(r);if(xs!==1||ys!==1)c.scale(xs,ys)}
 function pop(){c.restore()}
 function draw(f,l,b=1,p){
  if(f){c.fillStyle=f;p?c.fill(p):c.fill()}
  if(l){c.strokeStyle=l;c.lineWidth=b;p?c.stroke(p):c.stroke()}
 }
 function oval(x,y,rx,ry,f,l,b){c.beginPath();c.ellipse(x,y,rx,ry,0,0,T);draw(f,l,b)}
 const dot=(x,y,r,f,l,b)=>oval(x,y,r,r,f,l,b);
 function line(x,y,X,Y,col,b=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);draw(null,col,b)}
 const shapes=new Map();function path(str,f,l,b){if(!shapes.has(str))shapes.set(str,new Path2D(str));draw(f,l,b,shapes.get(str))}
 function rect(x,y,W,H,f){c.fillStyle=f;c.fillRect(x,y,W,H)}
 function grad(g,colors){colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
 const fade=(a,b,...colors)=>grad(c.createLinearGradient(0,a,0,b),colors);
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,g)
 }
 function star(x,y,r,col,slim=.63){
  at(x,y,0,r*slim,r);c.beginPath();c.moveTo(0,-1);
  for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]])c.quadraticCurveTo(0,0,a,b);
  draw(col);pop()
 }
 function foliage(x,y,size,side,col){
  at(x,y,side*.24,side*size,size);
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-21,-58,10,-112);draw(null,col,1.8);
  for(let i=1;i<15;i++){
   const t=i/15;
   for(const s of [-1,1]){
    at(-42*t*(1-t)+10*t*t,-116*t,s*(1.52-t*.88)+.39*t,s,1);
    const len=sin(PI*(.08+t*.87))*27+4;
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-8,-len*.5,1,-len);c.quadraticCurveTo(8,-len*.38,0,0);draw(col);pop()
   }
  }
  pop()
 }
 function flower(x,y,r,palette){
  at(x,y,.37,r/40);
  for(let j=0;j<13;j++){
   at(0,0,j*T/13);
   path('M0 0Q-18 -18 0 -42Q16 -17 0 0',palette,ink,1.3);
   line(0,-15,0,-34,'#fff0ac72',1);pop()
  }
  dot(0,0,12,ink,gold,1.6);dot(0,0,5,gold);
  for(let j=0;j<9;j++)dot(9*cos(j*T/9),9*sin(j*T/9),1.15,cream);
  pop()
 }
 function cloud(x,y,s,flip,col,light){
  at(x,y,0,s*flip,s);
  const main='M-18 22Q-8 0 25 4C34 -24 63 -43 94 -30Q111 -23 118 -9C133 -18 152 -13 158 -1Q170 0 184 6C220 6 215 21 260 22Q120 29 -18 22Z';
  path(main,col,light,1);
  path('M3 15Q20 8 43 12C35 -5 61 -34 88 -19Q100 -13 99 -5C98 8 76 8 78 -4Q80 -9 85 -5M108 5Q132 -12 146 6Q163 7 173 13Q202 11 212 17M36 15Q54 18 69 15Q77 11 89 14M130 15Q150 13 151 17',null,light,1.6);
  for(let i=0;i<15;i++){
   const X=rand()*140,Y=25+rand()*15;line(X,Y,X+rand()*80,Y,light,.8)
  }
  pop()
 }
 const palettes=[
  ['#0b0827','#21144e','#562596','#d34591','#ff7857','#ffc671','#381853','#0c0b26'],
  ['#0c1435','#154071','#2188a6','#2c407b','#272054','#ec568d','#302153','#060f23'],
  ['#110b29','#122649','#11606c','#43b494','#f4ac68','#ff7062','#173844','#070f22'],
  ['#120923','#321142','#81205e','#c7476d','#673fa1','#ff9894','#311341','#130826'],
  ['#050a23','#101947','#312986','#6c49a5','#29255d','#46cdc8','#182153','#080b23']
 ];
 function field(){
  seed=324432+scene*391;
  const p=palettes[scene],hz=h*.733;
  rect(0,0,w,h,fade(0,hz,...p.slice(0,6)));
  glow(w*.5,h*.49,u*.57,scene===1?'#35efce48':'#ff68b94e');
  // Long streams of engraved, nested colour in the firmament.
  for(let j=0;j<3;j++){
   for(let i=0;i<29;i++){
    const a=.05+.18*j+i*.004;
    c.beginPath();c.moveTo(0,h*a);
    c.bezierCurveTo(w*.21,h*(a-.18),w*.68,h*(a+.28),w,h*(a-.1));
    draw(null,i%5===0?'#ff94d41f':'#fea2ff09',i%5===0?.85:2)
   }
  }
  for(let i=0;i<Math.min(1700,w*h/430);i++){
   const x=rand()*w,y=rand()*hz,r=rand();
   c.globalAlpha=rand()*.8+.1;
   if(r>.975)star(x,y,2+4*rand(),cream);
   else dot(x,y,.27+r*.83,r>.6?cream:'#d1a5ff')
  }
  c.globalAlpha=1;
  if(scene===1){at(0,h,0,1,-1);rect(0,0,w,h,fade(0,hz,...p.slice(0,6)))}
  if(scene<=1){
  // Mirrored island silhouettes. Each has a narrow rim of evaporating sunlight.
  for(const side of [-1,1]){
   at(side>0?0:w,0,0,side,1);
   for(let i=0;i<4;i++)cloud(rand()*.14*w-50,h*(.5+i*.048)+side*11,(.5+rand()*.55)*u/420,1,[p[2],p[3],p[3],p[4]][i]+ 'b0',p[5]+'80');
   for(let layer=0;layer<4;layer++){
    const span=w*(.57-layer*.05),z=rand()*10;
    c.beginPath();c.moveTo(0,hz+2);
    for(let i=0;i<=240;i++){
     const t=i/240;
     const high=(.6+.18*sin(z+t*11)+.08*cos(t*25)+.07*sin(t*48+z)+.016*rand())*(1-t);
     c.lineTo(t*span,hz-high*u*(.33-layer*.06))
    }
    c.lineTo(span,hz+3);c.closePath();
    draw([p[2]+'70',p[6]+'aa',p[6],p[7]][layer],p[5]+'60',1)
   }
   pop()
  }
  // Light scattered on water.
  rect(0,hz,w,h-hz,fade(hz,h,p[4],p[6],p[7],ink));
  line(0,hz,w,hz,cream,1.1);
  for(let i=0;i<1200;i++){
   const y=rand(),Y=hz+y*(h-hz),x=rand()*w;
   const dist=Math.abs(x-w*.5);
   c.globalAlpha=rand()*.68;
   line(x,Y,x+rand()*(20+y*50),Y,dist<u*(.03+rand()*.2)?cream:rand()>.4?p[3]:p[7],.55+rand()*1.1)
  }
  c.globalAlpha=1;
  for(const sign of [-1,1]){
   at(sign===1?0:w,h,0,sign*u/440,u/440);
   for(let j=0;j<20;j++){
    const x=rand()*172;
    foliage(x,24,(1-x/210)*(.5+rand()*1.3),rand()>.5?1:-1,j%3===0?p[6]:ink)
   }
   for(let j=0;j<26;j++){
    const x=rand()*130,y=-rand()*105*(1-x/170);
    flower(x,y,5+rand()*16,[p[3],p[4],rose,'#9344bf'][j%4])
   }
   for(let j=0;j<4;j++)foliage(5+j*35,12,.46+rand()*.5,1,j%2===0?'#1e6372':'#17214d');
   flower(22,-93,33,coral);flower(65,-48,30,'#fb4d95');flower(114,-17,17,gold);
   pop()
  }
  if(scene===1)pop()
  }else if(scene===2){
   rect(0,h*.46,w,h*.54,fade(h*.46,h,'#15516a00','#33215a','#120c2b'));
   for(const side of [-1,1]){
    at(side>0?0:w,h,0,side,1);
    for(let i=0;i<42;i++){
     const x=rand()*w*.44,y=rand()*h*.19;
     foliage(x,y,(h/510+rand()*h/220)*(1-x/w*1.7),rand()>.42?1:-1,['#429a96','#136364','#341943','#091634'][Math.floor(i/11)])
    }
    for(let i=0;i<42;i++){
     const x=rand()*w*.45,y=-rand()*h*.155;
     flower(x,y,u*(.014+.046*rand()),['#fd5966','#ffa35e','#df3a81'][i%3])
    }
    pop()
   }
   for(let i=0;i<132;i++){
    const y=rand()*h*.72;
    line(w*.5,h*.45,rand()*w,y,'#a2ffaf13',1)
   }
  }else {
   const middle=scene===3?'#390d41':'#09163d';
   rect(0,0,w,h,fade(0,h,'#0a092900',middle,'#06051e'));
   glow(w*.5,h*.49,Math.max(w,h)*.6,scene===3?'#c525738a':'#135aa188');
   for(let i=0;i<1800;i++){
    const a=rand()*T,r=Math.sqrt(rand()),x=w*(.5+r*cos(a)),y=h*(.48+r*sin(a));
    dot(x,y,.23+rand(),i%2?'#ffffff70':'#fc8ed5aa')
   }
   if(scene===4){
    for(const dir of [-1,1]){
     const x=w*(.5+dir*.5),y=h*(dir>0?.23:.77),r=u*.17;
     glow(x,y,r*1.7,'#e13d964a');
     dot(x,y,r,fade(y-r,y+r,'#ffa467','#b32872','#351867','#0a081e'),gold,1.4);
     at(x,y,-.42);for(let j=0;j<14;j++)oval(0,0,r*(1.45+.035*j),r*(.18+j*.014),null,j%4===0?'#fff5c288':'#ec62ed6e',j%3===1?1.6:.7);pop()
    }
   }
  }
  // Fine print grain stays attached to the painted sky.
  const grain=document.createElement('canvas');grain.width=grain.height=160;
  const gc=grain.getContext('2d'),im=gc.createImageData(160,160);
  for(let i=0;i<im.data.length;i+=4){const v=rand()<.5?0:255;im.data.set([v,v,v,rand()*19],i)}
  gc.putImageData(im,0,0);rect(0,0,w,h,c.createPattern(grain,'repeat'))
 }
 function cache(k){
  scene=k;back=document.createElement('canvas');back.width=canvas.width;back.height=canvas.height;
  c=back.getContext('2d');c.scale(d,d);c.lineJoin=c.lineCap='round';field();c=ctx
 }
 function size(k){
  w=canvas.clientWidth;h=canvas.clientHeight;u=Math.min(w,h*1.04);
  d=Math.min(devicePixelRatio||1,2.5,Math.sqrt(3000000/(w*h)));
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  ctx.setTransform(d,0,0,d,0,0);ctx.lineJoin=ctx.lineCap='round';old=null;cache(k)
 }
 function sky(t,k,dt,prism=false){
  if(!back)size(k);
  if(k!==scene){old=back;shift=0;cache(k)}
  c.clearRect(0,0,w,h);
  c.globalAlpha=prism?.47:1;
  c.drawImage(back,0,0,w,h);
  c.globalAlpha=1;
  if(old){
   shift+=dt*.76;c.globalAlpha=(prism?.47:1)*(1-Math.min(1,shift));c.drawImage(old,0,0,w,h);c.globalAlpha=1;if(shift>=1)old=null
  }
  for(let i=0;i<60;i++){
   const x=(.5+.5*sin(i*310.5+t*.019))*w,y=(i*.31415%1)*h*.71;
   c.globalAlpha=.45+.42*sin(t*1.7+i);if(y>h*.25||Math.abs(x-w/2)>u*.41)star(x,y,1+i%5,cream)
  }
  if(k<=1)for(let i=0;i<54;i++){
   const wave=(i*.0317+t*.067)%1;
   const x=w*.5+sin(i*26.14+t*.73)*u*(.04+.14*wave),y=h*(.732+.205*wave);
   c.globalAlpha=sin(wave*PI)*.55;line(x,k?h-y:y,x+u*.086*sin(i*27),k?h-y:y,cream,1.25)
  }
  c.globalAlpha=1
 }
 function halo(x,y,r,t){
  at(x,y,t*.028,r/155);
  glow(0,0,204,'#ffb34853');
  for(const R of [67,73,78,84,116,124,129,151,154])dot(0,0,R,null,'#ffe19185',R===116?1.7:.8);
  for(let j=0;j<72;j++){
   at(0,0,T*j/72);
   const n=j%6===0;
   line(0,-80,0,n?-174:-100-12*sin(j*5+t),n?gold:'#ffcf768a',n?1.5:1);
   if(n)star(0,-178,8,cream);
   if(j%3===0)dot(0,-126,2,gold);
   if(j%2===0)path('M-4 -138L0 -148 4 -138 0 -132Z',n?gold:null,'#ffd87eb0',.85);
   pop()
  }
  pop()
 }
 function eye(x,y,r,t,pupil,open=1){
  at(x,y,0,r/42);
  for(let i=-4;i<=4;i++){
   const X=i*8,Y=-20*(1-X*X/1600);
   line(X,Y,X+i*2,Y-8-6*cos(i*.32),gold,1.8)
  }
  at(0,0,0,1,Math.max(.035,open));
  path('M-42 0Q0 -43 42 0Q0 43 -42 0Z',cream,ink,3);
  c.save();c.clip(new Path2D('M-42 0Q0 -43 42 0Q0 43 -42 0Z'));
  const a=pupil?.x||0,b=pupil?.y||0;
  dot(a,b,20,'#1ebabf',ink,2);
  for(let i=0;i<32;i++)line(a+cos(i*T/32)*11,b+sin(i*T/32)*11,a+cos(i*T/32)*18,b+sin(i*T/32)*18,i%2?aqua:gold,1);
  dot(a,b,11,ink);dot(a-5,b-5,3.7,cream);dot(a+4,b+4,1.5,cream);c.restore();
  pop();pop()
 }
 function medusa(x,y,r,t,tint){
  at(x,y,.15*sin(t*.85),r/40);
  for(let i=-4;i<=4;i++){
   const length=52+17*cos(i*3)+37*cos(i*.44);
   c.beginPath();c.moveTo(i*8,3);
   for(let j=1;j<=28;j++){
    const f=j/28;
    c.lineTo(i*7+f*17*sin(t*1.5-f*6)+sin(t*1.8+j*.35+i)*6,3+length*f)
   }
   draw(null,i%2?tint:cream,i%2?2:1.3)
  }
  const a=sin(t*2)*.08;at(0,0,0,1-a,1+a);
  path('M-40 5C-40 -45 39 -45 40 5Q30 13 20 5Q10 14 0 5Q-11 14 -20 5Q-30 13 -40 5',fade(-35,10,cream,tint,'#581976'),cream,1.6);
  for(let i=-3;i<=3;i++){
   c.beginPath();c.moveTo(0,-32);c.quadraticCurveTo(i*10,-24,i*10,5);draw(null,'#fff2c58a',1.4)
  }
  oval(0,6,35,4,'#fdb28288',cream,1.4);pop();pop()
 }
 function fish(x,y,len,t,side=1,color=coral,whale=false){
  at(x,y,.11*sin(t)*side,side*len/150,len/150);
  const tail=sin(t*2)*14;
  c.beginPath();c.moveTo(-37,0);c.quadraticCurveTo(-71,tail-19,-91,tail-20);
  c.quadraticCurveTo(-82,tail,-90,tail+24);c.quadraticCurveTo(-65,tail+13,-37,0);draw(color,ink,1.6);
  at(-34,0,tail*.007);
  path('M-27 -1Q-19 -12 0 -16L-12 -33Q17 -33 38 -17L25 2Z',color,ink,1.7);pop();
  path('M-63 1C-22 -10 -10 -36 43 -22Q69 -13 69 1C61 31 -4 31 -63 1Z',fade(-21,24,color,whale?'#50499e':gold,cream),ink,1.8);
  for(let i=0;i<5;i++){
   c.beginPath();c.moveTo(-52+i*13,2);c.quadraticCurveTo(14,27+i*3,65,i*1.6+1);draw(null,'#45245b9e',1.2)
  }
  for(let i=0;i<25;i++)dot(-22+i*7%58,-sin(i*4)*7-8,i%3===0?1.8:1,cream);
  at(0,4,.2*sin(t));path('M15 0Q-5 28 -33 37Q-15 11 -16 -2',color,ink,1.6);pop();
  dot(48,-6,6,ink,cream,1.4);dot(50,-8,1.8,cream);
  if(whale)for(let j=0;j<5;j++){
   const q=(t*.32+j/5)%1;dot(20+sin(j)*q*36,-24-q*62,4*q,null,'#fffbd477',1)
  }
  pop()
 }
 return {get c(){return c},get w(){return w},get h(){return h},get u(){return u},canvas,sky,size,halo,eye,flower,medusa,fish,foliage,at,pop,line,path,draw,dot,oval,star,glow,fade,rect,ink,gold,cream,aqua,coral,rose,T}
})();
