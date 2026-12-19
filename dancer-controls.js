(function(){
 const $=id=>document.getElementById(id),catalog=globalThis.DancerCatalog,fields=[],notes=[];
 let command,now,snapshot,editing=false,lastSignature='';
 const api={};globalThis.DancerControls=api;
 api.init=(send,clock,isControl)=>{
  command=send;now=clock;
  for(let i=0;i<5;i++){
   const row=document.createElement('div');row.className='dancer-gift-field';
   const title=document.createElement('b');title.textContent='Dancer '+(i+1)+' · Quà 5 xu';
   const select=document.createElement('select');select.setAttribute('aria-label','Model Dancer '+(i+1));for(const model of catalog.models){const option=document.createElement('option');option.value=model.id;option.textContent=model.name;select.append(option);}
   const name=document.createElement('input');name.type='text';name.maxLength=60;name.placeholder='Tên món quà 5 xu';name.setAttribute('list','dancerKnownGifts');name.setAttribute('aria-label','Tên quà Dancer '+(i+1));
   const giftId=document.createElement('input');giftId.type='text';giftId.inputMode='numeric';giftId.maxLength=20;giftId.placeholder='Mã quà (nếu có)';giftId.setAttribute('aria-label','Mã quà Dancer '+(i+1));
   const test=document.createElement('button');test.type='button';test.textContent='◎ Thử Dancer '+(i+1);test.onclick=()=>command('dancerTest',i+1);
   row.append(title,select,name,giftId,test);$('dancerGiftFields').append(row);fields.push({select,name,giftId,test});
   for(const input of [select,name,giftId])input.addEventListener('input',()=>editing=true);
   name.addEventListener('change',()=>{const known=snapshot?.dancers?.recentGifts?.find(g=>g.name===name.value);if(known)giftId.value=known.giftId;});
   const note=document.createElement('li'),label=document.createElement('b'),gift=document.createElement('span');label.textContent='Dancer '+(i+1);note.append(label,gift);$('dancerGiftNoteList').append(note);notes.push({note,gift});
  }
  $('dancersEnabled').onchange=()=>command('dancerSettings',{enabled:$('dancersEnabled').checked});
  $('dancersAutoSwap').onchange=()=>command('dancerSettings',{autoSwap:$('dancersAutoSwap').checked});
  $('dancerGiftForm').onsubmit=async event=>{
   event.preventDefault();const value={order:fields.map(f=>f.select.value),gifts:fields.map(f=>({name:f.name.value.trim(),giftId:f.giftId.value.trim()}))};
   if(new Set(value.order).size!==5){$('dancerGiftStatus').textContent='Mỗi vị trí cần một model khác nhau. Hãy đổi đủ hai ô khi hoán đổi người.';return;}
   const result=await command('dancerSettings',value);if(result?.ok){editing=false;$('dancerGiftStatus').textContent='Đã lưu đội hình và quà cho 5 vị trí. Các ô chưa gán quà sẽ không nhận nhầm quà khác.';}
   else $('dancerGiftStatus').textContent='Chưa lưu được. Kiểm tra tên/mã quà không trùng nhau và mã chỉ có chữ số.';
  };
  if(isControl)initPlayer();
 };

 function initPlayer(){
  const audio=$('dancerMusic'),status=$('dancerGiftStatus');
  let playing=false,aligning=false,round=-1,pending=0;
  const current=()=>catalog.clock(snapshot.dancers,now());
  async function playback(value){
   pending++;
   try{await command('dancerPlayback',value);}
   finally{pending--;}
  }
  function seek(time){
   if(Math.abs(audio.currentTime-time)<.02)return;
   aligning=true;
   audio.currentTime=time;
  }
  function select(clock){
   round=clock.round;
   $('dancerTrack').textContent='Đang nhảy · '+clock.routine.name+'   /   Tiếp theo · '+clock.next.name;
   if(audio.getAttribute('src')!==clock.routine.audio){
    aligning=false;
    audio.src=clock.routine.audio;
   }else seek(clock.phase);
   if(playing)audio.play().catch(error=>{
    if(error.name==='AbortError')return;
    playing=false;
    status.textContent='Chưa phát được nhạc. Hãy thử bấm Phát nhạc lại.';
   });
  }
  // The shared clock keeps rotating even when this tab has no audio enabled.
  function sync(){
   if(!snapshot?.dancers||pending||audio.seeking)return;
   const clock=current();
   if(clock.round!==round)select(clock);
   else if(playing&&!audio.paused&&audio.readyState&&Math.abs(clock.phase-audio.currentTime)>.2)seek(clock.phase);
  }
  audio.onloadedmetadata=()=>{
   if(!pending&&snapshot?.dancers&&current().round===round)seek(current().phase);
  };
  audio.onerror=()=>{
   playing=aligning=false;
   status.textContent='Không tải được nhạc. Hãy đóng máy chủ cũ, chạy lại start.bat rồi tải lại trang.';
  };
  audio.onplay=()=>{
   $('music')?.pause();
   if(playing)return;
   playing=true;
   playback({playing:true,seek:audio.currentTime});
  };
  audio.onpause=()=>{
   if(audio.ended||!audio.paused||!audio.readyState)return;
   playing=false;
   playback({playing:false});
  };
  audio.onseeked=()=>{
   if(!aligning&&snapshot?.dancers)playback({playing,seek:Math.min(current().routine.duration,audio.currentTime)});
   aligning=false;
  };
  $('btnDancerStart').onclick=()=>{
   playing=true;
   playback({playing:true,restart:true});
   select(catalog.clock({},0));
  };
  setInterval(sync,100);
  setInterval(()=>{
   const model=globalThis.Dancer3D;
   $('dancerLoadStatus').textContent=!snapshot?.features?.dancers3D?'Chạy lại start.bat để dùng sân khấu 3D.':model?.error?'Model 3D: '+model.error:model?.ready?'Đã tải đủ 5 model 3D.':'Đang tải model '+(model?.loaded||0)+'/5…';
  },1000);
 }
 api.update=next=>{
  snapshot=next;const config=next.dancers;if(!config)return;
  $('dancerGiftNote').hidden=config.enabled===false;
  $('dancersEnabled').checked=config.enabled;$('dancersAutoSwap').checked=config.autoSwap;
  $('btnDancerStart').disabled=!next.features?.dancers3D;
  for(let i=0;i<5;i++){
   if(!editing){fields[i].select.value=config.order[i];fields[i].name.value=config.gifts[i].name;fields[i].giftId.value=config.gifts[i].giftId;}
   const preset=catalog.giftPresets.find(p=>p.giftId===config.gifts[i].giftId);
   notes[i].gift.textContent=(preset?preset.icon+' ':'')+(config.gifts[i].name|| (config.gifts[i].giftId?'Quà #'+config.gifts[i].giftId:'Chưa gán quà · 5 xu'));
   notes[i].note.style.setProperty('--dancer-color',catalog.models[i].color);
  }
  const signature=JSON.stringify(config.recentGifts);if(signature!==lastSignature){lastSignature=signature;$('dancerKnownGifts').replaceChildren();for(const gift of config.recentGifts){const option=document.createElement('option');option.value=gift.name;option.label='5 xu'+(gift.giftId?' · #'+gift.giftId:'');$('dancerKnownGifts').append(option);}}
 };
})();
