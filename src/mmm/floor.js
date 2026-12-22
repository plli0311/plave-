import {layout} from '../layout.js';

// All distances are in room space. Allow for the head, not just the feet.
export const spacing=.68;
const pad=.365,limits=[-4.56,4.56,-2.72,3.02];
const round=[[0,.245,1.36+pad],[3.42,.198,.54+pad],[-3.805,1.754,.252+pad],
 [-1.893,-2.375,.34+pad],[1.893,-2.375,.34+pad]];
function box([x,,z,s,yaw],w,d,front=0){
 const c=Math.cos(yaw),sn=Math.sin(yaw);
 return {w:w*s/2+pad,d:d*s/2+pad+front/2,
  local:([a,b])=>[(a-x)*c-(b-z)*sn,(b-z)*c+(a-x)*sn-front/2]};
}
// Include the bow on the counter and the protruding envelope on the postbox.
const blocks=[box(layout.bar,2.95,1.4,.112),box(layout.mail,1.34,1.03,.082),
 box(layout.card,2.62,1.23,.06),box(layout.sofa,3.46*.785,1.36*.81),box(layout.player,1.30,1.05),
 box([-3.64,0,-2.71,1,0],2.16,.97)];
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const between=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
function inside([x,z]){
 return x>=limits[0]&&x<=limits[1]&&z>=limits[2]&&z<=limits[3];
}
function touches(a,b,x,z,r){
 const dx=b[0]-a[0],dz=b[1]-a[1],m=x-a[0],n=z-a[1];
 const f=Math.max(0,Math.min(1,(m*dx+n*dz)/(dx*dx+dz*dz||1)));
 return (m-dx*f)**2+(n-dz*f)**2<r*r-1e-9;
}
function crosses(a,b,block,inset=0){
 const [x,z]=block.local(a),[u,v]=block.local(b);
 let lo=0,hi=1;
 function slab(x,dx,r){
  if(Math.abs(dx)<1e-9)return Math.abs(x)<=r;
  let a=(-r-x)/dx,b=(r-x)/dx;
  lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
  return hi>=lo;
 }
 return slab(x,u-x,block.w-inset)&&slab(z,v-z,block.d-inset);
}
// A dropped guest can be directly behind the cake. Find an open line of
// sight for a subsequent tap, prioritising the usual front-facing close-up.
export function portraitView(p){
 const heights=[1.7,1.55,1.99,1.45,1.69,1.68];
 const circles=[[0,.245,1.59,1.13],[0,.245,1.12,2.1],[0,.245,.75,2.83],
  [3.42,.198,.76,1.1],[-3.805,1.754,.45,.58],[-1.893,-2.375,.61,2.6],[1.893,-2.375,.61,2.6]];
 for(const pitch of [.243,.52,.79,1.05]){
  for(let k=0;k<=22;k++){
   const yaw=Math.ceil(k/2)*(k%2?1:-1)*Math.PI/18;
   const line=h=>{
    const d=Math.min(6*Math.cos(pitch),(h-.08)/(Math.tan(pitch)+.05));
    return [p[0]+Math.sin(yaw)*d,p[1]+Math.cos(yaw)*d];
   };
   const [x,z]=line(4.1);
   const atFront=z>3.44?p[0]+(x-p[0])*(3.44-p[1])/(z-p[1]):x;
   if(z< -2.94||Math.abs(atFront)>4.82)continue;
   if(blocks.some((b,i)=>crosses(p,line(heights[i]),b,.13)))continue;
   if(circles.some(([x,z,r,h])=>touches(p,line(h),x,z,r)))continue;
   return {yaw,pitch};
  }
 }
 return {yaw:0,pitch:1.08};
}
// Test the entire segment so a fast swipe cannot tunnel through an object.
export function clear(a,b,others=[]){
 return inside(a)&&inside(b)&&!round.some(([x,z,r])=>touches(a,b,x,z,r))&&
  !blocks.some(o=>crosses(a,b,o))&&!others.some(([x,z])=>touches(a,b,x,z,spacing));
}
export function slide(a,target,others){
 if(!target.every(Number.isFinite))return a;
 const end=target.slice(0,2).map((v,i)=>Math.min(limits[i*2+1],Math.max(limits[i*2],v)));
 if(clear(a,end,others))return end;
 const n=Math.max(1,Math.ceil(distance(a,end)/.045));
 let p=a;
 for(let i=1;i<=n;i++){
  const [x,z]=between(a,end,i/n);
  if(clear(p,[x,z],others)){p=[x,z];continue}
  const axes=[[x,p[1]],[p[0],z]];
  if(Math.abs(x-p[0])<Math.abs(z-p[1]))axes.reverse();
  const q=axes.find(t=>clear(p,t,others));
  if(q)p=q;
 }
 return p;
}

// Shared walkable graph for free walks, visits and group scenes. Recheck
// moving obstacles for each trip and simplify the path by line of sight.
let nodes;
function grid(){
 if(nodes)return nodes;
 nodes=[];
 const cells=new Map();
 for(let i=-32;i<=32;i++)for(let j=-20;j<=21;j++){
  const p=[i*.145,j*.145];
  if(!clear(p,p))continue;
  const node={p,links:[]};
  for(const k of [-101,-100,-99,-1]){
   const other=cells.get(i*100+j+k);
   if(other&&clear(p,other.p)){
    node.links.push(other);other.links.push(node);
   }
  }
  nodes.push(node);cells.set(i*100+j,node);
 }
 return nodes;
}
export function path(from,to,others=[]){
 if(clear(from,to,others))return [from,to];
 if(!clear(from,from,others)||!clear(to,to,others))return null;
 const queue=[],parent=new Map();
 for(const n of grid()){
  if(distance(from,n.p)<.38&&clear(from,n.p,others)){
   queue.push(n);parent.set(n,null);
  }
 }
 for(let m=0;m<queue.length;m++){
  const n=queue[m];
  if(distance(n.p,to)<.38&&clear(n.p,to,others)){
   const seq=[to];
   for(let a=n;a;a=parent.get(a))seq.push(a.p);
   const route=[from];
   while(seq.length){
    const j=seq.findIndex(p=>clear(route.at(-1),p,others));
    if(j<0)return null;
    route.push(seq[j]);seq.length=j;
   }
   return route;
  }
  for(const next of n.links){
   if(parent.has(next)||others.some(([x,z])=>touches(n.p,next.p,x,z,spacing)))continue;
   queue.push(next);parent.set(next,n);
  }
 }
 return null;
}
export function track(points){
 const marks=[0];
 for(let j=1;j<points.length;j++)marks.push(marks[j-1]+distance(points[j],points[j-1]));
 const length=marks.at(-1);
 function at(s){
  if(s<=0)return points[0];
  if(s>=length)return points.at(-1);
  const j=marks.findIndex(x=>x>=s);
  return between(points[j-1],points[j],(s-marks[j-1])/(marks[j]-marks[j-1]));
 }
 return {at,length};
}
