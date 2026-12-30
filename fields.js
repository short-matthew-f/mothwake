'use strict';
// Coordinates are isotropic. Each fragment is evaluated from scratch so animation
// can be stopped, revisited or rendered at a different resolution without history.
const Fields=(()=>{
 const names=['Iris','Liquid silk','Ghost islands','The passage','Pearl divers','Harmonics','Dreamflight'];
 const laws=['Polar folds and circle inversion','Nested sine waves','Quadratic Julia sets','Logarithmic spirals','Recursive circle inversion','Harmonic rose curves','Fractal river and living arches'];
 function random(seed){
  let x=seed>>>0;
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
 }
 function make(kind=0,seed=Math.floor(Math.random()*4294967296)){
  const rng=random(seed),params=Array.from({length:8},rng);
  return {kind,seed,params,time:0,zoom:1,angle:0,x:0,y:0}
 }
 // A saved moment contains just the seed, camera and animation phase.
 function restore(state){
  if(!state||!Number.isInteger(state.kind)||!names[state.kind]||
   !Number.isInteger(state.seed)||state.seed<0||state.seed>4294967295)return null;
  const result=make(state.kind,state.seed);
  for(const prop of ['x','y','time','zoom','angle']){
   if(!Number.isFinite(state[prop]))return null;
   result[prop]=state[prop]
  }
  return result.zoom>=.34&&result.zoom<=6?result:null
 }
 const vertex='attribute vec2 pos; void main(){gl_Position=vec4(pos,0.,1.);}';
 const common=`
 precision highp float;
 uniform vec2 size;
 uniform vec4 seed, other;
 uniform vec2 hand;
 uniform float phase, zoom, roll;
 const float PI=3.14159265359;
 const float TAU=6.28318530718;
 mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 float sq(float x){return x*x;}
 float hot(float x){return 1./(1.+x*x);}
 float curve(float d,float w){return exp(-abs(d)*w);}
 float theta(vec2 p){return atan(p.y,p.x+0.000001);}
 vec2 polar(float a){return vec2(cos(a),sin(a));}
 // Continuous spectral ink. The second harmonic keeps neighbouring colours distinct.
 vec3 prism(float x){
  vec3 k=vec3(.04,.705,.39)+other.x*.93;
  return .016+.984*pow(.5+.5*cos(TAU*(x+k)),vec3(1.55));
 }
 vec3 base(){return vec3(.014,.006,.048)+prism(.25)*.035;}
 vec3 tint(float v,float power){return prism(v)*power;}
 vec2 fold(vec2 p,float n){
   float f=TAU/n;
   float a=abs(mod(theta(p)+.5*f,f)-.5*f);
   return length(p)*polar(a);
 }
 vec3 shade(vec2 p,float t);
 void main(){
   vec2 uv=(2.*gl_FragCoord.xy-size)/min(size.x,size.y);
   vec2 p=spin(-roll)*(uv-.32*hand)/zoom;
   float t=phase+seed.w*7.;
   float rr=length(p-hand*.55);
   p=spin(.27*hand.x+.38*hand.y*sin(rr*3.-t*.13))*p;
   vec3 col=shade(p,t);
   col=1.-exp(-max(col,vec3(0.)));
   col=pow(col,vec3(1.30));
   float gray=dot(col,vec3(.26,.52,.22));
   col=mix(vec3(gray),col,1.54)+vec3(.012,.007,.043);
   col*=1.-.25*smoothstep(.65,1.65,length((2.*gl_FragCoord.xy-size)/size));
   float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   gl_FragColor=vec4(col+.026*(noise-.5),1.);
 }
 `;
 const shaders=[
 `
 vec3 shade(vec2 p,float t){
  float r=length(p),a=theta(p);
  float petals=6.+floor(seed.x*6.);
  float v=.13*sin(t*.28)+.2*hand.y;
  float twist=.09+.22*seed.z+.18*hand.x;
  vec2 z=fold(spin(v+twist*sin(3.*r-t*.21))*p,petals);
  z.y*=petals/6.;
  z.x+=.065*cos(6.*z.y+t*.35);
  vec3 col=base()+.09*prism(.24+r*.36);
  float s=1.;
  // Each inversion lays down one curved band, with a bright edge and a diffuse halo.
  for(int i=0;i<6;i++){
   float j=float(i);
   z=abs(z)-vec2(.59+.14*sin(t*.23+j+seed.y*5.),.165+.11*cos(j*1.8+t*.24));
   float k=clamp((.245+seed.z*.2)/(.10+dot(z,z)),.38,3.1);
   s*=k;
   z=spin(.32+.15*sin(t*.19+j)+.38*hand.x)*z*k;
   float d=length(z)-.343-.032*sin(t*.33+j*2.);
   float f=.086*j+.11*r+.035*t+.06*hand.x;
   vec3 ink=prism(f);
   float rib=hot(22.*d);
   col+=ink*(.82*rib+.17*hot(8.*d))*(1.-.083*j);
   col+=(.45+ink)*hot(230.*d/(1.+.18*min(s,18.)))*.56;
   col+=prism(f+.50)*.43*hot(120.*(abs(d)-.052));
   col+=ink*.19*hot(70.*(z.y+.052*sin(z.x*13.)));
  }
  float flower=cos(petals*(a+v+twist*sin(3.*r-t*.21)));
  float spoke=sq(.5+.5*flower);
  float corona=.195+.046*flower;
  col*=.38+.62*smoothstep(.045,.38,r);
  col+=prism(.66+t*.035)*spoke*1.15*hot(9.*(r-corona));
  col+=vec3(1.5,.93,.43)*hot(165.*(r-corona));
  col+=vec3(.95,.74,.35)*hot(130.*(r-.106));
  col*=smoothstep(.043,.105,r);
  col+=vec3(1.55,1.04,.45)*hot(21.*r);
  return col;
 }`,
 `
 vec3 shade(vec2 p,float t){
  p=spin(seed.x*6.+t*.027)*p;
  vec2 z=p*(1.44+seed.y*1.3);
  float u=t*.21;
  vec3 col=base();
  for(int i=0;i<5;i++){
   float j=float(i),f=1.+j*.76;
   z+=vec2(.64+.48*seed.z,.74+.34*other.z)/f*
       sin(z.yx*f+vec2(u,-u*.74)+vec2(1.5,2.)*cos(z*.91+other.w*6.));
   z=spin(.78+.11*sin(j*.5+t*.1)+hand.y*.17)*z;
   float d=sin(z.x+cos(z.y+u)+z.y*.38);
   col+=prism(.14*j+.025*t)*.28*hot(11.*d);
  }
  float ink=z.x*.32+.18*sin(2.*z.y-u)+.19*sin(z.x*2.41+u);
  float ring=sin(ink*8.);
  float q=.19*ink+.028*t+.18*sin(z.y*.9);
  col+=prism(q)*(.45+.34*sin(ink*3.-z.y));
  col+=prism(q+.23)*.88*hot(3.*ring);
  col+=(.37+prism(q+.13))*1.5*hot(18.*ring);
  col+=prism(q+.63)*.62*hot(4.*sin(ink*23.));
  col*=.72+.28*cos(z.y*2.+u);
  return col;
 }`,
 `
 vec3 shade(vec2 p,float t){
  float a=t*.081;
  vec2 z=spin(seed.x*6.+t*.031)*p*.96;
  vec2 c=vec2(-.742,.152)+vec2(.052*sin(a+other.z*5.),.077*cos(a*1.313))+.128*hand;
  if(seed.y>.5)c=vec2(-.096,.668)+vec2(.059*cos(a),.056*sin(a*.91))+.1*hand;
  float orbit=5.,crossing=5.,count=0.;
  float m=0.;
  vec3 col=base();
  for(int i=0;i<44;i++){
   m=dot(z,z);
   if(m>36.)break;
   orbit=min(orbit,abs(m-(.68+.24*cos(t*.23))));
   crossing=min(crossing,abs(dot(z,vec2(.71,.71))-.165));
   z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+c;
   count++;
  }
  float level=count-log2(max(.12,log2(max(m,1.01))));
  float s=sqrt(max(0.,level+4.));
  float k=.173*s+.02*t;
  col+=prism(k)*(.6+.35*cos(5.*s))*(.26+.74*smoothstep(1.,5.,count));
  col+=prism(.48+k*.6)*1.25*curve(orbit,17.);
  col+=(.29+prism(k+.1))*hot(160.*orbit);
  col+=prism(k-.28)*hot(crossing*67.)*.92;
  col+=prism(k+.19)*hot(sin(4.*level)*7.)*.56;
  return col;
 }`,
 `
 vec3 shade(vec2 p,float t){
  float r=max(.0005,length(p));
  float a=theta(p)+.32*r*sin(1.5*r-t*.26)+.115*t;
  float depth=-log(r)+.18*t;
  float arms=3.+floor(5.*seed.z);
  float turn=(1.1+seed.y*2.)*depth+a*arms;
  vec2 z=vec2(turn/TAU,depth*1.35+.18*cos(turn));
  vec3 col=base();
  for(int i=0;i<3;i++){
    float j=float(i);
    vec2 u=fract(z)-.5;
    float v=length(u*vec2(.89,1.14))-.31;
    float k=j*.122+.14*depth+.084*cos(turn)-t*.037;
    col+=prism(k)*(.52*hot(8.*v)+.86*hot(38.*v));
    col+=prism(k+.49)*.48*hot((abs(v)-.075)*64.);
    col+=(prism(k)+.34)*.69*hot(186.*v);
    z=vec2(z.x*2.+z.y,z.y-z.x)+.128*sin(u.yx*TAU+t*.16);
  }
  col*=.58+.42*sin(4.5*depth+.65*cos(turn));
  col+=prism(depth*.09)*.9*hot(11.*sin(turn*.5));
  return mix(vec3(.95,.48,.95),col,smoothstep(.001,.104,r));
 }`,
 `
 vec3 shade(vec2 p,float t){
  vec3 z=vec3(spin(.065*t)*p,.42+.29*sin(.19*t));
  z.xy*=.68+.34*seed.y;
  z.z+=.18*hand.y;
  vec3 col=base();
  float decay=1.;
  for(int i=0;i<7;i++){
    float j=float(i);
    z=abs(mod(z+1.,2.)-1.);
    float d=dot(z,z);
    float l=length(z.xy);
    float rad=.44+.2*sin(t*.24+other.y*5.+j*.52);
    float rim=l-rad;
    vec3 hue=prism(.14*j+.16*z.z+t*.018);
    col+=decay*hue*(hot(17.*rim)+hot(5.*rim)*.42);
    col+=decay*(.52+hue)*hot(142.*rim);
    col+=decay*prism(.15*j+.55)*.7*hot(54.*(l-rad*.72));
    col+=decay*vec3(2.,1.4,1.)*hot(42.*length(z.xy-rad*.43));
    float scale=(1.39+.24*other.w+.17*hand.x)/max(.105,d);
    z*=scale;
    z.xz=spin(.18*sin(t*.12)+.17*seed.x)*z.xz;
    decay*=.82;
  }
  return col;
 }`,`
 vec3 shade(vec2 p,float t){
  float r=length(p),a=theta(p)+.057*t;
  float n=floor(seed.x*7.)+4.;
  float m=2.+floor(seed.y*4.);
  vec3 col=base()+.072*prism(.22*r);
  for(int j=0;j<3;j++){
   float i=float(j);
   float wave=.16*sin(a*n+.5*t+i*1.5)+.12*cos(m*a-t*.16)+.14*hand.x;
   float v=sin(n*a+i-wave*8.);
   float b=cos(a*m+t*.19+i*.8+hand.y);
   float l=.58+i*.41+.27*v+.21*b+.1*cos(3.*a+.09*t);
   float d=(r-l)/(.125+.074*cos(a*(n+1.)+t*.38));
   float k=i*.18-.06*t+.16*v+.14*r;
   float fine=sin(17.*d);
   float edge=abs(d)-1.;
   col+=prism(k)*(.34+1.34*hot(fine*2.55))*(1.-smoothstep(.81,1.,abs(d)));
   col+=(.32+prism(k+.27))*hot(edge*21.)*1.33;
   col+=prism(k-.11)*.56*hot(edge*3.2);
   col+=prism(k+.2)*hot(33.*(d+.6*sin(a*n+t)));
  }
  col+=prism(.5-r+t*.03)*hot(60.*(r-.19-.06*cos(n*a)*sin(2.*a+.4*t)));
  return col;
 }`
 ];
 return {names,laws,make,restore,vertex,shader:i=>shaders[i]?common+shaders[i]:null}
})();
if(typeof module!=='undefined')module.exports=Fields;
