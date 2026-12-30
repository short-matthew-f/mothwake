'use strict';
const Wings=(()=>{
 const {c,at,pop,path,oval,line,draw,dot,glow,fade,star,gold,ink,cream,aqua,coral,rose,T}=Paint;
 const {sin,cos,PI}=Math;
 function crest(x,y,r,t){
  at(x,y,t*.15,r/40);
  for(let j=0;j<16;j++){
   at(0,0,T*j/16);path('M-2 -18L0 -33 2 -18Z',gold);
   if(j%2===0)dot(0,-36,1.6,cream);pop()
  }
  dot(0,0,19,'#fd984d',gold,2);dot(0,0,12,cream);pop()
 }
 function crescent(x,y,r,t){
  at(x,y,-.22+.12*sin(t),r/35);
  path('M15 -33C-26 -12 -14 24 27 21C-16 60 -65 -20 15 -33Z',cream,gold,1);
  star(12,-3,11,cream);pop()
 }
 function jewel(x,y,r,a){
  at(x,y,a,r/25);path('M0 -29Q25 2 0 23Q-25 2 0 -29Z',ink,gold,2);
  path('M0 -19L7 1 0 14 -7 1Z',aqua);star(0,0,7,cream);pop()
 }
 function wing(t,big){
  // Silk tails and scalloped hind wing.
  path('M14 16C105 35 20 101 119 146Q57 139 54 96Q51 62 18 52Z',fade(40,150,'#12bcae','#4b2179','#ff6396'),ink,5);
  path('M35 42C88 61 28 99 108 142Q54 112 58 82Q62 62 35 42',null,gold,2);
  path('M5 -5Q46 -35 123 7Q151 47 117 60Q112 82 89 79Q74 104 55 85Q25 96 5 26Z',fade(-14,96,'#342049','#421955','#b22873','#fe6867'),ink,6);
  path('M13 14C73 10 118 -11 126 35Q120 48 107 49Q93 73 82 61Q71 85 49 72Q24 73 13 14',fade(0,80,'#162441','#1f948f','#68ffcf'),ink,4);
  path('M16 13Q60 -6 111 23Q97 36 85 35Q82 49 68 43Q59 72 39 55Q29 46 16 13Z',ink,gold,2);
  oval(56,33,23,24,'#a62c68',gold,1.7);
  oval(56,33,19,19,ink,coral,2);
  crescent(56,33,14,t);
  if(big){
   for(let i=0;i<9;i++){const a=1.15-i*.17;star(60+cos(a)*51,38+sin(a)*42,3+1.5*sin(i),cream)}
   for(const [x,y] of [[53,82],[72,78],[95,69],[110,54],[121,44]])dot(x,y,3,cream)
  }
  // Fore wing, outlined cells, eye-spots and silk veins.
  path('M4 4C16 -75 129 -73 182 -120C201 -112 197 -79 185 -59Q190 -40 164 -23Q161 3 138 1Q107 34 63 17Q31 7 4 24Z',fade(-118,22,'#fa4f92','#c52664','#490f43','#2b1037'),ink,7);
  path('M12 -7C35 -61 122 -60 179 -109Q187 -84 173 -65Q173 -48 153 -41Q149 -15 136 -19Q116 12 78 6Q46 -6 16 11Z',fade(-93,12,'#ffe080','#fb6748','#fa2f81'),gold,2.4);
  path('M14 -10Q38 -49 99 -56Q144 -67 174 -97Q159 -58 143 -44Q109 -4 68 -7Q35 -6 14 7Z',ink,ink,2);
  for(let j=0;j<5;j++){
   const a=j/4;
   c.beginPath();c.moveTo(14,-5);c.quadraticCurveTo(60+70*a,-7-49*a,131+42*a,-20-72*a);
   draw(null,ink,3.3)
  }
  path('M18 -7Q72 -58 126 -59Q112 -36 84 -22Q36 -5 18 -7Z',fade(-64,0,'#186e89','#41edce'),gold,2.2);
  if(big){
   for(let i=0;i<10;i++){
    const z=i*.098,x=104+z*78,y=6-83*pow2(z)-12*z;
    dot(x,y,i%3===0?4:2.6,cream,ink,.9)
   }
   for(let i=0;i<8;i++)dot(39+12*i,-32-i*3.7-i*i*.2,1.4,gold);
   jewel(151,-65,14,.77);
   for(let i=0;i<3;i++){
    c.beginPath();c.moveTo(14,2-i*4);c.quadraticCurveTo(38,-3-i*13,60,-4-i*17);draw(null,ink,2)
   }
  }
  at(91,-34,-.34);
  oval(0,0,39,29,'#311335',gold,2.8);
  oval(0,0,33,24,'#bf2b53',coral,1.5);
  if(big)Paint.eye(0,1,29,t,{x:sin(t*.67)*4,y:cos(t*.57)*2},1-.92*pow2(Math.max(0,(cos(t*1.1)-.96)*25)));
  else {dot(0,0,20,cream);dot(0,0,11,ink)}
  pop();
  path('M6 1Q15 -22 44 -23Q29 -8 13 -1Q31 0 49 22Q17 20 6 12Z',gold,ink,2.7);
 }
 const pow2=x=>x*x;
 function moth(x,y,r,t,tilt=0,big=false,rest=false){
  at(x,y,tilt,r/198);
  const f=rest?0:(big?.105: .38)*sin(t*(big?2.25:12));
  for(const side of [-1,1]){
   at(0,0,side*f*.34,side*(.97+f),.98-f*.3);wing(t,big);pop()
  }
  path('M0 -42C-31 -20 -12 48 0 75Q28 3 0 -42Z',ink,gold,2.6);
  for(let i=0;i<6;i++){
   const j=17-i*1.7;
   c.beginPath();c.moveTo(-j,i*11-9);c.quadraticCurveTo(0,i*11+7,j,i*11-9);draw(null,i%2?coral:gold,3)
  }
  for(const side of [-1,1]){
   at(0,0,side*.05*sin(t),side,1);
   path('M0 -26Q5 -65 38 -77Q55 -83 49 -71Q42 -64 42 -73',null,ink,6);
   path('M0 -26Q5 -65 38 -77Q55 -83 49 -71Q42 -64 42 -73',null,gold,2);
   dot(43,-74,3,cream);pop()
  }
  oval(0,-25,12,16,ink,gold,2);star(0,-25,12,cream);
  jewel(0,0,19,0);
  if(big){line(0,75,0,122,gold,1.5);dot(0,89,3,cream);jewel(0,118,14,0)}
  pop()
 }
 function bloom(x,y,r,t,awake){
  at(x,y,t*.13,r/55);
  for(let layer=0;layer<2;layer++){
   for(let j=0;j<12;j++){
    at(0,0,T*j/12+layer*.25,1-layer*.27);
    path('M0 -13Q-20 -35 0 -55Q20 -35 0 -13',layer?coral:rose,ink,2);
    path('M0 -20L0 -48',null,gold,1.5);pop()
   }
  }
  dot(0,0,23,ink,gold,2.5);
  Paint.eye(0,0,19,t,null,awake?1:.08);pop()
 }
 return {moth,crest,crescent,bloom}
})();
