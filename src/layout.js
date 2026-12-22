// Local frames are shared by the room meshes, movable props, hit areas and close-ups.
import {Group} from 'three';
// Shift the entire window seating area toward the back wall together.
const seatingOffset = -.75;
// World coordinates shared by each wall print and its tap target.
export const portraits = [
 [-.411,3.364],[.411,3.364],[-.801,2.395],[0,2.395],[.801,2.395]
].map(([x,y])=>[3.61+x,y,-3.157]);
export const layout = {
 cake: [0,0,.245,.92,0],
 bar: [-3.64,0,-1.014,.84,.095],
 card: [3.61,0,-2.395,.859,0],
 mail: [-4.36,0,1.907,.631,.41],
 sofa: [4.485,0,.549+seatingOffset,1,-Math.PI/2],
 window: [5.026,2.714,.671+seatingOffset,1,-Math.PI/2],
 tea: [3.42,0,.948+seatingOffset,.76,-.28],
 player: [4.225,0,2.42,1,-.22]
};
export function anchor(parent,id) {
 const [x,y,z,s,a]=layout[id],o=new Group();
 o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=a;
 parent.add(o);return o;
}
