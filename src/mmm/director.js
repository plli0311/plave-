import {cast} from './actor.js';
import {berry} from './props.js';
import {pose, single, duo, ensemble, ease, lengths, labels} from './motion.js';
import {clear,distance,slide,spacing,portraitView} from './floor.js';
import {meetings} from './encounters.js';
import {size, callToStage} from './paths.js';

const all=[0,1,2,3,4],pick=list=>list[Math.floor(Math.random()*list.length)];
const keys=['daily','tap','pet','hold'];
const angle=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u;
function caption(e,t){
 const i=e.id;
 if(e.kind==='rivals')return t<1.45?'只剩一颗草莓了':t<3.22?'谁也不肯让给谁':t<5.86?'哼！':'那就，一起吃吧';
 if(e.kind==='magnet')return t<1.88?'天线有反应了…':t<4.97?'贴贴成功！':'咪啊咪的尾巴藏不住啦';
 if(e.kind==='spell')return t<2?'姆啊又在练习魔法了':t<3.15?cast[e.target][2]+'多了'+['一个蝴蝶结','一顶小皇冠','一副圆眼镜','一顶派对帽'][e.trinket]:'咦，姆啊自己也变装了！';
 if(e.kind==='party')return t<2?'准备好了吗？':t<3.74?'PLAVE，周年快乐！':(e.caller===-1?'噗哩':cast[e.caller][0])+'，撒浪嘿！';
 if(e.kind==='secret')return t<1.6?'来自 ASTERUM 的信号':t<4.94?'2024.12.32　11:01':'最先到达的咪啊咪，等到了大家';
 if(e.kind==='portrait')return t<3.36?'看这边，要拍照啦':'三、二、一！';
 const special={stomp:'再戳就要生气啦',proud:i===4?'是哥哥哦！':'得意地扬起小脸',cute:i===4?'才不是宝宝…':'害羞啦'};
 const action=e.kind==='hold'&&i===0?(e.item?'亮晶晶的小宝贝':'艺俊的唇膏！'):special[e.kind]||cast[i][4+keys.indexOf(e.kind)];
 return cast[i][2]+' · '+action;
}
export function direct(scene,actors,reduced,hooks){
 const fruit=berry(scene),seen=new Set(),sprites=[];
 fruit.visible=false;
 let time=0,ms=0,act=null,touch=-1,previous,dragging=false,pending=false,bag=[],dailyAt=3;
 let lastOrnament=-1,lastOwn=-1,lastVoice=-1,first=true;
 function others(i){
  return actors.flatMap((o,j)=>{
   if(j===i)return [];
   const base=o.location();
   const offset=act?.offsets?.[j];
   return offset?[base,offset]:[base];
  });
 }
 const events=meetings(actors,others);
 function reset(){
  time=0;touch=-1;dailyAt=3;previous=null;events.reset(0);dragging=false;
 }
 function clearProps(){
  fruit.visible=false;sprites.length=0;
 }
 function finish(){
  if(!act)return;
  if(act.kind==='secret')hooks.tv.signal(-1,ms);
  if(act.kind==='party')hooks.stopParty();
  actors.forEach((actor,i)=>{
   if(!act.ids.includes(i))return;
   actor.root.scale.setScalar(size);
   const [x,z,yaw]=act.starts[i];
   actor.march([x,z],yaw,0,0);
   actor.stop();actor.next=time+.8+Math.random()*2.4;
  });
  const refresh=!act.auto;
  act=null;clearProps();dailyAt=time+3.5;
  if(refresh)hooks.change();
 }
 function start(kind,id,auto=false,encounter=null){
  if(['rivals','magnet','spell'].includes(kind)&&!encounter)return;
  if((kind==='secret'&&seen.size<5)||act?.stage)return;
  const close=!auto&&act?.id===id&&act?.focus>.85;
  if(act)finish();
  touch=-1;dragging=false;
  const target=encounter?.ids[1];
  let trinket,ownTrinket;
  if(kind==='spell'){
   const options=[0,1,2,3];
   trinket=pick(options.filter(n=>n!==lastOrnament));
   ownTrinket=pick(options.filter(n=>n!==lastOwn&&n!==trinket));
   lastOrnament=trinket;lastOwn=ownTrinket;
  }
  const ids=encounter?.ids??(labels[kind]?all:[id]);
  const starts=actors.map(o=>o.location());
  const stage=ids.length===5?callToStage(starts):null;
  if(stage||encounter){previous=null;events.stop()}
  ids.forEach(i=>actors[i].stop());
  const voice=pick([0,1,2,3,4,5].filter(n=>n!==lastVoice));
  if(kind==='party'){lastVoice=voice;hooks.prepare()}
  if(kind==='secret')pending=false;
  act={kind,id,auto,ids,stage,encounter,offsets:[],starts,start:time,voice,caller:[-1,0,3,2,1,4][voice],
   view:!stage&&!auto?portraitView(starts[id]):null,
   target,trinket,ownTrinket,item:first?0:pick([0,1]),duration:lengths[kind],close,focus:close?1:0,tv:0,t:0};
  if(kind==='hold'&&id===0)first=false;
  if(!auto)hooks.change();
 }
 function interact(kind,id){
  if(act?.stage)return;
  if(kind==='tap'&&id===2&&previous?.id===2&&previous.kind==='tap'&&time-previous.at<1.14)kind='stomp';
  previous={at:time,id,kind};
  if(!seen.has(id)&&seen.size===4)pending=true;
  seen.add(id);
  start(kind,id);
 }
 // All the original stage coordinates are measured in character units.
 // Project the same marks onto the real floor, including the shared berry.
 function placeEffects(x,z,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle);
  return {
   fx:(key,u,v,w,age,life)=>{
    if(age>=0&&age<life)sprites.push([key,x+(c*u+s*w)*size,v*size,z+(c*w-s*u)*size,age,life]);
   },
   food:(u,v,w,r)=>{
    fruit.visible=r>0;fruit.position.set(x+u*size,v*size,z+w*size);fruit.scale.setScalar(r*size);
   }
  };
 }
 function approach(e,u,reverse){
  for(const [i,path] of e.stage.paths.entries()){
   const pos=path.point(u),a=path.point(u-.16),b=path.point(u+.16);
   const sign=reverse?-1:1,dx=sign*(b[0]-a[0]),dz=sign*(b[1]-a[1]);
   const turn=ease(u,0,.35)*(1-ease(u,e.stage.length-.36,e.stage.length));
   const walk=ease(Math.hypot(dx,dz),0,.17)*turn;
   const yaw=angle(angle(path.face,path.look,u/e.stage.length),Math.atan2(dx,dz),walk);
   actors[i].march(pos,yaw,(time-e.start)*2.22,walk);
   if(e.stage.cut)actors[i].root.scale.setScalar(size*ease(Math.abs(u-.5),0,.39));
  }
 }
 function playGroup(e,elapsed){
  const {stage,kind,ids,duration}=e;
  const travel=reduced?0:stage.length;
  const t=elapsed-travel;
  const exit=e.exiting!==undefined?e.exiting-(time-e.stop)*1.45:travel-(t-duration);
  if(exit<=0&&(e.exiting!==undefined||t>duration)){finish();return}
  if(e.exiting!==undefined||t>duration){
   e.focus=e.exiting!==undefined?e.wasFocused*(1-ease(time-e.stop,0,.53)):1-ease(t,duration,duration+.87);
   e.tv=0;
   if(kind==='secret')hooks.tv.signal(-1,ms);
   approach(e,exit,true);return;
  }
  e.focus=reduced?1:ease(t,-1.28,.05);
  if(t<0){approach(e,elapsed,false);return}
  if(!e.ready){approach(e,stage.length,false);e.ready=true}
  e.t=t;
  if(kind==='party'&&t>=2&&!e.cheered){e.cheered=true;hooks.party(e.voice)}
  if(kind==='secret'){
   hooks.tv.signal(t<6.4?t:-1,ms);
   e.tv=reduced?+(t>1.3&&t<4):ease(t,.91,1.97)*(1-ease(t,3.7,4.99));
  }
  const {fx}=placeEffects(0,2.54);
  ids.forEach(i=>{
   const [x]=stage.paths[i].dest;
   const a=pose(i,time,x/size,0);
   ensemble(a,i,kind,t,e,fx);
   a.x-=x/size;
   actors[i].perform(a,time);
  });
 }
 // Keep the interaction at the point of contact. The partner determines
 // the wand target and the props rotate with the line joining the two guests.
 function playPair(e,t){
  if(t>=e.duration){
   // Continue only on natural completion. A drag or a scene change cancels both.
   const next=e.encounter.followUp;
   finish();
   if(next)start(next,undefined,true,{kind:next,ids:e.ids});
   return;
  }
  e.t=t;
  const [first,last]=e.ids,p=e.starts[first],q=e.starts[last];
  const dx=q[0]-p[0],dz=q[1]-p[1],r=distance(p,q);
  const midX=p[0]+dx/2,midZ=p[1]+dz/2;
  const sign=dx<0?-1:1,c=dx/r,s=-dz/r;
  const yaw=Math.atan2(sign*s,sign*c);
  const blend=ease(t,0,.44)*(1-ease(t,e.duration-.48,e.duration));
  const at=(x,y,z)=>[midX+(c*x+s*sign*z)*size,y*size,midZ+(-s*x+c*sign*z)*size];
  const fx=(key,x,y,z,age,life)=>{
   if(age>=0&&age<life)sprites.push([key,...at(Math.max(-1.93,Math.min(1.93,x)),y,z),age,life]);
  };
  const food=(x,y,z,k)=>{
   fruit.visible=k>0;fruit.position.set(...at(x,y,z));fruit.scale.setScalar(k*size);
  };
  e.ids.forEach((i,j)=>{
   const a=pose(i,time),[x,z,face]=e.starts[i];
   duo(a,i,e.kind,t,j,{...e,food},fx);
   if(e.kind==='spell'&&a.trinket>=0&&a.size>=1)actors[i].dress(a.trinket);
   // Let the magnet draw them in to the same safe clearance used for dragging.
   const gap=e.kind==='magnet'?spacing:r;
   const extra=(j?1:-1)*(Math.max(gap/2,Math.abs(a.x)*size)-r/2)*blend;
   const aim=[x+c*extra,z-s*extra],blocked=others(i);
   const safe=clear([x,z],aim,blocked)?aim:[x,z];
   e.offsets[i]=safe;
   a.x=(safe[0]-x)/size;a.z=(safe[1]-z)/size;
   if(sign<0&&e.kind!=='spell')[a.left,a.right]=[a.right,a.left];
   const wandTurn=sign<0&&!j&&e.kind==='spell'?-.91*a.wand:0;
   a.turn=angle(face,yaw+sign*a.turn+wandTurn,blend);
   a.look*=sign;a.lean*=sign;
   actors[i].perform(a,time);
  });
 }
 function playSingle(e,elapsed){
  const {kind,id,starts,duration}=e;
  const lead=e.auto||reduced?0:.42,t=Math.max(0,elapsed-(e.close?0:lead));
  if(t>=duration+lead){finish();return}
  const [x,z,yaw]=starts[id];
  const blend=(e.close?1:ease(elapsed,0,.42))*(1-ease(t,duration-.21,duration+lead));
  e.focus=e.auto?0:reduced?1:blend;
  e.t=t;
  const a=pose(id,time);
  const facing=e.view?.yaw||0;
  const {food,fx}=placeEffects(x,z,facing);
  single(a,id,kind,t,{...e,food},fx);
  const c=Math.cos(facing),s=Math.sin(facing);
  const actual=slide([x,z],[x+(a.x*c+a.z*s)*size,z+(a.z*c-a.x*s)*size],others(id));
  e.offsets[id]=actual;
  a.x=(actual[0]-x)/size;a.z=(actual[1]-z)/size;
  a.turn+=angle(yaw,facing,blend);
  actors[id].perform(a,time);
 }
 function tick(now,wallTime){
  ms=wallTime;time=now;
  const before=act;
  if(!act&&touch<0){
   const pair=!pending&&!reduced?events.tick(time):null;
   if(pending)start('secret');
   else if(pair)start(pair.kind,undefined,true,pair);
   else if(!reduced&&time>=dailyAt&&!events.visiting){
    if(!bag.length)bag=all.slice();
    const id=pick(bag.filter(i=>!actors[i].active()));
    if(id!==undefined){bag.splice(bag.indexOf(id),1);start('daily',id,true)}
   }
  }
  if(act){
   clearProps();
   const elapsed=time-act.start;
   if(act.stage)playGroup(act,elapsed);
   else if(act.encounter)playPair(act,elapsed);
   else playSingle(act,elapsed);
  }
  return !!(act?.stage||before?.stage);
 }
 function cancel(){
  touch=-1;dragging=false;previous=null;
  if(!act)return;
  if(!act.stage||reduced){finish();return}
  if(act.exiting!==undefined)return;
  const elapsed=time-act.start;
  act.exiting=Math.min(elapsed,act.stage.length,act.stage.length*2+act.duration-elapsed);
  act.stop=time;act.wasFocused=act.focus;
  if(act.kind==='party')hooks.stopParty();
  if(act.kind==='secret')hooks.tv.signal(-1,ms);
 }
 function hold(i){
  touch=i;
  if(i<0)return;
  if(act?.auto)finish();
  events.stop();
  actors[i].stop();
 }
 function drag(i,target){
  if(touch!==i||act)return;
  dragging=true;
  return actors[i].dragTo(target,others(i));
 }
 function drop(i,commit){
  if(!dragging)return;
  dragging=false;touch=-1;
  actors[i].next=time+10;previous=null;
  const pair=commit&&events.drop(i,time);
  if(pair)start(pair.kind,undefined,true,pair);
 }
 return {tick,interact,start,cancel,reset,seen,sprites,hold,drag,drop,others,
  location:i=>actors[i].location(),
  position:i=>actors[i].watchPoint(),
  get dragging(){return dragging},
  get encounter(){return act?.encounter?labels[act.kind]:null},
  get active(){return act&&!act.auto?act:null},
  get text(){return act?caption(act,act.t):''},
  get busy(){return !!act},
  reserved:i=>i===touch||act?.ids.includes(i)||events.waiting(i)
 };
}
