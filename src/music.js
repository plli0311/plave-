// One media element keeps the playhead intact as the camera moves through the door.
export function cafeMusic(config,notice){
 const {tracks,outsideVolume,insideVolume,fadeMs,doorbell}=config;
 const audio=document.getElementById('bgm');
 // Preload the short chime separately so it never replaces the current song.
 const bell=doorbell?.src ? new Audio(doorbell.src) : null;
 if(bell)bell.volume=doorbell.volume;
 const sound=document.getElementById('sound');
 const panel=document.getElementById('playlist');
 const list=document.getElementById('tracks');
 const caption=document.createElement('div');
 caption.className='room-hint record-caption';
 caption.setAttribute('role','status');
 let index=0,enabled=true,inside=false,playing=false;
 let level=outsideVolume,fade=0,request=0,failed=0;
 let mixer,gain,listening=false,voiceLevel=1,voiceFade=0;

 // Use a gain node on devices where the media element's volume is read-only.
 audio.volume=outsideVolume;
 const needsGain=audio.volume>.99;
 function updateLevel(){
  const value=Math.min(1,level*(tracks[index].trim??1))*(listening?.16:1)*voiceLevel;
  if(gain)gain.gain.value=value;
  else audio.volume=value;
 }
 function softenMusic(on){
  cancelAnimationFrame(voiceFade);
  const from=voiceLevel,to=on?.35:1;
  if(from===to)return;
  const start=performance.now();
  function step(now){
   const t=Math.min(1,Math.max(0,(now-start)/(on?140:450)));
   voiceLevel=from+(to-from)*t;
   updateLevel();
   if(t<1)voiceFade=requestAnimationFrame(step)
  }
  voiceFade=requestAnimationFrame(step)
 }
 // Unlock audio in the cake view, before a breath or long press finishes.
 const flash={...config.sparkle};
 const voices=(config.wishVoices?.files||[]).map(src=>({src,volume:config.wishVoices.volume}));
 const clips=[flash,...voices].filter(clip=>clip.src);
 let wishContext,effect,lastVoice;
 function media(clip){
  if(!clip.audio){
   clip.audio=new Audio(clip.src);
   clip.audio.volume=clip.volume
  }
  return clip.audio
 }
 function prepareWish(){
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context||location.protocol==='file:'){
   clips.forEach(media);
   return
  }
  try{
   wishContext??=mixer||new Context();
   if(wishContext.state!=='running')wishContext.resume().catch(()=>{});
   for(const clip of clips){
    if(clip.buffer||clip.loading)continue;
    clip.loading=fetch(clip.src).then(r=>r.arrayBuffer()).then(bytes=>wishContext.decodeAudioData(bytes))
     .then(decoded=>{clip.buffer=decoded}).catch(()=>{clip.loading=null;media(clip)})
   }
  }catch{clips.forEach(media)}
 }
 function stopSparkle(){
  effect?.cancel();
  effect=null;
  softenMusic(false)
 }
 function playClip(clip,done){
  const current=effect={};
  // Ignore late end/error events after relighting, muting or leaving the cake.
  function finish(){
   if(effect!==current)return;
   effect=null;
   done()
  }
  if(clip.buffer&&wishContext.state==='running'){
   const source=wishContext.createBufferSource(),volume=wishContext.createGain();
   source.buffer=clip.buffer;volume.gain.value=clip.volume;
   source.connect(volume).connect(wishContext.destination);
   source.onended=()=>{volume.disconnect();finish()};
   current.cancel=()=>{source.onended=null;source.stop();volume.disconnect()};
   source.start()
  }else{
   const player=media(clip);
   player.currentTime=0;
   player.onended=player.onerror=finish;
   current.cancel=()=>{player.onended=player.onerror=null;player.pause()};
   player.play().catch(finish)
  }
 }
 function sparkle(voiceIndex){
  if(!enabled)return;
  stopSparkle();
  function cheer(){
   if(!enabled||!voices.length)return;
   const pool=voices.length>1?voices.filter(v=>v!==lastVoice):voices;
   lastVoice=voices[voiceIndex]??pool[Math.floor(Math.random()*pool.length)];
   softenMusic(true);
   playClip(lastVoice,()=>softenMusic(false))
  }
  if(flash.src)playClip(flash,cheer);
  else cheer()
 }
 function ramp(){
  cancelAnimationFrame(fade);
  const from=level,to=inside?insideVolume:outsideVolume;
  if(!playing||from===to)return;
  const start=performance.now();
  function step(now){
   const u=Math.min(1,Math.max(0,(now-start)/fadeMs));
   level=from+(to-from)*u*u*(3-2*u);
   updateLevel();
   if(u<1)fade=requestAnimationFrame(step)
  }
  fade=requestAnimationFrame(step)
 }
 panel.querySelector('.close').onclick=()=>panel.close();
 panel.onclick=e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
 };
 function sync(){
  const on=!audio.paused&&!audio.ended&&!audio.error;
  const label=on?'暂停音乐':'播放音乐';
  sound.setAttribute('aria-pressed',String(on));
  sound.setAttribute('aria-label',label);
  sound.title=label+' · '+tracks[index].title;
  panel.classList.toggle('is-playing',on);
  caption.textContent=(on?'♫  ':'已暂停 · ')+tracks[index].title;
  for(const [i,row] of rows.entries()){
   row.setAttribute('aria-current',String(i===index));
   row.setAttribute('aria-label',(i===index&&on?'暂停 ':'播放 ')+tracks[i].title)
  }
 }
 function pause(){
  enabled=false;
  ++request;
  cancelAnimationFrame(fade);
  playing=false;
  audio.pause();
  bell?.pause();
  stopSparkle();
  sync()
 }
 function play(){
  enabled=true;
  if(!audio.src)audio.src=tracks[index].src;
  const id=++request;
  if(needsGain){
   if(!mixer){
    mixer=new (window.AudioContext||window.webkitAudioContext)();
    gain=mixer.createGain();
    mixer.createMediaElementSource(audio).connect(gain).connect(mixer.destination);
    if(bell){
     const bellGain=mixer.createGain();
     bellGain.gain.value=doorbell.volume;
     mixer.createMediaElementSource(bell).connect(bellGain).connect(mixer.destination)
    }
   }
   if(mixer.state==='suspended')mixer.resume().catch(()=>{});
  }
  updateLevel();
  audio.play().catch(error=>{
   if(id!==request)return;
   sync();
   // If autoplay was blocked, a real tap on the scene will try again.
   if(error.name==='NotAllowedError'||error.name==='AbortError')return;
   if(!audio.error)notice('暂时无法播放，请再点一次音符')
  })
 }
 function select(i){
  index=i;
  playing=false;
  cancelAnimationFrame(fade);
  audio.src=tracks[i].src;
  sync();
  play()
 }
 function toggle(){
  if(!audio.paused&&!audio.ended){pause();return}
  failed=0;
  if(audio.error)select(index);
  else play()
 }
 const rows=tracks.map((track,i)=>{
  const row=document.createElement('button');
  row.type='button';
  row.innerHTML='<span class="track-no"></span><span class="meter" aria-hidden="true"><i></i><i></i><i></i></span><span class="track-name"></span><small></small>';
  row.querySelector('.track-no').textContent=String(i+1).padStart(2,'0');
  row.querySelector('.track-name').textContent=track.title;
  row.querySelector('small').textContent=track.duration||'';
  row.onclick=()=>{failed=0;if(i===index)toggle();else select(i);panel.close()};
  list.append(row);
  return row
 });
 sound.onclick=toggle;
 audio.addEventListener('play',sync);
 audio.addEventListener('pause',()=>{
  if(!audio.paused)return;
  playing=false;cancelAnimationFrame(fade);sync()
 });
 audio.addEventListener('playing',()=>{
  if(audio.paused)return;
  failed=0;playing=true;sync();ramp()
 });
 audio.addEventListener('ended',()=>{
  if(enabled)select((index+1)%tracks.length)
 });
 audio.addEventListener('error',()=>{
  if(!enabled||!audio.error)return;
  if(++failed<tracks.length)select((index+1)%tracks.length);
  else {pause();notice('音乐暂时无法播放')}
 });

 // Unlock only until first playback. A deliberate pause always wins over navigation.
 function unlock(event){
  if(!enabled||event.target.closest?.('#music,#playlist')||(playing&&mixer?.state!=='suspended'))return;
  if(event.type==='keydown'&&event.key!=='Enter'&&event.key!==' ')return;
  if(audio.paused||mixer?.state==='suspended')play()
 }
 document.addEventListener('pointerup',unlock,true);
 document.addEventListener('keydown',unlock,true);

 return {
  caption,
  prepareWish,sparkle,stopSparkle,
  get wishContext(){return wishContext},
  setListening(on){listening=on;updateLevel()},
  get track(){return index},
  get playing(){return playing&&!audio.paused&&!audio.ended},
  get isOpen(){return panel.open},
  openList(){
   if(panel.open)return;
   panel.showModal();
   rows[index].scrollIntoView({block:'nearest'});
  },
  start(inRoom){
   inside=inRoom;
   if(!audio.src)audio.src=tracks[index].src;
   sync();
   if(playing)ramp();
   else if(enabled&&!needsGain&&audio.paused)play()
  },
  door(inRoom){
   inside=inRoom;
   if(!enabled){
    if(!inside){level=outsideVolume;updateLevel()}
    return
   }
   if(audio.paused)play();
   else ramp();
   if(inside&&bell){
    bell.currentTime=0;
    bell.play().catch(()=>{})
   }
  }
 }
}
