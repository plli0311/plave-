import {anchor,portraits} from './layout.js';
import {television} from './television.js';
import {anniversarySign} from './anniversary-sign.js';
import {paintPlave} from './plave.js';
import * as T from 'three';
import {sin,cos,TAU,PI,cream,vanilla,rose,pink,milk,choc,dark,red,wood,tan,leaf,colors,gold,berry,lit,group,mesh,box,ball,cyl,tor,pipe,ring,frame,panel,paint,plane,opaque,shade,halo,text,serif,script,italic,label,bow,lamp,mat,rosePot,bake} from './model.js';
import {poster,cakeSign,stand,pastry,macaron,cup,dessertShelf,names,bigCake} from './patisserie.js';
import {drape,glass} from './shop.js';

function wallpaper(w){
 const m=opaque(paint(256,256,g=>{
 g.fillStyle='#ffe2dd';g.fillRect(0,0,256,256);g.fillStyle='#f8c7ce';
 for(let i=0;i<256;i+=64){g.fillRect(i,0,24,256);g.fillRect(i+29,0,3,256)}
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)text(g,'✦',i*64+48,34+128*j+64*(i%2),serif(15),'#d69392')
 }));m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(w/1.25,3.4);return m
}
function wall(p,x,z,w,ry){
 let a=group(p,x,0,z,ry);
 box(a,pink,0,2.186,-.105,w+.162,4.372,.212,.018);
 plane(a,wallpaper(w),0,2.171,.006,w,4.341).castShadow=false;
 let n=Math.round(w/1.79);
 box(a,rose,0,.556,.021,w,1.137,.076);
 for(let j=0;j<n;j++)panel(a,pink,(j-(n-1)/2)*w/n,.603,.084,w/n-.05,.969,milk);
 for(let [y,h,d,c] of [[.071,.142,.183,choc],[.167,.062,.204,cream],[1.146,.094,.169,cream],[1.229,.055,.192,wood],[4.128,.09,.176,cream],[4.231,.106,.196,rose],[4.322,.146,.262,milk],[4.424,.089,.338,choc]])
 box(a,c,0,y,.038,w+.143,h,d,.017);
 return a
}
function backdrop(room,balloons){
 const f=group(room,0,1.062,-3.129);
 f.scale.set(.76,.65,1);
 for(let [c,rx,ry,z] of [[wood,2.549,1.955,.025],[gold,2.492,1.917,.065],[milk,2.441,1.868,.095],[cream,2.299,1.767,.125]]){
  let b=cyl(f,c,0,2.362,z,rx,.075,rx,72);b.rotation.x=PI/2;b.scale.z=ry}
 const anniversary=anniversarySign(f);
 bow(f,0,4.155,.261,.781,red);
 for(let s of [-1,1]){
   lamp(room,2.208*s,2.809,-3.176);
   const a=group(balloons,1.893*s,0,-2.375);
   a.scale.setScalar(.817);
   for(let j=0;j<5;j++){
    let x=s*(j%2?.31:-.094),y=1.46+j*.412,z=.176+.285*sin(j*4);
    pipe(a,tan,[[0,.158,0],[x*.74,.846,z*.6],[x,y,z]],.007);
    ball(a,[choc,rose,cream,red,pink][j],x,y,z,.263,.333,.26,18);
    ball(a,vanilla,x-.11,y+.139,z+.2,.035,.052,.021);
    cyl(a,[choc,rose,cream,red,pink][j],x,y-.347,z,.021,.053,.052,9)
   }
   rosePot(a,0,0,0,.864)
 }
 return anniversary
}
function gallery(room,slides,back,seating,tea){
 const prints=names.map((_,i)=>poster(i));
 // Independent wall textures keep personal photos off the cards and the box.
 const walls=names.map((_,i)=>poster(i));
 for(const [j,position] of portraits.entries()){
  const w=.531,b=group(back,...position);
  box(b,wood,0,0,0,w+.093,w*1.38+.093,.084,.025);frame(b,gold,0,0,.049,w+.03,w*1.38+.03,.023);
  plane(b,walls[j],0,0,.06,w,w*1.365)
 }
 const d=anchor(room,'card');
 shade(d,0,0,0,3.67,2.39);
 box(d,wood,0,.557,0,2.412,.95,1.045,.058);
 for(let j=0;j<3;j++){
  let x=.797*(j-1);panel(d,pink,x,.572,.529,.74,.782,rose);
  ball(d,gold,x,.784,.625,.047)}
 box(d,choc,0,1.06,0,2.604,.135,1.21,.046);
 box(d,cream,0,1.122,0,2.612,.064,1.222,.029);

 const tv=television(d,slides);
 rosePot(d,1.049,1.159,-.068,.596);
 const a=group(d,-.922,1.157,.214,.095);
 a.scale.setScalar(.446);
 shade(a,0,0,0,1.84,1.15);
 // Stationery box and a fan of individual portrait prints.
 box(a,rose,0,.218,0,1.162,.428,.603,.037);box(a,choc,0,.447,0,1.218,.071,.648,.026);
 frame(a,cream,0,.224,.305,1.045,.318,.017);
 const sign=paint(810,192,g=>paintPlave(g,405,96,510,cream),true);
 plane(a,sign,0,.224,.327,.924,.219);
 for(let i=0;i<5;i++){
  let b=group(a,(i-2)*.204,.713-.052*Math.abs(i-2),-.199+i*.078);b.rotation.z=(2-i)*.205;
  box(b,cream,0,0,0,.482,.646,.031,.014);plane(b,prints[i],0,0,.023,.44,.599)}
 bow(a,-.54,.425,.357,.355,red);
 const couch=anchor(seating,'sofa');
 couch.scale.set(.785,.866,.81);
 shade(couch,0,0,0,4.302,2.064);
 for(let x of [-1.382,1.382])for(let z of [-.425,.425])cyl(couch,wood,x,.225,z,.088,.436,.061);
 box(couch,'#b05c69',0,.432,0,3.371,.312,1.264,.156);
 box(couch,rose,0,.968,-.448,3.317,1.39,.421,.193);
 for(let i=0;i<15;i++){let x=(i-7)*.205;box(couch,pink,x,1.15,-.36,.265,1.012+.13*cos(x*2),.367,.127)}
 for(let x of [-.754,.754]){box(couch,milk,x,.638,.132,1.505,.28,1.065,.119);box(couch,pink,x*2.074,.868,0,.316,.715,1.31,.148);
 }
 const table=anchor(tea,'tea');
 stand(table,0,0,0,.701,.933,wood);
 cyl(table,cream,0,.944,0,.707,.051);
 cup(table,-.195,.975,.148,.93,pink);
 rosePot(table,.26,.975,-.228,.53);
 return {tv,covers:prints.map(m=>m.map.image),wallMaps:walls.map(m=>m.map)}
}
function counter(room,left,wallBack){
 let back=group(room,-3.64,0,-3.031);back.scale.set(.86,.88,.846);
 box(back,pink,0,.572,.374,2.46,1.133,1.034,.058);
 box(back,vanilla,0,1.127,.374,2.496,.099,1.106,.038);
 const y=3.137;
 const shelf=group(wallBack,-3.64,0,-3.031);shelf.scale.copy(back.scale);
 box(shelf,wood,0,y,.113,2.379,.087,.874,.022);
 box(shelf,tan,0,y+.046,.113,2.401,.044,.881);
 for(let s of [-1,1])pipe(shelf,gold,[[s*.944,y-.295,-.233],[s*.944,y-.135,.069],[s*.944,y-.034,.367]],.027);
 for(let i=-1;i<=1;i++)cup(shelf,i*.471,y+.073,.316,.645,i?cream:rose);
 for(let s of [-1,1])rosePot(shelf,s*.944,y+.073,.21,.574);
 let mac=group(back,-.378,1.185,.238);
 box(mac,rose,0,.426,0,1.217,.837,.54,.098);
 box(mac,tan,0,.76,0,1.273,.101,.595,.049);
 box(mac,choc,0,.49,.223,1.179,.286,.274,.052);box(mac,wood,0,.068,.364,1.21,.129,.475,.045);
 for(let s of [-1,1]){
   cyl(mac,gold,s*.295,.334,.332,.07,.103);
   ball(mac,gold,s*.412,.526,.365,.055);
   cup(mac,s*.291,.129,.406,.462,cream)}
 rosePot(back,.972,1.187,.365,.87);
 const menu=group(left,-4.997,2.659,-.528,PI/2);menu.scale.setScalar(.765);
 box(menu,wood,0,0,0,2.69,2.223,.166,.041);frame(menu,gold,0,0,.102,2.555,2.106,.04);
 plane(menu,opaque(paint(950,760,(g,w,h)=>{
 g.fillStyle=choc;g.fillRect(0,0,w,h);
 text(g,'Le Menu',475,135,script(162),milk,650);
 text(g,'P L A V E    ✧    C A F É',475,247,serif(32),cream);
 g.textAlign='left';g.fillStyle=cream;g.font=italic(63);['Berry Milk','Café Mocha','Rose Tea','Strawberry Cake'].forEach((t,i)=>{
 g.fillText(t,91,365+i*98);g.fillText('♡',774,363+i*98);g.fillRect(91,378+i*98,734,1)})
 },true)),0,0,.1,2.472,2.017);
 const desk=anchor(room,'bar');
 shade(desk,0,0,0,4.115,2.212);
 box(desk,rose,0,.526,0,2.838,1.052,1.269,.152);
 for(let s of [-1,1])panel(desk,pink,.692*s,.54,.628,1.335,.868,rose);
 box(desk,wood,0,.084,0,2.85,.098,1.27,.043);
 box(desk,cream,0,1.056,0,2.944,.138,1.388,.058);
 const vit=group(desk,-.46,1.125,0);
 vit.scale.setScalar(.935);
 const lidHeight=1.126;
 for(const x of [-.942,.942])for(const z of [-.469,.469])box(vit,gold,x,lidHeight/2,z,.045,lidHeight,.048,.011);
 for(let j=0;j<2;j++){
  const y=j*.54;
  box(vit,wood,0,y+.03,0,1.984,.067,1.018,.025);
  box(vit,gold,0,y+.044,.511,1.945,.009,.008);
  for(let i=-1;i<=1;i++){
   const x=i*.601;
   cyl(vit,milk,x,y+.081,.144,.285,.038);
   if(j===0)pastry(vit,x,y+.10,.144,.231,i?wood:pink);
   else {
    macaron(vit,x,y+.187,.144,.13,[tan,rose,cream][i+1]);
    macaron(vit,x,y+.36,.144,.13,[rose,cream,tan][i+1])
   }
  }
 }
 for(const s of [-1,1]){
  box(vit,gold,0,lidHeight,s*.469,1.939,.042,.05,.009);
  box(vit,gold,s*.942,lidHeight,0,.05,.042,.94,.009)
 }
 plane(vit,glass,0,lidHeight,0,1.884,.938,true);
 plane(vit,glass,0,(lidHeight+.06)/2,.48,1.854,lidHeight-.06);
 label(desk,'Café',-.698,.581,.714,.995,.478,choc,script);bow(desk,.7,.612,.738,.646,choc)
 // Save the machine's top surface before the static counter is batched.
 return mac.localToWorld(new T.Vector3(0,.8445,.058));
}
function mail(room){
 const a=anchor(room,'mail');
 shade(a,0,0,0,2.36,1.723);
 cyl(a,choc,0,.078,0,.419,.136,.527);cyl(a,wood,0,.499,0,.111,.946,.16);tor(a,gold,0,.358,0,.144,.04);
 box(a,wood,0,.935,0,1.31,.101,.897,.039);
 box(a,'#a63149',0,1.557,0,1.201,1.221,.817,.121);
 box(a,red,0,2.133,0,1.264,.141,.874,.058);bow(a,0,2.24,.42,.421,pink);
 frame(a,gold,0,1.511,.41,1.025,.957,.024);
 label(a,'POST',0,1.851,.436,.834,.194,cream);
 box(a,dark,0,1.647,.429,.846,.098,.036,.016);
 box(a,gold,0,1.716,.431,.932,.031,.068,.014);
 let env=group(a,0,1.454,.51);env.rotation.x=-.365;
 box(env,cream,0,0,0,.686,.378,.029,.013);pipe(env,tan,[[-.332,.174,.024],[0,-.032,.026],[.332,.174,.024]],.009);
 ball(env,red,0,-.031,.048,.062,.062,.014);
 rosePot(a,.905,0,.127,.956);
 return bake(a)
}
export function roomScene(world,slides){
 const room=group(world);
 box(room,wood,0,-.202,0,10.666,.34,6.879,.108);
 box(room,gold,0,-.106,0,10.688,.058,6.885,.023);
 box(room,cream,0,-.055,0,10.603,.095,6.819,.046);
 const tile=opaque(paint(512,512,(g,w,h)=>{
  g.fillStyle='#fff3dc';g.fillRect(0,0,w,h);g.fillStyle='#f4d6c8';g.fillRect(0,0,256,256);g.fillRect(256,256,256,256);g.lineWidth=4;g.strokeStyle='#fff6e4';g.strokeRect(0,0,256,256);g.strokeRect(256,256,256,256);
  for(let x=0;x<=512;x+=256)for(let y=0;y<=512;y+=256){g.save();g.translate(x,y);g.rotate(.785);g.fillStyle='#a6715c';g.fillRect(-13,-13,26,26);g.restore()}
 }));tile.map.wrapS=tile.map.wrapT=T.RepeatWrapping;tile.map.repeat.set(5,3.2);
 plane(room,tile,0,0,0,10.5,6.735,true).castShadow=false;
 // Keep the display walls separate so the observer can orbit behind the set.
 const parts={};
 for(const key of ['left','right','back','bar','card','seat','tea','cake','balloons'])parts[key]=new T.Group();
 wall(parts.back,0,-3.224,10.421,0);
 for(let s of [-1,1]){
  const side=wall(s<0?parts.left:parts.right,s*5.115,.028,6.674,-s*PI/2);
  box(side,choc,s*3.308,2.142,.031,.122,4.382,.246,.027);
  box(side,gold,s*3.227,2.173,.147,.022,4.206,.039);
  const cord=[];
  for(let i=0;i<=32;i++){
   const x=-3.133+i*.197,y=4.157-.42*Math.abs(sin(i*PI/16));
   const depth=.264+.229*Math.abs(sin(i*PI/16));
   cord.push([x,y,depth]);if(i%2){ball(side,lit,x,y-.038,depth,.044);plane(side,halo,x,y-.041,depth+.053,.246,.246)}
  }
  pipe(side,tan,cord,.009,42);
  shade(room,s*5.073,.001,0,1.207,9.021)
 }
 shade(room,0,.001,-3.177,14,1.806);
 const right=anchor(parts.right,'window');
 box(right,wood,0,0,0,3.163,2.331,.126);
 box(right,lit,0,0,.07,3.038,2.202,.064);
 for(let x of [-.579,.579])box(right,cream,x,0,.127,.061,2.208,.05);
 box(right,cream,0,.348,.126,3.096,.072,.052);drape(right,0,0,.178,3.232,2.392,pink);
 const rug=opaque(paint(768,768,g=>{
  g.fillStyle='#c77783';g.fillRect(0,0,768,768);
  function circle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()}
  circle(384,384,374,'#fbd3ce');circle(384,384,365,'#b76576');circle(384,384,360,milk);circle(384,384,338,rose);
  ring(80,350,(x,z)=>circle(384+x,384+z,5,cream));ring(36,320,(x,z)=>circle(384+x,384+z,11,milk));
  circle(384,384,290,'#f8c6c0')
 }));
 const cake=anchor(room,'cake');
 cyl(cake,rug,0,.01,0,1.986,.02,1.986,96);
 const anniversary=backdrop(parts.back,parts.balloons);
 const perch=counter(parts.bar,parts.left,parts.back);
 const galleryProps=gallery(parts.card,slides,parts.back,parts.seat,parts.tea);
 bigCake(anchor(parts.cake,'cake'));
 bake(room);
 for(const part of Object.values(parts))room.add(bake(part));
 const toys=group(parts.bar,...perch.toArray());
 toys.name='MMMM · Café portrait';
 return {room,parts,anniversary,toys,postbox:mail(world),...galleryProps}
}

