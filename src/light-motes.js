// Let the compositor animate the lights even when the WebGL scene is at rest.
export function lightMotes(container){
 const layers=[.45,1].map(depth=>{
  const el=document.createElement('div');
  container.append(el);
  return {el,depth};
 });
 let roomDistance;
 function mote(index){
  const {el,depth}=layers[index%2];
  const dot=document.createElement('span');
  const random=(a,b)=>a+(b-a)*Math.random();
  const soft=index%12===5;
  dot.className=soft?'mote haze':'mote';
  // Spread the two depths over the frame, with a little irregularity.
  const x=(index*75.4878+27)%100+random(-2,2);
  const y=(index*56.9840+19)%100+random(-2,2);
  const size=soft?random(32,54):random(10,21)+depth*5;
  dot.style.cssText=`left:${x}%;top:${y}%;width:${size}px;
    --dx:${random(-20,20)}px;--dy:${random(18,46)*depth}px;
    --drift:${random(4,9)}s;--pulse:${random(1.7,4.2)}s;--phase:${random(-30,0)}s`;
  el.append(dot);
 }
 function resize(width,height,distance){
  roomDistance=distance;
  const count=Math.max(44,Math.min(144,Math.round(width*height/7800)+18));
  let n=container.querySelectorAll('.mote').length;
  while(n<count)mote(n++);
  while(n>count){
   n--;
   layers[n%2].el.lastChild.remove();
  }
 }
 function follow(camera,target){
  // Use continuous camera coordinates, including during the door and zoom transitions.
  const axis=camera.matrixWorld.elements;
  const near=Math.max(0,1-camera.position.distanceTo(target)/roomDistance);
  const dx=-axis[8]*6-target.x*.75;
  const dy=(axis[9]-.35)*7-target.y*.4;
  for(const {el,depth} of layers){
   el.style.transform=`translate(${dx*depth}%,${dy*depth}%) scale(${1+near*depth*.18})`;
   el.style.opacity=Math.min(1,.5+near*.93);
  }
 }
 return {resize,follow};
}

// A short trail in screen space, independent of camera motion and scene redraws.
export function pointerLights(){
 const trail=document.createElement('div');
 trail.id='pointer-lights';trail.setAttribute('aria-hidden','true');
 document.getElementById('motes').after(trail);
 const dots=Array.from({length:16},()=>{
  const el=document.createElement('span');
  trail.append(el);
  return {el,animation:null}
 });
 let last=null,next=0,step=12;
 function sparkle(x,y){
  const dot=dots[next++%dots.length];
  dot.animation?.cancel();
  const size=.56+Math.random()*.57;
  const drift=Math.random()*14-7,lift=7+Math.random()*14;
  x+=Math.random()*7-3.5;y+=Math.random()*7-3.5;
  const at=(t,scale)=>'translate3d('+(x+drift*t)+'px,'+(y-lift*t)+'px,0) scale('+size*scale+')';
  dot.animation=dot.el.animate([
   {transform:at(0,.62),opacity:.65},
   {transform:at(.08,1),opacity:.98,offset:.13},
   {transform:at(.53,.78),opacity:.53,offset:.53},
   {transform:at(1,.15),opacity:0}
  ],{duration:390+Math.random()*200})
 }
 function reset(){last=null}
 window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||e.target.closest('dialog')){reset();return}
  const x=e.clientX,y=e.clientY;
  if(!last||e.timeStamp-last.time>140){
   last={x,y,time:e.timeStamp};
   sparkle(x,y);
   return
  }
  // Sample by distance, not by the mouse polling rate. Limit the length
  // of the trail when events arrive far apart on a busy frame.
  const dx=x-last.x,dy=y-last.y,d=Math.hypot(dx,dy);
  last.time=e.timeStamp;
  if(d<step)return;
  let remaining=Math.min(80,d);
  while(remaining>=step){
   remaining-=step;
   sparkle(x-dx*remaining/d,y-dy*remaining/d);
   step=9+Math.random()*8
  }
  last.x=x-dx*remaining/d;last.y=y-dy*remaining/d
 },{passive:true});
 document.documentElement.addEventListener('pointerleave',reset);
 window.addEventListener('blur',reset)
}
