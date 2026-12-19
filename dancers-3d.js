import * as THREE from 'three';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { addSmile, addGlow, portraitBackdrop, portraitDetails, portraitName } from './dancer-expression.js?v=portrait-2';

import {club} from './choreography/club.js';
import {challenge,subdivision} from './choreography/challenge.js';
import {langLa} from './choreography/lang-la.js';
import {sm} from './choreography/common.js';

const routines={club,challenge,langLa};
const TRAIL_MS=275;
const catalog=globalThis.DancerCatalog;let TILE=384;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(2*Math.atan(640/1060)*180/Math.PI,720/1280,5,18000);
const canvas=document.createElement('canvas');
const api={ready:false,error:'',loaded:0,total:catalog.models.length,actors:[],frames:0,canvas,diagnostics:[],choreography:null};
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
  // Shoulder, elbow and glove cuff in the imported A-pose. The fingertips
  // extend another 24 units beyond the wrist.
  ['leftUpper','chest',.088,.785,.024],['leftElbow','leftUpper',.174,.695,.028],['leftWrist','leftElbow',.254,.612,.032],
  ['rightUpper','chest',-.088,.785,.024],['rightElbow','rightUpper',-.174,.695,.028],['rightWrist','rightElbow',-.254,.612,.032],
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
   const arm=p.y<=height*.845&&Math.abs(p.x)>height*.10&&p.y>height*.51&&p.z>-5;
   if(p.y>height*.845)candidates=[{index:list.indexOf(bones.head),distance:0}];
   else{
    candidates=segments.filter(s=>arm?/Upper|Elbow|Wrist/.test(s.name)&&((p.x>0)===s.name.startsWith('left')):p.y<height*.51?/Thigh|Knee|Ankle/.test(s.name)&&((p.x>0)===s.name.startsWith('left')):!/(Upper|Elbow|Wrist|Thigh|Knee|Ankle)/.test(s.name)).map(s=>{
     const ab=s.b.clone().sub(s.a),along=THREE.MathUtils.clamp(p.clone().sub(s.a).dot(ab)/ab.lengthSq(),0,1);return {index:s.index,distance:p.distanceToSquared(s.a.clone().addScaledVector(ab,along))};
    }).sort((a,b)=>a.distance-b.distance).slice(0,3);
   }
   const values=candidates.map(c=>1/Math.pow(c.distance+height*height*.0001,2)),total=values.reduce((a,b)=>a+b,0);
   for(let j=0;j<candidates.length;j++){indices[i*4+j]=candidates[j].index;weights[i*4+j]=values[j]/total;}
   // Fade the sleeve into the shoulder and keep fingers rigid with the glove.
   if(arm){
    const x=Math.abs(p.x),wrist=x>height*.22;
    const weight=wrist?THREE.MathUtils.smoothstep(x,65,76):1-THREE.MathUtils.smoothstep(x,29,39);
    for(let j=0;j<3;j++)weights[i*4+j]*=1-weight;
    indices[i*4+3]=list.indexOf(wrist?bones[p.x>=0?'leftWrist':'rightWrist']:bones.chest);
    weights[i*4+3]=weight;
   }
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
  // Two imports use unlit textures. Give their faces and clothes the same
  // directional shading as the other three while retaining the painted maps.
  if(o.material.isMeshBasicMaterial){
   const {name,map,color,alphaMap,alphaTest,opacity,transparent,vertexColors}=o.material;
   o.material=new THREE.MeshStandardMaterial({name,map,color,alphaMap,alphaTest,opacity,transparent,vertexColors});
  }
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
 let boneCount=0;root.traverse(o=>{if(o.isBone)boneCount++;});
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
 const {meshes:smile,front}=addSmile(actor,root,model.mouth),glow=addGlow(root,catalog.height,front);glow.uGlowTint.value.set(model.color);
 const faceAnchor=bones.head.worldToLocal(vector(model.mouth.x,model.mouth.y+7,front-5));
 const entry={model,actor,root,bones,poseRest,legs,footHeight,auto,smile,glow,faceAnchor,trail:[[],[]],motions:{},handLight:createHandLight(actor)};actor.visible=false;
 await bakeMotion(entry);
 api.loaded++;
 api.diagnostics.push({id:model.id,autoRig:auto,bones:boneCount,footHeight,limbs:Object.fromEntries(Object.entries(bones).filter(([,b])=>b).map(([k,b])=>[k,b.name]))});
 return entry;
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
function solvePose(entry,f){
 const {actor,bones,poseRest,legs}=entry;
 for(const item of poseRest){item.bone.quaternion.copy(item.quaternion);item.bone.position.copy(item.position);}
 const yaw=f.hip.yaw;
 actor.rotation.order='YXZ';
 // Pivot at the pelvis. Rotating around the floor would cancel the side step.
 const pivot=vector(0,catalog.height*.53,0);
 actor.rotation.set(f.hip.pitch,yaw,f.hip.roll);
 actor.position.set(f.hip.x,-8+f.hip.y,f.hip.z).add(pivot).sub(pivot.applyQuaternion(actor.quaternion));
 actor.updateMatrixWorld(true);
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
 // Two-bone leg IK. Keep the supporting foot fixed through each weight transfer.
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
  // The supporting knee bends with the free knee on each side tap.
  const spread=f.kneeSweep===undefined ? .32 : .24;
  const pole=vector((side==='left'?spread:-spread)+(f.kneeSweep??0),0,1),bend=pole.addScaledVector(axis,-pole.dot(axis)).normalize(),along=(leg.upperLength**2-leg.lowerLength**2+distance**2)/(2*distance),rise=Math.sqrt(Math.max(0,leg.upperLength**2-along**2));
  const knee=hipPoint.clone().addScaledVector(axis,along).addScaledVector(bend,rise);
  aim(leg.upper,leg.knee,knee.clone().sub(hipPoint));aim(leg.knee,leg.ankle,target.clone().sub(leg.knee.getWorldPosition(vector())));
  const foot=side==='left'?f.fL:f.fR;
  const parent=leg.ankle.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
  if(foot.roll)parent.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(foot.pitch,foot.yaw,foot.roll,'YXZ')));
  leg.ankle.quaternion.copy(parent.multiply(leg.neutral));leg.ankle.updateWorldMatrix(false,false);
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
 // Scaled parent matrices can yield slightly non-unit joint rotations.
 // Spherical interpolation expects both endpoints to have unit length.
 return {position:actor.position.clone(),quaternion:actor.quaternion.clone(),bones:poseRest.map(r=>r.bone.quaternion.clone().normalize())};
}
async function bakeMotion(entry){
 const index=catalog.models.indexOf(entry.model);
 for(const track of Object.values(catalog.routines)){
  const motion=[],frames=track.beats*14;
  for(let i=0;i<frames;i++){
   const pose=routines[track.id](i/frames*track.duration,index,track);
   motion.push(solvePose(entry,pose));
   if(i%64===63)await new Promise(r=>setTimeout(r,0));
  }
  motion.push(motion[0]);
  entry.motions[track.id]=motion;
 }
 entry.actor.visible=false;
}
function applyPose(entry,frame,weight){
 entry.actor.position.lerp(frame.position,weight);
 entry.actor.quaternion.slerp(frame.quaternion,weight);
 for(let i=0;i<entry.poseRest.length;i++)entry.poseRest[i].bone.quaternion.slerp(frame.bones[i],weight);
}
function poseActor(entry,placement,time,paused){
 if(entry.placement?.round!==placement.round||paused)for(const trail of entry.trail)trail.length=0;
 entry.placement=placement;
 const {actor,bones,motions}=entry,{routine,next,phase}=placement;
 const motion=motions[routine.id],frames=motion.length-1;
 const at=Math.min(frames-1e-6,phase/routine.duration*frames),index=Math.floor(at);
 applyPose(entry,motion[index],1);
 applyPose(entry,motion[index+1],at-index);
 // Resolve into the next opening pose while the back row changes places.
 const transition=sm(routine.duration-.32,routine.duration,phase);
 if(transition>0)applyPose(entry,motions[next.id][0],transition);
 actor.position.add(vector(placement.x,placement.y,placement.z));
 actor.updateMatrixWorld(true);
 // Gift reaction: bright smile, playful rhythmic head engagement & hyped shoulder bounce.
 const glow=placement.glow||0;
 for(const mesh of entry.smile)mesh.morphTargetInfluences[0]=glow;
 entry.glow.uGlow.value=glow;entry.glow.uGlowFloor.value=actor.position.y;
 if(glow>0){
  const beatAngle=placement.beat*Math.PI,nod=.045*Math.pow(.5+.5*Math.cos(beatAngle*2),1.5),tilt=Math.sin(beatAngle)*.055;
  const rightAxis=vector(1,0,0).applyQuaternion(actor.quaternion),fwdAxis=vector(0,0,1).applyQuaternion(actor.quaternion);
  if(bones.neck){
   worldRotate(bones.neck,rightAxis,(-.055+nod*.4)*glow);
   worldRotate(bones.neck,fwdAxis,(.04+tilt*.4)*glow);
  }
  if(bones.head){
   worldRotate(bones.head,rightAxis,(-.095+nod*.6)*glow);
   worldRotate(bones.head,fwdAxis,(.095+tilt*.6)*glow);
  }
  if(bones.leftShoulder)worldRotate(bones.leftShoulder,fwdAxis,(.04+.035*Math.sin(beatAngle*2))*glow);
  if(bones.rightShoulder)worldRotate(bones.rightShoulder,fwdAxis,-(.04-.035*Math.sin(beatAngle*2))*glow);
 }
 entry.hands=[bones.leftWrist,bones.rightWrist].map(b=>b.getWorldPosition(vector()).toArray());
 const hand=actor.worldToLocal(bones.rightWrist.getWorldPosition(vector())),forearm=actor.worldToLocal(bones.rightElbow.getWorldPosition(vector())),axis=hand.clone().sub(forearm).normalize();
 entry.handLight.group.position.copy(hand).addScaledVector(axis,5);entry.handLight.group.quaternion.setFromUnitVectors(up,axis);entry.handLight.group.updateMatrixWorld(true);
 if(!paused)for(let side=0;side<2;side++){
  const trail=entry.trail[side];if(time<(trail.at(-1)?.time||0)||time-(trail.at(-1)?.time||time)>1000)trail.length=0;
  if(!trail.length||time-trail.at(-1).time>=40)trail.push({point:entry.hands[side],time});
  while(trail.length&&time-trail[0].time>TRAIL_MS)trail.shift();
 }
}

api.prepare=(pose,time,config,colors=['#ee38c8','#38dcff','#7650ff'])=>{
 api.portrait=null;
 if(!api.ready||config?.enabled===false){frameActors=[];return;}
 const placements=catalog.formation(config,time),{phase,routine,next}=catalog.clock(config,time);
 api.choreography=routine.id;
 const desired=Math.max(...placements.map(p=>globalThis.ClubCamera.project([p.x,p.y,p.z],pose).scale*390*1.5)),need=desired*1.3,sizes=[384,512,768,1024],tile=need<=TILE&&need>=TILE*.7?TILE:sizes.find(s=>s>=need)||1024;
 if(tile!==TILE){TILE=tile;renderer.setSize(TILE*5,TILE,false);}
 camera.position.set((pose.targetX||0)+Math.sin(pose.yaw)*pose.distance,pose.height,(pose.targetZ??450)+Math.cos(pose.yaw)*pose.distance);
 camera.lookAt(pose.targetX||0,pose.targetY??55,pose.targetZ??450);camera.zoom=pose.zoom||1;
 // Sync stage rim light color & pulse with club lighting so 3D dancers blend into the room.
 const beat=routine.id==='challenge'?16+subdivision(phase,routine.duration)/2:phase*routine.beats/routine.duration;
 const pulse=.65+.35*Math.pow(1-beat%1,2);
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
  poseActor(entry,{...placement,routine,next,beat,glow},time,config.pausedAt!==null);entry.actor.visible=true;
  entry.handLight.tube.material.color.copy(tmpColor).lerp(tmpWhite,.25*pulse);entry.handLight.halo.material.color.copy(tmpColor);entry.handLight.halo.material.opacity=.12+.16*pulse;
  camera.setViewOffset(720,1280,x-(pose.shiftX||0),y+140,w,h);camera.updateProjectionMatrix();
  renderer.setViewport(index*TILE,0,TILE,TILE);renderer.setScissor(index*TILE,0,TILE,TILE);renderer.render(scene,camera);
  entry.actor.visible=false;
  const frame={entry,placement,index,glow,bounds:{x,y,w,h},point:p};
  if(glow>0&&pose.dancerFocus){
   const face=entry.bones.head.localToWorld(entry.faceAnchor.clone());
   const {x,y,scale}=globalThis.ClubCamera.project(face.toArray(),pose);
   const amount=sm(.35,.9,pose.dancerFocus);
   if(amount>0){
    frame.portrait={x,y,scale:sm(2,7,scale),amount,t:(time-focus.startedAt)/1000};
    api.portrait={id:placement.id,amount};
   }
  }
  frameActors.push(frame);
 }
 renderer.setScissorTest(false);api.frames++;lastTime=time;
};
api.draw=(c,id)=>{
 const frame=frameActors.find(f=>f.placement.id===id);if(!frame)return false;
 const {entry,placement,index,glow,bounds:{x,y,w,h},point:p}=frame;
 if(frame.portrait)portraitBackdrop(c,frame);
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
   const alpha=Math.max(0,1-(lastTime-trail[i].time)/TRAIL_MS);if(alpha<=.02)continue;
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
 if(frame.portrait)portraitDetails(c,frame);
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
  c.globalAlpha=1-sm(2.5,4.2,s);
  c.fillStyle=cone;c.beginPath();c.moveTo(lamp.x-14*s,lamp.y);c.lineTo(top.x-spread,top.y);c.lineTo(top.x+spread,top.y);c.lineTo(lamp.x+14*s,lamp.y);c.closePath();c.fill();
  c.globalAlpha=1;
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
 if(frame.portrait)portraitName(c,frame);
 if(api.portrait?.amount===1)return;
 const {placement,point:p}=frame,color=placement.color;
 const label=globalThis.ClubCamera.project([placement.x,placement.y+catalog.height+23,placement.z],api.pose);
 label.y=Math.max(55,label.y);
 c.save();c.globalAlpha*=1-(api.portrait?.amount||0);c.textAlign='center';c.lineJoin='round';c.strokeStyle='#06101c';c.lineWidth=3;c.font=`900 ${Math.min(30,Math.max(14,25*p.scale))}px Segoe UI`;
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
