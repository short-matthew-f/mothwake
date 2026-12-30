'use strict';
const Loom=(()=>{
 const host=document.getElementById('weave');
 let flight,surface,gl,ctx,buffer,programs=[],current=null,visible=false,pixels=1200000;
 let previous=0,slow=0,dirty=true,flightPixels=665000;
 const tau=Math.PI*2;
 function create(){
  surface=document.createElement('canvas');host.replaceChildren(surface)
 }
 function fallback(){
  gl=null;create();ctx=surface.getContext('2d',{alpha:false});dirty=true
 }
 function init(){
  create();
  gl=surface.getContext('webgl',{alpha:false,antialias:false,depth:true,stencil:false});
  if(!gl||!gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)||!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT).precision){fallback();return}
  surface.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
  buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 }
 function compile(type,src){
  const sh=gl.createShader(type);
  gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
  return sh
 }
 function program(i){
  if(programs[i])return programs[i];
  const p=gl.createProgram();
  for(const sh of [compile(gl.VERTEX_SHADER,Fields.vertex),compile(gl.FRAGMENT_SHADER,Fields.shader(i))]){
   gl.attachShader(p,sh);gl.deleteShader(sh)
  }
  gl.bindAttribLocation(p,0,'pos');gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={};
  for(const name of ['size','phase','seed','other','zoom','roll','hand'])u[name]=gl.getUniformLocation(p,name);
  return programs[i]={p,u}
 }
 function gpu(s,w,h){
  if(s.kind===Flight.kind){
   flight??=Flight.init(gl,compile);
   flight(s,w,h,flightPixels<=320000);return
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  const {p,u}=program(s.kind);
  gl.viewport(0,0,w,h);gl.useProgram(p);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.uniform2f(u.size,w,h);gl.uniform1f(u.phase,s.time);
  gl.uniform4fv(u.seed,s.params.slice(0,4));gl.uniform4fv(u.other,s.params.slice(4));
  gl.uniform1f(u.zoom,s.zoom);gl.uniform1f(u.roll,s.angle);gl.uniform2f(u.hand,s.x,s.y);
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 // A separate family of parametric curves keeps the gestures intact without WebGL.
 function silk(s,w,h){
  const c=ctx,t=s.time*.22,u=.5*Math.min(w,h);
  const [a,b,d,e,f]=s.params,n=3+Math.floor(a*8);
  c.fillStyle='#070621';c.fillRect(0,0,w,h);
  c.save();c.translate(w/2+s.x*u*.32,h/2-s.y*u*.32);
  c.scale(u*s.zoom,u*s.zoom);c.rotate(-s.angle+t*.09);
  c.globalCompositeOperation='lighter';
  for(let i=0;i<110;i++){
   const v=i/110,k=v*4+t*.21;
   c.beginPath();
   for(let j=0;j<=360;j++){
    const q=tau*j/360;
    let r=.1+1.85*v,x,y;
    if(s.kind===0)r*=.71+.29*Math.cos(n*q+k+s.x)+.18*Math.sin(q*n*2-k+s.y);
    if(s.kind===1)r+=.34*Math.sin(q*3+3*k+s.x)+.19*Math.cos(q*5-k+t);
    if(s.kind===2)r*=1+.33*Math.sin(q*2+k)+.2*Math.cos(5*q-k+s.y);
    if(s.kind===3)r=Math.exp((v-1)*3)*2*(.91+.21*Math.sin(n*q+5*k+t));
    x=r*Math.cos(q)+.09*Math.sin(q*n+b+t+k*4+s.x);
    y=r*Math.sin(q)+.13*Math.cos((n+1)*q-t+4*k+s.y);
    if(s.kind===4){x+=.29*Math.cos(q*n+k);y+=.29*Math.sin(q*n+k)}
    c.lineTo(x,y)
   }
   c.strokeStyle='hsla('+((f+e*v+.38*Math.sin(k*4)+d+.25*s.x)*360)+',88%,59%,.58)';
   c.lineWidth=1.48/u;c.stroke()
  }
  c.restore()
 }
 function draw(s,big=false,out=null){
  const ratio=innerWidth/innerHeight,limit=big?Math.min(2560/Math.max(innerHeight,innerWidth),4):Math.min(devicePixelRatio||1,Math.sqrt((s.kind===Flight.kind?flightPixels:pixels)/(innerWidth*innerHeight)));
  const h=out?.height||Math.max(2,Math.round(innerHeight*limit)),w=out?.width||Math.max(2,Math.round(h*ratio));
  if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
  if(gl){
   try{gpu(s,w,h)}catch(err){console.warn('Using canvas curves',err);fallback();return draw(s,big,out)}
  }else if(s.kind===Flight.kind)Flight.sketch(ctx,s,w,h);else silk(s,w,h);
  if(out)out.getContext('2d').drawImage(surface,0,0);
  else current=s;
  dirty=!!out
 }
 function frame(s,now,still=false){
  if(!visible)return;
  if(!dirty&&(still||now-previous<1000/60-1))return;
  if(!still&&previous&&now-previous>40&&now-previous<750)slow++;
  else slow=Math.max(0,slow-1);
  if(slow>=10){
   if(s.kind===Flight.kind)flightPixels=Math.max(182000,flightPixels*.64);
   else pixels=Math.max(270000,pixels*.68);
   slow=0
  }
  previous=now;draw(s)
 }
 function snapshot(s,big=false){
  draw(s,big);
  const image=document.createElement('canvas');image.width=surface.width;image.height=surface.height;
  image.getContext('2d').drawImage(surface,0,0);
  dirty=big;return image
 }
 function show(on){
  visible=on;host.hidden=!on;previous=0;dirty=true
 }
 init();
 addEventListener('resize',()=>{dirty=true});
 return {show,frame,snapshot,copy(s,out){draw(s,false,out)},refresh(){dirty=true},get gpu(){return !!gl},get current(){return current}}
})();
