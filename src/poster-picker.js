import {poster,names} from './patisserie.js';

function button(parent,title,fn,css=''){
 const b=document.createElement('button');
 b.className=css;b.type='button';b.setAttribute('aria-label',title);b.title=title;
 b.onclick=fn;parent.append(b);return b;
}

// Retain just the current choice and one downsampled photo in this tab.
// A storage restriction should never keep a visitor from switching prints.
const storageKey='plave.cafe.poster.v15';
function savedChoice(){
 try{return JSON.parse(sessionStorage.getItem(storageKey))||{}}catch{return {}}
}
export function loadImage(src){
 const img=new Image();
 img.src=src;
 return img.decode().then(()=>img);
}
export function renderPhoto(ctx,img,contain){
 const w=ctx.canvas.width,h=ctx.canvas.height;
 const scale=(contain?Math.min:Math.max)(w/img.width,h/img.height);
 const width=img.width*scale,height=img.height*scale;
 ctx.fillStyle='#fff7ee';ctx.fillRect(0,0,w,h);
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(img,(w-width)*.5,(h-height)*.5,width,height);
}
export function scaledCopy(img,maxSide=1800){
 const c=document.createElement('canvas');
 const scale=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));
 c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));
 renderPhoto(c.getContext('2d'),img,true);
 return c;
}

export function posterPicker(art,presets){
 const texture=art.map,canvas=texture.image,ctx=canvas.getContext('2d');
 const original=document.createElement('canvas');
 original.width=canvas.width;original.height=canvas.height;
 original.getContext('2d').drawImage(canvas,0,0);
 const entries=[{name:'周年原图',image:original}];
 const saved=savedChoice();
 let photo,selected=0,fit=false,draw=()=>{},active=false,generation=0;
 for(const p of presets){
  if(p.src)entries.push({name:p.name||'海报 '+entries.length,src:p.src});
  else if(names[p.member]){
   const m=poster(p.member);
   entries.push({name:names[p.member],image:m.map.image});
   m.map.dispose();m.dispose();
  }
 }
 const ui=document.createElement('div');ui.className='poster-picker';
 const tools=document.createElement('div');tools.className='photo-tools';
 const status=document.createElement('span');status.className='room-hint';
 status.setAttribute('role','status');tools.append(status);
 const fitBtn=button(tools,'完整显示',()=>{fit=!fit;apply()});
 const removeBtn=button(tools,'移除上传的图片',()=>{
  generation++;photo=null;selected=0;fit=false;apply();input.value='';
  buttons[0].focus({preventScroll:true});
 });
 removeBtn.textContent='移除';
 const row=document.createElement('div');row.className='poster-row';
 const strip=document.createElement('div');strip.className='poster-thumbs';
 row.append(strip);
 const input=document.createElement('input');
 input.type='file';input.accept='image/jpeg,image/png,image/webp,image/avif';input.hidden=true;
 const buttons=entries.map((p,i)=>{
  const b=button(strip,p.name,()=>choose(i));
  const img=new Image();img.alt='';img.src=p.src||p.image.toDataURL();
  b.append(img);return b;
 });
 const up=button(row,'上传图片',()=>input.click(),'action-tag');
 up.innerHTML='<em lang="en" aria-hidden="true">upload</em><span>上传图片</span>';
 ui.append(tools,row,input);
 function refresh(msg){
  const custom=!!photo;
  fitBtn.hidden=removeBtn.hidden=!custom;
  fitBtn.textContent=fit?'铺满海报':'完整显示';
  fitBtn.title=fitBtn.textContent;fitBtn.setAttribute('aria-label',fitBtn.textContent);
  status.textContent=msg||(custom?'仅本标签页可见':'选择海报 · '+entries[selected].name);
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',!custom&&selected===i));
  up.setAttribute('aria-pressed',custom);
 }
 function apply(persist=true){
  renderPhoto(ctx,photo||entries[selected].image,!!photo&&fit);
  texture.needsUpdate=true;refresh();draw();
  if(!persist)return;
  try{
   sessionStorage.removeItem(storageKey);
   sessionStorage.setItem(storageKey,JSON.stringify({selected,fit,photo:photo?.toDataURL('image/jpeg',.89)}));
  }catch{if(photo)refresh('仅本次预览可见')}
 }
 async function choose(i,persist=true){
  const token=++generation,entry=entries[i];
  try{
   if(!entry.image)entry.image=await loadImage(entry.src);
   if(token!==generation)return;
   photo=null;selected=i;fit=false;apply(persist);
  }catch{if(token===generation)refresh('海报加载失败，请换一张')}
 }
 async function importPhoto(src,restore=false){
  const token=++generation;
  try{
   const img=await loadImage(src);
   if(token!==generation)return;
   const copy=scaledCopy(img);
   photo=copy;fit=restore?!!saved.fit:img.width>=img.height;
   selected=0;apply(!restore);
  }catch{if(token===generation)refresh('图片无法打开，请换一张')}
 }
 input.onchange=async()=>{
  const file=input.files[0];input.value='';
  if(!file||!active)return;
  if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type)){refresh('请选择 JPG、PNG、WebP 或 AVIF 图片');return}
  const url=URL.createObjectURL(file);
  try{await importPhoto(url)}finally{URL.revokeObjectURL(url)}
 };
 function show(actions,redraw){
  active=true;draw=redraw;actions.append(ui);refresh();
  if(!photo)buttons[selected].scrollIntoView({inline:'nearest',block:'nearest'});
 }
 function restore(redraw){
  draw=redraw;
  if(saved.photo?.startsWith('data:image/jpeg;base64,'))importPhoto(saved.photo,true);
  else if(entries[saved.selected])choose(saved.selected,false);
 }
 return {show,restore,hide(){active=false}};
}
