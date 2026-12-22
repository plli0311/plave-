import * as T from 'three';
import {group,plane,paint,opaque,halo,text,serif,script,italic,cream,vanilla,choc,pink,colors} from './model.js';
import {names} from './patisserie.js';
import {posterPicker} from './poster-picker.js';

const lamps=colors.map((color,i)=>({color,x:98+i*101,y:425-(i%2)*69}));
const lightColors=['#94dcff','#d7aeff','#ffa5cb','#ff787e','#c4c6ff'];
const plateW=1.092,plateH=1.482;

// The printed letters, glows, pointer targets and keyboard focus all share
// the original 600 x 820 artwork coordinates.
function paintStars(g,lit){
 g.fillStyle=choc;g.fillRect(0,0,600,820);g.strokeStyle=pink;g.lineWidth=5;
 g.beginPath();g.roundRect(20,20,560,780,26);g.stroke();
 text(g,'A N N I V E R S A R Y',300,132,serif(32),cream);
 text(g,'PLAVE',300,225,serif(121),pink,478);
 for(const {x,y} of lamps){
  g.strokeStyle='#ecbe9b';g.lineWidth=2;g.beginPath();g.moveTo(x,291);g.lineTo(x,y);g.stroke();
 }
 lamps.forEach(({x,y,color},j)=>{
  g.save();g.translate(x,y);g.beginPath();
  for(let i=0;i<10;i++){
   const r=i%2===0?60:32;
   g.lineTo(r*Math.sin(i*Math.PI/5),-r*Math.cos(i*Math.PI/5));
  }
  g.closePath();g.lineJoin='round';
  if(lit[j]){
   const glow=lightColors[j];
   g.shadowColor=glow;g.shadowBlur=60;
   const gradient=g.createLinearGradient(0,-50,0,50);
   gradient.addColorStop(0,'#fffef6');gradient.addColorStop(.53,'#fff2d0');gradient.addColorStop(1,glow);
   g.fillStyle=gradient;g.fill();g.fill();g.strokeStyle=glow;g.lineWidth=10;g.stroke();
   g.shadowBlur=0;g.strokeStyle='#fffbe0';g.lineWidth=4;g.stroke();
   text(g,'PLAVE'[j],0,2,serif(41),color);
  }else{
   g.fillStyle=color;g.fill();g.strokeStyle=cream;g.lineWidth=5;g.stroke();
   text(g,'PLAVE'[j],0,2,serif(41),vanilla);
  }
  g.restore();
 });
 text(g,'Yejun  ·  Noah  ·  Bamby',300,542,italic(44),cream,482);
 text(g,'Eunho  ·  Hamin',300,591,italic(44),cream,482);
 text(g,'With love, PLLI',300,700,script(84),pink,459);
}

export function mountSigns(front,board,pc,artwork){
 // Copy the two local frames before the shop combines its static meshes.
 const targets=[];
 function anchor(source,id,y,z,w,h){
  const root=group(front);
  root.position.copy(source.position);root.quaternion.copy(source.quaternion);root.scale.copy(source.scale);
  const face=group(root,0,y,z);
  const target=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({visible:false,side:T.DoubleSide}));
  face.add(target);target.name=id;targets.push(target);
  return face;
 }
 const left=anchor(board,'poster',0,.078,1.34,2.05);
 const right=anchor(pc,'stars',1.204,.079,1.38,1.95);
 const lit=lamps.map(()=>false);
 const ink=opaque(paint(1200,1640,g=>{g.scale(2,2);paintStars(g,lit)},true));
 plane(right,ink,0,0,0,plateW,plateH);
 const ctx=ink.map.image.getContext('2d');
 const twinkle=paint(96,96,g=>{
  g.fillStyle='#fffdf4';g.shadowColor='#ffe7a1';g.shadowBlur=12;
  g.translate(48,48);g.beginPath();g.moveTo(0,-41);
  for(let j=0;j<4;j++){g.quadraticCurveTo(3,-3,41,0);g.rotate(Math.PI/2)}
  g.fill();
 },true);
 twinkle.blending=T.AdditiveBlending;
 const flecks=lamps.map(({x,y},i)=>{
  const a=group(right,(x/600-.5)*plateW,(.5-y/820)*plateH,.008);
  const m=halo.clone();m.color.set(lightColors[i]);
  const glow=plane(a,m,0,0,0,.46,.46);
  const sparks=Array.from({length:6},()=>plane(a,twinkle,0,0,.004,.04,.04));
  a.visible=false;
  return {a,glow,sparks,start:-Infinity};
 });
 // Very small glints on the two bows hint at the signs without extra labels.
 const hints=[plane(left,twinkle,.37,.795,.12,.11,.11),plane(right,twinkle,-.26,.88,.14,.10,.10)];
 let hover=-1,tip,last=-Infinity,over='',buttons=[];
 const picker=posterPicker(artwork,window.CONTENT.posters||[]);
 const stars=document.createElement('div');
 stars.id='star-buttons';stars.hidden=true;
 document.querySelector('header').after(stars);
 function updateTip(){
  const n=lit.filter(Boolean).length;
  tip.textContent=n===5?'五颗星都亮了，周年快乐！':'轻点星星，点亮或熄灭　'+n+' / 5';
 }
 function toggle(i){
  lit[i]=!lit[i];
  buttons[i].setAttribute('aria-pressed',lit[i]);
  paintStars(ctx,lit);ink.map.needsUpdate=true;
  if(lit[i]){
   const now=performance.now();
   flecks[i].start=now;
   if(lit.every(Boolean))flecks.forEach((f,j)=>f.start=now+j*85);
  }
  last=-Infinity;updateTip();
 }
 buttons=names.map((name,i)=>{
  const b=document.createElement('button');
  b.setAttribute('aria-label',name+' 的星星');b.setAttribute('aria-pressed','false');
  b.onclick=()=>toggle(i);
  b.onpointerenter=()=>{hover=i};b.onpointerleave=()=>{hover=-1};
  stars.append(b);return b;
 });
 function show(view,actions,redraw){
  stars.hidden=view!=='stars';
  if(view==='poster')picker.show(actions,redraw);
  if(view==='stars'){
   tip=document.createElement('div');tip.className='room-hint';
   tip.setAttribute('role','status');actions.append(tip);updateTip();
  }
 }
 function hide(){stars.hidden=true;hover=-1;over='';picker.hide()}
 function project(camera){
  if(stars.hidden)return;
  flecks.forEach(({a},i)=>{
   const p=a.getWorldPosition(new T.Vector3());
   const side=a.localToWorld(new T.Vector3(.103,0,0)).project(camera);
   p.project(camera);
   const size=Math.max(36,Math.abs(side.x-p.x)*innerWidth);
   const s=buttons[i].style;
   s.left=(p.x+1)*50+'%';s.top=(1-p.y)*50+'%';
   s.width=s.height=size+'px';
  });
 }
 function tick(now,view,reduced){
  if(!front.visible||(!reduced&&now-last<33))return false;
  const t=reduced?0:now*.001;
  last=now;
  hints.forEach((h,i)=>{
   h.visible=view==='shop';
   h.scale.setScalar(over===(i?'stars':'poster')?.178:.091+.037*Math.sin(t*3+i*2));
  });
  flecks.forEach(({a,glow,sparks,start},i)=>{
   a.visible=lit[i]||hover===i;
   if(!a.visible)return;
   const elapsed=(now-start)*.001;
   glow.material.opacity=lit[i]?.35+.11*Math.sin(t*3+i):.42;
   for(let j=0;j<sparks.length;j++){
    const s=sparks[j],burst=!reduced&&elapsed>=0&&elapsed<.84;
    const wave=Math.sin(t*3.8+i*4+j*2.4);
    s.visible=lit[i]&&(burst||j<2);
    const r=burst?.067+.154*(1-(1-elapsed/.84)**2):.098;
    const ang=j*2.4+.75+(burst?elapsed*.46:0);
    s.position.set(Math.cos(ang)*r,Math.sin(ang)*r,.004);
    s.scale.setScalar(burst?.063*Math.sin(Math.PI*elapsed/.84):.03+.021*wave);
    s.rotation.z=.15*wave;
   }
  });
  return !reduced&&(view==='shop'||view==='stars');
 }
 return {targets,show,hide,tick,project,restore:picker.restore,hover:id=>{over=id}};
}
