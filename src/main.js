import {anchor,layout,portraits} from './layout.js';
import {tvCenter} from './television.js';
import {wallEditor} from './wall-editor.js';
import * as T from 'three';
import { PI,cos,sin,cream,wood,pink,lit,halo,group,ball,plane,bake } from './model.js';
import {makeShop} from './shop.js';
import {roomScene} from './room.js';
import {observer,sightLines} from './mmm/observe.js';
import {baristaStation} from './barista.js';
import {names} from './patisserie.js';
import {lightMotes,pointerLights} from './light-motes.js';
import {wishConfetti} from './wish-confetti.js';
import {cakeWish} from './cake-wish.js';
import {cafeMusic} from './music.js';
import {turntable} from './turntable.js';
import {arrivalSeconds,welcomeParty} from './visitors.js';
import {controls} from './mmm/controls.js';
import {letterDraw} from './letters.js';
import {openMail} from './mail.js';

const $=id=>document.getElementById(id),cnv=$('cafe'),C=window.CONTENT, actions=$('actions'),pop=$('pop'),paper=$('paper');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const motes=lightMotes($('motes'));
if(!reduced)pointerLights();
const music=cafeMusic(C.bgm,notice);
let watch,lines,station;
const isSign=id=>id==='poster'||id==='stars';
let toast;
function notice(s){
 clearTimeout(toast);
 $('notice').textContent=s;
 $('notice').classList.add('on');
 toast=setTimeout(()=>$('notice').classList.remove('on'),2600)
}
function add(el,t,cls,txt){let b=document.createElement(t);if(cls)b.className=cls;if(txt)b.textContent=txt;el.append(b);return b}
function btn(el,text,fn,cl='primary'){const b=add(el,'button',cl,text);if(text)b.setAttribute('aria-label',text);b.onclick=fn;return b}
function actionTag(word,title,run,parent=actions){
 const tag=btn(parent,'',run,'action-tag');
 tag.setAttribute('aria-label',title);
 const en=add(tag,'em','',word);
 en.lang='en';en.setAttribute('aria-hidden','true');
 add(tag,'span','',title);
 return tag
}
function modal(k,t){
 pop.classList.remove('sealed-mail','mail-paper');
 paper.replaceChildren();add(paper,'div','kicker',k);
 if(t)add(paper,'h2','',t);
 if(!pop.open)pop.showModal();
 pop.scrollTop=0;
}
$('help').onclick=()=>{
 wish?.interrupt();friends?.release();
 modal('PLAVE · Happy Anniversary','逛店指南');
 add(paper,'p','','轻点玻璃门进店。拖动可转动视角，滚轮或双指缩放。点「近看」跟着 MMMM 走，用左右箭头换一只。拖动空白处可以转一整圈，右键拖动或双指平移可自由取景。点「回全景」复位。');
 // The guide keeps each object reachable by keyboard without a toolbar over the room.
 const guide=add(paper,'p');
 function place(key,name){
  if(view!==(isSign(key)?'shop':'room')||transition){guide.append(name);return}
  btn(guide,name,()=>{pop.close();go(key)},'guide-link')
 }
 guide.append('店外左侧的');place('poster','海报架');guide.append('可以换图，右侧的');
 place('stars','星星牌');guide.append('可以自由点灯。');
 add(guide,'br');
 guide.append('点');place('bar','甜品台');guide.append('请 MMMM 制作特饮，接过饮料收集小票。点');place('cake','蛋糕');
 guide.append('许愿。轻点蛋糕后方的');
 if(canLightSign()){
  const b=btn(guide,'Happy Anniversary',()=>{pop.close();anniversary.toggle()},'guide-link');
  b.setAttribute('aria-pressed',anniversary.lit)
 }else guide.append('Happy Anniversary');
 guide.append('，可以开关灯字。点');place('card','特典盒');guide.append('上方的挂画选成员，翻开小卡看视频。展台的「更换挂画」可以上传照片，仅当前标签页可见。点');
 place('tv','电视机');guide.append('看照片，打开');
 place('mail','红色邮筒');guide.append('读信。点沙发旁的');place('player','唱片机');guide.append('选歌。左上角可以返回，键盘也可按 Esc。');
 add(paper,'p','','轻点 MMMM、来回摸摸，或长按 0.6 秒。拖动可以换位置，松手放下。咪姆和姆莫相遇会抢草莓，姆啊和咪啊咪遇到谁都可能有惊喜。把它们俩拖到一起，先变装再贴贴！');
 add(paper,'p','','点「MMMM互动」可一起庆祝、合影。和五只都打过招呼，还有隐藏彩蛋。');
 let credit=add(paper,'div','credit');
 const link=(t,u)=>{let a=add(credit,'a','',t);a.href=u;a.target='_blank';a.rel='noreferrer'};
 credit.append('♫ '+C.bgm.artist+' · 点右上角的音符暂停或继续播放。');
 add(credit,'br');link('Birthday Café Template','https://github.com/cesiqoo814-png/birthday-cafe-template');credit.append(' · PLAVE fan project')
};
pop.querySelector('.close').onclick=()=>pop.close();
pop.onclick=e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}};
const nextLetter=letterDraw(C.letters);
function letter(){
 if(pop.open||transition||view!=='mail')return;
 openMail(pop,paper,nextLetter,reduced)
}
let current=0,tv,covers,wall;
const lastClip=new Map();
function cards(index=current){
 current=index;
 const name=names[index],clips=C.cardVideos[name];
 modal('PLAVE  ✦  '+(index+1)+' / '+names.length);
 const flip=btn(paper,'',turn,'');
 flip.id='flip';flip.setAttribute('aria-label',name+' 翻转小卡');flip.setAttribute('aria-pressed','false');
 const front=add(flip,'span','cardface front');
 front.append(covers[index]);
 const reverse=add(flip,'span','cardface rev');
 const video=add(reverse,'video');
 video.muted=video.defaultMuted=video.loop=video.playsInline=true;
 video.disablePictureInPicture=true;
 const tip=add(paper,'div','tip','轻点小卡翻面');
 function turn(){
  const playing=flip.classList.toggle('flipped');
  flip.setAttribute('aria-pressed',playing);
  tip.textContent='轻点小卡翻面';
  if(!playing){video.pause();return}
  const pool=clips.length>1?clips.filter(src=>src!==lastClip.get(name)):clips;
  const src=pool[Math.floor(Math.random()*pool.length)];
  lastClip.set(name,src);
  video.src=src;
  video.play().catch(error=>{
   if(error.name!=='AbortError'&&video.isConnected&&flip.classList.contains('flipped'))
    tip.textContent='视频暂时无法播放，轻点翻回重试';
  })
 }
 function stop(){
  pop.removeEventListener('close',stop);
  video.pause();video.removeAttribute('src');video.load()
 }
 pop.addEventListener('close',stop);
 btn(paper,'下一张',()=>{
  stop();cards((index+1)%names.length);
  paper.querySelector('.primary').focus({preventScroll:true})
 })
}
const backIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H4m7-7-7 7 7 7"/></svg>';
let scene,camera,renderer,front,doors,room,postbox,flames=[],candleLight,spot,litUp=true,view='shop',transition,base,orbit={a:0,t:0,z:1},dirty=true;
const V=(...xyz)=>new T.Vector3(...xyz),clamp=T.MathUtils.clamp;
const celebration=wishConfetti($('celebration'));
let wish;
function finishWish(){
 litUp=false;
 if(!reduced)celebration.start();
 music.sparkle();
 notice('PLAVE，周年快乐！');
 dirty=true;ui()
}
function relight(){
 if(litUp||transition)return;
 litUp=true;
 celebration.stop();
 music.stopSparkle();
 wish.reset();
 $('notice').classList.remove('on');
 dirty=true;ui()
}
function setupGrain(){
 const grain=document.createElement('canvas');grain.width=grain.height=150;
 const ctx=grain.getContext('2d'),pixels=ctx.createImageData(150,150);
 for(let n=0;n<pixels.data.length;n+=4){
  const v=Math.random()*255;
  pixels.data.set([v,v,v,40],n)
 }
 ctx.putImageData(pixels,0,0);
 document.querySelector('.grain').style.backgroundImage='url('+grain.toDataURL()+')'
}
function ui(){
 const shop=view==='shop',home=view==='room',sign=isSign(view);document.body.dataset.view=view;
 document.querySelector('.wordmark').hidden=!shop;$('back').hidden=shop;
 $('back').textContent=home&&(show?.active||watch?.changed)?'回全景':home||sign?'回店外':view==='tv'?'回展台':'回全景';$('back').insertAdjacentHTML('afterbegin',backIcon);
 actions.replaceChildren();actions.hidden=false;
 if(shop)actionTag('enter','推门进店',()=>go('room'));
 if(sign)signs.show(view,actions,()=>{dirty=true});
 if(home)friends.home();
 if(view==='mail')actionTag('letter','拆开信封',letter);
 if(view==='player'){
  actions.append(music.caption);
  actionTag('playlist','播放列表',music.openList);
  actions.lastElementChild.setAttribute('aria-haspopup','dialog');
 }
 if(view==='card'){
  add(actions,'div','room-hint','点挂画选小卡，点电视靠近看');
  const row=add(actions,'div','poster-row');
  actionTag('frame','更换挂画',()=>wall.show(actions,current,finishEditing),row);
  actionTag('card','打开特典盒',()=>cards(),row);
 }
 if(view==='tv'){
  actionTag(tv.paused?'play':'pause',tv.paused?'继续播放':'暂停播放',toggleTV);
 }
 if(view==='cake'){
  if(litUp)wish.mount(actions,actionTag);
  else actionTag('relight','再点亮一次',relight)
 }
 if(view==='bar')station.mount(actions);
}
function toggleTV(){tv.toggle();ui()}
function finishEditing(){
 wall.hide();ui();
 actions.querySelector('button').focus({preventScroll:true})
}
$('back').onclick=()=>{
 if(view==='room'&&show.active){friends.release();show.cancel();dirty=true;return}
 if(view==='room'&&watch.changed){clearTouches();watch.reset();return}
 go(view==='room'||isSign(view)?'shop':view==='tv'?'card':'room');
};
document.addEventListener('keydown',e=>{if(!e.defaultPrevented&&e.key==='Escape'&&!pop.open&&!music.isOpen&&view!=='shop'&&!transition)$('back').click()});
let animateParty,signs,deck,anniversary,friends,show;
function canLightSign(){return !transition&&(view==='room'||view==='cake')}
async function setup(){
 renderer=new T.WebGLRenderer({canvas:cnv,antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 scene=new T.Scene();camera=new T.PerspectiveCamera(33,1,.048,100);
 scene.add(new T.HemisphereLight(0xfff7f4,0xffe0e4,1.628));
 const sun=new T.DirectionalLight(0xfff1e5,1.92);sun.position.set(-5,9,6);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-8,right:8,bottom:-7,top:8,near:.1,far:29});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.016;sun.shadow.bias=-.00022;sun.shadow.radius=3;scene.add(sun);
 const fill=new T.DirectionalLight(0xfff7ff,.67);fill.position.set(5,3,4);scene.add(fill);
 const rim=new T.DirectionalLight(0xffd1b2,.65);rim.position.set(2,3,-4);scene.add(rim);
 const baseShadow=group(scene);
 for(let i=0;i<2;i++){
 const texture=document.createElement('canvas');texture.width=texture.height=128;let g=texture.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#642d2ad6');gr.addColorStop(.54,'#88494493');gr.addColorStop(1,'#b4656400');g.fillStyle=gr;g.fillRect(0,0,128,128);
 const m=plane(baseShadow,new T.MeshBasicMaterial({map:new T.CanvasTexture(texture),transparent:true,depthWrite:false}),.084,-.405,.916,17+i*4,11+i*3,true);m.renderOrder=-3}
 const gallery=roomScene(scene,C.slides);
 ({room,postbox,tv,covers,anniversary}=gallery);
 wall=wallEditor(gallery.wallMaps,covers,()=>{dirty=true});
 ({front,doors,signs}=makeShop(scene));
 signs.restore(()=>{dirty=true});
 deck=turntable(scene);
 const cake=anchor(scene,'cake'),counter=anchor(scene,'bar');
 candleLight=new T.PointLight('#ffac4a',.19*layout.cake[3]**2,2.1);candleLight.position.set(0,2.944,.073);cake.add(candleLight);
 for(let i=0;i<5;i++){
 let f=group(cake,(i-2)*.138,2.96-.039*Math.abs(i-2),-.028+.048*cos(i*1.57));flames.push(f);
 ball(f,new T.MeshBasicMaterial({color:'#ff9d36'}),0,0,0,.039,.089,.042);
 ball(f,lit,0,-.019,.02,.028,.055,.027);
 plane(f,halo,0,0,.069,.288,.301).renderOrder=9
 }
 wish=cakeWish(flames,candleLight,music,reduced,finishWish);
 station=baristaStation(counter,reduced,{add,btn,modal,paper,pop,refresh:()=>{dirty=true}});
 lines=sightLines(gallery.parts,postbox,deck.machine,counter,cake);
 // Targets are anchored to the real objects, so a change in orbit also moves each hit area.
 spot=new T.Group();
 spot.add(anniversary.targets);
 function target(id,x,y,z,w,h,d,local){
  let o=new T.Mesh(new T.BoxGeometry(w,h,d));
  o.position.set(x,y,z);o.name=id;
  (local?anchor(spot,local):spot).add(o)
 }
 target('bar',0,1.1,0,2.943,2.2,1.403,'bar');
 target('bar',-3.649,1.553,-2.51,2.17,3.106,1.13);
 target('bar',-4.97,2.66,-.528,.22,1.76,2.07);
 target('cake',0,.622,0,2.7,1.244,2.7,'cake');
 target('cake',0,2.106,0,1.677,1.824,1.677,'cake');
 target('card',0,.58,0,2.61,1.16,1.229,'card');
 target('card',-.918,1.4,.21,.744,.494,.46,'card');
 target('tv',tvCenter,1.708,.041,1.322,1.096,.836,'card');
 portraits.forEach(([x,y,z],i)=>target('print'+i,x,y,z+.035,.666,.874,.102));
 target('mail',0,1.144,.066,1.329,2.288,1.221,'mail');
 target('bar',0,.676,0,1.415,1.352,1.415,'tea');
 target('player',0,.51,0,1.32,1.02,1.03,'player');
 target('player',0,1.28,-.443,1.20,.82,.19,'player');
 target('shop',0,1.646,3.292,2.08,3.442,.43);
 spot.updateMatrixWorld(true);
 setupGrain();
 if(location.hash==='#room'){view='room';front.visible=false}
 animateParty=await welcomeParty(scene,reduced,{
  tv,toys:gallery.toys,cast:station.load,prepare:music.prepareWish,
  party(voice){if(!reduced)celebration.start();music.sparkle(voice)},
  stopParty(){celebration.stop();music.stopSparkle()},
  change(){dirty=true;if(view==='room'&&!transition)ui()}
 });
 show=animateParty.show;
 watch=observer(camera,show,()=>pose('room'),{add,btn,reduced,changed(){dirty=true;if(view==='room'&&!transition)ui()}});
 friends=controls(cnv,show,{actions,paper,pop,modal,btn,add,camera,watch,redraw:()=>{dirty=true}});
 for(let j=0;j<42;j++){let a=add(document.querySelector('.studio'),'span','dust',j%4?'✦':'✧');a.style.cssText='top:'+(j*47.401%99)+'%;left:'+(j*23.571%99)+'%;font-size:'+(10+(j*37%18))+'px'}
 document.querySelector('.studio').setAttribute('aria-hidden','true');resize();ui();$('loading').hidden=true;frame(0);
 music.start(view==='room')
}
function pose(id){
 const ratio=camera.aspect,small=ratio<.81,cakeScale=layout.cake[3];
 // center x/y/z, framed width/height, elevation, azimuth
 const data={
 shop:[0,small?2.93:2.484,3.274,small?11.88:13.5,8.949,.162,-.039],
 poster:[-3.841,.718,4.527,1.54,2.48,.098,.21],
 stars:[3.66,1.199,4.346,1.64,2.57,.048,-.221],
 room:[0,1.592,.154,small?12.924:15.8,10.249,.412,-.034],
 cake:[0,(small?2.18:2.44)*cakeScale,layout.cake[2],2.99*cakeScale,4.49*cakeScale,.347,.021],
 bar:[-2.836,1.34,-1.048,1.91,2.30,.265,.455],
 card:[3.628,2.139,-2.455,2.88,4.322,.112,-.125],
 tv:[layout.card[0]+tvCenter*layout.card[3],1.52,-2.07,1.46,1.57,.063,-.035],
 player:[layout.player[0],.80,layout.player[2],1.92,2.66,.558,-.52],
 mail:[-4.311,.849,1.962,1.512,2.228,.188,.408]
 }[id];
 let [x,y,z,w,h,el,az]=data;
 if(id==='bar'){
  // Leave the cup clear of the order slip in short and landscape views.
  if(innerHeight<=530&&ratio>=1.4){x+=.38*cos(az);z-=.38*sin(az)}
  else if(innerHeight<760&&ratio>.69){y-=.13;h=2.43}
 }
 const dist=Math.max(h,w/ratio)*.5/Math.tan(PI*camera.fov/360);
 return {center:V(x,y,z),r:dist,t:el,a:az}
}
function getCamera(id=view,fixed=false){
 if(id==='room'&&!fixed&&watch)return watch.shot();
 const {center,r,t,a}=pose(id),D=fixed?r:r*orbit.z,A=fixed?a:a+orbit.a,B=fixed?t:t+orbit.t;
 return {p:V(sin(A)*cos(B),sin(B),cos(A)*cos(B)).multiplyScalar(D).add(center),c:center}
}
function resize(){
 if(!renderer)return;
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();watch?.resize();
 motes.resize(innerWidth,innerHeight,pose('room').r);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.85,Math.sqrt(2700000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false);
 if(!transition)base=getCamera();dirty=true
}
window.addEventListener('resize',resize);
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
function tween(a,b,f){return {p:a.p.clone().lerp(b.p,f),c:a.c.clone().lerp(b.c,f)}}
function go(id){
 if(transition||pop.open||id===view)return;
 clearTouches();
 if(view==='room'&&show.busy){
  if(show.active?.stage)return;
  show.cancel();
 }
 if(wall.active)wall.hide();
 if(id==='cake')music.prepareWish();
 if(view==='cake'){wish.leave();celebration.stop();music.stopSparkle()}
 const old=view,cross=(id==='shop'&&old==='room')||(old==='shop'&&id==='room');
 signs.hide();
 anniversary.hover(false);
 document.querySelector('.wordmark').hidden=true;
 if(cross){
  music.door(id==='room');
 }
 const length=cross?(old==='shop'?arrivalSeconds*1000:2340):930;
 watch.reset(true);
 if(id==='bar'||old==='bar')station.transition(id==='bar');
 orbit={a:0,t:0,z:1};transition={start:performance.now(),from:base,id,old,cross,duration:reduced?1:length};
 document.body.dataset.view='moving';actions.classList.add('viewing');$('back').hidden=true;$('notice').classList.remove('on');cnv.style.cursor='default';
}
function update(time){
 const {start,id,from,old,duration,cross}=transition;
 let t=clamp((time-start)/duration,0,1),to=getCamera(id);
 if(cross){
 let u=old==='shop'?t:1-t;
 // Hinge the doors inward, enter at eye level, then lift back to the dollhouse view.
 const entering=old==='shop';
 const cut=entering?.635:.595;
 const gate={p:V(0,entering?1.9:1.638,2.83),c:V(0,entering?1.99:1.541,-.673)};
 const opening=entering?smooth(u/.20):smooth((u-.08)/.374);
 doors[0].rotation.y=opening*1.86;doors[1].rotation.y=-opening*1.86;
 if(front.visible!==(u<cut)){front.visible=u<cut;renderer.shadowMap.needsUpdate=true}
 if(entering&&u<cut){
  // Hold the threshold in frame while the five guests turn and file in.
  const d=Math.max(6.35,4.45/camera.aspect);
  const low={p:V(0,1.01+d*.265,3.53+d),c:V(0,.94,3.55)};
  base=u<.385?tween(from,low,smooth(u/.385)):tween(low,gate,smooth((u-.385)/(cut-.385)));
 }else if(u<cut)base=tween(to,gate,smooth(u/cut));
 else base=tween(gate,entering?to:from,smooth((u-cut)/(1-cut)));
 }else base=tween(from,to,smooth(t));
 if(old==='bar'||id==='bar'){
   const f=(id==='bar'?smooth(t):1-smooth(t));
   station.fade(f);
   postbox.visible=f<.12;
   if((f<.12)!==postbox.userData.wasVisible){renderer.shadowMap.needsUpdate=true;postbox.userData.wasVisible=postbox.visible}
 }
 if(t>=1){
  const print=transition.print;
  view=id;transition=null;actions.classList.remove('viewing');base=getCamera();ui();renderer.shadowMap.needsUpdate=true;
  if(print!==undefined)cards(print)
 }
 dirty=true
}
let last=0;
function frame(time){
 requestAnimationFrame(frame);
 if(transition)update(time);
 if(tv.tick(time))dirty=true;
 if(deck(time,music.track,music.playing,reduced,!front.visible))dirty=true;
 if(signs.tick(time,view,reduced))dirty=true;
 if(anniversary.tick(time,reduced))dirty=true;
 friends.tick(time);
 if(animateParty(time,view,transition,pop.open&&!transition))dirty=true;
 if(!transition&&view==='room'){
  if(watch.tick(time))dirty=true;
  base=watch.shot();
 }
 if(view==='bar'&&!transition&&station.tick(time,pop.open))dirty=true;
 if(view==='cake'&&!transition&&!pop.open&&wish.tick(time))dirty=true;
 if(!litUp||show.active?.kind==='party')celebration.draw(time);
 if(!reduced&&litUp&&!wish.blowing&&!front.visible&&time-last>65&&!pop.open){
  last=time;flames.forEach((a,i)=>{a.scale.y=.963+.102*sin(time*.013+i*6.7);a.rotation.z=.105*sin(time*.008+i*.64)});dirty=true
 }
 if(dirty){
  const indoor=view==='room'&&!transition;
  const shot=indoor?friends.frame(base,camera,tween,()=>getCamera('tv',true)):base;
  const tracking=indoor&&watch.id>=0&&!show.active;
  lines.update(shot,indoor,tracking);
  if(tracking)animateParty.clearView(watch.id,shot.p);
  camera.position.copy(shot.p);camera.lookAt(shot.c);renderer.render(scene,camera);
  friends.draw(camera,indoor);
  signs.project(camera);
  motes.follow(camera,shot.c);
  if(!transition&&(view==='room'||view==='shop')){
   const enlarged=indoor?watch.changed:orbit.z<.9||Math.abs(orbit.t)>.15||Math.abs(orbit.a)>.24;
   if(indoor&&!show.active){
    const label=enlarged?'回全景':'回店外';
    if($('back').lastChild?.nodeValue!==label)$('back').lastChild.nodeValue=label;
   }
   $('greeting').classList.toggle('faded',enlarged)
  }
  dirty=false
 }
}
const pointers=new Map(),ray=new T.Raycaster();let moved,startXY,pinch,panGesture;
function gap(){let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function hit(e){
 const v=new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
 ray.setFromCamera(v,camera);
 if(view==='shop'||isSign(view)){
  const board=ray.intersectObjects(signs.targets,false)[0];
  if(board)return board.object.name;
  if(view!=='shop')return;
 }
 const item=ray.intersectObjects(spot.children,true).find(({object})=>
  !(view==='room'&&lines.hidden(object.name))&&(object.name==='anniversary'?canLightSign():(view==='shop')===(object.name==='shop')));
 if(view==='room'){
  if(show.active?.stage)return;
  const i=animateParty.pick(ray.ray,item?.distance??Infinity);
  if(i>=0)return 'guest'+i;
  if(show.active)return;
 }
 return item?.object.name
}
function zoom(f,x=innerWidth/2,y=innerHeight/2,aim=true){
 if(!base||transition||show?.active||show?.dragging)return;
 if(view==='room'){
  const target=f<1&&aim&&watch.id<0?hit({clientX:x,clientY:y}):null;
  watch.zoom(f,2*x/innerWidth-1,1-2*y/innerHeight,target?.startsWith('guest')?Number(target.slice(5)):-1);
 }else{
  orbit.z=clamp(orbit.z*f,view==='shop'?.71:isSign(view)?.84:.721,1.27);base=getCamera();
 }
 dirty=true;
}
cnv.onwheel=e=>{
 e.preventDefault();wish?.release();
 const units=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
 zoom(Math.exp(clamp(e.deltaY*units*(view==='room'?.0017:.00089),-.66,.66)),e.clientX,e.clientY);
};
document.addEventListener('keydown',e=>{
 if(view!=='room'||transition||pop.open||music.isOpen||show.active||e.ctrlKey||e.metaKey||e.altKey)return;
 if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1.26:1/1.26,undefined,undefined,false);
 else if(watch.id>=0&&['ArrowLeft','ArrowRight'].includes(e.key))watch.track(watch.id+(e.key==='ArrowLeft'?-1:1));
 else if(e.key==='0')watch.reset();else return;
 e.preventDefault();
});
cnv.oncontextmenu=e=>{if(view==='cake'||view==='room')e.preventDefault()};
cnv.onpointerdown=e=>{
 if(!base||transition)return;
 anniversary.hover(false);
 cnv.setPointerCapture(e.pointerId);
 if(!pointers.size){panGesture=e.button===2||e.shiftKey;startXY=[e.clientX,e.clientY];moved=false}else{moved=true;wish.release();friends.release()}
 if(view==='room'&&!moved&&!panGesture&&e.button===0){
  const target=hit(e);
  if(target?.startsWith('guest'))friends.down(e,Number(target.slice(5)));
 }
 const blowing=!moved&&view==='cake'&&litUp&&e.button===0&&hit(e)==='cake';
 if(blowing)wish.hold(e.pointerId);
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,blowing});
 if(pointers.size===2){
  const [a,b]=pointers.values();
  pinch={x:(a.x+b.x)/2,y:(a.y+b.y)/2,gap:gap(),pan:false,started:false};
 }
};
cnv.onpointermove=e=>{
 if(!base||transition)return;
 const a=pointers.get(e.pointerId);
 if(!a){
  const id=hit(e);signs.hover(id);
  anniversary.hover(id==='anniversary'&&e.pointerType==='mouse');
  cnv.style.cursor=id&&!isSign(view)?'pointer':'grab';return
 }
 const dx=e.clientX-a.x,dy=e.clientY-a.y,len=pointers.size===2?gap():0;
 a.x=e.clientX;a.y=e.clientY;
 if(friends.move(e)||show.active)return;
 if(len>0&&pinch){
  const [u,v]=pointers.values(),x=(u.x+v.x)/2,y=(u.y+v.y)/2,g=Math.max(1,gap());
  if(!pinch.started&&Math.abs(g-pinch.gap)>3)pinch.started=true;
  if(view==='room'&&!pinch.pan&&!pinch.started&&Math.hypot(x-pinch.x,y-pinch.y)>9)pinch.pan=true;
  if(view==='room'&&(pinch.pan||watch.id<0))watch.pan(dx/2,dy/2,innerHeight);
  zoom(len/g,x,y,!pinch.pan);
  return;
 }
 if(Math.hypot(a.x-startXY[0],a.y-startXY[1])>(a.blowing?11:5)){
  moved=true;wish.release(e.pointerId)
 }
 if(!moved)return;
 cnv.style.cursor='grabbing';
 if(view==='room'){
  if(panGesture)watch.pan(dx,dy,innerHeight);
  else watch.rotate(dx,dy,innerWidth,innerHeight);
  dirty=true;return;
 }
 let outside=view==='shop';
 const max=outside?.41:isSign(view)?.34:view==='player'?.54:.56;
 orbit.a=clamp(orbit.a-dx*2.2/innerWidth,-max,max);
 orbit.t=clamp(orbit.t+dy*1.374/innerHeight,outside?-.128:view==='player'?-.31:-.092,outside?.283:isSign(view)?.22:.61);
 base=getCamera();dirty=true
};
cnv.onpointercancel=cnv.onlostpointercapture=e=>{
 if(pointers.delete(e.pointerId)){friends?.release();moved=true}
 wish?.release(e.pointerId)
};
cnv.onpointerleave=()=>anniversary?.hover(false);
function clearTouches(){pointers.clear();friends?.release();wish?.release();anniversary?.hover(false)}
window.addEventListener('blur',clearTouches);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clearTouches();wish?.interrupt(true)}
});
window.addEventListener('pagehide',()=>{clearTouches();wish?.interrupt()});
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&view==='cake'&&litUp&&!transition&&!pop.open&&!e.target.closest('button')){
  e.preventDefault();if(!e.repeat)wish.hold('keyboard')
 }
});
document.addEventListener('keyup',e=>{if(e.code==='Space')wish?.release('keyboard')});
cnv.onpointerup=e=>{
 const blowing=pointers.get(e.pointerId)?.blowing;
 wish?.release(e.pointerId);
 if(!pointers.delete(e.pointerId)||friends.release(e)||blowing||moved||transition||pointers.size||show.active)return;
 let id=hit(e);
 if(id?.startsWith('guest'))return;
 if(id==='anniversary'){anniversary.toggle();return}
 if(view==='shop'){if(id)go(id==='shop'?'room':id);return}
 if(isSign(view)){if(id!==view)go('shop');return}
 if(wall.active){
  if(id?.startsWith('print'))wall.select(Number(id.slice(5)));
  return
 }
 if(view==='tv'){if(id==='tv')toggleTV();else go('card');return}
 if((view==='room'||view==='card')&&id?.startsWith('print')){
  const index=Number(id.slice(5));
  if(view==='room'){go('card');transition.print=index}
  else cards(index);
  return
 }
 if(view==='card'&&id==='tv'){go('tv');return}
 if(view==='room'){if(id&&watch.id<0&&!panGesture)go(id);return}
 if(view==='bar'&&(id==='bar'||station.hit(ray.ray))){station.press();return}
 if(id!==view&&!(view==='bar'&&id==='mail')){go('room');return}
 if(view==='player')music.openList();
 if(view==='cake'&&!litUp)relight();if(view==='card')cards();if(view==='mail')letter();
};
Promise.allSettled([document.fonts.load('48px Sofia'),document.fonts.load('italic 44px Cormorant')]).then(async()=>{
 try{await setup()}catch(e){$('loading').textContent='暂时无法加载 3D 场景，请检查模型文件和浏览器硬件加速。';console.error(e)}
});


