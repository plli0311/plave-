import * as T from 'three';
import {group,ball,box,cyl,tor,mesh,pipe,ring,shade,bake,label,material,
 cream,vanilla,choc,berry,gold,rose,milk,serif} from './model.js';
import {dollop,strawberry} from './patisserie.js';

export const recipes=[
 ['星星海盐牛乳','#a6d4ef','#bde5fa','咩姆挑出了最亮的那颗星。','这是我今天捡到的第 5 颗星星。最亮的这颗，送给噗哩。'],
 ['月光玫瑰茶','#c0a6e3','#da826c','姆啊偷偷念了一句咒语。','嘘，这是刚从魔法书里学来的。今晚的好梦也一起装进杯子里啦。'],
 ['像素心草莓牛乳','#f9a9c3','#f888a3','咪姆给你加了一颗像素心。','今天也一起去冒险吧！如果累了，就用这颗爱心补满体力。'],
 ['初雪樱桃可可','#e27679','#834735','姆莫把奶油堆成了雪山。','我已经等了 364 天啦！趁雪还没化，一起过个小小的圣诞节吧。'],
 ['12.32 黑糖拿铁','#675668','#c48c62','咪啊咪画好了最后一颗糖。','12 月 32 日，11 点 01 分。是我先到的哦！哥哥给你留了靠窗的位置。']
];
function biscuit(parent,points,color,depth=.022){
 const path=new T.Shape(points.map(p=>new T.Vector2(...p)));path.closePath();
 return mesh(parent,new T.ExtrudeGeometry(path,{depth,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2}),color);
}
function garnish(parent,i){
 const p=group(parent,0,.313,0);
 if(i===0){
  dollop(p,-.035,-.007,.008,.111,vanilla);
  const star=biscuit(p,Array.from({length:10},(_,n)=>{
   const r=n%2?.039:.078;return [r*Math.sin(n*Math.PI/5),r*Math.cos(n*Math.PI/5)];
  }),'#f6b246');
  star.position.set(.056,.121,.07);star.rotation.set(-.25,.22,-.18);
  ring(6,.143,(x,z,a,k)=>ball(p,k%2?'#6993de':cream,x,.019,z,.025));
 }else if(i===1){
  for(let j=0;j<3;j++)ring(7,.085-j*.028,(x,z,a)=>{
   const petal=ball(p,[milk,'#ed7995','#d1416b'][j],x,.015+j*.023,z,.049,.03,.027);
   petal.rotation.set(-.65,a+j*.38,0,'YXZ');
  },j*.38);
  ball(p,'#dc4673',0,.075,0,.022);
  for(const s of [-1,1])ball(p,'#93aa74',s*.12,.011,0,.046,.012,.024).rotation.y=s*.68;
  pipe(p,cream,[[-.13,0,.01],[-.21,.044,.10],[-.219,-.077,.146]],.004);
  box(p,'#a082b9',-.22,-.11,.147,.087,.076,.014,.009).rotation.z=-.21;
  label(p,'✧',-.22,-.11,.159,.055,.05,vanilla,serif);
 }else if(i===2){
  dollop(p,-.025,-.008,-.014,.111,vanilla);
  strawberry(p,-.11,.008,.038,.62,-.4);
  const heart=group(p,.076,.145,.03,.18);heart.rotation.z=-.13;
  ['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((line,y)=>{
   [...line].forEach((c,x)=>{if(c==='1')box(heart,x===1&&y===1?milk:'#dd315e',(x-3)*.022,(2-y)*.022,0,.0225,.0225,.023)});
  });
  cyl(p,'#bc7147',.076,.047,.03,.009,.103);
 }else if(i===3){
  for(let j=-1;j<2;j++)dollop(p,j*.102,0,.008,.088,cream);
  for(const s of [-1,1]){
   pipe(p,choc,[[s*.05,.062,-.016],[s*.104,.155,-.036],[s*.105,.209,-.044]],.014);
   pipe(p,choc,[[s*.103,.151,-.031],[s*.145,.171,-.03],[s*.154,.202,-.03]],.013);
  }
  ball(p,berry,0,.132,.077,.054);ball(p,milk,-.013,.156,.118,.009);
 }else{
  ring(8,.153,(x,z)=>ball(p,'#593336',x,.009,z,.021));
  ball(p,vanilla,0,.018,.022,.112,.026,.101);
  const chip=cyl(p,choc,0,.111,0,.105,.026);chip.rotation.x=1.17;
  const tag=group(p,0,.111,0);tag.rotation.x=-.4;
  label(tag,'12.32',0,.006,.018,.155,.053,cream,serif);
  for(const s of [-1,1])ball(p,'#e4b062',s*.098,.029,.098,.025);
 }
 return bake(p);
}
export function signature(parent,i){
 const root=group(parent,1.005,1.128,.302,.17),mug=group(root);
 const [,enamel,flavour]=recipes[i];
 shade(mug,0,0,0,.86,.76);
 cyl(mug,cream,0,.022,0,.325,.036,.279,52);
 tor(mug,gold,0,.039,0,.303,.007);
 ring(24,.273,(x,z)=>ball(mug,enamel,x,.041,z,.01,.004,.01,7));
 const contour=[[.001,.041],[.116,.041],[.132,.05],[.133,.07],[.157,.084],[.183,.114],[.217,.186],[.23,.261],[.23,.301],[.222,.31],[.211,.301],[.209,.26],[.199,.195],[.156,.11],[.111,.086],[.001,.086]];
 mesh(mug,new T.LatheGeometry(contour.map(v=>new T.Vector2(...v)),64),enamel);
 tor(mug,gold,0,.306,0,.222,.008);
 tor(mug,gold,0,.061,0,.134,.005);
 pipe(mug,enamel,[[.205,.246,0],[.285,.276,0],[.346,.224,0],[.315,.138,0],[.181,.116,0]],.022);
 ball(mug,cream,0,.206,.222,.071,.073,.009);
 label(mug,'P',0,.204,.234,.082,.092,choc,serif);
 bake(mug);
 const fill=group(root,0,.096,0);
 cyl(fill,flavour,0,0,0,.209,.012,.209,48);
 tor(fill,i===1?'#f7c682':vanilla,0,.006,0,.184,.009);
 bake(fill);
 const top=garnish(root,i);
 root.visible=false;
 return {root,flavour,fill,set(level,finish,serve){
  root.position.z=.208+.115*serve;
  root.position.x=1.01-.071*serve;
  fill.visible=level>0;fill.position.y=.1+.199*level;
  fill.scale.setScalar(.7+.3*Math.min(1,level*1.6));
  top.visible=finish>.001;top.scale.setScalar(Math.max(.001,finish));
  top.position.y=.305+.048*Math.sin(Math.PI*finish);
 }};
}
export function pitcher(parent){
 const jug=group(parent);
 cyl(jug,cream,0,0,0,.071,.147,.087);tor(jug,gold,0,.074,0,.071,.006);
 tor(jug,rose,0,-.039,0,.083,.008);
 for(const s of [-1,1])tor(jug,rose,.084*s,-.006,0,.035,.009,true,20);
 pipe(jug,cream,[[0,.019,.046],[0,.035,.112],[0,.096,.176]],.023);
 tor(jug,gold,0,.092,.172,.023,.004).rotation.x=.77;
 bake(jug);
 const stream=cyl(parent,vanilla,0,0,0,.011,1,.014,14);
 const lip=new T.Vector3(),axis=new T.Vector3(0,1,0),hold=new T.Vector3();
 return (hands,cup,weight,tilt,pouring)=>{
  jug.visible=weight>.001;stream.visible=pouring>.001;
  if(!jug.visible)return;
  const palm=s=>parent.worldToLocal(hands['Grip'+s].getWorldPosition(new T.Vector3()));
  hold.lerpVectors(palm('L'),palm('R'),.5);
  jug.position.copy(hold);jug.position.y-=.057;jug.position.z+=.069;
  jug.rotation.x=.81*tilt;jug.scale.setScalar(weight);
  if(stream.visible){
   jug.updateMatrix();
   lip.set(0,.096,.176).applyMatrix4(jug.matrix);
   const target=new T.Vector3(cup.root.position.x,1.128+cup.fill.position.y,cup.root.position.z-.033);
   stream.position.lerpVectors(target,lip,.5);
   const d=lip.sub(target);
   stream.scale.set(.012*pouring,d.length(),.012*pouring);
   stream.quaternion.setFromUnitVectors(axis,d.normalize());
   stream.material=material(cup.flavour);
  }
 };
}
