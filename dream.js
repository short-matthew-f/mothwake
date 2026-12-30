'use strict';
const Dream=(()=>{
 const tau=Math.PI*2;
 const chapters=['The Drowned Sky','The Hanging Sea','Orchard of Eyes','Twice the Moon','A Body of Stars'];
 const lines=[
  'The fish were asleep in the air.',
  'The sea had forgotten which way to fall.',
  'Somewhere, a garden was dreaming of you.',
  'There were two of everything except you.',
  'A very old light borrowed your shape.'
 ];
 const endings=[
  ['A sea in your pocket','You woke with a small tide in your palm.\nIt still rises when you close your eyes.'],
  ['The moon’s apprentice','Every night you lift the moon into the sky.\nEvery morning she forgets to thank you.'],
  ['The orchard walks','In the morning, your footprints grew leaves.\nBy dusk, the trees had learned your name.'],
  ['The other dreamer','Somewhere a moth has just fallen asleep.\nFor a few bright seconds, it gets to be you.']
 ];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const point=(x,y,kind='star')=>({x,y,kind});
 function nodes(g){
  switch(g.mode){
   case 'choose':return g.ch===0?[point(.28,.5,'fish'),point(.72,.5,'petal')]:[point(.28,.5,'sun'),point(.72,.5,'moon')];
   case 'gate':return [point(.5,.43,'mouth')];
   case 'release':return [];
  }
  switch(g.ch){
   case 0:return [point(.5,.37),point(.27,.59),point(.73,.59)];
   case 1:return [[.23,.36],[.68,.3],[.76,.6],[.36,.66]].map(([x,y],i)=>point(x+.065*Math.sin(g.t*.46+i*2+g.seed),y+.06*Math.sin(i*4+g.t*.52),'jelly'));
   case 2:return [[.22,.55],[.35,.32],[.5,.56],[.65,.32],[.78,.55],[.5,.72]].map(([x,y])=>point(x,y,'flower'));
   case 3:return [[[.39,.46],[.61,.46]],[[.41,.36],[.56,.61]],[[.3,.58],[.7,.4]]][g.round].map(([x,y])=>point(x,y,'twin'));
   case 4:return [[.5,.52],[.31,.32],[.17,.37],[.24,.53],[.37,.64],[.5,.52],[.69,.32],[.83,.37],[.76,.53],[.63,.64],[.5,.52]].map(([x,y])=>point(x,y,'bead'));
  }
 }
 const order=g=>g.ch===4?[0,1,2,3,4,5,6,7,8,9,10]:g.round?[5,4,3,2,1,0]:[0,1,2,3,4,5];
 function fresh(seed=Math.random()*6.28){
  return {seed,ch:0,t:0,mode:'hunt',choices:[],done:[],round:0,path:[],seen:0}
 }
 function hint(g){
  if(g.mode==='choose')return 'Circle the one you’ll carry';
  if(g.mode==='gate')return 'Lead the choir into the golden eye';
  if(g.mode==='release')return 'Let go';
  return ['Circle the lights to wake the fish','Circle the drifting bells',g.round?'Follow the flowers home':'Fly through each golden flower','Catch both moons in one loop','Follow the gold to draw your wings'][g.ch]
 }
 function clear(g,mode='hunt'){
  g.mode=mode;g.path=[];g.done=[]
 }
 function next(g,emit){
  g.ch++;g.round=0;g.t=0;clear(g);emit('scene')
 }
 function visit(g,ids,emit){
  const list=nodes(g);
  if(!ids.length||!list.length)return;
  if(g.mode==='choose'){
   g.choices.push(ids[0]);emit('choice',list[ids[0]],ids[0]);next(g,emit);return
  }
  if(g.mode==='gate'){emit('gate',list[0]);next(g,emit);return}
  if(g.ch===3){
   if(ids.length<2){emit('partial');return}
   emit('pair',point(.5,.5),g.round);
   if(g.round===2)next(g,emit);
   else {g.round++;clear(g)}
   return
  }
  if(g.ch===2||g.ch===4){
   const i=order(g)[g.path.length];
   if(!ids.includes(i))return;
   g.path.push(i);emit('note',list[i],g.path.length);
   if(g.path.length!==order(g).length)return;
   if(g.ch===4){g.mode='release';emit('whole',point(.5,.5));return}
   if(!g.round){g.round=1;clear(g);emit('repeat');return}
   clear(g,'choose');emit('fork');return
  }
  for(const i of ids){
   if(g.done.includes(i))continue;
   g.done.push(i);g.seen++;emit('wake',list[i],g.done.length)
  }
  if(g.done.length===list.length){
   if(g.ch===0){clear(g,'choose');emit('fork')}
   else{clear(g,'gate');emit('gateOpen')}
  }
 }
 function stroke(){return {points:[],angles:[],best:[],hold:0}}
 // Measure signed winding around each target, independent of frame rate and screen shape.
 function sample(g,s,p,w,h,dt,assist=false){
  const list=nodes(g),ids=[],scale=Math.min(w,h);
  const trace=g.mode==='hunt'&&(g.ch===2||g.ch===4);
  const contact=trace||g.mode==='gate';
  const prev=s.points.at(-1);
  if(!prev||Math.hypot((p.x-prev.x)*w,(p.y-prev.y)*h)>1)s.points.push({...p});
  if(s.points.length>900)s.points.shift();
  let hovering=false;
  list.forEach((o,i)=>{
   if(g.done.includes(i))return;
   const x=(p.x-o.x)*w,y=(p.y-o.y)*h,d=Math.hypot(x,y);
   if(contact){
    if(d<Math.max(25,scale*.068))ids.push(i);
    return
   }
   const angle=Math.atan2(y,x);
   const a=s.angles[i]??={a:angle,sum:0,hold:0};
   const diff=angle-a.a;
   a.a=angle;
   if(d>6&&d<scale*1.22)a.sum+=Math.atan2(Math.sin(diff),Math.cos(diff));
   const near=d<Math.max(32,scale*.087);
   if(near){hovering=true;a.hold+=dt}else a.hold=0;
   const progress=Math.abs(a.sum)/(tau*.805);
   s.best[i]=Math.min(1,Math.max(progress,assist?a.hold/1.3:0));
   if(s.best[i]>=1)ids.push(i)
  });
  if(assist&&g.ch===3&&g.mode==='hunt'){
   s.hold=hovering?s.hold+dt:0;
   if(s.hold>=1.3)return [0,1]
  }
  return ids
 }
 return {chapters,lines,endings,nodes,order,fresh,hint,clamp,visit,stroke,sample}
})();
if(typeof module!=='undefined')module.exports=Dream;
