import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const group=(parent,x=0,y=0,z=0)=>{const o=new T.Group();parent?.add(o);o.position.set(x,y,z);return o};
export const V=(...args)=>new T.Vector3(...args);
const mats=new Map();
export function mesh(parent,geo,c,x=0,y=0,z=0){
 if(!c.isMaterial&&!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.37}));
 const o=new T.Mesh(geo,c.isMaterial?c:mats.get(c));
 parent.add(o);o.position.set(x,y,z);return o;
}
const unit=new T.SphereGeometry(1,24,16);
export function ball(p,c,x,y,z,a,b=a,d=a){
 const o=mesh(p,unit,c,x,y,z);o.scale.set(a,b,d);return o;
}
export function drum(p,c,r,h,x,y,z,r2=r){
 return mesh(p,new T.CylinderGeometry(r,r2,h,56),c,x,y,z);
}
function box(p,c,x,y,z,w,h,d,r=.04){
 return mesh(p,new RoundedBoxGeometry(w,h,d,3,r),c,x,y,z);
}
export function line(p,c,w,points){
 const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)));
 return mesh(p,new T.TubeGeometry(curve,20,w,8,false),c);
}
function loop(p,c,r,d,x,y,z){
 return mesh(p,new T.TorusGeometry(r,d,10,48),c,x,y,z);
}
const cream=0xffefcf,rose=0xdd486d,gold=0xffbf48,red=0xe82049;
export function berry(p){
 const g=group(p);
 const geom=unit.clone(),a=geom.attributes.position;
 for(let i=0;i<a.count;i++){const f=.202*(1+a.getY(i)*.34);a.setXYZ(i,a.getX(i)*f,a.getY(i)*.27,a.getZ(i)*f)}
 geom.computeVertexNormals();mesh(g,geom,red);
 for(let k=0;k<6;k++){
  const leaf=group(g,0,.245,0);leaf.rotation.y=k*Math.PI/3;ball(leaf,0x72944a,.067,0,0,.118,.023,.036).rotation.z=-.3;
 }
 for(let j=-1;j<2;j++)for(let k=0;k<9;k++){
  const a=(k+.5*j)*Math.PI*2/9,r=.204*(1+.148*j)*Math.sqrt(1-.19*j*j);
  ball(g,cream,Math.sin(a)*r,.118*j,Math.cos(a)*r,.012,.019,.012);
 }
 return g;
}
let tubeMaterial;
function lipBalm(p){
 const balm=group(p,.012,-.004,.006);
 balm.name='Lip Repair Original';
 balm.rotation.set(.21,.24,-.14,'YXZ');
 if(!tubeMaterial){
  tubeMaterial=new T.MeshStandardMaterial({roughness:.26,color:0x123cb7});
  if(typeof document!=='undefined'){
   const c=document.createElement('canvas');c.width=768;c.height=512;
   const ctx=c.getContext('2d');
   ctx.fillStyle='#123cb7';ctx.fillRect(0,0,c.width,c.height);
   ctx.translate(384,256);ctx.rotate(-Math.PI/2);
   ctx.fillStyle='#fff';ctx.textAlign='center';
   ctx.font='bold 106px Arial';ctx.fillText('Vaseline',0,12,441);
   ctx.font='bold 32px Arial';ctx.fillText('L I P  R E P A I R',-74,61,235);
   ctx.font='italic 38px Georgia';ctx.fillText('Original',125,61,146);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
   tubeMaterial.map=map;tubeMaterial.color.set(0xffffff);
  }
 }
 // The print wraps around the tube. The seam sits behind the hand.
 const tube=drum(balm,tubeMaterial,.077,.333,0,.08,0);
 tube.rotation.y=Math.PI;
 const cap=new T.MeshStandardMaterial({color:0xfffefa,roughness:.31});
 function rim(color,section){
  mesh(balm,new T.LatheGeometry(section.map(p=>new T.Vector2(...p)),56),color);
 }
 rim(0x123cb7,[[.077,.246],[.076,.25],[.071,.254],[0,.254]]);
 rim(cap,[[0,-.202],[.068,-.202],[.075,-.2],[.078,-.195],[.078,-.093],[.076,-.089],[0,-.089]]);
 drum(balm,0x183372,.075,.006,0,-.088,0);
 return balm;
}
export function treasures(p){
 const balm=lipBalm(p);
 const gem=group(p);mesh(gem,new T.OctahedronGeometry(.15),0x78cfff);
 loop(gem,gold,.158,.013,0,0,0).rotation.x=.42;
 return [balm,gem];
}
// A continuous, hollow band. Its lower edge follows the dome of the
// forehead, and the five peaks rise out of the band without exposed bases.
function littleCrown(p){
 const crown=group(p,0,2.1845,.17);
 crown.name='Crown';
 crown.rotation.x=.213;
 const positions=[],indices=[],steps=100;
 for(let j=0;j<steps;j++){
  const theta=2*Math.PI*j/steps,x=Math.sin(theta),z=Math.cos(theta);
  const bottom=-.019-.013*z*z+.003*z;
  const crest=.088+.137*(.5+.5*Math.cos(5*theta));
  // Rounded rolled hem, flared wall, then the lip and inner wall.
  const profile=[
   [.172,bottom],[.183,bottom+.002],[.19,bottom+.009],[.19,bottom+.018],
   [.184,bottom+.025],[.186,.057],[.206,crest-.008],[.204,crest],
   [.197,crest+.003],[.19,crest],[.188,crest-.008],[.17,.057],[.166,bottom+.006]
  ];
  const n=profile.length;
  profile.forEach(([r,y],k)=>{
   positions.push(x*r,y,z*r);
   const a=j*n+k,b=j*n+(k+1)%n,c=(j+1)%steps*n+k,d=(j+1)%steps*n+(k+1)%n;
   indices.push(a,c,b,b,c,d);
  });
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);
 g.computeVertexNormals();
 mesh(crown,g,gold);
 for(let k=0;k<5;k++){
  const angle=k*2*Math.PI/5;
  ball(crown,cream,.197*Math.sin(angle),.238,.197*Math.cos(angle),.03);
 }
 ball(crown,0xffdf91,0,.052,.189,.051,.054,.016);
 ball(crown,rose,0,.052,.201,.041,.044,.022);
 return crown;
}
export function accessories(p,i){
 // Pop the ribbon from its point of contact, keeping the knot above the skin.
 const clip=group(p,-.095,2.067,.396),bow=group(clip,0,.056,.056);
 const crown=littleCrown(p),specs=group(p,0,[1.434,1.426,1.359,1.402,1.345][i],.664),hat=group(p,0,2.145,0);
 clip.name='Ribbon';specs.name='Glasses';hat.name='Party hat';
 bow.rotation.set(-.73,-.1,.07,'YXZ');
 for(const s of [-1,1]){
  const loopShape=unit.clone(),pos=loopShape.attributes.position;
  for(let j=0;j<pos.count;j++){
   const u=pos.getX(j),t=1+.39*s*u;
   pos.setXYZ(j,u*.157,pos.getY(j)*t*.112,pos.getZ(j)*t*.073);
  }
  loopShape.computeVertexNormals();
  mesh(bow,loopShape,rose,s*.159,.026,0).rotation.z=s*.21;
  line(bow,rose,.031,[[0,0,0],[s*.069,-.084,-.018],[s*.124,-.158,-.044]]);
  loop(specs,0x6d4150,.246,.018,s*.346,0,0).rotation.y=s*.19;
  line(specs,0x6d4150,.015,[[s*.57,.04,-.04],[s*.682,.05,-.2],[s*.765,.06,-.48]]);
 }
 line(specs,0x6d4150,.014,[[-.1,0,0],[0,.042,.024],[.1,0,0]]);
 ball(bow,0xfa7d9e,0,0,.018,.083,.082,.094);
 drum(hat,rose,.008,.486,0,.222,0,.233);
 for(let k=0;k<3;k++)drum(hat,cream,.19-k*.062,.049,0,.077+.129*k,0,.215-k*.062);
 ball(hat,gold,0,.49,0,.071);
 return [clip,crown,specs,hat];
}
