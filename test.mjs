import assert from 'node:assert/strict'
import D from './dream.js'
const emit=()=>{}
function loop(g,i,w,h,reverse=false){
 const path=D.stroke(),nodes=D.nodes(g),two=g.ch===3;
 const [a,b]=two?nodes:[nodes[i],nodes[i]];
 const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5;
 const r=.135*Math.min(w,h);
 for(let k=0;k<=36;k++){
  const ang=k*Math.PI/18*(reverse?-1:1)
  const ids=D.sample(g,path,{x:x+Math.cos(ang)*(Math.abs(a.x-b.x)/2+r/w),y:y+Math.sin(ang)*(Math.abs(a.y-b.y)/2+r/h)},w,h,.025);
  if(ids.length&&(!two||ids.length===2)){D.visit(g,ids,emit);return}
  g.t+=.025
 }
 assert.fail('Missed target '+g.ch+' / '+i)
}
for(const [w,h] of [[320,568],[844,390],[430,932],[1024,768],[390,844]])for(let i=0;i<4;i++){
 let g=D.fresh(2.85);
 for(const n of [2,1,0])loop(g,n,w,h);
 assert.equal(g.mode,'choose');loop(g,i>>1,w,h);
 assert.equal(g.ch,1);
 for(const n of [3,0,2,1])loop(g,n,w,h,true);
 assert.equal(g.mode,'gate');D.visit(g,[0],emit);
 assert.equal(g.ch,2);D.visit(g,[4],emit);assert.equal(g.path.length,0);
 for(const j of [0,1,2,3,4,5,5,4,3,2,1,0]){
  g=JSON.parse(JSON.stringify(g));
  const s=D.stroke();D.visit(g,D.sample(g,s,D.nodes(g)[j],w,h,.02),emit)
 }
 assert.equal(g.mode,'choose');loop(g,i%2,w,h);
 assert.equal(g.ch,3);D.visit(g,[1],emit);assert.equal(g.round,0);
 for(let k=0;k<3;k++)loop(g,0,w,h,!!(k%2));
 assert.equal(g.ch,4);assert.equal(g.choices[0]*2+g.choices[1],i);
 for(let j=0;j<11;j++)D.visit(g,D.sample(g,D.stroke(),D.nodes(g)[j],w,h,.02),emit);
 assert.equal(g.mode,'release')
}
const g=D.fresh(),stroke=D.stroke();
for(let n=0;n<80;n++){
 const pos=D.nodes(g)[0];
 assert.equal(D.sample(g,stroke,{x:pos.x+Math.sin(n)*.02,y:pos.y-.11},390,844,.02).length,0)
}
const assisted=D.stroke();
for(let n=0;n<75;n++)D.visit(g,D.sample(g,assisted,D.nodes(g)[1],390,844,.02,true),emit)
assert.deepEqual(g.done,[1])
console.log('Four endings, five screen sizes, saved paths, opposite winding, hold control and near misses passed.')

import Flight from './flight.js'
import Fields from './fields.js'
import Loops from './loops.js'
for(const kind of Fields.names.keys()){
 assert(Fields.laws[kind])
 if(kind!==Flight.kind)assert(!Fields.shader(kind).includes('undefined'))
 for(const seed of [0,1,15821,0xffffffff]){
  const start={...Fields.make(kind,seed),x:.41,y:-.1,time:72.54,zoom:2.5,angle:3.14}
  assert(start.params.every(x=>x>=0&&x<1))
  const saved=JSON.parse(JSON.stringify({...start,params:undefined}))
  assert.deepEqual(Fields.restore(saved),start)
  assert.equal(Fields.restore({...saved,zoom:0}),null)
  assert.equal(Fields.restore({...saved,kind:-1}),null)
  const end=Loops.orbit(start,Math.PI*2)
  for(const key of ['time','x','y','zoom','angle'])assert(Math.abs(end[key]-start[key])<1e-10)
 }
}
console.log('Dreamflight, six fields, reproducible frames, invalid saves and closed video motion passed.')

const sky=Fields.make(Flight.kind,15821)
assert.equal(Fields.names[sky.kind],'Dreamflight')
let arch=false,high=false,prev=null
for(let i=0;i<=18000;i++){
 sky.time=i/60
 const view=Flight.camera(sky)
 assert(Object.values(view).every(Number.isFinite))
 assert(view.y>0)
 if(prev){
  assert(Math.abs(view.y-prev.y)<.04)
  assert(Math.abs(view.x-prev.x)<.04)
  assert(view.z>prev.z)
 }
 if(view.arch===1)arch=true
 if(view.rise===1)high=true
 prev=view
}
assert(arch&&high)
console.log('Five virtual minutes of forward motion, folding terrain and ascent passed.')
