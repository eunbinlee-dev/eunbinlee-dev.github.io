import { Vector3 } from './vendor/three.js?v=35cee75f4714c8e1';
import { group, drum, ring, oval, ink, cream, black, coral, gold, mint, warm, luminous, kitten, cardAnchor } from './miniatures.js?v=35cee75f4714c8e1';
import { box, surface, reachLocal } from './devices.js?v=35cee75f4714c8e1';
import { shadowMap, shadow } from './workstation.js?v=35cee75f4714c8e1';

const pi=Math.PI;
const clamp=x=>Math.max(0,Math.min(x,1));
const ease=x=>clamp(x)**2*(3-2*clamp(x));

// 표지 안쪽에서 책상까지 날아오는 포물선
function launch(object,from,p,x,y,z,height){
  const u=clamp(p);
  object.position.set(from.x+(x-from.x)*u,from.y+(y-from.y)*u+4*height*u*(1-u),from.z+(z-from.z)*u);
}

function railway(root,shade){
  const wood=surface(0x864628),brass=surface(0xf6c372,.39,.38);
  const track=Array.from({length:11},(_,i)=>{
    const a=(i-5)*.135;
    const tie=group(root,.78*Math.sin(a),0,.78*Math.cos(a)-.083);
    tie.rotation.y=a;
    box(tie,wood,[.062,.024,.28],[0,.012,0],.008);
    for(const side of [-1,1]){
      box(tie,brass,[.109+.013*side,.022,.018],[0,.035,side*.087],.005);
    }
    return tie;
  });
  shadow(root,shade,0,.001,.59,1.97,.74);
  return t=>track.forEach((tie,i)=>{
    const s=ease((t-.027*i)/.38);
    tie.scale.setScalar(s);
    tie.position.y=.115*Math.sin(s*pi);
    tie.rotation.x=(1-s)*1.2;
  });
}

function locomotive(root,shade){
  const assemble=railway(root,shade);
  const train=group(root);
  const cast=shadow(root,shade,0,.028,0,.81,.38);
  const iron=surface(0x35465a);
  box(train,coral,[.63,.034,.222],[0,.129,0]);
  box(train,iron,[.211,.189,.203],[-.17,.233,0]);
  box(train,black,[.264,.042,.25],[-.17,.346,0]);
  box(train,warm,[.129,.076,.207],[-.17,.258,0]);
  box(train,iron,[.017,.091,.214],[-.17,.256,0]);
  drum(train,iron,.104,.218,0,.086,.353).rotation.z=pi/2;
  for(const x of [-.035,.169,.271]) drum(train,gold,x,.218,0,.09,.017).rotation.z=pi/2;
  oval(train,warm,.286,.219,0,.035,.047,.047);
  drum(train,ink,.195,.341,0,.06,.117,.028);
  drum(train,gold,.195,.394,0,.063,.014);
  drum(train,coral,.012,.316,0,.043,.06);
  const wheels=[];
  for(const x of [-.191,-.011,.169]){
    const wheel=group(train,x,.078,.105);
    drum(wheel,black,0,0,-.1,.078,.215).rotation.x=pi/2;
    ring(wheel,coral,0,0,.01,.055,.013);
    for(const a of [0,pi/3,pi*2/3])box(wheel,coral,[.014,.11,.009],[0,0,.01]).rotation.z=a;
    oval(wheel,gold,0,0,.022,.021);
    wheels.push(wheel);
  }
  const smoke=[0,1,2].map(()=>oval(train,cream,0,0,0,.001));
  return (t,from)=>{
    assemble(t);
    const air=clamp(t/.78);
    const pos=1-(1-clamp((t-.78)/2.22))**2;
    const a=-.354+pos*.61;
    const x=.78*Math.sin(a),z=.78*Math.cos(a)-.083;
    launch(train,from,air,x,.047,z,.206);
    train.position.y+=.036*Math.abs(Math.sin(pi*clamp((t-.78)/.19)));
    train.rotation.set(0,a,-.241*Math.sin(pi*air),'YXZ');
    train.scale.setScalar(.774*(.38+.62*ease(air)));
    cast.position.set(x,.028,z);
    cast.rotation.z=a;
    cast.scale.setScalar(air);
    wheels.forEach(w=>w.rotation.z=-pos*7.89-air*6);
    smoke.forEach((s,i)=>{
      const a=(t*1.04+i/3)%1;
      s.position.set(.195-.32*a,.401+.295*a,0);
      s.scale.setScalar(.053*Math.sin(pi*a)**.72*air);
    });
  };
}

function city(root,shade){
  const block=group(root,.264,0,.435);
  block.scale.setScalar(.84);
  shadow(block,shade,0,.001,0,.94,.61);
  const street=group(block);
  box(street,ink,[.691,.038,.486],[0,.006,.045],.018);
  for(let i=-2;i<=2;i++)box(street,cream,[.077,.004,.009],[i*.129,.027,.237]);
  const bus=group(street,0,.027,.225);
  box(bus,coral,[.17,.082,.072],[0,.052,0],.016);
  box(bus,ink,[.162,.033,.075],[0,.061,0]);
  for(const side of [-1,1]){
    drum(bus,black,.053*side,.019,.028,.019,.026).rotation.x=pi/2;
    box(bus,cream,[.009,.034,.077],[.046*side,.062,0]);
  }
  block.rotation.y=-.44;
  const tower=group(block,.069,0,-.118);
  drum(tower,cream,0,.257,0,.017,.493,.04);
  drum(tower,coral,0,.555,0,.008,.256);
  drum(tower,ink,0,.415,0,.069,.086,.046);
  drum(tower,warm,0,.434,0,.072,.027);
  const top=oval(tower,warm,0,.686,0,.014);
  const buildings=[-.192,0,.192].map((x,i)=>{
    const house=group(block,x,.023,i===1?.057:-.015);
    const y=i===0?.265:i===1?.126:.181;
    box(house,[mint,cream,coral][i],[.188,y,.194],[0,y/2,0]);
    box(house,ink,[.211,.026,.216],[0,y,0]);
    if(i!==1){
      box(house,cream,[.072,.051,.094],[-.041,y+.036,0]);
      drum(house,ink,.048,y+.061,0,.006,.12);
      box(house,ink,[.069,.006,.006],[.048,y+.103,0]);
    }
    for(const k of [-1,1]){
      box(house,warm,[.042,.049,.005],[.047*k,y-.062,.099]);
      if(i!==1)box(house,ink,[.044,.049,.005],[.047*k,y-.135,.099]);
    }
    return house;
  });
  const local=new Vector3();
  return (t,from)=>{
    block.rotation.y=-.44+.2*Math.sin(t*1.45);
    block.worldToLocal(local.copy(from));
    street.scale.setScalar(ease(t/.46));
    tower.scale.y=ease((t-.54)/.77);
    top.scale.setScalar(.017+.011*Math.sin(t*6));
    const ride=(t*.28)%1;
    bus.position.x=.276-.552*ride;
    bus.scale.setScalar(ease(ride*9)*ease((1-ride)*9));
    buildings.forEach((b,i)=>{
      const p=clamp((t-.144*i)/.7);
      launch(b,local,p,(i-1)*.192,.023,i===1?.057:-.015,.123);
      b.rotation.y=(1-p)*2.15;
      b.scale.setScalar(ease(p*1.3));
      b.scale.y*=1-.2*Math.sin(pi*clamp((t-.144*i-.7)/.19));
    });
  };
}

function nightFlight(root){
  const moon=group(root);
  oval(moon,luminous(0xffebc2),0,0,0,.109);
  const dust=luminous(0xf9d8a6);
  oval(moon,dust,-.049,.033,.085,.018);
  oval(moon,dust,-.024,.062,.082,.011);
  const stars=Array.from({length:7},(_,i)=>{
    const a=i*2.39;
    const star=group(moon,.23*Math.cos(a),.18*Math.sin(a),0);
    oval(star,warm,0,0,0,.007,.032,.006);
    oval(star,warm,0,0,0,.024,.007,.006);
    return star;
  });
  const birds=[0,1,2,3].map(i=>{
    const bird=group(root);
    if(!i){
      oval(bird,cream,0,.014,0,.061,.036,.033);
      oval(bird,cream,.047,.048,0,.032);
      oval(bird,black,.057,.056,.03,.006);
      drum(bird,gold,.085,.041,0,.002,.038,.014,4).rotation.z=-pi/2;
    }
    const wings=[-1,1].map(side=>{
      const joint=group(bird);
      const wing=drum(joint,cream,side*.046,0,0,.004,.12,.033,3);
      wing.rotation.z=-side*pi/2;
      return joint;
    });
    return {bird,wings};
  });
  return (t,from,hand)=>{
    const rise=ease(t/1.04);
    launch(moon,from,rise,-.557,1.57+.042*Math.sin(t),-.18,.086);
    moon.scale.setScalar(rise);
    stars.forEach((star,i)=>star.scale.setScalar(.62+.41*Math.sin(i+3*t)));
    birds.forEach(({bird,wings},i)=>{
      if(!i){
        const arrive=ease(t/1.18),leave=ease((t-2.79)/1.24);
        launch(bird,from,arrive,hand.x,hand.y,hand.z,.17);
        bird.position.lerp(moon.position,leave);
        bird.position.x-=.097*Math.sin(leave*pi);
        bird.scale.setScalar(1.13*ease(t/.41)*(1-leave));
        const rest=ease((t-.96)/.4)*(1-ease((t-2.57)/.33));
        bird.rotation.z=.076*Math.sin(t*5);
        wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.49-.32*rest+.54*(1-rest)*Math.sin(t*15)));
      }else{
        const p=Math.max(0,(t-i*.61)*.31)%1;
        launch(bird,from,p,-.37+.076*i,1.93,.11,.018);
        bird.position.x+=.147*Math.sin(2*pi*p+.38*i)*Math.sin(pi*p);
        bird.position.z+=.31*Math.sin(2*pi*p);
        bird.rotation.z=.36*Math.cos(2*pi*p);
        bird.scale.setScalar(Math.sin(p*pi)**.55);
        wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.35+.57*Math.sin(9*t+i)));
      }
    });
  };
}

function rhythm(root){
  const notes=[gold,mint,coral,cream].map((color,i)=>{
    const note=group(root);
    oval(note,color,0,0,0,.053,.038,.029).rotation.z=.32;
    box(note,color,[.021,.174,.019],[.042,.086,0]);
    if(i%2)box(note,color,[.085,.027,.018],[.069,.159,0]).rotation.z=-.45;
    else{
      box(note,color,[.119,.029,.023],[.098,.162,0]).rotation.z=.15;
      box(note,color,[.02,.167,.018],[.15,.094,0]);
      oval(note,color,.111,.019,0,.05,.036,.03).rotation.z=.32;
    }
    return note;
  });
  return (t,from)=>notes.forEach((n,i)=>{
    const p=Math.max(0,(t-i*.46)*.41)%1;
    const u=ease(p/.42);
    const side=i%2?1:-1;
    launch(n,from,u,side*(.492+.066*Math.sin(8*p)),.57,.62,.117);
    n.position.y+=1.17*ease((p-.32)/.68);
    n.position.z-=.54*ease((p-.4)/.6);
    n.rotation.set(0,.46*Math.cos(7*p),.34*Math.cos(13*p));
    n.scale.setScalar(.71*Math.sin(pi*p)**.52);
  });
}
function catWalk(root,shade){
  const {cat,animate}=kitten(root);
  const cast=shadow(root,shade,0,.001,0,.624,.54);
  const heart=group(root);
  for(const side of [-1,1])oval(heart,coral,side*.028,0,0,.037,.062,.022).rotation.z=-side*.68;
  return (t,from)=>{
    const jump=clamp(t/.69);
    const walk=1-ease((t-.69)/1.03);
    const rub=ease((t-1.65)/.57)*(1-ease((t-3.02)/.6));
    const x=.293+.148*walk-.065*rub;
    launch(cat,from,jump,x,.008,.245-.149*walk,.232);
    cat.rotation.set(-.165*Math.sin(jump*pi),-.35-.69*walk+.175*Math.sin(2*t),.19*rub,'YXZ');
    cat.scale.setScalar(.59+.59*ease(jump));
    cat.scale.y*=1-.178*Math.sin(pi*clamp((t-.69)/.214));
    cast.position.set(x,.001,cat.position.z);
    cast.scale.setScalar(jump);
    animate(t,walk,rub);
    const p=clamp((t-2.04)/1.47);
    heart.position.set(.287+.079*p,.51+.29*p,.23);
    heart.scale.setScalar(Math.sin(pi*p)**.54);
  };
}
const models={odie:locomotive,centient:city,'burn-my-nest':nightFlight,'happy-cat':catWalk,companion:rhythm};
export function createGameScene(world,joints){
  const shade=shadowMap(),cache={};
  let last='';
  const from=new Vector3(),hand=new Vector3();
  function build(id){
    if(cache[id])return cache[id];
    const root=group(world);
    root.visible=false;
    return cache[id]={root,animate:models[id](root,shade)};
  }
  function update(actor,id,elapsed,age,entry,ponder,view,card,fade){
    if(last!==id){
      if(last)cache[last].root.visible=false;
      if(id)build(id).root.visible=true;
      last=id;
    }
    if(id&&card){
      const {root,animate}=cache[id];
      cardAnchor(from,card,view);
      root.scale.setScalar(fade);
      if(id==='burn-my-nest'){
        const open=ease(elapsed/.88)*(1-ease((elapsed-3.12)/.83));
        reachLocal(joints,actor,-1,-.303,1.014+.019*Math.sin(elapsed*2),.227,-.69,.24,.7,open);
        joints['손.R'].bone.localToWorld(hand.set(0,.063,0));
        hand.y+=.047;
      }
      animate(elapsed,from,hand);
    }
    // 한 팔로 반대쪽 팔꿈치를 받치고 손끝은 턱 아래에 고정
    const thought=entry*ponder;
    if(thought>.001){
      reachLocal(joints,actor,1,-.061,.911,.192,-1,.19,0,thought);
      reachLocal(joints,actor,-1,-.053,1.158+.012*Math.cos(age*4),.171,.16,1,.42,thought);
    }
  }
  return {update,*prepare(){
    for(const id of Object.keys(models))yield build(id).root;
  }};
}
