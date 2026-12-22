import * as T from 'three';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
// Run in the café directory. Keep the actual GLBs, animation mixers and ray
// tests, replacing only DOM canvas painting and media playback in Node.
const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='canvas'?{width:1200,height:750}:()=>ctx});
globalThis.document={createElement:()=>({style:{},getContext:()=>ctx}),head:{append(s){runInNewContext(readFileSync(s.src.split('?')[0],'utf8'),{window});s.onload()}}};
globalThis.window={};globalThis.location={protocol:'file:'};
const {welcomeParty}=await import('../src/visitors.js');
const scene=new T.Scene(),signal=[],sounds=[];
const anim=await welcomeParty(scene,false,{tv:{signal(t){signal.push(t)}},prepare(){},party(k){sounds.push(k)},stopParty(){},change(){}}),show=anim.show;
const kids=scene.children.slice(0,5);
function step(t,view='room',tr=null){
 anim(t,view,tr,false);scene.updateMatrixWorld(true);
}
let tm=0;
function run(dt,f){
 for(let n=0;n<dt*20;n++){
  step(tm+=50);if(f)f(n/20)
 }
}
const coords=()=>kids.map(g=>g.position.toArray().map(v=>+v.toFixed(2)));

step(0,'shop');
for(let i=1;i<=60;i++)step(tm=i*50,'shop');
assert.equal(kids.filter(o=>o.getObjectByName('GripL').children.at(-1).visible).length,2);
const transition={cross:true,start:tm,old:'shop',duration:5450};
for(let i=1;i<=109;i++)step(tm+=50,'shop',transition);
step(tm+=50);
for(let i=0;i<5;i++){
 const v=kids[i].position.clone();v.y+=.56;v.z+=3;
 assert.equal(anim.pick(new T.Ray(v,new T.Vector3(0,0,-1)),Infinity),i);
}
console.log('welcome, walk in, five tap targets OK');
import {clear,distance as dist,slide,spacing} from '../src/mmm/floor.js';
const reset=()=>{step(tm+=100,'shop');step(tm+=100)};
const checkSpace=positions=>{
 for(const [i,p] of positions.entries()){
  assert(clear(p,p,positions.slice(0,i)),JSON.stringify({i,positions}));
 }
};
const space=()=>checkSpace(kids.map(g=>{
 const v=g.children[1].getWorldPosition(new T.Vector3());return [v.x,v.z];
}));
const take=kind=>{
 const before=coords();
 show.start(kind);assert.equal(show.active.kind,kind);
 run(2*show.active.stage.length+show.active.duration+.07,space);
 assert.equal(show.active,null);assert.deepEqual(coords(),before);
};
for(const kind of ['rivals','magnet','spell']){
 show.start(kind);assert(!show.busy);
}
function drag(i,...steps){
 show.hold(i);
 for(const dest of steps){
  const p=show.drag(i,dest);
  assert(clear(p,p,show.others(i)));assert(dist(p,show.location(i))<1e-6);
 }
 show.drop(i,true);
}
drag(2,[-1.7,2.58],[-2.12,.33]);
assert.equal(show.encounter,'粉红冤家');run(8,space);assert(!show.encounter);
take('party');assert.equal(sounds.length,1);
reset();
drag(2,[.2,2.08]);assert(!show.encounter);
drag(4,[2,2.83],[-1.92,2.8],[-2.12,.33]);
assert.equal(show.encounter,'磁铁贴贴');run(7,space);assert(!show.encounter);
take('portrait');
const worn=i=>['Ribbon','Crown','Glasses','Party hat'].filter(k=>kids[i].getObjectByName(k).visible);
const bothDressed=i=>{
 const a=worn(1),b=worn(i);
 assert.equal(a.length,1);assert.equal(b.length,1);
 assert.notEqual(a[0],b[0]);
 return [a[0],b[0]];
};
reset();drag(1,[2.05,.11]);assert.equal(show.encounter,'魔法事故');
run(2.35,space);assert.equal(worn(4).length,1);assert.equal(worn(1).length,0);
run(.8,space);const hats=bothDressed(4);
run(3.85,space);assert.equal(show.encounter,'磁铁贴贴');
assert.deepEqual(bothDressed(4),hats);
run(7,space);assert(!show.encounter);assert.deepEqual(bothDressed(4),hats);
reset();drag(4,[3.11,2.27]);assert.equal(show.encounter,'魔法事故');
run(3,space);const again=bothDressed(4);assert(again.every((k,i)=>k!==hats[i]));
show.cancel();run(4.2,space);assert(!show.encounter);
reset();drag(1,[1.24,2.56]);assert.equal(show.encounter,'魔法事故');
run(7,space);assert(!show.encounter);bothDressed(2);
reset();drag(4,[2.15,1.64],[1.24,2.56]);
assert.equal(show.encounter,'磁铁贴贴');run(7,space);assert(!show.encounter);
reset();drag(2,[.2,2.08]);drag(4,[2,2.83],[-1.92,2.8],[-3.02,2.19]);
assert.equal(show.encounter,'磁铁贴贴');run(7,space);assert(!show.encounter);
console.log('All four MEOWMI partners, both outfits, MOI sequence and cancellation OK');
reset();
show.interact('pet',2);run(.3);show.interact('tap',3);run(3.62);
assert(!show.encounter);
show.interact('pet',4);run(4.12);assert(!show.encounter);
show.interact('hold',1);run(4.68);assert(!show.encounter);
show.interact('hold',0);run(4.8);
assert.equal(show.active.kind,'secret');
run(2*show.active.stage.length+show.active.duration,space);
assert(signal.some(s=>s>2));assert.equal(signal.at(-1),-1);
console.log('Three meeting types, no menu shortcuts, group return, hidden signal, party sound OK');
for(let i=0;i<5;i++)for(let kind of ['daily','tap','pet','hold']){
 show.start(kind,i);run(2);assert.equal(show.active.id,i);
 scene.traverseVisible(o=>{assert(o.matrixWorld.elements.every(isFinite))});
 show.cancel();
}
reset();run(100,space);console.log("all single gestures and free roaming OK");
const {television}=await import('../src/television.js');
const screenCalls=[],photos=[];
ctx.drawImage=o=>screenCalls.push(o);
globalThis.Image=class{constructor(){this.naturalWidth=100;this.naturalHeight=160;photos.push(this)}};
const scope={window:{}};
runInNewContext(readFileSync('content.js','utf8'),scope);
runInNewContext(readFileSync('photos/tv/offline.js','utf8'),scope);
const slides=scope.window.CONTENT.slides;
assert.equal(slides.length,92);
for(const file of slides)assert.equal(scope.window.CafeTV[file],'data:image/webp;base64,'+readFileSync(file).toString('base64'));
const tv=television(new T.Group(),slides);
assert(photos[0].src.startsWith('data:image/webp;base64,'));
photos[0].onload();tv.tick(1);photos[1].onload();
assert.equal(screenCalls.at(-1),photos[0]);
tv.signal(2,601);assert.equal(screenCalls.at(-1).width,640);
assert(!tv.tick(3600));tv.signal(-1,7000);
assert.equal(screenCalls.at(-1),photos[0]);assert(!tv.tick(8399));assert(tv.tick(8400));
assert.equal(screenCalls.at(-1),photos[1]);
tv.toggle();tv.signal(0,9000);tv.signal(-1,13600);
assert(tv.paused);assert.equal(screenCalls.at(-1),photos[1]);assert(!tv.tick(18000));console.log('TV signal, paused slide and 2s cadence OK');

const {controls}=await import('../src/mmm/controls.js');
const fake=()=>({append(){},setAttribute(){},style:{setProperty(){}}});
const buttons=[],camera0=new T.PerspectiveCamera(33,815/889,.048,100);
camera0.position.set(0,10,17);camera0.lookAt(0,1,0);camera0.updateMatrixWorld();
const canvas={after(){},style:{},getBoundingClientRect:()=>({width:815,height:889,top:0,left:0})};
const ctl=controls(canvas,show,{actions:fake(),add:fake,btn:(el,name)=>{buttons.push(name);return fake()},
 modal(){},camera:camera0,redraw(){}});
ctl.menu();assert.deepEqual(buttons,['五只一起庆祝','一起合影','隐藏彩蛋']);
ctl.home();assert.equal(buttons.at(-1),'MMMM互动');
function pointer(x,z){
 const p=new T.Vector3(x,.45,z).project(camera0);
 return {pointerId:1,clientX:815*(p.x+1)/2,clientY:889*(1-p.y)/2};
}
reset();
const start=pointer(...show.location(0)),dest=pointer(-2.34,2.69);
ctl.down(start,0);ctl.move(dest);assert(show.dragging);ctl.release(dest);
assert(!show.dragging&&!show.busy);assert(dist(show.location(0),[-2.34,2.69])<.001);
ctl.down(dest,0);ctl.move(start);ctl.release();assert(!show.dragging);
reset();
const evt={pointerId:1,clientX:53,clientY:70};
ctl.down(evt,0);ctl.release(evt);assert.equal(show.active.kind,'tap');
ctl.down(evt,0);ctl.move({...evt,clientX:75});ctl.release(evt);assert.equal(show.active.kind,'pet');
ctl.down(evt,0);ctl.tick(performance.now()+605);ctl.release(evt);assert.equal(show.active.kind,'hold');
show.cancel();
const tween=(a,b,t)=>({p:a.p.clone().lerp(b.p,t),c:a.c.clone().lerp(b.c,t)});
for(const kind of ['party','portrait','tap']){
 show.start(kind,kind==='tap'?3:undefined);ctl.home();
 run((show.active.stage?.length||0)+1.42);
 const ids=show.active.ids;
 for(const aspect of [390/844,684/889,1440/900]){
  const camera=new T.PerspectiveCamera(33,aspect,.048,100);
  const shot=ctl.frame({p:new T.Vector3(0,6,16),c:new T.Vector3(0,1,0)},camera,tween);
  camera.position.copy(shot.p);camera.lookAt(shot.c);camera.updateMatrixWorld();
  for(const i of ids){
   const head=kids[i].getObjectByName('Head').localToWorld(new T.Vector3(0,.624,0));
   const ndc=head.project(camera);
   assert(Math.abs(ndc.x)<.86&&Math.abs(ndc.y)<.75,kind+' framing');
  }
 }
 show.cancel();run(4.1);
}
console.log('Tap, rub, long press and desktop/portrait framing OK');
import {callToStage,routes} from '../src/mmm/paths.js';

let seed=7309;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
for(let trial=0;trial<45;trial++){
 const starts=routes.map(p=>p.route.at(-1).slice(1));
 for(let k=0;k<75;k++){
  const i=k%5,dest=[rnd()*13-6.5,rnd()*8-4];
  starts[i]=slide(starts[i],dest,starts.filter((_,j)=>i!==j));
  checkSpace(starts);
 }
 const route=callToStage(starts.map(([x,z])=>[x,z,0]));
 for(let k=0;k<=140;k++){
  const t=route.length*k/140;
  checkSpace(route.paths.map(p=>p.point(t)));
 }
}
assert(slide([0,2.69],[0,-2.4],[])[1]>1.94);
console.log('3375 drags and 45 custom stage formations clear');
const at=routes.map(o=>{
 const path=new T.CatmullRomCurve3(o.route.map(([,x,z])=>new T.Vector3(x,0,z)));
 return t=>{const i=o.route.findIndex(([n])=>t<=n);
 const p=path.getPoint(i===0?0:i===-1?1:((i-1)+(t-o.route[i-1][0])/(o.route[i][0]-o.route[i-1][0]))/(o.route.length-1));return [p.x,p.z]};
});
for(let i=0;i<5;i++)for(let j=0;j<i;j++){
 let low=10,result;
 for(let k=0;k<550;k++){
  const t=k/100,a=at[i](t),b=at[j](t),d=dist(a,b);
  if(d<low){low=d;result=[i,j,t,a.map(f=>+f.toFixed(2)),b.map(f=>+f.toFixed(2))]}
 }
 assert(low>.64,JSON.stringify(result));
}
console.log('Entry, staging, crossing paths and return lanes OK');
