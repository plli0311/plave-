// These layers follow the fold of the little cream envelope on the postbox.
// The paper can rise between its back and its front pocket.
const envelope=`
 <div class="post-envelope">
  <div class="post-lining" aria-hidden="true"></div>
  <div class="post-slip" aria-hidden="true"><i>To PLLI, with love</i></div>
  <div class="post-pocket" aria-hidden="true">
   <svg viewBox="0 0 420 258">
    <defs>
     <linearGradient id="pocketTone" x2="0" y2="1">
      <stop stop-color="#ffe1d5"/><stop offset=".86" stop-color="#fff3e4"/><stop offset="1" stop-color="#ffe6db"/>
     </linearGradient>
     <path id="postCurl" d="M12 228 Q25 228 24 241 C24 222 49 226 44 235 C41 240 34 235 39 232 M51 235H92"/>
    </defs>
    <path d="M0 0 210 137 420 0V258H0Z" fill="#ffe8dc"/>
    <path d="M-5 259 193 113Q210 101 227 113L425 259" stroke="#d49683" stroke-width="3" fill="url(#pocketTone)"/>
    <path d="M0 257 194 118Q210 106 226 118L420 257" fill="none" stroke="#fffaf4" stroke-width="3"/>
    <rect x="9" y="9" width="402" height="240" rx="4" fill="none" stroke="#cb8f78" opacity=".72"/>
    <g fill="none" stroke="#bd795f" opacity=".78">
     <use href="#postCurl"/><use href="#postCurl" transform="translate(420 0) scale(-1 1)"/>
    </g>
    <path d="m100 229 2 4 4 2-4 2-2 4-2-4-4-2 4-2zm220 0 2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#d29373"/>
   </svg>
   <span>To PLLI, with love</span>
  </div>
  <div class="post-flap" aria-hidden="true">
   <svg viewBox="0 0 420 154">
    <defs>
     <linearGradient id="flapTone" x2="0" y2="1">
      <stop stop-color="#fffaf0"/><stop offset=".53" stop-color="#fff1e6"/><stop offset="1" stop-color="#ffd6cd"/>
     </linearGradient>
    </defs>
    <path d="M0 10Q0 0 10 0H410Q420 0 420 10L229 144Q210 157 191 144Z" fill="url(#flapTone)" stroke="#cd9177" stroke-width="2"/>
    <path d="M10 10H410L226 137Q210 148 194 137Z" fill="none" stroke="#c28667" opacity=".85"/>
    <path d="M35 19H385L224 129Q210 140 196 129Z" fill="none" stroke="#dc9a91" stroke-dasharray="2 4"/>
    <path d="M111 55h28m142 0h28" stroke="#cc9376"/>
    <path d="m147 48 2 5 5 2-5 2-2 5-2-5-5-2 5-2zm126 0 2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#d58a78"/>
   </svg>
   <div>PLAVE</div>
  </div>
  <button type="button" class="wax-seal" aria-label="揭开封蜡" aria-describedby="seal-hint">
   <svg viewBox="0 0 96 96" aria-hidden="true">
    <defs>
     <linearGradient id="waxRim" x1=".28" x2=".7" y2="1">
      <stop stop-color="#ffabb4"/><stop offset=".16" stop-color="#ca3957"/><stop offset=".42" stop-color="#f37280"/>
      <stop offset=".75" stop-color="#be2648"/><stop offset="1" stop-color="#80192e"/>
     </linearGradient>
     <radialGradient id="waxCore" cx=".42" cy=".7" r=".71">
      <stop stop-color="#e35970"/><stop offset=".72" stop-color="#bf2c4c"/><stop offset="1" stop-color="#8c1c36"/>
     </radialGradient>
    </defs>
    <path d="M39 5Q51 0 60 7C67 10 70 6 76 14S78 24 86 29Q93 34 90 47C90 53 96 58 88 67S86 75 74 79Q69 81 65 87C59 94 52 89 45 91S30 93 24 85Q21 80 15 78C6 75 11 66 6 60S3 49 5 44C8 35 2 31 12 26Q17 22 20 15C24 6 33 9 39 5Z"
          fill="url(#waxRim)" stroke="#a6324b" stroke-width="1.2"/>
    <circle cx="48" cy="48" r="35" fill="#912139" stroke="#ffb69b" stroke-width="1"/>
    <circle cx="48" cy="49" r="32.5" fill="url(#waxCore)" stroke="#f88a89" stroke-width="1.7"/>
    <circle cx="48" cy="49" r="29" fill="none" stroke="#ffd4ac" stroke-width="1.4" stroke-dasharray=".1 4.05" stroke-linecap="round"/>
    <path d="M13 36Q22 15 39 12M75 21l3 4" fill="none" stroke="#ffe0d2" stroke-width="2.5" opacity=".75" stroke-linecap="round"/>
   </svg>
   <span aria-hidden="true">P</span>
  </button>
  <span class="room-hint" id="seal-hint">轻点封蜡，展开信纸</span>
 </div>`;

export function openMail(dialog,paper,draw,reduced){
 const events=new AbortController(),options={signal:events.signal};
 let frame,unsealed=false;
 paper.innerHTML=envelope;
 const shell=paper.querySelector('.post-envelope'),seal=shell.querySelector('.wax-seal');
 dialog.classList.remove('mail-paper');
 dialog.classList.add('sealed-mail');
 dialog.setAttribute('aria-label','给 PLLI 的信');
 dialog.addEventListener('close',()=>{
  events.abort();
  cancelAnimationFrame(frame);
  if(dialog.open)return;
  dialog.classList.remove('sealed-mail','mail-paper');
  dialog.removeAttribute('aria-label');
  paper.replaceChildren()
 },{once:true});
 dialog.showModal();
 seal.focus({preventScroll:true});

 function read(){
  if(!dialog.open||!paper.contains(shell))return;
  const initial=shell.querySelector('.post-slip').getBoundingClientRect();
  const {body,fromName,heart}=draw();
  dialog.classList.replace('sealed-mail','mail-paper');
  paper.innerHTML=`<div class="kicker">To PLLI, with love</div>
   <div class="letter" tabindex="0" role="region" aria-label="信件正文"></div>
   <p class="sign"></p><button type="button" class="primary">收好这封信</button>`;
  const sheet=paper.querySelector('.letter'),sign=paper.querySelector('.sign'),done=paper.querySelector('.primary');
  for(const paragraph of body){
   const line=document.createElement('p');
   line.textContent=paragraph;
   sheet.append(line)
  }
  sign.textContent='— '+fromName;
  const symbol=document.createElement('span');
  symbol.className='member-heart';symbol.textContent=heart;
  sign.append(symbol);
  done.onclick=()=>dialog.close();
  sheet.focus({preventScroll:true});
  if(reduced)return;

  // Match the size and position of the slip in the envelope before unfolding.
  const end=dialog.getBoundingClientRect();
  const lines=[...sheet.children];
  const rule=parseFloat(getComputedStyle(lines[0]).lineHeight);
  const rows=lines.flatMap(p=>Array.from({length:Math.round(p.offsetHeight/rule)},(_,i)=>({p,y:i*rule})));
  const dx=initial.left-end.left+(initial.width-end.width)/2;
  const dy=initial.top-end.top+(initial.height-end.height)/2;
  const start='translate('+dx+'px,'+dy+'px) scale('+initial.width/end.width+','+initial.height/end.height+')';
  const unfolding=[
   dialog.animate([{transform:start},{transform:'none'}],{duration:610,easing:'cubic-bezier(.22,.78,.24,1)'}),
   ...[dialog.querySelector('.close'),paper.querySelector('.kicker')].map(el=>
    el.animate([{opacity:0},{opacity:1}],{delay:235,duration:300,fill:'backwards'}))
  ];
  for(const line of lines)line.style.opacity='0';
  sign.style.opacity='0';done.style.visibility='hidden';
  let finished=false;
  function revealAll(){
   if(finished)return;
   finished=true;
   cancelAnimationFrame(frame);
   unfolding.forEach(animation=>animation.finish());
   for(const el of lines){el.style.removeProperty('mask-image');el.style.removeProperty('opacity')}
   sign.style.removeProperty('opacity');done.style.removeProperty('visibility');
   sign.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:440});
   done.animate([{opacity:0},{opacity:1}],{duration:440})
  }
  // Each line's interval includes its fade, then a pause for reading.
  const duration=1000,fade=400;
  let row=0,elapsed=-540,last=performance.now();
  function write(now){
   if(!dialog.open||!paper.contains(sheet))return;
   // A suspended tab should not fast-forward through the unread lines.
   const before=elapsed;
   elapsed+=Math.min(100,Math.max(0,now-last));
   last=now;
   const {p,y}=rows[row];
   if(before<fade&&elapsed>=0){
    const alpha=Math.min(1,elapsed/fade);
    p.style.opacity='1';
    p.style.maskImage='linear-gradient(black '+y+'px,rgba(0,0,0,'+alpha+') 0 '+(y+rule)+'px,transparent 0)';
   }
   if(elapsed>=duration){
    row++;
    if(row===rows.length){
     revealAll();
     return
    }
    elapsed-=duration
   }
   frame=requestAnimationFrame(write)
  }
  frame=requestAnimationFrame(write);
  paper.addEventListener('click',revealAll,options);
  sheet.addEventListener('keydown',event=>{
   if(!finished&&(event.key==='Enter'||event.key===' ')){event.preventDefault();revealAll()}
  },options);
  window.addEventListener('resize',revealAll,options);
  events.signal.addEventListener('abort',()=>unfolding.forEach(animation=>animation.cancel()),{once:true})
 }
 seal.onclick=()=>{
  if(unsealed)return;
  unsealed=true;
  if(reduced){read();return}
  seal.setAttribute('aria-disabled','true');
  shell.addEventListener('animationend',event=>{
   if(event.animationName==='post-rise')read()
  },options);
  shell.classList.add('unsealing')
 }
}
