import * as T from 'three';
import {anchor} from './layout.js';
import {PI,TAU,cream,vanilla,milk,pink,rose,choc,red,wood,gold,mat,group,box,cyl,ball,tor,pipe,plane,paint,opaque,text,serif,script,bow,bake,shade} from './model.js';

const blush='#f295aa',enamel=mat('#ffd5d6',{roughness:.38}),brass=mat('#ecaf63',{roughness:.22,metalness:.40});
const lacquer=mat('#822f43',{roughness:.36});

function cabinet(g){
 // Fluted feet and a shallow cream shelf, matching the trim on the cake table.
 shade(g,0,.001,0,1.87,1.46);
 for(const x of [-.507,.507])for(const z of [-.342,.342]){
  cyl(g,wood,x,.137,z,.052,.233,.033);
  cyl(g,brass,x,.036,z,.035,.053,.037);
  ball(g,rose,x,.208,z,.068,.05,.068);
  cyl(g,gold,x,.237,z,.061,.022);
 }
 box(g,rose,0,.255,0,1.21,.066,.87,.032);
 box(g,cream,0,.299,0,1.282,.077,.964,.033);
 box(g,brass,0,.298,0,1.286,.013,.967,.006);
 for(const x of [-.45,.45])for(const z of [-.303,.303]){
  cyl(g,choc,x,.368,z,.058,.062,.051);
  tor(g,brass,x,.38,z,.054,.006);
 }
 box(g,lacquer,0,.42,0,1.126,.066,.802,.026);
 box(g,blush,0,.563,0,1.176,.304,.848,.053);
 box(g,pink,0,.604,0,1.188,.245,.866,.049);
 box(g,brass,0,.703,0,1.174,.033,.85,.016);
 box(g,enamel,0,.735,0,1.18,.055,.868,.027);
 box(g,milk,0,.76,0,1.113,.009,.803,.004);
 const grille=opaque(paint(640,142,(c,w,h)=>{
  c.fillStyle='#b96374';c.fillRect(0,0,w,h);
  for(let i=0;i<16;i++)for(let j=0;j<68;j++){
   c.fillStyle='#723743';c.beginPath();c.arc(10*j+5*(i%2),9*i+3,3,0,TAU);c.fill();
   c.fillStyle='#ed9b9b';c.fillRect(10*j+5*(i%2)-1,9*i+6,3,1.8);
  }
 }));
 box(g,brass,0,.551,.429,1.105,.218,.023,.02);
 box(g,cream,0,.551,.442,1.088,.197,.014,.012);
 plane(g,grille,0,.551,.45,1.064,.179);
 box(g,gold,0,.55,.457,.389,.142,.022,.011);
 box(g,cream,0,.55,.469,.369,.122,.013,.006);
 const plate=paint(600,180,c=>{
  text(c,'P L A V E',300,99,serif(106),choc,487);
 },true);
 plane(g,plate,0,.55,.478,.362,.106).renderOrder=3;
 for(const x of [-.423,.423]){
  const knob=group(g,x,.551,.459);knob.rotation.x=PI/2;
  cyl(knob,brass,0,0,0,.073,.037);
  cyl(knob,pink,0,.026,0,.058,.05);
  tor(knob,cream,0,.047,0,.051,.003);
  box(knob,red,0,.052,.032,.006,.004,.028,.001);
 }
}

function dustCover(g){
 for(const x of [-.428,.428]){
  box(g,gold,x,.775,-.398,.136,.063,.072,.014);
  cyl(g,brass,x,.808,-.398,.033,.179).rotation.z=PI/2;
  for(const d of [-1,1])cyl(g,cream,x+.055*d,.808,-.398,.035,.021).rotation.z=PI/2;
 }
 const lid=group(g,0,.803,-.399);
 lid.rotation.x=-.132;
 // Thin rose-tinted acrylic, two narrow catches of light and an etched logo.
 const glaze=paint(1024,760,(c,w,h)=>{
  const gl=c.createLinearGradient(0,0,w,h);
  for(const [t,s] of [[0,'#ffebef9a'],[.17,'#fff3f556'],[.173,'#fffafa9a'],[.255,'#fffcfe66'],[.258,'#ffdfea49'],[.28,'#ffdfea49'],[.283,'#ffffffa1'],[.30,'#ffffff87'],[.303,'#ffd9dc52'],[.67,'#ffdae44c'],[.72,'#fff4fc7f'],[.722,'#ffdede4c'],[1,'#ffcad883']])gl.addColorStop(t,s);
  c.fillStyle=gl;c.beginPath();c.roundRect(6,5,w-12,h-10,42);c.fill();
  c.strokeStyle='#fff8ef';c.lineWidth=6;c.stroke();
  c.lineWidth=2;c.strokeStyle='#ffeecf';c.beginPath();c.roundRect(26,25,w-52,h-50,32);c.stroke();
  c.shadowColor='#a73958';c.shadowBlur=14;c.shadowOffsetY=3;
  text(c,'✦   P L A V E   ✦',512,264,serif(68),'#fff8e7',610);
  text(c,'Anniversary Café',512,390,script(112),'#fff8ee',693);
  text(c,'—   ♡   —',512,488,serif(42),'#fff5db');
 },true);
 plane(lid,glaze,0,.411,0,1.148,.809).renderOrder=4;
 for(const x of [-.565,.565]){
  box(lid,pink,x,.398,.008,.019,.781,.034,.009);
  box(lid,vanilla,x,.403,.025,.006,.761,.006,.003);
  box(lid,gold,x,.057,.014,.023,.075,.05,.007);
 }
 box(lid,pink,0,.811,.006,1.141,.021,.036,.01);
 box(lid,vanilla,0,.815,.025,1.126,.007,.006,.003);
 box(lid,rose,0,.017,0,1.113,.024,.03,.009);
 bow(lid,0,.81,.034,.186,red);
}

function vinyl(){
 const disk=paint(896,896,(c,w)=>{
  c.translate(w/2,w/2);
  function circle(r,fill){c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=fill;c.fill()}
  circle(443,'#f5c0ba');
  const heart=new Path2D('M0 386 C-58 327 -397 104 -397 -112 C-397 -334 -148 -422 0 -237 C148 -422 397 -334 397 -112 C397 104 58 327 0 386 Z');
  const ink=c.createLinearGradient(-214,-345,254,368);
  ink.addColorStop(0,'#ff95b9');ink.addColorStop(.43,'#e83572');ink.addColorStop(.85,'#ff749b');ink.addColorStop(1,'#ff96a7');
  c.fillStyle=ink;c.fill(heart);c.strokeStyle='#ffd1c9';c.lineWidth=4;c.stroke(heart);
  for(let r=159;r<445;r+=4){
   c.beginPath();c.arc(0,0,r,0,TAU);
   c.lineWidth=r%16===15?2.8:1.6;c.strokeStyle=r%12===3?'#fff7ed70':'#a120522b';c.stroke();
  }
  const shine=c.createConicGradient(.21,0,0);
  for(const [t,v] of [[0,0],[.06,.06],[.12,.35],[.137,.04],[.16,.2],[.2,0],[.45,0],[.55,.23],[.57,.03],[.6,.27],[.64,0],[1,0]])shine.addColorStop(t,'rgba(255,248,228,'+v+')');
  circle(442,shine);circle(149,'#a42754');circle(145,'#ffe3bb');circle(140,'#ca3762');
  text(c,'PLAVE',0,-63,serif(52),'#fff4dd',199);
  text(c,'✦  ♡  ✦',0,69,serif(33),'#fff2d8');
 },true);
 return disk;
}

export function turntable(scene){
 const machine=anchor(scene,'player'),base=group(machine);
 cabinet(base);dustCover(base);
 const x=-.107;
 cyl(base,choc,x,.775,0,.391,.027,.387,88);
 cyl(base,brass,x,.796,0,.384,.021,.391,88);
 cyl(base,cream,x,.81,0,.376,.012,.379,88);
 cyl(base,blush,x,.824,0,.372,.019,.372,88);
 tor(base,vanilla,x,.833,0,.372,.003,false,80);
 const disc=group(machine,x,.835,0);
 plane(disc,vinyl(),0,0,0,.75,.75,true).renderOrder=5;
 cyl(base,brass,x,.855,0,.016,.053,.017);
 ball(base,cream,x,.88,0,.015,.008,.015);
 // Arm, counterweight, lift lever and switch.
 const ax=.414,az=-.244;
 cyl(base,gold,ax,.78,az,.091,.038);
 cyl(base,rose,ax,.829,az,.075,.073);
 cyl(base,brass,ax,.869,az,.083,.034);
 cyl(base,enamel,ax,.898,az,.064,.027);
 cyl(base,brass,ax,.947,az,.024,.082);
 cyl(base,gold,.49,.816,.12,.014,.099);
 box(base,rose,.49,.869,.12,.073,.021,.036,.009);
 for(const xx of [.38,.491]){
  cyl(base,brass,xx,.775,.31,.041,.018);
  cyl(base,xx<.4?rose:cream,xx,.8,.31,.031,.041);
  box(base,choc,xx,.821,.324,.004,.003,.017);
 }
 const pivot=group(machine,ax,.945,az),arm=group(pivot);
 pipe(arm,brass,[[.06,0,-.078],[0,0,0],[-.068,0,.167],[-.19,-.015,.295],[-.318,-.035,.389]],.015,26);
 ball(arm,gold,0,0,0,.042);
 cyl(arm,cream,0,.03,0,.028,.015);
 const weight=group(arm,.052,.006,-.074,-.61);
 cyl(weight,lacquer,0,0,0,.042,.073).rotation.x=PI/2;
 cyl(weight,gold,0,0,.015,.043,.009).rotation.x=PI/2;
 const head=group(arm,-.319,-.039,.39,-.9);
 box(head,brass,0,-.003,0,.078,.045,.128,.011);
 box(head,enamel,0,.015,0,.083,.023,.133,.009);
 box(head,lacquer,0,-.031,.02,.059,.023,.083,.006);
 pipe(head,brass,[[.024,0,.027],[.081,.023,.028],[.116,.012,.028]],.008);
 cyl(head,choc,0,-.056,.044,.006,.026,.002);
 bake(base);bake(arm);
 let last=-1,lower=0,velocity=0,previousTrack=-1;
 const update=(now,track,playing,reduced,visible)=>{
  machine.visible=visible;
  if(!visible)return false;
  if(last>=0&&now-last<32)return false;
  const dt=last<0?0:Math.min(.1,(now-last)/1000);
  last=now;
  const change=track!==previousTrack;
  if(change){lower=0;previousTrack=track}
  const target=playing?1:0;
  if(!change&&velocity===target&&lower===target&&(reduced||!playing))return false;
  velocity=reduced?target:T.MathUtils.clamp(velocity+(playing?1:-1)*dt*2.7,0,1);
  lower=reduced?target:T.MathUtils.clamp(lower+(playing?1:-1)*dt*1.32,0,1);
  if(!reduced)disc.rotation.y=(disc.rotation.y-velocity*dt*1.69)%TAU;
  pivot.rotation.y=.735*(1-T.MathUtils.smoothstep(lower,.04,.81));
  arm.rotation.x=-.098*(1-T.MathUtils.smoothstep(lower,.73,1));
  return true;
 };
 return Object.assign(update,{machine});
}
