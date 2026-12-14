import { box, surface } from './devices.js?v=a0bf0b870c09142a';
import { group, drum, oval, ink, cream, gold, coral, black, mint, luminous, cardAnchor } from './miniatures.js?v=a0bf0b870c09142a';
import { ease } from './work_art.js?v=a0bf0b870c09142a';
import { reviewAt, episodeDuration, uploadDone } from './work_screens.js?v=a0bf0b870c09142a';
import { orderFrame } from './order_screen.js?v=a0bf0b870c09142a';

const pi=Math.PI;
const lime=luminous(0xc3f783),ruby=luminous(0xff453f);
const pulse=(t,a,b)=>Math.sin(pi*ease(t,a,b));

// 완료된 작업을 들어 보이는 작은 문어
function assistant(root){
  const body=group(root);
  const violet=surface(0x9362e8),lilac=surface(0xcba4ff);
  const head=group(body,0,.384,0);
  oval(head,violet,0,0,0,.339,.338,.305);
  oval(head,ink,0,.063,-.029,.372,.34,.19);
  for(const side of [-1,1]){
    oval(head,ink,side*.33,.021,.003,.075,.148,.144);
    oval(head,lime,side*.382,.024,.044,.027,.074,.076);
    oval(head,lilac,side*.207,-.089,.228,.05,.026,.024);
  }
  const eyes=[-1,1].map(side=>{
    const eye=group(head,.125*side,-.006,.276);
    oval(eye,black,0,0,0,.037,.057,.025);
    oval(eye,cream,.007,.021,.022,.012);
    return eye;
  });
  oval(head,lilac,0,-.081,.295,.064,.049,.035);
  oval(head,ink,0,-.08,.322,.031,.021,.014);
  const arms=[-1,0,1].map(i=>oval(body,violet,i*.19,.066,.13,.113,.096,.148));
  const up=group(body,.243,.116,0);
  oval(up,violet,.103,.058,0,.158,.077,.093).rotation.z=.5;
  oval(up,lilac,.223,.14,0,.073,.079,.079);
  oval(body,violet,-.313,.132,.036,.158,.078,.09).rotation.z=-.68;
  const note=group(up,.318,.32,0);
  box(note,cream,[.334,.397,.04],[0,0,0],.019);
  for(const y of [.13,.073])box(note,violet,[.219,.024,.012],[0,y,.026]);
  box(note,ink,[.112,.038,.016],[-.054,-.08,.026]).rotation.z=-.8;
  box(note,ink,[.197,.038,.016],[.039,-.047,.026]).rotation.z=.83;
  return (time,t)=>{
    const done=ease(time,reviewAt-.06,reviewAt+.29)*(1-ease(time,8.33,8.84));
    const tap=Math.sin(t*6);
    head.position.y=.384+.024*tap+.078*pulse(time,reviewAt-.07,reviewAt+.56);
    head.rotation.set(.08-.22*done,.2+.13*Math.sin(2*t),-.12*done+.04*tap);
    up.rotation.z=-.52+.87*done+.07*tap;
    note.scale.setScalar(done);
    note.rotation.z=-.44-.09*tap;
    for(const eye of eyes)eye.scale.y=1-.91*Math.max(0,Math.sin(t*2.7))**54;
    arms.forEach((arm,i)=>arm.position.y=.066+.027*Math.sin(t*6+i*2));
  };
}

function filmCamera(root){
  const shell=surface(0x484450),metal=surface(0xdac6a6,.39,.28);
  const body=group(root,0,.16,0);
  box(root,ink,[.64,.094,.31],[0,.034,0],.043);
  drum(root,metal,0,.119,0,.095,.166);
  box(body,shell,[.737,.39,.328],[0,.198,0],.053);
  box(body,ink,[.622,.278,.016],[0,.205,.17],.008);
  box(body,coral,[.322,.056,.018],[.019,.206,.186]);
  const lens=group(body,-.362,.21,0);
  lens.rotation.z=pi/2;
  drum(lens,ink,0,.062,0,.134,.153);
  drum(lens,metal,0,.124,0,.188,.134,.118);
  drum(lens,black,0,.198,0,.148,.023);
  drum(lens,mint,0,.213,0,.094,.011);
  const reels=[-1,1].map(side=>{
    const reel=group(body,side*.206,.523,.031);
    drum(reel,ink,0,0,0,.215,.2).rotation.x=pi/2;
    drum(reel,metal,0,0,.106,.192,.03).rotation.x=pi/2;
    for(let i=0;i<5;i++){
      const a=2*pi*i/5;
      drum(reel,ink,.112*Math.cos(a),.112*Math.sin(a),.128,.041,.014).rotation.x=pi/2;
    }
    oval(reel,gold,0,0,.139,.034);
    return reel;
  });
  const lamp=oval(body,ruby,.263,.207,.191,.036);
  return (time,t)=>{
    const phase=time%episodeDuration;
    const done=phase>=uploadDone;
    for(const reel of reels)reel.rotation.z=-Math.min(phase,uploadDone)*pi*4/uploadDone;
    lamp.material=done?lime:ruby;
    lamp.scale.setScalar(done?.046:.034+.009*Math.sin(8*t));
    body.rotation.set(0,-.4+.14*Math.sin(1.6*t),.144*pulse(phase,uploadDone,uploadDone+.67));
  };
}

function conveyor(root){
  const kraft=surface(0xd88c4a),tape=surface(0xffdb90),steel=surface(0x878491,.48,.4);
  box(root,ink,[1.63,.186,.34],[0,.077,0],.088);
  const rollers=Array.from({length:8},(_,i)=>{
    const wheel=group(root,-.694+.198*i,.081,.17);
    drum(wheel,steel,0,0,0,.067,.022).rotation.x=pi/2;
    box(wheel,ink,[.08,.017,.015],[0,0,.016]);
    return wheel;
  });
  const packages=Array.from({length:3},(_,i)=>{
    const parcel=group(root);
    box(parcel,kraft,[.412,.343,.352],[0,.172,0],.017);
    box(parcel,tape,[.102,.01,.355],[0,.346,0]);
    box(parcel,tape,[.103,.114,.012],[0,.295,.177]);
    box(parcel,cream,[.155,.086,.009],[.086,.101,.177]);
    box(parcel,i===0?coral:i===1?mint:ink,[.094,.031,.009],[.069,.107,.183]);
    return parcel;
  });
  return time=>{
    const {n,phase}=orderFrame(time);
    const step=ease(phase,.14,.71);
    rollers.forEach(wheel=>wheel.rotation.z=-step*pi*2);
    packages.forEach((parcel,i)=>{
      const x=((n+i)%3+step)-1.5;
      parcel.position.set(x*.516,.175+.112*pulse(phase,.64,.93)*(x<0),0);
      parcel.rotation.y=.23*(i-1);
      parcel.scale.setScalar(ease(x,-1.5,-.75)*(1-ease(x,.87,1.5)));
    });
  };
}

const machines=[
  ['polpoland',assistant,.278],['shorts-pipeline',filmCamera,.247],['order-options',conveyor,.261]
];

// 미리보기와 같은 시각을 사용해 실제 카드에서 일어난 일에만 반응
export function activity(cards){
  const board=cards.get('polpoland').time-reviewAt;
  const film=cards.get('shorts-pipeline').time%episodeDuration-uploadDone;
  const {n,phase}=orderFrame(cards.get('order-options').time);
  if(board>=-.64&&board<1.36)return {id:'polpoland',nod:pulse(board,.11,.69)};
  if(film>=-.71&&film<1.21)return {id:'shorts-pipeline',nod:pulse(film,.05,.72)};
  if(n%6===0)return {id:'order-options',nod:pulse(phase,.65,1)};
  return {};
}

export function createToolScene(world){
  const stand=group(world),parts=[];
  function build(i){
    const [id,model,width]=machines[i];
    const root=group(stand);
    return parts[i]={id,root,width,move:model(root)};
  }
  function update(view,cards,t,age,still){
    stand.visible=!!cards;
    if(!cards)return;
    machines.forEach((_,i)=>{
      const {id,root,width,move}=parts[i]||build(i);
      const card=cards.get(id);
      const grow=still?1:ease(age,.32+i*.08,.87+i*.08);
      const span=card.button.getBoundingClientRect().width;
      cardAnchor(root.position,card,view);
      root.scale.setScalar(span*view.unit*width*grow);
      root.rotation.y=i===0?.22:-.19;
      move(card.time,t);
    });
  }
  return {update,*prepare(){
    for(let i=0;i<machines.length;i++)yield (parts[i]||build(i)).root;
  }};
}
