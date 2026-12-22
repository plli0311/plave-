import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {Sphere,Vector3} from 'three';
import {group,shade,ball,cream,gold} from './model.js';
import {actor,cast} from './mmm/actor.js';
import {ease,pose} from './mmm/motion.js';
import {signature,pitcher,recipes} from './specials.js';

const stampsKey='plave-cafe.barista.stamps.1';
function readStamps(){
 try{return new Set(JSON.parse(localStorage.getItem(stampsKey)||'[]').filter(i=>Number.isInteger(i)&&i>=0&&i<5))}
 catch{return new Set()}
}
const pulse=(t,a,b,d)=>ease(t,a,a+d)*(1-ease(t,b-d,b));
const {sin,cos}=Math;
function performancePose(i,time,t,ready){
 const a=pose(i,time),pour=pulse(t,.02,2.66,.44);
 const bow=pulse(t,3.16,4.45,.48),happy=pulse(t,2.66,4.35,.41);
 a.portrait=1-pour;
 a.left=a.right=[pour,.42,-.16,1,-.62,.45,1];
 a.nod+=.165*pour+.163*bow+.035*sin(2.1*time);
 a.turn=.29*(1-pour);a.look=.07*sin(1.8*time)*(1-pour);
 a.mouth=happy>.36?2:ready?3:0;
 const greet=ready?.35+.25*sin(4*time):pulse(t,2.61,4.48,.47);
 if(t>2.57||ready){
  const wave=[greet,.94,-.28,.52,.56,.38+.3*sin(9*time),.79];
  const hug=[greet,.72,-.34,.97,-.28,.28,.93];
  if(i===0){
   a.left=a.right=hug;a.bend=.22*bow;a.shut=pulse(t,3.35,4.05,.26);
  }else if(i===1){
   a.left=[greet,.89,-.32,.91,.86,.27,.82];
   a.wand=happy;a.wandAngle=-.8+.22*sin(7*t);a.wink=bow;
  }else if(i===2){
   a.left=a.right=hug;a.shut=bow;a.tilt+=.12*happy;
   a.y=.145*Math.max(0,sin((t-2.79)*8.4))*happy;
  }else if(i===3){
   a.wag=sin(time*10);a.cream=happy;a.right=hug;a.left=wave;a.tilt+=.056*sin(time*6);
  }else{
   a.left=wave;a.right=[greet,.83,-.68,.24,-.77,-.26,.55];
   a.nod-=.19*happy;a.wink=bow;
  }
 }else if(t<0){
  a.tilt+=.052*sin(time*2);
  a.left=[pulse(time%5.8,.23,2,.5),.86,-.31,.73,.78,.3+.28*sin(time*8),.76];
 }
 return a;
}
export function baristaStation(counter,reduced,{add,btn,modal,paper,pop,refresh}){
 const cups=recipes.map((_,i)=>signature(counter,i)),staff=group(counter,1.005,1.127,-.31);
 const pour=pitcher(counter),stamps=readStamps(),actors=[],sparkles=[];
 const shadow=shade(counter,1.005,1.127,-.31,.82,.55);
 let models,chosen=0,lastServed=2,state='order',clock=0,elapsed=0,previous=0,active=false;
 let choices,title,caption,action;
 staff.visible=shadow.visible=false;
 for(let i=0;i<8;i++){
  const star=group(counter);
  ball(star,i%2?gold:cream,0,0,0,.013,.052,.013);
  ball(star,i%2?gold:cream,0,0,0,.039,.013,.013);
  star.visible=false;sparkles.push(star);
 }
 // Use an independent skeleton so an order never resets a visitor's walk,
 // photo, outfit or saved position in the room.
 function load(source){
  models=source.map(m=>{
   const scene=clone(m.scene),copies=new Map();
   scene.traverse(o=>{
    if(!o.isMesh)return;
    const original=o.material;
    if(!copies.has(original))copies.set(original,original.clone());
    o.material=copies.get(original);
    if(o.name==='Face_•_Pad_print')o.geometry=o.geometry.clone();
   });
   return {scene,animations:m.animations};
  });
  display(lastServed,1,1,1);
 }
 function employee(i){
  if(!actors[i]){
   const root=group(staff);
   const puppet=actor(root,models[i],i);
   actors[i]={root,puppet};
  }
  for(const [j,a] of actors.entries())if(a)a.root.visible=j===i;
  return actors[i].puppet;
 }
 function display(i,level,finish,serve){
  cups.forEach((cup,j)=>cup.root.visible=j===i);
  cups[i].set(level,finish,serve);
 }
 function paint(){
  const making=state==='making',ready=state==='ready'||state==='served',t=making?elapsed:ready?4.6:-1;
  const who=employee(chosen),cup=cups[chosen];
  const level=ready?1:ease(t,.76,2.09);
  const end=ready?1:ease(t,2.36,3.02);
  display(chosen,level,end,ready?1:ease(t,3.04,3.89));
  who.render(performancePose(chosen,clock,t,ready),clock);
  pour(who.bones,cup,pulse(t,.16,2.61,.29),pulse(t,.42,2.39,.34),pulse(t,.75,2.11,.12));
  sparkles.forEach((star,k)=>{
   const u=(t-2.43-k*.072)/1.23;
   star.visible=u>0&&u<1;
   if(!star.visible)return;
   const a=k*Math.PI/4;
   star.position.set(1+.54*cos(a)*(.4+u),1.46+.34*u+.09*sin(a),.29+.14*sin(a));
   star.scale.setScalar(sin(u*Math.PI));star.rotation.z=u*1.55;
  });
 }
 function transition(entering){
  previous=0;
  if(entering){
   active=true;state='order';elapsed=0;clock=0;
   paint();
  }else if(state==='making'){
   state='order';paint();
  }
 }
 function fade(f){
  const k=ease(f,.33,.87);
  staff.visible=shadow.visible=k>.001;
  staff.scale.setScalar(.46*k);
  shadow.scale.set(.82*k,.55*k,1);
  if(f===0&&!active)display(lastServed,1,1,1);
  if(f===0&&active&&staff.userData.shown){
   active=false;staff.userData.shown=false;
   for(const s of sparkles)s.visible=false;
   pour(null,null,0,0,0);display(lastServed,1,1,1);
  }
  if(k===1)staff.userData.shown=true;
 }
 function say(line){if(caption&&caption.textContent!==line)caption.textContent=line}
 function refreshMenu(){
  const [member,,name]=cast[chosen];
  title.textContent=member+'  ♡  '+recipes[chosen][0];
  choices.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===chosen));
   b.classList.toggle('stamped',stamps.has(i));
   b.setAttribute('aria-label',cast[i][2]+(stamps.has(i)?'，已收集':''));
   b.disabled=state==='making';
  });
  say(state==='ready'?recipes[chosen][3]:state==='making'?name+'正在准备杯子…':'今天想喝谁做的特饮？');
  action.disabled=state==='making';
  action.textContent=state==='making'?'调制中…':state==='ready'?'接过特饮':'请'+name+'调制';
  refresh();
 }
 function choose(i){
  if(state==='making'||i===chosen)return;
  chosen=i;state='order';elapsed=0;paint();refreshMenu();
 }
 function accept(){
  const [member,en,name,color]=cast[chosen];
  stamps.add(chosen);
  try{localStorage.setItem(stampsKey,JSON.stringify([...stamps]))}catch{}
  modal('PLAVE  ✦  Anniversary Café','');
  const ticket=add(paper,'div','bar-ticket');
  ticket.style.setProperty('--stamp',color);
  add(ticket,'div','ticket-number','No. 0'+(chosen+1)+'   /   '+member);
  add(ticket,'h2','',recipes[chosen][0]);
  add(ticket,'div','ticket-stamp',en);
  add(ticket,'div','ticket-story',recipes[chosen][4]);
  add(ticket,'div','ticket-signed','— '+name+'  ♡');
  const hearts=add(ticket,'div','stamp-list');
  cast.forEach(([, ,user,c],i)=>{
   const slot=add(hearts,'span','',stamps.has(i)?'♥':'♡');
   slot.style.color=stamps.has(i)?c:'#caa5a3';slot.title=user;
  });
  add(ticket,'div','ticket-count',stamps.size===5?'五只的心意都收齐啦！':'咖啡师印章　'+stamps.size+' / 5');
  btn(ticket,'收好小票',()=>pop.close());
  state='served';refreshMenu();
  action.textContent='再来一杯';say(name+'的特饮，请慢用 ♡');
 }
 function press(){
  if(!active||state==='making')return;
  if(state==='ready'){accept();return}
  elapsed=0;state=reduced?'ready':'making';
  if(reduced)lastServed=chosen;
  paint();refreshMenu();
 }
 function mount(actions){
  const box=add(actions,'section','bar-menu');
  box.setAttribute('aria-label','MMMM 一日咖啡师');
  add(box,'div','bar-label','MMMM  ✧  一日咖啡师');
  const row=add(box,'div','bar-staff');
  choices=cast.map(([member,en,name,color],i)=>{
   const b=btn(row,name,()=>choose(i),'bar-name');b.title=member+' · '+en;
   b.style.setProperty('--stamp',color);add(b,'span','','♥').setAttribute('aria-hidden','true');
   return b;
  });
  const line=add(box,'div','bar-order');
  const words=add(line,'div','bar-words');
  title=add(words,'strong');caption=add(words,'span');
  caption.setAttribute('role','status');
  action=btn(line,'',press,'primary');
  refreshMenu();
 }
 function tick(now,paused){
  const delta=previous?Math.max(0,Math.min(.12,(now-previous)*.001)):0;
  previous=now;
  if(paused||reduced)return false;
  clock+=delta;
  if(state==='making'){
   elapsed+=delta;
   const name=cast[chosen][2];
   if(elapsed>=4.46){state='ready';lastServed=chosen;refreshMenu()}
   else if(elapsed>=2.41)say(recipes[chosen][3]);
   else if(elapsed>=.73)say(name+'正在倒入'+['牛乳','玫瑰茶','草莓牛乳','可可','拿铁'][chosen]+'…');
  }
  paint();return true;
 }
 function hit(ray){
  const center=staff.localToWorld(new Vector3(0,1.79,0));
  return ray.intersectsSphere(new Sphere(center,.34));
 }
 return {load,transition,fade,mount,tick,press,hit};
}
