import {Vector3,Raycaster,MathUtils,Plane,Box3,Ray} from 'three';
import {cast} from './actor.js';

const {sin,cos,exp}=Math,clamp=MathUtils.clamp;
const lens=2*Math.tan(MathUtils.degToRad(16.5));
const chevron='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
const lensIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg>';

// Keep a room camera independent of the single-gesture and group shots.
// Follow the actor's animated anchor (feet), without copying the bounce of its head.
export function observer(camera,show,defaults,{add,btn,changed,reduced}){
 const aim=new Vector3(),center=new Vector3(),plane=new Plane(new Vector3(0,1,0),-.49);
 const ray=new Raycaster();
 let yaw,pitch,distance,radius,id=-1,previous=0,moving=false,scaled=false,aspect=camera.aspect;
 let name,heart,range;
 function reset(immediate=false){
  const o=defaults();
  id=-1;scaled=false;aim.copy(o.center);radius=o.r;
  yaw=o.a;pitch=o.t;
  center.copy(aim);distance=radius;previous=0;
  if(!immediate)changed();
 }
 reset(true);
 function point(){
  const p=show.position(id);
  return new Vector3(p.x,p.y+.51,p.z);
 }
 function track(i,close=true){
  const fresh=id<0;
  id=(i+cast.length)%cast.length;
  scaled=true;
  if(fresh&&close){
   radius=Math.max(1.95,1.28/camera.aspect)/lens;
   pitch=.215;yaw=0;
  }
  aim.copy(point());
  if(fresh)changed();
  sync();
 }
 function sync(){
  if(id<0||!name)return;
  if(name.textContent!==cast[id][2]){
   name.textContent=cast[id][2];heart.style.color=cast[id][3];
  }
  const text=show.encounter||'拖动空白处转一转';
  if(range.textContent!==text)range.textContent=text;
 }
 function zoom(f,x=0,y=0,guest=-1){
  const home=defaults(),old=radius;
  const next=clamp(old*f,Math.max(1.13,.75/camera.aspect),Math.min(78,home.r*1.72));
  if(next===old)return;
  scaled=true;
  if(id<0&&guest>=0&&f<1)track(guest,false);
  if(id<0){
   // Dolly about the point under the pointer, including the pinch midpoint.
   ray.setFromCamera({x,y},camera);
   const p=ray.ray.intersectPlane(plane,new Vector3());
   if(p&&f<1){
    p.x=clamp(p.x,-4.7,4.7);p.z=clamp(p.z,-2.84,3.08);
    aim.lerp(p,1-next/old);
   }
   if(f>1)aim.lerp(home.center,clamp((next-old)/Math.max(.01,home.r-old),0,1));
  }else if(next>=home.r&&f>1){
   id=-1;aim.copy(home.center);changed();
  }
  radius=next;
 }
 function pan(dx,dy,h){
  if(!dx&&!dy)return;
  const factor=radius*lens/h;
  const a=-dx*factor,b=-dy*factor/Math.max(.35,sin(pitch));
  aim.x=clamp(aim.x+a*cos(yaw)+b*sin(yaw),-4.65,4.65);
  aim.z=clamp(aim.z-a*sin(yaw)+b*cos(yaw),-2.8,3.08);
  scaled=true;
  if(id>=0){id=-1;changed()}
 }
 function rotate(dx,dy,w,h){
  yaw-=dx*5.1/w;
  pitch=clamp(pitch+dy*2.12/h,.052,1.535);
 }
 function resize(){
  if(!scaled)distance=radius=defaults().r;
  else if(id>=0){
   const scale=Math.max(1.95,1.28/camera.aspect)/Math.max(1.95,1.28/aspect);
   radius=distance=clamp(radius*scale,Math.max(1.13,.75/camera.aspect),defaults().r);
  }
  aspect=camera.aspect;
 }
 function shot(){
  const planar=distance*cos(pitch);
  return {p:new Vector3(planar*sin(yaw),distance*sin(pitch),planar*cos(yaw)).add(center),c:center.clone()};
 }
 function tick(now){
  const dt=clamp((now-previous)/1000,0,.08);
  previous=now;
  if(id>=0){
   if(!show.dragging)aim.copy(point());
   if(name?.isConnected)sync();
  }
  const k=reduced?1:1-exp(-dt*13);
  moving=center.distanceToSquared(aim)>1e-8||Math.abs(distance-radius)>.0001;
  center.lerp(aim,moving?k:1);distance+=(radius-distance)*(moving?k:1);
  return moving;
 }
 function mount(row,hint){
  const dock=add(row,'div','watch-controls');
  if(id<0){
   const near=btn(dock,'近看',()=>track(0),'primary watch-near');
   near.insertAdjacentHTML('afterbegin',lensIcon);return dock;
  }
  hint.hidden=true;
  const strip=add(dock,'div','watch-strip');
  function control(title,icon,fn){
   const b=btn(strip,title,fn,'watch-round');b.title=title;b.innerHTML=icon;return b;
  }
  control('缩小','−',()=>zoom(1.26));
  control('上一只',chevron,()=>track(id-1));
  const label=add(strip,'span','watch-name');
  label.setAttribute('aria-live','polite');
  heart=add(label,'b','','♥');name=add(label,'span');
  control('下一只',chevron,()=>track(id+1)).classList.add('watch-next');
  control('放大','＋',()=>zoom(1/1.26));
  range=add(row,'div','room-hint watch-hint');sync();
  return dock;
 }
 return {reset,zoom,pan,rotate,tick,shot,track,mount,resize,get id(){return id},
  get changed(){const o=defaults();return scaled||Math.abs(yaw-o.a)>.02||Math.abs(pitch-o.t)>.02}};
}

// A dollhouse cutaway. Keep the floor and rug in place and remove only
// the scenery between the lens and the character being followed.
export function sightLines(parts,mail,player,counter,candles){
 const groups={...parts,mail,player};
 const v=new Vector3(),ray=new Ray();
 const bounds={
  bar:[[-4.98,0,-3.15,-2.36,1.9,-.33],[-4.46,1.78,-2.9,-3.47,2.06,-2.66]],card:[[2.48,0,-2.96,4.74,1.94,-1.81]],
  seat:[[3.93,0,-1.53,5.04,1.24,1.13]],tea:[[2.89,0,-.34,3.96,.99,.73]],
  mail:[[-4.9,0,1.49,-3.81,1.56,2.37]],player:[[3.49,0,1.68,4.96,1.44,3.07]],
  balloons:[[-2.34,0,-2.69,-1.51,2.85,-1.84],[1.51,0,-2.69,2.34,2.85,-1.84]],
  cake:[[-1.26,0,-1.03,1.26,1.13,1.52],[-.91,1.1,-.64,.91,2.09,1.14],[-.65,2,-.38,.65,2.85,.88]]
 };
 for(const k in bounds)bounds[k]=bounds[k].map(a=>new Box3(new Vector3(...a.slice(0,3)),new Vector3(...a.slice(3))).expandByScalar(.11));
 const cut=new Set();
 function update({p,c},indoor,tracking){
  cut.clear();
  if(indoor){
   if(p.x< -4.98&&(p.z<3.6||p.x< -p.z*.45))cut.add('left');
   if(p.x>4.98&&(p.z<3.6||p.x>p.z*.45))cut.add('right');
   if(p.z< -3.01)cut.add('back');
   if(tracking){
    for(const h of [-.29,.21]){
     ray.origin.copy(c);ray.origin.y+=h;
     ray.direction.subVectors(p,ray.origin);
     const d=ray.direction.length();
     ray.direction.normalize();
     for(const k in bounds)if(bounds[k].some(box=>ray.intersectBox(box,v)&&v.distanceTo(ray.origin)<d))cut.add(k);
    }
   }
  }
  for(const k in groups){
   if(!indoor&&(k==='mail'||k==='player'))continue;
   groups[k].visible=!cut.has(k);
  }
  counter.visible=!cut.has('bar');candles.visible=!cut.has('cake');
 }
 return {update,hidden:k=>cut.has(k)||k==='tv'&&cut.has('card')||cut.has('back')&&(k.startsWith('print')||k==='anniversary')};
}
