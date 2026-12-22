import * as T from 'three';
import {sin,cos,TAU,PI,cream,vanilla,rose,pink,milk,choc,dark,red,wood,tan,leaf,colors,gold,berry,lit,group,mesh,box,ball,cyl,tor,pipe,ring,frame,panel,paint,plane,opaque,shade,halo,text,serif,script,italic,label,bow,mat} from './model.js';

export const names=['YEJUN','NOAH','BAMBY','EUNHO','HAMIN'];
function star(g,x,y,r,c){
 g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,rr=i%2?r*.26:r;g.lineTo(x+sin(a)*rr*.8,y+cos(a)*rr)}g.fill()}
function cakeArt(g,clr){
 function oval(x,y,w,h,c,outline=true){
 g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fillStyle=c;g.fill();if(outline)g.stroke()}
 g.strokeStyle=choc;g.lineWidth=3.6;
 oval(0,97,184,48,'#fff9f3');oval(0,89,160,39,cream);
 g.fillStyle=clr;g.beginPath();g.ellipse(0,-31,134,36,0,PI,2*PI);g.lineTo(134,74);g.ellipse(0,74,134,36,0,0,PI);g.closePath();g.fill();g.stroke();
 oval(0,-31,134,36,cream);
 for(let i=0;i<16;i++){let a=PI*i/15,x=128*cos(a),y=37*sin(a);oval(x,72+y,13,11,vanilla);oval(x,y-28,13,13,vanilla)}
 for(let i=0;i<3;i++){let xx=-129+86*i,yy=6+19*(i===1);g.beginPath();g.moveTo(xx,yy);g.bezierCurveTo(xx+22,yy+66,xx+62,yy+62,xx+86,yy);g.stroke()}
 for(let i=-2;i<=2;i++){
 let x=i*47,y=-65+4*i*i;oval(x,y+16,24,16,vanilla);
 oval(x,y,17,16,red);oval(x-6,y-4,4,3,cream,false);
 g.beginPath();g.moveTo(x,y-11);g.quadraticCurveTo(x+6,y-36,x+18,y-38);g.stroke()}
}
export function poster(i=-1){
 return opaque(paint(600,820,(g,w,h)=>{
 let b=i<0?milk:['#dce8ef','#e7ddf3','#ffdbe6','#ffceca','#e5d6d3'][i],ink=i===4?dark:choc;
 g.fillStyle=b;g.fillRect(0,0,w,h);
 g.fillStyle='#fff9f273';for(let j=0;j<20;j++){g.fillRect(j*40,0,14,h);g.fillRect(0,j*40,600,14)}
 g.fillStyle=cream;g.beginPath();g.roundRect(29,28,542,764,115);g.fill();g.strokeStyle=ink;g.lineWidth=4;g.stroke();g.beginPath();g.roundRect(42,41,516,738,103);g.lineWidth=1.8;g.stroke();
 text(g,i<0?'H A P P Y   A N N I V E R S A R Y':'P L A V E    ♡    P L L I',300,102,serif(30),ink,462)
 text(g,i<0?'PLAVE':names[i],300,195,serif(115),ink,467);
 g.save();g.translate(300,428);g.fillStyle=b;g.beginPath();g.ellipse(0,0,202,172,0,0,TAU);g.fill();
 cakeArt(g,i<0?pink:colors[i]);g.restore();
 for(let j=0;j<8;j++)star(g,300+(j%2?-1:1)*(173+31*sin(j)),290+87*Math.floor(j/2),24-j,rose);
 text(g,i<0?'Sweet Moments':'With Love',300,657,script(94),red,434);
 text(g,'P L A V E   A n n i v e r s a r y   C a f é',300,734,serif(23),ink,437)
 },true))}
export function cakeSign(p,x,y,z,k=1,art=poster()){
 let a=group(p,x,y,z);a.scale.setScalar(k);
 box(a,choc,0,0,0,1.13,1.47,.11,.045);frame(a,gold,0,0,.074,1.035,1.393,.022);
 plane(a,art,0,0,.078,.992,1.351);
 for(const s of [-1,1]){box(a,wood,.494*s,-.807,0,.099,.29,.1);box(a,wood,.494*s,-.095,-.27,.092,1.81,.086).rotation.x=.34}
 bow(a,0,.812,.086,.398,red);
 return a}
export function cup(p,x,y,z,k,c=pink,flavour=-1){
 const a=group(p,x,y,z);a.scale.setScalar(k);shade(a,0,0,0,.712,.642);
 cyl(a,cream,0,.026,0,.326,.042,.265);
 tor(a,gold,0,.045,0,.299,.009);
 cyl(a,c,0,.175,0,.232,.253,.146);tor(a,gold,0,.304,0,.227,.011);
 const drink=['#f88da2','#683827','#d88c50'][flavour]||wood;
 cyl(a,drink,0,.306,0,.211,.01);tor(a,flavour===0?milk:'#e6b488',0,.313,0,.185,.014);
 tor(a,c,.226,.186,0,.09,.029,true,20);
 if(flavour<0)for(let i=0;i<3;i++)ball(a,cream,0,.315,-.065+i*.055,.107-.026*i,.005,.023);
 if(flavour===0){
   dollop(a,0,.308,0,.15,vanilla);strawberry(a,-.106,.373,.077,.735,-.672);
   cyl(a,red,.121,.502,-.048,.018,.394).rotation.z=-.214
 }else if(flavour===1){
   for(let i=-1;i<=1;i++)dollop(a,i*.104,.303,.025,.083,cream);
   box(a,choc,-.112,.444,-.069,.115,.202,.039,.012).rotation.z=.382;
   ball(a,berry,.043,.461,0,.051)
 }else if(flavour===2){
   ring(6,.056,(x,z,j)=>{ball(a,red,x,.333,z,.033,.015,.058).rotation.y=j});ball(a,rose,0,.341,0,.057,.029,.057);
   pipe(a,cream,[[.13,.313,0],[.212,.358,.072],[.24,.197,.093]],.006);
   box(a,rose,.245,.169,.10,.106,.11,.013,.007).rotation.z=.162
 }
 label(a,'P',0,.191,.232,.139,.135,c===wood?cream:choc,serif);return a}
export function stand(p,x,y,z,r,h,c=cream){
 shade(p,x,y,z,2*r,1.43*r);cyl(p,c,x,y+.036,z,r*.55,.061,r*.6);cyl(p,c,x,y+h*.43,z,.068,h*.8,.12);ball(p,gold,x,y+h*.6,z,.089,.08,.089);
 cyl(p,c,x,y+h-.044,z,r,.081,r*.9);tor(p,gold,x,y+h-.01,z,r,.013)}
export function macaron(p,x,y,z,r,c){
 let a=group(p,x,y,z);
 cyl(a,cream,0,0,0,r*.95,.36*r,r*.95,15);
 for(let s of [-1,1]){
 ball(a,c,0,s*.31*r,0,r,r*.361,r);tor(a,c,0,s*.21*r,0,.92*r,.061*r,false,16)}return a}
export function pastry(p,x,y,z,r,c=pink){
 cyl(p,c,x,y+r*.42,z,r,r*.84,r,24);tor(p,vanilla,x,y+.085*r,z,r*.95,.077*r,false,26);
 ring(12,r*.824,(xx,zz)=>ball(p,cream,x+xx,y+.858*r,z+zz,r*.228,r*.182,r*.228,8));
 ring(5,.49*r,(xx,zz)=>ball(p,berry,x+xx,y+r,z+zz,r*.205,r*.235,r*.205));
 ball(p,cream,x,y+r,z,.284*r,.35*r,.284*r)}
export function dessertShelf(p,x,y,z,variant=0){
 let a=group(p,x,y,z);stand(a,0,0,0,.395,.284);
 if(variant%2)for(let i=-1;i<=1;i++)for(let j=0;j<3-Math.abs(i);j++)macaron(a,.214*i,.345+j*.134,0,.108,[rose,'#ce936a',cream,'#ba7e6e',pink][i+1+j]);
 else pastry(a,0,.284,0,.327,variant?wood:pink);return a}

export function strawberry(p,x,y,z,k,a){
 let b=group(p,x,y,z,a);b.scale.setScalar(k);b.rotation.x=.17;
 const profile=[[0,0],[.069,.003],[.096,.039],[.1,.091],[.076,.16],[.036,.209],[.004,.22],[0,.22]].map(t=>new T.Vector2(...t));
 mesh(b,new T.LatheGeometry(profile,21),berry);
 for(let j=0;j<3;j++)ring(8,.1-.011*j*j,(u,v)=>{ball(b,'#ffbf81',u,.072+.05*j,v,.005,.009,.005,6)},j*.4)
}
export function dollop(p,x,y,z,r,c){
 const n=24,N=10,v=[],idx=[];
 for(let j=0;j<=N;j++){let t=j/N,rad=r*Math.pow(1-t,.72)*(.82+1.8*t);
 for(let i=0;i<n;i++){let a=i*TAU/n,q=rad*(1+.21*sin(6*a));v.push(q*cos(a+1.3*t)+r*t*t*.42,t*r*1.76,q*sin(a+1.3*t));let b=j*n+i,d=j*n+(i+1)%n;if(j<N)idx.push(b,b+n,d,d,b+n,d+n)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();mesh(p,g,c,x,y,z)}
export function bigCake(p){
 const a=group(p);
 // Scalloped doily and a fluted linen skirt.
 shade(a,0,.024,0,4.41,3.97);
 cyl(a,wood,0,.152,0,.723,.242,.96);
 let skirt=new T.CylinderGeometry(1.305,1.389,.995,200,5,true);
 let q=skirt.attributes.position;
 for(let j=0;j<q.count;j++){
  let x=q.getX(j),z=q.getZ(j),ang=Math.atan2(x,z),y=q.getY(j),k=1+.041*(.64-y)*cos(ang*32);
  q.setXYZ(j,x*k,y+.041*cos(ang*16)*(.5-y),z*k)}
 skirt.computeVertexNormals();mesh(a,skirt,cream,0,.64,0);
 cyl(a,vanilla,0,1.145,0,1.322,.081,1.32,72);tor(a,milk,0,1.133,0,1.29,.056,false,76);
 ring(64,1.291,(x,z,ang,i)=>{let b=ball(a,milk,x,1.075,z,.105,.073,.059,9);b.rotation.y=ang});
 ring(12,1.344,(x,z,A,i)=>{
  let b=group(a,x,.929,z,A);bow(b,0,0,0,.321,red);
  const pts=[];for(let j=0;j<=12;j++){let u=j/12,ang=u*PI/6,h=.925-.263*sin(PI*u);pts.push([1.36*sin(ang+A),h,1.36*cos(ang+A)])}
  pipe(a,rose,pts,.024);pipe(a,pink,pts.map(([x,y,z])=>[x,y-.041,z]),.011)});
 stand(a,0,1.186,0,.97,.246);
 const icing=mat('#ffefdc',{roughness:.56});
 for(let j=0;j<2;j++){
 let base=1.439+j*.501,r=j?.547:.806,h=j?.44:.5,b=group(a,0,base,0);
 cyl(b,j?milk:pink,0,h*.5,0,r,h,r,68);tor(b,icing,0,h-.038,0,r-.026,.045,false,60);
 cyl(b,icing,0,h,0,r-.013,.02,r-.013,60);
 ring(j?36:51,r,(x,z,ang,i)=>{let s=ball(b,icing,x,.037,z,.065,.053,.051,10);s.rotation.y=ang;s.rotation.z=.34;
 dollop(b,x*.974,h-.036,z*.974,.057,icing)});
 let n=j?8:10;
 ring(n,r+.016,(x,z,A,i)=>{
  let f=group(b,x,h-.1,z,A);
  // The center of the bottom tier is reserved for the plaque.
  if(j)ball(f,berry,0,0,.008,.032);else if(i!==0)bow(f,0,0,0,.199,red);
  let chain=[];
  for(let t=0;t<=12;t++){let u=t/12,ang=A+u*TAU/n,y=h-.108-.146*sin(PI*u),xx=(r+.006)*sin(ang),zz=(r+.006)*cos(ang);
   chain.push([xx,y,zz]);if(t%2===1)ball(b,icing,xx,y-.064,zz,.021,.021,.021,8)}
  pipe(b,icing,chain,.023);
 });
 if(!j)ring(10,.68,(x,z,A,i)=>strawberry(b,x,h,z,.86,A),.306);
 }
 ring(9,.411,(x,z,A,i)=>{strawberry(a,x,2.395,z,.845,A);dollop(a,.4*sin(A+.35),2.4,.4*cos(A+.35),.076,icing)});
 // Scale the chocolate and its lettering together, keeping the same contact with the icing.
 const badge=group(a,0,1.753,.824);
 badge.scale.set(.78,.78,1);
 ball(badge,choc,0,0,0,.41,.152,.035,32);
 const plaque=paint(720,255,g=>{text(g,'PLAVE',360,89,serif(105),cream,545);text(g,'Happy Anniversary',360,175,italic(66),cream,601)},true);
 plane(badge,plaque,0,.002,.04,.77,.286);
 for(let i=0;i<5;i++){
 let x=(i-2)*.138,z=-.028+.048*cos(i*1.57),h=.44-.039*Math.abs(i-2);
 cyl(a,colors[i],x,2.4+h/2,z,.026,h,.026,14);
 const pts=[];for(let j=0;j<=38;j++)pts.push([x+.026*sin(j*.72),2.41+(h-.022)*j/38,z+.026*cos(j*.72)]);
 pipe(a,cream,pts,.005,44);cyl(a,dark,x,2.405+h,z,.006,.061,.006,7)}
 return a}

