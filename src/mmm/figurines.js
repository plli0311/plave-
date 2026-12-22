import * as T from 'three';
import {box,cream,gold,rose,shade} from '../model.js';
import {cast} from './actor.js';
import {pose,ensemble} from './motion.js';

// Take a single, independent 3D impression of the posed mesh. Cluster nearby
// vertices per surface so the tiny display doesn't cost five extra live rigs.
function miniature(puppet){
 const xyz=[],rgb=[],indices=[],counts=[],v=new T.Vector3();
 // SkinnedMesh updates its inverse bind matrix in updateMatrixWorld.
 puppet.anchor.parent.updateWorldMatrix(true,false);
 puppet.anchor.updateMatrixWorld(true);
 const local=puppet.anchor.parent.matrixWorld.clone().invert();
 puppet.model.traverseVisible(m=>{
  if(!m.isMesh)return;
  const g=m.geometry,transform=new T.Matrix4().multiplyMatrices(local,m.matrixWorld);
  const cells=new Map(),remap=[];
  // Preserve the thin facial prints and the mouth inside the smile.
  const detail=m.name.includes('Head')?21:m.name.includes('Face')||!m.name?90:14;
  for(let k=0;k<g.attributes.position.count;k++){
   m.getVertexPosition(k,v).applyMatrix4(transform);
   const key=Math.round(v.x*detail)*1048576+Math.round(v.y*detail)*1024+Math.round(v.z*detail);
   let n=cells.get(key);
   if(n===undefined){
    n=counts.length;cells.set(key,n);counts.push(0);
    xyz.push(0,0,0);m.material.color.toArray(rgb,n*3);
   }
   counts[n]++;remap.push(n);
   xyz[n*3]+=v.x;xyz[n*3+1]+=v.y;xyz[n*3+2]+=v.z;
  }
  const idx=g.index?.array;
  for(let k=0;k<(idx?.length??remap.length);k+=3){
   const a=remap[idx?idx[k]:k],b=remap[idx?idx[k+1]:k+1],c=remap[idx?idx[k+2]:k+2];
   if(a!==b&&b!==c&&c!==a)indices.push(a,b,c);
  }
 });
 for(let k=0;k<xyz.length;k++)xyz[k]/=counts[Math.floor(k/3)];
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 shape.setIndex(indices);shape.computeVertexNormals();shape.computeBoundingBox();
 return shape;
}

const porcelain=new T.MeshStandardMaterial({vertexColors:true,roughness:.43});
export function addFigurine(stand,puppet,i){
 if(i===0){
  box(stand,rose,0,.008,0,.951,.016,.208,.008);
  box(stand,gold,0,.016,0,.964,.008,.217,.004);
  box(stand,cream,0,.023,0,.961,.012,.214,.006);
 }
 const t=[2,4,2,4,4][i],p=pose(i,t);
 ensemble(p,i,'portrait',t,{},()=>{});
 p.lean*=.55;p.tilt*=.68;
 p.turn=(2-i)*.087;p.nod-=.06;
 puppet.render(p,t);
 const shape=miniature(puppet),toy=new T.Mesh(shape,porcelain);
 const x=(i-2)*.186,z=.012-Math.abs(i-2)*.01;
 toy.name=cast[i][1]+' · miniature';
 toy.scale.setScalar(.099);
 const bounds=shape.boundingBox,center=bounds.getCenter(new T.Vector3());
 toy.position.set(x-center.x*toy.scale.x,.029-bounds.min.y*toy.scale.y,z);
 toy.receiveShadow=true;
 stand.add(toy);
 shade(stand,x,.021,z,.21,.14);
}
