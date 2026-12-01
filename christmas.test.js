"use strict";
const {test}=require('node:test'),assert=require('node:assert/strict'),decor=require('./christmas-decor'),{ClubState}=require('./engine');

test('Christmas trees and snowmen stand outside the crowd floor, the dance deck and inside the room',()=>{
 const items=[...decor.trees,...decor.snowmen];assert.equal(decor.trees.length,4);assert.equal(decor.snowmen.length,4);
 for(const d of items){
  const r=decor.footprint(d);
  // Crowd scatter ellipse used by app.js: x=cos*r*1000, z=1040+sin*r*1020.
  assert.ok((d.x/1000)**2+((d.z-1040)/1020)**2>1,d.id+' stands in the crowd');
  // Centre dance deck: 1040 x 580 at z=850.
  assert.ok(Math.abs(d.x)-r>520||Math.abs(d.z-850)-r>290,d.id+' overlaps the centre stage');
  assert.ok(Math.abs(d.x)<1120&&d.z>-900&&d.z<2350,d.id+' is outside the room');
 }
 const kinds=decor.objects().map(o=>o.kind);assert.equal(kinds.filter(k=>k==='tree').length,4);assert.equal(kinds.filter(k=>k==='snowman').length,4);
 assert.ok(decor.objects().every(o=>o.point.every(Number.isFinite)&&o.point[1]>0));
 assert.match(decor.marquee('NEON ROOM'),/MERRY CHRISTMAS/);
});

test('the Christmas theme is on by default, can be switched off and persists',()=>{
 const c=new ClubState();assert.equal(c.settings.christmas,true);
 assert.equal(c.control('settings',{christmas:false}),true);assert.equal(c.settings.christmas,false);
 assert.equal(new ClubState(c.save()).settings.christmas,false);
 c.control('settings',{christmas:'yes'});assert.equal(c.settings.christmas,false);
 c.control('settings',{christmas:true});assert.equal(new ClubState(c.save()).settings.christmas,true);
});

test('rideMode switches between flying swords and Christmas event rides and persists',()=>{
 const c=new ClubState();assert.equal(c.settings.rideMode,'sword');
 assert.equal(c.control('settings',{rideMode:'christmas'}),true);assert.equal(c.settings.rideMode,'christmas');
 assert.equal(new ClubState(c.save()).settings.rideMode,'christmas');
 c.control('settings',{rideMode:'invalid'});assert.equal(c.settings.rideMode,'christmas');
 c.control('settings',{rideMode:'sword'});assert.equal(new ClubState(c.save()).settings.rideMode,'sword');
 assert.equal(decor.rideInfo(1).name,'Chổi Tuyết');
 assert.equal(decor.rideInfo(2).name,'Thảm Tuyết');
 assert.equal(decor.rideInfo(3).name,'Xe Tuần Lộc');
});
