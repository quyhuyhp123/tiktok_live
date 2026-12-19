"use strict";
const {test}=require('node:test'),assert=require('node:assert/strict');
const camera=require('./camera'),{ClubState}=require('./engine');
const hey=(c,id,comment='hey')=>c.event({event:'chat',data:{uniqueId:id,comment}});
const gift=(c,id,giftName,diamondCount)=>c.event({event:'gift',data:{uniqueId:id,giftName,diamondCount}});

test('sweep speed keeps the current position and direction, including after pause',()=>{
 const s={camera:0,cameraMotion:'sweep',cameraSweepStartedAt:1000,cameraChangedAt:1000,cameraSweepPeriod:200000};
 const t=72500,before=camera.view(s,t),later=camera.view(s,t+5000);
 camera.setSweepSpeed(s,2.5,t);
 assert.equal(s.cameraSweepPeriod,80000);
 assert.ok(Math.abs(camera.view(s,t).yaw-before.yaw)<1e-10);
 assert.ok(Math.abs(camera.view(s,t+2000).yaw-later.yaw)<1e-10);
 camera.setMotion(s,'fixed',t+2000);
 camera.setSweepSpeed(s,5,t+5000);
 assert.equal(s.cameraMotion,'fixed');
 assert.ok(Math.abs(camera.view(s,t+6000).yaw-later.yaw)<1e-10);
 camera.setMotion(s,'sweep',t+12000);
 assert.ok(Math.abs(camera.view(s,t+12000).yaw-later.yaw)<1e-10);
 assert.ok(Math.abs(camera.view(s,t+52000).yaw-later.yaw)<1e-10);
});

test('camera controls are persisted, bounded and independent of the dance clock',()=>{
 const c=new ClubState(),start=c.dancers.startedAt;
 c.control('settings',{cameraSweepSpeed:20});assert.equal(c.settings.cameraSweepSpeed,5);
 c.control('settings',{cameraSweepSpeed:-1});assert.equal(c.settings.cameraSweepSpeed,.5);
 c.control('settings',{cameraSweepSpeed:NaN});assert.equal(c.settings.cameraSweepSpeed,.5);
 c.control('settings',{cameraSweepSpeed:2.25,zoomOnJoin:false});
 assert.equal(c.dancers.startedAt,start);
 const restored=new ClubState(c.save());
 assert.equal(restored.settings.cameraSweepSpeed,2.25);
 assert.equal(restored.settings.cameraSweepPeriod,200000/2.25);
 assert.equal(restored.settings.cameraSweepStartedAt,c.settings.cameraSweepStartedAt);
 assert.equal(restored.settings.zoomOnJoin,false);
 hey(restored,'a');assert.equal(restored.welcomeTick(Date.now()+900),false);
});

test('welcome and the fall use the same start time and skip passive viewers',()=>{
 const c=new ClubState();
 c.event({event:'member',data:{uniqueId:'lurker'}});
 c.event({event:'like',data:{uniqueId:'fan'}});
 hey(c,'lurker','hello');
 assert.equal(c.welcomeTick(Date.now()+1000),false);
 hey(c,'fan');
 const t=c.users.get('fan').joinedAt;
 assert.equal(c.welcomeTick(t+15),true);
 assert.equal(c.welcomeTick(t+400),false);
 assert.deepEqual(c.snapshot().focus,{id:'fan',mode:'floor',reason:'welcome',startedAt:t,until:t+3000});
 hey(c,'fan','dance');assert.equal(c.welcomeTick(t+4000),false);
 c.users.get('fan').onFloor=false;hey(c,'fan','1');
 assert.equal(c.welcomeTick(t+4500),true);
 c.control('settings',{zoomOnJoin:false});
 assert.equal(c.focus,null);
});

test('short arrival bursts queue without interrupting each other and stale shots expire',()=>{
 const c=new ClubState();
 c.control('demo');
 assert.equal(c.welcomeQueue.length,0);
 for(const id of ['a','b','c','d','e'])hey(c,id);
 const t=Date.now()+800;
 assert.equal(c.welcomeQueue.length,4);
 assert.equal(c.welcomeTick(t),true);assert.equal(c.focus.id,'a');
 assert.equal(c.welcomeTick(t+800),false);
 assert.equal(c.welcomeTick(t+3000),true);assert.equal(c.focus.id,'b');
 assert.equal(c.welcomeTick(t+15000),false);
 assert.equal(c.welcomeQueue.length,0);
 hey(c,'f');c.control('reset');assert.equal(c.welcomeQueue.length,0);
});

test('gift cameras and explicit zoom take priority over arrivals',()=>{
 for(const [name,coins] of [['Rose',1],['Finger Heart',5],['Sword',10],['Wings',30],['Thumbs Up',1]]){
  const c=new ClubState();hey(c,'fan');
  assert.equal(c.welcomeTick(Date.now()+600),true);
  gift(c,'sender',name,coins);
  assert.notEqual(c.focus?.reason,'welcome',name);
  hey(c,'next');assert.equal(c.welcomeTick(Date.now()+900),false,name);
  if(coins===5)assert.ok(c.dancers.focus.startedAt<=Date.now());
 }
 const c=new ClubState();hey(c,'a');hey(c,'a','zoom');
 assert.equal(c.focus.until-c.focus.startedAt,4000);
 assert.equal(c.welcomeQueue.length,0);
 hey(c,'b');hey(c,'b','nho lai');
 assert.equal(c.welcomeQueue.length,0);
});

test('a welcome waits for the dancer gift and the next guest can be cancelled',()=>{
 const c=new ClubState();
 gift(c,'donor','Finger Heart',5);
 hey(c,'a');hey(c,'b');
 const end=c.dancers.focus.until;
 assert.equal(c.welcomeTick(end-1),false);
 assert.equal(c.welcomeTick(end),true);
 assert.equal(c.focus.id,'a');
 c.control('settings',{zoomOnJoin:false});
 assert.equal(c.focus,null);
 c.control('settings',{zoomOnJoin:true});
 assert.equal(c.welcomeTick(end+3000),false);
 c.control('join');c.control('clearDemo');
 assert.equal(c.welcomeQueue.length,0);
});
