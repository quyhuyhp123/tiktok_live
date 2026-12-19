// Original reaction stickers. Draw once at high resolution for the floor,
// reflections, gift close-ups and the control desk.
globalThis.FloorArt=(()=>{
 const cache=new Map(),ink='#251c30',paper='#fffdf7',pink='#ff8692';
 function portrait(style){
  if(cache.has(style))return cache.get(style);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=432;
  const g=canvas.getContext('2d');
  g.scale(3,3);g.translate(72,72);g.lineCap=g.lineJoin='round';
  function paint(p,color,border=0,edge=ink){
   if(color){g.fillStyle=color;g.fill(p);}
   if(border){g.lineWidth=border;g.strokeStyle=edge;g.stroke(p);}
  }
  function oval(x,y,w,h,color,border=0,angle=0){
   const p=new Path2D();p.ellipse(x,y,w,h,angle,0,Math.PI*2);paint(p,color,border);
  }
  const shape=(d,color,border=0,edge)=>paint(new Path2D(d),color,border,edge);
  const stroke=(d,w=3,color=ink)=>shape(d,null,w,color);
  const pair=fn=>{for(const s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore();}};
  function shade(top,bottom){
   const a=g.createLinearGradient(0,-37,0,56);a.addColorStop(0,top);a.addColorStop(1,bottom);return a;
  }
  function blush(){
   pair(()=>{oval(38,23,10,5,'#ff657c88');stroke('M33 25l3 -5 M39 25l3 -5',1.6,'#ffded3');});
  }
  function tear(x,y){
   g.save();g.translate(x,y);shape('M0 -14Q19 11 0 12Q-16 12 0 -14','#61dbff',2);oval(-2,6,3,2,paper);g.restore();
  }
  switch(style){
   case 'shiba':
    shape('M-56 0 Q-62 -68 -41 -52 L-20 -36 Q3 -44 23 -36 Q64 -85 55 2 C76 66 -78 75 -56 0Z',shade('#ffc452','#e47016'),4);
    pair(()=>{shape('M32 -32 Q52 -61 47 -18Z','#a7483d');oval(25,-16,9,4,'#fff2cb',0,-.25);});
    shape('M-55 13 Q-41 28 -14 11 Q-1 3 12 10 Q42 25 56 4 C58 64 -50 69 -55 13','#fff4d9');
    pair(s=>{oval(26,0,14,7,paper,2.6,-.12);oval(26+s*7,0,5,6,ink);stroke('M12 1 Q26 -6 43 -3',4);});
    shape('M-9 11 Q-4 6 8 10 Q12 15 0 20 Q-12 16 -9 11',ink);
    stroke('M0 18 Q3 36 34 18 M1 24 Q-5 30 -15 26',3.6);
    stroke('M24 30l8 -5',2,'#c07852');break;
   case 'cat':
    shape('M-54 -5 Q-61 -74 -38 -51 L-17 -34 Q0 -39 17 -34 Q60 -82 54 -5 C84 77 -82 77 -54 -5Z',shade('#aaa9cd','#f2efff'),4);
    pair(()=>{shape('M27 -29L46 -45L45 -14Z','#ff9eab');stroke('M43 22l24 -4 M43 27l21 6',3);});
    shape('M-12 -34l6 17 6 -16 7 16 6 -17','#686284');
    pair(()=>{oval(26,6,17,15,paper,3);oval(24,8,4,6,ink);stroke('M7 1L44 -2',5);});
    shape('M-5 18L5 18L0 22Z',pink,2);
    stroke('M-13 34Q0 29 13 34',4);tear(49,-27);break;
   case 'melon':
    pair(()=>{oval(42,-32,20,20,ink);oval(42,-32,10,10,'#5f5364');});
    oval(0,2,54,49,shade('#fff','#ede3e5'),4);
    pair(()=>{oval(24,-4,18,23,ink,0,-.45);oval(21,-4,12,10,paper);oval(18,0,7,7,ink);oval(16,-3,2,2,paper);stroke('M11 -28Q19 -35 26 -29',4);});
    oval(0,10,7,4,ink);blush();
    shape('M-51 21 L50 21 Q48 61 0 62 Q-41 61 -51 21Z','#36c777',3);
    shape('M-44 23 L42 23 Q33 53 0 54 Q-32 52 -44 23Z','#ff475f',4,'#ecffbf');
    for(const x of [-29,-15,0,15,29])oval(x,42-Math.abs(x)*.38,2,3,ink,0,x*.02);
    pair(()=>{oval(46,34,12,10,ink);oval(45,31,6,4,'#65586d');});break;
   case 'frog':
    oval(0,13,59,43,shade('#bcfa76','#60c567'),4);
    pair(()=>{oval(26,-18,27,28,'#a8ee6c',3);oval(26,-17,20,21,paper,3);oval(23,-12,10,13,ink);oval(20,-18,4,4,paper);stroke('M7 -43Q17 -33 42 -43',5);});
    shape('M-44 34 Q-4 8 43 33 Q32 47 9 38 Q-2 36 -29 43 Q-44 44 -44 34Z','#ff9474',3);
    stroke('M-35 34Q-2 22 34 34',2.5);pair(()=>{tear(41,14);oval(6,11,2,2,ink);});
    oval(0,-52,13,12,'#ffc934',2);stroke('M-6 -57L0 -52L6 -57M0 -52V-45M-6 -50H6',2);break;
   case 'bunny':
    pair(()=>{oval(24,-35,14,30,paper,3,.39);oval(24,-36,7,22,pink,0,.39);});
    oval(0,14,55,43,shade('#fffefa','#ffe7d9'),4);
    pair(()=>{oval(23,12,16,12,'#c198b7');oval(23,7,15,10,paper,2);oval(23,6,4,6,ink);stroke('M7 4L40 5 M14 -7l20 -5',4);});
    blush();stroke('M-12 29Q-5 25 0 29T13 29',3);
    shape('M-6 30H6V40H-6Z',paper,2);stroke('M0 31V39',1.5);
    shape('M28 -20L50 -37L61 -16L42 -3Z','#fff487',2);
    stroke('M40 -22l7 6M47 -27l7 6',2);break;
   case 'capy':
    pair(()=>oval(39,-21,12,12,'#713e36',3));
    shape('M-52 5Q-50 -35 -13 -33L14 -33Q49 -33 51 9Q60 57 19 56H-19Q-61 56 -52 5Z',shade('#f0b070','#ac6039'),4);
    oval(0,28,32,26,'#804939',3);oval(0,16,15,8,ink);stroke('M0 20V31M-12 34Q0 30 12 34',3);
    pair(()=>{stroke('M13 -1Q25 7 42 -2',4);oval(40,13,8,4,'#f78e77');});
    oval(0,-43,22,17,'#ff9326',3);oval(-9,-48,6,3,'#ffdd6b',0,-.4);
    shape('M0 -57Q8 -70 24 -64Q18 -51 0 -57Z','#46c494',2);break;
   default:throw Error('Unknown sticker '+style);
  }
  // White die-cut edge keeps dark ears and whiskers visible under club lighting.
  const cut=document.createElement('canvas');cut.width=cut.height=432;
  const out=cut.getContext('2d');
  for(let i=0;i<16;i++)out.drawImage(canvas,10*Math.cos(i*Math.PI/8),10*Math.sin(i*Math.PI/8));
  out.globalCompositeOperation='source-in';out.fillStyle=paper;out.fillRect(0,0,432,432);
  out.globalCompositeOperation='source-over';out.drawImage(canvas,0,0);
  cache.set(style,cut);return cut;
 }
 function draw(c,character,phase){
  const {sticker,trim}=character;
  c.save();c.translate(0,-104);c.rotate(.075*Math.sin(phase*.5-.4));
  c.drawImage(portrait(sticker),-72,-72,144,144);
  c.translate(0,58);
  c.strokeStyle=ink;c.lineWidth=3;c.fillStyle=trim;
  const collar=new Path2D('M-23 0Q0 10 23 0L18 11L0 7L-18 11Z');
  c.fill(collar);c.stroke(collar);
  const pin=new Path2D('M0 4L7 10L0 19L-7 10Z');
  c.fillStyle='#fff7ca';c.fill(pin);c.stroke(pin);c.restore();
 }
 return {portrait,draw};
})();
