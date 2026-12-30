'use strict';
// Sample a closed orbit through parameter space, beginning at the chosen frame.
// Keep a separate opaque capture canvas so orientation changes cannot resize the movie.
const Loops=(()=>{
 const codec=typeof window!=='undefined'&&window.MediaRecorder?.isTypeSupported&&HTMLCanvasElement.prototype.captureStream&&
  ['video/mp4;codecs=avc1.42E01F','video/mp4','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
 function orbit(s,a){
  const u=Math.sin(a),v=1-Math.cos(a);
  return {...s,time:s.time+1.03*v,x:s.x+.14*u,y:s.y-.08*v,
   angle:s.angle+.12*u,zoom:s.zoom*(1+.08*v)}
 }
 function start(s,out,progress,done){
  const scale=1024/Math.max(innerWidth,innerHeight);
  out.width=Math.max(2,2*Math.round(innerWidth*scale/2));
  out.height=Math.max(2,2*Math.round(innerHeight*scale/2));
  let stream,rec,raf,stopped=false;
  const parts=[];
  function stop(abort=false){
   if(stopped)return;
   stopped=true;
   cancelAnimationFrame(raf);
   if(rec&&rec.state!=='inactive')rec.stop();
   stream?.getTracks().forEach(t=>t.stop());
   if(abort){if(rec)rec.onstop=null;done(null)}
  }
  try{
   Loom.copy(s,out);
   stream=out.captureStream(30);
   rec=new MediaRecorder(stream,{mimeType:codec,videoBitsPerSecond:5600000});
   rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
   rec.onerror=()=>stop(true);
   rec.onstop=()=>done(parts.length?new Blob(parts,{type:codec.split(';')[0]}):null);
   rec.start();
   const begin=performance.now();
   function tick(){
    const t=Math.min(1,(performance.now()-begin)/8000);
    Loom.copy(orbit(s,2*Math.PI*t),out);
    progress(t);
    if(t===1)stop();else raf=requestAnimationFrame(tick)
   }
   tick()
  }catch{stop(true)}
  return ()=>stop(true)
 }
 return {codec,start,orbit}
})();
if(typeof module!=='undefined')module.exports=Loops;
