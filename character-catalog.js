(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.CharacterCatalog=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
 // Use the existing slot when replacing a model so saved scores, gifts and wings survive.
 function sticker(id,key,name,alias,tag,style,body,trim,dance){
  return {id,key,name,custom:true,canvas:true,meme:true,sticker:style,aliases:[key,key.replaceAll('-',' '),alias,tag],
   body,limb:body,glove:trim,skin:'#fff2dc',boot:'#252434',trim,dance,headWidth:130,bodyWidth:76,armWidth:11,legWidth:11};
 }
 const characters=[
  {id:0,key:"panda-smirk",name:"Gấu trúc cười đểu"},
  {id:1,key:"panda-laugh",name:"Gấu trúc cười lớn"},
  {id:2,key:"panda-tears",name:"Gấu trúc khóc cười"},
  {id:3,key:"bowl-cut",name:"Đầu nấm"},
  {id:4,key:"panda-vip",name:"Gấu trúc VIP"},
  {id:5,key:"furina",name:"Furina",custom:true,asset:"furina.png",aliases:["furina"],dance:"shoulder-punch",skin:"#f5ddd8",limb:"#dce8f7",glove:"#243a7e",boot:"#273465",trim:"#c6deff",headWidth:124,bodyWidth:76,armWidth:9,legWidth:9},
  sticker(6,'cun-khinh-bi','Cún Khinh Bỉ','shiba','柴犬','shiba','#ff523e','#ffe363','shiba-drop'),
  {id:7,key:"ironman",name:"Iron Man",custom:true,canvas:true,aliases:["ironman","iron man"],skin:"#cc3946",limb:"#b72c3b",glove:"#d34a4f",boot:"#b12b39",trim:"#ffd57c",headWidth:122,bodyWidth:82,armWidth:12,legWidth:12},
  {id:8,key:"hulk",name:"Hulk",custom:true,asset:"hulk.png",aliases:["hulk"],skin:"#90c82f",limb:"#90c82f",glove:"#90c82f",boot:"#90c82f",trim:"#b5e15b",headWidth:132,bodyWidth:98,armWidth:18,legWidth:15},
  sticker(9,'meo-can-loi','Mèo Cạn Lời','meo','无语猫','cat','#664dda','#83ffec','cat-step'),
  {id:10,key:"mitya",name:"Mitya",custom:true,asset:"mitya.png",aliases:["mitya"],skin:"#f3ded7",limb:"#3d3965",glove:"#252b4b",boot:"#26263f",trim:"#b1eee9",headWidth:124,bodyWidth:80,armWidth:9,legWidth:9},
  {id:13,key:"venti",name:"Venti",custom:true,asset:"venti.png",aliases:["venti"],dance:"tipsy",skin:"#f4ded0",limb:"#e8ead6",glove:"#e1e4c8",boot:"#6a5039",trim:"#a6e3be",headWidth:130,bodyWidth:76,armWidth:9,legWidth:9},
  {id:14,key:"nam-xanh",name:"Nấm Xanh",custom:true,canvas:true,meme:true,headFrame:3,aliases:["nam-xanh","nam xanh","namxanh"],dance:"side-groove",body:"#25ad78",skin:"#f8e4d9",limb:"#40bc8c",glove:"#f8e4d9",boot:"#efffff",trim:"#a2ffe4",headWidth:128,bodyWidth:72,armWidth:8,legWidth:9,headphones:true},
  {id:15,key:"nam-hong",name:"Nấm Hồng",custom:true,canvas:true,meme:true,headFrame:3,aliases:["nam-hong","nam hong","namhong"],dance:"cross-step",body:"#ec6c9f",skin:"#f8e4d9",limb:"#f38fb6",glove:"#f8e4d9",boot:"#fff3f8",trim:"#ffcee8",headWidth:126,bodyWidth:72,armWidth:8,legWidth:9,headphones:true},
  {id:16,key:"nam-meme",name:"Nấm Meme",custom:true,canvas:true,meme:true,headFrame:3,aliases:["nam-meme","nam meme","nammeme"],dance:"open-bounce",body:"#252732",skin:"#fffdf8",limb:"#fffdf8",glove:"#fffdf8",boot:"#353540",trim:"#e8e5ff",headWidth:132,bodyWidth:74,armWidth:8,legWidth:9},
  {id:17,key:"gau-dai-ca",name:"Gấu Đại Ca",custom:true,canvas:true,meme:true,headFrame:0,accessory:"shades",outfit:"jacket",aliases:["gau-dai-ca","gau dai ca","dai ca"],dance:"hammer-jump",body:"#242533",skin:"#fffdf8",limb:"#292b39",glove:"#fffdf8",boot:"#ffd375",trim:"#ffce69",headWidth:132,bodyWidth:80,armWidth:10,legWidth:10},
  {id:18,key:"gau-cuoi-dien",name:"Gấu Cười Điên",custom:true,canvas:true,meme:true,headFrame:1,accessory:"cap",outfit:"suspenders",aliases:["gau-cuoi-dien","gau cuoi dien","cuoi dien"],dance:"windmill-stomp",body:"#fff1e6",skin:"#fffdf8",limb:"#fff1e6",glove:"#fffdf8",boot:"#ed658f",trim:"#ff679e",headWidth:134,bodyWidth:76,armWidth:9,legWidth:10},
  {id:19,key:"gau-mit-uot",name:"Gấu Mít Ướt",custom:true,canvas:true,meme:true,headFrame:2,headphones:true,outfit:"tracksuit",aliases:["gau-mit-uot","gau mit uot","mit uot"],dance:"hard-shuffle",body:"#5551be",skin:"#fffdf8",limb:"#7771e0",glove:"#fffdf8",boot:"#d5faff",trim:"#70e5ff",headWidth:130,bodyWidth:76,armWidth:9,legWidth:10},
  {id:20,key:"nam-bao",name:"Nấm Bão",custom:true,canvas:true,meme:true,headFrame:3,accessory:"headband",outfit:"jersey",aliases:["nam-bao","nam bao","nambao"],dance:"power-cross",body:"#d83d54",skin:"#fff1e6",limb:"#e95166",glove:"#fff1e6",boot:"#fff0ce",trim:"#ffdd78",headWidth:132,bodyWidth:78,armWidth:9,legWidth:10},
  // Meme heads recoloured from the same sticker sheet, plus one hand-drawn sly face.
  {id:21,key:"gau-hong",name:"Gấu Hồng Phấn",custom:true,canvas:true,meme:true,headFrame:1,headTint:"#ff5fa8",outfit:"tracksuit",aliases:["gau-hong","gau hong","gauhong"],dance:"pink-party",body:"#ff7eb9",skin:"#fffdf8",limb:"#ff96c8",glove:"#fffdf8",boot:"#fff0f7",trim:"#ffd2e8",headWidth:132,bodyWidth:76,armWidth:9,legWidth:10},
  {id:22,key:"gau-vang",name:"Gấu Vàng Đại Gia",custom:true,canvas:true,meme:true,headFrame:0,headTint:"#e9a91c",accessory:"crown",outfit:"chain",aliases:["gau-vang","gau vang","dai gia"],dance:"boss-roof",body:"#22212b",skin:"#fffdf8",limb:"#2c2b37",glove:"#fffdf8",boot:"#f1c24a",trim:"#ffd66b",headWidth:134,bodyWidth:80,armWidth:10,legWidth:10},
  {id:23,key:"nam-toc-xanh",name:"Nấm Tóc Xanh",custom:true,canvas:true,meme:true,headFrame:3,headTint:"#2f8cff",headphones:true,aliases:["nam-toc-xanh","nam toc xanh","toc xanh"],dance:"sprinkler-mix",body:"#1d4fa8",skin:"#fffdf8",limb:"#2d68d0",glove:"#fffdf8",boot:"#dff0ff",trim:"#7fd2ff",headWidth:130,bodyWidth:76,armWidth:9,legWidth:10},
  {id:24,key:"nam-toc-do",name:"Nấm Tóc Đỏ",custom:true,canvas:true,meme:true,headFrame:3,headTint:"#ff3b3b",accessory:"shades",outfit:"jersey",aliases:["nam-toc-do","nam toc do","toc do"],dance:"disco-fever",body:"#c8263a",skin:"#fff1e6",limb:"#e0384c",glove:"#fff1e6",boot:"#fff3d0",trim:"#ffd36b",headWidth:130,bodyWidth:76,armWidth:9,legWidth:10},
  {id:25,key:"gau-tim",name:"Gấu Tím Mít Ướt",custom:true,canvas:true,meme:true,headFrame:2,headTint:"#8b5cff",outfit:"suspenders",aliases:["gau-tim","gau tim","gautim"],dance:"wave-flow",body:"#efe7ff",skin:"#fffdf8",limb:"#e6dcff",glove:"#fffdf8",boot:"#8b5cff",trim:"#b597ff",headWidth:134,bodyWidth:76,armWidth:9,legWidth:10},
  {id:26,key:"mat-hoat-ke",name:"Mặt Hoạt Kê",custom:true,canvas:true,meme:true,headStyle:"sly",outfit:"jacket",aliases:["mat-hoat-ke","hoat ke","hoatke"],dance:"dab-party",body:"#2a2836",skin:"#ffe9a8",limb:"#353343",glove:"#ffe9a8",boot:"#ffcf4a",trim:"#ffcf4a",headWidth:124,bodyWidth:78,armWidth:10,legWidth:10},
  {id:27,key:"gau-cao-boi",name:"Gấu Cao Bồi",custom:true,canvas:true,meme:true,headFrame:0,headTint:"#8a5a2b",accessory:"cowboy",outfit:"jacket",aliases:["gau-cao-boi","gau cao boi","cao boi"],dance:"horse-ride",body:"#6b4423",skin:"#fffdf8",limb:"#3e5d8a",glove:"#fffdf8",boot:"#8a5a2b",trim:"#e8b86b",headWidth:132,bodyWidth:80,armWidth:10,legWidth:10},
  sticker(28,'gau-hong-drama','Gấu Hóng Drama','hong drama','吃瓜','melon','#148769','#ff708a','melon-wave'),
  sticker(29,'ech-het-tien','Ếch Hết Tiền','ech','穷哭','frog','#282849','#ffca47','frog-jump'),
  sticker(30,'tho-tang-ca','Thỏ Tăng Ca','tang ca','打工兔','bunny','#3f70cb','#ff8fb6','bunny-pop'),
  sticker(31,'capybara-phat-he','Capybara Phật Hệ','capy','佛系','capy','#96432d','#ffc450','capy-rock'),
 ];
 // IDs are persisted. Retired slots 11 and 12 must stay unused.
 const byId=new Map(characters.map(c=>[c.id,c]));
 const definition=id=>byId.get(id)??null;
 const randomId=()=>characters[Math.floor(Math.random()*characters.length)].id;
 const nextId=id=>characters[(characters.findIndex(c=>c.id===id)+1)%characters.length].id;
 const forCommand=command=>characters.find(c=>c.aliases?.includes(command))||null;
 const catalog={characters,count:characters.length,definition,forCommand,randomId,nextId};
 // Keep browser choreography in the existing catalog resource for running servers.
 catalog.motion=(function(characters){
 const pool=[29,17,0,21,30,18,1,22,31,19,2,23,32,20,3,24,33,4,25,5,34,26,6,27,7,28,11,12,13,14,15,16];
 const styles=["Giơ tay theo nhịp","Lắc vai","Đấm tay xen kẽ","Nghiêng người","Xoay tay","Lắc hông","Nhảy dây","Cuộn tay","Đấm ngang vai","Đấm chéo xuống","Lảo đảo","Groove ngang","Bước chéo","Shuffle gót chân","Bật mở tay","Twist người","Đá chân đổi bên","Xoay tay bão + dậm chân","Shuffle bật gối","Đấm chéo lực + lắc hông","Bật nhảy nện tay","Floss lắc hông","Dab đổi bên","Đẩy nóc nhà","Tưới nước","Disco chỉ trời","Cưỡi ngựa","Sóng tay","Bật nhảy dang tay","Giật vai kéo bass","Trượt bước đổi gối","Vẫy tay quạt sóng","Bật chân nện bass","Cuộn tay giật chỏ","Lắc người đẩy tay","Quạt đèn chữ V","Vẫy đèn đổi bên","Xoay đèn vòng tròn","Quét đèn ngang"];
 const lightShow=[35,36,37,38];
 const combos={
  "side-groove":[11,29,31],"cross-step":[12,30,33],"open-bounce":[14,31,32],
  "windmill-stomp":[17,31,34],"hard-shuffle":[18,30,32],"power-cross":[19,33,29],"hammer-jump":[20,32,34],
  "shiba-drop":[29,32,33,30],"cat-step":[30,33,34,31],"melon-wave":[31,29,30,34],
  "frog-jump":[32,30,31,29],"bunny-pop":[33,31,29,32],"capy-rock":[34,33,32,31],
  "pink-party":[21,28,27],"boss-roof":[23,20,25],
  "sprinkler-mix":[24,18,21],"disco-fever":[25,22,17],"wave-flow":[27,14,23],"dab-party":[22,28,24],"horse-ride":[26,19,28]
 };
 function limbs(mode,phase,energy,riding){
  const step=Math.sin(phase),jump=Math.pow(Math.max(0,step),.7),hip=(mode===5?step*14:mode===7?Math.sin(phase*.5)*9:mode===4?step*3:0)*energy;
  let leftArm,rightArm;
  if(riding){leftArm=[[-16,-39],[-40,-50],[-58,-42+step*5]];rightArm=[[16,-39],[39,-48],[57,-43-step*5]];}
  else if(mode===0||mode===2){leftArm=[[-16,-39],[-48,-66-step*10],[-57+step*6,-119-(mode===0?jump*29:Math.max(0,step)*30)]];rightArm=[[16,-39],[48,-66+step*10],[57+step*6,-119-(mode===0?jump*29:Math.max(0,-step)*30)]];}
  else if(mode===1){leftArm=[[-16,-39],[-23+step*17,-37],[-10+step*35,-56]];rightArm=[[16,-39],[27+step*13,-38],[20+step*28,-57]];}
  else if(mode===3){leftArm=[[-16,-39],[-33,-45-step*16],[-39,-67-step*22]];rightArm=[[16,-39],[33,-45+step*16],[39,-67+step*22]];}
  else if(mode===4){leftArm=[[-16,-39],[-33+Math.cos(phase)*18,-55+step*25],[-42+Math.cos(phase)*36,-62+step*53]];rightArm=[[16,-39],[33+Math.cos(phase+Math.PI)*18,-55-step*25],[42+Math.cos(phase+Math.PI)*36,-62-step*53]];}
  else if(mode===5){leftArm=[[-16,-39],[-35,-34-step*8],[-52,-53-step*18]];rightArm=[[16,-39],[35,-34+step*8],[52,-53+step*18]];}
  else if(mode===6){leftArm=[[-16,-39],[-31,-37],[-45,-49+step*9]];rightArm=[[16,-39],[31,-37],[45,-49+step*9]];}
  else{const roll=phase*.5,rx=Math.sin(roll)*18,ry=Math.cos(roll)*9;leftArm=[[-16,-39],[-35,-39+Math.sin(roll)*5],[rx,-34+ry]];rightArm=[[16,-39],[35,-39-Math.sin(roll)*5],[-rx,-34-ry]];}
  const legs=riding?[[[-9,-20],[-18,-11],[-24,-5]],[[9,-20],[18,-11],[26,-5]]]:mode===6?[[[-9,-20],[-12,-8],[-13,-2]],[[9,-20],[12,-8],[13,-2]]]:[[[-9+hip,-20],[-16+hip*.8+step*10,-9],[-24+step*16,-3-Math.max(0,step)*13]],[[9+hip,-20],[16+hip*.8-step*10,-9],[24-step*16,-3-Math.max(0,-step)*13]]];
  return {mode,phase,step,energy,hip,leftArm,rightArm,legs,bounce:riding?0:mode===6?-Math.abs(step)*27*energy:-jump*(mode===0?19:mode===5||mode===7?4:11)*energy,sway:riding?0:Math.sin(phase*.5)*(mode===1?15:mode===5||mode===7?2:6)*energy,tilt:riding?step*.025:step*(mode===3?.22:mode===5||mode===7?.035:.12)*energy,turn:0};
 }
 // The shoulders hit on the downbeat. Wrists follow through as weight
 // transfers to the planted leg. The other foot is free to kick or slide.
 function clubStep(p,mode){
  const a=p.phase/2,rock=Math.cos(a),sweep=Math.sin(a),hit=Math.pow(.5+.5*Math.cos(2*a),3);
  const lift=Math.sin(a)**2,e=Math.min(1.55,p.energy);
  p.hip=rock*(mode===34?13:8)*e;
  p.sway=rock*6*e;
  p.tilt=-(rock*.085+Math.sin(a-.6)*.055)*e;
  p.turn=.42*sweep;
  p.bounce=-lift*(mode===32?23:6)*e;
  p.legs=[-1,1].map(side=>{
   const free=Math.max(0,-side*sweep)**2;
   const kick=mode===30?free:0,wide=mode===32?lift:0;
   return [[side*10+p.hip,-21],[side*(20+hit*7+wide*9)+p.hip*.55,-12-free*15],
    [side*(28+wide*18-kick*36)+rock*6,-4-free*(mode===30?22:11)]];
  });
  function arm(side){
   const shoulder=[side*19,-42-side*rock*6],up=(1+side*rock)/2;
   const bend=(x,y,wx,wy)=>[shoulder,[x*side,y],[wx*side,wy]];
   switch(mode){
    case 29:return bend(45,-37-up*33,55+up*12,-26-up*(73+hit*30));
    case 30:return bend(39,-42+side*sweep*13,45-side*sweep*22,-45+side*sweep*29);
    case 31:{
     const wave=Math.sin(a+side*.85);
     return bend(48,-57+wave*23,77-hit*6,-75+Math.sin(a+side*1.62)*38);
    }
    case 32:return bend(43+lift*9,-33-lift*45,32+lift*33,-14-lift*119);
    case 33:return bend(40+hit*17,-42+side*sweep*9,7+27*Math.sin(2*a),-39+side*17*Math.cos(2*a));
    case 34:return bend(37+side*rock*11,-34-hit*14,37+side*rock*40,-43-side*rock*19);
   }
  }
  p.leftArm=arm(-1);p.rightArm=arm(1);
  return p;
 }
 function groove(p,mode){
  if(mode>=29)return clubStep(p,mode);
  const {phase,step}=p,e=Math.min(1.6,p.energy),half=Math.sin(phase*.5),left=Math.max(0,step),right=Math.max(0,-step);
  if(mode===11){ // Loose wrists, shoulder hits and a side-to-side knee rock.
   p.leftArm=[[-16,-39],[-38,-45-step*13],[-64,-42-step*23]];p.rightArm=[[16,-39],[38,-45+step*13],[64,-42+step*23]];
   p.hip=step*7*e;p.sway=half*10*e;p.tilt=-step*.1*e;p.bounce=-Math.abs(step)*5*e;
   p.legs=[[[-9+p.hip,-20],[-20+step*8,-10],[-30+half*16,-3-left*10]],[[9+p.hip,-20],[20+step*8,-10],[30+half*16,-3-right*10]]];
  }else if(mode===12){ // Cross one foot in front, then open; forearms sweep in opposition.
   p.leftArm=[[-16,-39],[-34,-46],[-42+half*53,-57-step*9]];p.rightArm=[[16,-39],[34,-46],[42+half*53,-57+step*9]];
   p.hip=half*5*e;p.sway=half*9*e;p.bounce=-Math.abs(step)*6*e;p.tilt=-half*.07*e;
   p.legs=[[[-9+p.hip,-20],[-10+half*17,-8],[-21+left*48,-3-left*8]],[[9+p.hip,-20],[10+half*17,-8],[21-right*48,-3-right*8]]];
  }else if(mode===13){ // Heel-toe shuffle, with alternating knee lifts and relaxed hands.
   p.leftArm=[[-16,-39],[-32,-31-step*8],[-42,-17-step*18]];p.rightArm=[[16,-39],[32,-31+step*8],[42,-17+step*18]];
   p.hip=half*4*e;p.sway=half*5*e;p.bounce=-Math.abs(step)*7*e;p.tilt=half*.04*e;
   p.legs=[[[-9+p.hip,-20],[-18+left*18,-8-left*14],[-29+step*22,-3-left*15]],[[9+p.hip,-20],[18-right*18,-8-right*14],[29+step*22,-3-right*15]]];
  }else if(mode===14){ // Open both arms like the reference, spring up and land with knees apart.
   const open=(1-Math.cos(phase))*.5;
   p.leftArm=[[-16,-39],[-35-open*17,-48-open*7],[-42-open*35,-49-open*20]];p.rightArm=[[16,-39],[35+open*17,-48-open*7],[42+open*35,-49-open*20]];
   p.hip=0;p.sway=half*4*e;p.tilt=half*.09*e;p.bounce=-Math.pow(Math.max(0,Math.sin(phase)),.7)*21*e;
   p.legs=[[[-9,-20],[-15-open*11,-7],[-20-open*19,-2-left*9]],[[9,-20],[15+open*11,-7],[20+open*19,-2-left*9]]];
  }else if(mode===15){ // Small torso turns; the face remains toward the audience.
   p.leftArm=[[-16,-39],[-32,-43-step*12],[-30+half*25,-66-step*14]];p.rightArm=[[16,-39],[32,-43+step*12],[30+half*25,-66+step*14]];
   p.hip=half*8*e;p.sway=half*6*e;p.tilt=step*.08*e;p.turn=Math.sin(phase*.25)*.7;p.bounce=-Math.abs(step)*4*e;
   p.legs=[[[-9+p.hip,-20],[-19+p.hip,-8],[-26+half*15,-3-left*7]],[[9+p.hip,-20],[19+p.hip,-8],[26+half*15,-3-right*7]]];
  }else if(mode===16){ // Alternating little kicks and arm swings, with a soft hop.
   p.leftArm=[[-16,-39],[-33,-42-step*13],[-52,-41-step*27]];p.rightArm=[[16,-39],[33,-42+step*13],[52,-41+step*27]];
   p.hip=0;p.sway=half*5*e;p.tilt=-step*.1*e;p.bounce=-Math.abs(step)*10*e;
   p.legs=[[[-9,-20],[-17-left*9,-8-left*10],[-24-left*26,-3-left*26]],[[9,-20],[17+right*9,-8-right*10],[24+right*26,-3-right*26]]];
  }else if(mode===17){ // Large opposing arm circles and alternating planted stomps.
   const roll=phase*.5,rx=Math.cos(roll),ry=Math.sin(roll);
   p.leftArm=[[-16,-39],[-37+rx*15,-53+ry*21],[-34+rx*46,-67+ry*45]];p.rightArm=[[16,-39],[37-rx*15,-53-ry*21],[34-rx*46,-67-ry*45]];
   p.hip=step*13*e;p.sway=half*12*e;p.tilt=-step*.15*e;p.bounce=-Math.abs(step)*19*e;p.turn=half*.3;
   p.legs=[[[-9+p.hip,-20],[-25+step*10,-9-left*13],[-38+step*12,-3-left*25]],[[9+p.hip,-20],[25+step*10,-9-right*13],[38+step*12,-3-right*25]]];
  }else if(mode===18){ // Running-man shuffle with high knees and opposite arm drives.
   p.leftArm=[[-16,-39],[-38,-47-step*22],[-65,-55-step*39]];p.rightArm=[[16,-39],[38,-47+step*22],[65,-55+step*39]];
   p.hip=half*11*e;p.sway=half*11*e;p.tilt=-step*.13*e;p.bounce=-Math.abs(step)*18*e;p.turn=half*.28;
   p.legs=[[[-9+p.hip,-20],[-18+left*32,-9-left*26],[-32+step*40,-3-left*40]],[[9+p.hip,-20],[18-right*32,-9-right*26],[32+step*40,-3-right*40]]];
  }else if(mode===19){ // Wide wind-up, crossed downward punches and a deep hip rock.
   const hit=(1-Math.cos(phase))*.5;
   p.leftArm=[[-16,-39],[-47+hit*15,-36+hit*12],[-64+hit*108,-61+hit*70]];p.rightArm=[[16,-39],[47-hit*15,-36+hit*12],[64-hit*108,-61+hit*70]];
   p.hip=half*23*e;p.sway=half*8*e;p.tilt=step*.12*e;p.bounce=-Math.abs(step)*21*e;p.turn=half*.2;
   p.legs=[[[-9+p.hip,-20],[-25+p.hip*.5,-8-left*12],[-42+step*13,-3-left*23]],[[9+p.hip,-20],[25+p.hip*.5,-8-right*12],[42+step*13,-3-right*23]]];
  }else if(mode===20){ // Both fists overhead, a beat drop, then a springing stomp.
   const lift=(1+Math.cos(phase))*.5,hop=Math.max(0,step);
   p.leftArm=[[-16,-39],[-42-lift*8,-37-lift*40],[-30-lift*32,-15-lift*118]];p.rightArm=[[16,-39],[42+lift*8,-37-lift*40],[30+lift*32,-15-lift*118]];
   p.hip=half*12*e;p.sway=half*7*e;p.tilt=-step*.11*e;p.bounce=-hop*32*e;p.turn=half*.18;
   p.legs=[[[-9+p.hip,-20],[-25-hop*8,-8-hop*9],[-36-hop*16,-3-hop*17]],[[9+p.hip,-20],[25+hop*8,-8-hop*9],[36+hop*16,-3-hop*17]]];
  }else if(mode===21){ // Floss: straight arms swing past the hips while the hips swing the other way.
   const s=Math.sin(phase);
   p.leftArm=[[-16,-39],[-27+s*22,-27],[-31+s*48,-13]];p.rightArm=[[16,-39],[27+s*22,-27],[31+s*48,-13]];
   p.hip=-s*13*e;p.sway=-s*4*e;p.tilt=s*.06*e;p.bounce=-Math.abs(s)*6*e;
   p.legs=[[[-9+p.hip,-20],[-15+p.hip*.4,-9],[-20,-3]],[[9+p.hip,-20],[15+p.hip*.4,-9],[20,-3]]];
  }else if(mode===22){ // Dab, switching sides every two beats with a snap.
   const d=Math.tanh(Math.sin(phase*.5)*4),r=Math.max(0,d),l=Math.max(0,-d);
   const mix=(a,b,k)=>a.map((v,i)=>[v[0]+(b[i][0]-v[0])*k,v[1]+(b[i][1]-v[1])*k]),mirror=arm=>arm.map(([x,y])=>[-x,y]);
   const NL=[[-16,-39],[-30,-30],[-36,-18]],NR=[[16,-39],[30,-30],[36,-18]],RR=[[16,-39],[48,-60],[76,-84]],RL=[[-16,-39],[-6,-80],[22,-98]];
   p.rightArm=r>0?mix(NR,RR,r):mix(NR,mirror(RL),l);p.leftArm=r>0?mix(NL,RL,r):mix(NL,mirror(RR),l);
   p.hip=d*6*e;p.sway=d*5*e;p.tilt=-d*.22;p.bounce=-Math.abs(step)*6*e;
   p.legs=[[[-9+p.hip,-20],[-17+d*4,-9],[-25+d*6,-3]],[[9+p.hip,-20],[17+d*4,-9],[25+d*6,-3]]];
  }else if(mode===23){ // Raise the roof: palms push up beside the head on every beat.
   const push=Math.pow(Math.max(0,Math.cos(phase)),.6);
   p.leftArm=[[-16,-39],[-46,-70-push*10],[-38,-112-push*26]];p.rightArm=[[16,-39],[46,-70-push*10],[38,-112-push*26]];
   p.hip=half*9*e;p.sway=half*8*e;p.tilt=-half*.08*e;p.bounce=-push*14*e;
   p.legs=[[[-9+p.hip,-20],[-20,-9],[-26,-3-left*9]],[[9+p.hip,-20],[20,-9],[26,-3-right*9]]];
  }else if(mode===24){ // Sprinkler: hand behind the head, the other arm ticks across in steps.
   const tick=((Math.floor(phase/Math.PI)%8)+8)%8,sweep=(tick<4?tick:8-tick)/4,flick=Math.pow(1-(((phase/Math.PI)%1)+1)%1,4);
   p.leftArm=[[-16,-39],[-34,-78],[-12,-112]];const a=-.25+sweep*1.15;
   p.rightArm=[[16,-39],[16+Math.cos(a)*34,-39-Math.sin(a)*34],[16+Math.cos(a)*68,-39-Math.sin(a)*68-flick*5]];
   p.hip=(sweep-.5)*10*e;p.sway=(sweep-.5)*8*e;p.tilt=(sweep-.5)*.12;p.bounce=-flick*8*e;
   p.legs=[[[-9+p.hip,-20],[-19,-9],[-27,-3]],[[9+p.hip,-20],[21,-9-flick*6],[30,-3-flick*10]]];
  }else if(mode===25){ // Disco point: point to the sky, then sweep down across the body.
   const up=(1+Math.cos(phase))*.5;
   p.rightArm=[[16,-39],[30+up*10,-50-up*30],[34+up*30,-30-up*100]];p.leftArm=[[-16,-39],[-34,-34],[-24,-18]];
   p.hip=(up-.5)*18*e;p.sway=(up-.5)*8*e;p.tilt=-(up-.5)*.18*e;p.bounce=-Math.abs(step)*7*e;
   p.legs=[[[-9+p.hip,-20],[-18+p.hip*.3,-9],[-27,-3]],[[9+p.hip,-20],[18+p.hip*.3,-10-up*4],[26+up*8,-3-up*7]]];
  }else if(mode===26){ // Horse ride: wrists crossed on the reins, a wide galloping hop; lasso every other bar.
   const gallop=Math.abs(Math.sin(phase)),lasso=Math.sin(phase*.25)>.3;
   p.leftArm=[[-16,-39],[-26,-38+gallop*4],[6,-44+gallop*5]];
   p.rightArm=lasso?[[16,-39],[38,-78],[30+Math.cos(phase*2)*22,-118+Math.sin(phase*2)*8]]:[[16,-39],[26,-38+gallop*4],[-6,-46+gallop*5]];
   p.hip=half*8*e;p.sway=half*6*e;p.tilt=half*.06*e;p.bounce=-gallop*18*e;
   p.legs=[[[-9+p.hip,-20],[-26,-10-left*8],[-36+step*8,-3-left*14]],[[9+p.hip,-20],[26,-10-right*8],[36+step*8,-3-right*14]]];
  }else if(mode===27){ // Wave arms: a ripple travels from one hand, across the shoulders, to the other.
   const w=k=>Math.sin(phase*.5-k);
   p.leftArm=[[-16,-39],[-40,-50+w(0)*14],[-66,-56+w(.9)*22]];p.rightArm=[[16,-39],[40,-50+w(2.4)*14],[66,-56+w(3.3)*22]];
   p.hip=w(1.7)*8*e;p.sway=w(1.7)*6*e;p.tilt=w(1.6)*.1*e;p.bounce=-Math.abs(step)*5*e;
   p.legs=[[[-9+p.hip,-20],[-18,-9],[-25,-3-left*5]],[[9+p.hip,-20],[18,-9],[25,-3-right*5]]];
  }else if(mode===28){ // Jumping jacks: clap overhead in the air, land with feet together.
   const open=Math.pow(Math.max(0,Math.sin(phase)),.8);
   p.leftArm=[[-16,-39],[-40+open*8,-50-open*35],[-50+open*44,-40-open*96]];p.rightArm=[[16,-39],[40-open*8,-50-open*35],[50-open*44,-40-open*96]];
   p.hip=0;p.sway=half*3*e;p.tilt=0;p.bounce=-open*26*e;
   p.legs=[[[-9,-20],[-16-open*12,-9],[-18-open*22,-3]],[[9,-20],[16+open*12,-9],[18+open*22,-3]]];
  }
  return p;
 }
 function signature(p,style,seed){
  const {phase,step,energy}=p,e=Math.min(1.5,energy);
  if(style==="shoulder-punch"){
   p.mode=8;p.hip=step*3*e;p.leftArm=[[-16,-39],[-45,-43],[-66,-64-step*24]];p.rightArm=[[16,-39],[45,-43],[66,-64+step*24]];
   p.bounce=-Math.abs(step)*5*e;p.sway=Math.sin(phase*.5)*2*e;p.tilt=step*.035*e;
  }else if(style==="cross-down"){
   const strike=(1-Math.cos(phase))*.5;p.mode=9;p.hip=Math.sin(phase*.5)*13*e;
   p.leftArm=[[-16,-39],[-38,-28],[-40+65*strike,-25+27*strike]];p.rightArm=[[16,-39],[38,-28],[40-65*strike,-25+27*strike]];
   p.bounce=-Math.abs(step)*4*e;p.sway=Math.sin(phase*.5)*2*e;p.tilt=step*.025*e;
  }else if(style==="tipsy"){
   const wobble=phase*.32+seed*.11,lean=Math.sin(wobble),stagger=Math.sin(wobble*1.9);p.mode=10;p.hip=stagger*4*e;
   p.leftArm=[[-16,-39],[-45,-58+stagger*8],[-57,-99+lean*11]];p.rightArm=[[16,-39],[42,-30+lean*10],[67,-48+stagger*24]];
   p.bounce=-Math.abs(Math.sin(wobble*2))*7*e;p.sway=(lean*15+stagger*5)*e;p.tilt=(lean*.22+stagger*.08)*e;
   p.legs=[[[-9+p.hip,-20],[-25,-9],[-33+stagger*8,-3-Math.max(0,lean)*12]],[[9+p.hip,-20],[25,-9],[33+stagger*8,-3-Math.max(0,-lean)*12]]];return p;
  }else return p;
  p.legs=[[[-9+p.hip,-20],[-16+p.hip*.8+step*6,-9],[-24+step*9,-3-Math.max(0,step)*7]],[[9+p.hip,-20],[16+p.hip*.8-step*6,-9],[24-step*9,-3-Math.max(0,-step)*7]]];return p;
 }
 function lightstickPose(mode,phase,energy){
  const e=Math.min(energy,1.6),step=Math.sin(phase),wave=Math.sin(phase*.5),lift=(1-Math.cos(phase))*.5;
  const hip=wave*7*e,bounce=-lift*(mode===35?10:5)*e,sway=wave*(mode===36?10:4)*e;
  const arms=[],legs=[],batons=[];
  for(const side of [-1,1]){
   // Keep the tips outside the face while the wrists trace the beat.
   const reach=side*wave;
   let x,y,angle;
   if(mode===35){
    x=62+10*lift;y=-37-47*lift;angle=1.25-lift*1.08;
   }else if(mode===36){
    x=69+6*reach;y=-53-34*reach;angle=.78-.66*reach;
   }else if(mode===37){
    const spin=phase*.5+side*Math.PI*.5;
    x=72+12*Math.sin(spin);y=-55-17*Math.cos(spin);angle=.85+.8*Math.sin(spin);
   }else{
    x=62+18*reach;y=-31-9*reach;angle=1.32+.44*side*Math.cos(phase*.5);
   }
   arms.push([[16*side,-39],[side*(x*.52+10),-26+(y+39)*.45],[side*x,y]]);
   batons.push(side*angle);
   const tap=Math.max(0,-reach);
   legs.push([[side*9+hip,-20],[side*(16+lift*4)+hip,-10],[side*(23+tap*10)+wave*6,-3-tap*8]]);
  }
  return {mode,phase,step,energy,hip,bounce,sway,tilt:wave*.065*e,turn:step*.18,leftArm:arms[0],rightArm:arms[1],legs,batons};
 }
 function blend(a,b,t){
  const p={...b};for(const k of ['hip','bounce','sway','tilt','turn'])p[k]=a[k]+(b[k]-a[k])*t;
  for(const k of ['leftArm','rightArm'])p[k]=b[k].map((v,i)=>v.map((n,j)=>a[k][i][j]+(n-a[k][i][j])*t));
  if(b.batons)p.batons=b.batons.map((angle,i)=>a.batons[i]+(angle-a.batons[i])*t);
  p.legs=b.legs.map((leg,l)=>leg.map((v,i)=>v.map((n,j)=>a.legs[l][i][j]+(n-a.legs[l][i][j])*t)));return p;
 }
 function pose(u,t,settings={}){
  const beats=t*(settings.bpm||148)/60,energy=(settings.energy||1.4)*(settings.boosted?1.2:1),seed=u.seed||0,offset=seed%8,character=characters.definition(u.variant);
  const phrase=Math.floor((beats+offset)/8)+Math.floor(offset),sequence=((phrase%pool.length)+pool.length)%pool.length,phase=beats*Math.PI*2+(character?.sticker?Math.floor(seed)%2*Math.PI*2:seed*.017);
  if(u.riding)return limbs(0,phase,energy,true);
  const lit=hasBatons(u,settings.handProps);
  const at=id=>lit?lightstickPose(id,phase,energy):groove(limbs(id,phase,energy,false),id);
  const combo=lit?lightShow:combos[character?.dance];
  if(combo){
   const clock=beats+.275+(lit?seed*.13:character?.sticker?Math.floor(seed)%4*4:offset),index=((Math.floor(clock/4)%combo.length)+combo.length)%combo.length,part=((clock%4)+4)%4;
   const p=at(combo[index]);
   if(part>=.55)return p;const ease=part/.55;
   return blend(at(combo[(index+combo.length-1)%combo.length]),p,ease*ease*(3-2*ease));
  }
  const p=at(pool[sequence]);
  if(character?.dance)return signature(p,character.dance,seed);
  const part=((beats+offset)%8+8)%8;
  if(part>=.65)return p;
  const ease=part/.65;
  return blend(at(pool[(sequence+pool.length-1)%pool.length]),p,ease*ease*(3-2*ease));
 }
 function hasBatons(u,setting="mixed"){
  // The server saves one random seed per viewer. All browser sources agree.
  return !u.riding&&setting!=="none"&&Math.floor(u.seed||0)%4===2;
 }
 return {pose,hasBatons,styles};
 })(catalog);
 return catalog;
});
