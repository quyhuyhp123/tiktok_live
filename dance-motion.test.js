"use strict";
const {test}=require('node:test'),assert=require('node:assert/strict'),motion=require('./dance-motion'),catalog=require('./character-catalog');
const settings={bpm:120,energy:1.35};
const geometry=p=>[p.hip,p.bounce,p.sway,p.tilt,p.turn,...p.leftArm.flat(),...p.rightArm.flat(),...p.legs.flat(2)];
test('all characters have finite bounded movement, with asynchronous freestyle phrases',()=>{
 for(const character of catalog.characters)for(let t=0;t<36;t+=.17){const values=geometry(motion.pose({variant:character.id,seed:17.3},t,settings));assert.ok(values.every(v=>Number.isFinite(v)&&Math.abs(v)<250));}
 const modes=new Set();for(let t=0;t<260;t+=.5)modes.add(motion.pose({variant:0,seed:0},t,settings).mode);
 for(const mode of [11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28])assert.ok(modes.has(mode));
 const a=motion.pose({variant:0,seed:1},8,settings),b=motion.pose({variant:0,seed:5},8,settings);assert.notDeepEqual(a.leftArm,b.leftArm);
});
test('new meme choreography moves arms and feet and keeps each named dance distinct',()=>{
 const modes=[];
 for(const name of ['nam xanh','nam hong','nam meme']){
  const character=catalog.forCommand(name),u={variant:character.id,seed:0},frames=Array.from({length:16},(_,i)=>motion.pose(u,i/16,settings));
  modes.push(frames[0].mode);assert.ok(new Set(frames.map(p=>JSON.stringify(p.leftArm))).size>8);assert.ok(new Set(frames.map(p=>JSON.stringify(p.legs))).size>8);
 }
 assert.deepEqual(modes,[11,12,14]);
 const cross=catalog.forCommand('nam hong').id,left=motion.pose({variant:cross,seed:0},.125,settings),right=motion.pose({variant:cross,seed:0},.375,settings);
 assert.ok(left.legs[0][2][0]>0);assert.ok(right.legs[1][2][0]<0);
});
test('freestyle changes blend continuously across a phrase boundary',()=>{
 const u={variant:0,seed:0},before=geometry(motion.pose(u,3.999,settings)),after=geometry(motion.pose(u,4.001,settings));
 assert.ok(Math.max(...before.map((v,i)=>Math.abs(v-after[i])))<2);
});
test('lightsticks have four dedicated dances with continuous arm, wrist and foot movement',()=>{
 const u={variant:28,seed:2};
 const at=beats=>motion.pose(u,beats/2,settings);
 const frames=Array.from({length:320},(_,i)=>at(i/20));
 assert.deepEqual([...new Set(frames.map(p=>p.mode))],[35,36,37,38]);
 for(const p of frames){
  assert.ok([...geometry(p),...p.batons].every(Number.isFinite));
  assert.ok(p.batons[0]<0&&p.batons[1]>0);
 }
 for(const mode of [35,36,37,38]){
  const poses=frames.filter(p=>p.mode===mode);
  for(const key of ['leftArm','rightArm','legs','batons'])assert.ok(new Set(poses.map(p=>JSON.stringify(p[key]))).size>10);
 }
 for(const beat of [4,8,12,16]){
  const edge=beat-.275-u.seed*.13;
  const values=p=>[...geometry(p),...p.batons];
  const a=values(at(edge-.0001)),b=values(at(edge+.0001));
  assert.ok(a.every((v,i)=>Math.abs(v-b[i])<.1));
 }
 for(const c of catalog.characters){
  const bare=motion.pose({...u,variant:c.id},.25,{...settings,handProps:'none'});
  assert.ok(bare.mode<35&&!bare.batons);
  assert.equal(motion.pose({...u,variant:c.id},.25,settings).batons.length,2);
 }
});
test('four new meme outfits have separate full-body dances and persistent character IDs',()=>{
 const ids=[],modes=[];
 for(const name of ['gau dai ca','gau cuoi dien','gau mit uot','nam bao']){
  const c=catalog.forCommand(name);ids.push(c.id);assert.ok(c.meme&&c.canvas&&Number.isInteger(c.headFrame));
  const frames=Array.from({length:40},(_,i)=>motion.pose({variant:c.id,seed:0},i/40,settings));modes.push(frames[0].mode);
  assert.ok(new Set(frames.map(p=>JSON.stringify(p.leftArm))).size>20);assert.ok(new Set(frames.map(p=>JSON.stringify(p.legs))).size>20);
  assert.ok(Math.min(...frames.map(p=>p.bounce))<-20);
 }
 assert.deepEqual(ids,[17,18,19,20]);assert.equal(new Set(modes).size,4);
});
test('hand props are stable and optional, and sword riders balance without props',()=>{
 const people=Array.from({length:1000},(_,seed)=>({variant:seed%5,seed:seed+.6}));
 assert.equal(people.filter(u=>motion.hasBatons(u)).length,250);
 for(const u of people){
  assert.equal(motion.hasBatons(u,'none'),false);
  assert.equal(motion.hasBatons(u,'all'),motion.hasBatons(u));
  assert.equal(motion.hasBatons({...u,variant:31}),motion.hasBatons(u));
  assert.equal(motion.hasBatons({...u,riding:true}),false);
 }
});
test('riders bypass dance jumps and signatures',()=>{
 for(const character of catalog.characters){const p=motion.pose({variant:character.id,seed:0,riding:true},.2,settings);assert.equal(p.bounce,0);assert.equal(p.mode,0);}
});

test('six reaction stickers have unique names, aliases and four-part club dances',()=>{
 const added=catalog.characters.filter(c=>c.sticker);
 assert.equal(new Set(added.map(c=>c.sticker)).size,6);
 assert.equal(catalog.forCommand('klee'),null);
 assert.equal(catalog.forCommand('wanderer'),null);
 const dances=new Set();
 for(const c of added){
  assert.ok(c.aliases.every(alias=>catalog.forCommand(alias)===c));
  const u={variant:c.id,seed:0};
  const modes=[0,1,2,3].map(i=>motion.pose(u,i*2+.5,settings).mode);
  assert.equal(new Set(modes).size,4);
  assert.ok(modes.every(mode=>mode>=29&&motion.styles[mode]));
  dances.add(modes.join());
  for(const t of [2,4,6,8]){
   const a=geometry(motion.pose(u,t-.0001,settings)),b=geometry(motion.pose(u,t+.0001,settings));
   assert.ok(a.every((n,i)=>Math.abs(n-b[i])<.5));
  }
 }
 assert.equal(dances.size,6);
});

test('the stage duo stays grounded with continuous joints across all 32 beats',()=>{
 const {pose}=require('./stage-duo');
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 for(const side of [-1,1]){
  let highest=0,lowest=-Infinity;
  for(let i=0;i<32*32;i++){
   const p=pose(i/32,side,1.8);
   assert.ok(p.legs.some(leg=>leg.foot[1]===-16));
   assert.ok(p.legs.every(leg=>leg.foot[1]<=-16&&leg.knee[1]<leg.foot[1]));
   for(const {start,elbow,wrist} of p.hands){
    assert.ok(Math.abs(dist(start,elbow)-39)<1e-6);
    assert.ok(Math.abs(dist(elbow,wrist)-35)<1e-6);
    assert.ok(wrist[1]>-305&&Math.abs(wrist[0])<150);
    highest=Math.min(highest,wrist[1]);lowest=Math.max(lowest,wrist[1]);
   }
  }
  // Arms travel from the waist to the hairline without overhead punches.
  assert.ok(lowest-highest>80&&lowest-highest<120);
  const a=pose(31.99999,side),b=pose(0,side);
  assert.ok(dist(a.head,b.head)<.01&&a.hands.every((h,i)=>dist(h.wrist,b.hands[i].wrist)<.01));
 }
});

test('the stage duo keeps its slow sway and light footwork even at full energy',()=>{
 const {pose}=require('./stage-duo');
 const perBeat=48;
 for(const side of [-1,1])for(const energy of [.5,1,2]){
  let prev=pose(0,side,energy),left=Infinity,right=-Infinity;
  for(let i=1;i<=32*perBeat;i++){
   const p=pose(i/perBeat,side,energy);
   const speed=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])*perBeat;
   assert.ok(speed(p.head,prev.head)<14);
   assert.ok(Math.abs(p.y+154)<3.2);
   for(const [j,hand] of p.hands.entries()){
    assert.ok(speed(hand.wrist,prev.hands[j].wrist)<45);
    assert.ok(p.legs[j].foot[1]>=-20);
   }
   left=Math.min(left,p.x);right=Math.max(right,p.x);
   prev=p;
  }
  assert.ok(right-left>14&&right-left<28);
 }
});
