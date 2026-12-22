import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { group, ball, accessories, treasures, V } from './props.js';
import { starWand } from './wand.js';
export const cast=[
 ['YEJUN','MEYMU','咩姆','#6998d2','捡到小星星','迟半拍的鞠躬','害羞地捧起脸','看看收藏'],
 ['NOAH','MOI','姆啊','#a687ca','坐着打瞌睡','咦，睡着了？','眯眼歪歪头','施展魔法'],
 ['BAMBY','MIIMU','咪姆','#e779a8','哼着歌散步','我最厉害！','害羞地蹦两下','等你夸夸'],
 ['EUNHO','MUHMO','姆莫','#d85664','偷吃草莓','跑过来抱抱','开心地摇尾巴','信号捣蛋鬼'],
 ['HAMIN','MEOWMI','咪啊咪','#514552','好奇地巡视','听见你啦','悄悄摇尾巴','哥哥来报到']
];
export async function loadCast(){
 const loader=new GLTFLoader();
 if(location.protocol==='file:'){
  await new Promise((ok,fail)=>{
   const script=document.createElement('script');script.onload=ok;script.onerror=fail;
   script.src='models/offline.js?v=28';document.head.append(script);
  });
  const data=window.Figures;delete window.Figures;
  return Promise.all(cast.map(([name])=>loader.parseAsync(Uint8Array.from(atob(data[name]),s=>s.charCodeAt(0)).buffer,'')));
 }
 return Promise.all(cast.map(([name])=>loader.loadAsync('models/'+name+'.glb?v=28')));
}
const X=V(1,0,0),Z=V(0,0,1),q=()=>new T.Quaternion();
const rot=(x,y,z)=>q().setFromEuler(new T.Euler(x,y,z,'YXZ'));
const put=(o,k)=>{o.visible=k>.001;if(o.visible)o.scale.setScalar(k)};

// Each strip of ink follows the same triangles as the head in its bind pose.
// The head is rigidly skinned, so we only need to project the vertices once.
function mouthPrints(level,source,i,tilt,chin,restInk,blush){
 const surface=new T.Mesh(source,new T.MeshBasicMaterial());
 surface.rotation.z=tilt;
 surface.position.set(1.576*Math.sin(tilt),1.576*(1-Math.cos(tilt)),0);
 surface.updateMatrixWorld();
 const ray=new T.Raycaster(V(),V(0,0,-1));
 const ink=new T.MeshBasicMaterial({color:0x42363d});
 function strip(parent,material,width,mid,height,lift=.003){
  const g=new T.PlaneGeometry(1,1,36,8),p=g.attributes.position;
  for(let j=0;j<p.count;j++){
   const u=Math.sin(p.getX(j)*Math.PI),x=u*width;
   const y=chin+mid(u)+2*p.getY(j)*height(u);
   ray.ray.origin.set(x,y,1);
   const hit=ray.intersectObject(surface,false)[0];
   p.setXYZ(j,x,y,hit.point.z+lift);
  }
  g.computeVertexNormals();
  parent.add(new T.Mesh(g,material));
 }
 const rest=group(level),open=group(level),happy=group(level),smile=group(level);
 const mouths=[rest,open,happy,smile];
 mouths.forEach((o,j)=>o.name='Mouth '+j);
 // A uniform stroke keeps the two end faces flat. Only dots and the
 // oval inside an open mouth narrow to zero at their left/right limits.
 const oval=h=>u=>h*Math.sqrt(Math.max(0,1-u*u));
 function wave(u){
  const x=Math.abs(u);
  return x<.6?.008+.013*Math.cos(Math.PI*x/.6):-.001-.004*Math.cos(Math.PI*(x-.6)/.4);
 }
 function frown(u){
  const x=Math.abs(u),tip=Math.max(0,(x-.74)/.26);
  // Turn the last part of each downward stroke level before the end cap.
  return .055*(1-Math.hypot(x-.13*tip*tip,.1));
 }
 if(i<2)strip(rest,restInk,.108,wave,()=>.019);
 else if(i===2)strip(rest,restInk,.034,()=>0,oval(.031));
 else strip(rest,restInk,.099,frown,()=>.019);
 strip(open,ink,.05,()=>-.006,oval(.051));
 strip(happy,ink,.081,u=>-.009+.022*u*u,u=>.052*Math.sqrt(1-.93*u*u));
 strip(happy,blush,.052,u=>-.021+.008*u*u,oval(.023),.0045);
 strip(smile,ink,.095,u=>wave(u)-.008*Math.cos(u*Math.PI),()=>.016);
 surface.material.dispose();
 return mouths;
}
// Keep the pad print on the curved head, separating only the mouth triangles.
// Its local frame is level even for MOI's tilted portrait pose.
function faceRig(model,i,head){
 const ink=model.getObjectByName('Face_•_Pad_print');
 const tilt=[0,.123,0,0,.007][i],chin=[1.243,1.225,1.168,1.205,1.145][i];
 const mount=group(head,0,.624,0);mount.rotation.z=-tilt;
 const level=group(mount,0,-1.576,0);
 const index=ink.geometry.index.array,pos=ink.geometry.attributes.position;
 const rest=[];
 for(let j=0;j<index.length;j+=3){
  const a=V().fromBufferAttribute(pos,index[j]);a.y-=1.576;a.applyAxisAngle(Z,tilt);a.y+=1.576;
  if(Math.abs(a.x)>=.16||a.y>=chin+.072)rest.push(index[j],index[j+1],index[j+2]);
 }
 ink.geometry.setIndex(rest);
 const blush=model.getObjectByName('Face_•_Pad_print_1').material;
 const mouths=mouthPrints(level,model.getObjectByName(cast[i][0]+'_•_Head').geometry,i,tilt,chin,ink.material,blush);
 const accessoriesList=accessories(level,i);
 const stains=group(level);
 ball(stains,0xffefd6,.099,1.192,.623,.058,.047,.027);
 ball(stains,0xffefd6,.15,1.184,.617,.032);
 const lids=[];
 model.traverse(o=>{if(o.morphTargetDictionary?.['Blink.R']!==undefined)lids.push(o)});
 return (a,t)=>{
  const b=a.greeting?0:Math.max(a.shut,Math.max(0,1-Math.abs(((t+i*.613)%(3.72+.133*i))-1.5)/.113));
  if(a.greeting!=='Blink')for(const m of lids){
   m.morphTargetInfluences[m.morphTargetDictionary['Blink.L']]=Math.max(a.wink,b);
   m.morphTargetInfluences[m.morphTargetDictionary['Blink.R']]=b;
  }
  mouths.forEach((o,k)=>o.visible=a.mouth===k);
  put(stains,a.cream);
  accessoriesList.forEach((o,k)=>put(o,k===a.trinket?a.size:0));
 };
}
function aim(bone,child,goal,factor){
 const dir=child.position.clone().applyQuaternion(bone.quaternion).normalize();
 const delta=q().setFromUnitVectors(dir,goal.normalize());
 bone.quaternion.premultiply(q().slerp(delta,factor));
}
function armPose(root,s,pose){
 if(!pose)return;
 const [weight,x,y,z,fx,fy,fz]=pose;
 if(weight<.001)return;
 const suffix=s>0?'L':'R',arm=root['Arm'+suffix],elbow=root['Forearm'+suffix],hand=root['Hand'+suffix];
 aim(arm,elbow,V(s*x,y,z),weight);
 aim(elbow,hand,V(s*fx,fy,fz).applyQuaternion(arm.quaternion.clone().invert()),weight);
}
export function actor(scene,gltf,i){
 const anchor=group(scene),body=group(anchor),model=gltf.scene;body.add(model);
 const bones={},cache=[];
 model.traverse(o=>{
  if(o.isBone){bones[o.name]=o;cache.push([o,o.position.clone(),o.quaternion.clone()])}
  if(o.isSkinnedMesh)o.frustumCulled=false;
 });
 const mixer=new T.AnimationMixer(model),clips={};
 for(const clip of gltf.animations){
  const action=clips[clip.name]=mixer.clipAction(clip);
  action.play();action.paused=true;action.setEffectiveWeight(0);
 }
 const face=faceRig(model,i,bones.Head);
 const torso=model.getObjectByName(cast[i][0]+'_•_Body_•_Feet');
 const tail=model.getObjectByName(cast[i][0]+'_•_Tail');
 const hand=group(bones.GripL),wand=starWand();hand.add(wand);const loot=treasures(hand);
 const up=V(0,.624,0);
 function render(a,t){
  anchor.position.set(a.x,0,a.z);anchor.rotation.y=a.turn;
  body.position.y=a.y;body.rotation.z=a.lean;
  body.scale.set(1-a.squash*.32,1+a.squash,1-a.squash*.32);
  // Restore sampled channels first. AnimationMixer skips writes on still frames.
  for(const [bone,p,r] of cache){bone.position.copy(p);bone.quaternion.copy(r)}
  for(const c of Object.values(clips))c.setEffectiveWeight(0);
  const move=Math.min(1,a.walk);
  const rest=(i===0||i===1||i===4)?(1-move)*a.portrait:0;
  if(a.greeting){
   // Sample the café's original entrance and idle clips on the updated skin.
   const key=a.greeting,clip=clips[key];
   clips.Stand.setEffectiveWeight(Math.max(0,1-move-(key==='Blink'?0:a.weight)));
   if(a.weight>0){
    clip.time=T.MathUtils.clamp(t,0,clip.getClip().duration);
    clip.setEffectiveWeight(a.weight);
   }
  }else{
   clips.Blink.time=0;clips.Blink.setEffectiveWeight(rest);
   clips.Stand.setEffectiveWeight(1-move-rest);
  }
  clips.Walk.time=a.step%1;clips.Walk.setEffectiveWeight(move);
  mixer.update(0);
  for(const [bone,p,r] of cache){p.copy(bone.position);r.copy(bone.quaternion)}
  bones.Torso.quaternion.premultiply(rot(a.bend,a.twist,a.roll));
  const offset=up.clone().applyQuaternion(bones.Head.quaternion);
  // MOI already has a 7° cant sculpted into the portrait. Keep a little
  // of it, and ease it out with the same blend as the level walk pose.
  const tilt=a.greeting?0:i===1?.095*rest+.3*a.tilt:a.tilt;
  bones.Head.quaternion.premultiply(rot(a.nod,a.look,tilt));
  bones.Head.position.add(offset).sub(up.clone().applyQuaternion(bones.Head.quaternion));
  if(i===1)torso.morphTargetInfluences[torso.morphTargetDictionary.Seated]=a.sit;
  for(const s of [-1,1]){
   const thigh=bones[s>0?'ThighL':'ThighR'];
   thigh.quaternion.premultiply(q().setFromAxisAngle(X,-(s>0?a.legL:a.legR)));
   thigh.position.y+=s>0?a.liftL:a.liftR;
   armPose(bones,s,s>0?a.left:a.right);
  }
  tail.position.set(.095*a.wag,.019*Math.abs(a.wag),.02*a.wag*a.wag);
  if(a.wand>0||a.loot>0){
   hand.quaternion.identity();
   for(let o=bones.GripL;o&&o!==model;o=o.parent)hand.quaternion.premultiply(o.quaternion);
   hand.quaternion.invert();
   hand.rotateZ(a.wandAngle);
  }
  put(wand,a.wand);loot.forEach((o,k)=>put(o,k===a.item?a.loot:0));
  face(a,t);
 }
 return {anchor,render,bones,model};
}
