import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const {sin,cos,PI}=Math, TAU=PI*2;
export const cream='#fff1dc',vanilla='#fffcf0',rose='#d5798c',pink='#f5b7c7',milk='#ffdae0',choc='#562f2b',dark='#3a2020',red='#a52b42',wood='#935648',tan='#c88c67',leaf='#627c58';
export const colors=['#69a8df','#ab80d7','#ee89b8','#e8505b','#484054'];
const cache=new Map(),geo=new Map();
export function mat(c,opt={}){return new T.MeshStandardMaterial({color:c,roughness:.71,...opt})}
export const gold=mat('#e1aa64',{roughness:.25,metalness:.37}),berry=mat('#dc2345',{roughness:.25}),lit=mat('#fff4c9',{emissive:'#ffe5ac',emissiveIntensity:.96});
export function material(c){if(c.isMaterial)return c;if(!cache.has(c))cache.set(c,mat(c));return cache.get(c)}
export function group(p,x=0,y=0,z=0,ry=0){let g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g}
export function mesh(p,g,c,x=0,y=0,z=0){const m=new T.Mesh(g,material(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=!m.material.transparent;p.add(m);return m}
function geometry(key,fn){if(!geo.has(key))geo.set(key,fn());return geo.get(key)}
export function box(p,c,x,y,z,w,h,d,r=0){
 let m=mesh(p,r?geometry([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)):geometry('b',()=>new T.BoxGeometry()),c,x,y,z);if(!r)m.scale.set(w,h,d);return m}
export function ball(p,c,x,y,z,w,h=w,d=w,n=12){const m=mesh(p,geometry('s'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.65))),c,x,y,z);m.scale.set(w,h,d);return m}
export function cyl(p,c,x,y,z,r,h,r2=r,n=32){const m=mesh(p,geometry('c'+[n,r2/r],()=>new T.CylinderGeometry(1,r2/r,1,n)),c,x,y,z);m.scale.set(r,h,r);return m}
export function tor(p,c,x,y,z,r,th,vertical=false,n=40){const m=mesh(p,geometry('t'+[n,th/r],()=>new T.TorusGeometry(1,th/r,7,n)),c,x,y,z);m.scale.setScalar(r);if(!vertical)m.rotation.x=PI/2;return m}
export function pipe(p,c,pts,r=.02,steps=18){
 const v=pts.map(q=>new T.Vector3(...q));let path=v.length==2?new T.LineCurve3(...v):new T.CatmullRomCurve3(v);
 return mesh(p,new T.TubeGeometry(path,v.length==2?1:steps,r,7,false),c)}
export function ring(n,r,f,start=0){for(let i=0;i<n;i++){let a=start+i*TAU/n;f(sin(a)*r,cos(a)*r,a,i)}}
export function frame(p,c,x,y,z,w,h,b=.04,d=.045){for(const s of [-1,1]){box(p,c,x+s*(w-b)/2,y,z,b,h,d,.009);box(p,c,x,y+s*(h-b)/2,z,w,b,d,.009)}}
export function panel(p,c,x,y,z,w,h,trim=cream){box(p,c,x,y,z,w,h,.09,.028);frame(p,trim,x,y,z+.065,w-.14,h-.14,.027);frame(p,c,x,y,z+.055,w-.21,h-.21,.042)}
export function paint(w,h,draw,unlit=false){
 const el=document.createElement('canvas');el.width=w;el.height=h;const g=el.getContext('2d');draw(g,w,h);
 const t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 const opt={map:t,side:T.DoubleSide,transparent:true,depthWrite:false};
 return unlit?new T.MeshBasicMaterial(opt):new T.MeshStandardMaterial({...opt,roughness:.88})}
export function plane(p,c,x,y,z,w,h,floor=false){let m=mesh(p,geometry('plane',()=>new T.PlaneGeometry()),c,x,y,z);m.scale.set(w,h,1);if(floor)m.rotation.x=-PI/2;return m}
export function opaque(m){m.transparent=false;m.depthWrite=true;return m}
let shadow=paint(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#4b1b1a88');a.addColorStop(.55,'#57211e48');a.addColorStop(1,'#6b302900');g.fillStyle=a;g.fillRect(0,0,128,128)},true)
export function shade(p,x,y,z,w,d){let m=plane(p,shadow,x,y+.009,z,w,d,true);m.renderOrder=1;return m}
export const halo=paint(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fff1bccc');a.addColorStop(.35,'#ffd18c48');a.addColorStop(1,'#ffc78900');g.fillStyle=a;g.fillRect(0,0,128,128)},true);
halo.blending=T.AdditiveBlending;
export function text(g,t,x,y,font,col,max=9999){
 g.fillStyle=col;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,max)}
export const script=s=>'bold '+s+'px "Edwardian Script ITC","Sofia",cursive', serif=s=>s+'px "Bodoni MT",Georgia,serif', italic=s=>'italic '+s+'px Cormorant,Georgia,serif';
export function label(p,t,x,y,z,w,h,c=choc,font=serif,floor=false){
 let pixels=Math.round(192*w/h);const a=paint(Math.min(2048,pixels),192,(g,W,H)=>text(g,t,W/2,99,font(151),c,W*.96),true);
 return plane(p,a,x,y,z,w,h,floor)}
export function bow(p,x,y,z,k,c=red){
 let a=group(p,x,y,z);a.scale.setScalar(k);
 for(const s of [-1,1]){
 const loop=ball(a,c,s*.25,.068,0,.262,.131,.084,18);loop.rotation.z=s*.37;
 const fold=ball(a,'#743239',s*.252,.062,.079,.165,.034,.017);fold.rotation.z=s*.37;
 pipe(a,c,[[0,0,0],[.18*s,.15,.03],[.44*s,.19,.015],[.46*s,.07,.015],[.28*s,-.025,.06],[0,0,.065]],.032);
 let points=[[.035*s,0,.01],[.17*s,-.23,.025],[.185*s,-.44,.075],[.32*s,-.55,.089]];
 let ribbon=pipe(a,c,points,.076);ribbon.scale.z=.43;
 pipe(a,c,points.map(([x,y,z])=>[x,y,z+.03]),.02).scale.z=.45;
 }
 box(a,c,0,0,.064,.203,.19,.174,.05);return a}
export function lamp(p,x,y,z){
 cyl(p,gold,x,y,z,.112,.11).rotation.x=PI/2;
 pipe(p,gold,[[x,y,z],[x,y,z+.28],[x,y+.16,z+.34]],.029);
 cyl(p,choc,x,y+.152,z+.34,.127,.07,.082);
 ball(p,lit,x,y+.34,z+.34,.181,.206,.181,20);
 tor(p,gold,x,y+.186,z+.34,.113,.019);
 plane(p,halo,x,y+.36,z+.54,1.23,1.23).renderOrder=8}
export function rosePot(p,x,y,z,k=1){
 const a=group(p,x,y,z);a.scale.setScalar(k);shade(a,0,0,0,.85,.59);
 cyl(a,cream,0,.208,0,.27,.39,.18);tor(a,gold,0,.37,0,.266,.021);tor(a,cream,0,.06,0,.193,.029);
 ring(11,.256,(xx,zz,A,i)=>{
   const yy=.44+.06*cos(i*7);let l=ball(a,i%2?leaf:'#929c66',xx,yy,zz,.091,.18,.075,9);l.rotation.order='YXZ';l.rotation.y=A;l.rotation.x=1.03;
 });
 ring(8,.228,(xx,zz,A,i)=>{
   let b=group(a,xx,.579+.06*sin(7*i),zz,A);b.rotation.x=1.1;flower(b,i%3);});
 let b=group(a,0,.737,0);b.rotation.x=.42;flower(b,1);
 function flower(b,i){const c=[cream,'#ed7996','#ffc7d0'][i];ring(5,.069,(x,z,a)=>{let petal=ball(b,c,x,0,z,.081,.103,.061,8);petal.rotation.order='YXZ';petal.rotation.y=a;petal.rotation.x=.6});ball(b,i===1?red:rose,0,.042,0,.081)}
 bow(a,0,.27,.263,.38,rose);return a}

// Bake static meshes by material for low draw-call counts, leaving doors and other moving parts separate.
export function bake(root){
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert(),batches=new Map();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const key=o.material.uuid+'-'+o.renderOrder+'-'+o.castShadow;
  if(!batches.has(key))batches.set(key,{m:o.material,order:o.renderOrder,c:o.castShadow,arr:[]});
  const gg=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  if(!o.material.map) gg.deleteAttribute("uv");gg.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
  batches.get(key).arr.push(gg);
 });root.clear();
 batches.forEach(({m,order,c,arr})=>{
   const o=mesh(root,mergeGeometries(arr),m);o.renderOrder=order;o.castShadow=o.receiveShadow=c;
   arr.forEach(g=>g.dispose());
 });return root}


