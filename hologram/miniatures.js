import { Group, Mesh, MeshBasicMaterial, SphereGeometry, CylinderGeometry, TorusGeometry } from './vendor/three.js?v=636a06a351437d64';
import { box, surface } from './devices.js?v=636a06a351437d64';

export function group(parent,x=0,y=0,z=0){
  const part=new Group();
  parent.add(part);
  part.position.set(x,y,z);
  return part;
}

// 카메라 중심을 지나는 평면에 카드의 화면 좌표를 투영
export function cardAnchor(out,card,{camera,frame,unit}){
  const pin=card.pin.getBoundingClientRect();
  return out.set((pin.left-frame.cx)*unit,(frame.cy-pin.top)*unit,-Math.hypot(frame.distance,frame.lift))
    .applyQuaternion(camera.quaternion).add(camera.position);
}
export function mesh(parent,material,geometry,x,y,z){
  const part=new Mesh(geometry,material);
  parent.add(part);
  part.position.set(x,y,z);
  return part;
}
const sphere=new SphereGeometry(1,20,14);
export function oval(parent,material,x,y,z,w,h=w,d=w){
  const blob=mesh(parent,material,sphere,x,y,z);
  blob.scale.set(w,h,d);
  return blob;
}
export function drum(parent,material,x,y,z,r,h,base=r,sides=24){
  return mesh(parent,material,new CylinderGeometry(r,base,h,sides),x,y,z);
}
export function ring(parent,material,x,y,z,r,t,arc=Math.PI*2){
  return mesh(parent,material,new TorusGeometry(r,t,10,36,arc),x,y,z);
}
export const luminous=color=>new MeshBasicMaterial({color});
export const ink=surface(0x28283a), cream=surface(0xffefd2), gold=surface(0xffb541,.47,.25);
export const coral=surface(0xef6850),night=surface(0x424160),black=surface(0x1b171c);
export const mint=surface(0x6cbfb8),warm=luminous(0xffdb88);

// 꼬리와 발, 귀를 독립적으로 움직이는 작은 치즈 고양이
export function kitten(parent){
  const cat=group(parent),ginger=surface(0xfc9d42),stripe=surface(0xb85928),pink=surface(0xf58e83);
  const body=group(cat);
  oval(body,ginger,0,.114,-.028,.104,.118,.12);
  oval(body,cream,0,.112,.039,.078,.096,.076);
  const head=group(body,0,.25,.02);
  const paws=[],ears=[],eyes=[];
  for(const side of [-1,1]){
    const ear=group(head,side*.086,.074,0);
    ear.rotation.z=-side*.3;
    drum(ear,ginger,0,.017,0,.009,.102,.057,5);
    drum(ear,pink,0,.021,.019,.004,.058,.034,5);
    ears.push(ear);
    const paw=group(body,side*.057,0,.068);
    oval(paw,cream,0,.032,0,.035,.054,.044);
    oval(body,ginger,side*.077,.04,-.047,.044,.046,.07);
    paws.push(paw);
    oval(head,cream,side*.028,-.03,.086,.045,.035,.032);
    eyes.push(oval(head,black,side*.063,.001,.095,.012,.016,.011));
    oval(head,pink,side*.088,-.021,.081,.017,.008,.009);
    for(const i of [0,1]){
      box(head,cream,[.052,.004,.004],[side*.107,-.046+.018*i,.08],.002).rotation.z=side*(i-.5)*.35;
    }
  }
  oval(head,ginger,0,0,0,.143,.114,.107);
  for(const i of [-1,0,1]){
    oval(head,stripe,i*.035,.076,.073,.009,.03,.008).rotation.x=-.78;
  }
  oval(head,pink,0,-.021,.119,.012,.009,.008);
  const tail=group(body,.067,.081,-.085);
  ring(tail,ginger,.053,.071,0,.077,.021,3.78).rotation.z=-2.09;
  oval(tail,cream,.044,.147,0,.023);
  return {cat,animate(t,walk=0,pet=0){
    const step=Math.sin(t*13)*walk;
    body.position.y=.012*Math.abs(step);
    head.rotation.set(.055*Math.sin(2*t)-.24*pet,.19*Math.sin(1.7*t)-.26*pet,.086*Math.sin(2*t)+.12*pet);
    tail.rotation.y=.44*Math.sin(3*t);
    tail.rotation.z=.22*Math.sin(2*t)-.21;
    for(let i=0;i<2;i++){
      const k=i?1:-1;
      paws[i].position.z=.071+k*step*.04;
      paws[i].position.y=.023*Math.max(0,k*step);
      ears[i].rotation.z=-k*(.29+.2*Math.max(0,Math.sin(t*4+i))**12);
      eyes[i].scale.y=.016-.013*Math.max(pet,Math.max(0,Math.cos(t*1.92))**120);
    }
  }};
}
