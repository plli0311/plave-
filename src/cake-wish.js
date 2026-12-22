import * as T from 'three';
import {candleMicrophone} from './microphone.js';

// The five flames share the cake transform. Keep each one anchored to its wick
// as it bends, shrinks and goes out. Wisps remain at the wick after extinction.
export function cakeWish(flames,light,music,reduced,finish){
 const brightness=light.intensity;
 for(const flame of flames){
  flame.position.y-=.084;
  for(const child of flame.children)child.position.y+=.084
 }
 const wisps=[];
 if(!reduced){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'#fffdf7');gradient.addColorStop(.46,'#fff6f0a8');gradient.addColorStop(1,'#ffe4ee00');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  const map=new T.CanvasTexture(canvas);
  for(const flame of flames)for(let j=0;j<4;j++){
   const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));
   sprite.visible=false;
   flame.parent.add(sprite);
   wisps.push({sprite,flame,j,start:-Infinity})
  }
 }
 const strength=flames.map(()=>1);
 let held=null,since=0,progress=0,last=0,active=false,button,hint,bar;
 const labels={idle:'用麦克风吹蜡烛',pending:'取消请求',listening:'关闭麦克风',resume:'轻点继续'};
 const mic=candleMicrophone(music,(state,message)=>{
  const label=labels[state];
  button.querySelector('span').textContent=label;
  button.setAttribute('aria-label',label);
  button.setAttribute('aria-pressed',String(state==='listening'));
  hint.textContent=message||'轻点按钮，再对着手机吹气，也可以按住蛋糕';
  bar.parentElement.hidden=state!=='listening'
 });
 function mount(actions,actionTag){
  active=true;
  hint=document.createElement('div');
  hint.className='room-hint wish-hint';hint.setAttribute('role','status');
  const meter=document.createElement('div');
  meter.className='breath-meter';meter.setAttribute('aria-hidden','true');
  bar=document.createElement('i');meter.append(bar);
  actions.append(hint,meter);
  button=actionTag('wish',labels.idle,()=>{if(active)mic.toggle()});
  mic.stop();
  last=performance.now()
 }
 function reset(){
  progress=0;held=null;
  strength.fill(1);
  for(const f of flames){f.visible=true;f.scale.setScalar(1);f.rotation.z=0}
  for(const w of wisps){w.start=-Infinity;w.sprite.visible=false}
  light.intensity=brightness
 }
 function interrupt(visibilityChange=false){
  if(!active)return;
  held=null;
  // A phone's microphone permission sheet may briefly cover the page.
  // The request itself checks document.hidden when permission resolves.
  if(visibilityChange&&mic.pending)return;
  mic.stop()
 }
 function leave(){
  if(active){mic.release();reset();active=false}
  for(const w of wisps){w.start=-Infinity;w.sprite.visible=false}
 }
 function hold(id){
  if(!active||held!==null)return;
  music.prepareWish();
  held=id;since=performance.now()
 }
 function release(id){
  if(id===undefined||id===held)held=null
 }
 function tick(now){
  let changed=false;
  for(const w of wisps){
   const t=(now-w.start)/850;
   if(t<0)continue;
   if(t>=1){
    if(w.sprite.visible){w.sprite.visible=false;changed=true}
    continue
   }
   const {sprite,flame,j}=w;
   sprite.visible=true;
   sprite.position.copy(flame.position);
   sprite.position.x+=.032*Math.sin(t*7+j*.6)+t*.056;
   sprite.position.y+=.025+t*.36;
   sprite.scale.setScalar(.042+.126*t);
   sprite.material.opacity=.7*(1-t);
   changed=true
  }
  if(!active)return changed;
  const dt=Math.min(.07,Math.max(0,(now-last)/1000));
  last=now;
  const level=mic.level(now);
  if(!bar.parentElement.hidden)bar.style.transform='scaleX('+Math.min(1,level*2)+')';
  const pressing=held!==null&&now-since>110;
  const push=Math.max(pressing?1.16:0,level>.09?Math.min(1.95,level*9):0);
  if(!push&&!progress)return changed;
  progress=T.MathUtils.clamp(progress+dt*(push||-.64),0,1.35);
  let total=0;
  for(const [i,f] of flames.entries()){
   if(!strength[i])continue;
   const amount=progress*(.8+i*.126);
   if(amount>=.9){
    strength[i]=0;f.visible=false;
    for(const w of wisps)if(w.flame===f)w.start=now+w.j*75;
    continue
   }
   const flutter=push&&!reduced?.08*Math.sin(now*.043+i*2.1):0;
   const s=strength[i]=Math.max(.12,1-amount+flutter);
   f.scale.set(Math.sqrt(s),s,Math.sqrt(s));
   f.rotation.z=reduced?0:push?-.36-.18*Math.sin(now*.03+i):0;
   total+=s
  }
  light.intensity=brightness*total/flames.length;
  if(!total){
   active=false;held=null;
   mic.release();
   finish()
  }
  return true
 }
 return {mount,tick,hold,release,reset,interrupt,leave,get blowing(){return active&&progress>0}}
}
