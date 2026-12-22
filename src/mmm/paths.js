import {ease} from './motion.js';
import {distance,clear,track,path} from './floor.js';
// Photo order. Each route is [seconds, x, z] in the café's local space.
// Two lanes through the doorway, then separate paths around the cake rug.
export const routes=[
 {name:'YEJUN',greet:'Wave',phase:.22,look:.17,
  route:[[1.67,-1.86,4.21],[2.30,-.97,4.08],[2.72,-.40,3.72],[3.1,-.37,3.15],[3.58,-.48,2.35],[3.96,-1.04,1.91],[4.39,-1.86,2.02],[5.03,-3.02,2.19]],
  stops:[[-3.27,1.12,-.6],[-3.18,2.76,.48],[-2.46,1.85,.72],[-2.28,2.85,-.2]]},
 {name:'NOAH',greet:'Hold',phase:.64,look:-.23,
  route:[[.79,-.93,4.26],[1.36,-.39,3.59],[1.68,-.33,3.15],[2.18,.10,2.32],[2.62,.81,1.94],[3.03,1.41,1.97],[3.49,1.81,2.22],[3.87,2.35,2.72],[4.30,3.02,2.66],[4.76,3.11,2.27]],
  stops:[[3.09,2.85,-.56],[2.56,2.48,-.31],[3.08,1.18,.4],[2.85,1.86,.8]]},
 {name:'BAMBY',greet:'Blink',phase:.07,look:-.18,
  route:[[.40,0,4.31],[.84,.10,3.74],[1.23,.21,3.17],[1.78,.57,2.27],[2.19,1.07,1.89],[2.56,1.62,1.84],[3.08,2.21,1.69],[3.84,2.45,1.78],[4.42,1.89,2.16],[5.01,1.24,2.56]],
  stops:[[-1.33,2.34,.49],[-.61,2.88,.15],[.27,2.18,-.37],[1.25,2.74,-.44]]},
 {name:'EUNHO',greet:'Hold',phase:1.38,look:.29,
  route:[[1.24,.93,4.26],[1.86,.39,3.56],[2.18,.33,3.14],[2.75,-.31,2.45],[3.26,-1.07,1.88],[3.88,-1.91,1.37],[4.75,-2.12,.33]],
  stops:[[-2.72,.36,-.42],[-1.93,-.63,.7],[-1.94,1.18,.63],[-2.27,.06,.19]]},
 {name:'HAMIN',greet:'Wave',phase:1.17,look:-.26,
  route:[[1.74,1.86,4.21],[2.29,1.07,4.09],[2.74,.43,3.70],[3.10,.39,3.18],[3.54,.53,2.34],[3.89,1.07,1.89],[4.31,1.79,1.38],[5.03,2.05,.11]],
  stops:[[2.56,-.76,.55],[1.92,1.15,-.47],[1.99,-1.01,-.22],[2.24,.18,-.61]]}
];


export const size=.362;
// Assign the closest reachable free marks first. Only overlap two walks if
// the swept paths stay apart. Reversing this timetable restores every drop.
export function callToStage(starts){
 const positions=starts.slice(),paths=[],remaining=[0,1,2,3,4],done=[];
 const marks=remaining.map(k=>[(k-2)*.79,2.54-.075*Math.abs(k-2)]);
 let total=0;
 while(remaining.length){
  const options=remaining.flatMap(i=>marks.map(dest=>({i,dest,d:distance(positions[i],dest)+Math.abs(dest[0])*2})));
  options.sort((a,b)=>a.d-b.d);
  let step;
  for(const {i,dest} of options){
   const points=path(positions[i],dest,positions.filter((_,n)=>i!==n));
   if(points){step={i,dest,points};break}
  }
  // An intentionally packed doorway may leave no exit. Fade out and
  // back in on the marks instead of pushing anyone through a neighbour.
  if(!step){
   const order=[...starts.keys()].sort((a,b)=>starts[a][0]-starts[b][0]);
   const paths=starts.map((p,i)=>{
    const k=order.indexOf(i),dest=[(k-2)*.79,2.54-.075*Math.abs(k-2)];
    return {face:p[2],look:0,dest,point:t=>t<.5?p:dest};
   });
   return {paths,length:1,cut:true};
  }
  const {i,dest,points}=step,route=track(points);
  let begin=0;
  const duration=Math.max(.32,route.length/1.82);
  for(const previous of done){
   // The two segments are disjoint if the minimum distance is at an
   // endpoint, or their interior crosses (checked by the line test).
   if(conflict(points,previous.points))begin=Math.max(begin,previous.end);
  }
  done.push({points,end:begin+duration});
  total=Math.max(total,begin+duration);
  paths[i]={face:starts[i][2],look:0,dest,
   point:t=>route.at(ease(t*speed,begin,begin+duration)*route.length)};
  remaining.splice(remaining.indexOf(i),1);marks.splice(marks.indexOf(dest),1);
  positions[i]=dest;
 }
 const speed=Math.max(1,total/5.4);
 return {paths,length:total/speed};
}
function conflict(p,q){
 const side=([x,y],[a,b],[u,v])=>(a-x)*(v-y)-(b-y)*(u-x);
 for(let i=1;i<p.length;i++)for(let j=1;j<q.length;j++){
  const a=p[i-1],b=p[i],c=q[j-1],d=q[j];
  if(!clear(a,b,[c,d])||!clear(c,d,[a,b]))return true;
  if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)return true;
 }
 return false;
}

