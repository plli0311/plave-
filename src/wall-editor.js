import {names} from './patisserie.js';
import {loadImage,renderPhoto,scaledCopy} from './poster-picker.js';

export function wallEditor(maps,covers,redraw){
 const slots=maps.map((map,i)=>({
  map,original:covers[i],key:'plave.cafe.wall.'+names[i],
  image:null,contain:true,revision:0,temporary:false
 }));
 let selected=0,active=false;
 const root=document.createElement('div');
 root.className='poster-picker wall-editor';
 root.innerHTML=`
  <div class="photo-tools">
   <span class="room-hint" role="status"></span>
   <button type="button" class="fit" hidden></button>
   <button type="button" class="reset" hidden>恢复原画</button>
   <button type="button" class="finish">完成</button>
  </div>
  <div class="poster-row">
   <div class="poster-thumbs" role="group" aria-label="选择挂画"></div>
   <input hidden type="file" accept="image/jpeg,image/png,image/webp,image/avif">
   <button type="button" class="action-tag"><em lang="en" aria-hidden="true">upload</em><span>上传图片</span></button>
  </div>`;
 const input=root.querySelector('input'),upload=root.querySelector('.action-tag');
 const status=root.querySelector('[role=status]'),fit=root.querySelector('.fit'),reset=root.querySelector('.reset');
 const thumbs=slots.map(({map},i)=>{
  const button=document.createElement('button');
  button.type='button';
  button.title=names[i];
  button.setAttribute('aria-label',names[i]+' 挂画');
  button.onclick=()=>select(i);
  const img=new Image();
  img.alt='';img.src=map.image.toDataURL();
  button.append(img);
  root.querySelector('.poster-thumbs').append(button);
  return button
 });
 function refresh(message){
  const slot=slots[selected];
  thumbs.forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
  status.textContent=message||names[selected]+(slot.temporary?' · 未保存':slot.image?'':' · 选好后上传');
  fit.hidden=reset.hidden=!slot.image;
  fit.textContent=slot.contain?'铺满':'显示全图';
 }
 function select(i){selected=i;refresh()}
 function paint(i){
  const slot=slots[i],canvas=slot.map.image,ctx=canvas.getContext('2d');
  if(slot.image)renderPhoto(ctx,slot.image,slot.contain);
  else ctx.drawImage(slot.original,0,0);
  slot.map.needsUpdate=true;
  thumbs[i].firstChild.src=canvas.toDataURL('image/jpeg',.85);
  if(i===selected)refresh();
  redraw()
 }
 function apply(i){
  const slot=slots[i];
  try{
   if(slot.image)sessionStorage.setItem(slot.key,JSON.stringify({
    src:slot.image.toDataURL('image/jpeg',.86),contain:slot.contain
   }));
   else sessionStorage.removeItem(slot.key);
   slot.temporary=false;
  }catch{slot.temporary=true}
  paint(i)
 }
 // Keep uploads in the current tab, even when the room is reopened after a reload.
 slots.forEach(async(slot,i)=>{
  try{
   const saved=JSON.parse(sessionStorage.getItem(slot.key));
   if(!saved?.src?.startsWith('data:image/jpeg;base64,'))return;
   const image=await loadImage(saved.src);
   if(slot.revision)return;
   slot.image=image;slot.contain=saved.contain;
   paint(i)
  }catch{ /* A missing or unavailable session copy leaves the cake print intact. */ }
 });
 upload.onclick=()=>input.click();
 input.onchange=async()=>{
  const file=input.files[0],i=selected,slot=slots[i];
  input.value='';
  if(!active||!file)return;
  if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type)){
   refresh('请选择 JPG、PNG、WebP 或 AVIF');return
  }
  const revision=++slot.revision,url=URL.createObjectURL(file);
  try{
   const img=await loadImage(url);
   if(revision!==slot.revision)return;
   slot.image=scaledCopy(img,1080);
   slot.contain=true;
   apply(i);
  }catch{if(i===selected&&revision===slot.revision)refresh('图片无法打开，请换一张')}
  finally{URL.revokeObjectURL(url)}
 };
 fit.onclick=()=>{
  const slot=slots[selected];
  slot.contain=!slot.contain;apply(selected)
 };
 reset.onclick=()=>{
  const slot=slots[selected];
  slot.revision++;slot.image=null;apply(selected);
  upload.focus({preventScroll:true})
 };
 return {
  get active(){return active},
  select,
  show(actions,index,done){
   active=true;select(index);actions.replaceChildren(root);
   root.querySelector('.finish').onclick=done;
   thumbs[index].focus({preventScroll:true});
  },
  hide(){active=false;root.remove()}
 }
}
