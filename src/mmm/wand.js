import * as T from 'three';

export function starWand(){
 const root=new T.Group()
 function mesh(g,c,x,y,z){
   const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.3}))
   m.position.set(x,y,z);root.add(m);return m
 }
 mesh(new T.CylinderGeometry(.021,.021,.51,24),0xd7799e,0,.119,0)
 const shape=new T.Shape()
 const p=Array.from({length:10},(_,j)=>{
   const r=j%2?.079:.161
   return new T.Vector2(r*Math.sin(j*Math.PI/5),r*Math.cos(j*Math.PI/5))
 })
 for(let i=0;i<10;i++){
   const a=p[i],b=p[(i+1)%10],c=p[(i+9)%10]
   const v=a.clone().lerp(c,.18),w=a.clone().lerp(b,.18)
   if(!i)shape.moveTo(v.x,v.y);else shape.lineTo(v.x,v.y)
   shape.quadraticCurveTo(a.x,a.y,w.x,w.y)
 }
 shape.closePath()
 const star=mesh(new T.ExtrudeGeometry(shape,{depth:.038,bevelEnabled:true,bevelThickness:.025,bevelSize:.018,bevelSegments:5}),0xffc761,0,.408,-.019)
 star.rotation.x=-.55
 mesh(new T.SphereGeometry(.04,24,16),0xf49baf,0,-.138,0)
 mesh(new T.SphereGeometry(.042,24,16),0xfff0dd,0,.25,0)
 root.rotation.x=.43;root.position.set(.015,-.006,.022);root.name='Preview wand';root.visible=false;return root
}
