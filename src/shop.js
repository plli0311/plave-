import * as T from 'three';
import {sin,cos,TAU,PI,cream,vanilla,rose,pink,milk,choc,dark,red,wood,tan,leaf,colors,gold,berry,lit,group,mesh,box,ball,cyl,tor,pipe,ring,frame,panel,paint,plane,opaque,shade,halo,text,serif,script,italic,label,bow,lamp,mat,rosePot,bake} from './model.js';
import {poster,cakeSign,stand,pastry,macaron,cup,dessertShelf,names} from './patisserie.js';
import {mountSigns} from './signs.js';
const cocoa='#694039',shell='#f3a4b5',caramel='#b06651';
function glassMaterial(){
 return paint(256,512,(g,w,h)=>{
  let gg=g.createLinearGradient(0,0,230,515);
  for(const [a,c] of [[0,'#66343177'],[.26,'#8d4a4244'],[.29,'#fff7f233'],[.37,'#fff8eb38'],[.38,'#c0828111'],[.41,'#fff7f233'],[.43,'#fff7ee33'],[.44,'#7b464322'],[1,'#b5785a44']])gg.addColorStop(a,c);
  g.fillStyle=gg;g.fillRect(0,0,w,h)
 },true)}
export const glass=glassMaterial();
function pediment(p){
 // Arched chocolate shop fascia, gilded piping and a sugar-pink rosette.
 const a=group(p,0,4.418,.29);
 function slab(c,b,z){
 let s=new T.Shape();s.moveTo(-5.24*b,-.51*b);s.lineTo(5.24*b,-.51*b);s.lineTo(5.24*b,.431*b);
 s.lineTo(3.35*b,.431*b);s.bezierCurveTo(1.87*b,.425*b,2.32*b,1.436*b,0,1.436*b);
 s.bezierCurveTo(-2.32*b,1.436*b,-1.87*b,.425*b,-3.35*b,.431*b);
 s.lineTo(-5.24*b,.431*b);s.closePath();
 let geo=new T.ExtrudeGeometry(s,{depth:.13,bevelEnabled:true,bevelThickness:.038,bevelSize:.04,bevelSegments:3,curveSegments:36});
 mesh(a,geo,c,0,z*.07,z);
 }
 slab(choc,1,0);slab(gold,.989,.028);slab(cocoa,.979,.056);
 for(let s of [-1,1]){
  let pts=[[0,1.45,.16],[.86*s,1.39,.16],[1.52*s,1.15,.16],[2.13*s,.75,.16],[2.68*s,.522,.16],[3.42*s,.46,.16],[5.21*s,.46,.16]];
  pipe(a,choc,pts,.09,52);pipe(a,gold,pts.map(([x,y,z])=>[x,y+.035,z+.084]),.02,52);
 }
 const sign=paint(3072,600,(g,w,h)=>{
  text(g,'P L A V E',1536,314,serif(256),cream,1211);
  // Set the glow into the existing fascia so it follows the 3D door view.
  g.save();
  for(const [color,blur] of [['#dc92f9',55],['#ffafcd',23],['#fff1fb',7]]){
   g.shadowColor=color;g.shadowBlur=blur;
   text(g,'Happy Anniversary',1536,484,'125px Sofia', '#fff8fd',1080)
  }
  g.restore();
  for(let s of [-1,1]){
  g.save();g.translate(1536,0);g.scale(s,1);g.strokeStyle='#edbb87';g.lineWidth=5;g.lineCap='round';
  function stroke(d){g.stroke(new Path2D(d))}
  stroke('M575 465 L1397 465 Q1421 465 1421 447 L1421 413 M1448 429 C1400 401 1395 350 1447 337 C1491 332 1481 391 1452 378 C1438 371 1446 353 1452 352');
  stroke('M730 385 C804 295 917 462 989 351 C1023 291 923 285 932 337 C945 383 983 321 957 330 M1004 354 C1083 302 1148 424 1263 369');
  stroke('M684 405 C792 336 802 473 852 408 C859 379 811 390 834 402 M1127 355 C1128 300 1198 333 1165 350');
  text(g,'✦',1300,359,serif(92),milk);text(g,'✧',1077,400,serif(61),cream);
  g.restore()}
 },true);
 plane(a,sign,0,.456,.27,10.1,1.97);
 bow(a,0,1.457,.305,.942,pink);
 for(let s of [-1,1]){
  let line=[[s*.24,1.416,.31],[s*.54,1.12,.3],[s*1.09,1.06,.28],[s*1.29,.947,.3]];
  pipe(a,pink,line,.047);ball(a,gold,s*1.34,.921,.29,.061);
 }
}
export function drape(p,x,y,z,w,h,c=milk){
 let a=group(p,x,y,z);for(let s of [-1,1]){
  const g=new T.PlaneGeometry(1,1,36,30),pos=g.attributes.position;
  for(let j=0;j<pos.count;j++){let t=.5-pos.getY(j),u=pos.getX(j)+.5,wx=.41-.339*Math.sin(t*2.33);
  pos.setXYZ(j,s*w*(.5-u*wx),h*(.5-t)+.023*Math.cos(u*23),.037*Math.cos(u*24)+.19*(1-t)*u)}
  g.computeVertexNormals();let m=mat(c,{side:T.DoubleSide});mesh(a,g,m);
  bow(a,s*w*.465,-h*.157,.11,.374,red)
 }}
function shopWindow(p,s){
 const a=group(p,3.13*s,0,0);
 box(a,shell,0,.431,0,3.79,.864,.24);
 for(const f of [-1,1])panel(a,pink,.813*f,.432,.126,1.585,.646,rose);
 box(a,choc,0,.87,0,3.47,.134,.363,.028);
 box(a,cream,0,.949,.081,3.57,.09,.434,.026);
 box(a,cream,0,.72,-.296,3.4,.409,.784);
 frame(a,cocoa,0,2.29,.054,3.38,2.84,.098,.184);
 frame(a,gold,0,2.29,.147,3.265,2.71,.022,.02);
 plane(a,glass,0,2.237,.064,3.21,2.47).renderOrder=4;
 drape(a,0,2.255,-.503,3.32,2.58);
 for(let j=-1;j<=1;j++){
 let b=group(a,j*.975,.996,-.185);b.scale.setScalar(.9);
 if(j===0){
 stand(b,0,0,0,.48,.477);pastry(b,0,.477,0,.404,s===1?wood:pink);
 pastry(b,0,.851,0,.243,cream);
 }else dessertShelf(b,0,0,0,j===1?1:2)
 }
 for(let u of [-1,1])box(a,cocoa,u*.998,2.251,.085,.045,2.59,.072);
 box(a,cocoa,0,2.879,.087,3.23,.052,.074);
 label(a,s>0?'Pâtisserie':'Sweet Café',0,2.528,.158,1.842,.435,vanilla,script).renderOrder=6;
 const decal=paint(850,110,g=>{text(g,'✦      ♡      ✦',425,49,serif(45),cream,786)},true);
 plane(a,decal,0,2.236,.161,1.586,.205).renderOrder=6;
}
function awning(p){
 const n=29,d=10.57/n;
 for(let j=0;j<n;j++){
 let x=(j-(n-1)/2)*d,c=j%2?cream:'#e989a0';
 box(p,c,x,3.804,.458,d+.005,.09,1.038,.015).rotation.x=.462;
 box(p,c,x,3.479,.91,d,.218,.066,.014);
 cyl(p,c,x,3.392,.91,d*.491,.066,d*.491,26).rotation.x=PI/2;
 pipe(p,c===cream?'#f5be93':'#b9657b',Array.from({length:17},(_,i)=>[x+.154*cos(i*PI/16),3.387-.154*sin(i*PI/16),.948]),.011)
 }
 box(p,choc,0,4.045,.021,10.78,.108,.339,.035)
}
export function makeShop(world){
 const front=group(world,0,0,3.23),a=group(front),doors=[];
 box(a,cream,0,-.196,.633,10.93,.32,1.689,.105);
 box(a,choc,0,-.323,.658,11.007,.092,1.704,.034);
 box(a,cream,0,-.281,1.662,3.88,.183,.543,.066);
 box(a,pink,0,-.157,1.366,3.39,.179,.525,.057);
 box(a,cream,0,-.058,.975,2.91,.092,.63,.035);
 box(a,shell,0,3.997,0,10.41,1.268,.258,.046);
 box(a,wood,0,4.345,-3.35,10.624,.367,6.86,.059);
 box(a,choc,0,4.563,-3.35,10.752,.163,7.009,.061);
 box(a,milk,0,4.69,-3.35,10.658,.099,6.919,.038);
 for(let s of [-1,1]){
 shopWindow(a,s);
 for(let f of [1.149,5.01]){
  let x=s*f;
  box(a,pink,x,1.96,0,.497,4.052,.454,.034);
  box(a,rose,x,1.99,.244,.311,3.659,.058,.021);
  box(a,pink,x,1.99,.268,.264,3.51,.057,.013);
  for(let [y,w,h,col] of [[.159,.57,.307,rose],[.337,.55,.094,cream],[.46,.494,.147,shell],[.568,.544,.07,milk],[3.23,.58,.14,cream],[3.14,.54,.05,gold]])box(a,col,x,y,.05,w,h,.563,.018);
  if(f>3){lamp(a,x,2.222,.28);rosePot(a,x,-.022,.812,1.45)}
  else{for(let t of [-.075,0,.075])box(a,milk,x+t,1.925,.301,.016,2.463,.015)}
 }
 let d=group(front,s*.935,0,.031),b=group(d,-s*.462,0,0);doors.push(d);
 box(b,cocoa,0,.404,0,.923,.812,.153,.02);
 box(b,pink,0,.433,.081,.812,.651,.073,.027);frame(b,rose,0,.434,.13,.688,.525,.036);
 frame(b,cocoa,0,2.134,.005,.927,2.73,.105,.157);
 frame(b,gold,0,2.169,.097,.739,2.573,.022,.024);
 plane(b,glass,0,2.108,0,.81,2.604).renderOrder=4;
 box(b,cocoa,0,2.808,0,.84,.068,.115);
 box(b,cocoa,0,3.079,0,.053,.545,.11);
 const xx=s*-.247;
 for(let y of [1.209,1.633]){cyl(b,gold,xx,y,.123,.051,.196).rotation.x=PI/2;ball(b,gold,xx,y,.221,.056)}
 cyl(b,gold,xx,1.42,.22,.027,.433);
 if(s<0){
 let sign=group(b,.026,2.154,.153);sign.rotation.z=-.085;
 box(sign,cream,0,0,0,.681,.356,.049,.024);frame(sign,gold,0,0,.03,.656,.312,.014);
 label(sign,'OPEN',0,.004,.04,.563,.205,choc).renderOrder=6;
 pipe(sign,gold,[[-.26,.168,0],[.039,.628,-.046],[.26,.168,0]],.01)}
 bake(d);
 }
 pediment(a);awning(a);
 const artwork=poster();
 const board=cakeSign(a,-3.857,.829,1.227,.913,artwork);board.rotation.x=-.093;board.rotation.y=.21;
 shade(a,-3.85,-.029,1.18,1.9,1);
 // Backlit brass poster case on the other side.
 let pc=group(a,3.677,.106,1.039,-.221);
 box(pc,choc,0,0,0,1.358,.213,.552,.04);for(let x of [-.47,.47])cyl(pc,gold,x,.621,0,.038,1.28);
 box(pc,cream,0,1.204,0,1.204,1.57,.106,.046);frame(pc,gold,0,1.204,.06,1.17,1.537,.034,.051);
 const signs=mountSigns(front,board,pc,artwork);
 bow(pc,0,2.042,.165,.415,choc);
 rosePot(a,2.94,-.018,1.146,.928);
 for(let x of [-2.74,2.4])rosePot(a,x,-.018,.806,x<0?1.06:.68);
 bake(a);
 return {front,doors,signs}
}

