'use strict';
const $=id=>document.getElementById(id),P=Paint,D=Dream;
const {sin,cos,PI,atan2,hypot}=Math;
const {canvas,c,at,pop,dot,line,glow,star,cream,aqua,gold,rose,coral,ink,T,fish,medusa,eye,halo,draw}=P;
const {moth,crescent,bloom,crest}=Wings;
const key='mothwake.v1',sound=$('sound'),book=$('book'),title=$('title'),veil=$('veil'),panel=$('panel');
let save={audio:true,calm:matchMedia('(prefers-reduced-motion:reduce)').matches,assist:false,memories:[],run:null},storage=true;
try{Object.assign(save,JSON.parse(localStorage.getItem(key))||{})}catch{storage=false}
let g=save.run||D.fresh(),mode='home',paused=false,worldT=0,last=0,ripples=[],trail=[],fly={x:.5,y:.71,a:0},stroke=null,pointer=null,point=null,lock=0,caption='',until=0,rest=0,ending=-1,keys=new Set(),choir=[],holdKey=false,trailT=0;
function saveGame(){
 try{localStorage.setItem(key,JSON.stringify(save));return true}catch{storage=false;return false}
}
window.canReload=()=>mode!=='play'&&pointer===null;
const glyph=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
const journal=glyph('<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 .4M5 12l4 .4M15 9.4l4-.4M15 12.4l4-.4"/>');
const pauseIcon=glyph('<path stroke-width="2.8" d="M8.5 6v12m7-12v12"/>');
function icons(){
 book.innerHTML=mode==='play'?pauseIcon:journal;
 book.setAttribute('aria-label',mode==='play'?'Pause and open journal':'Dream journal');
 sound.innerHTML=glyph('<path d="M4 9h4l5-4v14l-5-4H4Z"/>'+(save.audio?'<path d="M16 9q3 3 0 6m2.5-9q6 6 0 12"/>':'<path d="M16 9l6 6m0-6-6 6"/>'));
 sound.setAttribute('aria-label',save.audio?'Mute dream':'Enable sound');
 $('begin').textContent=save.run?'Resume dream':save.memories.length?'Dream again':'Begin dreaming'
}
let marks=[],paintDistance=0;
let audioCtx,mix,score,loading;
function startAudio(){
 if(!save.audio||!window.AudioContext)return;
 if(!audioCtx){
  audioCtx=new AudioContext();mix=audioCtx.createGain();mix.gain.value=0;mix.connect(audioCtx.destination)
 }
 audioCtx.resume().catch(()=>{});
 if(!score&&!loading){
  loading=fetch('assets/tide.mp3').then(r=>r.arrayBuffer()).then(bytes=>audioCtx.decodeAudioData(bytes)).then(buffer=>{
   score=audioCtx.createBufferSource();score.buffer=buffer;score.loop=true;
   const level=audioCtx.createGain();level.gain.value=.66;score.connect(level).connect(mix);score.start()
  }).catch(()=>{loading=null})
 }
 volume()
}
function volume(){
 if(mix)mix.gain.setTargetAtTime(save.audio&&mode!=='home'&&!document.hidden?(paused?.22:.8):0,audioCtx.currentTime,.14)
}
function ping(k=0){
 if(!mix||!save.audio)return;
 // Soft glass impact with fast, inharmonic overtones.
 const f=270+k*48;
 for(const [ratio,amount] of [[1,.11],[2.67,.045],[4.18,.015]]){
  const o=audioCtx.createOscillator(),level=audioCtx.createGain(),now=audioCtx.currentTime;
  o.frequency.value=f*ratio;o.frequency.exponentialRampToValueAtTime(f*ratio*.989,now+.35);
  level.gain.setValueAtTime(.0001,now);level.gain.exponentialRampToValueAtTime(amount,now+.016);level.gain.exponentialRampToValueAtTime(.0001,now+1.5/Math.sqrt(ratio));
  o.connect(level).connect(mix);o.start();o.stop(now+1.6)
 }
}
function bar(){
 $('chapter').textContent=mode==='play'||mode==='lucid'?D.chapters[g.ch]:'';
 icons();title.hidden=mode!=='home';hint()
}
function hint(){
 let text='';
 if(mode==='play'){
  let label=D.hint(g);
  if(save.assist&&['hunt','choose'].includes(g.mode)&&(g.ch<2||g.ch===3||g.mode==='choose')){
   label=g.mode==='choose'?'Hold the one you’ll carry':g.ch===3?'Hold either moon to join them':'Hold each light to wake it'
  }
  const line=until>g.t?caption:'';
  text=(line?'<em>'+line+'</em>':'')+'<span>'+label+'</span>'
 }
 if($('hint').innerHTML!==text)$('hint').innerHTML=text
}
function say(line,time=3.7){caption=line;until=g.t+time}
function pulse(o,color=gold,large=false){
 ripples.push({x:o.x,y:o.y,life:0,color,large})
}
function event(type,o,n){
 if(o){pulse(o,type==='wake'?gold:aqua,type!=='note');ping(n||0)}
 switch(type){
  case 'wake':choir.push({...o});break;
  case 'choice':break;
  case 'scene':
   $('chapter').textContent=D.chapters[g.ch];say(D.lines[g.ch]);lock=1.05;trail=[];pulse({x:.5,y:.5},cream,true);break;
  case 'fork':lock=.75;say(g.ch?'What will you take into the dark?':'Two things remember your name.',6);break;
  case 'gateOpen':lock=.65;say('The whale has opened her eye.');break;
  case 'pair':lock=.65;break;
  case 'repeat':lock=.7;say('The flowers sing it back.');break;
  case 'whole':lock=.55;say('You were the constellation.');break
 }
}
function begin(){
 marks=[];startAudio();g=save.run||D.fresh();save.run=g;mode='play';paused=false;
 fly={x:.5,y:.72,a:0};trail=[];ripples=[];rest=0;lock=.35;
 choir=Array.from({length:g.seen},()=>({x:fly.x,y:fly.y}));
 say(D.lines[g.ch]);volume();ping(1);saveGame();bar()
}
function finish(){
 mode='end';ending=g.choices[0]*2+g.choices[1];save.run=null;
 if(!save.memories.includes(ending))save.memories.push(ending);
 saveGame();bar();ping(3);cancelInput();
}
function cancelInput(){
 keys.clear();stroke=null;point=null;pointer=null;holdKey=false
}
function home(){
 marks=[];mode='home';g=save.run||D.fresh();paused=false;veil.hidden=true;trail=[];ripples=[];choir=[];cancelInput();volume();bar()
}
function btn(action,text,cls='',extra=''){
 return '<button data-act="'+action+'" class="'+cls+'" '+extra+'>'+text+'</button>'
}
function journalPage(){
 panel.innerHTML='<small>Mothwake &nbsp; ✦ &nbsp; '+save.memories.length+' / 4 endings</small><h2>Dream journal</h2>'+
  (mode==='play'?'<p>'+D.hint(g)+'.</p>':'')+
  '<p>Drag to fly. Draw a big loop around a light, or turn on Hold to wake. On a keyboard, use the arrows and hold Space.</p>'+
  '<div class="row">'+btn('assist','Hold to wake','','aria-pressed="'+save.assist+'"')+btn('calm','Quiet motion','','aria-pressed="'+save.calm+'"')+'</div>'+
  (save.memories.length?'<div>'+save.memories.map(i=>'<details><summary>'+D.endings[i][0]+'</summary><p>'+D.endings[i][1]+'</p></details>').join('')+'</div>':'<p>Each ending leaves a memory here.</p>')+
  (!storage?'<p>Device storage is unavailable.</p>':'')+btn('close',mode==='play'?'Resume':'Return','ivory')+
  (mode==='play'?btn('home','Save and rest'):mode==='lucid'?btn('home','Wake up'):save.memories.length?btn('float','Paint a dream'):'')
}
function lucid(){
 const memory=ending>=0?ending:save.memories[save.memories.length-1];
 g={...D.fresh(),ch:4,choices:[Math.floor(memory/2),memory%2],mode:'lucid'};
 mode='lucid';paused=false;choir=[];trail=[];marks=[];lock=0;startAudio();bar();volume();
 $('hint').innerHTML='<em>Draw anywhere.</em><div class="row">'+btn('erase','Clear')+btn('change','Next world')+'</div>'
}
$('hint').addEventListener('click',e=>{
 if(mode!=='lucid'||!e.target.dataset.act)return;
 marks=[];trail=[];ripples=[];
 if(e.target.dataset.act==='change'){
  g.ch=(g.ch+1)%5;$('chapter').textContent=D.chapters[g.ch];lock=1;ping(g.ch)
 }
});
function mark(p){
 if(mode!=='lucid')return;
 marks.push({x:p.x,y:p.y,t:worldT,index:marks.length,tilt:fly.a});
 if(marks.length>32)marks.shift();
 if(worldT-trailT>.01&&(!mark.last||worldT-mark.last>.12)){
  ping((Math.floor(7*(1-p.y))+g.ch)%9);mark.last=worldT
 }
}
function renderMarks(t){
 const {w,h,u}=P;
 for(let i=0;i<marks.length;i++){
  const m=marks[i],age=worldT-m.t,x=w*m.x+u*.02*sin(t*1.2+m.index),y=h*m.y+u*.02*cos(m.index+t);
  const r=u*(.018+.015*(1+cos(i*1.3+t*.77)))*Math.min(1,age*5);
  if(g.ch===0)fish(x,y,r*3,t+i,sin(m.tilt)<0?-1:1,i%2?aqua:coral);
  if(g.ch===1)medusa(x,y,r,t+i,i%2?aqua:rose);
  if(g.ch===2)bloom(x,y,r,t+i,sin(i+t)>.1);
  if(g.ch===3||g.ch===4){
   const n=g.ch===3?6:9;
   for(let j=0;j<n;j++){
    at(w*.5,h*.48,j*T/n+t*.085);const X=x-w*.5,Y=y-h*.48;
    star(X,Y,r*.68,i%3===0?rose:i%3===1?aqua:cream);
    if(g.ch===3&&i%5===0)eye(X,Y,.9*r,t,null,.8);pop()
   }
  }
 }
}
function pause(){
 if(!veil.hidden||mode==='end')return;
 paused=true;cancelInput();saveGame();veil.className='';veil.hidden=false;journalPage();volume()
}
function showEnd(){
 veil.className='finish';veil.hidden=false;
 const e=D.endings[ending];
 panel.innerHTML='<small>Memory '+(ending+1)+' of 4 &nbsp; ✦ &nbsp; '+save.memories.length+' found</small><h2>'+e[0]+'</h2><i>'+e[1]+'</i>'+btn('again','Dream again','ivory')+'<div class="row">'+btn('float','Stay here')+btn('home','Wake up')+'</div>'
}
panel.addEventListener('click',e=>{
 const cmd=e.target.closest('button')?.dataset.act;if(!cmd)return;
 if(cmd==='assist'||cmd==='calm'){
  save[cmd]=!save[cmd];saveGame();journalPage();if(mode==='play')hint();return
 }
 veil.hidden=true;paused=false;
 if(cmd==='again')begin();
 else if(cmd==='home')home();
 else if(cmd==='float')lucid();else if(cmd==='close'&&mode!=='home'){startAudio();if(mode==='play')hint()}
 volume()
});
sound.onclick=()=>{save.audio=!save.audio;if(save.audio&&mode!=='home')startAudio();volume();icons();saveGame()};
book.onclick=()=>mode==='end'?showEnd():pause();
$('begin').onclick=begin;
function process(dt){
 if(!point||!stroke||lock>0||mode!=='play')return;
 const ids=D.sample(g,stroke,point,P.w,P.h,dt,save.assist||holdKey);
 if(!ids.length)return;
 if(g.ch===3&&g.mode==='hunt'&&ids.length===1)return;
 D.visit(g,ids,event);saveGame();hint();
 if(lock>0)stroke=null
}
function steer(p){
 point=p;const dx=(point.x-fly.x)*P.w,dy=(point.y-fly.y)*P.h;
 if(hypot(dx,dy)>1.2)fly.a=atan2(dy,dx)+PI/2;
 if(mode==='lucid'&&stroke?.ink){
  paintDistance+=hypot(dx,dy);
  if(paintDistance>P.u*.096){mark(point);paintDistance=0}
 }
 fly.x=point.x;fly.y=point.y;process(0)
}
const coords=e=>({x:D.clamp(e.clientX/P.w,0,1),y:D.clamp(e.clientY/P.h,0,1)});
canvas.addEventListener('pointerdown',e=>{
 if(mode==='home'||mode==='end'||paused||pointer!==null||e.button!==0)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;
 stroke=D.stroke();trail=[];steer(coords(e));pulse(point,aqua);if(mode==='lucid'){mark(point);paintDistance=0;stroke.ink=true}
});
canvas.addEventListener('pointermove',e=>{
 if(pointer!==e.pointerId)return;
 steer(coords(e))
});
function lift(){
 if(mode==='play'&&stroke&&g.ch===3&&stroke.best.some(b=>b>=1)&&!lock){say('Both moons, one unbroken circle.');hint()}
 pointer=null;point=null;stroke=null
}
canvas.addEventListener('pointerup',e=>{if(pointer===e.pointerId){steer(coords(e));lift()}});
for(const name of ['lostpointercapture','pointercancel'])canvas.addEventListener(name,e=>{if(pointer===e.pointerId)lift()});
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){if(!veil.hidden&&mode!=='end'){veil.hidden=true;paused=false;volume()}else if(mode==='play'||mode==='lucid')pause();return}
 if(paused||mode!=='play'||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))return;
 e.preventDefault();keys.add(e.code);
 if(e.code==='Space')holdKey=true;
 stroke??=D.stroke();point??={...fly}
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space'){holdKey=false;lift()}});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(mode==='play'||mode==='lucid')pause();saveGame();audioCtx?.suspend().catch(()=>{})}
 else if(save.audio&&mode!=='home')startAudio()
 volume()
});
addEventListener('pagehide',saveGame);
addEventListener('resize',()=>{cancelInput();P.size(mode==='home'?0:g.ch)});
function opening(t){
 const {w,h,u}=P,land=w>h,x=w*.5,y=h*(land?.51:.49)+sin(t*1.4)*u*.011;
 const r=Math.min(w*.413,h*.355);
 halo(x,y,r*.89,t);
 const range=land?Math.min(w*.39,h*.72):w*.4;
 const a=y+h*(land?-.08:.075);
 for(const s of [-1,1]){
  const X=x+s*range;
  medusa(X,a+sin(t*.72+s)*12,land?u*.068:u*.044,t+s,s===1?rose:aqua);
  if(land)medusa(X+s*.09*w,a+u*.16+cos(t)*8,.04*u,t-s,s===1?aqua:rose);
  fish(w*(s===1?.76:.24)+sin(t*.32+s)*w*.08,h*.685+cos(t*.8+s)*u*.028,u*.13,t+s,-s,s===1?aqua:coral)
 }
 glow(x,y,r,'#ff924679');
 moth(x,y,r,t,.03*sin(t*.67),true);
 if(h>w*1.36){
  crescent(w*.14,h*.327,u*.044,t);
  crest(w*.86,h*.327,u*.048,t)
 }
}
function kaleidoscope(t,ix){
 const {w,h,u}=P;
 const cx=w*.5,cy=h*.48,high=hypot(w,h)*.61;
 const warm=g.choices[1]===0;
 if(ix===3){
  at(cx,cy,t*.099);
  const palette=warm?['#411441','#7f225e','#fc477c','#dc7b58','#faaf61','#692277','#240f52']:['#191553','#562c87','#b84cbe','#336bba','#4bc9bf','#5848b4','#180e48'];
  c.globalAlpha=.64;
  for(let j=28;j>=0;j--){
   const v=(j+(t*.38)%1)/28,r=high*v*v*1.53;
   if(j===28||j===0)c.globalAlpha=.64*(j===0?v*28:1-(t*.38)%1);
   else c.globalAlpha=.64;
   c.beginPath();
   for(let i=0;i<=128;i++){
    const a=T*i/128;
    const R=r*(1+.18*cos(a*8+v*14+t*.36)+.067*sin(a*16-v*12-t*.6)+.04*cos(a*24));
    c.lineTo(R*cos(a),R*sin(a))
   }
   const index=(j-Math.floor(t*.38)%7+7)%7;
   draw(palette[index],j%2?'#ffd2cd61':'#fffaff65',.86)
  }
  pop();
  P.rect(0,0,w,h,P.fade(0,h,'#0c0b26a0','#12072540','#0d071f48','#13092ac7'));
  for(let i=0;i<12;i++){
   const a=T*i/12+t*.073,r=u*(.40+.034*sin(t+a*3));
   at(cx+cos(a)*r,cy+sin(a)*r,a+PI/2);
   eye(0,0,u*.036,t,{x:sin(t+a)*9,y:7},.64+.28*cos(a+t*.75));pop()
  }
 }else if(ix===4){
  for(let i=0;i<125;i++){
   const a=2.4*i+t*.044,v=(.19678*i+t*.065)%1;
   const r=high*v*v,x=cos(a),y=sin(a);
   c.globalAlpha=sin(v*PI)*.8;
   line(cx+x*r,cy+y*r,cx+x*(r+v*17),cy+y*(r+v*17),i%2?aqua:cream,v*1.7)
  }
  c.globalAlpha=1
 }else if(ix===0||ix===1){
  for(let i=0;i<25;i++){
   const a=i*.006+t*.11;
   c.beginPath();c.moveTo(-5,h*.23);
   for(let j=0;j<=48;j++){
    const v=j/48,X=w*v,Y=h*(.18+i*.006+.08*sin(2*a+v*6)+.084*cos(4*v+a*3));
    c.lineTo(X,ix===1?h-Y:Y)
   }
   draw(null,i%7===0?'#fff0c347':ix?'#4bd8ff2c':'#f58cff32',i%7===0?1.5:.85)
  }
 }
}
function passage(t){
 const {w,h,u}=P;
 if(!lock||save.calm)return;
 const v=1-lock/1.05;
 at(w*.5,h*.48,t*.5);c.globalAlpha=.68*sin(PI*v);
 for(let i=0;i<24;i++){
  at(0,0,i*T/24);
  const r=v*hypot(h,w)*.62;
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(u*.22,-r*.9,-u*.21,-r*.66,0,-r*1.5);c.bezierCurveTo(u*.36,-r*.47,-u*.12,-r*.28,0,0);
  draw(i%2?aqua:rose,gold,1.2);pop()
 }
 pop()
}
function animateWorld(t){
 const {w,h,u}=P,ix=g.ch;
 kaleidoscope(t,ix);
 if(ix===0){
  for(let i=0;i<4;i++)medusa(i<2?w*.07:w*.92,h*(i%2?.42:.67)+12*sin(i+t*.7),u*(i%2?.042:.026),t+i,i<2?rose:aqua);
  crest(w*.5,h*.69,u*.09,t)
 }
 if(ix===1){
  at(w*.5,h*.43);c.globalAlpha=g.mode==='gate'?1:.64;
  const scale=Math.min(w*.84,h*.70)/150;
  fish(-48*scale,scale*6,scale*150,t*.68,1,'#459de9',true);
  pop();
  for(let i=0;i<16;i++){
   const q=(i/16+t*.04)%1;
   const x=sin(i*17+q)*w*.46+w*.5;
   dot(x,q*h,1+sin(i*24)*2+2,null,'#b2fff887')
  }
  for(let i=0;i<12;i++){
   const y=h*.15+cos(t*.4+i*.33)*.035*h;line(0,y,w,y+sin(i*.8+t*.6)*.04*h,'#bdffff22',1)
  }
 }
 if(ix===2){
  for(const s of [-1,1])for(let j=0;j<7;j++){
   const x=w*(s>0?.95:.05)+s*u*.036*sin(j),y=h*(.2+j*.087)+sin(t+j)*7;
   bloom(x,y,u*(.052+j%3*.016),t+j,j%2)
  }
  const r=u*.148;
  for(let i=0;i<8;i++){
   const s=i%2?-1:1,x=w*(.5+s*(.04+.055*i)),y=h*(.45+.23*sin(i*1.3+t*.3));
   c.beginPath();c.moveTo(w*.5,h*.425);
   c.bezierCurveTo(x,h*.29,x+u*.22*cos(t*.4+i),h*.7,x,y);
   draw(null,'#80ffd088',1.6);dot(x,y,4,gold)
  }
  halo(w*.5,h*.425,r*1.2,t);
  eye(w*.5,h*.425,r,t,{x:(fly.x-.5)*24,y:(fly.y-.5)*12},.79+.21*sin(t))
 }
 if(ix===3){
  for(let i=0;i<4;i++){
   const f=(i/18+t*.057)%1;
   at(w*.5,h*.48,t*.13+i*.27);
   c.globalAlpha=.55*sin(f*PI);
   c.beginPath();
   for(let j=0;j<=12;j++){
    const a=T*j/12,r=u*f*f*(j%2?.55:.71);
    c.lineTo(cos(a)*r,sin(a)*r)
   }
   draw(null,i%2?gold:'#94ebff',1.4);pop()
  }
  for(const s of [-1,1])fish(w*(.5+s*.34),h*(.47+.24*sin(t*.41+s)),u*.19,t+s,-s,s>0?rose:aqua,true)
 }
 if(ix===4){
  halo(w*.5,h*.48,u*.4,t);
  if(g.mode==='release'||mode==='end'){
   const elapsed=mode==='end'?3:rest;
   moth(w*.5,h*.49,u*(.29+.065*Math.min(1,elapsed)),t,0,true)
  }
 }
 // A choice changes the living canopy for the remaining scenes.
 const branch=g.choices[0];
 if(branch!==undefined&&ix!==3){
  for(let i=0;i<7;i++){
   const a=(t*.043+i/7)%1;
   const x=(a*1.34-.17)*w,y=h*.17+sin(i+t*.54)*u*.045;
   if(!branch)fish(x,y,u*(.12+.03*sin(i)),t+i,1,i%2===0?coral:aqua);
   else bloom(x,y,.042*u,t+i,false)
  }
 }
}
function wisps(t,dt){
 const {w,h,u}=P;
 let prev=fly;
 for(let i=0;i<choir.length;i++){
  const o=choir[i],dx=prev.x-o.x,dy=prev.y-o.y;
  const lerp=1-Math.exp(-dt*5);
  o.x+=(dx+sin(i*1.87+t)*.043)*lerp;
  o.y+=(dy+.037*cos(i*1.8+t*.91))*lerp;
  const x=o.x*w,y=o.y*h;
  c.globalAlpha=.72;
  if(g.choices[0]===1)bloom(x,y,u*.023,t+i,false);
  else fish(x,y,u*.075,t*2+i,dx<0?-1:1,i%2?aqua:gold);
  c.globalAlpha=1;
  prev=o
 }
}
function circles(t){
 const {w,h,u}=P,list=D.nodes(g),r=Math.min(45,Math.max(23,u*.064));
 const trace=g.mode==='hunt'&&(g.ch===2||g.ch===4);
 if(trace){
  const seq=D.order(g);
  for(let i=1;i<seq.length;i++){
   const a=list[seq[i-1]],b=list[seq[i]];
   line(a.x*w,a.y*h,b.x*w,b.y*h,i<g.path.length?cream:'#fff6b543',i<g.path.length?2.2:1)
  }
 }
 if(g.ch===3&&list.length===2){
  const [a,b]=list;line(a.x*w,a.y*h,b.x*w,b.y*h,'#ffe3a08f',1.5)
 }
 const active=trace?D.order(g)[g.path.length]:-1;
 list.forEach((o,i)=>{
  if(g.done.includes(i))return;
  if(o.kind==='bead'&&(i===0||i===5||i===10)&&i!==active)return;
  const x=o.x*w,y=o.y*h,choice=g.mode==='choose',done=g.path.includes(i);
  const size=r*(choice?1.45:1);
  if(trace&&i!==active){
   if(g.ch===2){c.globalAlpha=done?1:.64;bloom(x,y,r*.8,t+i,done);c.globalAlpha=1}
   else star(x,y,r*.4,done?cream:'#ccafff');
   return
  }
  const tone=choice&&i?aqua:gold;
  if(o.kind==='jelly')medusa(x,y+size*.41,size*.96,t+i,i%2?rose:aqua);
  glow(x,y,size*2,tone+'83');
  dot(x,y,size*(1+.054*sin(t*2)),ink+'5e',tone,1.8);
  at(x,y,t*.41);
  for(let j=0;j<16;j++){
   const q=T*j/16;dot(1.22*size*cos(q),1.22*size*sin(q),j%4===0?2:1,tone)
  }
  pop();
  if(trace){
   dot(x,y,size*1.29,null,cream,2);
   star(x,y-size*1.56,7,gold)
  }
  if(o.kind==='sun')crest(x,y,r,t);
  else if(o.kind==='moon'||o.kind==='twin'&&i===0)crescent(x,y,r*.68,t);
  else if(o.kind==='twin')crest(x,y,r*.76,t);
  else if(o.kind==='flower'){bloom(x,y,r,t,true);dot(x,y,r*.3,gold);star(x,y,r*.24,ink)}
  else if(o.kind==='petal')bloom(x,y,r*1.16,t,true);
  else if(o.kind==='fish')fish(x,y,r*2.45,t,1,coral);
  else if(o.kind==='mouth')eye(x,y,r*.91,t);
  else star(x,y,r*.77,cream);
  if(choice){
   const label={fish:'Fins',petal:'Petals',sun:'Sun',moon:'Moon'}[o.kind];
   c.font='italic 25px Ebb,serif';c.lineWidth=4;c.strokeStyle=ink;c.fillStyle=cream;c.textAlign='center';
   c.strokeText(label,x,y+size*1.45+20);c.fillText(label,x,y+size*1.45+20)
  }
  const progress=stroke?.best[i]||0;
  if(progress>0){
   c.beginPath();c.arc(x,y,size*1.38,-PI/2,-PI/2+T*progress);draw(null,cream,4)
  }
 })
}
function move(dt,t){
 const {w,h,u}=P;
 if(mode==='play'&&keys.size){
  const vel=u*.52,delta=(a,b)=>+keys.has(a)-+keys.has(b);
  steer({x:D.clamp(fly.x+vel*dt*delta('ArrowRight','ArrowLeft')/w,.04,.96),y:D.clamp(fly.y+vel*dt*delta('ArrowDown','ArrowUp')/h,.07,.89)})
 }
 if(point&&mode==='play')process(dt);
 if(!point)fly.a*=Math.exp(-dt*4);
 if(g.mode==='release'&&mode==='play'){
  rest=point?0:rest+dt;
  if(rest>2.65)finish()
 }else if(mode==='end'&&rest<8){
  rest+=dt;if(rest>=8)showEnd()
 }
 if(mode==='end'||g.mode==='release'){
  if(mode==='end'&&rest>=8&&veil.hidden)showEnd();
  return
 }
 if(mode==='lucid')renderMarks(t);
 const x=fly.x*w,y=fly.y*h+(!point?sin(t*2)*u*.01:0);
 trailT+=dt;
 if(trailT>.014){trail.push([x,y,worldT]);trailT=0}
 while(trail.length>87||trail[0]&&worldT-trail[0][2]>1.55)trail.shift();
 const palette=g.choices[1]===0?[gold,coral,rose]:g.choices[1]===1?[cream,aqua,'#a596ff']:[aqua,cream,rose];
 for(let j=0;j<3;j++){
  c.beginPath();
  for(let i=0;i<trail.length;i++){
   const [X,Y]=trail[i],a=i*.18+worldT*3+T*j/3;
   c.lineTo(X+sin(a)*4,Y+cos(a)*4)
  }
  draw(null,palette[j]+'b0',j===1?2.5:1.6)
 }
 if(trail.length>2&&mode!=='home'){
  const copies=mode==='lucid'?12:2+g.ch*2;
  at(w*.5,h*.48);
  for(let n=0;n<copies;n++){
   at(0,0,T*n/copies,n%2?-1:1,1);
   c.globalAlpha=mode==='lucid'?.88:.22;
   c.beginPath();
   for(let i=0;i<trail.length;i++){
    const [x,y]=trail[i];c.lineTo(x-w*.5,y-h*.48)
   }
   draw(null,palette[n%3],mode==='lucid'?2.6:1.6);
   if(point)star(x-w*.5,y-h*.48,8,cream);pop()
  }
  pop()
 }
 if(stroke&&stroke.points.length>1){
  c.beginPath();for(const p of stroke.points)c.lineTo(p.x*w,p.y*h);
  draw(null,cream+'80',1.4)
 }
 wisps(t,dt);
 for(const o of ripples){
  const a=o.life/(o.large?1.48:.74);
  const r=u*(o.large?.43:.16)*Math.sqrt(a);
  c.globalAlpha=Math.max(0,1-a);
  dot(o.x*w,o.y*h,r,null,o.color,1.6);
  if(o.large){
   for(let j=0;j<32;j++){
    const q=j*T/32+a*.35,R=r*(.5+.3*sin(j*137)+.18*sin(j*.84));
    star(o.x*w+cos(q)*R,o.y*h+sin(q)*R,4+3*sin(j),j%2?o.color:cream)
   }
  }
  c.globalAlpha=1;o.life+=dt
 }
 ripples=ripples.filter(o=>o.life<(o.large?1.48:.74));
 glow(x,y,u*.09,'#fff8b47a');
 moth(x,y,Math.max(19,u*.048),t,fly.a,false,save.calm)
}
function frame(now){
 const dt=Math.max(0,Math.min(.065,(now-last)/1e3));last=now;
 if(!paused&&!document.hidden){
  worldT+=dt;const t=worldT*(save.calm?.23:1);
  P.sky(t,mode==='home'?0:g.ch,dt);
  if(mode==='home')opening(t);
  else{
   if(lock>0)lock=Math.max(0,lock-dt);
   g.t+=save.calm?dt*.6:dt;
   animateWorld(t);
   if(mode==='play')circles(t);
   move(dt,t);passage(t);
   if(mode==='play'&&caption&&g.t>until){caption='';hint()}
  }
 }
 requestAnimationFrame(frame)
}
P.size(0);bar();requestAnimationFrame(frame);
