// Articulated stage duo. Units are stage pixels, with the floor at y = 0.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.StageDuo=api;
})(globalThis,function(){
 const pi=Math.PI,sin=Math.sin,cos=Math.cos;
 const sides=[-1,1];
 const clamp=x=>Math.min(1,Math.max(0,x));
 const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
 const mix=(a,b,t)=>a+(b-a)*t;
 // One cue every two beats. The outside hand traces a slow arc past the
 // hairline while the other rests at the waist, then they trade roles.
 // Angles are measured out from the downward vertical, in degrees.
 const arms=[
  [17, -6,  30,-37], [29, 40,  32,-56],
  [51, 96,  24,-43], [77,194,  13,-15],
  [90,232,  16,-29], [61,193,  30,-52],
  [34,110,  30,-71], [16, 32,  18,-39],
  [19,-28,  24,  4], [34,-57,  49, 52],
  [32,-82,  68,133], [21,-44,  82,205],
  [15,-17,  85,230], [23,-26,  52,184],
  [37,-53,  37, 71], [27,-35,  18, 10]
 ];
 // Periodic cubic B-spline: carry both speed and acceleration through
 // each cue and across the seam without stopping at every pose.
 function angleAt(beat,i){
  const u=beat/2,k=Math.floor(u),t=u-k,v=1-t,n=arms.length;
  const key=j=>arms[(k+j+n)%n][i];
  const degrees=(v**3*key(-1)+(4-6*t*t+3*t**3)*key(0)+
                 (4-6*v*v+3*v**3)*key(1)+t**3*key(2))/6;
  return degrees*pi/180;
 }
 function pose(beats,side,energy=1){
  const b=((beats%32)+32)%32;
  const e=.72+.28*clamp(energy/1.6);
  // Four beats per weight transfer cycle. A small vertical figure eight
  // and delayed ribcage motion keep the head quiet as the hips sway.
  const a=pi*(b-(side>0 ? .24 : 0))/2;
  const breath=sin(.5*a-.8),weight=sin(a);
  const roll=.5-.5*cos(a/4);
  const x=e*((9.5+2*roll)*weight+1.8*breath);
  const y=-154+e*(1.9*cos(2*a-.6)+1.15*breath);
  const hip=.085*e*sin(a+.62);
  const tilt=e*(.074*sin(a-.85)+.03*sin(.5*a));
  const cx=e*(4.5*sin(a-.6)+3.2*sin(.5*a-.98)-1.9*roll*weight);
  const lean=Math.asin((cx-x)/73);
  const chest=[cx,y-73*cos(lean)+.85*sin(2*a-.9)];
  const head=[cx+13*sin(lean)+1.4*sin(a-1.05),chest[1]-38+.6*sin(a-1.2)];
  const legs=[],hands=[];
  for(const s of sides){
   // Only the unweighted foot brushes the floor. Relax the knee on
   // that side and keep the opposite shoe planted throughout the step.
   const free=Math.max(0,-s*weight)**3,step=free*(.65+.35*sin(a*.5+.4));
   const foot=[s*(20-4.5*step),-16-3.4*step*e];
   const top=[x+14*s,y+s*hip*14+3];
   const knee=[mix(top[0],foot[0],.51)+s*(2.5-6*free),
    mix(top[1],foot[1],.52)-4.5*step];
   legs.push({top,knee,foot});
   const start=[cx+23*s,chest[1]+s*tilt*24];
   const i=s<0?0:2,cue=b+(side>0?1.35:0);
   const upper=angleAt(cue,i)+s*.045*sin(a-.45);
   const lower=angleAt(cue-.24,i+1)+s*.065*sin(a-.85);
   const joint=(origin,r,len)=>[origin[0]+s*len*sin(r),origin[1]+len*cos(r)];
   const elbow=joint(start,upper,39);
   const wrist=joint(elbow,lower,35);
   const curl=.13*sin(a-1.3)+.22*sin(.5*a-.9)+.12*sin(lower);
   const angle=-s*(angleAt(cue-.42,i+1)-curl);
   hands.push({start,elbow,wrist,angle});
  }
  const swish=e*(5.5*sin(a-1.45)+2.5*sin(.5*a-1.7));
  const trail=e*(4.3*sin(a-1.28)+2.1*sin(.5*a-.7));
  const nod=-tilt*.55+.085*sin(.5*a-1.1);
  return {x,y,tilt,chest,head,legs,hands,swish,trail,nod};
 }
 // Each portrait and the silk bodice are rigid costume parts.
 // The two free panels below the slit follow the legs independently.
 const textures=typeof Image==='undefined'?[]:['faces','ivory'].map(name=>{
  const image=new Image();
  image.src='/assets/stage-'+name+'.png';
  return image;
 });
 const ready=()=>Promise.all(textures.map(image=>image.decode()));
 const paths=new Map();
 function draw(g,beats,side,energy){
  const [faces,silk]=textures;
  if(!faces?.naturalWidth||!silk?.naturalWidth)return;
  const p=pose(beats,side,energy);
  const {x,y,chest:[cx,cy],head:[hx,hy],legs,hands,tilt,swish,trail,nod}=p;
  const ruby=side<0,metal=ruby?'#ffde9e':'#cbf9ff',stone=ruby?'#ba102e':'#1bbcb5';
  const shadow='#b3746b',skin='#f3c7b7',light='#ffeadd',hair='#201a20';
  const angle=Math.atan2(cx-x,y-cy);
  function at(x,y,r,fn){
   g.save();g.translate(x,y);g.rotate(r);fn();g.restore();
  }
  function path(d,fill,line,width=1){
   if(!paths.has(d))paths.set(d,new Path2D(d));
   const shape=paths.get(d);
   if(fill){g.fillStyle=fill;g.fill(shape);}
   if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(shape);}
  }
  function oval(x,y,w,h,fill,r=0){
   g.beginPath();g.ellipse(x,y,w,h,r,0,2*pi);g.fillStyle=fill;g.fill();
  }
  function shade(left,right,...colors){
   const gradient=g.createLinearGradient(left,0,right,0);
   colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));return gradient;
  }
  function limb(start,end,w,r,fullness){
   const dx=end[0]-start[0],dy=end[1]-start[1],len=Math.hypot(dx,dy);
   at(...start,-Math.atan2(dx,dy),()=>{
    g.beginPath();g.moveTo(-w,0);
    g.bezierCurveTo(-w,-1.2*w,w,-1.2*w,w,0);
    g.bezierCurveTo(w*fullness,len*.32,r*.91,len*.77,r,len);
    g.bezierCurveTo(r,len+r,-r,len+r,-r,len);
    g.bezierCurveTo(-r*.94,len*.71,-w*fullness,len*.28,-w,0);
    g.fillStyle=shade(-w,w,shadow,'#edb7a4',skin,light,'#ffe4d4','#dea294');g.fill();
   });
  }
  function leg({top,knee,foot},s){
   limb(top,knee,14,7.3,1.12);
   limb(knee,foot,7.2,3.9,1.8);
   at(...foot,0,()=>{
    g.scale(s,1);
    path('M-4 -4L4 -4Q7 5 16 10L16 14L7 13L-4 3Z',skin);
    path('M-5 -2L-2 0Q8 13 12 10L16 9Q22 11 21 15H8L-2 6L-3 16H-5Z','#251926',metal,.75);
    path('M-5 -4L5 -5M8 12L12 7',null,'#302131',2.2);
    oval(4,-5,1.35,1.35,metal);
   });
  }
  function upperArm({start,elbow},s){
   limb(start,elbow,7.6,4.8,1.08);
   if(s===-1)at(...start,-Math.atan2(elbow[0]-start[0],elbow[1]-start[1]),()=>{
    path('M-7.2 16Q0 18 7.2 16M-7 19Q0 21 7 19',null,metal,1.5);
    oval(-3,18.5,1.65,2,stone);
   });
  }
  function forearm({elbow,wrist,angle},s){
   limb(elbow,wrist,5,3,1.45);
   at(...wrist,angle,()=>{
    g.scale(s,1);
    path('M-3 -3Q-3 0 -6 5L-6 9L-5 10L-4 6L-3 8L-2 16Q-1 18 0 16L3 12L4 6L3 -3Z',shade(-6,4,shadow,skin,light,skin));
    path('M-1 16L-1 10 M1 15L1.5 10',null,'#c38379',.48);
    path('M-3.7 -3Q0 -2 3.7 -3 M-3.6 -6Q0 -5 3.6 -6',null,metal,1.25);
    oval(2,-3,1.4,1.65,stone);
   });
  }
  function hairBehind(){
   at(hx,hy,-swish*.013,()=>{
    const gloss=shade(-34,34,'#735056','#34252a',hair,'#100f19',hair,'#503c41','#190f1d');
    if(ruby){
     path('M-19 -10Q-32 0 -26 22C-22 33 -43 43 -34 62S-22 91 -36 105Q-20 101 -19 82C-16 102 2 103 8 85Q17 100 31 93C17 76 42 75 31 45Q21 24 21 2Z',gloss);
     path('M-25 16C-22 44 -46 41 -30 73Q-25 87 -31 96 M19 16C20 42 46 62 26 76',null,'#c3848066',1.35);
    }else{
     oval(-11,-16,14,14,gloss);
     path('M-12 -17C-50 -9 -21 26 -38 53Q-52 78 -22 98C-43 65 -7 65 -14 36Q-17 5 7 -6Z',gloss);
     path('M-12 -13C-38 -5 -19 33 -34 52Q-46 71 -31 86',null,'#90707891',1.3);
     path('M-23 -6Q-35 31 -27 52 M15 -6Q29 20 20 35',null,hair,2);
    }
   });
  }
  // Local y=0 is the shoulder line. Anchor the three top edges of the
  // skirt in the same coordinates as the bodice, even at maximum lean.
  const anchor=(u,v)=>[cx+u*cos(angle)-v*sin(angle),cy+u*sin(angle)+v*cos(angle)];
  const left=anchor(-29.4,84),slit=anchor(18.4,94),right=anchor(29.4,84);
  const [back,front]=legs;
  const hemL=back.foot[0]-16+trail*.5,hemR=front.foot[0]+23+trail*.45;
  const floorL=-12+(back.foot[1]+16)*.66, floorR=-14+(front.foot[1]+16)*.83;
  const open=front.foot[0]-13+trail*.32,out=front.foot[0]+12+trail*.32;
  function outerLeft(){
   g.moveTo(...left);
   g.bezierCurveTo(back.knee[0]-14,left[1]+34,hemL+5,-49,hemL,floorL-3);
  }
  function outerRight(){
   g.bezierCurveTo(hemR-2,floorR-33,front.knee[0]+20,right[1]+33,...right);
  }
  function lining(){
   g.beginPath();outerLeft();
   g.quadraticCurveTo(x,-9,hemR,floorR-4);outerRight();g.closePath();
   g.fillStyle=shade(hemL,hemR,'#977b70','#c4a995','#725349','#b79787');g.fill();
  }
  function skirt(){
   // The slit follows the knee through each weight change. Its two hems have
   // independent heights, so the grounded side stays clear of the shoe.
   const knee=front.knee[0],lift=-front.foot[1]-16;
   g.beginPath();outerLeft();
   g.quadraticCurveTo(hemL+8,floorL+2,hemL+18,floorL);
   g.bezierCurveTo(hemL+31,floorL+5,open-13,floorL+2,open,floorL-1);
   g.bezierCurveTo(open-4,-50,knee-15,slit[1]+32,...slit);
   g.lineTo(...anchor(14,71));g.lineTo(...anchor(-25,73));g.closePath();
   g.fillStyle=shade(hemL,open,'#b3927b','#fff8ef','#dac2ae','#fff9f4','#f7ebdd','#cab19b','#fffaf0','#b89880');g.fill();
   g.save();g.clip();
   // Reflect the light along the diagonal fold from the hip to the hem.
   const gleam=g.createLinearGradient(...slit,hemL,floorL);
   for(const [stop,c] of [[0,'#e1caba'],[.18,'#f3e5d8f0'],[.39,'#f8e9dbc0'],[.7,'#eee0d166'],[1,'#ffc9a300']])gleam.addColorStop(stop,c);
   g.fillStyle=gleam;g.fillRect(-130,-200,260,205);
   const end=hemL+24,dx=end-slit[0],dy=floorL-slit[1];
   at(...slit,-Math.atan2(dx,dy),()=>{
    const len=Math.hypot(dx,dy);
    g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(-5,18,-8,len*.66,-28,len);g.lineTo(18,len);
    g.quadraticCurveTo(14,len*.64,0,0);
    g.fillStyle=shade(-23,18,'#dfa57d00','#d7b69733','#bc886330','#fffdf5ab','#fffdf539','#faf7f300');g.fill();
   });
   g.restore();
   g.beginPath();g.moveTo(...slit);
   g.bezierCurveTo(knee+16,slit[1]+29-lift*.32,out-3,floorR-32,out,floorR);
   g.quadraticCurveTo(out+6,floorR+1,hemR,floorR-4);outerRight();
   g.lineTo(...anchor(25,73));g.lineTo(...anchor(10,75));g.closePath();
   g.fillStyle=shade(out-6,hemR,'#c9aa8f','#fffdf8','#e4d0bf','#bda28d');g.fill();
  }
  function bodice(){
   // Continue the diagonal gathering across the top of the free silk panels.
   at(cx,cy,angle,()=>{
    g.save();
    g.clip(new Path2D('M-34 -18H34V79Q20 99 -29 104Q-31 97 -34 79Z'));
    g.drawImage(silk,300,0,400,785,-32.8,-15,65.6,128.74);
    g.restore();
    path('M-28 104Q-2 101 17 93',null,'#b58c6777',.85);
    path('M-27 103Q-2 100 17 93',null,'#fffdf49c',1.2);
    path('M-8.5 -13.5 Q0 -14.7 8.5 -13.5 L5 -9H-5Z',shade(-9,9,'#c9917c',skin,light,skin));
   });
  }
  function shoulders(){
   limb(anchor(0,-8),[hx,hy+13],8.1,6.4,1);
   at(cx,cy,tilt,()=>{
    path('M-30 3C-31 -8 -19 -6 -7 -11L8 -11C17 -7 29 -8 30 1Q19 11 18 25H-18Q-22 11 -30 3',shade(-31,31,'#edbba7',light,skin,light,'#edb7a9'));
    path('M-18 -3L-5 0M18 -3L6 0',null,'#c1827775',.85);
   });
  }
  function face(){
   at(hx,hy,nod,()=>{
    // The centre of each portrait is the bridge of the nose.
    const size=faces.naturalHeight,pivot=ruby?475:469;
    g.drawImage(faces,ruby?0:size,0,size,size,-pivot*.061,-27.6,size*.061,size*.061);
   });
  }
  g.save();g.scale(-side,1);g.lineJoin=g.lineCap='round';
  oval(0,0,62,8,'#10082299');
  hairBehind();
  lining();
  leg(back,-1);leg(front,1);
  shoulders();
  for(const [i,hand] of hands.entries())upperArm(hand,sides[i]);
  skirt();
  bodice();
  for(const [i,hand] of hands.entries())forearm(hand,sides[i]);
  face();
  g.restore();
 }
 return {pose,draw,ready};
});
