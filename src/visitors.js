import * as T from 'three';
import { shade, halo } from './model.js';
import { starWand } from './wand.js';
import { actor,loadCast } from './mmm/actor.js';
import { pose as bodyPose } from './mmm/motion.js';
import { routes, size as insideSize } from './mmm/paths.js';
import { distance,clear,path,track,slide } from './mmm/floor.js';
import { direct } from './mmm/director.js';
import { addFigurine } from './mmm/figurines.js';
export const arrivalSeconds=5.45;
const outsideSize=.464;
const clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp;
const smooth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
const random=(a,b)=>mix(a,b,Math.random());
const V=(x,z)=>new T.Vector3(x,0,z);

function motion(puppet,i){
 const wand=starWand();
 puppet.bones.GripL.add(wand);
 const glint=new T.Sprite(new T.SpriteMaterial({map:halo.map,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
 glint.position.set(0,.41,.02);glint.scale.setScalar(.56);wand.add(glint);
 let accessory=-1;
 function play(a,t){
  if(a.trinket===-1&&accessory>=0){a.trinket=accessory;a.size=1}
  puppet.render(a,t);
  wand.visible=a.greeting==='Hold'&&a.weight>.01;
  if(wand.visible){
   wand.scale.setScalar(a.weight);
   glint.material.opacity=.40+.23*Math.sin(7*t);
  }
 }
 const sample=(key,time,weight=1,walk=0,step=0)=>{
  const a=bodyPose(i,time);
  Object.assign(a,{greeting:key,weight,walk,step,portrait:0,squash:0,nod:0,look:0,tilt:0});
  play(a,time);
 };
 return {play,sample,dress:k=>accessory=k};
}

function routeFor(person){
 const times=person.route.map(p=>p[0]);
 const curve=new T.CatmullRomCurve3(person.route.map(([,x,z])=>V(x,z)));
 const start=times[0],end=times.at(-1);
 const at=t=>{
  if(t<=start)return 0;
  if(t>=end)return 1;
  const i=times.findIndex(v=>v>=t);
  return (i-1+(t-times[i-1])/(times[i]-times[i-1]))/(times.length-1);
 };
 return {curve,start,end,at};
}

function createVisitor(scene,person,model,i,toys){
 const root=new T.Group();
 root.name=person.name+' · café';
 scene.add(root);
 const shadow=shade(root,0,0,.035,2.38,1.39);
 shadow.material=shadow.material.clone();
 shadow.material.opacity=.84;
 // Keep the faces readable under the shop's warmer lights. The animated
 // feet have a moving contact shadow, separate from the baked room shadows.
 model.scene.traverse(obj=>{
  if(!obj.isMesh)return;
  obj.frustumCulled=false;
  const m=obj.material;
  if(m.userData.cafe)return;
  m.userData.cafe=true;
  if(m.name.includes('Porcelain'))m.color.set('#eae7ee');
  else if(m.name.includes('ear'))m.color.multiplyScalar(.88);
  if(m.name.includes('print'))m.roughness=1;
 });
 const puppet=actor(root,model,i);
 if(toys)addFigurine(toys,puppet,i);
 const {sample:pose,play,dress}=motion(puppet,i);
 function perform(a,t){
  root.rotation.y=0;
  play(a,t);
  shadow.position.set(a.x,.009,a.z+.035);
  shadow.material.opacity=.84*clamp(1-.87*a.y,.32,1);
 }
 function stop(){
  state=null;
  shadow.position.set(0,.009,.035);shadow.material.opacity=.84;
  pose('Stand',0);
 }
 function march([x,z],yaw,step,intensity){
  place(x,z,yaw,insideSize);
  pose('Stand',0,0,intensity,step);
 }
 function location(){
  return [root.position.x,root.position.z,root.rotation.y];
 }
 const head=new T.Sphere(),belly=new T.Sphere(),pt=V(0,0);
 function hit(ray){
  if(!root.visible)return Infinity;
  head.center.set(0,.624,0);puppet.bones.Head.localToWorld(head.center);
  belly.center.set(0,.56,0);puppet.anchor.localToWorld(belly.center);
  head.radius=.345;belly.radius=.245;
  const depth=s=>ray.intersectSphere(s,pt)?pt.distanceTo(ray.origin):Infinity;
  return Math.min(depth(head),depth(belly));
 }
 const {curve,start,end,at}=routeFor(person);
 const first=curve.getPoint(0),home=curve.getPoint(1);
 const initial=-first.x*.035;
 function height(x,z){
  if(z<3.36)return .02*(1-smooth(1.76,1.89,Math.hypot(x,z-.245)));
  return -.036+.024*smooth(3.87,3.95,z)*(1-smooth(1.35,1.49,Math.abs(x)));
 }
 function place(x,z,yaw,size){
  root.position.set(x,height(x,z),z);
  root.rotation.y=yaw;
  root.scale.setScalar(size);
 }
 function greeting(t,still){
  if(still)return person.greet==='Blink'?0:.75;
  const cycle=(t+person.phase)%(person.greet==='Blink'?2.84:person.greet==='Wave'?3.08:2);
  return Math.min(2,cycle);
 }
 function welcome(t,still){
  dress(-1);
  place(first.x,first.z,initial,outsideSize);
  pose(person.greet,greeting(t,still));
 }
 function enter(seconds,time){
  const t=at(seconds),p=curve.getPoint(t),dir=curve.getTangent(t);
  const turn=smooth(start-.36,start+.11,seconds);
  const step=turn*(1-smooth(end-.06,end+.32,seconds));
  const heading=angle(initial,Math.atan2(dir.x,dir.z),turn);
  const yaw=angle(heading,person.look,smooth(end-.04,end+.39,seconds));
  place(p.x,p.z,yaw,mix(outsideSize,insideSize,smooth(.13,.55,t)));
  pose(person.greet,greeting(time,false),1-turn,step,Math.max(0,seconds-start+.21)*2.38);
 }
 let state,placed=null;
 function arrive(now,delay){
  place(home.x,home.z,person.look,insideSize);
  pose('Stand',0);
  state=null;placed=null;
  return now+delay;
 }
 function walkTo(now,dest,others,pace){
  const from=location(),points=path(from,dest,others);
  if(!points)return false;
  const route=track(points);
  if(route.length<.09)return false;
  state={kind:'Walk',now,face:from[2],look:dest[2]??0,route,duration:route.length/pace,heading:from[2]};
  return true;
 }
 function wander(now,mayWalk,others){
  const from=location(),face=from[2];
  if(mayWalk&&Math.random()<.67){
   const nearby=Array.from({length:6},()=>[from[0]+random(-1.24,1.24),from[1]+random(-1,1),random(-.53,.53)]);
   const places=placed?nearby:person.stops.concat(nearby.slice(0,2));
   const choices=places.filter(p=>distance(p,from)>.48&&(!placed||distance(placed,p)<1.58)&&clear(from,p,others));
   if(choices.length&&walkTo(now,choices[Math.floor(Math.random()*choices.length)],others,random(.51,.66)))return;
  }
  const kind=Math.random()<.66?'Blink':person.greet;
  state={kind,now,face,look:random(-.54,.54),duration:kind==='Blink'?1.35:2.48};
 }
 function indoor(now,others){
  if(!state)return false;
  const {kind,face,look,route,duration}=state;
  const t=now-state.now;
  if(kind==='Walk'){
   const begin=smooth(0,.42,t),finish=smooth(duration+.43,duration+.9,t);
   const f=clamp((t-.42)/duration,0,1);
   const p=route.at(route.length*f),to=route.at(route.length*f+.13);
   const start=location();
   if(!clear(start,p,others)){stop();return true}
   if(f<1){
    const h=Math.atan2(to[0]-p[0],to[1]-p[1]);
    state.heading=begin<1?h:angle(state.heading,h,.44);
   }
   place(p[0],p[1],angle(angle(face,state.heading,begin),look,finish),insideSize);
   pose('Stand',0,0,begin*(1-finish),t*1.45);
   if(t>=duration+.9){pose('Stand',0);state=null}
  }else{
   root.rotation.y=angle(face,look,smooth(0,.57,t));
   const w=smooth(0,.28,t)*(1-smooth(duration-.28,duration,t));
   pose(kind,Math.max(0,t-.24),w);
   if(t>=duration){pose('Stand',0);state=null}
  }
  return true;
 }
 function dragTo(target,others){
  const here=location();
  placed=slide(here,target,others);
  place(placed[0],placed[1],0,insideSize);
  return placed;
 }
 function watchPoint(){
  return puppet.anchor.getWorldPosition(new T.Vector3());
 }
 return {root,perform,stop,dress,hit,location,watchPoint,march,welcome,enter,arrive,wander,indoor,walkTo,dragTo,active:()=>!!state,walking:()=>state?.kind==='Walk'};
}

export async function welcomeParty(scene,reduced,hooks){
 const models=await loadCast();
 hooks.cast?.(models);
 const group=routes.map((person,i)=>createVisitor(scene,person,models[i],i,hooks.toys));
 const show=direct(scene,group,reduced,hooks);
 // Keep the group out of the close-up controls. Freeze the pose and
 // restore the exact materials (including the active star's glow) on return.
 const surfaces=new Set();
 for(const a of group)a.root.traverse(o=>{if(o.material)surfaces.add(o.material)});
 let visibility=1,saved;
 function fade(alpha){
  if(alpha===visibility)return;
  if(visibility===1)saved=Array.from(surfaces,m=>[m,m.opacity,m.transparent]);
  for(const a of group)a.root.visible=alpha>0;
  for(const [m,opacity,transparent] of saved){
   m.opacity=opacity*alpha;
   m.transparent=transparent||alpha<1;
  }
  visibility=alpha;
 }
 let time=0,prev=-1,roomTime=0,indoors=false;
 function settle(){
  indoors=true;roomTime=0;show.reset();
  group.forEach((a,i)=>a.next=a.arrive(0,[1.4,3.2,2.2,4.1,5.3][i]));
 }
 function animate(now,view,transition,paused){
  const solo=show.active;
  // Foreground guests can stand between a back-row guest and the close-up
  // camera. Exclude just those in its sightline, without stopping their walks.
  if(visibility===1){
   const close=view==='room'&&!transition&&solo&&!solo.stage&&solo.focus>.76;
   const [x,z]=close?solo.starts[solo.id]:[0,0];
   const c=Math.cos(solo?.view?.yaw||0),s=Math.sin(solo?.view?.yaw||0);
   for(const guest of group){
    const p=guest.root.position;
    const dx=p.x-x,dz=p.z-z;
    guest.root.visible=!(close&&dz*c+dx*s>.47&&Math.abs(dx*c-dz*s)<.68);
   }
  }
  if(transition&&!transition.cross){
   const u=clamp((now-transition.start)/transition.duration,0,1);
   fade(1-smooth(.08,.39,['room','shop'].includes(transition.old)?u:1-u));
  }else fade(view==='room'||view==='shop'?1:0);
  if(paused){prev=now;return false}
  if(!transition&&prev>=0&&now-prev<1000/30)return false;
  const dt=prev<0?0:clamp((now-prev)*.001,0,.12);
  const firstFrame=prev<0;
  prev=now;time+=dt;
  if(transition?.cross&&!reduced){
   const t=clamp((now-transition.start)/transition.duration,0,1);
   if(transition.old==='shop'){
    group.forEach(a=>a.enter(t*arrivalSeconds,time));
    return true;
   }
   // Once the group is behind the camera it can reform outside the door.
   if(t<.405)return false;
   indoors=false;group.forEach(a=>a.welcome(time,false));
   return true;
  }
  if(view==='poster'||view==='stars')return false;
  if(view==='shop'){
   const redraw=firstFrame||indoors||!reduced;
   if(redraw)group.forEach(a=>a.welcome(time,reduced));
   indoors=false;
   return redraw;
  }
  if(!indoors){settle();return true}
  if(view!=='room'||transition)return false;
  if(!show.dragging)roomTime+=dt;
  let changed=show.busy;
  if(show.tick(roomTime,now))return true;
  changed=changed||show.busy;
  if(reduced||show.dragging)return changed||show.dragging;
  for(const [i,a] of group.entries()){
   if(show.reserved(i))continue;
   const others=show.others(i);
   if(!a.active()&&roomTime>=a.next&&group.filter(b=>b.active()).length<3)
    a.wander(roomTime,group.filter(b=>b.walking()).length<2,others);
   if(a.indoor(roomTime,others)){
    changed=true;
    if(!a.active())a.next=roomTime+random(1.25,3.25);
   }
  }
  return changed;
 }
 const line=new T.Ray(),look=new T.Vector3(),point=new T.Vector3();
 function clearView(id,eye){
  look.copy(group[id].watchPoint());look.y+=.58;
  line.origin.copy(eye);line.direction.subVectors(look,eye).normalize();
  const d=look.distanceTo(eye);
  for(const [i,a] of group.entries()){
   if(i===id)continue;
   point.copy(a.watchPoint());point.y+=.62;
   if(point.distanceTo(eye)<d-.34&&line.distanceSqToPoint(point)<.38**2)a.root.visible=false;
  }
 }
 return Object.assign(animate,{show,clearView,pick(ray,maxDistance){
  let hit=-1;
  group.forEach((actor,i)=>{
   const d=actor.hit(ray);
   if(d<maxDistance){hit=i;maxDistance=d}
  });
  return hit;
 }});
}
