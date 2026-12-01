// Christmas winter theme for the NEON ROOM bar: 3D falling snow, decorated
// Christmas trees, snowmen, wall garlands and snow drifts. Everything is a pure
// function of time, so the control preview and the OBS/LIVE source stay identical.
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.ChristmasDecor=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 // Placed against the walls and beside the stages, outside the crowd ellipse
 // (x/1000)^2+((z-1040)/1020)^2<=1 and away from the centre dance deck.
 const trees=[
  {id:"tree-back-left",x:-1000,z:-640,size:1.05},
  {id:"tree-back-right",x:1000,z:-640,size:1.05},
  {id:"tree-side-left",x:-1030,z:1500,size:.95},
  {id:"tree-side-right",x:1030,z:1500,size:.95}
 ];
 const snowmen=[
  {id:"snowman-stage-left",x:-800,z:-170,size:1,hat:"top",wave:1},
  {id:"snowman-stage-right",x:800,z:-170,size:1,hat:"santa",wave:-1},
  {id:"snowman-floor-left",x:-975,z:420,size:.9,hat:"santa",wave:-1},
  {id:"snowman-floor-right",x:975,z:420,size:.9,hat:"top",wave:1}
 ];
 const TREE_HEIGHT=500,SNOWMAN_HEIGHT=335,ROOM_HEIGHT=1900;
 const BULBS=["#ff3b4e","#ffd34a","#4fc3ff","#ff7ad9","#6dff8a","#fff4d6"];
 const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
 const footprint=d=>d.radius??(d.hat?75:150)*d.size;
 const project=(point,pose)=>globalThis.ClubCamera.project(point,pose);

 // ---------- small canvas helpers ----------
 const glowCache=new Map();
 function glow(c,x,y,r,color){
  if(r<=0)return;
  let sprite=glowCache.get(color);
  if(!sprite){
   sprite=document.createElement("canvas");sprite.width=sprite.height=64;
   const g=sprite.getContext("2d"),grad=g.createRadialGradient(32,32,0,32,32,32);
   grad.addColorStop(0,color);grad.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=grad;g.fillRect(0,0,64,64);
   glowCache.set(color,sprite);
  }
  c.drawImage(sprite,x-r,y-r,r*2,r*2);
 }
 function oval(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();}
 function star(c,x,y,outer,inner,points=5,rotation=-Math.PI/2){c.beginPath();for(let i=0;i<points*2;i++){const r=i%2?inner:outer,a=rotation+i*Math.PI/points;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();}
 let sprites=null,bakedTree=null;
 const TREE_BULBS=TIERS_DATA=>TIERS_DATA.flatMap(([w,b,top],tier)=>{
  const m=7,list=[];
  for(let k=0;k<=m;k++){const f=k/m;list.push({x:-w*.82+f*w*1.64,y:-b-22-(top-b)*.12+Math.sin(Math.PI*f)*13,tier,k,color:BULBS[(k+tier*2)%BULBS.length]});}
  return list;
 });
 function snowSprites(){
  if(sprites)return sprites;
  const make=draw=>{const s=document.createElement("canvas");s.width=s.height=64;draw(s.getContext("2d"));return s;};
  sprites={
   dot:make(g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,"rgba(255,255,255,1)");r.addColorStop(.32,"rgba(245,251,255,.85)");r.addColorStop(.6,"rgba(220,238,255,.25)");r.addColorStop(1,"rgba(220,238,255,0)");g.fillStyle=r;g.fillRect(0,0,64,64);}),
   crystal:make(g=>{
    g.translate(32,32);g.strokeStyle="#ffffff";g.lineCap="round";g.shadowColor="#bfe6ff";g.shadowBlur=6;g.lineWidth=3;
    for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-25);
     for(const d of [10,17]){g.moveTo(0,-d);g.lineTo(-6,-d-6);g.moveTo(0,-d);g.lineTo(6,-d-6);}g.stroke();g.restore();}
    const r=g.createRadialGradient(0,0,0,0,0,8);r.addColorStop(0,"#ffffff");r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.beginPath();g.arc(0,0,8,0,Math.PI*2);g.fill();
   })
  };
  return sprites;
 }

 // ---------- Christmas tree ----------
 const TIERS=[[150,62,225],[128,142,290],[104,216,352],[80,286,412],[56,350,470]]; // [half width, bottom, apex]
 const BULB_POINTS=TREE_BULBS(TIERS);
 function giftBox(c,x,w,h,body,ribbon){
  c.fillStyle=body;c.fillRect(x,-h,w,h);
  c.fillStyle="rgba(255,255,255,.18)";c.fillRect(x,-h,w,h*.22);c.fillStyle="rgba(0,0,0,.22)";c.fillRect(x+w*.72,-h,w*.28,h);
  c.fillStyle=ribbon;c.fillRect(x+w*.43,-h,w*.14,h);c.fillRect(x,-h*.62,w,h*.13);
  c.strokeStyle=ribbon;c.lineWidth=3.2;
  for(const side of [-1,1]){c.beginPath();c.ellipse(x+w/2+side*8,-h-6,9,5.5,side*.5,0,Math.PI*2);c.stroke();}
  oval(c,x+w/2,-h-3,3.5,3.5,ribbon);
 }
 function treeSprite(){
  if(bakedTree)return bakedTree;
  const canvas=document.createElement("canvas");canvas.width=380;canvas.height=560;
  const c=canvas.getContext("2d");c.translate(190,520);
  const mound=c.createRadialGradient(-30,-14,4,0,0,165);mound.addColorStop(0,"#ffffff");mound.addColorStop(.7,"#e3f0fb");mound.addColorStop(1,"rgba(170,200,230,0)");oval(c,0,-4,168,34,mound);
  const bark=c.createLinearGradient(-18,0,18,0);bark.addColorStop(0,"#3b2414");bark.addColorStop(.5,"#6d4325");bark.addColorStop(1,"#2e1b0e");c.fillStyle=bark;c.fillRect(-17,-74,34,66);
  TIERS.forEach(([w,b,top],tier)=>{
   const leaf=c.createLinearGradient(-w,0,w,0);leaf.addColorStop(0,"#0b301c");leaf.addColorStop(.38,"#1b6b3d");leaf.addColorStop(.55,"#2a8f51");leaf.addColorStop(1,"#0a2a18");
   const n=5;
   c.beginPath();c.moveTo(0,-top);c.quadraticCurveTo(w*.32,-(top+b)/2+8,w,-b);
   for(let k=0;k<n;k++){const x0=w-2*w*k/n,x1=w-2*w*(k+1)/n;c.quadraticCurveTo((x0+x1)/2,-b+16,x1,-b);}
   c.quadraticCurveTo(-w*.32,-(top+b)/2+8,0,-top);c.fillStyle=leaf;c.fill();
   c.strokeStyle="rgba(4,24,12,.45)";c.lineWidth=2;c.beginPath();
   for(let k=0;k<7;k++){const f=(k+.5)/7,x=-w*.85+f*w*1.7;c.moveTo(x*.35,-top+(top-b)*.35);c.lineTo(x,-b-6);}c.stroke();
   c.strokeStyle="#f4fbff";c.lineCap="round";c.lineWidth=7;c.beginPath();c.moveTo(w,-b-2);
   for(let k=0;k<n;k++){const x0=w-2*w*k/n,x1=w-2*w*(k+1)/n;c.quadraticCurveTo((x0+x1)/2,-b+12,x1,-b-2);}c.stroke();
   c.strokeStyle="rgba(160,200,235,.55)";c.lineWidth=2.5;c.beginPath();c.moveTo(w,-b+3);
   for(let k=0;k<n;k++){const x0=w-2*w*k/n,x1=w-2*w*(k+1)/n;c.quadraticCurveTo((x0+x1)/2,-b+17,x1,-b+3);}c.stroke();
   for(let k=0;k<3;k++){const r=hash(tier*13+k+1.7),x=(r-.5)*w*1.1,y=-b-(top-b)*(.25+.4*hash(tier*7+k));oval(c,x,y,9+5*r,4.5,"rgba(248,252,255,.92)");}
   const m=7;c.strokeStyle="rgba(255,214,120,.65)";c.lineWidth=1.6;c.beginPath();
   for(let k=0;k<=m;k++){const f=k/m,x=-w*.82+f*w*1.64,y=-b-22-(top-b)*.12+Math.sin(Math.PI*f)*13;if(k)c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();
   for(let k=0;k<2+(tier<3?1:0);k++){
    const r=hash(tier*31+k*5+2.3),x=(r-.5)*w*1.2,y=-b-14-(top-b)*.28*hash(k*3+tier),color=["#e2233a","#ffcf4a","#8fd3ff","#c04dff"][(k+tier)%4];
    const ball=c.createRadialGradient(x-2.5,y-2.5,.5,x,y,8);ball.addColorStop(0,"#ffffff");ball.addColorStop(.35,color);ball.addColorStop(1,"#1a0a10");oval(c,x,y,7.5,7.5,ball);
   }
  });
  giftBox(c,-128,62,46,"#d8233b","#ffd34a");giftBox(c,52,72,56,"#2463d8","#e8f4ff");giftBox(c,-46,48,34,"#1f9a53","#ff3b4e");
  bakedTree=canvas;return bakedTree;
 }
 function drawTree(c,pose,t,beats,d){
  const p=project([d.x,0,d.z],pose);if(p.depth<100)return;
  const s=p.scale*d.size;
  if(p.x+190*s<-40||p.x-190*s>760||p.y-560*s>1320||p.y+50*s<-40)return;
  const pulse=Math.pow(1-(beats%1),3);
  c.save();c.translate(p.x,p.y);c.scale(s,s);
  // Warm light pool and pre-baked tree body + gifts.
  c.save();c.globalCompositeOperation="screen";c.scale(1,.32);glow(c,0,0,260,"rgba(255,190,110,.32)");c.restore();
  c.drawImage(treeSprite(),-190,-520);
  // Twinkling bulb garlands chasing with the beat.
  c.save();c.globalCompositeOperation="screen";
  const step=Math.floor(beats*2);
  for(const b of BULB_POINTS){
   const chase=(step+b.k+b.tier)%4===0?1:0,on=.35+.65*Math.max(0,Math.sin(t*2.7+b.k*1.9+b.tier*1.3+d.x*.003))**2;
   glow(c,b.x,b.y,10+9*on+8*chase*pulse,b.color+"bb");
  }
  c.restore();
  for(const b of BULB_POINTS){oval(c,b.x,b.y,3.4,3.4,b.color);oval(c,b.x-1,b.y-1,1.2,1.2,"rgba(255,255,255,.9)");}
  // Shining star on top, pulsing on every beat.
  const sy=-TREE_HEIGHT+8;c.save();c.globalCompositeOperation="screen";glow(c,0,sy,58+pulse*34,"rgba(255,236,150,.85)");c.restore();
  c.save();c.translate(0,sy);c.rotate(Math.sin(t*.9+d.x)*.12);
  star(c,0,0,28,12);c.fillStyle="#ffd954";c.fill();c.strokeStyle="#fff5bd";c.lineWidth=2;c.stroke();c.restore();
  c.restore();
 }

 // ---------- Snowman ----------
 function snowball(c,x,y,r,rim){
  const g=c.createRadialGradient(x-r*.38,y-r*.42,r*.08,x,y,r);g.addColorStop(0,"#ffffff");g.addColorStop(.62,"#e9f3fc");g.addColorStop(1,"#9fb9d8");oval(c,x,y,r,r,g);
  c.save();c.globalCompositeOperation="screen";c.strokeStyle=rim+"55";c.lineWidth=3;c.beginPath();c.arc(x,y,r-1.5,-.2,Math.PI*.55);c.stroke();c.restore();
 }
 function stickArm(c,x,y,side,angle){
  c.save();c.translate(x,y);c.rotate(angle*side);c.strokeStyle="#5a3a22";c.lineCap="round";c.lineWidth=5;
  c.beginPath();c.moveTo(0,0);c.lineTo(side*70,-38);c.moveTo(side*48,-26);c.lineTo(side*58,-50);c.moveTo(side*62,-34);c.lineTo(side*82,-30);c.stroke();c.restore();
 }
 function drawSnowman(c,pose,t,beats,d,colors){
  const p=project([d.x,0,d.z],pose);if(p.depth<100)return;
  const s=p.scale*d.size;
  if(p.x+130*s<-40||p.x-130*s>760||p.y-380*s>1320||p.y+40*s<-40)return;
  const beat=beats%1,bounce=5*Math.pow(1-beat,3),sway=.045*Math.sin(beats*Math.PI),rim=colors[(d.x>0?1:0)]||"#8fe9ff";
  c.save();c.translate(p.x,p.y);c.scale(s,s);
  c.save();c.globalCompositeOperation="screen";c.scale(1,.3);glow(c,0,0,170,rim+"40");c.restore();
  const mound=c.createRadialGradient(-20,-8,3,0,0,110);mound.addColorStop(0,"#ffffff");mound.addColorStop(.72,"#e1eef9");mound.addColorStop(1,"rgba(170,200,230,0)");oval(c,0,-4,112,26,mound);
  c.rotate(sway);c.translate(0,-bounce*.4);
  // Arms behind the body; one waves hello on the beat.
  const wave=-.35+.45*Math.sin(beats*Math.PI);
  stickArm(c,-38,-172,-1,d.wave<0?wave:.1);stickArm(c,38,-172,1,d.wave>0?wave:.1);
  snowball(c,0,-64,66,rim);snowball(c,0,-164,49,rim);c.translate(0,-bounce*.6);snowball(c,0,-244,36,rim);
  // Coal buttons.
  for(const y of [-186,-164,-142])oval(c,0,y,5,5,"#1b1b24");
  // Face.
  oval(c,-12,-253,4.6,5.2,"#15151d");oval(c,12,-253,4.6,5.2,"#15151d");oval(c,-13.5,-255,1.4,1.4,"#ffffff");oval(c,10.5,-255,1.4,1.4,"#ffffff");
  oval(c,-21,-238,6,3.5,"rgba(255,120,150,.45)");oval(c,21,-238,6,3.5,"rgba(255,120,150,.45)");
  const nose=c.createLinearGradient(0,-244,30,-240);nose.addColorStop(0,"#ff8a1f");nose.addColorStop(1,"#e0560b");
  c.beginPath();c.moveTo(-1,-247);c.lineTo(30,-241);c.lineTo(-1,-236);c.closePath();c.fillStyle=nose;c.fill();
  for(let i=0;i<5;i++){const a=Math.PI*(.22+.14*i);oval(c,Math.cos(a)*15,-246+Math.sin(a)*14,2.3,2.3,"#1b1b24");}
  // Striped scarf with a hanging tail.
  c.fillStyle="#d62839";c.beginPath();c.roundRect(-38,-216,76,15,7);c.fill();
  c.fillStyle="#d62839";c.beginPath();c.moveTo(12,-206);c.lineTo(30,-206);c.lineTo(36,-150);c.lineTo(20,-150);c.closePath();c.fill();
  c.fillStyle="#fff2f2";for(const x of [-24,-6,12])c.fillRect(x,-216,6,15);c.fillRect(24,-186,10,5);c.fillRect(26,-168,10,5);
  c.strokeStyle="#ffe0e0";c.lineWidth=2;c.beginPath();for(let i=0;i<4;i++){c.moveTo(21+i*4.5,-150);c.lineTo(20+i*4.5,-141);}c.stroke();
  // Hat: classic black top hat or a Santa hat.
  if(d.hat==="santa"){
   const tip=Math.sin(t*2+d.x)*4;
   c.fillStyle="#d81e34";c.beginPath();c.moveTo(-34,-268);c.quadraticCurveTo(-8,-340,34+tip,-322);c.quadraticCurveTo(18,-300,34,-268);c.closePath();c.fill();
   c.fillStyle="rgba(0,0,0,.18)";c.beginPath();c.moveTo(10,-270);c.quadraticCurveTo(20,-300,34+tip,-322);c.quadraticCurveTo(26,-296,34,-268);c.closePath();c.fill();
   c.fillStyle="#ffffff";c.beginPath();c.roundRect(-40,-278,80,16,8);c.fill();oval(c,36+tip,-322,10,10,"#ffffff");
  }else{
   oval(c,0,-272,44,8,"#14141c");c.fillStyle="#1d1d27";c.fillRect(-27,-334,54,62);
   c.fillStyle="#c81d33";c.fillRect(-27,-288,54,10);c.fillStyle="rgba(255,255,255,.12)";c.fillRect(-23,-332,8,44);
   c.fillStyle="#2a8f51";c.beginPath();c.ellipse(14,-286,7,4,.5,0,Math.PI*2);c.fill();oval(c,19,-285,3,3,"#ff3b4e");
   oval(c,0,-334,27,5,"#262632");
  }
  c.restore();
 }

 // ---------- Wall garlands and floor snow (drawn with the background) ----------
 function backdrop(c,pose,t,walls,beats,clear){
  const pulse=Math.pow(1-(beats%1),3);
  c.save();
  // Soft snow drifts along the bottom of every visible wall.
  c.globalCompositeOperation="screen";
  for(const wall of walls){
   const steps=clear?10:16;
   for(let i=0;i<=steps;i++){
    const u=i/steps,inset=60,x=wall.a[0]+(wall.b[0]-wall.a[0])*u+wall.normal[0]*inset,z=wall.a[1]+(wall.b[1]-wall.a[1])*u+wall.normal[1]*inset,p=project([x,2,z],pose);
    if(p.depth<100||p.x<-120||p.x>840||p.y<-60||p.y>1340)continue;
    const r=(150+60*hash(i+wall.id*17))*p.scale;
    c.save();c.translate(p.x,p.y);c.scale(1,.3);glow(c,0,0,r,"rgba(230,243,255,.34)");c.restore();
   }
  }
  c.globalCompositeOperation="source-over";
  // Evergreen swags with coloured bulbs high on the walls, plus glowing snowflakes.
  for(const wall of walls){
   const swags=clear?6:8;
   for(let j=0;j<swags;j++){
    const pts=[];
    for(let k=0;k<=10;k++){const u=(j+k/10)/swags,y=1560-120*Math.sin(Math.PI*k/10),x=wall.a[0]+(wall.b[0]-wall.a[0])*u+wall.normal[0]*6,z=wall.a[1]+(wall.b[1]-wall.a[1])*u+wall.normal[1]*6;pts.push(project([x,y,z],pose));}
    if(pts.some(p=>p.depth<100)||pts.every(p=>p.x<-40)||pts.every(p=>p.x>760)||pts.every(p=>p.y<-40)||pts.every(p=>p.y>1320))continue;
    const scale=pts[5].scale;
    c.strokeStyle="#1b5a34";c.lineWidth=Math.max(2,15*scale);c.lineCap="round";c.beginPath();pts.forEach((p,k)=>k?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();
    c.strokeStyle="#2f8a52";c.lineWidth=Math.max(1,6*scale);c.stroke();
    for(let k=1;k<10;k+=2){
     const p=pts[k],color=BULBS[(k+j+wall.id)%BULBS.length],on=.35+.65*Math.max(0,Math.sin(t*2.4+k*1.7+j*2.3+wall.id))**2,chase=(Math.floor(beats*2)+k+j)%3===0?pulse:0;
     c.save();c.globalCompositeOperation="screen";glow(c,p.x,p.y+4*scale,Math.max(3,(18+14*on+12*chase)*scale),color+"aa");c.restore();
     oval(c,p.x,p.y+4*scale,Math.max(1,5*scale),Math.max(1.2,6.5*scale),color);
    }
    // Red bow where two swags meet, and a snowflake ornament hanging below it.
    const knot=pts[0];
    c.fillStyle="#d8233b";for(const side of [-1,1]){c.beginPath();c.ellipse(knot.x+side*10*scale,knot.y,Math.max(1.5,11*scale),Math.max(1,6*scale),side*.4,0,Math.PI*2);c.fill();}
    const flake=snowSprites().crystal,size=Math.max(6,46*scale),swing=Math.sin(t*1.3+j+wall.id)*.25;
    c.strokeStyle="rgba(220,240,255,.5)";c.lineWidth=1;c.beginPath();c.moveTo(knot.x,knot.y);c.lineTo(knot.x,knot.y+70*scale);c.stroke();
    c.save();c.translate(knot.x,knot.y+70*scale+size/2);c.rotate(swing+t*.4);c.globalCompositeOperation="screen";glow(c,0,0,size*.9,"rgba(170,220,255,.35)");c.drawImage(flake,-size/2,-size/2,size,size);c.restore();
   }
  }
  c.restore();
 }

 // ---------- Falling snow (foreground, true 3D depth) ----------
 function snow(c,pose,t,clear){
  const {dot,crystal}=snowSprites(),count=clear?340:520;
  c.save();c.globalCompositeOperation="screen";
  for(let i=0;i<count;i++){
   const r1=hash(i*1.1+1),r2=hash(i*2.3+2),r3=hash(i*3.7+3),r4=hash(i*4.9+4),r5=hash(i*6.1+5),r6=hash(i*7.3+6),r7=hash(i*8.5+7);
   const speed=55+r2*70,y=ROOM_HEIGHT-((t*speed+r3*ROOM_HEIGHT)%ROOM_HEIGHT);
   const x=-1100+r1*2200+Math.sin(t*(.45+r4*.7)+i)*(28+r5*55),z=-880+r6*3150+Math.cos(t*.3+i*.7)*22;
   const p=project([x,y,z],pose);if(p.depth<100)continue;
   const size=Math.min(26,(6+r7*9)*p.scale);if(size<.8||p.x<-30||p.x>750||p.y<-30||p.y>1310)continue;
   let alpha=.6+.4*hash(i*9.7+8);
   if(p.depth<450)alpha*=Math.max(0,(p.depth-100)/350);
   // Fade in at the ceiling and melt away just above the floor.
   alpha*=Math.min(1,(ROOM_HEIGHT-y)/150)*Math.min(1,y/40);
   if(alpha<=.02)continue;
   c.globalAlpha=alpha;
   if(size>6&&r5>.5){c.save();c.translate(p.x,p.y);c.rotate(t*(r4-.5)*1.6+i);c.drawImage(crystal,-size,-size,size*2,size*2);c.restore();}
   else c.drawImage(dot,p.x-size,p.y-size,size*2,size*2);
  }
  c.restore();
 }

 // ---------- Christmas Event Flying Rides (10 / 20 / 50 xu) ----------
 const RIDES={
  1:{coins:10,tier:1,icon:"🧹",name:"Chổi Tuyết",color:"#8fe6ff",accent:"#ffffff",sparkColors:["#b8f0ff","#ffffff","#7ad4ff"],sparkKind:"flake"},
  2:{coins:20,tier:2,icon:"❄️",name:"Thảm Tuyết",color:"#eaf6ff",accent:"#ffd86b",sparkColors:["#ffffff","#cbeeff","#ffe596"],sparkKind:"flake"},
  3:{coins:50,tier:3,icon:"🛷",name:"Xe Tuần Lộc",color:"#ffcf5c",accent:"#ff4d6d",sparkColors:["#ffe27a","#ffffff","#ff8fa3","#ffd046"],sparkKind:"glitter"}
 };
 const rideInfo=tier=>RIDES[tier]||RIDES[3];
 const flakeSprite=()=>snowSprites().crystal;

 function drawMiniSnowman(c,x,y,s,t){
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(Math.sin(t*4)*.06);
  // Stick arms cheering
  c.strokeStyle="#5a3a22";c.lineWidth=3.5;c.lineCap="round";c.beginPath();
  c.moveTo(-14,-34);c.lineTo(-29,-48);c.moveTo(14,-34);c.lineTo(29,-46+Math.sin(t*7)*4);c.stroke();
  // Three snowballs
  for(const [cy,r] of [[-13,18],[-34,13.5],[-52,10]]){
   oval(c,0,cy,r,r,"#d8ecfb");oval(c,-r*.15,cy-r*.12,r*.86,r*.86,"#ffffff");
  }
  // Scarf + face + carrot nose
  c.fillStyle="#d8233b";c.beginPath();c.roundRect(-11,-44,22,5.5,3);c.fill();
  c.fillRect(4,-40,5,13);c.fillStyle="#fff";c.fillRect(-5,-44,3,5.5);c.fillRect(2,-44,3,5.5);
  oval(c,-3.5,-54,1.6,1.8,"#181822");oval(c,3.5,-54,1.6,1.8,"#181822");
  c.fillStyle="#ff7e1a";c.beginPath();c.moveTo(0,-52);c.lineTo(11,-50);c.lineTo(0,-48.5);c.closePath();c.fill();
  // Santa hat
  c.fillStyle="#d81e34";c.beginPath();c.moveTo(-10,-58);c.quadraticCurveTo(-2,-76,12,-70);c.quadraticCurveTo(6,-64,10,-58);c.closePath();c.fill();
  c.fillStyle="#ffffff";c.beginPath();c.roundRect(-12,-61,24,5.5,3);c.fill();oval(c,12,-70,3.6,3.6,"#ffffff");
  c.restore();
 }

 function drawReindeer(c,x,y,s,t,phase,lead){
  const gallop=Math.sin(t*10+phase),frontKick=Math.sin(t*10+phase+.7),backKick=Math.sin(t*10+phase+2.9);
  c.save();c.translate(x,y+Math.sin(t*10+phase)*4);c.scale(s,s);
  // Legs (galloping) with glowing magic hoof-kick light & sparkle bursts!
  const leg=(ox,oy,a1,a2,color,kickPhase)=>{
   const kx=ox+Math.sin(a1)*16,ky=oy+Math.cos(a1)*16,fx=kx+Math.sin(a2)*15,fy=ky+Math.cos(a2)*15;
   c.strokeStyle=color;c.lineWidth=4.5;c.lineCap="round";c.beginPath();c.moveTo(ox,oy);c.lineTo(kx,ky);c.lineTo(fx,fy);c.stroke();
   oval(c,fx,fy,2.8,2.2,"#2a1810");
   // Glowing hoof step pulse + expanding magic ring + trailing sparks on every stride
   const pulse=.48+.52*Math.pow(Math.max(0,Math.sin(t*10+phase+kickPhase)),1.5);
   c.save();c.globalCompositeOperation="screen";
   glow(c,fx,fy,15+15*pulse,"rgba(255,228,120,.95)");
   glow(c,fx-8,fy+2,10+10*pulse,"rgba(155,235,255,.8)");
   // Expanding golden magic ripple under the hoof
   c.strokeStyle=`rgba(255,236,155,${.75*pulse})`;c.lineWidth=1.8;
   c.beginPath();c.ellipse(fx,fy+2,6+7*pulse,2.6+2.8*pulse,0,0,Math.PI*2);c.stroke();
   star(c,fx,fy,6.5*pulse,2.2*pulse,4,t*4.5+kickPhase);c.fillStyle="#fffbe0";c.fill();
   for(let k=1;k<=3;k++){
    const sx=fx-k*8-Math.sin(t*14+k+kickPhase)*2,sy=fy+k*1.6+Math.cos(t*12+k)*2;
    c.globalAlpha=(.9-k*.22)*pulse;
    oval(c,sx,sy,2.6-k*.4,2.6-k*.4,k%2?"#fff7c2":"#a8ecff");
   }
   c.restore();
  };
  leg(-16,6,-.45+backKick*.65,-.9+backKick*.5,"#6d4224",2.9);
  leg(15,4,.55+frontKick*.65,.15+frontKick*.5,"#6d4224",.7);
  // Sculpted royal torso & tail
  c.fillStyle="#9b6036";c.beginPath();c.ellipse(0,0,27,13,-.06,0,Math.PI*2);c.fill();
  c.fillStyle="#e7cfa8";c.beginPath();c.ellipse(2,5.5,18,5.5,-.06,0,Math.PI*2);c.fill();
  c.fillStyle="#fff3df";c.beginPath();c.ellipse(-27,-4,5.5,3.2,-.5,0,Math.PI*2);c.fill();
  // Royal crimson & gold embroidered saddle blanket on reindeer back
  c.fillStyle="#c9182e";c.beginPath();c.moveTo(-14,-11);c.quadraticCurveTo(0,-14,12,-9);c.lineTo(9,3);c.quadraticCurveTo(-2,6,-15,1);c.closePath();c.fill();
  c.strokeStyle="#ffd954";c.lineWidth=2;c.stroke();
  oval(c,-2,-4,2.4,2.4,"#fff2a6");
  // Near legs
  leg(-13,7,-.25-backKick*.6,-.75-backKick*.5,"#a36538",0);
  leg(18,5,.75-frontKick*.6,.3-frontKick*.5,"#a36538",2.1);
  // Neck & head
  c.fillStyle="#9b6036";c.beginPath();c.moveTo(14,-4);c.quadraticCurveTo(25,-16,28,-24);c.lineTo(36,-20);c.quadraticCurveTo(32,-6,22,4);c.closePath();c.fill();
  c.fillStyle="#ae6f40";c.beginPath();c.ellipse(35,-24,11.5,7.2,.18,0,Math.PI*2);c.fill();
  c.fillStyle="#e7cfa8";c.beginPath();c.ellipse(42,-22,5.5,4,.15,0,Math.PI*2);c.fill();
  // Ear & luminous golden antlers
  c.fillStyle="#8a522c";c.beginPath();c.ellipse(27,-29,5,2.5,-.6,0,Math.PI*2);c.fill();
  c.save();c.strokeStyle="#ffd966";c.lineWidth=3.2;c.lineCap="round";c.beginPath();
  c.moveTo(30,-29);c.lineTo(24,-45);c.lineTo(15,-52);c.moveTo(26,-39);c.lineTo(34,-48);c.moveTo(24,-45);c.lineTo(27,-54);c.stroke();
  c.strokeStyle="#fff7cc";c.lineWidth=1.3;c.stroke();
  c.globalCompositeOperation="screen";glow(c,24,-48,14,"rgba(255,226,120,.65)");c.restore();
  // Eye + Rudolph blazing ruby star-nose on lead reindeer
  oval(c,36,-25.5,1.8,1.8,"#181210");oval(c,36.6,-26,.6,.6,"#ffffff");
  if(lead){
   c.save();c.globalCompositeOperation="screen";
   glow(c,48,-22,26,"rgba(255,55,75,.95)");
   star(c,48,-22,9,2.8,4,t*3);c.fillStyle="#ffe5e8";c.fill();c.restore();
   oval(c,47.5,-22,3.8,3.4,"#ff2440");oval(c,46.6,-23,1.3,1.1,"#ffffff");
  }else oval(c,46.5,-22,2.5,2.2,"#2a1810");
  // Festive red collar & golden bells
  c.strokeStyle="#d81e34";c.lineWidth=4.8;c.beginPath();c.moveTo(15,-2);c.lineTo(28,-13);c.stroke();
  for(const [bx,by] of [[18,-4],[22.5,-8],[26.5,-11.5]])oval(c,bx,by,2.8,2.8,"#ffe066");
  c.restore();
 }

 function drawBroom(c,t){
  c.save();
  // Frosty glow under broom
  c.save();c.globalCompositeOperation="screen";glow(c,0,2,88,"rgba(140,230,255,.35)");c.restore();
  // Sweeping golden-straw bristles at the rear (-118 .. -48)
  c.fillStyle="#c98b32";
  c.beginPath();c.moveTo(-48,-4);c.quadraticCurveTo(-82,-22,-118,-14);c.lineTo(-110,-4);c.lineTo(-120,2);c.lineTo(-111,9);c.lineTo(-117,17);c.quadraticCurveTo(-80,22,-48,6);c.closePath();c.fill();
  c.strokeStyle="#f2ca68";c.lineWidth=1.8;c.beginPath();
  for(let i=-3;i<=3;i++){c.moveTo(-50,i*1.5);c.quadraticCurveTo(-82,i*4.2,-113,i*4.8);}c.stroke();
  // Festive red & gold binding collar
  c.fillStyle="#d81e34";c.beginPath();c.roundRect(-55,-9,12,19,4);c.fill();
  c.fillStyle="#ffd447";c.fillRect(-52,-9,3,19);
  // Curved polished wooden handle (-45 .. +106)
  c.lineCap="round";c.strokeStyle="#4d2912";c.lineWidth=12;c.beginPath();c.moveTo(-45,1);c.quadraticCurveTo(25,-5,104,-2);c.stroke();
  c.strokeStyle="#8b4e24";c.lineWidth=8;c.stroke();
  c.strokeStyle="#c58148";c.lineWidth=2.5;c.beginPath();c.moveTo(-42,-2);c.quadraticCurveTo(25,-8,101,-4);c.stroke();
  // Candy-cane ribbon & jingle bell near the front tip
  c.strokeStyle="#e5283d";c.lineWidth=3.2;c.beginPath();
  for(let x=52;x<=82;x+=12){c.moveTo(x,-6);c.lineTo(x+7,4);}c.stroke();
  const swing=Math.sin(t*7)*2;
  c.fillStyle="#ffd954";oval(c,88+swing,9,5.5,5.5,"#ffd954");oval(c,86.5+swing,7.5,1.6,1.6,"#fffbe0");
  c.restore();
 }

 function drawCarpet(c,t){
  const wave=Math.sin(t*5.5)*5.5,wave2=Math.cos(t*5.5)*4,curl=Math.sin(t*5.5+.6)*4;
  c.save();
  // Soft frosty glow beneath the larger white carpet
  c.save();c.globalCompositeOperation="screen";c.scale(1,.36);glow(c,0,34,205,"rgba(200,238,255,.58)");c.restore();
  // Main larger white magic carpet body with a graceful curled-up front corner catching the wind!
  const frontTopX=134,frontTopY=-30-curl;
  const frontBotX=118,frontBotY=10-wave*.6;
  const backTopX=-122,backTopY=-8+wave;
  const backBotX=-136,backBotY=20+wave;
  c.beginPath();
  c.moveTo(backTopX,backTopY);
  c.quadraticCurveTo(-40,-24-wave2,34,-20+wave2);
  // Front-top corner sweeps gracefully upward in flight
  c.bezierCurveTo(82,-18,112,-14,frontTopX,frontTopY);
  c.quadraticCurveTo(132,-4-curl*.5,frontBotX,frontBotY);
  c.quadraticCurveTo(38,28+wave2,-42,26-wave2);
  c.quadraticCurveTo(-92,24,backBotX,backBotY);
  c.closePath();
  const grad=c.createLinearGradient(-130,-24,132,24);
  grad.addColorStop(0,"#e4f3ff");grad.addColorStop(.42,"#ffffff");grad.addColorStop(.76,"#f2f9ff");grad.addColorStop(1,"#cde7fc");
  c.fillStyle=grad;c.fill();
  // Subtle underside fold shadow near the curled-up front corner for 3D depth
  c.save();c.beginPath();
  c.moveTo(92,-12);c.quadraticCurveTo(116,-14,frontTopX,frontTopY);c.quadraticCurveTo(126,-6,112,2);c.closePath();
  c.fillStyle="rgba(165,205,240,.35)";c.fill();c.restore();
  // Gold & ice-blue embroidered trim following the flying curve
  c.strokeStyle="#ffd75e";c.lineWidth=3.6;c.stroke();
  c.strokeStyle="#88d8ff";c.lineWidth=1.6;c.beginPath();
  c.moveTo(-108,-3+wave*.7);c.quadraticCurveTo(0,-14,84,-10);c.quadraticCurveTo(110,-9,124,-22-curl*.8);
  c.moveTo(-114,14+wave*.7);c.quadraticCurveTo(0,20,104,6-wave*.5);c.stroke();
  // Center snowflake emblem on carpet
  const flake=flakeSprite();c.save();c.globalAlpha=.45;c.drawImage(flake,-18,-9,36,24);c.restore();
  // Fluttering golden tassels at all 4 corners (front-top tassel streams back from the upturned tip)
  for(const [tx,ty,dx,dy] of [[backBotX,backBotY,-14,9],[backTopX,backTopY,-13,7],[frontBotX,frontBotY,-12,10],[frontTopX,frontTopY,-15,-5]]){
   const flap=Math.sin(t*9.5+tx)*.35;
   c.strokeStyle="#ffd24c";c.lineWidth=2.8;c.beginPath();c.moveTo(tx,ty);c.lineTo(tx+dx,ty+dy+flap*7);c.stroke();
   oval(c,tx+dx,ty+dy+flap*7,3.4,3.4,"#ffe68a");
  }
  // Mini snowman on the rear & 1 wrapped Christmas gift box toward the front of the white carpet
  drawMiniSnowman(c,-72,4+wave*.5,.96,t);
  c.save();c.translate(52,5-wave*.4);giftBox(c,0,38,31,"#d8233b","#ffd34a");c.restore();
  c.restore();
 }

 function drawSleighBack(c,t,externalTeam=false){
  c.save();c.scale(1.34,1.34);
  // Grand golden-aurora aura underneath the luxury sleigh
  c.save();c.globalCompositeOperation="screen";c.scale(1,.42);glow(c,10,32,230,"rgba(255,214,96,.6)");c.restore();
  if(!externalTeam){
   // Fallback static team when drawn without path-leading positions
   drawReindeer(c,156,-34,.78,t,2.1,false);
   drawReindeer(c,216,-18,.88,t,0,true);
  }
  // Twin illuminated golden curled runners underneath
  c.strokeStyle="#b87810";c.lineWidth=8;c.lineCap="round";c.beginPath();
  c.moveTo(-108,24);c.lineTo(74,24);c.quadraticCurveTo(108,24,104,-2);c.quadraticCurveTo(100,-12,86,-8);c.stroke();
  c.strokeStyle="#ffe97d";c.lineWidth=3.6;c.stroke();
  // Ornate curved runner struts
  c.strokeStyle="#ffd754";c.lineWidth=3.6;c.beginPath();
  c.moveTo(-74,22);c.quadraticCurveTo(-68,12,-62,6);c.moveTo(-14,22);c.lineTo(-10,8);c.moveTo(42,22);c.quadraticCurveTo(46,12,48,4);c.stroke();
  // High baroque crimson velvet backrest & dark interior
  c.fillStyle="#6b0a17";c.beginPath();
  c.moveTo(-106,-36);c.quadraticCurveTo(-96,12,-64,14);c.lineTo(62,14);c.quadraticCurveTo(84,10,80,-26);c.quadraticCurveTo(70,-36,56,-22);c.lineTo(42,-12);c.lineTo(-44,-14);c.quadraticCurveTo(-76,-48,-106,-36);c.closePath();c.fill();
  c.strokeStyle="#ffd954";c.lineWidth=2.4;c.stroke();
  // Giant red velvet Santa toy sack + peppermint candy canes + overflowing mountain of gifts!
  c.fillStyle="#b81428";c.beginPath();c.ellipse(-80,-18,22,20,-.15,0,Math.PI*2);c.fill();
  c.strokeStyle="#ffd754";c.lineWidth=2.6;c.beginPath();c.moveTo(-92,-30);c.lineTo(-70,-28);c.stroke();
  // Peppermint candy cane peeking out
  c.strokeStyle="#ffffff";c.lineWidth=4.5;c.lineCap="round";c.beginPath();c.moveTo(-90,-22);c.lineTo(-96,-44);c.quadraticCurveTo(-99,-52,-106,-47);c.stroke();
  c.strokeStyle="#e5223b";c.lineWidth=2;c.setLineDash([4,4]);c.stroke();c.setLineDash([]);
  // 6 colorful stacked Christmas gift boxes with ribbons & bows
  c.save();c.translate(-86,0);giftBox(c,0,28,25,"#2463d8","#e8f4ff");c.restore();
  c.save();c.translate(-68,-3);giftBox(c,0,32,32,"#1f9a53","#ffd34a");c.restore();
  c.save();c.translate(-48,-2);giftBox(c,0,26,24,"#9d3be0","#ffe58f");c.restore();
  c.save();c.translate(-78,-24);giftBox(c,0,26,22,"#d8233b","#ffd34a");c.restore();
  c.save();c.translate(-58,-28);giftBox(c,0,24,20,"#ff9a2e","#ffffff");c.restore();
  c.save();c.translate(-68,-44);giftBox(c,0,20,16,"#22b8cf","#fff4b8");c.restore();
  if(!externalTeam){
   c.strokeStyle="rgba(255,228,125,.92)";c.lineWidth=2.1;c.beginPath();
   c.moveTo(64,-18);c.quadraticCurveTo(116,-32,174,-42+Math.sin(t*10+2.1)*3);
   c.moveTo(64,-16);c.quadraticCurveTo(148,-24,236,-28+Math.sin(t*10)*3);
   c.moveTo(64,-13);c.quadraticCurveTo(118,-8,176,-14+Math.sin(t*10+1.05)*3);c.stroke();
   drawReindeer(c,160,-4,.88,t,1.05,false);
  }
  // Warm glowing golden Christmas Lantern hanging from the curved front prow!
  const lx=84,ly=-14+Math.sin(t*5)*1.8;
  c.save();c.globalCompositeOperation="screen";
  glow(c,lx,ly,36,"rgba(255,222,110,.88)");
  glow(c,lx+18,ly+4,26,"rgba(255,244,190,.42)");c.restore();
  c.fillStyle="#2a1a10";c.fillRect(lx-4,ly-9,8,3);c.fillRect(lx-4,ly+5,8,3);
  c.fillStyle="#fff6b8";c.fillRect(lx-3.5,ly-6,7,11);
  c.strokeStyle="#ffd754";c.lineWidth=1.5;c.strokeRect(lx-4,ly-6,8,11);
  c.restore();
 }

 // Path-leading reindeer team: each reindeer samples a point ahead on the 3D flight
 // path so the team banks and turns FIRST around corners before the sleigh follows!
 function drawReindeerTeam(c,pose,posAt,time,ride,worldBlend,prow,layer,t){
  const sleighDepth=prow.depth;
  const specs=[
   {leadMs:420,dy:26,side:-42,scale:1.55,phase:2.1,lead:false},
   {leadMs:460,dy:-8,side:42,scale:1.66,phase:1.05,lead:false},
   {leadMs:660,dy:12,side:0,scale:1.75,phase:0,lead:true}
  ];
  const entries=[];
  for(const sp of specs){
   const ms=Math.min(ride.until-1,time+sp.leadMs),msNext=Math.min(ride.until-1,ms+60);
   const a=posAt(ms),b=posAt(msNext);
   // Perpendicular horizontal offset for the V-formation wing reindeer
   const vx=b.x-a.x,vz=b.z-a.z,hlen=Math.hypot(vx,vz)||1,nx=-vz/hlen,nz=vx/hlen;
   const wx=a.x+nx*sp.side,wy=a.y+sp.dy,wz=a.z+nz*sp.side;
   const p=project([wx,wy,wz],pose),q=project([b.x+nx*sp.side,b.y+sp.dy,b.z+nz*sp.side],pose);
   if(p.depth<100)continue;
   const inLayer=(p.depth>=sleighDepth)===(layer==="back");
   if(!inLayer)continue;
   const facing=q.x>=p.x?1:-1,bank=Math.max(-.28,Math.min(.28,(q.y-p.y)*.038));
   entries.push({sp,p,facing,bank});
  }
  entries.sort((a,b)=>b.p.depth-a.p.depth);
  c.save();c.globalAlpha*=worldBlend??1;
  for(const {sp,p,facing,bank} of entries){
   // Collar anchor in screen space for the longer curved golden rein
   const s=p.scale*sp.scale;
   const collarX=p.x+facing*20*s*Math.cos(bank)-(-7*s)*Math.sin(bank);
   const collarY=p.y+facing*20*s*Math.sin(bank)+(-7*s)*Math.cos(bank)+Math.sin(t*10+sp.phase)*4*s;
   const midX=(prow.x+collarX)/2,midY=(prow.y+collarY)/2+16*Math.min(prow.scale,p.scale);
   // Glowing golden rein with soft outer glow + bright core
   c.save();c.globalCompositeOperation="screen";
   c.strokeStyle="rgba(255,216,105,.38)";c.lineWidth=Math.max(2,5*p.scale);c.beginPath();c.moveTo(prow.x,prow.y);c.quadraticCurveTo(midX,midY,collarX,collarY);c.stroke();
   c.strokeStyle="rgba(255,238,160,.95)";c.lineWidth=Math.max(1.2,2.1*p.scale);c.beginPath();c.moveTo(prow.x,prow.y);c.quadraticCurveTo(midX,midY,collarX,collarY);c.stroke();
   c.restore();
   // Draw the leaping reindeer turning along its own ahead-of-sleigh tangent!
   c.save();c.translate(p.x,p.y);c.rotate(bank);c.scale(s*facing,s);
   drawReindeer(c,0,0,1,t,sp.phase,sp.lead);
   c.restore();
  }
  c.restore();
 }

 function drawSleighFront(c,t){
  c.save();c.scale(1.34,1.34);
  // Royal velvet crimson sleigh side panel with swan-neck prow & tall baroque tail
  const bodyGrad=c.createLinearGradient(-104,-30,78,18);
  bodyGrad.addColorStop(0,"#8f0d1e");bodyGrad.addColorStop(.38,"#e6203b");bodyGrad.addColorStop(.68,"#ff3b56");bodyGrad.addColorStop(1,"#9c0f22");
  c.fillStyle=bodyGrad;c.beginPath();
  c.moveTo(-102,-24);c.quadraticCurveTo(-80,-34,-54,-8);c.quadraticCurveTo(-24,6,22,0);c.quadraticCurveTo(56,-8,78,-24);
  c.quadraticCurveTo(84,12,56,16);c.lineTo(-70,16);c.quadraticCurveTo(-98,14,-102,-24);c.closePath();c.fill();
  // Double royal gold trim & ornate baroque scrollwork
  c.strokeStyle="#ffd954";c.lineWidth=3.4;c.stroke();
  c.strokeStyle="#fff1a8";c.lineWidth=1.9;c.beginPath();
  c.moveTo(-80,5);c.bezierCurveTo(-48,14,-18,2,14,9);c.bezierCurveTo(38,14,56,4,66,-4);c.stroke();
  // Royal golden snowflake crest on the center of the sleigh door
  c.save();c.globalCompositeOperation="screen";
  const flake=flakeSprite();c.globalAlpha=.85;c.drawImage(flake,-20,-4,22,22);c.restore();
  // Thick glowing snow-white plush fur trim along upper rim
  c.strokeStyle="#ffffff";c.lineWidth=6.2;c.lineCap="round";c.beginPath();
  c.moveTo(-100,-25);c.quadraticCurveTo(-78,-34,-52,-9);c.quadraticCurveTo(-24,5,22,-1);c.quadraticCurveTo(56,-9,76,-25);c.stroke();
  // Twinkling fairy-light bulbs draped along the sleigh rim
  const rimPts=[[-92,-24],[-74,-22],[-52,-8],[-26,3],[0,3],[26,-2],[52,-10],[70,-21]];
  c.save();c.globalCompositeOperation="screen";
  rimPts.forEach(([bx,by],i)=>{
   const col=i%2?"#ffe066":"#ff6b8b",on=.45+.55*Math.pow(Math.max(0,Math.sin(t*7+i*1.3)),2);
   glow(c,bx,by+5,7+8*on,col+"cc");
   oval(c,bx,by+5,2.3,2.3,"#ffffff");
  });
  // Shimmering diamond stars floating around the luxury sleigh
  for(let i=0;i<7;i++){
   const sx=-92+i*42+Math.sin(t*3.2+i)*12,sy=-16+Math.cos(t*4.1+i*1.7)*20,shine=Math.max(0,Math.sin(t*6.5+i*1.9))**2;
   glow(c,sx,sy,10+16*shine,"rgba(255,238,145,.9)");
   if(shine>.3){star(c,sx,sy,7.5*shine,2.4*shine,4,t*1.2+i);c.fillStyle="#fffbe8";c.fill();}
  }
  c.restore();
  c.restore();
 }

 function drawRideBase(c,tier,t,externalTeam=false){
  if(tier===1)drawBroom(c,t);
  else if(tier===2)drawCarpet(c,t);
  else drawSleighBack(c,t,externalTeam);
 }

 function drawRideAura(c,tier,t,layer){
  const front=layer==="front",flake=flakeSprite();
  c.save();c.globalCompositeOperation="screen";
  if(tier===1||tier===2){
   // Crystal snowflakes streaming behind the rear of the broom / white carpet (not under the rider's feet)
   const count=tier===1?7:11,baseX=tier===1?-118:-138;
   for(let i=0;i<count;i++){
    const a=t*(tier===1?2.3:1.9)+i*Math.PI*2/count,depth=Math.cos(a);
    if((depth>=0)!==front)continue;
    const drift=(a/(Math.PI*2))%1,x=baseX-drift*85+Math.sin(a*2+i)*18,y=-8+Math.sin(a*1.7+i)*34,sz=(tier===1?13:16)*(1-.25*drift)*(1+.18*depth);
    c.globalAlpha=(1-drift*.65)*(.55+.4*(depth*.5+.5));
    c.save();c.translate(x,y);c.rotate(t*(i%2?1.3:-1.3)+i);c.drawImage(flake,-sz/2,-sz/2,sz,sz);c.restore();
   }
  }else if(front){
   drawSleighFront(c,t);
  }else{
   // Radiant golden & aurora Christmas halo behind the royal reindeer sleigh
   glow(c,18,-26,175,"rgba(255,214,102,.38)");
   glow(c,-90,-10,120,"rgba(155,230,255,.22)");
   for(let i=0;i<7;i++){
    const a=t*1.5+i*.9,x=-85-Math.abs(Math.sin(a))*95,y=-36+Math.cos(a*1.6+i)*36,sz=12+7*Math.sin(t*5.5+i)**2;
    c.globalAlpha=.5+.45*Math.sin(t*4.5+i)**2;
    c.drawImage(flake,x-sz/2,y-sz/2,sz,sz);
   }
  }
  c.restore();
 }

 function objects(){
  return [
   ...trees.map(d=>({id:d.id,kind:"tree",point:[d.x,TREE_HEIGHT*d.size/2,d.z],draw:(c,pose,t,beats)=>drawTree(c,pose,t,beats,d)})),
   ...snowmen.map(d=>({id:d.id,kind:"snowman",point:[d.x,SNOWMAN_HEIGHT*d.size/2,d.z],draw:(c,pose,t,beats,colors=[])=>drawSnowman(c,pose,t,beats,d,colors)}))
  ];
 }
 const marquee=name=>`🎄 MERRY CHRISTMAS  ·  ${name}  ·  HEY ĐỂ VÀO SÀN  ·  `;
 return {trees,snowmen,footprint,objects,backdrop,snow,marquee,rideInfo,flakeSprite,drawRideBase,drawRideAura,drawReindeerTeam};
});
