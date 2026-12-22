import * as T from 'three';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {runInThisContext} from 'node:vm';
const ctx=new Proxy({measureText:()=>({width:200}),getImageData:(x,y,w,h)=>({data:new Uint8Array(w*h*4)})},{get:(o,k)=>k in o?o[k]:k==='canvas'?{width:1200,height:750}:()=>ctx});
globalThis.document={createElement:()=>({style:{},getContext:()=>ctx}),head:{append(s){runInThisContext(readFileSync(s.src.split('?')[0],'utf8'));s.onload()}}};
globalThis.window={};globalThis.location={protocol:'file:'};
const {welcomeParty}=await import('../src/visitors.js');
const scene=new T.Scene();

globalThis.Path2D=class {constructor(){return ctx}};
globalThis.Image=class {};
const {roomScene}=await import('../src/room.js');
const {turntable}=await import('../src/turntable.js');
const {anchor}=await import('../src/layout.js');
const {baristaStation}=await import('../src/barista.js');
const {observer,sightLines}=await import('../src/mmm/observe.js');
const gallery=roomScene(scene,['a','b']),deck=turntable(scene);
const counter=anchor(scene,'bar'),candle=anchor(scene,'cake');
const lines=sightLines(gallery.parts,gallery.postbox,deck.machine,counter,candle);
const elements=[],receipts=[];
let data;
globalThis.localStorage={getItem:()=>data,setItem:(key,v)=>data=v};
function add(p,tag,cls,textContent){
 const e={tag,cls,textContent,setAttribute(k,v){this[k]=v},style:{setProperty(){}},classList:{toggle(){}},insertAdjacentHTML(){},isConnected:true};elements.push(e);return e
}
function btn(p,title,click,cls){return Object.assign(add(p,'button',cls,title),{click})}
const helpers={add,btn,modal:(...a)=>receipts.push(a),refresh(){},pop:{close(){}},paper:{}};
const bar=baristaStation(counter,false,helpers);
const anim=await welcomeParty(scene,false,{tv:gallery.tv,change(){},cast:bar.load,toys:gallery.toys}),show=anim.show;
const cam=new T.PerspectiveCamera(33,1,.048,100);
let tm=0;
function step(view){
 anim(tm+=50,view,null,false);
 if(view==='bar')bar.tick(tm,false);
 scene.updateMatrixWorld(true);
}
step('room');bar.transition(true);bar.fade(1);bar.mount({});
const stand=gallery.toys,models=stand.children.filter(m=>m.material.vertexColors);
assert.equal(models.length,5);
const footprint=new T.Box3().setFromObject(stand).getSize(new T.Vector3());
assert(footprint.x<.99&&footprint.x>.94&&footprint.y<.28&&footprint.y>.24);
assert.equal(stand.parent,gallery.parts.bar);
let edge=-.48;
for(const m of models){
 const box=new T.Box3().setFromObject(m).translate(stand.position.clone().negate());
 assert(!m.isSkinnedMesh&&m.geometry.attributes.color);
 assert(box.min.x>edge&&box.max.x<.48&&box.min.z>-.105&&box.max.z<.105);
 assert(Math.abs(box.min.y-.029)<.0001);edge=box.max.x;
}
console.log('Five static portrait toys on the machine, size, gaps and foot contact OK');
const names=elements.filter(e=>e.cls==='bar-name'),order=elements.find(e=>e.cls==='primary');
assert.equal(names.length,5);
const staff=counter.children[5],jug=counter.children[6],stream=counter.children[7];
for(let i=0;i<5;i++){
 names[i].click();step('bar');order.click();
 assert(order.disabled);
 const cup=counter.children[i];
 for(let j=0;j<=94;j++){
  step('bar');
  if(stream.visible){
   const lip=new T.Vector3(0,.5,0).applyMatrix4(stream.matrix);
   const end=new T.Vector3(0,-.5,0).applyMatrix4(stream.matrix);
   assert(lip.y>end.y&&Math.hypot(end.x-cup.position.x,end.z-cup.position.z)<.18);
  }
  assert(cup.visible);
  if(j%8===0)counter.traverseVisible(o=>assert(o.matrixWorld.elements.every(isFinite)));
 }
 assert(!order.disabled);assert(cup.children[2].visible&&!stream.visible&&!jug.visible);
 order.click();step('bar');assert(cup.children[2].visible);
 assert.equal(receipts.length,i+1);assert.equal(JSON.parse(data).length,i+1);
 const figure=staff.children[i],glb=figure.children[0].children[0].children[0];
 const bounds=new T.Box3().setFromObject(glb,true);

 for(const aspect of [390/844,815/889,16/9]){
  cam.aspect=aspect;cam.updateProjectionMatrix();
  const d=Math.max(2.3,1.91/aspect)*.5/Math.tan(33*Math.PI/360);
  const center=new T.Vector3(-2.836,1.34,-1.048);
  cam.position.set(Math.sin(.455)*Math.cos(.265),Math.sin(.265),Math.cos(.455)*Math.cos(.265)).multiplyScalar(d).add(center);
  cam.lookAt(center);cam.updateMatrixWorld();
  const p=bounds.getCenter(new T.Vector3()).project(cam);
  assert(Math.abs(p.x)<.35&&Math.abs(p.y)<.65);
  const plate=cup.getWorldPosition(new T.Vector3()).project(cam);
  assert(Math.abs(plate.x)<.35&&plate.y>-.54);
  assert(bar.hit(new T.Ray(cam.position.clone(),bounds.getCenter(new T.Vector3()).sub(cam.position).normalize())));
 }
}
bar.press();for(let j=0;j<95;j++)step('bar');
order.click();assert.equal(JSON.parse(data).length,5);
bar.press();step('bar');bar.transition(false);bar.fade(0);step('room');
assert(!staff.visible&&counter.children[4].visible);
console.log('orders, totals, leaving mid-order OK');
const defaults=()=>({center:new T.Vector3(0,1.592,.154),r:27,t:.412,a:-.034});
const watch=observer(cam,show,defaults,{add,btn,changed(){},reduced:false});
for(const aspect of [390/844,815/889,16/9]){
 cam.aspect=aspect;cam.updateProjectionMatrix();
 for(let i=0;i<5;i++){
  watch.reset(true);watch.track(i);
  for(let k=0;k<90;k++){
   step('room');
   watch.tick(tm);watch.rotate(800*(2*Math.PI/5.1)/90,0,800,900);
   const s=watch.shot();
   lines.update(s,true,true);
   anim.clearView(i,s.p);
   cam.position.copy(s.p);cam.lookAt(s.c);cam.updateMatrixWorld();
   const target=show.position(i);target.y+=.51;
   if(k>=18){
    const ndc=target.clone().project(cam);
    assert(Math.abs(ndc.x)<.29&&Math.abs(ndc.y)<.33,'Lost the walking character');
   }
  }
  watch.zoom(.001);for(let j=0;j<18;j++)watch.tick(tm+=50);
  assert(watch.shot().p.distanceTo(watch.shot().c)<1.7);
  watch.zoom(300);assert.equal(watch.id,-1);
 }
}
watch.reset();assert(!watch.changed);watch.pan(10,10,889);assert(watch.changed);
console.log('All 15 close-ups, 360 degree tracking and zoom/reset OK');

let fail=0,total=0;
const locs=[[-3.02,2.19],[3.11,2.27],[1.24,2.56],[-2.12,.33],[2.05,.11],[0,-1.55],[4.44,1.48],[3.4,-1.18],[-4.36,.36],[0,2.04],[2.1,1.69],[-2.87,.04]];
for(const [x,z] of locs){
 const c=new T.Vector3(x,.51,z);
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,el=.22,d=4.64;
  const p=c.clone().add(new T.Vector3(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el)).multiplyScalar(d));
  lines.update({p,c},true,true);
  const others=[];
  for(const [key,group] of Object.entries({...gallery.parts,player:deck.machine,mail:gallery.postbox}))group.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent){o.userData.part=key;others.push(o)}});
  for(const h of [.22,.68]){
   const q=new T.Vector3(x,h,z).sub(p);
   const hit=new T.Raycaster(p,q.clone().normalize(),.048,q.length()-.215).intersectObjects(others,false)[0];total++;
   if(hit&&fail++<14)console.log(hit.object.userData.part,x,z,i,h)
  }
 }
}
assert.equal(fail,0);console.log(total,'clear camera rays');
