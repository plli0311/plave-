function shuffle(items){
 for(let i=items.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [items[i],items[j]]=[items[j],items[i]];
 }
 return items;
}

// Shuffle each member's letters first. Each pass then draws one letter
// per member in a new order, keeping the boundary between passes distinct.
export function letterDraw(letters){
 const byMember=new Map();
 letters.forEach(({fromName},i)=>{
  if(!byMember.has(fromName))byMember.set(fromName,[]);
  byMember.get(fromName).push(i);
 });
 let queue=[],previous='';
 const key='plave.mail.'+letters.map(l=>l.fromName).join('.');
 try{
  const saved=JSON.parse(sessionStorage.getItem(key));
  if(saved&&Array.isArray(saved.queue)&&saved.queue.every(i=>Number.isInteger(i)&&letters[i])){
   queue=saved.queue;previous=saved.previous;
  }
 }catch{}
 function refill(){
  const groups=Array.from(byMember.values(),ids=>shuffle([...ids]));
  let last=previous;
  while(groups.some(ids=>ids.length)){
   const pass=shuffle(groups.filter(ids=>ids.length).map(ids=>ids.pop()));
   if(pass.length>1&&letters[pass[0]].fromName===last){
    const i=1+Math.floor(Math.random()*(pass.length-1));
    [pass[0],pass[i]]=[pass[i],pass[0]];
   }
   queue.push(...pass);
   last=letters[pass.at(-1)].fromName;
  }
 }
 return ()=>{
  if(!queue.length)refill();
  const next=letters[queue.shift()];
  previous=next.fromName;
  try{sessionStorage.setItem(key,JSON.stringify({queue,previous}))}catch{}
  return next;
 };
}
