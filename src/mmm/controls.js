import {labels} from './motion.js';
import {effects} from './effects.js';
import {size} from './paths.js';
import {Vector3,MathUtils,Raycaster,Plane} from 'three';

const praise={2:['好厉害！','好可爱！'],4:['哥哥好帅！','宝宝好可爱！']};
export function controls(canvas,show,{actions,paper,pop,modal,btn,add,camera,redraw,watch}){
 const fx=effects(canvas);
 const ring=add(document.body,'i','touch-ring');
 ring.hidden=true;
 let gesture,caption,hint,hasFX=false;
 const guide='拖动 MMMM，让它们相遇';
 const ray=new Raycaster(),plane=new Plane(new Vector3(0,1,0),-.45);
 function floor(ev){
  if(!camera)return;
  const rect=canvas.getBoundingClientRect();
  ray.setFromCamera({x:2*(ev.clientX-rect.left)/rect.width-1,y:1-2*(ev.clientY-rect.top)/rect.height},camera);
  const p=ray.ray.intersectPlane(plane,new Vector3());
  return p&&[p.x,p.z];
 }
 function say(s){if(hint&&hint.textContent!==s)hint.textContent=s}
 const choose=(holder,title,run,cls)=>btn(holder,title,()=>{pop.close();run()},cls);
 function menu(){
  release();
  modal('MMMM  ✦  PLAVE','MMMM互动');
  const list=add(paper,'div','cast-menu');
  const stories=add(list,'div','cast-stories');
  choose(stories,'五只一起庆祝',()=>show.start('party'),'story-choice');
  choose(stories,'一起合影',()=>show.start('portrait'),'story-choice');
  const n=show.seen.size;
  const egg=choose(stories,'隐藏彩蛋',()=>show.start('secret'),'story-choice');
  egg.disabled=n<5;
  add(egg,'small','',n===5?'12 月 32 日':n+' / 5');
  if(n<5)add(list,'div','cast-note','和五只分别互动，解锁隐藏彩蛋');
 }
 function home(){
  const e=show.active;
  if(!e){
   const row=add(actions,'div','cast-dock');
   hint=add(row,'div','room-hint',guide);
   const dock=watch?.mount(row,hint)||row;
   if(watch?.id>=0)return;
   const play=btn(dock,'MMMM互动',menu,'primary friends-button');
   play.setAttribute('aria-haspopup','dialog');
   const icon=add(play,'span','','♡');icon.setAttribute('aria-hidden','true');
   return;
  }
  caption=add(actions,'div','room-hint cast-caption',show.text);
  caption.setAttribute('role','status');
  if(e.stage)return;
  const row=add(actions,'div','cast-actions');
  const choices=e.kind==='hold'&&praise[e.id]?praise[e.id].map((name,i)=>[i?'cute':'proud',name]):
   [['tap','轻点'],['pet','摸摸'],['hold','长按']];
  for(const [kind,text] of choices){
   const b=btn(row,text,()=>show.interact(kind,e.id));
   b.setAttribute('aria-pressed',String(kind===e.kind));
  }
 }
 function down(ev,id){
  show.hold(id);
  const origin=show.active?null:floor(ev);
  gesture={id,pointer:ev.pointerId,x:ev.clientX,y:ev.clientY,start:performance.now(),length:0,
   origin,at:origin?show.location(id):null,firstX:ev.clientX,firstY:ev.clientY};
  ring.style.left=ev.clientX+'px';ring.style.top=ev.clientY+'px';
 }
 function trigger(kind){
  if(!gesture||gesture.done)return;
  ring.hidden=true;
  gesture.done=true;
  show.interact(kind,gesture.id);
 }
 function move(ev){
  if(!gesture||gesture.pointer!==ev.pointerId)return false;
  const g=gesture;
  g.length+=Math.hypot(ev.clientX-g.x,ev.clientY-g.y);g.x=ev.clientX;g.y=ev.clientY;
  if(g.done)return true;
  g.delta=Math.hypot(g.x-g.firstX,g.y-g.firstY);
  if(g.origin&&(g.drag||g.delta>9)){
   g.drag=true;ring.hidden=true;canvas.style.cursor='grabbing';
   const p=floor(ev);
   if(p){
    const target=[g.at[0]+p[0]-g.origin[0],g.at[1]+p[1]-g.origin[1]];
    const actual=show.drag(g.id,target);
    if(actual){
     const blocked=Math.hypot(target[0]-actual[0],target[1]-actual[1])>.12;
     say(blocked?'这里有点挤，绕一下吧':'松手放下 MMMM');
    }
    redraw();
   }
  }else if(!g.origin&&g.length>18)trigger('pet');
  return true;
 }
 function release(ev){
  if(!gesture||ev&&gesture.pointer!==ev.pointerId)return false;
  const g=gesture;
  if(ev&&!g.done&&(ev.clientX!==g.x||ev.clientY!==g.y))move(ev);
  if(g.drag){
   const stroke=!!ev&&g.delta<9&&g.length>18;
   if(stroke)show.drag(g.id,g.at);
   show.drop(g.id,!!ev&&!stroke);
   if(stroke)trigger('pet');
   canvas.style.cursor='grab';redraw();
  }else if(ev)trigger(g.length>18?'pet':performance.now()-g.start>=600?'hold':'tap');
  gesture=null;show.hold(-1);ring.hidden=true;return true;
 }
 function tick(now){
  if(!gesture?.drag)say(show.encounter||guide);
  if(!gesture||gesture.done||gesture.drag)return;
  const f=(now-gesture.start)/600;
  if(f>.2){ring.hidden=false;ring.style.setProperty('--progress',Math.min(100,100*f)+'%')}
  if(f>=1)trigger('hold');
 }
 function frame(base,camera,tween,tv){
  const e=show.active;
  if(!e)return base;
  const group=!!e.stage;
  let title=show.text;
  if(e.stage&&e.focus<.85)title=e.ready||e.exiting!==undefined?'继续逛逛吧':labels[e.kind]+' · 集合啦';
  if(caption&&caption.textContent!==title)caption.textContent=title;
  if(!e.focus)return base;
  const [x,z]=group?[0,2.48]:e.starts[e.id];
  const w=group?4.11:1.41,h=group?2.42:1.72;
  const d=Math.max(h,w/camera.aspect)*.5/Math.tan(MathUtils.degToRad(camera.fov*.5));
  const c=new Vector3(x,group?.72:.392,z);
  const {yaw,pitch}=e.view||{yaw:0,pitch:.243};
  const horiz=d*Math.cos(pitch);
  const close={p:new Vector3(horiz*Math.sin(yaw),d*Math.sin(pitch),horiz*Math.cos(yaw)).add(c),c};
  return tween(base,e.tv?tween(close,tv(),e.tv):close,e.focus);
 }
 function draw(camera,room){
  if(!hasFX&&(!room||!show.sprites.length))return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const project=(x,y,z)=>{
   const pt=new Vector3(x,y,z).project(camera);
   return {x:(1+pt.x)*w/2,y:(1-pt.y)*h/2};
  };
  const first=show.sprites[0];
  const d=first?camera.position.distanceTo(new Vector3(...first.slice(1,4))):1;
  fx.reset(Math.max(22,h*size/(2*d*Math.tan(MathUtils.degToRad(camera.fov*.5)))),project);
  hasFX=room&&!!first;
  if(hasFX)for(const mark of show.sprites)fx.draw(...mark);
 }
 return {home,down,move,release,tick,frame,draw,menu};
}
