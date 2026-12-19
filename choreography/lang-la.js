import {arm,mixArm,sm} from './common.js';

// ---------- Làng Lá / Ke Mu San ----------
// The local edit starts on the downbeat and loops after eight eight-counts.
// Wrist coordinates are relative to each shoulder in units of arm reach.
// Offset the two forearms in depth as the hands cross the midline.
function hands(phrase,b,side){
 const a=Math.PI*b,s=Math.sin(a),c=Math.cos(a),high=side*s;
 const wave=Math.sin(2*a),spin=Math.cos(2*a);
 const cross=arm([-.39+.15*c,-.14+.16*side,.63+.09*side],[.66,-.5,.08],[.16*side,-.24,.24*side]);
 const wing=arm([.82,.23+.21*high,.29],[.88,-.23,.06],[.16*high,.24,-.12*side]);
 const reach=arm([.53,.75,.28],[.88,.24,.1],[.23,.16,.1]);
 const low=arm([.26,-.74,.23],[.86,-.46,-.04],[-.22,.14,-.14]);
 // Paired rolling wrists, one above the other, rising from waist to chest.
 const flower=arm([-.28+.18*c,-.18+.19*high+.13*Math.sin(a*.5),.64+.12*side*c],
                  [.77,-.51+.16*high,.04],[.32*high,.29*c,.31*side*c]);
 switch(phrase){
  case 0: // Cross, flick open, then a pair of fast rolls.
  case 4:{
   const open=.5-.5*c;
   const fan=mixArm(cross,wing,open);
   if(phrase===4)return mixArm(fan,mixArm(low,reach,.5+.5*high),sm(3,4,b));
   return mixArm(fan,flower,sm(3,4,b));
  }
  case 1: // Slice above a supporting palm. Switch hands every two beats.
  case 5:{
   const direction=Math.cos((b-.5)*Math.PI/2)*(phrase===1?1:-1);
   const palm=arm([-.16,-.32,.61],[.72,-.6,.02],[.24,-.23,.3]);
   const slice=arm([-.19+.3*wave,.04+.22*spin,.68+.06*wave],[.85,-.15,.08],[-.28*wave,.26*spin,-.25]);
   return mixArm(palm,slice,sm(-.62,.62,side*direction));
  }
  case 2: // Draw circles with one forearm while the opposite hand points.
  case 6:{
   const point=arm([.16,-.04+.08*s,.89],[.72,-.4,.18],[.06,.1,.12]);
   const circle=arm([.21+.28*wave,.08+.29*spin,.55-.1*wave],[.91,-.23,.04],[.25*wave,.3*spin,.21*c]);
   const active=side*(phrase===2?1:-1)*(1-2*sm(3.5,4,b));
   return mixArm(point,circle,(1+active)/2);
  }
  case 3: // Diagonal extensions resolve into the break.
   return mixArm(mixArm(low,reach,.5+.5*high),cross,sm(5.9,6.9,b));
  default: // Finish with a flower, a high fan and a low tuck for the swap.
   return mixArm(mixArm(flower,reach,sm(4.6,5.6,b)),cross,sm(6.15,7.3,b));
 }
}

export function langLa(phase,index,{beats,duration}){
 const beat=phase*beats/duration,phrase=Math.floor(beat/8)%8,b=beat%8;
 const a=Math.PI*beat,step=Math.sin(a),swing=Math.sin(a-.26);
 const accent=.5+.5*Math.cos(a*2),size=[1,.95,1.05,.98,1.04][index];
 const settle=phrase===7?sm(6.4,7.7,b):phrase===0?1-sm(0,.6,b):0;
 const energy=1-.8*settle;
 // Follow the outgoing phrase for half a beat across each change, including
 // the wrap to beat zero. The feet keep their own uninterrupted clock.
 function hand(side){
  const current=hands(phrase,b,side);
  if(b>=.55)return current;
  return mixArm(hands((phrase+7)%8,b+8,side),current,sm(0,.55,b));
 }
 // Rock the free foot onto the outer toe while the other stays planted.
 // The ankle lifts with the roll so the toe clears the floor. Both knees
 // sweep in the same direction, with the chest counterbalancing the hips.
 function foot(sign){
  const lift=Math.max(0,sign*step)**2*energy;
  return {o:1-.31*lift,l:12*lift,f:6*lift,pitch:.24*lift,roll:-sign*.31*lift,yaw:sign*.26*lift};
 }
 const hip=step*energy,lean=size*swing*energy,turn=Math.sin(a-.46)*energy;
 const shoulder=.1*lean+.045*Math.sin(2*a);
 return {
  L:hand(1),R:hand(-1),fL:foot(1),fR:foot(-1),kneeSweep:.4*hip,
  shL:[.04*accent+shoulder,.1*turn],shR:[.04*accent-shoulder,-.1*turn],
  hip:{x:10*hip*size,y:-9-12*accent-5*settle,z:3*accent,pitch:.04+.025*accent,roll:.09*hip,yaw:.16*turn},
  sp:{pitch:.11+.05*accent,pitch2:-.045+.04*Math.sin(2*a-.48),roll:.165*lean,twist:-.2*turn},
  hd:{nod:-.055+.08*Math.cos(2*a-.66),tilt:-.13*lean,turn:.09*turn}
 };
}
