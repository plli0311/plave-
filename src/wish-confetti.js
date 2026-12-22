// Metallic curls and loose foil share a short-lived foreground layer below the UI.
const {sin,cos,PI}=Math;
const random=(min,max)=>min+(max-min)*Math.random();
const foil=[
 ['#c12261','#f34186','#ff92bb','#fff5f4'],
 ['#cd3c71','#ff6498','#ffb4c7','#fff9ee'],
 ['#b42056','#ef537c','#ff9ead','#fff9df'],
 ['#c04779','#f57da5','#ffbbd3','#fffdf4'],
 ['#bd7829','#f7b54f','#ffdf82','#fffbea']
];
const star=new Path2D('M0 -1 Q.14 -.14 .86 0 Q.14 .14 0 1 Q-.14 .14 -.86 0 Q-.14 -.14 0 -1Z');
const heart=new Path2D('M0 .85 C-.2 .55 -1 .16 -.94 -.43 C-.9 -.96 -.24 -1.06 0 -.57 C.24 -1.06 .9 -.96 .94 -.43 C1 .16 .2 .55 0 .85Z');

function scatter(w,h){
 const pieces=[];
 const n=Math.round(Math.max(37,Math.min(82,Math.sqrt(w*h)/13)));
 const curls=w<540?3:4;
 for(const side of [-1,1]){
  for(let i=0;i<n;i++){
   const ribbon=i<curls;
   const kind=ribbon?'curl':i%9===0?'heart':i%5===0?'star':'flake';
   const lane=ribbon ? .19+(i+.5)*.28/curls : random(.035,.51);
   pieces.push({
    kind,side,colors:foil[i%8===7?4:i%4],
    x:side*(lane+random(-.016,.016)),
    startY:random(.54,.68),
    peak:ribbon?[.23,.02,.39,.17][i]+random(-.07,.07):random(-.18,.5),
    delay:ribbon?i*.09+random(0,.08):random(0,.48),
    rise:random(.53,.99),fall:random(1.7,2.7),
    seed:random(0,PI*2),spin:side*random(3,8),
    size:random(.72,1.23),turns:Math.floor(random(4,8))
   })
  }
 }
 return pieces
}

// Project each half-turn of a foil strip. Its reverse side stays darker,
// while a narrow, moving highlight sweeps across the facing side.
function curl(g,p,t){
 const [shade,pink,light,shine]=p.colors;
 const phase=p.seed+t*p.spin*.61;
 const radius=13+3*sin(phase),pitch=21+3*cos(phase);
 const width=8.5,half=p.turns*.5;
 g.rotate(p.side*(.37*sin(phase*.76)+.53*Math.exp(-t*1.7)));
 const front=g.createLinearGradient(-radius,0,radius,0);
 const gleam=.5+.24*sin(phase);
 front.addColorStop(0,shade);front.addColorStop(.13,pink);
 front.addColorStop(gleam-.09,light);front.addColorStop(gleam,shine);
 front.addColorStop(gleam+.09,light);front.addColorStop(.9,pink);front.addColorStop(1,shade);
 const back=g.createLinearGradient(-radius,0,radius,0);
 back.addColorStop(0,pink);back.addColorStop(.45,shade);back.addColorStop(1,pink);
 for(let j=0;j<p.turns;j++){
  const sign=j%2?1:-1;
  const y=(j-half)*pitch;
  const bend=sign*radius*.52;
  const x0=sign*radius+3*sin(phase+j),x1=-sign*radius+3*sin(phase+j+1);
  g.beginPath();
  g.moveTo(x0,y);
  g.bezierCurveTo(x0,y+pitch*.32+bend,x1,y+pitch*.68+bend,x1,y+pitch);
  g.lineTo(x1,y+pitch+width);
  g.bezierCurveTo(x1,y+pitch*.68+bend+width,x0,y+pitch*.32+bend+width,x0,y+width);
  g.closePath();
  g.fillStyle=sign>0?front:back;
  g.fill();
  if(sign>0){
   g.beginPath();g.moveTo(x0,y+.6);
   g.bezierCurveTo(x0,y+pitch*.32+bend+.6,x1,y+pitch*.68+bend+.6,x1,y+pitch+.6);
   g.strokeStyle='#fff5e7ba';g.lineWidth=1;g.stroke()
   const flash=11*((1+sin(phase*2+j*2.1))*.5)**6;
   if(flash>1){
    g.save();
    g.translate((x0+x1)*.5,y+pitch*.5+bend*.75+width*.3);
    g.scale(flash,flash);g.fillStyle=shine;g.fill(star);
    g.restore()
   }
  }
 }
}

function glimmer(g,p,t){
 const [shade,base,light,shine]=p.colors;
 const angle=p.seed+p.spin*t;
 const face=cos(angle*1.7);
 if(p.kind==='flake'){
  g.rotate(angle);
  g.scale(.16+.84*Math.abs(face),1);
  g.fillStyle=face>0?base:shade;
  g.fillRect(-4,-8,8,16);
  g.fillStyle=light;g.fillRect(-4,-8,2,16);
  g.fillStyle=shine;g.fillRect(-3,face*6-1,6,2);
  if(face<.95)return;
  g.rotate(-angle);
  g.scale(10,10);g.fillStyle='#fffef6';g.fill(star);
 }else{
  g.rotate(p.kind==='heart'?.62*sin(angle):angle*.4);
  g.scale(10,10);
  g.fillStyle=face>0?base:light;
  g.strokeStyle=shade;g.lineWidth=.075;
  const shape=p.kind==='heart'?heart:star;
  g.fill(shape);g.stroke(shape);
  g.scale(.48,.48);g.fillStyle=shine;g.fill(shape)
 }
}

export function wishConfetti(canvas){
 let pieces=[],startTime,ctx;
 function start(){
  const ratio=Math.min(devicePixelRatio,2,Math.sqrt(2400000/(innerWidth*innerHeight)));
  canvas.width=Math.round(innerWidth*ratio);
  canvas.height=Math.round(innerHeight*ratio);
  ctx=canvas.getContext('2d');
  pieces=scatter(innerWidth,innerHeight);
  startTime=performance.now();
  canvas.hidden=false
 }
 function stop(){
  if(canvas.hidden)return;
  canvas.hidden=true;
  canvas.width=canvas.height=1;
  pieces=[]
 }
 function draw(now){
  if(canvas.hidden)return;
  const w=innerWidth,h=innerHeight;
  const scale=Math.max(.65,Math.min(1.32,Math.min(w,h)/765));
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  ctx.clearRect(0,0,w,h);
  let active=false;
  for(const p of pieces){
   const t=(now-startTime)/1000-p.delay;
   const fall=Math.max(0,(t-p.rise)/p.fall);
   if(fall>=1)continue;
   active=true;
   if(t<0)continue;
   // Brisk launch, slowing at the apex, then a fluttering descent.
   const u=Math.max(0,1-t/p.rise);
   const y=p.peak+(p.startY-p.peak)*u*u+(1.18-p.peak)*fall**1.45;
   const launch=p.side*Math.min(.21,.15*h/w);
   const x=p.x+(launch-p.x)*Math.exp(-t*3.45);
   const sway=sin(p.seed+t*3.6)*(12+fall*17)*scale;
   const size=scale*p.size*Math.min(1,t*(p.kind==='curl'?3.8:9));
   if(!size)continue;
   ctx.save();
   ctx.translate((.5+x)*w+sway,y*h);
   ctx.scale(size,size);
   // Keep the lower center clear as the flakes pass the chocolate lettering.
   const center=Math.max(0,1-Math.abs(x)/.18);
   ctx.globalAlpha=Math.min(1,(1-fall)*6)*(1-center*Math.min(1,fall*2));
   if(p.kind==='curl')curl(ctx,p,t);
   else glimmer(ctx,p,t);
   ctx.restore()
  }
  if(!active)stop()
 }
 return {start,stop,draw}
}
