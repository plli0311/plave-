import {PI,cream,rose,pink,choc,gold,colors,mat,group,box,ball,cyl,tor,shade,plane,paint,label,serif} from './model.js';

export const tvCenter = .13;
const interval = 2000;

function glass(ctx,w,h){
 // Keep a flat image plane inside the gently bowed CRT rim.
 ctx.beginPath();
 ctx.moveTo(94,27);
 ctx.quadraticCurveTo(w/2,-10,w-94,27);
 ctx.quadraticCurveTo(w-29,32,w-22,100);
 ctx.quadraticCurveTo(w+6,h/2,w-22,h-100);
 ctx.quadraticCurveTo(w-29,h-32,w-94,h-27);
 ctx.quadraticCurveTo(w/2,h+10,94,h-27);
 ctx.quadraticCurveTo(29,h-32,22,h-100);
 ctx.quadraticCurveTo(-6,h/2,22,100);
 ctx.quadraticCurveTo(29,32,94,27);
 ctx.closePath();
}

function drawScreen(ctx,photo){
 const {width:w,height:h}=ctx.canvas;
 ctx.clearRect(0,0,w,h);
 ctx.save();
 glass(ctx,w,h);
 ctx.clip();
 const tint=ctx.createLinearGradient(0,0,0,h);
 tint.addColorStop(0,'#593b4b');tint.addColorStop(.5,'#362535');tint.addColorStop(1,'#523343');
 ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
 if(photo){
  const width=photo.naturalWidth||photo.width,height=photo.naturalHeight||photo.height;
  const scale=Math.min((w-92)/width,(h-94)/height);
  const iw=width*scale,ih=height*scale;
  ctx.drawImage(photo,(w-iw)/2,(h-ih)/2,iw,ih);
 }
 const sheen=ctx.createLinearGradient(0,0,w*.22,h);
 sheen.addColorStop(0,'#fff9f12b');sheen.addColorStop(.35,'#fff1f400');sheen.addColorStop(1,'#ffdfeb10');
 ctx.fillStyle=sheen;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#fff8f51c';ctx.beginPath();ctx.moveTo(w*.72,0);ctx.lineTo(w,0);
 ctx.lineTo(w,h*.29);ctx.lineTo(w*.79,h*.34);ctx.fill();
 glass(ctx,w,h);
 ctx.strokeStyle='#271421';ctx.shadowColor='#1e101c';ctx.shadowBlur=26;
 ctx.lineWidth=16;ctx.stroke();
 ctx.restore();
}

// The playground's 12/32 broadcast, drawn into the café CRT.
function broadcast(){
 const c=document.createElement('canvas');c.width=640;c.height=320;
 const ctx=c.getContext('2d');
 return t=>{
  ctx.fillStyle='#513956';ctx.fillRect(0,0,640,320);
  ctx.textAlign='center';ctx.fillStyle='#ffe1b3';
  ctx.font='bold 32px monospace';ctx.fillText('✧  A S T E R U M  ✧',320,68);
  ctx.font='bold 76px monospace';ctx.fillStyle='#fff8e7';ctx.fillText('2024.12.32',320,173);
  ctx.font='bold 55px monospace';ctx.fillStyle='#ffaebe';ctx.fillText('11:01',320,258);
  ctx.fillStyle='#fff6f31c';for(let j=0;j<320;j+=6)ctx.fillRect(0,j,640,2);
  if(t<1.1||t>6)for(let j=0;j<70;j++){
   ctx.fillStyle=j%2?'#e1c6e696':'#392d52b2';
   ctx.fillRect(Math.random()*700-160,Math.random()*320,200,Math.random()*18)
  }
  return c;
 }
}

export function television(parent,slides){
 const set=group(parent,tvCenter,1.156,.015);
 shade(set,0,0,0,1.8,1.02);
 box(set,rose,0,.044,0,.978,.086,.594,.027);
 box(set,gold,0,.081,0,1.02,.023,.616,.01);
 box(set,'#cb7486',0,.561,-.125,1.236,.941,.538,.077);
 box(set,mat(pink,{roughness:.38}),0,.581,.081,1.312,1.012,.63,.088);
 box(set,'#dd8999',0,.678,.389,1.215,.813,.071,.035);
 box(set,'#ffcfcc',0,.678,.412,1.18,.777,.049,.024);
 const screen=paint(1200,750,ctx=>drawScreen(ctx),true);
 const ctx=screen.map.image.getContext('2d');
 // Keep the screen clear of the pink bezel even at overview depth precision.
 screen.polygonOffset=true;screen.polygonOffsetFactor=-1;screen.polygonOffsetUnits=-2;
 plane(set,screen,0,.678,.452,1.16,.725);

 // Slotted speaker, printed badge, five pilot lights and a brass tuning dial.
 for(let i=0;i<8;i++){
  const y=.15+i*.017;
  box(set,'#9e5364',-.426,y,.396,.323,.009,.009,.004);
  box(set,'#ffd4cd',-.426,y-.005,.396,.323,.004,.008,.002);
 }
 label(set,'P L A V E',-.117,.206,.4,.219,.049,choc,serif);
 colors.forEach((c,i)=>{
  const x=.072+i*.068;
  tor(set,gold,x,.209,.397,.021,.005,true,20);
  ball(set,mat(c,{emissive:c,emissiveIntensity:.25}),x,.209,.398,.017);
 });
 const dial=group(set,.49,.207,.399);
 cyl(dial,rose,0,0,.012,.091,.025).rotation.x=PI/2;
 tor(dial,gold,0,0,.032,.076,.01,true);
 cyl(dial,cream,0,0,.048,.068,.04).rotation.x=PI/2;
 cyl(dial,pink,0,0,.069,.058,.009).rotation.x=PI/2;
 box(dial,gold,0,.04,.075,.008,.029,.005,.002);

 // Decode just the next slide. Keep the current frame visible while it loads.
 let index=0,next,ready=false,deadline=0,paused=false,current,signal=-1,remaining=0;
 const transmission=broadcast();
 let local;
 function preload(){
  if(!slides.length)return;
  next=new Image();
  next.decoding='async';
  next.onload=()=>{ready=true};
  next.onerror=()=>{ready=true};
  next.src=local?.[slides[index]]??slides[index];
  index=(index+1)%slides.length;
 }
 if(location.protocol==='file:'){
  const script=document.createElement('script');
  script.onload=()=>{local=window.CafeTV;delete window.CafeTV;preload()};
  script.onerror=()=>{console.warn('离线电视相册加载失败');preload()};
  script.src='photos/tv/offline.js?v=29';document.head.append(script);
 }else preload();
 return {
  get paused(){return paused},
  signal(t,now){
   const frame=t<0?-1:t<1.1||t>6?Math.floor(14*t):16;
   if(frame===signal)return;
   if(signal<0)remaining=Math.max(0,deadline-now);
   if(frame<0)deadline=now+remaining;
   signal=frame;
   drawScreen(ctx,frame<0?current:transmission(t));
   screen.map.needsUpdate=true;
  },
  toggle(){paused=!paused;deadline=performance.now()+interval},
  tick(now){
   if(signal>=0||paused||!ready||now<deadline)return false;
   const valid=next.naturalWidth>0;
   if(valid){
    current=next;drawScreen(ctx,current);
    screen.map.needsUpdate=true;
   }
   deadline=now+(valid?interval:250);
   ready=false;
   preload();
   return valid
  }
 }
}
