import * as T from 'three';
import {paint,plane,text,serif,script,TAU,choc,red,rose} from './model.js';

// Artwork coordinates on the original oval. Each line has its own light
// and hit area, both tied to the same face even as the camera moves.
const lines=[
 {word:'Happy',x:750,y:420,size:224,width:850},
 {word:'Anniversary',x:746,y:611,size:237,width:1122}
];
function ink(g,line,color){
 text(g,line.word,line.x,line.y,script(line.size),color,line.width)
}
export function anniversarySign(parent){
 const print=paint(1500,1000,g=>{
  g.strokeStyle='#bd756d';g.lineWidth=3;
  g.beginPath();g.ellipse(750,502,694,455,0,0,TAU);g.stroke();
  g.setLineDash([2,18]);g.lineWidth=7;g.beginPath();g.ellipse(750,502,672,432,0,0,TAU);g.stroke();
  text(g,'P L A V E',750,253,serif(106),choc,780);
  g.shadowColor='#f0bdc0';g.shadowOffsetY=7;
  for(const line of lines)ink(g,line,red);
  g.shadowOffsetY=0;
  for(const s of [-1,1])text(g,'✧',750+s*215,777,serif(67),rose);
 },true);
 const face=plane(parent,print,0,2.363,.183,4.74,3.609);
 face.updateWorldMatrix(true,false);
 const targets=new T.Group();
 targets.applyMatrix4(face.matrixWorld);
 const hitMaterial=new T.MeshBasicMaterial({visible:false});
 const lights=lines.map(line=>{
  const {x,y,word,width}=line;
  // Bake the halos once. Only material opacity changes on each frame.
  const w=width+240,h=540;
  const glow=paint(w,h,g=>{
   g.translate(w/2-x,h/2-y);
   for(const [color,blur] of [['#ff7095',79],['#ed356f',37],['#d6255e',15],['#ff8db5',6]]){
    g.shadowColor=color;g.shadowBlur=blur;
    ink(g,line,'#fff9f6')
   }
   const metrics=g.measureText(word);
   const inkWidth=(metrics.actualBoundingBoxRight+metrics.actualBoundingBoxLeft)*Math.min(1,width/metrics.width);
   const top=metrics.actualBoundingBoxAscent,bottom=metrics.actualBoundingBoxDescent;
   const target=plane(targets,hitMaterial,(x-750)/1500,(500-y+(top-bottom)/2)/1000,0,
    (inkWidth+72)/1500,(top+bottom+32)/1000);
   target.name='anniversary'
  },true);
  glow.opacity=0;glow.visible=false;
  plane(parent,glow,(x-750)/1500*4.74,2.363+(500-y)/1000*3.609,.185,
   w/1500*4.74,h/1000*3.609).renderOrder=2;
  return glow
 });
 let lit=false,hovered=false,started=0,from=null;
 function fade(){
  started=performance.now();
  from=lights.map(m=>m.opacity)
 }
 function hover(over){
  if(hovered===over)return;
  hovered=over;
  if(!lit)fade()
 }
 function toggle(){lit=!lit;fade()}
 function tick(now,reduced){
  if(!from)return false;
  const to=lit?1:hovered?.24:0;
  let done=true;
  lights.forEach((m,i)=>{
   const elapsed=now-started-(lit?i*135:0);
   const t=reduced?1:T.MathUtils.clamp(elapsed/(lit?395:230),0,1);
   m.opacity=T.MathUtils.lerp(from[i],to,t*t*(3-2*t));
   m.visible=m.opacity>0;
   if(t<1)done=false
  });
  if(done)from=null;
  return true
 }
 return {targets,hover,toggle,tick,get lit(){return lit}}
}
