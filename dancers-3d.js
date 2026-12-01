import * as THREE from 'three';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { addSmile, addGlow } from './dancer-expression.js?v=club-rave-2';

const catalog=globalThis.DancerCatalog;let TILE=384;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(2*Math.atan(640/1060)*180/Math.PI,720/1280,5,18000);
const canvas=document.createElement('canvas');
const api={ready:false,error:'',loaded:0,total:5,actors:[],frames:0,canvas,diagnostics:[],choreography:'club-rave-2'};
globalThis.Dancer3D=api;
let renderer,frameActors=[],lastTime=0;
const vector=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),up=vector(0,1,0);
const tmpColor=new THREE.Color(),tmpWhite=new THREE.Color(0xffffff),tmpRimBase=new THREE.Color(0xb6a4ff);
// Soft portrait key, cool fill and a restrained stage rim preserve facial detail.
const light=new THREE.DirectionalLight(0xffeee3,1.65);light.position.set(450,1000,1800);scene.add(light,new THREE.HemisphereLight(0xe6f1ff,0x504366,1.5));
const fill=new THREE.DirectionalLight(0xc5e4ff,.65);fill.position.set(-1000,600,1500);scene.add(fill);
const rim=new THREE.DirectionalLight(0xb6a4ff,1.1);rim.position.set(-1100,700,-500);scene.add(rim);
const loader=new GLTFLoader();
const wandGripGeometry=new THREE.CylinderGeometry(2,2.3,6,8),wandTubeGeometry=new THREE.CylinderGeometry(1.7,1.7,16,10),wandHaloGeometry=new THREE.CylinderGeometry(3.2,3.2,17,10);
function createHandLight(actor){
 const group=new THREE.Group(),grip=new THREE.Mesh(wandGripGeometry,new THREE.MeshBasicMaterial({color:0x182337})),tube=new THREE.Mesh(wandTubeGeometry,new THREE.MeshBasicMaterial({color:0x55ddff})),halo=new THREE.Mesh(wandHaloGeometry,new THREE.MeshBasicMaterial({color:0x55ddff,transparent:true,opacity:.18,depthWrite:false,blending:THREE.AdditiveBlending}));
 grip.position.y=1;tube.position.y=12;halo.position.y=12;group.add(grip,tube,halo);actor.add(group);return {group,tube,halo};
}

function autoRig(sceneRoot){
 sceneRoot.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(sceneRoot,true),size=bounds.getSize(vector()),center=bounds.getCenter(vector()),height=catalog.height;
 const normalize=new THREE.Matrix4().makeScale(height/size.y,height/size.y,height/size.y);
 normalize.setPosition(-center.x*height/size.y,-bounds.min.y*height/size.y,-center.z*height/size.y);
 const definitions=[
  ['hips',null,0,.54,0],['spine','hips',0,.63,0],['chest','spine',0,.76,0],['neck','chest',0,.84,0],['head','neck',0,.90,0],
  ['leftUpper','chest',.105,.79,0],['leftElbow','leftUpper',.225,.67,0],['leftWrist','leftElbow',.33,.55,0],
  ['rightUpper','chest',-.105,.79,0],['rightElbow','rightUpper',-.225,.67,0],['rightWrist','rightElbow',-.33,.55,0],
  ['leftThigh','hips',.055,.53,0],['leftKnee','leftThigh',.06,.30,0],['leftAnkle','leftKnee',.065,.065,.01],
  ['rightThigh','hips',-.055,.53,0],['rightKnee','rightThigh',-.06,.30,0],['rightAnkle','rightKnee',-.065,.065,.01]
 ];
 const root=new THREE.Group(),bones={},points={},list=[];
 for(const [name,parent,x,y,z] of definitions){const bone=new THREE.Bone();bone.name='Auto_'+name;points[name]=vector(x*height,y*height,z*height);bone.position.copy(points[name]).sub(parent?points[parent]:vector());bones[name]=bone;list.push(bone);(parent?bones[parent]:root).add(bone);}
 root.updateMatrixWorld(true);const skeleton=new THREE.Skeleton(list),segments=definitions.filter(d=>d[1]).map(([name,parent])=>({name:parent,index:list.indexOf(bones[parent]),a:points[parent],b:points[name]}));
 const meshes=[];sceneRoot.traverse(o=>{if(o.isMesh)meshes.push(o);});
 for(const mesh of meshes){
  const geometry=mesh.geometry.clone();geometry.applyMatrix4(new THREE.Matrix4().multiplyMatrices(normalize,mesh.matrixWorld));
  const positions=geometry.attributes.position,indices=new Uint16Array(positions.count*4),weights=new Float32Array(positions.count*4),p=vector();
  for(let i=0;i<positions.count;i++){
   p.fromBufferAttribute(positions,i);let candidates;
   if(p.y>height*.845)candidates=[{index:list.indexOf(bones.head),distance:0}];
   else{
    const arm=Math.abs(p.x)>height*.13&&p.y>height*.48;
    candidates=segments.filter(s=>arm?/Upper|Elbow|Wrist/.test(s.name)&&((p.x>0)===s.name.startsWith('left')):p.y<height*.51?/Thigh|Knee|Ankle/.test(s.name)&&((p.x>0)===s.name.startsWith('left')):!/(Upper|Elbow|Wrist|Thigh|Knee|Ankle)/.test(s.name)).map(s=>{
     const ab=s.b.clone().sub(s.a),along=THREE.MathUtils.clamp(p.clone().sub(s.a).dot(ab)/ab.lengthSq(),0,1);return {index:s.index,distance:p.distanceToSquared(s.a.clone().addScaledVector(ab,along))};
    }).sort((a,b)=>a.distance-b.distance).slice(0,3);
   }
   const values=candidates.map(c=>1/Math.pow(c.distance+height*height*.0001,2)),total=values.reduce((a,b)=>a+b,0);
   for(let j=0;j<candidates.length;j++){indices[i*4+j]=candidates[j].index;weights[i*4+j]=values[j]/total;}
   if(p.y<height*.12){
    // The OBJ has no original foot weights. Bind soles to the ankle, not the calf.
    const footWeight=1-THREE.MathUtils.smoothstep(p.y,height*.065,height*.12),ankle=bones[p.x>=0?'leftAnkle':'rightAnkle'];
    for(let j=0;j<3;j++)weights[i*4+j]*=1-footWeight;
    indices[i*4+3]=list.indexOf(ankle);weights[i*4+3]=footWeight;
   }
  }
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indices,4));geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  const skinned=new THREE.SkinnedMesh(geometry,mesh.material);skinned.name=mesh.name;skinned.frustumCulled=false;skinned.bind(skeleton);root.add(skinned);
 }
 return {root,bones,autoRig:true};
}

function identifyBones(gltf,root,key){
 const all=[];root.traverse(o=>{if(o.isBone)all.push(o);});
 const named=regex=>all.find(b=>regex.test(b.name));
 const byIndex=index=>{let found;root.traverse(o=>{if(gltf.parser.associations.get(o)?.nodes===index)found=o;});return found;};
 if(key==='neuvillette')return {spine:byIndex(194),chest:byIndex(195),neck:byIndex(196),head:byIndex(197),leftShoulder:byIndex(299),leftUpper:byIndex(301),leftElbow:byIndex(303),leftWrist:byIndex(305),rightShoulder:byIndex(337),rightUpper:byIndex(339),rightElbow:byIndex(341),rightWrist:byIndex(343),leftThigh:byIndex(190),leftKnee:byIndex(191),leftAnkle:byIndex(192),rightThigh:byIndex(186),rightKnee:byIndex(187),rightAnkle:byIndex(188)};
 if(key==='flins'){
  const result={spine:named(/^Bip001[ _]Spine_/),midSpine:named(/^Bip001[ _]Spine1_/),chest:named(/^Bip001[ _]Spine2_/),neck:named(/^Bip001[ _]Neck_/),head:named(/^Bip001[ _]Head_/)};
  for(const [side,label] of [['left','L'],['right','R']]){
   result[side+'Shoulder']=named(new RegExp('^Bip001[ _]'+label+'[ _]Clavicle_'));
   for(const [part,name] of [['Upper','UpperArm'],['Elbow','Forearm'],['Wrist','Hand'],['Thigh','Thigh'],['Knee','Calf'],['Ankle','Foot']])result[side+part]=named(new RegExp('^Bip001[ _]'+label+'[ _]'+name+'_'));
  }
  return result;
 }
 const result={spine:named(/^Spine_/),chest:named(/^Chest_/),neck:named(/^Neck_/),head:named(/^Head_/)};
 for(const side of ['left','right']){
  result[side+'Shoulder']=named(new RegExp('^'+side[0].toUpperCase()+side.slice(1)+'[ _]shoulder_'));
  for(const [part,name] of [['Upper','arm'],['Elbow','elbow'],['Wrist','wrist'],['Thigh','leg'],['Knee','knee'],['Ankle','ankle']])result[side+part]=named(new RegExp('^'+side[0].toUpperCase()+side.slice(1)+'[ _]'+name+'_'));
 }
 return result;
}

function resizeTextures(root){
 const seen=new Set();root.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(m.map&&!seen.has(m.map)){seen.add(m.map);const image=m.map.image;if(image?.width>2048||image?.height>2048){const scale=2048/Math.max(image.width,image.height),a=document.createElement('canvas');a.width=Math.round(image.width*scale);a.height=Math.round(image.height*scale);a.getContext('2d').drawImage(image,0,0,a.width,a.height);m.map.image=a;m.map.needsUpdate=true;}m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}
   if(m.opacity>=.99){m.transparent=false;m.alphaTest=Math.max(m.alphaTest,.25);m.depthWrite=true;}
   m.side=THREE.DoubleSide;if(m.isMeshStandardMaterial){m.roughness=.85;m.metalness=0;}
  }
 });
}

async function loadActor(model){
 const gltf=await loader.loadAsync('/model_3d/Nam/'+model.file),actor=new THREE.Group();let root=gltf.scene,bones,auto=false;
 root.updateMatrixWorld(true);
 if(model.id==='childe'){const rig=autoRig(root);root=rig.root;bones=rig.bones;auto=true;actor.add(root);}
 else{
  root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
  const bounds=new THREE.Box3().setFromObject(root,true),size=bounds.getSize(vector()),center=bounds.getCenter(vector());
  const normalized=new THREE.Group(),scale=catalog.height/size.y;normalized.scale.setScalar(scale);normalized.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);normalized.add(root);actor.add(normalized);bones=identifyBones(gltf,root,model.id);
 }
 resizeTextures(root);scene.add(actor);actor.updateMatrixWorld(true);
 const rest=[];root.traverse(o=>{if(o.isBone)rest.push({bone:o,quaternion:o.quaternion.clone(),position:o.position.clone()});});
 const missing=['leftUpper','leftElbow','leftWrist','rightUpper','rightElbow','rightWrist','leftThigh','leftKnee','leftAnkle','rightThigh','rightKnee','rightAnkle'].filter(k=>!bones[k]);
 if(missing.length)throw Error(model.name+': missing joints '+missing.join(', '));
 const feet=[bones.leftAnkle,bones.rightAnkle].map(b=>actor.worldToLocal(b.getWorldPosition(vector()))),footHeight=Math.min(...feet.map(p=>p.y));
 const poseRest=[...new Set(Object.values(bones).filter(Boolean))].map(bone=>({bone,quaternion:bone.quaternion.clone(),position:bone.position.clone()}));
 const legs={};for(const side of ['left','right']){
  const upper=bones[side+'Thigh'],knee=bones[side+'Knee'],ankle=bones[side+'Ankle'],a=upper.getWorldPosition(vector()),b=knee.getWorldPosition(vector()),p=ankle.getWorldPosition(vector());
  legs[side]={upper,knee,ankle,base:p.clone(),upperLength:a.distanceTo(b),lowerLength:b.distanceTo(p),neutral:ankle.getWorldQuaternion(new THREE.Quaternion())};
 }
 const animated=new Set(poseRest.map(r=>r.bone));root.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=animated.has(o);});
 // Gift reaction: a synthetic smile morph and a floor uplight applied in the shader.
 const smile=addSmile(actor,root,model.mouth),glow=addGlow(root,catalog.height);glow.uGlowTint.value.set(model.color);
 const entry={model,actor,root,bones,rest,poseRest,legs,footHeight,auto,smile,glow,trail:[[],[]],motion:[],handLight:createHandLight(actor)};actor.visible=false;api.loaded++;
 await bakeMotion(entry);
 api.diagnostics.push({id:model.id,autoRig:auto,bones:rest.length,footHeight,limbs:Object.fromEntries(Object.entries(bones).filter(([,b])=>b).map(([k,b])=>[k,b.name]))});
 return entry;
}

// ---------- Club & Bar Rave Choreography (club-rave-2) ----------
// One loop = 64 beats = eight 2-part 8-counts (16 club/bar phrases). Every move
// is a pure periodic function of the beat, so the loop is seamless and all five
// dancers stay tightly locked to the rhythm while moving organically.
const BEATS=64,BAKE_FPS=30,FRAMES=Math.round(catalog.duration*BAKE_FPS);
const clamp01=x=>Math.min(1,Math.max(0,x)),sm=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b);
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
function danceFrame(phase,mirror,modelIndex=0){
 const flair=DANCER_FLAIR[modelIndex%DANCER_FLAIR.length];
 const beats=((phase/catalog.duration)*BEATS+flair.lag+BEATS)%BEATS,index=Math.floor(beats/8),b=beats-index*8;
 // Smooth 0.75-beat crossfade between 8-counts so transitions feel fluid and musical.
 const frame=blend(MOVES[wrap(index-1,MOVES.length)](b+8),MOVES[wrap(index,MOVES.length)](b),sm(0,.75,b));
 frame.hip.x*=flair.sway;frame.hip.roll*=flair.sway;frame.hd.nod*=flair.nod;frame.hd.tilt+=flair.tilt;
 return mirror?mirrorFrame(frame):frame;
}
function solveArms(entry,frame,right,forward){
 const {actor,bones}=entry,H=catalog.height;
 const local=bone=>actor.worldToLocal(bone.getWorldPosition(vector()));
 const left=local(bones.leftUpper),rightS=local(bones.rightUpper),cx=(left.x+rightS.x)/2,cz=(left.z+rightS.z)/2+3;
 // Chest/belly volume measured from the shoulders, so it fits each model's own depth.
 const inside=(p,m=0)=>p.y>H*.42&&p.y<H*.76&&Math.abs(p.x-cx)<20+m&&p.z<cz+18+m&&p.z>cz-22;
 for(const side of ['left','right']){
  const upper=bones[side+'Upper'],elbow=bones[side+'Elbow'],wrist=bones[side+'Wrist'],a=local(upper),l1=a.distanceTo(local(elbow)),l2=local(elbow).distanceTo(local(wrist)),sign=side==='left'?1:-1,reach=l1+l2;
  const pose=side==='left'?frame.L:frame.R;
  const target=vector(a.x+sign*pose.h[0]*reach,a.y+pose.h[1]*reach,a.z+pose.h[2]*reach),hint=vector(a.x+sign*pose.e[0]*l1,a.y+pose.e[1]*l1,a.z+pose.e[2]*l1);
  if(inside(target,6))target.z=cz+26;
  if(inside(hint,4)){hint.x=cx+sign*Math.max(32,Math.abs(hint.x-cx));hint.z=Math.max(hint.z,cz+8);}
  let joint;
  for(let pass=0;pass<5;pass++){
   const delta=target.clone().sub(a),distance=THREE.MathUtils.clamp(delta.length(),Math.abs(l1-l2)+2,reach*.97),axis=delta.normalize();
   target.copy(a).addScaledVector(axis,distance);
   const pole=hint.clone().sub(a),bend=pole.addScaledVector(axis,-pole.dot(axis));
   if(bend.lengthSq()<.01)bend.set(sign,-.5,.3).addScaledVector(axis,-vector(sign,-.5,.3).dot(axis));bend.normalize();
   const along=(l1*l1-l2*l2+distance*distance)/(2*distance),rise=Math.sqrt(Math.max(0,l1*l1-along*along));
   joint=a.clone().addScaledVector(axis,along).addScaledVector(bend,rise);
   let blocked=false;
   for(const [from,to,startAt] of [[a,joint,.4],[joint,target,0]])for(let t=startAt;t<=1;t+=.1)if(inside(from.clone().lerp(to,t)))blocked=true;
   if(!blocked)break;
   target.z+=12;hint.z+=14;hint.x=cx+sign*Math.max(34,Math.abs(hint.x-cx));
  }
  aim(upper,elbow,joint.clone().sub(a),actor);aim(elbow,wrist,target.clone().sub(local(elbow)),actor);
  // Expressive wrist articulation: reset to clean forearm alignment, then apply fluid flick/fan/twist.
  const rest=entry.poseRest.find(r=>r.bone===wrist);wrist.quaternion.copy(rest.quaternion);wrist.updateWorldMatrix(false,false);
  if(pose.w){
   const [flickUp,fanSide,twist]=pose.w;
   if(Math.abs(flickUp)>.005)worldRotate(wrist,right,THREE.MathUtils.clamp(flickUp,-.36,.36));
   if(Math.abs(fanSide)>.005)worldRotate(wrist,forward,THREE.MathUtils.clamp(sign*fanSide,-.36,.36));
   if(Math.abs(twist)>.005){
    const forearmAxis=wrist.getWorldPosition(vector()).sub(elbow.getWorldPosition(vector())).normalize();
    if(forearmAxis.lengthSq()>.5)worldRotate(wrist,forearmAxis,THREE.MathUtils.clamp(sign*twist,-.32,.32));
   }
  }
 }
}
function worldRotate(bone,axis,angle){
 if(!bone)return;const current=bone.getWorldQuaternion(new THREE.Quaternion()),parent=bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
 bone.quaternion.copy(parent.multiply(new THREE.Quaternion().setFromAxisAngle(axis,angle).multiply(current)));bone.updateWorldMatrix(false,true,true);
}
function aim(bone,child,direction,actor){
 const from=child.getWorldPosition(vector()).sub(bone.getWorldPosition(vector())).normalize(),to=direction.clone().normalize();if(actor)to.applyQuaternion(actor.quaternion);
 if(!Number.isFinite(to.x)||from.lengthSq()<.1||to.lengthSq()<.1)return;
 // Imported rigs may contain reflected/scaled parent nodes. Transform directions
 // through the actual parent matrix instead of decomposing its world quaternion.
 const parentInverse=bone.parent.matrixWorld.clone().invert();from.transformDirection(parentInverse);to.transformDirection(parentInverse);
 bone.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(from,to));bone.updateWorldMatrix(false,true,true);
}
function solvePose(entry,phase){
 const {actor,bones,poseRest,legs}=entry,modelIndex=catalog.models.findIndex(m=>m.id===entry.model.id),f=danceFrame(phase,modelIndex%2===1,modelIndex);
 for(const item of poseRest){item.bone.quaternion.copy(item.quaternion);item.bone.position.copy(item.position);}
 const yaw=f.hip.yaw;
 actor.rotation.order='YXZ';
 actor.position.set(f.hip.x,-8+f.hip.y,f.hip.z);actor.rotation.set(f.hip.pitch||0,yaw,f.hip.roll);actor.updateMatrixWorld(true);
 const right=vector(1,0,0).applyQuaternion(actor.quaternion),forward=vector(0,0,1).applyQuaternion(actor.quaternion);
 // Multi-segment spine wave & contrapposto: lower spine -> midSpine -> chest cascade.
 const chest=bones.chest&&bones.chest!==bones.spine?bones.chest:null;
 const mid=bones.midSpine&&bones.midSpine!==bones.spine&&bones.midSpine!==chest?bones.midSpine:null;
 const twistTotal=f.sp.twist-yaw*.62;
 worldRotate(bones.spine,up,twistTotal*(mid?.4:.55));
 worldRotate(bones.spine,right,f.sp.pitch*(mid?.6:.75));
 worldRotate(bones.spine,forward,f.sp.roll*.35);
 if(mid){
  worldRotate(mid,up,twistTotal*.3);
  worldRotate(mid,right,f.sp.pitch*.4+f.sp.pitch2*.35);
  worldRotate(mid,forward,f.sp.roll*.35);
 }
 if(chest){
  worldRotate(chest,up,twistTotal*(mid?.3:.45));
  worldRotate(chest,right,f.sp.pitch2*(mid?.65:1));
  worldRotate(chest,forward,f.sp.roll*(mid?.3:.65));
 }else{
  worldRotate(bones.spine,forward,f.sp.roll*.65);
 }
 // Natural clavicle / shoulder elevation & pop (scapular-humeral rhythm + shimmy).
 for(const side of ['left','right']){
  const clav=bones[side+'Shoulder'];if(!clav)continue;
  const sign=side==='left'?1:-1,pose=side==='left'?f.L:f.R,sh=side==='left'?f.shL:f.shR;
  const autoLift=pose.h[1]>.12?Math.min(.15,(pose.h[1]-.12)*.17):0;
  const lift=THREE.MathUtils.clamp(autoLift+(sh?.[0]||0),-.12,.22);
  const fwd=THREE.MathUtils.clamp((sh?.[1]||0)+(pose.h[2]-.35)*.08,-.14,.16);
  if(Math.abs(lift)>.003)worldRotate(clav,forward,sign*lift);
  if(Math.abs(fwd)>.003)worldRotate(clav,up,-sign*fwd);
 }
 // Two-bone leg IK. Feet stay planted facing the audience while the hips twist above them.
 const centerX=(legs.left.base.x+legs.right.base.x)/2,centerZ=(legs.left.base.z+legs.right.base.z)/2,half=THREE.MathUtils.clamp(Math.abs(legs.left.base.x-legs.right.base.x)/2+13,23,28),targets={};
 let lowerBody=0;
 for(const side of ['left','right']){
  const leg=legs[side],foot=side==='left'?f.fL:f.fR,sign=side==='left'?1:-1;
  const target=vector(centerX+sign*(half*foot.o),leg.base.y+Math.max(0,foot.l),centerZ+foot.f);
  const hipPoint=leg.upper.getWorldPosition(vector()),reach=(leg.upperLength+leg.lowerLength)*.985,horizontal=(hipPoint.x-target.x)**2+(hipPoint.z-target.z)**2;
  lowerBody=Math.max(lowerBody,hipPoint.y-target.y-Math.sqrt(Math.max(1,reach*reach-horizontal)));targets[side]=target;
 }
 actor.position.y-=Math.max(0,lowerBody);actor.updateMatrixWorld(true);
 for(const side of ['left','right']){
  const leg=legs[side],hipPoint=leg.upper.getWorldPosition(vector()),target=targets[side],delta=target.clone().sub(hipPoint),distance=THREE.MathUtils.clamp(delta.length(),Math.abs(leg.upperLength-leg.lowerLength)+.1,(leg.upperLength+leg.lowerLength)*.999),axis=delta.normalize();
  // Knees track over the toes, opening slightly outwards like a real club bounce.
  const pole=vector((side==='left'?1:-1)*.32,0,1),bend=pole.addScaledVector(axis,-pole.dot(axis)).normalize(),along=(leg.upperLength**2-leg.lowerLength**2+distance**2)/(2*distance),rise=Math.sqrt(Math.max(0,leg.upperLength**2-along**2));
  const knee=hipPoint.clone().addScaledVector(axis,along).addScaledVector(bend,rise);
  aim(leg.upper,leg.knee,knee.clone().sub(hipPoint));aim(leg.knee,leg.ankle,target.clone().sub(leg.knee.getWorldPosition(vector())));
  const parent=leg.ankle.parent.getWorldQuaternion(new THREE.Quaternion()).invert();leg.ankle.quaternion.copy(parent.multiply(leg.neutral));leg.ankle.updateWorldMatrix(false,false);
 }
 solveArms(entry,f,right,forward);
 // Neck + Head cascade: split motion across neck (40%) and head (60%) for fluid follow-through.
 const headYaw=-yaw*.5-f.sp.twist*.72+f.hd.turn;
 if(bones.neck){
  worldRotate(bones.neck,up,headYaw*.38);
  worldRotate(bones.neck,right,f.hd.nod*.42);
  worldRotate(bones.neck,forward,f.hd.tilt*.4);
 }
 if(bones.head){
  const share=bones.neck?.62:1;
  worldRotate(bones.head,up,headYaw*share);
  worldRotate(bones.head,right,f.hd.nod*(bones.neck?.58:1));
  worldRotate(bones.head,forward,f.hd.tilt*(bones.neck?.6:1));
 }
 actor.updateMatrixWorld(true);
 entry.handRange??={min:Infinity,max:-Infinity};for(const side of ['left','right']){const y=actor.worldToLocal(bones[side+'Wrist'].getWorldPosition(vector())).y;entry.handRange.min=Math.min(entry.handRange.min,y);entry.handRange.max=Math.max(entry.handRange.max,y);}
 return {position:actor.position.clone(),quaternion:actor.quaternion.clone(),bones:poseRest.map(r=>r.bone.quaternion.clone())};
}
async function bakeMotion(entry){
 for(let i=0;i<=FRAMES;i++){
  entry.motion.push(solvePose(entry,i===FRAMES?0:i/FRAMES*catalog.duration));
  if(i%32===31)await new Promise(r=>setTimeout(r,0));
 }
 entry.actor.visible=false;
}
function poseActor(entry,placement,time,paused){
 entry.placement=placement;
 const {actor,bones,poseRest,motion}=entry,at=Math.min(FRAMES-1e-6,placement.phase/catalog.duration*FRAMES),index=Math.floor(at),a=motion[index],b=motion[index+1],blend=at-index;
 actor.position.copy(a.position).lerp(b.position,blend).add(vector(placement.x,placement.y,placement.z));actor.quaternion.copy(a.quaternion).slerp(b.quaternion,blend);
 for(let i=0;i<poseRest.length;i++)poseRest[i].bone.quaternion.copy(a.bones[i]).slerp(b.bones[i],blend);
 actor.updateMatrixWorld(true);
 // Gift reaction: bright smile, playful rhythmic head engagement & hyped shoulder bounce.
 const glow=placement.glow||0;
 for(const mesh of entry.smile)mesh.morphTargetInfluences[0]=glow;
 entry.glow.uGlow.value=glow;entry.glow.uGlowFloor.value=actor.position.y;
 if(glow>0){
  const beatAngle=time/1000*Math.PI*148/60,nod=.045*Math.pow(.5+.5*Math.cos(beatAngle*2),1.5),tilt=Math.sin(beatAngle)*.055;
  const rightAxis=vector(1,0,0).applyQuaternion(actor.quaternion),fwdAxis=vector(0,0,1).applyQuaternion(actor.quaternion);
  if(bones.neck){
   worldRotate(bones.neck,rightAxis,(.015+nod*.4)*glow);
   worldRotate(bones.neck,fwdAxis,(.04+tilt*.4)*glow);
  }
  if(bones.head){
   worldRotate(bones.head,rightAxis,(.03+nod*.6)*glow);
   worldRotate(bones.head,fwdAxis,(.095+tilt*.6)*glow);
  }
  if(bones.leftShoulder)worldRotate(bones.leftShoulder,fwdAxis,(.04+.035*Math.sin(beatAngle*2))*glow);
  if(bones.rightShoulder)worldRotate(bones.rightShoulder,fwdAxis,-(.04-.035*Math.sin(beatAngle*2))*glow);
 }
 entry.hands=[bones.leftWrist,bones.rightWrist].map(b=>b.getWorldPosition(vector()).toArray());
 const hand=actor.worldToLocal(bones.rightWrist.getWorldPosition(vector())),forearm=actor.worldToLocal(bones.rightElbow.getWorldPosition(vector())),axis=hand.clone().sub(forearm).normalize();
 entry.handLight.group.position.copy(hand).addScaledVector(axis,5);entry.handLight.group.quaternion.setFromUnitVectors(up,axis);entry.handLight.group.updateMatrixWorld(true);
 if(paused)for(const trail of entry.trail)trail.length=0;
 if(!paused)for(let side=0;side<2;side++){
  const trail=entry.trail[side];if(time<(trail.at(-1)?.time||0)||time-(trail.at(-1)?.time||time)>1000)trail.length=0;
  if(!trail.length||time-trail.at(-1).time>=40)trail.push({point:entry.hands[side],time});
  while(trail.length&&time-trail[0].time>700)trail.shift();
 }
}

api.prepare=(pose,time,config,colors=['#ee38c8','#38dcff','#7650ff'])=>{
 if(!api.ready||config?.enabled===false){frameActors=[];return;}
 const placements=catalog.formation(config,time),phase=catalog.clock(config,time).phase;
 const desired=Math.max(...placements.map(p=>globalThis.ClubCamera.project([p.x,p.y,p.z],pose).scale*390*1.5)),need=desired*1.3,sizes=[384,512,768,1024],tile=need<=TILE&&need>=TILE*.7?TILE:sizes.find(s=>s>=need)||1024;
 if(tile!==TILE){TILE=tile;renderer.setSize(TILE*5,TILE,false);}
 camera.position.set((pose.targetX||0)+Math.sin(pose.yaw)*pose.distance,pose.height,(pose.targetZ??450)+Math.cos(pose.yaw)*pose.distance);
 camera.lookAt(pose.targetX||0,pose.targetY??55,pose.targetZ??450);camera.zoom=pose.zoom||1;
 // Sync stage rim light color & pulse with club lighting so 3D dancers blend into the room.
 const beat=time/1000*148/60,pulse=.65+.35*Math.pow(1-beat%1,2);
 tmpColor.set(colors[Math.floor(beat)%colors.length]);
 rim.color.copy(tmpRimBase).lerp(tmpColor,.55);rim.intensity=1.05+.35*pulse;
 renderer.setScissorTest(false);renderer.setViewport(0,0,TILE*5,TILE);renderer.clear(true,true,true);renderer.setScissorTest(true);
 frameActors=[];
 for(const actor of api.actors)actor.actor.visible=false;
 for(const [index,placement] of placements.entries()){
  const entry=api.actors.find(a=>a.model.id===placement.id);if(!entry)continue;
  const p=globalThis.ClubCamera.project([placement.x,placement.y,placement.z],pose),fullW=360*p.scale,fullH=390*p.scale;
  // Render only the visible crop: close-ups no longer stretch a tiny full-body sprite.
  const x=Math.max(-20,p.x-fullW/2),y=Math.max(-20,p.y-fullH*.88),w=Math.min(740,p.x+fullW/2)-x,h=Math.min(1300,p.y+fullH*.12)-y;
  if(p.depth<100||w<=0||h<=0){for(const trail of entry.trail)trail.length=0;continue;}
  const focus=config.focus,glow=focus&&focus.slot===placement.slot&&time>=focus.startedAt&&time<focus.until?THREE.MathUtils.smoothstep(Math.min((time-focus.startedAt)/700,(focus.until-time)/800),0,1):0;
  poseActor(entry,{...placement,phase,glow},time,config.pausedAt!==null);entry.actor.visible=true;
  entry.handLight.tube.material.color.copy(tmpColor).lerp(tmpWhite,.25*pulse);entry.handLight.halo.material.color.copy(tmpColor);entry.handLight.halo.material.opacity=.12+.16*pulse;
  camera.setViewOffset(720,1280,x-(pose.shiftX||0),y+140,w,h);camera.updateProjectionMatrix();
  renderer.setViewport(index*TILE,0,TILE,TILE);renderer.setScissor(index*TILE,0,TILE,TILE);renderer.render(scene,camera);
  entry.actor.visible=false;
  frameActors.push({entry,placement,index,glow,bounds:{x,y,w,h},point:p});
 }
 renderer.setScissorTest(false);api.frames++;lastTime=time;
};
api.draw=(c,id)=>{
 const frame=frameActors.find(f=>f.placement.id===id);if(!frame)return false;
 const {entry,placement,index,glow,bounds:{x,y,w,h},point:p}=frame;
 if(glow>0)drawUplight(c,frame,false);
 c.save();c.globalCompositeOperation='screen';
 const color=placement.color,gradient=c.createRadialGradient(p.x,p.y,1,p.x,p.y,Math.max(2,80*p.scale));gradient.addColorStop(0,color+'65');gradient.addColorStop(1,color+'00');c.fillStyle=gradient;c.beginPath();c.ellipse(p.x,p.y,80*p.scale,28*p.scale,0,0,Math.PI*2);c.fill();
 // Two-pass additive neon ring & hand trails (avoids expensive per-segment shadowBlur).
 c.strokeStyle=color;c.lineCap='round';
 c.globalAlpha=.28;c.lineWidth=6;c.beginPath();c.ellipse(p.x,p.y,62*p.scale,18*p.scale,0,0,Math.PI*2);c.stroke();
 c.globalAlpha=.92;c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y,62*p.scale,18*p.scale,0,0,Math.PI*2);c.stroke();
 for(const trail of entry.trail)if(trail.length>1){
  const pts=trail.map(pt=>globalThis.ClubCamera.project(pt.point,api.pose));
  for(let i=1;i<pts.length;i++){
   const alpha=Math.max(0,1-(lastTime-trail[i].time)/700);if(alpha<=.02)continue;
   const a=pts[i-1],b=pts[i],lw=2.2+2.6*p.scale;
   c.globalAlpha=alpha*.24;c.lineWidth=lw*2.6;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
   c.globalAlpha=alpha*.72;c.lineWidth=lw;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
  }
  const hand=pts[pts.length-1],r=2.5+2*p.scale;
  c.globalAlpha=.3;c.fillStyle=color;c.beginPath();c.arc(hand.x,hand.y,r*2.4,0,Math.PI*2);c.fill();
  c.globalAlpha=.92;c.fillStyle='#ffffff';c.beginPath();c.arc(hand.x,hand.y,r*.85,0,Math.PI*2);c.fill();
 }
 c.restore();
 if(placement.moving){c.save();c.globalAlpha=.12;for(let i=1;i<=2;i++)c.drawImage(canvas,index*TILE,0,TILE,TILE,x-i*14,y+i*3,w,h);c.restore();}
 c.drawImage(canvas,index*TILE,0,TILE,TILE,x,y,w,h);
 if(glow>0)drawUplight(c,frame,true);
 return true;
};
// Floor spotlight in front of the gifted dancer, shining up onto the face.
function drawUplight(c,{placement,glow,point:p},front){
 const project=point=>globalThis.ClubCamera.project(point,api.pose),color=placement.color,t=lastTime/1000;
 const lamp=project([placement.x,placement.y,placement.z+46]),top=project([placement.x,placement.y+catalog.height*1.05,placement.z]),s=p.scale;
 c.save();c.globalCompositeOperation='screen';
 if(!front){
  // Wide cone behind the body, rising from the lamp and fading towards the head.
  const spread=95*s,cone=c.createLinearGradient(0,lamp.y,0,top.y);
  cone.addColorStop(0,`rgba(255,244,226,${.5*glow})`);cone.addColorStop(.55,color+Math.round(70*glow).toString(16).padStart(2,'0'));cone.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=cone;c.beginPath();c.moveTo(lamp.x-14*s,lamp.y);c.lineTo(top.x-spread,top.y);c.lineTo(top.x+spread,top.y);c.lineTo(lamp.x+14*s,lamp.y);c.closePath();c.fill();
  const pool=c.createRadialGradient(p.x,p.y,1,p.x,p.y,120*s);pool.addColorStop(0,`rgba(255,248,236,${.75*glow})`);pool.addColorStop(.45,color+Math.round(110*glow).toString(16).padStart(2,'0'));pool.addColorStop(1,color+'00');
  c.fillStyle=pool;c.beginPath();c.ellipse(p.x,p.y,120*s,38*s,0,0,Math.PI*2);c.fill();
  // Motes drifting up through the beam.
  c.fillStyle='#fff8ea';
  for(let i=0;i<14;i++){const k=(t*.35+i*.137)%1,side=Math.sin(i*12.9898)*.8,px=lamp.x+(top.x-lamp.x)*k+side*spread*k,py=lamp.y+(top.y-lamp.y)*k;c.globalAlpha=glow*Math.sin(k*Math.PI)*.8;c.beginPath();c.arc(px,py,(1.2+1.6*((i*7)%3)/2)*Math.max(.6,s),0,Math.PI*2);c.fill();}
 }else{
  // The lamp itself: a bright lens on the floor in front of the feet.
  c.globalAlpha=glow;c.shadowColor=color;c.shadowBlur=24*s;
  const lens=c.createRadialGradient(lamp.x,lamp.y,0,lamp.x,lamp.y,34*s);lens.addColorStop(0,'rgba(255,255,255,.95)');lens.addColorStop(.3,'rgba(255,240,215,.75)');lens.addColorStop(1,color+'00');
  c.fillStyle=lens;c.beginPath();c.ellipse(lamp.x,lamp.y,34*s,13*s,0,0,Math.PI*2);c.fill();
  c.fillStyle='#ffffff';c.beginPath();c.ellipse(lamp.x,lamp.y,9*s,3.5*s,0,0,Math.PI*2);c.fill();
 }
 c.restore();
}
api.drawLabel=(c,id)=>{
 const frame=frameActors.find(f=>f.placement.id===id);if(!frame||frame.point.depth<100)return;
 const {placement,point:p}=frame,color=placement.color;
 const label=globalThis.ClubCamera.project([placement.x,placement.y+catalog.height+23,placement.z],api.pose);
 label.y=Math.max(55,label.y);
 c.save();c.textAlign='center';c.lineJoin='round';c.strokeStyle='#06101c';c.lineWidth=3;c.font=`900 ${Math.min(30,Math.max(14,25*p.scale))}px Segoe UI`;
 const width=c.measureText('DANCER '+placement.slot).width+14;c.fillStyle='#081321db';c.beginPath();c.roundRect(label.x-width/2,label.y-23,width,35,6);c.fill();
 c.strokeText('DANCER '+placement.slot,label.x,label.y-6);c.fillStyle=color;c.fillText('DANCER '+placement.slot,label.x,label.y-6);
 c.font=`600 ${Math.min(18,Math.max(9,16*p.scale))}px Segoe UI`;c.strokeText(placement.name,label.x,label.y+6);c.fillStyle='#f3f8ff';c.fillText(placement.name,label.x,label.y+6);c.restore();
};
api.bounds=id=>{const frame=frameActors.find(f=>f.placement.id===id);if(!frame)return undefined;const pad=frame.glow>0?130*frame.point.scale:0;return {x:frame.bounds.x-8-pad,y:frame.bounds.y-16-pad,width:frame.bounds.w+16+pad*2,height:frame.bounds.h+32+pad*2};};
api.inspectLegs=()=>api.actors.flatMap(entry=>Object.entries(entry.legs).map(([side,leg])=>{
 const hip=leg.upper.getWorldPosition(vector()),knee=leg.knee.getWorldPosition(vector()),foot=leg.ankle.getWorldPosition(vector()),a=knee.clone().sub(hip).normalize(),b=foot.clone().sub(knee).normalize();
 const desired=leg.neutral.clone(),actual=leg.ankle.getWorldQuaternion(new THREE.Quaternion());
 return {id:entry.model.id,side,ground:foot.y-(entry.placement?.y||0)-leg.base.y,knee:Math.acos(THREE.MathUtils.clamp(a.dot(b),-1,1))*180/Math.PI,tilt:desired.angleTo(actual)*180/Math.PI};
}));
const prepare=api.prepare;api.prepare=(pose,...args)=>{api.pose=pose;try{prepare(pose,...args);}catch(error){api.error=error.message;console.error('Dancer 3D render:',error);}};

(async()=>{
 try{
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(1);renderer.setSize(TILE*5,TILE,false);renderer.setClearColor(0x000000,0);renderer.autoClear=false;renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  // Sequential decoding limits simultaneous model/texture allocations.
  for(const model of catalog.models)api.actors.push(await loadActor(model));
  scene.updateMatrixWorld(true);scene.matrixWorldAutoUpdate=false;
  api.ready=true;
 }catch(error){api.error=error.message;console.error('Không tải được đội hình 3D:',error);}
})();
