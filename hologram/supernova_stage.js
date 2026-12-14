import { Scene, PerspectiveCamera, HemisphereLight, DirectionalLight } from './vendor/three.js?v=a0bf0b870c09142a';
import { box, surface } from './devices.js?v=a0bf0b870c09142a';
import { group, drum, ring, oval, ink, black, cream, gold, warm, luminous } from './miniatures.js?v=a0bf0b870c09142a';
import { shadow, shadowMap } from './workstation.js?v=a0bf0b870c09142a';

const pi=Math.PI;
const smooth=x=>{
  const n=Math.min(1,Math.max(0,x));
  return n*n*(3-2*n);
};
const colors=[
  {hair:0x506db5,light:0x88c6ed,coat:0x77d9eb},
  {hair:0xffcb61,light:0xffe896,coat:0xf2789b},
  {hair:0x8e3449,light:0xd86b73,coat:0xb09aea},
  {hair:0xf58444,light:0xffb557,coat:0xffac50}
];
const skin=surface(0xffd4b2),rose=surface(0xee8d89),milk=luminous(0xfff0cf);
const boot=surface(0x3a3250),stage=surface(0x43374d,.42,.18);

function hairstyle(head,i,hair,light,coat){
  const tails=[];
  oval(head,hair,0,.047,-.038,.194,.176,.164);
  const bang=oval(head,hair,-.057,.121,.095,.124,.067,.065);
  bang.rotation.z=.39;
  oval(head,hair,.095,.112,.089,.085,.057,.067).rotation.z=-.54;
  for(const side of [-1,1]){
    const x=side*.162;
    oval(head,hair,x,.039,.034,.039,.104,.081).rotation.z=side*.12;
    if(i===0){
      oval(head,hair,side*.122,-.107,-.095,.084,.232,.104).rotation.z=side*.21;
      oval(head,light,x,-.056,.028,.027,.164,.046).rotation.z=side*.09;
    }else if(i===1){
      const tail=group(head,side*.144,.106,-.059);
      oval(tail,coat,0,0,0,.05);
      oval(tail,hair,side*.048,-.082,0,.062,.119,.07).rotation.z=side*.25;
      tails.push(tail);
    }else if(i===2){
      oval(head,hair,side*.127,-.025,-.032,.075,.146,.113);
      oval(head,hair,side*.148,.006,.076,.039,.129,.064).rotation.z=-side*.08;
    }else{
      const puff=group(head,side*.148,.144,-.036);
      oval(puff,hair,0,.007,0,.081,.089,.088);
      oval(puff,light,side*.022,.042,.044,.046,.037,.043);
      tails.push(puff);
    }
  }
  if(i===1){
    for(const side of [-1,1]){
      const ear=group(head,side*.114,.179,0);
      ear.rotation.z=-side*.38;
      drum(ear,hair,0,.019,0,.007,.135,.07,6);
      drum(ear,rose,0,.019,.026,.002,.085,.046,6);
    }
  }else if(i===2){
    for(const x of [.084,.125])box(head,gold,[.019,.073,.012],[x,.106,.155],.006).rotation.z=.56;
  }else{

    for(const side of [-1,1])oval(head,i?cream:coat,side*.041-.099,.144,.137,.045,.029,.026).rotation.z=side*.45;
    oval(head,i?coat:cream,-.099,.144,.149,.022);
  }
  return tails;
}

function artist(root,shade,i){
  const {hair,light,coat}=Object.fromEntries(Object.entries(colors[i]).map(([k,v])=>[k,surface(v)]));
  const base=group(root),figure=group(base),chest=group(figure,0,.196,0);
  const head=group(chest,0,.236,.003);
  shadow(base,shade,0,.004,0,.435,.324);
  oval(head,skin,0,0,.009,.179,.162,.154);
  const eyes=[],arms=[],legs=[];
  for(const side of [-1,1]){
    eyes.push(oval(head,black,side*.071,-.004,.153,.016,.023,.012));
    oval(head,rose,side*.096,-.038,.133,.025,.012,.009);
    oval(head,skin,side*.164,-.018,0,.027,.04,.035);
    oval(head,gold,side*.166,-.054,.019,.014);
    const leg=group(figure,side*.048,.17,0);
    drum(leg,cream,0,-.075,0,.027,.117);
    oval(leg,boot,0,-.139,.015,.042,.034,.056);
    legs.push(leg);
    const arm=group(chest,side*.071,.111,0);
    oval(arm,coat,0,-.06,0,.033,.082,.04);
    oval(arm,skin,0,-.141,0,.031,.037,.032);
    arms.push(arm);
  }
  const mouth=oval(head,ink,0,-.061,.151,.023,.014,.008);
  const tails=hairstyle(head,i,hair,light,coat);
  drum(chest,coat,0,.068,0,.075,.172,.091);
  drum(chest,cream,0,.137,0,.065,.036,.084);
  drum(chest,i%2?cream:ink,0,-.011,0,.085,.077,.119);
  drum(chest,gold,0,.022,0,.093,.013);
  box(chest,cream,[.038,.038,.012],[0,.079,.086],.005).rotation.z=pi/4;
  // 한 손에는 마이크, 다른 손은 각자 다른 높이로 인사
  const mic=group(arms[i%2],0,-.141,.015);
  drum(mic,ink,0,-.018,0,.012,.132);
  oval(mic,boot,0,-.086,0,.028);
  drum(mic,light,0,-.066,0,.022,.014);
  const position=i-1.5;
  base.position.set(position*.475,0,.05-.053*position**2);
  base.rotation.y=-.106*position;
  return (t,still)=>{
    const elapsed=t-[.25,0,.125,.375][i];
    const enter=smooth(elapsed/.28);
    base.visible=enter>0;
    if(!base.visible)return;
    const beat=t*pi*4,cycle=t*pi*2+i*.69;
    const lead=still?0:Math.max(0,Math.cos((t-i)*pi*.5))**4;
    const bounce=still?0:Math.sin(beat-i*.39);
    base.scale.setScalar(enter);
    figure.position.y=.104*4*enter*(1-enter);
    chest.rotation.z=.042*Math.sin(cycle);
    chest.position.y=.196+.009*bounce;
    head.rotation.set(.015+.057*bounce,.1*Math.sin(cycle*.5),.078*Math.cos(cycle)+.11*lead);
    for(const eye of eyes)eye.scale.y=.023*(1-.91*Math.max(0,Math.sin(t*2.4+i*2))**70);
    mouth.scale.y=.009+lead*(.015+.006*bounce);
    tails.forEach((tail,j)=>tail.rotation.z=(j?1:-1)*(.057+.135*Math.sin(cycle+.6)));
    const hand=arms[i%2],free=arms[1-i%2];
    hand.rotation.set(-1.06-.32*lead,0,(i%2?1:-1)*(.15-.21*lead));
    mic.rotation.x=-1.42;
    free.rotation.set(-.41,0,(i%2?-1:1)*(.51+i*.13+lead*1.45+.17*Math.sin(cycle)));
    legs.forEach((leg,j)=>leg.rotation.z=(j?1:-1)*(.11+.12*lead));
  };
}

function build(root,shade){
  const base=group(root);
  drum(base,stage,0,-.048,0,1,.086,1,64).scale.z=.37;
  drum(base,ink,0,-.012,0,.992,.024,.993,64).scale.z=.37;
  const edge=ring(base,luminous(0xffabc5),0,-.048,0,.998,.009);
  edge.rotation.x=pi/2;
  edge.scale.y=.37;
  const lamps=Array.from({length:13},(_,i)=>{
    const a=(i-6)*.21;
    return oval(base,warm,Math.sin(a)*.967,.003,Math.cos(a)*.346,.015,.007,.012);
  });
  const members=colors.map((_,i)=>artist(base,shade,i));
  return (time,still)=>{
    const t=still?1.25:Math.max(0,time);
    base.scale.setScalar(smooth(t/.19));
    members.forEach(move=>move(t,still));
    lamps.forEach((lamp,i)=>lamp.material=(Math.floor(t*4)+i)%4===0?milk:warm);
  };
}

// 목록의 책상과 기기 옆의 작은 공연에 같은 네 모델을 사용
export function createStage(world){
  const overlay=new Scene(),camera=new PerspectiveCamera(20,1,.1,20);
  const rig=group(world);
  const shade=shadowMap();
  const key=new DirectionalLight(0xffe0b7,2.47),rim=new DirectionalLight(0xefbcff,3.6);
  key.position.set(3,3,4);
  rim.position.set(-3,2,-3);
  overlay.add(key,rim,new HemisphereLight(0xeeefff,0xffccbe,1.34));
  camera.position.set(0,1.38,5.8);
  camera.lookAt(0,.285,0);
  let animate,previous,started;
  const panel=document.getElementById('panel');
  const gallery=document.getElementById('gallery');
  function perform(renderer){
    renderer.autoClear=false;
    renderer.clearDepth();
    renderer.render(overlay,camera);
    renderer.autoClear=true;
  }
  function update(mode,time,still,mobile,w,h,frame){
    if(mode!==previous){
      previous=mode;
      started=time;
    }
    rig.visible=Boolean(mode);
    if(!mode)return;
    animate??=build(rig,shade);
    const elapsed=time-started;
    const theater=mode==='show';
    const scene=theater?overlay:world;
    if(rig.parent!==scene)scene.add(rig);
    animate(elapsed,still);
    if(!theater){
      // 카드가 확대되는 폭과 카메라의 시차를 제외한 가운데 공간
      const left=gallery.lastElementChild;
      const right=left.previousElementSibling;
      const gap=right.offsetLeft-left.offsetLeft-left.offsetWidth*1.06-right.offsetWidth*.03;
      const scale=mobile?.72:Math.min(.69,Math.max(.28,(gap-12)*frame.height/(2.19*h)));
      rig.position.set(.517*Math.tan(frame.angle),.092*scale,.517);
      rig.rotation.y=frame.angle;
      rig.scale.setScalar(scale);
      return;
    }
    rig.position.set(0,0,0);
    rig.rotation.y=0;
    rig.scale.setScalar(1);
    const bounds=panel.getBoundingClientRect();
    const top=mobile?h*.405:Math.max(52,h*.122);
    const space=bounds.top-top;
    const width=Math.min(bounds.width*.99,Math.max(space*2,140),440);
    const cx=mobile?w/2:bounds.left+width/2;
    const cy=bounds.top-width*.233-9;
    if(mobile){
      const edge=Math.round(bounds.top-width*.016-6)+'px';
      const canvas=document.getElementById('character');
      if(canvas.style.getPropertyValue('--edge')!==edge)canvas.style.setProperty('--edge',edge);
    }
    camera.aspect=w/h;
    camera.fov=360/pi*Math.atan(h/(width*5.9));
    camera.setViewOffset(w,h,w/2-cx,h/2-cy,w,h);
    return perform;
  }
  return {update,overlay,*prepare(){
    animate??=build(rig,shade);
    yield rig;
  }};
}
