import { Quaternion, Vector3 } from './vendor/three.js?v=db1beeffc5518add';
import { oval } from './miniatures.js?v=db1beeffc5518add';

const axisX=new Vector3(1,0,0),axisY=new Vector3(0,1,0),axisZ=new Vector3(0,0,1);
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>clamp(n)**2*(3-2*clamp(n));
const mix=(a,b,t)=>a+(b-a)*t;

export function createGreeting(head,eyes,faces){
  const brows=eyes.map(eye=>{
    const sign=Math.sign(eye.position.x);
    const brow=oval(eye,eye.material,-sign*.006,.039,.004,.032,.008,.008);
    brow.rotation.set(0,sign*.38,sign*.47,'YXZ');
    brow.visible=false;
    return brow;
  });
  const turn=new Quaternion(),q=new Quaternion(),pos=new Vector3();
  let last=-10,count=0,annoyed=0,strength=0;
  function greet(t){
    count=t-last<2.5?Math.min(6,count+1):1;
    last=t;
    return count<=3;
  }
  function reset(){
    count=annoyed=strength=0;
    last=-10;
    brows.forEach(b=>b.visible=false);
  }
  function wave(t){
    return count&&count<=3?t-last:10;
  }

  // 인사 중에는 원래 자세와 표정을 기준으로 얼굴만 관람자 쪽으로 전환
  function update(t,dt,still,camera){
    if(!count)return;
    const age=t-last;
    const a=still?1:1-Math.exp(-dt*16);
    strength=mix(strength,1-ease((age-(count>3?1.6:1.18))/.65),a);
    annoyed=mix(annoyed,clamp((count-3)*.5),a);
    if(age>2.5&&strength<.005)return reset();
    const tick=still?0:Math.sin(Math.PI*clamp(age/.42));
    const shake=still?0:Math.sin(age*18)*Math.sin(Math.PI*clamp(age/.72))*annoyed;
    const laugh=clamp((count-1)*.57);
    const close=mix(.18+(.48+.14*tick)*laugh,.58+.31*tick,annoyed);
    for(const [i,eye] of eyes.entries()){
      const m=eye.morphTargetInfluences;
      m[0]=mix(m[0],close,strength);
      m[1]*=1-strength;
      const b=brows[i],weight=annoyed*strength;
      b.visible=weight>.02;
      b.scale.x=.036*weight;
      b.scale.y=.009*weight;
      b.position.y=.05-.015*weight;
    }
    for(const face of faces){
      const m=face.morphTargetInfluences;
      m[0]=mix(m[0],1-annoyed,strength);
      m[1]=mix(m[1],annoyed,strength);
      m[2]=mix(m[2],(.22+.34*laugh+.13*tick)*(1-annoyed),strength);
      m[3]=mix(m[3],.26*annoyed,strength);
      m[4]=m[2]*(1-m[2])*.75;
    }

    // 드래그나 공중 회전 중 목이 뒤로 꺾이지 않도록 회전 범위 제한
    head.parent.getWorldQuaternion(turn).invert();
    head.getWorldPosition(pos);
    pos.set(camera.position.x-pos.x,camera.position.y-pos.y-.26,camera.position.z-pos.z).applyQuaternion(turn);
    const yaw=Math.atan2(pos.x,pos.z);
    const pitch=-Math.atan2(pos.y,Math.hypot(pos.x,pos.z));
    turn.setFromAxisAngle(axisY,yaw+.18*shake);
    turn.multiply(q.setFromAxisAngle(axisX,pitch+.135*tick+.084*annoyed));
    turn.multiply(q.setFromAxisAngle(axisZ,mix(.107,-.073,annoyed)+.035*shake));
    head.quaternion.slerp(turn,strength*(1-ease((Math.abs(yaw)-1.32)/.48)));
  }
  return {greet,reset,wave,update};
}
