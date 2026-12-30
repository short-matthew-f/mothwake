'use strict';
// Distances are in world space. The camera, banks and branching structures
// sample the same river at different depths. Only the visible stretch is built.
const Flight=(()=>{
 const {sin,cos,PI,floor}=Math, tau=PI*2;
 const kind=6;
 const path=(z,k)=>4*sin(z*.062+k)+1.3*sin(z*.126+k*.7)+6*sin(z*.024);
 function camera(s){
  const t=s.time,k=s.params[0]*tau,z=t*2.55;
  const gate=v=>Math.min(1,Math.max(0,v));
  const arch=gate((.28-cos(t*.102+.17))*.94);
  const rise=gate((cos(t*.102+.17)-.09)*1.15)*gate((t-36)/12);
  const x=path(z,k)+(1.62*s.x+.49*sin(t*.46))*(1.-.45*arch);
  const level=3.53+1.07*sin(t*.27)+.49*cos(t*.41)+1.76*s.y;
  const y=Math.max(1.06,level+(4.-level)*arch*.58+7.5*rise);
  const yaw=(path(z+9,k)-path(z,k))*.083+.19*s.x;
  const pitch=-.079+.052*cos(t*.26)+.2*s.y-.17*rise;
  const roll=s.angle-.047*sin(t*.27+k)-.047*s.x;
  return {x,y,z,k,t,yaw,pitch,roll,rise,arch}
 }
 const header=`
 precision highp float;
 uniform vec2 screen;
 uniform vec3 eye;
 uniform vec3 axes;
 uniform vec4 seed;
 uniform vec4 mood;
 uniform vec3 sun;
 uniform float time;
 uniform float key;
 uniform float rise;
 uniform float strideZ;
 float sea(){return -5.*pow(mood.w,5.);}
 uniform sampler2D atlas;
 const float PI=3.14159265359;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 float sq(float x){return x*x;}
 float glow(float x){return 1./(1.+x*x);}
 float noise2(vec2 v){return texture2D(atlas,(v+.5)/256.).r;}
 float fb(vec2 p){
  mat2 r=mat2(1.63,1.27,-1.27,1.63);
  float v=.51*noise2(p);p=r*p;
  v+=.26*noise2(p);p=r*p;
  v+=.14*noise2(p);p=r*p;
  return v+.08*noise2(p);
 }
 vec3 ice(){return mix(vec3(.055,.98,.87),vec3(.94,.29,.92),mood.x);}
 vec3 light(){return mix(vec3(1.,.34,.17),vec3(.025,.81,.58),mood.x);}
 vec3 rose(){return mix(vec3(1.,.082,.42),vec3(.077,.29,.72),mood.x);}
 vec3 night(){return mix(vec3(.058,.018,.16),vec3(.012,.065,.16),mood.x);}
 vec3 dusk(){return mix(vec3(.41,.14,.61),vec3(.11,.082,.38),mood.x);}
 vec3 rim(){return mix(vec3(1.,.65,.38),vec3(.68,1.,.78),mood.x);}
 vec3 mist(vec3 c,vec3 p){
  vec3 v=p-eye;
  float d=length(v);
  vec3 ray=v/d;
  float strength=max(0.,dot(ray,sun));
  float h=max(ray.y,0.);
  vec3 fog=mix(mix(rose(),rim(),.49),dusk(),smoothstep(0.,.4,h));
  fog=mix(fog,light()+.14,pow(strength,14.)*.54);
  float glowSun=pow(strength,35.);
  c+=rose()*.14*glowSun+light()*.12*glowSun;
  c=mix(c,fog,1.-exp(-.012*d-.00038*d*d));
  return c+rim()*.34*glowSun*smoothstep(10.,62.,d);
 }
 vec4 project(vec3 p){
  vec3 q=p-eye;
  q.xz=rot(axes.x)*q.xz;
  q.yz=rot(axes.y)*q.yz;
  q.xy=rot(axes.z)*q.xy;
  return vec4(q.xy*screen,q.z*1.001-.16,q.z);
 }
 `;
 const skyVert=`attribute vec2 pos;varying vec2 uv;
 void main(){uv=pos;gl_Position=vec4(pos,1.,1.);}`;
 const skyFrag=header+`
 varying vec2 uv;
 vec3 heaven(vec3 ray){
  vec2 p=ray.xy/(.58+.42*ray.z);
  float lat=abs(ray.y);
  vec2 q=p*4.+seed.zy*24.+vec2(time*.027,0.);
  float a=fb(q);
  float clouds=fb(1.8*q+vec2(3.*a,1.8*a)+.08*time);
  float h=lat+.22*(a-.5)+.09*(clouds-.5);
  vec3 col=mix(light()+.09,rose(),smoothstep(-.10,.2,h));
  col=mix(col,dusk(),smoothstep(.08,.43,h));
  col=mix(col,night()*.56,smoothstep(.27,.74,h));
  float veil=smoothstep(.32,.89,clouds)*smoothstep(.1,.46,h);
  col+=mix(rose(),ice(),a)*veil*(.22+.20*sin(26.*a+8.*h));
  col+=ice()*.23*glow(25.*(a-.55-.27*sin(4.*p.x+h+time*.1)))*smoothstep(.33,.82,h);
  vec2 grid=p*84.;
  vec2 star=texture2D(atlas,(floor(grid)+.5)/256.).gb;
  float r=length(fract(grid)-.12-.76*star);
  col+=(.6+ice())*glow(r*16.)*smoothstep(.87,1.,star.x)*smoothstep(.16,.68,lat);
  // A broken astrolabe. Rings, scallops and the edge of the sun share one phase.
  vec2 b=vec2(ray.x*sun.z-ray.z*sun.x,ray.y-sun.y);
  float d=length(b);
  float theta=atan(b.y,b.x+.00001)+time*.026;
  float flutes=cos(24.*theta+.72*sin(12.*theta+time*.13));
  float w=.11+.012*sin(time*.11);
  float f=d/w;
  col+=rim()*.25*glow(3.9*d)+light()*.24*glow(8.*d);
  vec2 fold=b*2.;
  float band=0.;
  for(int j=0;j<5;j++){
   fold=abs(rot(.64+time*.013)*fold)-vec2(.66,.42);
   fold*=clamp(.32/(.062+dot(fold,fold)),.7,2.8);
   band+=glow(41.*(length(fold)-.52))*.36;
  }
  col+=mix(rose(),ice(),clouds)*band*smoothstep(.13,.48,d)*(.24+.65*mood.z+rise);
  col=mix(col,night()*.72+ice()*.68*band+.52*col,rise*smoothstep(.05,.48,h));
  float arcs=glow((f-1.48)*208.)+glow((f-1.56)*99.)+glow((f-2.75)*140.);
  float bloom=f-1.97-.30*cos(12.*theta+.65*sin(time*.16))-.14*flutes;
  float halo=glow(65.*bloom)+.35*glow(15.*bloom);
  halo+=.27*glow(33.*(bloom-.14));
  col+=vec3(1.,.84,.47)*(.64*arcs+.56*halo+.22*glow(8.*sin(48.*theta))*glow(4.*(f-1.96)));
  col+=.44*rim()*glow(2.4*(f-1.));
  col=mix(vec3(1.5,1.27,.84)+.17*ice(),col,smoothstep(.978,1.02,f));
  float eclipse=.62+.34*sin(time*.092+seed.y);
  float moon=length(b/w+vec2(.72+.52*sin(time*.085),-.04));
  col=mix(col,night()+rose()*.24+light()*.26*sq(moon),(1.-smoothstep(eclipse-.01,eclipse+.01,moon))*(1.-smoothstep(.97,1.,f)));
  return col;
 }
 vec3 river(vec3 p,vec3 ray){
  vec2 xy=p.xz;
  float d=length(p-eye);
  float n=fb(xy*vec2(.83,3.8)+vec2(.3*time,.72*time));
  float v=fb(xy*.44+vec2(3.*n,.22*time));
  vec3 reflected=reflect(ray,vec3(0.,1.,0.));
  float parallel=max(0.,dot(reflected,sun));
  float glitter=glow((ray.x-sun.x+(n-.51)*.72)*10.);
  float l=sin(xy.y*2.4+v*8.+n*6.+time);
  float band=glow(3.*l);
  vec3 col=mix(night(),dusk(),.18+.49*v);
  col+=rose()*(.15+.36*band)*v;
  col+=mix(ice(),light(),v)*glow(21.*(n-.58))*(.18+.51*band);
  col+=rim()*glitter*(.21+.75*band+1.25*smoothstep(.56,.73,v))*pow(parallel,7.);
  col+=ice()*.46*glow(17.*(v-.44))*band;
  col=mix(col,mix(rim(),rose(),.34),smoothstep(22.,75.,d));
  return mix(col,night()+.36*col+ice()*.7*glow(8.*l),rise*.72);
 }
 void main(){
  vec3 ray=vec3(uv/screen,1.);
  ray.xy=rot(-axes.z)*ray.xy;
  ray.yz=rot(-axes.y)*ray.yz;
  ray.xz=rot(-axes.x)*ray.xz;
  ray=normalize(ray);
  vec3 col;
  if(ray.y<-.001)col=river(eye-ray*(eye.y-sea())/ray.y,ray);
  else col=heaven(ray);
  float haze=1.-smoothstep(.001,.074+.084*rise,abs(ray.y));
  col=mix(col,mix(rim(),rose(),.34),haze);
  gl_FragColor=vec4(col,1.);
 }`;
 const landVert=header+`
 attribute vec2 pos;
 varying vec3 world;
 varying float vein;
 void main(){
  float z=pos.y+floor(eye.z/strideZ)*strideZ;
  float center=4.*sin(z*.062+key)+1.3*sin(z*.126+key*.7)+6.*sin(z*.024);
  float x=pos.x+center;
  vec2 p=vec2(x,z);
  vec2 q=p*.115+seed.xz*107.;
  float a=fb(q+time*.023);
  float b=fb(q*.63+3.*a+seed.zy*13.);
  float v=1.-abs(2.*b-1.);
  float distance=abs(pos.x);
  float bank=distance-2.72-.63*sin(z*.32+time*.1)-.85*(a-.5);
  float edge=smoothstep(0.,9.,bank);
  float scale=(.6+.8*noise2(p*.06+29.))*(.48+.72*mood.y);
  float height=scale*(.8+16.*a*a*v+8.*b*b+.68*noise2(q*15.));
  height+=mood.y*7.*sq(v)*sq(v);
  float h=-.25+edge*height+(.22+1.7*a*v)*smoothstep(-.51,2.6,bank);
  h*=.62+.33*sin(.087*z+.7);
  h+=smoothstep(5.,30.,bank)*15.*b;
  float stepH=h*1.32;
  float terrace=(floor(stepH)+smoothstep(.33,.67,fract(stepH)))/1.32;
  h=mix(h,terrace,mood.z*.88);
  float islands=smoothstep(.4,.71,a);
  h=mix(h,(h*.88+4.)*islands-1.45,rise);
  // The two banks grow around the flight path until both ridges meet overhead.
  float arch=mood.w;
  float turn=PI*min(1.,distance/23.);
  float fan=turn*sign(pos.x)+.65*sin(z*.11+time*.19);
  float ribs=cos(fan*7.+1.2*sin(.42*z))+cos(fan*14.+time*.34);
  float radius=6.5+.64*ribs+1.2*sin(z*.79+time*.65)+1.9*(b-.5);
  radius=mix(radius,6.+1.3*sin(z*.71+time*.7),smoothstep(21.,23.,distance));
  vec2 petal=radius*vec2(sign(pos.x)*sin(turn),-cos(turn));
  petal=rot(arch*.64*sin(z*.14)) * petal;
  vec2 ridge=mix(vec2(x,h),vec2(center,4.)+petal,arch);
  world=vec3(ridge.x,ridge.y,z);vein=a+.65*b+arch*ribs*.26;
  gl_Position=project(world);
 }`;
 const landFrag=header+`
 varying vec3 world;
 varying float vein;
 void main(){
  if(world.y<sea())discard;
  vec3 norm=NORMAL;
  if(norm.y<0.)norm=-norm;
  vec3 ray=normalize(world-eye);
  float slope=abs(dot(norm,ray));
  float shine=max(0.,dot(norm,normalize(vec3(.48,.69,.52))));
  float h=world.y;
  float stone=fb(world.xz*.77+h*.15);
  float l=vein*6.+stone*.44+h*1.25;
  float ridges=sin(l*3.5);
  float stripe=.5+.5*cos(l*.96);
  vec3 col=mix(night()*.41,night()+dusk()*.35,stripe);
  col+=mix(ice(),rose(),stripe)*(.12+.27*stone)*shine;
  col+=.085*rose()*ridges;
  col+=ice()*.33*glow(9.*ridges)*stripe;
  col+=mix(rose(),ice(),stripe)*.48*glow(13.*sin(l*1.6));
  col+=light()*.6*pow(shine,4.)*stone;
  col+=.64*rim()*glow(12.*(stripe-.96))*smoothstep(.55,.73,stone);
  col+=ice()*.28*pow(1.-min(slope,1.),3.);
  col+=ice()*.54*glow((h-sea())*14.);
  col+=mood.w*mix(rose(),light(),stripe)*.38*glow(8.*sin(2.4*vein+world.z*.44));
  gl_FragColor=vec4(mist(col,world),1.);
 }`;
 function grid(nx,ny,point){
  const verts=[],indices=[];
  for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){
   verts.push(...point(j/nx,i/ny,i,j));
   if(i&&j){
    const a=i*(nx+1)+j;
    indices.push(a-nx-2,a-nx-1,a,a-nx-2,a,a-1)
   }
  }
  return {verts:new Float32Array(verts),indices:new Uint16Array(indices)}
 }
 // One curved spindle can be a tree trunk, a thread of a shell, a jewel, or
 // a petal. Its two endpoints can pull apart without losing the parent curve.
 const branchVert=header+`
 attribute vec2 pos;
 attribute vec4 root,tip,bend;
 varying vec3 world;
 varying vec4 skin;
 varying vec3 normal;
 void main(){
  float u=pos.x,angle=pos.y*6.2831853;
  vec3 axis=tip.xyz-root.xyz;
  vec3 tangent=normalize(axis+4.*(1.-2.*u)*bend.xyz);
  vec3 right=normalize(cross(tangent,vec3(.01,0.,1.)));
  vec3 front=cross(right,tangent);
  vec3 local=right*cos(angle)+front*sin(angle);
  float petal=abs(bend.w);
  float roundness=mix(sin(PI*u),1.-abs(2.*u-1.),mood.z);
  float profile=mix(1.-u*.47,roundness,petal);
  vec3 n=right*cos(angle)+front*sin(angle)*(1.-.58*petal);
  vec3 center=mix(root.xyz,tip.xyz,u)+bend.xyz*(4.*u*(1.-u));
  float visible=(1.-smoothstep(38.,50.,center.z-eye.z))*smoothstep(.17,.85,length(center-eye));
  world=center+n*root.w*profile*visible;
  if(bend.w<0.){
   n=local+normalize(axis)*sign(u-.5)*.46;
   world=center+local*root.w*(1.-abs(2.*u-1.))*visible;
  }
  normal=n;
  skin=vec4(u,pos.y,tip.w,bend.w);
  gl_Position=project(world);
 }`;
 const branchFrag=header+`
 varying vec3 world,normal;
 varying vec4 skin;
 void main(){
  if(world.y<sea())discard;
  vec3 n=normalize(normal),ray=normalize(world-eye);
  float face=abs(dot(n,ray));
  float edge=pow(max(0.,1.-face),2.);
  float u=skin.x,a=skin.y,tone=skin.z;
  float filigree=sin(18.85*a+2.*sin(u*5.+tone*6.));
  vec3 enamel=mix(ice(),rose(),.5+.5*cos(6.*tone+time*.136+2.*u));
  vec3 amber=mix(vec3(1.,.61,.12),vec3(.99,.35,.52),mood.x);
  vec3 metal=mix(amber,vec3(1.,.98,.64),u);
  float shine=pow(abs(dot(n,normalize(vec3(.23,.61,.62)))),6.);
  vec3 col=night()*.52+enamel*(.15+.58*shine+.39*edge);
  col+=metal*(.018+.29*shine+.38*edge);
  col+=enamel*(.24*glow(3.*filigree)+.56*glow(35.*(u-.74)));
  col+=metal*(.48*glow(5.*sin(6.283*a))+.39*glow(22.*sin(3.14159*u)));
  col+=enamel*.26*glow(8.*sin(15.*u-1.35*time+tone*5.));
  if(skin.w<0.){
   float shine=abs(dot(n,vec3(-.38,.26,.89)));
   col=mix(night(),enamel,shine*shine);
   col+=metal*(.49*glow(21.*(u-.5))+.65*glow(9.*sin(18.85*a)));
   col+=ice()*.57*glow(20.*(u-.22));
  }
  gl_FragColor=vec4(mist(col,world),1.);
 }`;
 function garden(gl,instances,small){
  // Stream all segments together. Older WebGL implementations can expand
  // the same mesh on the CPU if instancing isn't available.
  const shape=grid(small?4:6,small?4:6,(u,v)=>[u,v]);
  const count=3100,stride=12;
  const data=new Float32Array(stride*count);
  const attr=gl.createBuffer(),faces=gl.createBuffer(),tube=gl.createBuffer();
  const batch=instances?1:1000;
  const indices=new Uint16Array(shape.indices.length*batch);
  const uv=new Float32Array(shape.verts.length*batch);
  const span=shape.verts.length/2;
  const flat=instances?null:new Float32Array(batch*span*stride);
  for(let j=0;j<batch;j++){
   uv.set(shape.verts,shape.verts.length*j);
   shape.indices.forEach((v,i)=>{indices[shape.indices.length*j+i]=v+span*j})
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,tube);gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  let n,view;
  function stem(x,y,z,X,Y,Z,width,tone,dx,dy,dz,petal){
   if(n>=count||Math.max(z,Z)<view.z-3||Math.min(z,Z)>view.z+51)return;
   if(small&&width<.18){
    const fade=view.z+33+Math.max(0,width-.1)*230-z;
    if(fade<=0)return;
    width*=Math.min(1,fade*.2)
   }
   let i=n++*stride;
   data[i++]=x;data[i++]=y;data[i++]=z;data[i++]=width;
   data[i++]=X;data[i++]=Y;data[i++]=Z;data[i++]=tone;
   data[i++]=dx;data[i++]=dy;data[i++]=dz;data[i]=petal
  }
  function draw(){
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
   gl.bindBuffer(gl.ARRAY_BUFFER,tube);
   gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
   gl.bindBuffer(gl.ARRAY_BUFFER,attr);
   for(let i=1;i<=3;i++){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,4,gl.FLOAT,false,stride*4,(i-1)*16);
    instances?.vertexAttribDivisorANGLE(i,1)
   }
   if(instances){
    gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,n*stride),gl.DYNAMIC_DRAW);
    instances.drawElementsInstancedANGLE(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,n)
   }else{
    for(let offset=0;offset<n;offset+=batch){
     const k=Math.min(batch,n-offset);
     for(let j=0;j<k;j++){
      const i=(j+offset)*stride,record=data.subarray(i,i+stride);
      for(let v=0;v<span;v++)flat.set(record,(j*span+v)*stride)
     }
     gl.bufferData(gl.ARRAY_BUFFER,flat.subarray(0,k*span*stride),gl.DYNAMIC_DRAW);
     gl.drawElements(gl.TRIANGLES,k*shape.indices.length,gl.UNSIGNED_SHORT,0)
    }
   }
   for(let i=1;i<=3;i++){instances?.vertexAttribDivisorANGLE(i,0);gl.disableVertexAttribArray(i)}
  }
  return camera=>{
   n=0;view=camera;
   const {z,t,k,rise}=camera;
   // Repeated binary splits curl from fern fronds into angular crystals.
   function sprout(x,y,z,a,l,w,d,b,tone,tilt,crystal){
    const gap=crystal*.23;
    const dx=cos(a)*l,dy=sin(a)*l,dz=l*tilt;
    const curl=.22*b*(1.-crystal);
    const X=x+dx,Y=y+dy,Z=z+dz;
    stem(x+gap*dx,y+gap*dy,z+gap*dz,X,Y,Z,w,tone,-curl*dy,curl*dx,l*.075,d===0?1:crystal);
    if(d===0)return;
    const spread=.51+.31*crystal+.18*sin(t*.37+tone+2.*d);
    for(const i of [-1,1]){
     sprout(X,Y,Z,a+spread*i+.19*b,l*.66,w*(d===1?1.29:.72),d-1,i,tone+.18*i,.56*tilt+i*.41,crystal)
    }
   }
   const range=52;
   for(let j=floor((z-7)/11);j*11<z+range;j++){
    const side=j%2===0?-1:1,depth=j*11+3;
    const base=path(depth,k),h=sin(35.7*j+k);
    const x=base+side*(3.45+.72*h);
    const wind=sin(t*.31+j*.77);
    const grow=Math.max(.005,Math.min(1,(range-(depth-z)+3)/13));
    const scale=(1.61+.58*sin(j*1.52)+.78*wind)*grow;
    const crystal=.5+.5*sin(t*.23+j*.66);
    const turn=PI/2+side*(.05+.18*wind);
    sprout(x,.18,depth,turn,scale,.125*scale,5,side,j*.65,.1*h,crystal);
    sprout(base-side*3.22,.04,depth-2.8,PI/2-side*.11,(.91-.42*wind)*grow,.13*grow,4,-side,j*.45,-.11,1.-crystal)
   }
   // Each arch is a closed radial family of the same sprouts. Its paired
   // ribs separate into free-standing feathers, then meet again in a ring.
   for(let j=floor((z-27)/40);j*40+12<z+range;j++){
    const Z=12+40*j;
    if(Z<z-8)continue;
    const x=path(Z,k),y=3.7+.6*sin(t*.22+j);
    const order=9+Math.floor(5*(.5+.499*sin(7.49*j+k)));
    const a0=t*.115+j*22.;
    const gap=.5-.5*cos(t*.33+j*5.5);
    const radius=4.77+.4*cos(t*.45+k+j);
    const delta=tau/order;
    for(let i=0;i<order;i++){
     const a=a0+i*delta;
     const bend=sin(t*.34+j+4.*a);
     const r=radius+.63*gap*bend;
     const X=x+r*cos(a),Y=y+r*sin(a),depth=Z+1.37*gap*bend;
     const len=1.63+.52*sin(t*.37+3*a+j);
     sprout(X,Y,depth,a+.58*sin(t*.2+j),len,.26,3,1,a*.6,.63*bend,gap);
     for(const side of [-1,1]){
      const angle=a+side*delta*.5*(1.-gap*.53);
      const X2=x+r*cos(angle),Y2=y+r*sin(angle);
      stem(X,Y,depth,X2,Y2,depth+.42*gap,.124,a/tau,.1*cos(a),.1*sin(a),0.,gap);
      const b=a+side*delta*.48;
      const R=r+len*1.62;
      stem(X,Y,depth,x+R*cos(b),y+R*sin(b),depth+1.4*side,.36,a/tau+.13*side,
       -side*.62*sin(a),side*.62*cos(a),-.42,1.);
      stem(X,Y,depth,x+(r-.47)*cos(b),y+(r-.47)*sin(b),depth-.5,.055,a/tau,
       -.58*cos(b),-.58*sin(b),.17,1.)
     }
    }
   }
   // A six-way recursive solid unfolds into a floating constellation. At
   // minimum separation the child octahedra meet at their tips.
   function cluster(x,y,z,r,a,d,split){
    const h=r*(.5+.41*split),c=cos(a),v=sin(a);
    if(!d){
     stem(x,y-r,z,x,y+r,z,r,a,0,0,0,-1);return
    }
    const r1=r*.49;
    for(const i of [-1,1]){
     cluster(x+i*h*c,y,z+i*h*v,r1,a+.52,d-1,split);
     cluster(x-i*h*v,y,z+i*h*c,r1,a-.52,d-1,split);
     cluster(x,y+i*h,z,r1,a-i*.32,d-1,split)
    }
   }
   if(rise>.001){
    for(let j=floor((z-12)/16);j*16<z+range;j++){
     const depth=j*16,phase=j*1.7+.23*t;
     const x=path(depth,k)+(j%2===0?-1:1)*(6.5+1.68*cos(phase));
     const y=rise*(12.4+3.*cos(phase*.86));
     cluster(x,y,depth,3.15*rise,phase,3,.5+.5*sin(phase*1.46))
    }
   }
   draw()
  }
 }
 function init(gl,compile){
  const derivatives=gl.getExtension('OES_standard_derivatives');
  const instances=gl.getExtension('ANGLE_instanced_arrays');
  const normal=derivatives?'normalize(cross(dFdx(world),dFdy(world)))':'normalize(vec3(.27,1.,.1))';
  function pipeline(vertex,frag){
   const p=gl.createProgram();
   const src=(derivatives?'#extension GL_OES_standard_derivatives : enable\n':'')+frag.replace('NORMAL',normal);
   for(const sh of [compile(gl.VERTEX_SHADER,vertex),compile(gl.FRAGMENT_SHADER,src)]){
    gl.attachShader(p,sh);gl.deleteShader(sh)
   }
   ['pos','root','tip','bend'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));
   gl.linkProgram(p);
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
   const u={};
   for(const name of ['screen','eye','axes','seed','mood','sun','time','key','rise','strideZ'])u[name]=gl.getUniformLocation(p,name);
   return {p,u}
  }
  function mesh(data){
   const vertices=gl.createBuffer(),faces=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
   gl.bufferData(gl.ARRAY_BUFFER,data.verts,gl.STATIC_DRAW);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.indices,gl.STATIC_DRAW);
   return ()=>{
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
    gl.drawElements(gl.TRIANGLES,data.indices.length,gl.UNSIGNED_SHORT,0)
   }
  }
  const sky=pipeline(skyVert,skyFrag),land=pipeline(landVert,landFrag);
  const branches=pipeline(branchVert,branchFrag);
  const grow=garden(gl,instances,false),simple=garden(gl,instances,true);
  const horizon=mesh(grid(1,1,(u,v)=>[2*u-1,2*v-1]));
  function ridge(nx,nz,step){
   return mesh(grid(nx,nz,(u,v,i)=>{
    const a=2*u-1;return [13*a+33*a**5,step*i-8]
   }))
  }
  const banks=ridge(174,280,.32),low=ridge(120,180,.5);
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  const data=new Uint8Array(256*256*4);
  let r=772373;
  for(let i=0;i<data.length;i++){r=(Math.imul(1664525,r)+1013904223)>>>0;data[i]=r>>>24}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  return (s,w,h,small)=>{
   const c=camera(s),{x,y,z,k,t,yaw,pitch,roll}=c;
   const scale=(.75*Math.max(w,h)+.33*Math.min(w,h))*s.zoom**.55;
   const chill=.5-.5*cos(t*.074+1.08*s.params[4]);
   const wild=.5+.5*sin(t*.118+.4);
   const broken=.5-.5*cos(t*.165);
   function use({p,u}){
    gl.useProgram(p);
    gl.uniform2f(u.screen,scale/w,scale/h);
    gl.uniform3f(u.eye,x,y,z);gl.uniform3f(u.axes,yaw,pitch,roll);
    gl.uniform4fv(u.seed,s.params.slice(0,4));
    gl.uniform4f(u.mood,chill,wild,broken,c.arch);
    const sx=.072*sin(t*.048)+.54*(yaw-.19*s.x),sy=.181+.057*sin(.115*t);
    gl.uniform3f(u.sun,sx,sy,Math.sqrt(1-sx*sx-sy*sy));
    gl.uniform1f(u.strideZ,small?.5:.32);gl.uniform1f(u.rise,c.rise);gl.uniform1f(u.time,t);gl.uniform1f(u.key,k)
   }
   gl.viewport(0,0,w,h);gl.enableVertexAttribArray(0);
   gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.enable(gl.DEPTH_TEST);
   use(land);(small?low:banks)();
   use(branches);(small?simple:grow)(c);
   // Shade the sky and the surface of the river only where visible.
   gl.depthFunc(gl.LEQUAL);use(sky);horizon();
   gl.depthFunc(gl.LESS);gl.disable(gl.DEPTH_TEST)
  }
 }
 // Painter's algorithm for devices without a usable WebGL context. Sample
 // perspective slices at fixed world depths, so the ridges stay put in motion.
 function sketch(ctx,s,w,h){
  const {x,y,z,k,t,yaw,pitch,roll,arch,rise}=camera(s);
  const u=Math.min(w,h),f=(.75*Math.max(w,h)+.33*u)*s.zoom**.55*.5;
  const hue=264+62*sin(.089*t+k);
  const color=(shift,l)=>'hsl('+(hue+shift)+' 85% '+l+'%)';
  const bg=ctx.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,color(-36,9));bg.addColorStop(.46,color(65,69));bg.addColorStop(1,color(-14,5));
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.translate(w/2,h/2);ctx.rotate(-roll);
  ctx.translate(-yaw*f,pitch*f);
  ctx.fillStyle='#ffefae';
  ctx.beginPath();ctx.arc(0,-f*.16,f*.12,0,tau);ctx.fill();
  const step=.39;
  for(let i=148;i>=0;i--){
   const Z=(floor(z/step)+i)*step,d=Z-z;
   if(d<.3)continue;
   const scale=f/d,X=(path(Z,k)-x)*scale;
   ctx.strokeStyle=color(135+15*cos(Z),54);
   ctx.lineWidth=Math.max(1,scale*.01);
   ctx.beginPath();ctx.moveTo(X-3*scale,y*scale);ctx.lineTo(X+3*scale,y*scale);ctx.stroke();
   for(const side of [-1,1]){
    ctx.beginPath();
    for(let j=0;j<=52;j++){
     const q=j/52,angle=side*q*PI;
     const a=q*29+Z*.19;
     const height=q*(10+4*sin(a+Z*.6)+3*sin(a*2.2)+sin(a*6.1)+2*rise);
     const r=6.1+sin(7*angle+Z*.4)+.6*cos(14*angle-Z*.9);
     const dx=side*(2.63+q*41)*(1-arch)+arch*r*sin(angle);
     const dy=height*(1-arch)+arch*(4-r*cos(angle));
     ctx.lineTo(X+scale*dx,(y-dy)*scale)
    }
    ctx.strokeStyle=color(38*sin(Z*.4+t*.15),45+22*sin(Z*1.45));
    ctx.stroke()
   }
   if((floor(z/step)+i)%44===0){
    ctx.beginPath();
    for(let j=0;j<=200;j++){
     const a=j*tau/200,r=4.3+.59*cos(a*9+t)+.24*cos(a*27);
     ctx.lineTo(X+scale*r*cos(a),(y-4-r*sin(a))*scale)
    }
    ctx.strokeStyle='#ffdf90';ctx.lineWidth=.12*scale;ctx.stroke()
   }
  }
  ctx.restore()
 }
 return {kind,init,camera,path,sketch}
})();
if(typeof module!=='undefined')module.exports=Flight;
