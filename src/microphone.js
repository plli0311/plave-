// The input ends at an analyser. It is never routed to speakers or recorded.
export function candleMicrophone(music,show){
 const bytes=new Uint8Array(1024);
 const fallback='也可以按住蛋糕';
 let context,stream,source,analyser,own=false,pending=false,revision=0;
 let floor=.008,started=0,previousRoute;
 function stopTracks(media){
  for(const track of media.getTracks()){
   track.onended=null;
   track.stop()
  }
 }
 function release(){
  revision++;
  pending=false;
  if(stream)stopTracks(stream);
  source?.disconnect();
  context?.removeEventListener('statechange',state);
  if(own&&context.state!=='closed')context.close().catch(()=>{});
  if(previousRoute!==undefined){
   try{navigator.audioSession.type=previousRoute}catch{}
   previousRoute=undefined
  }
  if(stream)music.setListening(false);
  context=stream=source=analyser=null;
  own=false
 }
 function stop(message){
  release();
  show('idle',message)
 }
 function state(){
  if(!stream)return;
  if(context.state==='running')show('listening','对着麦克风轻轻吹气，或按住蛋糕');
  else show('resume','轻点继续，或按住蛋糕')
 }
 function resume(){
  const request=revision;
  state();
  if(context.state!=='running')context.resume().catch(()=>{
   if(request===revision)stop('声音检测未开启，'+fallback)
  })
 }
 async function toggle(){
  if(document.hidden)return;
  if(stream&&context.state!=='running')return resume();
  if(stream||pending)return stop();
  if(!navigator.mediaDevices?.getUserMedia||!(window.AudioContext||window.webkitAudioContext)){
   show('idle','无法使用麦克风，按住蛋糕就能吹灭蜡烛');
   return
  }
  const request=++revision;
  pending=true;
  show('pending','允许使用麦克风，或直接按住蛋糕');
  music.prepareWish();
  try{
   // Some embedded WebKit views start with a playback-only audio route.
   const session=navigator.audioSession;
   if(session?.type==='playback'){
    try{session.type='play-and-record';previousRoute='playback'}catch{}
   }
   const granted=await navigator.mediaDevices.getUserMedia({
    audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}
   });
   if(request!==revision){stopTracks(granted);return}
   stream=granted;
   pending=false;
   if(document.hidden)return stop();
   const track=stream.getAudioTracks()[0];
   if(!track||track.readyState==='ended')return stop('未检测到麦克风，'+fallback);
   track.onended=()=>stop('麦克风已断开，'+fallback);
   context=music.wishContext;
   if(!context){
    context=new (window.AudioContext||window.webkitAudioContext)();
    own=true
   }
   analyser=context.createAnalyser();
   analyser.fftSize=bytes.length;
   source=context.createMediaStreamSource(stream);
   source.connect(analyser);
   music.setListening(true);
   floor=.008;started=performance.now();
   context.addEventListener('statechange',state);
   resume()
  }catch(error){
   if(request!==revision)return;
   const denied=error.name==='NotAllowedError'||error.name==='SecurityError';
   stop((denied?'麦克风未授权':'麦克风暂不可用')+'，按住蛋糕就能吹灭蜡烛')
  }
 }
 function level(now){
  if(!analyser||context.state!=='running')return 0;
  analyser.getByteTimeDomainData(bytes);
  let sum=0;
  for(const sample of bytes)sum+=((sample-128)/128)**2;
  const rms=Math.sqrt(sum/bytes.length);
  // Briefly sample the room noise after lowering the background music.
  if(now-started<220){
   floor+=.2*(Math.min(rms,.025)-floor);
   return 0
  }
  if(rms<.035)floor+=.015*(rms-floor);
  return Math.min(1,Math.max(0,rms-Math.max(.012,floor*1.65))*4)
 }
 return {toggle,level,release,stop,get pending(){return pending}}
}
