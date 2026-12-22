const {sin,cos,PI,max,min,abs}=Math;
export const clamp=x=>max(0,min(1,x));
export function ease(t,a,b){const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
const pulse=(t,a,b,d=.22)=>ease(t,a,a+d)*(1-ease(t,b-d,b));
const hump=(t,start,d)=>{const u=clamp((t-start)/d);return 4*u*(1-u)};
const hit=(t,start)=>pulse(t,start-.13,start+.13,.13);
export const lengths={daily:4.4,tap:2.45,pet:3.1,hold:3.65,proud:2.9,cute:3.1,stomp:3.2,rivals:7.65,magnet:6.7,spell:6.65,party:8.45,secret:7.9,portrait:6.4};
export const labels={rivals:'粉红冤家',magnet:'磁铁贴贴',spell:'魔法事故',party:'五只一起庆祝',secret:'12 月 32 日',portrait:'一起合影'};
export function pose(i,time,x=0,z=0){
 return {x,z,y:0,lean:0,squash:.006*sin(time*2.6+i*2),turn:0,walk:0,step:0,portrait:1,
 bend:0,twist:0,roll:0,nod:-.06,look:.054*sin(1.29*time+i),tilt:.014*sin(time*2+i),
 wag:0,sit:0,liftL:0,liftR:0,legL:0,legR:0,
 mouth:0,shut:0,wink:0,cream:0,wand:0,wandAngle:0,loot:0,item:0,trinket:-1,size:0};
}
function hop(a,t,start,h=.25,d=.48){
 const air=hump(t,start,d);
 a.y+=air*h;
 a.squash+=air*.026-.074*(hit(t,start-.058)+hit(t,start+d+.043));
 a.legL+=.43*air;a.legR-=.22*air;
 return air;
}
const arms={
 reach:[.55,-.26,.92,-.31,.47,.95],
 hug:[.68,-.33,1,.55,.36,.94],
 cheek:[.51,-.42,1,-.32,.54,1],
 high:[1,-.30,.31,.93,.32,.53],
 hip:[.83,-.68,.24,-.77,-.26,.55],
 fold:[.2,-.6,1,-.95,.18,.46],
 behind:[.18,-.78,-.92,-.75,-.42,-.33],
 chin:[.45,-.47,1,-.65,.46,.85]
};
function paws(a,w,l,r=l){
 a.portrait=1-w;
 a.left=[w,...arms[l]];a.right=[w,...arms[r]];
}
function stroll(a,t,beg,end,speed=1){
 a.walk=max(a.walk,pulse(t,beg,end,.18));a.step=max(0,(t-beg)*speed);
}
export function roam(a,i,t){
 const f=(t+i*4.41)%17.9,dir=i%2?-1:1;
 const away=pulse(f,.32,5.82,1.62);
 a.turn+=dir*(1.2*pulse(f,0,2.46,.44)-1.85*pulse(f,3.71,6.21,.45));
 stroll(a,f,.2,2.1,1.17);stroll(a,f,3.94,5.96,1.1);
 a.x+=dir*away*.26;a.z+=away*.58;
 a.look+=.36*dir*sin(f*1.08)*pulse(f,2.09,3.9);
}
export function single(a,i,kind,t,opt,fx){
 const d=lengths[kind],w=pulse(t,0,d,.32),k=pulse(t,.34,d-.12,.34),shake=sin(t*9);
 const pop=(mark,when=0,side=1,l=1.13)=>fx(mark,a.x+side*.83,2.34+a.y,a.z,t-when,l);
 const affection=()=>{for(let j=0;j<4;j++)pop('heart',.38+.44*j,j%2?-1:1)};
 if(!w)return;
 if(kind==='daily'){
  if(i===0){
   const scoop=pulse(t,.64,2.32,.7),show=pulse(t,1.48,4.15,.39);
   a.turn=.51*k;a.bend=.45*scoop;a.nod+=.29*scoop;a.tilt=-.1*show;
   a.left=[scoop,.46,-1,.69,.16,-.34,1];a.shut=hit(t,1.75);
   a.mouth=t>2.2&&t<3.68?2:0;
   fx('glow',a.x+.85-.57*show, .17+show*(.87+.08*sin(t*5)),a.z+.56,t,4.3);
   pop('spark',2.24);
  }else if(i===1){
   a.sit=pulse(t,.06,4.34,.57);
   // Height fitted to the lower envelope of the skinned soles along the sitting arc.
   a.y=-a.sit*(.165+(.119+.043*a.sit)*(1-a.sit));
   a.shut=pulse(t,.42,3.77,.45);a.nod+=a.sit*(.16+.12*sin(4*t))-.17*hit(t,3.88);
   a.tilt+=.14*k;a.left=a.right=[k,.65,-.88,-.41,.46,-.74,-.6];
   for(let j=0;j<3;j++)pop('z',.71+j*.78,1,1.63);
  }else if(i===2){
   const dir=pulse(t,.12,1.84,.31)-pulse(t,2.15,3.94,.33);
   a.x+=.33*pulse(t,.26,3.84,1.42);a.turn=.94*dir;
   stroll(a,t,.14,1.76,1.38);stroll(a,t,2.26,3.93,1.38);
   a.tilt+=.068*k*sin(t*7);a.mouth=k>.3?2:0;
   pop('note',.4,-1);pop('note',1.11);pop('note',2.66);
   hop(a,t,1.79,.185,.4);
  }else if(i===3){
   a.turn=-.33*k;a.bend=-.09*k;a.tilt+=.071*shake*k;
   const chew=pulse(t,2.06,3.76);
   a.mouth=k>.6?(chew&&shake<0?3:2):0;a.shut=chew;
   a.left=[k,...arms.chin];a.right=[k,...arms.fold];
   a.cream=pulse(t,2.05,4.2);
   opt.food(a.x+.81-.79*ease(t,.41,1.58),.3+.8*ease(t,.53,1.64),a.z+.71,.65*pulse(t,.08,2.21,.36));pop('heart',2.26);
  }else{
   a.turn=1.42*pulse(t,.12,2.12,.52)-.89*pulse(t,2.14,4.17,.44);
   stroll(a,t,.35,1.34,1.34);a.x+=.28*pulse(t,.37,3.46,.95);
   stroll(a,t,2.46,3.52);a.tilt+=.23*pulse(t,1.23,2.12)-.14*pulse(t,3.46,4.1);
   a.left=[k,...arms.chin];a.mouth=t>1.25&&t<2?1:0;pop('?',1.14);
  }
 }else if(kind==='tap'){
  if(i===0){
   a.mouth=t>.12&&t<.91?1:t>1.65&&t<2.13?2:0;
   a.tilt-=.15*pulse(t,.04,.74);a.look+=.38*pulse(t,.09,.68);
   hop(a,t,.48,.112,.32);const bow=pulse(t,.93,1.88,.39);
   a.bend=.38*bow;a.nod+=.19*bow;a.shut=bow;pop('!',.25);
  }else if(i===1){
   a.shut=pulse(t,0,.65,.1)+pulse(t,.85,1.54,.12);a.nod+=.28*a.shut-.15*hit(t,.68);
   a.left=[k,.53,-.51,1,-.29,.49-.35*a.shut,1];a.tilt-=.123*k*sin(10*t);a.wink=pulse(t,1.75,2.28,.12);
   a.mouth=t>1.7&&t<2.24?2:0;pop('spark',1.14);
  }else if(i===2){
   a.nod-=.18*k;paws(a,w,'hip');a.tilt-=.096*k;
   a.mouth=k>.25?3:0;hop(a,t,.31,.16);pop('spark',.55,-1);pop('spark',.78);
  }else if(i===3){
   stroll(a,t,0,.92,2.15);a.z+=.73*pulse(t,.02,2.42,.76);
   paws(a,pulse(t,.38,d,.28),'hug');hop(a,t,.8,.34,.56);
   a.mouth=t>.51&&t<2.2?2:0;a.shut=pulse(t,.95,1.57);a.wag=shake*k;
   pop('heart',.72);pop('heart',1.06,-1);
  }else{
   a.turn=.93*pulse(t,0,1.22,.37);a.look-=.53*pulse(t,.27,1.43,.27);
   a.tilt+=.185*k;a.shut=hit(t,.78)+hit(t,1.43);a.mouth=t>.92&&t<1.7?1:0;pop('?',.43,-1);
  }
 }else if(kind==='pet'){
  affection();a.shut=pulse(t,.09,2.5,.23);a.tilt+=.116*sin(5*t)*w;a.nod-=.106*k;
  if(i===0){a.left=a.right=[k,...arms.cheek];a.mouth=k>.5?3:0;a.nod+=.17*k}
  if(i===1){a.tilt-=.12*k;a.wink=pulse(t,2.34,2.91,.12);a.mouth=k>.4?2:0;pop('spark',1.82,-1)}
  if(i===2){a.shut*=1-ease(t,1.22,1.6);paws(a,pulse(t,0,1.59),'cheek');hop(a,t,1.53,.23);hop(a,t,2.13,.32);a.mouth=k>.5?2:0}
  if(i===3){a.wag=sin(t*17)*k;a.turn=-2.22*pulse(t,.26,2.58,.68);a.nod-=.135*k;paws(a,w,'hug');a.mouth=k>.3?2:0}
  if(i===4){a.wag=shake*k;a.turn=2.48*pulse(t,.15,2.9,.69);a.look-=.66*k;a.shut*=.94;a.mouth=t>2.48&&t<2.99?3:0}
 }else if(kind==='hold'){
  if(i===0){
   const show=pulse(t,.92,2.77,.46);
   a.turn=-.24*pulse(t,.2,3.56,.38);a.look+=.22*k;
   a.left=[k,.38+.15*show,-.66+.15*show,-.68+1.64*show,-.44+.63*show,-.42+.8*show,-.43+1.25*show];
   a.item=opt.item;a.loot=show;a.tilt-=.118*k;a.mouth=show>.42?2:0;
   pop('spark',1.22);a.shut=hit(t,2.76);
  }else if(i===1){
   castSpell(a,t);for(let j=0;j<6;j++)pop('magic',.78+j*.3,j%2?-1:1);
  }else if(i===2){
   paws(a,w,'hip');a.nod-=.14*w;a.tilt-=.141*k;a.legL=.5*k;a.liftL=.104*k;
   a.mouth=k>.35?3:0;pop('?',.89);
  }else if(i===3){
   a.tilt+=.1*shake*k;a.left=[k,...arms.high];a.right=[k,...arms.hip];
   a.mouth=k>.2?2:0;a.wink=pulse(t,1.06,2.36);
   hop(a,t,.41,.29);hop(a,t,2.35,.28);
   for(let j=0;j<5;j++)fx('pixels',a.x,1.23,a.z,t-.79-j*.355,.53);
  }else{
   a.nod-=.118*k;a.left=[k,1,-.42,.32,.83,.42+.2*shake,.58];a.right=[k,...arms.hip];
   a.wag=sin(t*11)*k;a.shut=hit(t,.82);a.mouth=k>.42?3:0;pop('spark',.8);
  }
 }else if(kind==='stomp'||kind==='cute'&&i===4){
  const turn=pulse(t,.73,d-.16,.61);
  a.turn=2.81*turn;a.look-=.71*pulse(t,1.72,2.82);
  // MEOWMI's narrower stance leaves less room to compress the inside of a leg.
  const lift=i===4?.1:.15;
  paws(a,k,'hip');a.liftR=lift*hump(t,.14,.48);a.liftL=.8*lift*hump(t,.55,.45);
  a.tilt+=.19*pulse(t,2.01,2.86);pop('!',.14);
 }else if(kind==='cute'){
  paws(a,k,'cheek');a.shut=k;a.look+=.25*shake*k;
  a.mouth=t>1.42&&t<2.83?2:0;hop(a,t,1.68);affection();
 }else if(kind==='proud'){
  paws(a,w,'high','hip');a.nod-=.18*k;a.legR=.58*k;a.liftR=.054*k;
  a.mouth=k>.3?i===4?3:2:0;a.wag=shake*k;pop('spark',.66,-1);pop('spark',.96);
 }
}
function castSpell(a,t){
 const k=pulse(t,.08,3.46,.45);
 a.left=[k,.82,-.36,.91,.87,.31,.87];a.right=[k,...arms.hip];
 a.wand=k;a.wandAngle=-.68+.12*sin(6*t)-.32*ease(t,.68,1.52);
 a.tilt+=.19*k;a.wink=pulse(t,1.25,1.91);a.mouth=k>.45?2:0;
}
export function duo(a,i,kind,t,j,opt,fx){
 const s=j?-1:1,w=pulse(t,.06,lengths[kind]-.08,.5);
 a.turn=s*.19;a.look+=s*.14;
 if(kind==='rivals'){
  const rush=pulse(t,.3,5.06,.92),push=pulse(t,3.14,4.47,.24),away=pulse(t,4.4,6.46,.45);
  const reach=pulse(t,1.08,4.55,.33);
  a.x=s*(-1.67+.819*rush+.116*push*cos(t*10)*s+.52*away+.64*pulse(t,6.08,7.63,.44));
  a.turn+=s*(.79*rush-2.48*away);a.look+=s*.33*pulse(t,5.41,6.52);
  a.nod+=.22*pulse(t,.28,1.9);a.roll=-s*.048*reach;
  a.portrait=0;
  const grabbing=[reach,.16,-.35,1,-.21,.22,1];
  a.left=j?[reach,...arms.hip]:grabbing;a.right=j?grabbing:[reach,...arms.hip];
  a.tilt-=s*.153*pulse(t,1.67,3.19);a.shut=push;
  stroll(a,t,.21,1.26,1.63);stroll(a,t,4.42,5.1,1.42);stroll(a,t,6,6.66,1.62);
  if(t>6.12){a.mouth=2;a.shut=pulse(t,6.52,7.34);hop(a,t,6.51+j*.062,.157)}
  if(!j)opt.food(.116*push*cos(t*10),.293+.514*reach,.15+.086*reach,1.02*w);
  if(!j)fx('!',0,2.2,0,t-1.97,1.12);
  fx('heart',a.x,2.35,0,t-6.43-j*.16,1.08);
 }else if(kind==='magnet'){
  const attach=pulse(t,1.14,5.65,.72),pull=pulse(t,.24,1.68,.36);
  a.x=s*(-1.67+.883*attach+.049*sin(t*23)*pull);
  a.turn=s*(.23+.39*pull-.23*attach);
  a.tilt=-s*(.067*pull+.05*attach);a.wag=sin(t*15)*attach;
  if(j)a.twist=-.38*attach;
  a.shut=pulse(t,1.74,3.51,.22);
  if(j){a.look-=.33*attach;a.mouth=t>2.71&&t<5.47?3:t>1.21&&t<2.4?1:0}
  else{a.mouth=attach>.12?2:0;paws(a,w,'hug','high');hop(a,t,1.12,.163,.57)}
  if(t>4.8)stroll(a,t,4.91,5.75,1.1);
  if(!j){
   for(let k=0;k<4;k++)fx('arc',0,2.1,0,t-.43-.316*k,.34);
   for(let k=0;k<5;k++)fx('heart',.4*sin(k*2),2.17,0,t-1.84-.56*k,1.3);
  }
 }else{
  a.x=-s*1.31;
  // The second sparkle bounces back to MOI half a second later.
  const reveal=t-(j?1.94:2.46);
  if(reveal>=0){
   a.trinket=j?opt.trinket:opt.ownTrinket;
   a.size=ease(reveal,0,.30)+.16*hump(reveal,.15,.32);
  }
  if(!j){
   castSpell(a,t);a.turn+=.28*w;
   a.shut=Math.max(a.shut,hit(t,2.57));
   for(let k=0;k<4;k++)fx('magic',a.x+.73*cos(PI*k/3),1.85+.34*sin(PI*k/3),0,reveal-k*.076,1.1);
   const sneak=pulse(t,3.78,6.6,.7);
   a.look+=.41*sneak;a.turn-=2.31*sneak;a.x-=.47*sneak;stroll(a,t,4.07,5.27,1.56);
   a.mouth=t>2.72&&t<4.12?1:a.mouth;
   for(let k=0;k<12;k++){
    const u=k/11;
    fx('magic',-.23+1.54*u,1.35+u+.54*sin(u*PI),.78,t-1.21-u*.72,.79);
   }
  }else{
   a.shut=pulse(t,1.83,2.29,.13)+hit(t,3.72);
   a.mouth=t>2.26&&t<4.21?1:0;
   a.tilt+=.184*pulse(t,2.81,4.62)-.09*pulse(t,4.65,5.89);
   a.look-=.51*pulse(t,4.3,6.1);
   hop(a,t,2,.23);fx('?',a.x+.79,2.32,0,t-2.67,1.68);
   for(let k=0;k<4;k++)fx('magic',a.x+.73*cos(PI*k/3),1.85+.34*sin(PI*k/3),0,t-2.09-k*.076,1.1);
  }
 }
}
export function ensemble(a,i,kind,t,opt,fx){
 const w=pulse(t,0,lengths[kind],.83),delay=abs(i-2)*.14;
 // Two November 4 cover poses, then the open-arm and wink expressions
 // from the supplied group illustration. The movement between them is new.
 if(kind==='portrait'){
  const first=pulse(t,.14+delay,3.52,.56),second=pulse(t,3.1,6.3,.62);
  a.x*=1-.102*w;
  a.look=0;
  if(i===0){
   a.tilt=-.179*first;a.lean=-.048*first;a.shut=first;
   a.right=[first,...arms.cheek];a.left=[first,...arms.fold];
   a.legL=.42*first;a.liftL=.043*first;a.mouth=second>.5?2:0;
  }else if(i===1){
   a.mouth=second>.36?2:0;a.wink=second;a.right=[second,...arms.high];a.left=[second,...arms.hug];
   a.legL=.61*second;a.liftL=.061*second;
  }else if(i===2){
   a.mouth=w>.4?3:0;a.tilt=.235*first;a.lean=.096*first;
   a.left=[first,...arms.hip];a.right=[second,...arms.cheek];a.liftR=.065*first;
   a.trinket=2;a.size=second;
  }else if(i===3){
   a.shut=first;a.nod-=.395*first;a.bend=-.105*first;
   a.left=[w,.88,-.69+.61*second,.16,.67,-.34+.49*second,.29];
   a.right=[first,.88,-.69,.16,.67,-.34,.29];a.mouth=second>.4?2:0;
  }else{
   a.mouth=first>.3?3:second>.44?1:0;a.tilt=.076*first;
   a.legL=.45*first;a.legR=-.18*first;a.liftR=.042*first;a.liftL=.071*first;
   a.left=[first,.68,-.96,-.24,.17,-.94,.24];a.right=[first,...arms.hip];
   a.lean=-.11*second;a.nod-=.105*second;
  }
  if(i===2)fx('spark',a.x+.75,2.06,0,t-3.33,1.1);
  return;
 }
 if(kind==='party'){
  const run=pulse(t,delay,2.14,.41),cheer=pulse(t,1.92+delay,7.98,.32);
  // They have already walked to their marks on the café floor.
  a.turn=-.105*a.x*w;a.nod+=.18*run;
  const front=opt.caller===i||opt.caller===-1;
  a.z+=front?.58*pulse(t,3.45,7.12,.59):0;
  paws(a,cheer,'high','hug');
  a.left[5]=.23+.43*sin(9*t+i);a.right[5]=.05+.47*cos(8*t+i);
  a.tilt+=.091*sin(t*5+i)*cheer;a.wag=sin(10*t)*cheer;
  a.mouth=cheer>.25?(i===4?3:2):0;
  hop(a,t,2.03+delay,.326);hop(a,t,3.01+delay,.214);
  if(front){
   hop(a,t,3.86,.41,.61);hop(a,t,4.77,.31);hop(a,t,5.86,.29);
   fx('heart',a.x,2.5,a.z,t-4.03,1.32);
  }
  a.shut=pulse(t,2.3+delay,2.84+delay,.14)+hit(t,5.62+.07*i);
 }else{
  const toward=pulse(t,.46+delay,5.07,.63),warm=pulse(t,4.37,7.69,.62);
  a.turn=(Math.PI-Math.atan2(3.72-a.x*.362,4.5))*toward;
  a.look+=.12*toward;
  a.nod-=.31*toward;a.mouth=t>1.17&&t<3.67?1:0;a.tilt+=.13*warm*sin(t*4+i);
  if(i===4){a.left=[toward,...arms.high];a.wag=warm*sin(12*t);hop(a,t,3.94,.15)}
  a.x*=1-.12*warm;
  if(t>4.58){paws(a,warm,'hug');a.shut=warm;a.mouth=warm>.2?3:0;hop(a,t,5.07+delay,.19);fx('heart',a.x,2.38,a.z,t-5.48-delay,1.75)}
 }
}
