import * as THREE from 'three';

// The imported models have no facial blend shapes. A smile is synthesised as a
// morph target: front-facing vertices around the painted mouth line are lifted at
// the corners and slightly widened. The delta is computed in actor space (rest
// pose) and converted back into each mesh's bind space, so it follows the head
// bone while dancing.
const smooth=(a,b,x)=>THREE.MathUtils.smoothstep(x,a,b);
function smileDelta(p,mouth,front){
 const hw=mouth.w,u=(p.x-mouth.x)/hw,dy=p.y-mouth.y,au=Math.abs(u);
 const fu=1-smooth(1.25,1.9,au),fy=1-smooth(0,dy>0?2.6:2.1,Math.abs(dy)),fz=smooth(front-3.4,front-2.4,p.z),f=fu*fy*fz;
 if(f<=0)return null;
 const s=smooth(.08,1.05,au),lift=(mouth.lift??.36)*hw;
 // Corners up, centre a touch down: the mouth line bends into a curve.
 return new THREE.Vector3(.11*hw*THREE.MathUtils.clamp(u,-1.25,1.25)*f,(lift*s*s-.12*lift*(1-s))*f,.08*hw*s*f);
}
function skinMatrix(mesh,i){
 const result=new THREE.Matrix4();
 if(!mesh.isSkinnedMesh)return result;
 const index=mesh.geometry.attributes.skinIndex,weight=mesh.geometry.attributes.skinWeight,sum=new Array(16).fill(0),bone=new THREE.Matrix4();
 for(let k=0;k<4;k++){
  const w=weight.getComponent(i,k);if(!w)continue;const b=index.getComponent(i,k);
  bone.multiplyMatrices(mesh.skeleton.bones[b].matrixWorld,mesh.skeleton.boneInverses[b]);
  for(let e=0;e<16;e++)sum[e]+=bone.elements[e]*w;
 }
 result.fromArray(sum);return result.premultiply(mesh.bindMatrixInverse).multiply(mesh.bindMatrix);
}
export function addSmile(actor,root,mouth){
 actor.updateMatrixWorld(true);
 const toActor=actor.matrixWorld.clone().invert(),meshes=[],p=new THREE.Vector3();let front=-Infinity;
 root.traverse(o=>{if(o.isMesh)meshes.push(o);});
 const near=q=>Math.abs(q.x-mouth.x)<mouth.w*2&&q.y>mouth.y-2.4&&q.y<mouth.y+2.9;
 const found=[];
 for(const mesh of meshes){
  if(mesh.isSkinnedMesh)mesh.skeleton.update();
  const position=mesh.geometry.attributes.position,toLocal=toActor.clone().multiply(mesh.matrixWorld),list=[];
  // Keep the rest coordinates for the blush. Interpolation on the skinned
  // triangles makes it follow the cheek even when the head rolls or turns.
  const portrait=new THREE.BufferAttribute(new Float32Array(position.count*3),3);
  for(let i=0;i<position.count;i++){
   mesh.getVertexPosition(i,p);p.applyMatrix4(toLocal);
   portrait.setXYZ(i,p.x-mouth.x,p.y-mouth.y,p.z);
   if(near(p)){list.push([i,p.clone()]);front=Math.max(front,p.z);}
  }
  mesh.geometry.setAttribute('portrait',portrait);
  if(list.length)found.push({mesh,toLocal,list});
 }
 const result=[];
 for(const {mesh,toLocal,list} of found){
  const local=new THREE.Matrix3().setFromMatrix4(toLocal).invert(),deltas=new Float32Array(mesh.geometry.attributes.position.count*3);let used=0;
  for(const [i,q] of list){
   const d=smileDelta(q,mouth,front);if(!d)continue;
   d.applyMatrix3(local).applyMatrix3(new THREE.Matrix3().setFromMatrix4(skinMatrix(mesh,i)).invert());
   if(!Number.isFinite(d.x+d.y+d.z))continue;deltas.set([d.x,d.y,d.z],i*3);used++;
  }
  if(!used)continue;
  const geometry=mesh.geometry.clone();geometry.morphAttributes.position=[new THREE.BufferAttribute(deltas,3)];geometry.morphTargetsRelative=true;
  mesh.geometry=geometry;mesh.updateMorphTargets();mesh.morphTargetInfluences[0]=0;result.push(mesh);
 }
 return {meshes:result,front};
}

// Blend painted albedo with stage lighting in linear space, before sRGB output.
export function addGlow(root,height,front){
 const uniforms={uGlow:{value:0},uGlowFloor:{value:0},uGlowHeight:{value:height},uFaceFront:{value:front},uGlowTint:{value:new THREE.Color(0xffffff)}};
 const seen=new Set();
 root.traverse(o=>{
  if(!o.isMesh)return;
  for(const material of Array.isArray(o.material)?o.material:[o.material]){
   if(seen.has(material))continue;seen.add(material);
   material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='attribute vec3 portrait; varying vec3 vFace; varying float vGlowY;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvFace=portrait;vGlowY=(modelMatrix*vec4(transformed,1.0)).y;');
    shader.fragmentShader='uniform float uGlow,uGlowFloor,uGlowHeight,uFaceFront; uniform vec3 uGlowTint; varying vec3 vFace; varying float vGlowY;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 float h=(vGlowY-uGlowFloor)/uGlowHeight;
 float low=1.0-smoothstep(0.0,0.48,h);
 float face=smoothstep(uFaceFront-10.0,uFaceFront-4.0,vFace.z)
           * (1.0-smoothstep(12.0,17.0,length(vFace.xy-vec2(0.,5.))));
 vec3 base=diffuseColor.rgb;
 vec3 paint=mix(outgoingLight,base,0.24+0.42*face);
 float luma=dot(paint,vec3(0.2126,0.7152,0.0722));
 paint=max(vec3(0.),mix(vec3(luma),paint,1.15));
 float skin=face*smoothstep(0.30,0.70,base.r)*smoothstep(-0.04,0.06,base.r-base.b);
 paint*=mix(vec3(1.),vec3(1.06,0.96,0.94),skin);
 vec2 cheek=(vec2(abs(vFace.x),vFace.y)-vec2(7.0,3.5))/vec2(4.1,1.95);
 float blush=(1.0-smoothstep(0.05,1.15,length(cheek)))*skin;
 paint=mix(paint,vec3(1.,0.17,0.25),blush*(0.16+0.33*uGlow));
 float edge=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.0);
 paint+=uGlowTint*edge*(0.16+0.32*uGlow)*(1.0-0.8*face);
 outgoingLight=paint*(1.0+uGlow*(0.05+0.22*low))+uGlowTint*uGlow*0.11*low;
 #include <opaque_fragment>`);
   };
   material.customProgramCacheKey=()=>'dancer-glow';material.needsUpdate=true;
  }
 });
 return uniforms;
}

// Gift portraits use the shared room clock. The same five-second reaction
// plays in the control panel and LIVE even when their frame rates differ.
const themes={
 neuvillette:{motif:'crystal',ink:'#14376e',accent:'#7e92ff'},
 zhongli:{motif:'star',ink:'#59243c',accent:'#ff9057'},
 flins:{motif:'moon',ink:'#35246c',accent:'#728aff'},
 wriothesley:{motif:'heart',ink:'#5d163e',accent:'#ef528e'},
 childe:{motif:'flower',ink:'#6b2730',accent:'#ff6987'}
};
const TAU=Math.PI*2;
const paths={
 heart:new Path2D('M0 43 C-16 31 -49 9 -48 -16 C-47 -42 -17 -49 0 -28 C17 -49 47 -42 48 -16 C49 9 16 31 0 43Z'),
 star:new Path2D('M-7 -41 Q0 -55 7 -41 L17 -21 L40 -17 Q54 -15 44 -4 L27 12 L31 36 Q33 49 21 43 L0 32 L-21 43 Q-33 49 -31 36 L-27 12 L-44 -4 Q-54 -15 -40 -17 L-17 -21Z'),
 moon:new Path2D('M12 -45 A46 46 0 1 0 44 13 A38 38 0 0 1 12 -45Z'),
 crystal:new Path2D('M0 -48 L15 -19 L39 -16 L29 2 L39 17 L14 22 L0 48 L-14 22 L-39 17 L-29 2 L-39 -16 L-15 -19Z'),
 flower:new Path2D('M0 -26 C14 -64 54 -33 25 -9 C64 -7 49 39 16 21 C27 59 -27 59 -16 21 C-49 39 -64 -7 -25 -9 C-54 -33 -14 -64 0 -26Z'),
 glint:new Path2D('M0 -1 Q.06 -.1 .76 0 Q.06 .1 0 1 Q-.06 .1 -.76 0 Q-.06 -.1 0 -1Z')
};
function glint(c,x,y,r,color){
 c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=color;c.fill(paths.glint);c.restore();
}
function dot(c,x,y,r,color){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();
}

// Rasterize each little enamel charm once, including its bevel and reflections.
const charms=new Map();
function charm(kind,tint,accent){
 const key=kind+tint+accent;
 if(charms.has(key))return charms.get(key);
 const tile=document.createElement('canvas');tile.width=tile.height=192;
 const c=tile.getContext('2d'),path=paths[kind];
 c.translate(96,96);c.scale(1.5,1.5);c.lineJoin='round';
 const fill=c.createLinearGradient(-12,-44,15,43);
 fill.addColorStop(0,'#fff');fill.addColorStop(.32,tint);fill.addColorStop(.78,accent);fill.addColorStop(1,tint);
 c.shadowColor=accent;c.shadowBlur=15;c.fillStyle=fill;c.fill(path);
 c.shadowBlur=0;c.lineWidth=3.5;c.strokeStyle='#fff9f4';c.stroke(path);
 if(kind==='flower'){
  dot(c,0,0,13,'#fff8db');dot(c,0,1,9,'#ffb535');
 }else if(kind==='crystal'){
  c.fillStyle='#ffffff9c';c.fill(new Path2D('M0 -46 L0 0 L-38 -16 L-14 -18 Z M0 0 L38 17 L14 22 L0 46 Z'));
  glint(c,0,0,28,'white');
 }else if(kind==='moon'){
  glint(c,22,-21,23,'#ffecae');
 }
 c.save();c.clip(path);c.beginPath();c.ellipse(-26,-24,11,5,-.65,0,TAU);c.fillStyle='#ffffffed';c.fill();
 dot(c,-37,-10,3,'white');c.restore();
 charms.set(key,tile);return tile;
}
function stamp(c,tile,x,y,size,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.drawImage(tile,-size/2,-size/2,size,size);c.restore();
}

export function portraitBackdrop(c,{placement,portrait}){
 const {x,y,t,amount,scale}=portrait,{color,id}=placement,{ink,accent}=themes[id];
 c.save();c.globalAlpha*=amount;
 const haze=c.createRadialGradient(x,y,10,x,y,760);
 haze.addColorStop(0,color+'c9');haze.addColorStop(.23,ink+'f8');haze.addColorStop(.67,'#100d2bf2');haze.addColorStop(1,'#06071be8');
 c.fillStyle=haze;c.fillRect(0,0,720,1280);
 c.globalCompositeOperation='screen';
 const r=Math.min(178+scale*74,Math.max(130,y-155));
 // Two fine orbits behind the dancer, with moving points of light.
 for(let j=0;j<2;j++){
  const radius=r+14*j;
  c.beginPath();c.arc(x,y,radius,0,TAU);c.strokeStyle=j?color+'65':color+'a0';c.lineWidth=j?1.3:2.5;c.stroke();
  for(let i=0;i<12;i++){
   const a=TAU*i/12+t*(j?-.15:.23),px=x+radius*Math.cos(a),py=y+radius*Math.sin(a);
   if(i%3===0)glint(c,px,py,13+5*Math.sin(t*5+i),'#fff');
   else dot(c,px,py,2.5,color);
  }
 }
 for(let i=0;i<52;i++){
  const k=(t*(.09+.016*(i%5))+i*.618)%1,px=20+(i*173)%680+18*Math.sin(t+i),py=1220-1210*k;
  c.globalAlpha=amount*Math.sin(Math.PI*k);
  if(i%3===0)dot(c,px,py,10+(i%7)*4,(i%2?accent:color)+'27');
  else glint(c,px,py,4+(i%6)*2+3*Math.cos(i+t*4),i%2?'#fff':color);
 }
 c.restore();
}

export function portraitDetails(c,{placement,portrait}){
 const {x,y,t,amount,scale}=portrait,{id,color}=placement,{motif,accent}=themes[id];
 const main=charm(motif,color,accent),heart=charm('heart','#ffadd9','#ff508c');
 c.save();
 // Float outward in two streams. Protect the eyes and smile as the head sways.
 for(let i=0;i<12;i++){
  const side=i%2?1:-1,k=(i*.419+t*(.29+.035*(i%3)))%1;
  const px=360+side*(190+90*Math.sin(i*45)+35*Math.sin(5*k+i)),py=1180-k*1120;
  const distance=Math.hypot(px-x,py-y);
  c.globalAlpha=amount*Math.sin(Math.PI*k)*Math.min(1,Math.max(0,(distance-90-75*scale)/60));
  stamp(c,i%3===1?heart:main,px,py,30+i%4*11,.34*Math.sin(i+t*2));
 }
 c.globalAlpha=amount;
 for(const side of [-1,1]){
  const px=x+side*(123+scale*56+9*Math.sin(t*3)),py=y-55-60*scale+side*26+10*Math.cos(t*4+side);
  stamp(c,main,px,py,64+scale*26,side*(.26+.15*Math.sin(t*3)));
  glint(c,px+side*28,py-21,15+7*Math.cos(t*5+side),'white');
  stamp(c,heart,px+side*37,py+39,36+scale*12,side*.37);
 }
 c.restore();
}

export function portraitName(c,{placement,portrait}){
 const {color,name,slot,id}=placement,{motif,accent}=themes[id];
 c.save();c.globalAlpha*=portrait.amount;c.translate(360,73);
 c.textAlign='center';c.textBaseline='middle';
 c.font='700 18px Segoe UI';c.letterSpacing='4px';c.fillStyle=color;c.fillText('DANCER '+slot,2,-26);
 c.font='800 41px Segoe UI';c.letterSpacing='0px';c.fillStyle='#ffffff';
 const edge=c.measureText(name).width/2+39;
 c.shadowColor=accent;c.shadowBlur=15;c.fillText(name,0,13);c.shadowBlur=0;
 for(const side of [-1,1]){
  stamp(c,charm(motif,color,accent),side*edge,13,44,side*.22);
  glint(c,side*(edge+31),7,10,'white');
 }
 c.restore();
}
