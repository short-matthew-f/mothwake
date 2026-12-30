'use strict';
const Drift=(()=>{
 let s=Fields.make(Flight.kind),storyField,storyKey,still=false,auto=false,age=0,idle=0;
 let history=[],cursor=0,album=[],url=null,fade=null,cancelClip=null,clipURL=null;
 const shelf='mothwake.album.v1';
 const fingers=new Map();
 let moved=false,pace=1,steer=null;
 const flying=()=>s.kind===Flight.kind;
 const instruction=()=>flying()?'Drag to steer · Pinch to zoom · Tap to hide':'Drag to bend · Pinch to zoom · Tap to hide';
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const arrow='<path d="M15 5l-7 7 7 7"/>';
 const play='<path d="M7 4l12 8-12 8Z" fill="currentColor"/>';
 const icons=[
  ['prev','Previous pattern',arrow],
  ['shuffle','New variation','<path d="M3 6h2c5 0 8 12 13 12h3m-4-4 4 4-4 4M3 18h2c2 0 3-1 4-3m6-7 2-2h4m-4-4 4 4-4 4"/>'],
  ['motion','Pause',''],
  ['keep','Save artwork','<path d="M5 4q0-1 1-1h12q1 0 1 1v17l-7-5-7 5Z"/>'],
  ['next','Next pattern','<path d="M9 5l7 7-7 7"/>']
 ];
 function controls(){
  $('instruction').textContent=instruction();
  canvas.setAttribute('aria-label',instruction());
  $('pattern').innerHTML=Fields.names[s.kind]+glyph('<path d="M6 9l6 6 6-6"/>');
  const button=$('motion');
  button.innerHTML=still?glyph(play):pauseIcon;
  button.setAttribute('aria-label',still?'Animate':'Pause');
  button.title=button.getAttribute('aria-label');
  reveal()
 }
 function reveal(show=true){
  idle=0;document.body.classList.toggle('bare',!show)
 }
 function enter(){
  if(mode!=='home'||paused)return;
  mode='drift';still=save.calm;age=0;
  startAudio();volume();bar();controls()
 }
 function exit(){
  close();fade?.remove();reveal();auto=false;cancel();steer=null;home();
  $('enterDrift').textContent=flying()?'Begin flight':'Enter the drift';
  canvas.setAttribute('aria-label','Mothwake, an interactive dream. Drag to fly and circle the lights.')
 }
 function cancel(){fingers.clear();moved=true}
 function dissolve(){
  fade?.remove();
  if(save.calm||still)return;
  const layer=fade=Loom.snapshot(s);
  $('weave').append(layer);
  const transition=layer.animate([{opacity:1},{opacity:0}],{duration:1050,easing:'ease-in-out',fill:'forwards'});
  transition.onfinish=()=>layer.remove()
 }
 function change(next,where=null,tour=false){
  const bare=document.body.classList.contains('bare');
  dissolve();cancel();
  history[cursor]=s;
  if(where===null){
   history.splice(cursor+1);history.push(next);
   if(history.length>32)history.shift();
   cursor=history.length-1
  }else cursor=where;
  steer=null;s=next;age=0;Loom.refresh();controls();
  if(tour&&bare)reveal(false);
  if(!tour)ping(s.kind)
 }
 function step(dir,tour=false){
  const dest=cursor+dir,n=Fields.names.length;
  if(history[dest])change(history[dest],dest,tour);
  else{
   const next=Fields.make((s.kind+dir+n)%n);
   if(dir<0){history.unshift(next);cursor++;if(history.length>32)history.pop();change(next,0)}
   else change(next,null,tour)
  }
 }
 function frame(now,dt){
  const home=mode==='home',freeze=home?save.calm:still;
  if(flying()){
   if(!freeze)s.time+=dt*(home?.12:pace*(save.calm?.32:1));
   if(steer&&!freeze){
    const a=1-Math.exp(-dt*13);
    s.x+=(steer.x-s.x)*a;s.y+=(steer.y-s.y)*a;
    if(!fingers.size&&hypot(s.x-steer.x,s.y-steer.y)<.0001)steer=null
   }
  }else if(!freeze)s.time+=dt*(save.calm?.13:.43);
  if(!home&&!fingers.size){
   idle+=dt;
   if(idle>6&&!document.querySelector('main :focus-visible'))reveal(false);
   if(auto&&!still&&(age+=dt*(flying()?pace:1))>(flying()?78:26))step(1,true)
  }
  Loom.frame(s,now,freeze)
 }
 function story(g,fly,now){
  const k=g.ch+'-'+g.seed;
  if(k!==storyKey){
   storyKey=k;storyField=Fields.make([0,1,4,3,2][g.ch],Math.floor(g.seed*1e7));
   Loom.refresh()
  }
  const f=storyField;
  f.time=g.t*(save.calm?.08:.25);
  f.x+=((fly.x-.5)*.42-f.x)*.06;f.y+=((.5-fly.y)*.42-f.y)*.06;
  Loom.frame(f,now)
 }
 function touch(e){
  if(paused||e.button!==0||!['home','drift'].includes(mode)||fingers.size>=2)return;
  const first=mode==='home';
  if(first)enter();
  canvas.setPointerCapture(e.pointerId);
  moved=first||fingers.size>0;age=idle=0;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY})
 }
 function move(e){
  const a=fingers.get(e.pointerId);
  if(!a)return;
  const x=e.clientX,y=e.clientY;
  if(!moved&&hypot(x-a.startX,y-a.startY)<4)return;
  moved=true;
  const b=[...fingers.values()].find(o=>o!==a);
  if(b){
   const r=(u,v)=>Math.max(12,hypot(u-b.x,v-b.y));
   s.zoom=clamp(s.zoom*r(x,y)/r(a.x,a.y),.34,6);
   const da=atan2(a.y-b.y,a.x-b.x)-atan2(y-b.y,x-b.x);
   s.angle+=atan2(sin(da),cos(da))
  }else{
   const speed=2/Math.min(innerWidth,innerHeight);
   const aim=flying()&&!still?(steer??={x:s.x,y:s.y}):s;
   aim.x=clamp(aim.x+(x-a.x)*speed,-1,1);
   aim.y=clamp(aim.y-(y-a.y)*speed,-1,1)
  }
  a.x=x;a.y=y;Loom.refresh()
 }
 function lift(e){
  if(!fingers.delete(e.pointerId))return;
  if(!moved&&e.type==='pointerup')reveal(document.body.classList.contains('bare'));
  moved=true
 }
 function close(){
  cancelClip?.();cancelClip=null;
  if(url){URL.revokeObjectURL(url);url=null}
  if(clipURL){URL.revokeObjectURL(clipURL);clipURL=null}
  document.querySelector('main').inert=false;
  veil.hidden=true;paused=false;panel.replaceChildren();reveal();volume()
 }
 function open(html){
  cancel();fade?.remove();paused=true;volume();
  document.querySelector('main').inert=true;
  veil.className='studio';veil.hidden=false;
  panel.innerHTML=html;veil.scrollTop=0
 }
 const button=(action,text,cls='')=>'<button class="'+cls+'" data-drift="'+action+'">'+text+'</button>';
 function library(){
  const list=[Flight.kind,...Fields.names.slice(0,Flight.kind).keys()].map(i=>button('pick'+i,Fields.names[i]+'<span>'+(i===Flight.kind||Loom.gpu?Fields.laws[i]:'Parametric curves')+'</span>',s.kind===i?'selected':'')).join('');
  const saved=album.map((entry,i)=>button('restore'+i,'<img alt="" src="'+entry.thumb+'"><span>'+Fields.names[entry.state.kind]+'</span>')).join('');
  open('<small>Seed '+s.seed+'</small><h2>Patterns</h2><div class="patterns">'+list+'</div>'+
   (flying()?'<div class="row tempo" role="group" aria-label="Flight speed">'+[.5,1,1.6].map((p,i)=>button('pace'+p,['Slow','Glide','Swift'][i],p===pace?'selected':'')).join('')+'</div>':'')+
   '<div class="row">'+button('reset','Recenter')+button('tour',auto?'Stop tour':'Start tour')+'</div>'+
   (saved?'<h3>Saved moments</h3><div class="moments">'+saved+'</div>':'')+
   button('close','Return','ivory'))
 }
 function shareButton(blob,name,parent){
  const file=new File([blob],name,{type:blob.type});
  if(navigator.canShare?.({files:[file]})){
   const share=document.createElement('button');
   share.textContent=blob.type==='image/png'?'Share image':'Share loop';
   share.onclick=()=>navigator.share({files:[file]}).catch(()=>{});
   parent.append(share)
  }
 }
 function record(btn,dest){
  const out=document.createElement('canvas');
  dest.replaceChildren(out);
  btn.disabled=true;
  cancelClip=Loops.start(s,out,t=>{
   btn.textContent='Drawing loop · '+Math.round(100*t)+'%'
  },blob=>{
   if(!dest.isConnected)return;
   cancelClip=null;
   dest.innerHTML='<img alt="Generated artwork" src="'+url+'">';
   if(!blob){btn.disabled=false;btn.textContent='Try loop again';return}
   clipURL=URL.createObjectURL(blob);
   const format=blob.type.split('/')[1],name='Mothwake-'+s.seed+'.'+format;
   dest.innerHTML='<video muted playsinline autoplay loop src="'+clipURL+'"></video>';
   btn.outerHTML='<a download="'+name+'" href="'+clipURL+'">Download '+format.toUpperCase()+' · 8 seconds</a>';
   shareButton(blob,name,$('links'))
  })
 }
 function keep(){
  open('<small>'+Fields.names[s.kind]+' · '+s.seed+'</small><h2>Keep this moment</h2><div id="preview">Drawing…</div><div id="links"></div>'+
   button('store','Save to patterns')+'<p id="status">Keeps your last 12 moments on this device.</p>'+button('close','Return'));
  const dest=$('preview'),image=Loom.snapshot(s,true);
  const thumb=document.createElement('canvas');
  thumb.width=thumb.height=112;
  const u=Math.min(image.width,image.height);
  thumb.getContext('2d').drawImage(image,(image.width-u)/2,(image.height-u)/2,u,u,0,0,112,112);
  const item={state:{...s,params:undefined},thumb:thumb.toDataURL('image/jpeg',.82)};
  panel.querySelector('[data-drift=store]').onclick=e=>{
   const next=[item,...album].slice(0,12);
   try{
    localStorage.setItem(shelf,JSON.stringify(next));album=next;
    e.currentTarget.textContent='Saved ✓';e.currentTarget.disabled=true;
    $('status').textContent='Tap the pattern name to find it again.'
   }catch{$('status').textContent='Storage unavailable. Use the PNG instead.'}
  };
  image.toBlob(blob=>{
   if(!dest.isConnected)return;
   if(!blob){dest.textContent='Image unavailable';return}
   url=URL.createObjectURL(blob);
   dest.innerHTML='<img alt="Generated artwork" src="'+url+'">';
   const name='Mothwake-'+s.seed+'.png';
   $('links').innerHTML='<a download="'+name+'" href="'+url+'">Download PNG · '+image.width+' × '+image.height+'</a>';
   shareButton(blob,name,$('links'));
   if(Loops.codec){
    const btn=document.createElement('button');
    btn.id='loop';btn.textContent='Make an 8-second loop';
    btn.onclick=()=>record(btn,dest);
    $('links').append(btn)
   }
  })
 }
 function action(cmd){
  reveal();
  if(cmd==='motion'){steer=null;still=!still;fade?.remove();Loom.refresh();controls()}
  if(cmd==='prev'||cmd==='next')step(cmd==='prev'?-1:1);
  if(cmd==='shuffle')change(Fields.make(s.kind));
  if(cmd==='keep')keep();
  if(cmd==='patterns')library();
  if(cmd==='close')close();
  if(cmd==='tour'){auto=!auto;age=0;if(auto)still=false;close();controls()}
  if(cmd.startsWith('pace')){pace=Number(cmd.slice(4));close()}
  if(cmd==='reset'){steer=null;Object.assign(s,{x:0,y:0,angle:0,zoom:1});Loom.refresh();close()}
  if(cmd.startsWith('pick')){close();auto=false;change(Fields.make(+cmd.slice(4)))}
  if(cmd.startsWith('restore')){still=true;auto=false;close();change(Fields.restore(album[+cmd.slice(7)].state))}
 }
 function setup(){
  try{
   const saved=JSON.parse(localStorage.getItem(shelf));
   if(Array.isArray(saved))album=saved.slice(0,12).filter(item=>Fields.restore(item?.state)&&
    /^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(item.thumb))
  }catch{}
  $('enterDrift').onclick=enter;
  $('pattern').onclick=()=>action('patterns');
  $('tools').innerHTML=icons.map(([id,label,d])=>'<button id="'+id+'" title="'+label+'" aria-label="'+label+'">'+glyph(d)+'</button>').join('');
  for(const [id] of icons)$(id).onclick=()=>action(id);
  veil.addEventListener('click',e=>{
   if(mode!=='drift')return;
   const cmd=e.target.closest('[data-drift]')?.dataset.drift;
   if(cmd)action(cmd);else if(e.target===veil)close()
  });
  canvas.addEventListener('pointerdown',touch);
  canvas.addEventListener('pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,lift);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();cancelClip?.()}});
  addEventListener('blur',cancel);addEventListener('resize',cancel);
  canvas.addEventListener('wheel',e=>{
   if(mode!=='drift'||paused)return;
   e.preventDefault();s.zoom=clamp(s.zoom*Math.exp(-e.deltaY*.002),.34,6);Loom.refresh();age=0
  },{passive:false});
  addEventListener('keydown',e=>{
   if(mode!=='drift')return;
   if(e.code==='Escape'){paused?close():exit();return}
   if(paused)return;
   if(e.code==='Tab')reveal();
   if(e.code==='Space'&&e.target.tagName==='BUTTON')return;
   if(flying()&&['KeyA','KeyD','ArrowUp','ArrowDown'].includes(e.code)){
    e.preventDefault();steer=null;
    if(e.code==='KeyA'||e.code==='KeyD')s.x=clamp(s.x+(e.code==='KeyA'?-.07:.07),-1,1);
    else s.y=clamp(s.y+(e.code==='ArrowUp'?.07:-.07),-1,1);
    Loom.refresh();return
   }
   const cmd={ArrowLeft:'prev',ArrowRight:'next',Space:'motion',KeyS:'keep',KeyR:'shuffle'}[e.code];
   if(cmd&&!e.ctrlKey&&!e.metaKey&&!e.repeat){e.preventDefault();action(cmd)}
  })
 }
 return {enter,exit,setup,story,frame}
})();
