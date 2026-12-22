import {clamp} from './motion.js';
const {sin,cos,min}=Math;
const symbols={spark:['✦','#f5b348'],magic:['✧','#a275ea'],heart:['♥','#e96c8c'],note:['♫','#a5576d'],'!':['!','#903552'],'?':['?','#864956'],z:['z','#9480c4'],glow:['✦','#ffc13b']};
export function effects(canvas){
 const el=document.createElement('canvas');el.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';canvas.after(el);
 const ctx=el.getContext('2d');
 let unit,project;
 function reset(u,projector){
  project=projector;
  if(el.width!==canvas.width||el.height!==canvas.height){el.width=canvas.width;el.height=canvas.height}
  ctx.clearRect(0,0,el.width,el.height);
  const ratio=el.width/canvas.clientWidth;
  ctx.setTransform(ratio,0,0,ratio,0,0);unit=u;
 }
 function draw(name,x,y,z,age,life){
  if(age<=0||age>=life)return;
  const {x:X,y:Y}=project(x,y,z),p=age/life;
  ctx.save();ctx.translate(X,Y);ctx.scale(unit,unit);ctx.globalAlpha=min(1,9*p,4*(1-p));
  if(name==='pixels'){
   for(let k=0;k<23;k++){
    ctx.fillStyle=['#fff3d6ab','#ffa5cdbb','#aea1edaf','#b1e5feac'][k%4];
    ctx.fillRect((sin(k*28+Math.floor(p*6))-.18)*.91,cos(53*k+p)*.96,.085+.27*(k%3),.04+.077*(k%2));
   }
  }else if(name==='arc'){
   ctx.strokeStyle='#f4ac43';ctx.lineWidth=.039;ctx.beginPath();
   for(let j=0;j<9;j++)ctx.lineTo(-.92+.23*j,(j%2-.5)*.18+.06*sin(12*p+j));
   ctx.stroke();
  }else{
   const [text,color]=symbols[name];
   const glint=name==='magic'||name==='glow'||name==='spark';
   if(name!=='glow')ctx.translate(.097*sin(p*7),-.49*p);
   const sz=(glint?.36:.39)*(.58+.42*min(1,p*9))*(1+.1*sin(12*p));
   ctx.scale(sz/64,sz/64);
   ctx.rotate(glint?1.3*p:.16*sin(6*p));
   ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=color;ctx.strokeStyle='#fffaf6';ctx.lineWidth=7;ctx.lineJoin='round';
   ctx.font='bold 64px Georgia,serif';ctx.shadowColor=glint?color:'#e993a266';ctx.shadowBlur=glint?14:4;
   ctx.strokeText(text,0,0);ctx.fillText(text,0,0);
  }
  ctx.restore();
 }
 return {draw,reset};
}
