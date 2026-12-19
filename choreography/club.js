import {clamp01,sm} from './common.js';

// ---------- Club & Bar Rave Choreography (club-rave-2) ----------
// One loop = 64 beats = eight 2-part 8-counts (16 club/bar phrases). Every move
// is a pure periodic function of the beat, so the loop is seamless and all five
// dancers stay tightly locked to the rhythm while moving organically.
// Juicy elastic club hit: crisp attack onto the beat with soft organic settle.
const outBack=(x,c=1.15)=>{x=clamp01(x);return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const blend=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>blend(v,b[i],k)):typeof a==='object'?Object.fromEntries(Object.keys(a).map(key=>[key,blend(a[key],b[key],k)])):a+(b-a)*k;
const wrap=(i,n)=>((i%n)+n)%n;
// Curved arm blend: lifts slightly along an arc during transitions so hands sweep
// fluidly instead of cutting rigid straight lines.
function arcPose(a,b,k,lift=.08){
 const out=blend(a,b,k),arc=Math.sin(Math.PI*clamp01(k));
 if(lift&&out.h){out.h=[out.h[0]+arc*lift*.65,out.h[1]+arc*lift,out.h[2]+arc*lift*.45];}
 return out;
}
function hit(keys,t,attack=.38,arcLift=.07,drift=.028){
 const i=Math.floor(t),u=t-i,prev=keys[wrap(i-1,keys.length)],curr=keys[wrap(i,keys.length)];
 const p=arcPose(prev,curr,outBack(u/attack),arcLift);
 // Subtle living groove during holds so limbs never freeze dead-still.
 if(drift&&p.h){
  const g=Math.sin(Math.PI*2*u)*drift;
  p.h=[p.h[0]+g*.4,p.h[1]-Math.abs(g)*.85,p.h[2]+g*.3];
  if(p.w)p.w=[p.w[0]+g*3.2,p.w[1]+g*2.1,p.w[2]];
 }
 return p;
}
// Asymmetric club knee bounce: crisp drop ON the beat, buoyant spring-up on the "and".
const onBeat=b=>{const u=b-Math.floor(b);return Math.pow(Math.cos(Math.PI*Math.pow(u,.78)),2);};
// Pendulum hip groove: lingers slightly over the supporting foot before shifting.
const grooveSway=b=>Math.sin(Math.PI*b)+.18*Math.sin(Math.PI*3*b);
// Hand (h), elbow hint (e) relative to shoulder: [outwards, up, forwards],
// plus wrist flair (w): [flickUp, fanSide, twist] in radians.
const ARM={
 // VinaHouse / Bar "múa quạt" & flowing club waves
 fanHi:{h:[.42,.52,.44],e:[.82,.08,.12],w:[.28,.24,.18]},
 fanLo:{h:[-.06,-.18,.62],e:[.62,-.52,.08],w:[-.24,-.22,-.15]},
 fanCross:{h:[-.28,.16,.66],e:[.55,-.35,.15],w:[.16,-.28,.22]},
 fanOut:{h:[.66,.34,.34],e:[.92,-.05,.05],w:[-.18,.3,-.14]},
 // EDM sky fist-pump & swagger hip
 up:{h:[.18,.96,.18],e:[.76,.36,.1],w:[.18,.08,.12]},
 load:{h:[.36,.24,.28],e:[.88,-.22,.02],w:[-.16,-.1,-.08]},
 hip:{h:[.22,-.66,.08],e:[.88,-.38,-.2],w:[-.12,.14,0]},
 // Crowd point & chest pull
 point:{h:[.46,.56,.62],e:[.76,.22,.28],w:[.12,.18,.1]},
 pointUp:{h:[.56,.82,.42],e:[.84,.36,.16],w:[.22,.16,.14]},
 pull:{h:[.08,-.06,.54],e:[.82,-.42,-.08],w:[-.2,-.14,-.1]},
 guard:{h:[.08,-.28,.56],e:[.58,-.66,-.08],w:[.06,.08,0]},
 // DJ scratch & cross-arm drop burst
 djSpin:{h:[-.04,-.24,.64],e:[.68,-.52,.12],w:[-.26,.22,.2]},
 djPulse:{h:[.26,-.38,.56],e:[.84,-.46,.02],w:[.24,-.16,-.14]},
 crossIn:{h:[-.32,.04,.64],e:[.58,-.42,.18],w:[.12,-.24,.16]},
 burstOut:{h:[.72,.44,.28],e:[.94,.06,-.04],w:[-.2,.28,-.12]},
 // Claps & overhead rave wave
 clap:{h:[-.28,-.06,.68],e:[.72,-.42,.08],w:[.08,-.18,0]},
 open:{h:[.5,.06,.44],e:[.88,-.24,-.02],w:[-.14,.22,0]},
 clapUp:{h:[-.26,.9,.26],e:[.8,.46,.14],w:[.12,-.16,0]},
 openUp:{h:[.48,.82,.2],e:[.92,.32,.08],w:[-.14,.24,0]},
 // Body roll & rapid shoulder shimmy
 shimmyIn:{h:[.12,-.24,.56],e:[.74,-.54,.04],w:[.14,-.16,.12]},
 shimmyOut:{h:[.34,-.18,.48],e:[.88,-.42,-.04],w:[-.14,.18,-.12]},
 rollUp:{h:[.34,.22,.46],e:[.84,-.18,.08],w:[.24,.12,.1]},
 rollDown:{h:[.24,-.48,.42],e:[.78,-.56,-.06],w:[-.22,-.1,-.08]},
 // Knee-pop punch & finale V-burst
 punch:{h:[.06,-.54,.48],e:[.68,-.48,.18],w:[-.18,.06,0]},
 vee:{h:[.58,.78,.22],e:[.9,.32,.08],w:[.2,.22,.12]}
};
// Club groove base: organic weight-shift leads the foot lift, pelvis pitches/rolls
// with the beat, and spine/chest/neck/head cascade with natural phase lag.
function body(b,{dip=12,sway=11,lift=9,inward=.28,knee=0,hop=0,yaw=.14,pitch=.04,planted=false}={}){
 const u=b-Math.floor(b),arc=Math.sin(Math.PI*u),even=wrap(Math.floor(b),2)===0;
 const s=grooveSway(b),beat=onBeat(b),air=hop*Math.pow(arc,.85);
 const still={o:1,l:air,f:0},free=planted?still:{o:1-inward*arc,l:(lift+knee)*arc+air,f:(knee?.45*knee:4.5)*arc};
 // Subtle club shoulder pop alternating with the sway
 const shWave=Math.sin(Math.PI*(b-.12));
 return {
  L:ARM.hip,R:ARM.hip,fL:even?still:free,fR:even?free:still,
  shL:[.04*beat+.03*shWave,.04*shWave],shR:[.04*beat-.03*shWave,-.04*shWave],
  hip:{x:sway*s,y:-6-dip*beat+air,z:2.5*beat,pitch:pitch*beat,roll:.075*s,yaw:yaw*s},
  sp:{pitch:.085*onBeat(b-.09),pitch2:.045*onBeat(b-.17),roll:-.105*Math.sin(Math.PI*(b-.16)),twist:-.06*Math.sin(Math.PI*(b-.12))},
  hd:{nod:.14*onBeat(b-.22)-.025,tilt:.095*Math.sin(Math.PI*(b-.32)),turn:.06*Math.sin(Math.PI*(b-.26))}
 };
}
const swapAt=b=>sm(3.65,4.15,b);
const MOVES=[
 // 1. VinaHouse Bounce & Múa Quạt: flowing club fan-waves -> cross-body sweep.
 b=>{
  const f=body(b,{dip:15,sway:11,lift:7,yaw:.16,pitch:.05}),w=swapAt(b);
  const fanA=hit([ARM.fanHi,ARM.fanLo],b,.42,.11,.035),fanB=hit([ARM.fanLo,ARM.fanHi],b,.42,.11,.035);
  const sweep=hit([ARM.fanCross,ARM.fanOut],b*1,.38,.1,.03);
  f.L=blend(fanA,sweep,w);f.R=blend(fanB,hit([ARM.fanOut,ARM.fanCross],b*1,.38,.1,.03),w);
  f.sp.twist=-.18*Math.sin(Math.PI*(b-.1));
  f.shL[0]+=.06*Math.sin(Math.PI*b);f.shR[0]-=.06*Math.sin(Math.PI*b);
  return f;
 },
 // 2. EDM Drop Fist Pump & Shoulder Pop: single sky pump (L->R) finishing with double hype pump!
 b=>{
  const f=body(b,{dip:13,sway:12,lift:9,yaw:.15}),w=swapAt(b),both=sm(5.7,6.1,b);
  const pump=hit([ARM.up,ARM.load],b*2,.34,.06,.025);
  f.L=blend(blend(pump,ARM.hip,w),pump,both);
  f.R=blend(blend(ARM.hip,pump,w),pump,both);
  f.sp.twist=.17*(1-2*w)*(1-both);
  const pop=.09*onBeat(b*2-.05);
  f.shL[0]+=pop*(1-w+both);f.shR[0]+=pop*(w+both);
  f.hd.nod+=.05*onBeat(b-.18);
  return f;
 },
 // 3. Bar Swagger & Crowd Point ("Chỉ Khán Giả + Kéo Nhịp"): cool lean-back point & snap.
 b=>{
  const f=body(b,{dip:11,sway:12,lift:8,yaw:.19,pitch:.04}),w=swapAt(b);
  const actA=hit([ARM.point,ARM.pull],b,.36,.09,.03),actB=hit([ARM.pointUp,ARM.pull],b,.36,.09,.03);
  f.L=blend(actA,ARM.guard,w);f.R=blend(ARM.guard,actB,w);
  f.sp.twist=.16*(1-2*w)*(.6+.4*onBeat(b));
  f.hd.turn=.12*(1-2*w);f.hd.tilt+=.05*(1-2*w);
  return f;
 },
 // 4. Sàn Nhảy Body Roll & Rapid Shimmy: fluid S-curve body wave -> double-time shoulder shimmy.
 b=>{
  const f=body(b,{dip:4,sway:8,planted:true,yaw:.08,pitch:0}),w=swapAt(b),roll=Math.sin(Math.PI*b);
  // Phase A: deep cascading vertical body wave (head -> chest -> spine -> pelvis)
  const waveY=-6-14*(.5+.5*Math.cos(Math.PI*b));
  f.hip.y=blend(waveY,-8-9*onBeat(b),w);
  f.hip.z=blend(8.5*roll,2*onBeat(b),w);
  f.hip.pitch=blend(.11*Math.cos(Math.PI*(b-.08)),.03*onBeat(b),w);
  f.sp.pitch=blend(.15*Math.sin(Math.PI*(b-.22)),.07*onBeat(b),w);
  f.sp.pitch2=blend(.13*Math.sin(Math.PI*(b-.42)),.05*onBeat(b),w);
  f.hd.nod=blend(.11*Math.sin(Math.PI*(b-.65)),.12*onBeat(b-.15),w);
  // Phase B: rapid double-time shoulder shimmy!
  const shim=Math.sin(Math.PI*4*b);
  f.sp.twist=blend(.08*roll,.15*shim,w);
  f.shL[0]+=.09*shim*w;f.shR[0]-=.09*shim*w;
  f.shL[1]+=.11*shim*w;f.shR[1]-=.11*shim*w;
  f.L=blend(arcPose(ARM.rollDown,ARM.rollUp,.5+.5*roll,.06),hit([ARM.shimmyIn,ARM.shimmyOut],b*2,.35,.04,.02),w);
  f.R=blend(arcPose(ARM.rollDown,ARM.rollUp,.5-.5*roll,.06),hit([ARM.shimmyOut,ARM.shimmyIn],b*2,.35,.04,.02),w);
  return f;
 },
 // 5. DJ Scratch & Drop Burst ("Quẩy Bar DJ"): turntable pulse -> cross-arm X-burst open!
 b=>{
  const f=body(b,{dip:13,sway:12,lift:8,yaw:.17,pitch:.05}),w=swapAt(b);
  const djL=hit([ARM.djSpin,ARM.djPulse],b*2,.35,.05,.025),djR=hit([ARM.load,ARM.up],b,.4,.06,.02);
  const burst=hit([ARM.crossIn,ARM.burstOut],b,.34,.1,.03);
  f.L=blend(djL,burst,w);f.R=blend(djR,burst,w);
  f.sp.pitch+=.06*onBeat(b)*(1-w)-.06*Math.sin(Math.PI*b)*w;
  f.sp.twist=blend(-.14*Math.sin(Math.PI*b),0,w);
  f.shL[1]+=blend(.07*Math.sin(Math.PI*2*b),-.08*Math.sin(Math.PI*b),w);
  f.shR[1]+=blend(-.04,-.08*Math.sin(Math.PI*b),w);
  return f;
 },
 // 6. Hands-Up Rave Wave & Overhead Clap ("Giơ Tay Quẩy Sàn").
 b=>{
  const f=body(b,{dip:10,sway:14,lift:9,yaw:.1}),w=sm(3.6,4.15,b),s=Math.sin(Math.PI*(b-.22));
  const waveL={h:[.42+.24*s,.88+.06*Math.cos(Math.PI*b),.16],e:[.82,.36,.04],w:[.16+.12*s,.22*s,.12*s]};
  const waveR={h:[.42-.24*s,.88-.06*Math.cos(Math.PI*b),.16],e:[.82,.36,.04],w:[.16-.12*s,-.22*s,-.12*s]};
  const clapHi=hit([ARM.clapUp,ARM.openUp],b*2,.3,.05,.02);
  f.L=blend(waveL,clapHi,w);f.R=blend(waveR,clapHi,w);
  f.hip.roll*=1.45;f.hd.nod-=.06;
  return f;
 },
 // 7. High-Energy Knee-Pop & Groove Clap ("Quẩy Nhiệt"): knee lifts -> swagger front claps.
 b=>{
  const w=swapAt(b),f=body(b,{dip:10,sway:9,lift:8*w,knee:33*(1-w),inward:.16,yaw:.16,pitch:.05});
  const popArms=hit([ARM.punch,ARM.load],b*2,.34,.07,.025);
  const clapFront=hit([ARM.clap,ARM.open],b*2,.3,.06,.02);
  f.L=blend(popArms,clapFront,w);f.R=blend(popArms,clapFront,w);
  f.sp.pitch+=.11*onBeat(b)*(1-w);
  f.hd.nod+=.06*onBeat(b-.14);
  return f;
 },
 // 8. Finale Rave Jump & Victory V-Burst: energetic hops with V-throw -> alternating sky pumps.
 b=>{
  const w=swapAt(b),f=body(b,{dip:13,sway:6+5*w,planted:w<.5,lift:8*w,hop:10*(1-w)+4*w,yaw:.08+.06*w,pitch:.04});
  const veeBurst=hit([ARM.load,ARM.vee],b*2,.33,.08,.025);
  const altL=hit([ARM.up,ARM.fanLo],b*2,.36,.09,.025),altR=hit([ARM.fanLo,ARM.up],b*2,.36,.09,.025);
  f.L=blend(veeBurst,altL,w);f.R=blend(veeBurst,altR,w);
  f.hd.nod-=.045;
  return f;
 }
];
function mirrorFrame(f){return {...f,L:f.R,R:f.L,fL:f.fR,fR:f.fL,shL:f.shR,shR:f.shL,hip:{...f.hip,x:-f.hip.x,roll:-f.hip.roll,yaw:-f.hip.yaw},sp:{...f.sp,roll:-f.sp.roll,twist:-f.sp.twist},hd:{...f.hd,tilt:-f.hd.tilt,turn:-f.hd.turn}};}
// Subtle per-dancer personality so the 5 idols feel like a live crew, not identical clones.
const DANCER_FLAIR=[
 {lag:0,sway:1.05,nod:1.0,tilt:.015},
 {lag:.025,sway:.96,nod:1.06,tilt:-.015},
 {lag:-.02,sway:1.08,nod:1.08,tilt:.02},
 {lag:.03,sway:1.0,nod:.96,tilt:-.02},
 {lag:-.015,sway:1.1,nod:1.1,tilt:.01}
];
export function club(phase,modelIndex,{duration,beats:BEATS}){
 const mirror=modelIndex%2===1;
 const flair=DANCER_FLAIR[modelIndex%DANCER_FLAIR.length];
 const beats=((phase/duration)*BEATS+flair.lag+BEATS)%BEATS,index=Math.floor(beats/8),b=beats-index*8;
 // Smooth 0.75-beat crossfade between 8-counts so transitions feel fluid and musical.
 const frame=blend(MOVES[wrap(index-1,MOVES.length)](b+8),MOVES[wrap(index,MOVES.length)](b),sm(0,.75,b));
 frame.hip.x*=flair.sway;frame.hip.roll*=flair.sway;frame.hd.nod*=flair.nod;frame.hd.tilt+=flair.tilt;
 return mirror?mirrorFrame(frame):frame;
}
