import {arm,mix,mixArm,sm} from './common.js';

// ---------- Five-person challenge dance ----------
// The recorded track has 300 ms subdivisions, a short pickup and a drum
// break before the first bass hit at 8.32 s. Keys mark arrivals, in seconds.
const DROP=8.32,STEP=.30;
const pulse=t=>.5+.5*Math.cos(Math.PI*2*t);

// Wrist relative to the shoulder in arm lengths, elbow pole, wrist rotation.
// The two crossed hands pass at different heights and depths.
const hip=arm([.08,-.69,.22],[.9,-.42,-.18],[-.16,.12,0]);
const low=arm([.45,-.78,.22],[.85,-.42,-.15],[-.14,.24,.1]);
const pull=arm([.04,-.14,.54],[.86,-.45,-.1],[-.16,-.15,-.14]);
const upperX=arm([-.43,.04,.65],[.54,-.45,.12],[.12,-.2,.22]);
const lowerX=arm([-.36,-.26,.53],[.62,-.66,.12],[-.18,-.19,-.1]);
const cheek=arm([.06,.31,.44],[.95,-.22,.02],[.24,-.21,.17]);
const crown=arm([.06,.59,.35],[.92,.13,.04],[.21,-.28,.18]);
const flex=arm([.45,.36,.34],[.94,-.15,.06],[.16,.08,.17]);
const side=arm([.94,.04,.19],[.86,-.48,.02],[-.18,.28,.06]);
const sky=arm([.25,.89,.22],[.82,.4,.1],[.24,.08,.18]);
const vee=arm([.7,.62,.24],[.97,.05,.04],[.19,.26,.14]);
const point=arm([.33,.04,.85],[.84,-.36,.26],[.08,-.16,-.12]);
const knee=arm([-.03,-.7,.55],[.73,-.45,.1],[-.21,-.12,0]);

const leads=[-1,1,-1,1,1];
function scoreFor(index){
 const keys=[];
 const mirror=leads[index],delay=[.05,.15,0,.10,.20][index];
 // Positive weight moves over the screen-right foot. Use mirrored pairs
 // for the fan shapes and unison for the repeated chorus.
 function pose(t,L,R,weight=0,turn=0,lean=0,dip=0,dir=1){
  keys.push({t,L:dir>0?L:R,R:dir>0?R:L,weight:dir*weight,turn:dir*turn,lean:dir*lean,dip});
 }
 // Two call-and-response phrases: temple, hip, shoulder, then reach down.
 for(let repeat=0;repeat<2;repeat++){
  const t=.18+4.8*repeat,d=repeat?-mirror:mirror;
  pose(t,crown,hip,.85,.15,-.1,1,d);
  pose(t+.48,cheek,pull,.3,-.06,.03,0,d);
  pose(t+.9,hip,low,-1,-.25,.19,7,d);
  pose(t+1.35,pull,pull,-.55,-.08,.08,0,d);
  pose(t+1.8,flex,upperX,.86,.32,-.14,3,d);
  pose(t+(repeat?2.28:2.4),knee,low,.2,-.08,.08,19,d);
  if(!repeat){
   pose(3.04,upperX,lowerX,-.75,-.24,.14,7,d);
   pose(3.49,side,pull,.9,.28,-.18,1,d);
   pose(3.94,pull,side,-.9,-.28,.18,1,d);
   pose(4.39,vee,vee,0,0,0,-4);
  }
 }
 // A five-person ripple resolves into a single compressed anticipation.
 pose(7.59+delay,sky,flex,.7,.22,-.12,-4,mirror);
 pose(8.05,upperX,lowerX,0,0,0,16);

 // Two eight-counts. The hook returns with a higher arm line and reversed lead.
 for(let repeat=0;repeat<2;repeat++){
  const start=DROP+repeat*9.6,d=repeat?-1:1;
  const at=(n,L,R,x,yaw,lean,dip=0,dir=d)=>pose(start+STEP*n,L,R,x,yaw,lean,dip,dir);
  for(let bar=0;bar<2;bar++){
   const n=bar*8,s=bar?-d:d;
   at(n,repeat?sky:vee,vee,0,0,0,-7,s);
   at(n+1,flex,pull,.6,.17,-.09,2,s);
   at(n+2,upperX,lowerX,.91,-.23,.09,9,s);
   at(n+3,side,cheek,1,.32,-.19,0,s);
   at(n+4,pull,crown,.14,.06,.03,0,s);
   at(n+5,hip,point,-.92,-.29,.17,3,s);
   at(n+6,knee,flex,-.85,.17,.08,3,s);
   at(n+7,lowerX,upperX,0,0,0,11,s);
  }
  // Alternating diagonal reaches, knee drives and a two-beat body roll.
  for(let bar=0;bar<2;bar++){
   const n=16+bar*8,s=bar?-mirror:mirror;
   at(n,sky,low,.86,.21,-.17,0,s);
   at(n+1.5,pull,knee,.95,-.21,.12,6,s);
   at(n+3,low,sky,-.86,-.21,.17,0,s);
   if(repeat&&bar){
    at(n+3.8,flex,flex,0,0,0,9,s);
    at(n+4.55,vee,vee,0,0,0,-6,s);
    break;
   }
   at(n+4,flex,cheek,-.88,-.15,.11,0,s);
   at(n+5,upperX,lowerX,-.44,.18,.04,11,s);
   at(n+6,low,low,.3,.07,-.06,2,s);
   at(n+7,side,side,0,0,0,-3,s);
  }
 }
 return keys;
}
const scores=leads.map((_,i)=>scoreFor(i));

function armBetween(a,b,k,arc){
 const result=mixArm(a,b,k),{h}=result;
 // Bend the path away from the face when a hand travels past the cheek.
 h[0]+=arc*.08;h[1]+=arc*.04;h[2]+=arc*.05;
 return result;
}

export function subdivision(phase,duration){
 // The pickup and the break are not complete bars. Ease secondary motion
 // across them and let the first and last samples meet on a four-count.
 if(phase<7.38)return (phase-.18)/STEP-26;
 if(phase<DROP)return mix(-2,0,(phase-7.38)/(DROP-7.38));
 const correction=62-(duration-DROP+.18)/STEP;
 return (phase-DROP)/STEP+correction*sm(24.8,duration,phase);
}

export function challenge(phase,index,{duration}){
 const loop=t=>((t%duration)+duration)%duration;
 const keys=scores[index],i=keys.findIndex(key=>key.t>phase);
 const a=i<=0?keys.at(-1):keys[i-1],b=i<0?keys[0]:keys[i];
 const span=loop(b.t-a.t),u=loop(phase-a.t)/span;
 // The weight moves first. Short holds on longer notes leave space for
 // the shoulder and head to settle, while fast notes flow into each other.
 const k=sm(Math.min(.42,Math.max(0,1-.39/span)),1,u),arc=4*k*(1-k);
 const w=sm(0,.94,u),weight=mix(a.weight,b.weight,w),lean=mix(a.lean,b.lean,w);
 const turn=mix(a.turn,b.turn,w),dip=mix(a.dip,b.dip,w);
 const L=armBetween(a.L,b.L,k,arc),R=armBetween(a.R,b.R,k,arc);
 const n=(phase-DROP)/STEP;
 const beat=subdivision(phase,duration);
 const bounce=pulse(beat/2),pop=pulse(beat),groove=Math.sin(beat*Math.PI*.5);
 const fL={o:1,l:0,f:0},fR={o:1,l:0,f:0};
 let air=0,roll=0,depth=0;
 // Lift only the travelling foot. The other foot stays at its world-space
 // anchor until the next weight transfer. Both feet rise for the V jumps.
 function step(sign,dt,lift,across,forward){
  if(Math.abs(dt)>=1)return;
  const foot=sign>0?fL:fR,amount=pulse(dt*.5);
  foot.o-=across*amount;foot.l+=lift*amount;foot.f+=forward*amount;
 }
 function jump(dt,height){
  if(Math.abs(dt)<1)air=height*(1-dt*dt);
 }
 if(phase<DROP-.23||phase>duration-.06){
  for(let repeat=0;repeat<2;repeat++){
   const d=leads[index]*(repeat?-1:1),t=(phase>duration-.06?phase-duration:phase)-.18-repeat*4.8;
   step(-d,t/.24,16,.54,5);
   step(d,(t-.9)/.32,22,.57,10);
   step(-d,(t-1.8)/.32,20,.55,9);
  }
  jump((phase-4.39)/.145,13);
 }else{
  const repeat=n>=31.25?1:0,dir=repeat?-1:1;
  for(let bar=0;bar<2;bar++){
   const t=n-repeat*32-bar*8,d=bar?-dir:dir;
   jump(t/.47,16);
   step(-d,(t-2.85)/1.12,21,.72,-7);
   step(d,(t-5.8)/.94,43,.29,26);
   const breakTime=t-16,lead=leads[index]*(bar?-1:1);
   step(-lead,(breakTime-1.45)/1.05,42,.27,24);
   if(repeat&&bar){jump((breakTime-4.55)/.48,17);continue;}
   step(lead,(breakTime-3.63)/.93,34,.5,15);
   const v=(breakTime-4)/3;
   if(v>0&&v<1){
    const envelope=Math.sin(Math.PI*v);
    roll=envelope*Math.sin(2*Math.PI*v);depth=envelope*Math.cos(2*Math.PI*v);
   }
  }
 }
 fL.l+=air;fR.l+=air;
 const drive=(fL.l+fR.l-2*air)/43;
 const sway=[1.04,.96,1.08,1,1.06][index];
 const shoulder=.075*groove+.08*weight,accent=pop*.04;
 return {
  L,R,fL,fR,
  shL:[accent+shoulder,.12*turn],shR:[accent-shoulder,-.12*turn],
  hip:{x:15*weight*sway+2*groove,y:-5-dip-9*bounce+air,z:2*pop+8*depth,
       pitch:.025*bounce+.07*roll,roll:.048*weight,yaw:turn*.78},
  sp:{pitch:.062*bounce+.006*dip+.12*roll+.06*drive,pitch2:.035*pop-.11*depth,
      roll:.66*lean-.025*weight,twist:.65*turn-.08*groove},
  hd:{nod:.085*pulse((beat-.28)/2)-.035-.06*roll,tilt:-lean*.54+.04*groove,turn:turn*.35}
 };
}
