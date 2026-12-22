import {clear,distance,spacing} from './floor.js';

export function pairing(i,j){
 if(i===j)return null;
 if(i===1||j===1){
  const partner=i===1?j:i;
  return {kind:'spell',ids:[1,partner],followUp:partner===4?'magnet':null};
 }
 if(i===4||j===4)return {kind:'magnet',ids:[i===4?j:i,4]};
 if((i===2&&j===3)||(i===3&&j===2))return {kind:'rivals',ids:[3,2]};
 return null;
}
export function meetings(actors,others){
 // Dragging and spontaneous encounters share the same eligible partners.
 const matches=[];
 for(let i=0;i<actors.length;i++)for(let j=0;j<i;j++){
  const pair=pairing(i,j);
  if(pair)matches.push(pair.ids);
 }
 let next=0,allowed=0,visit,previous;
 const recent=new Set();
 const where=i=>actors[i].location();
 function reset(time){
  visit=null;allowed=time+2;next=time+9+Math.random()*6;recent.clear();
 }
 function meet(i,j){
  const p=pairing(i,j);
  if(!p||distance(where(i),where(j))>.83)return null;
  return p;
 }
 function drop(i,time){
  const candidates=matches.filter(pair=>pair.includes(i)).map(([a,b])=>meet(a,b)).filter(Boolean);
  candidates.sort((a,b)=>distance(where(a.ids[0]),where(a.ids[1]))-distance(where(b.ids[0]),where(b.ids[1])));
  return accept(candidates[0],time);
 }
 function accept(p,time){
  if(!p)return null;
  const key=p.ids.join('/');
  previous=p.kind;recent.add(key);visit=null;
  allowed=time+21;next=allowed+Math.random()*9;
  return p;
 }
 function approach(i,j,time){
  const [x,z]=where(j),from=where(i);
  const points=Array.from({length:16},(_,k)=>{
   const ang=k*Math.PI/8;
   return [x+(spacing+.052)*Math.cos(ang),z+(spacing+.052)*Math.sin(ang),0];
  }).sort((a,b)=>distance(from,a)-distance(from,b));
  const blocked=others(i);
  for(const p of points){
   if(!clear(p,p,blocked))continue;
   if(actors[i].walkTo(time,p,blocked,.89)){
    actors[j].next=time+13;visit={i,j,until:time+13};return true;
   }
  }
  return false;
 }
 function tick(time){
  if(visit&&(time>visit.until||!actors[visit.i].walking()))visit=null;
  for(const [i,j] of matches){
   const p=pairing(i,j),k=p.ids.join('/'),r=distance(where(i),where(j));
   if(r>1.02)recent.delete(k);
   if(r>.81||time<allowed||recent.has(k))continue;
   recent.add(k);
   if((visit&&[i,j].includes(visit.i)&&[i,j].includes(visit.j))||Math.random()<.53)return accept(meet(i,j),time);
  }
  // Send one free walker towards another, with no guarantee of arrival.
  // Only an actual meeting above can start a scene.
  if(!visit&&time>=next){
   next=time+4+Math.random()*5;
   const choices=matches.filter(([a,b])=>!actors[a].active()&&!actors[b].active()&&
     pairing(a,b).kind!==previous&&distance(where(a),where(b))>1.02);
   const pair=choices[Math.floor(Math.random()*choices.length)];
   if(pair){
    const [a,b]=Math.random()<.5?[...pair].reverse():pair;
    if(!approach(a,b,time))approach(b,a,time);
   }
  }
  return null;
 }
 return {tick,reset,drop,stop(){visit=null},get visiting(){return !!visit},waiting:i=>visit?.j===i};
}
