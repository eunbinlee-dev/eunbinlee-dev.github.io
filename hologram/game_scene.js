import { InstancedMesh, Object3D, RoundedBoxGeometry, Vector3 } from './vendor/three.js?v=504cfd7166149279';
import { group, drum, ring, oval, ink, cream, black, coral, gold, mint, warm, luminous, kitten, atPixel, foreground } from './miniatures.js?v=504cfd7166149279';
import { box, surface, reachLocal } from './devices.js?v=504cfd7166149279';
import { shadowMap, shadow } from './workstation.js?v=504cfd7166149279';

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
  // 같은 선로 조각을 재사용하고 조립 후에는 위치 갱신 중단
  const count=46,pose=new Object3D();
  const parts=[
    [wood,.062,.024,.28,.012,0],
    [brass,.096,.022,.018,.035,-.087],
    [brass,.122,.022,.018,.035,.087]
  ].map(([material,w,h,d,y,z])=>{
    const shape=new RoundedBoxGeometry(w,h,d,1,.005);
    shape.translate(0,y,z);
    const mesh=new InstancedMesh(shape,material,count);
    mesh.frustumCulled=false;
    root.add(mesh);
    return mesh;
  });
  shadow(root,shade,0,.001,.59,1.97,.74);
  let complete=false;
  return (t,land)=>{
    if(land===1&&complete)return;
    complete=land===1;
    for(let i=0;i<count;i++){
      const a=(i-5)*2*pi/count;
      const s=i<11?ease((t-.023*(10-i))/.34):ease((land-Math.min(i-11,count-1-i)*.036)/.37);
      pose.position.set(.78*Math.sin(a),.115*Math.sin(s*pi),.78*Math.cos(a)-.083);
      pose.rotation.set((1-s)*1.2,a,0,'YXZ');
      pose.scale.setScalar(s);
      pose.updateMatrix();
      for(const part of parts)part.setMatrixAt(i,pose.matrix);
    }
    for(const part of parts)part.instanceMatrix.needsUpdate=true;
  };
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
    ring(wheel,coral,0,0,-.21,.055,.013);
    for(const a of [0,pi/3,pi*2/3])box(wheel,coral,[.014,.11,.009],[0,0,-.21]).rotation.z=a;
    oval(wheel,gold,0,0,-.218,.021);
    wheels.push(wheel);
  }
  const smoke=[0,1,2].map(()=>oval(train,cream,0,0,0,.001));
  return ({age,p},from,screen,view)=>{
    const land=ease((p-.085)/.65);
    // 본문이 옆에 있는 화면에서는 선로를 책상 앞쪽에 배치
    const size=view.mobile?.284:.259;
    root.scale.setScalar(1-land+size*land);
    root.position.set(-.635*land,.821*land+.296*Math.sin(pi*land),(view.mobile?.66:.472)*land);
    root.rotation.y=view.frame.angle*.54*(1-land);
    foreground(root,view,.27*Math.sin(pi*land));
    assemble(age*1.45,land);
    const air=clamp(age/.345);
    const a=.53-Math.max(0,age-.21)*.96;
    const x=.78*Math.sin(a),z=.78*Math.cos(a)-.083;
    if(air<1)root.worldToLocal(from);
    root.scale.multiplyScalar(view.grow);
    launch(train,from,air,x,.046,z,.138);
    train.rotation.set(0,pi+a,.13*Math.sin(pi*air),'YXZ');
    train.scale.setScalar(.48+.6*ease(air));
    cast.position.set(x,.028,z);
    cast.rotation.y=a;
    cast.scale.setScalar(air);
    wheels.forEach(w=>w.rotation.z=a*10-air*4);
    smoke.forEach((s,i)=>{
      const a=(age*1.25+i/3)%1;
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
  return ({age,p},from,screen,view)=>{
    const t=age*2.61,land=ease((p-.11)/.62);
    block.position.set((view.mobile?.382:.536)*(1-land),0,.435*(1-land));
    block.rotation.y=-.82+.55*ease(age/1.83);
    root.rotation.y=view.frame.angle*.83;
    root.scale.setScalar((view.mobile?1.26:1.47)*(1-land)+.576*land);
    root.position.set(-.646*land,.826*land+.305*Math.sin(pi*land),.69*land);
    foreground(root,view,.26*Math.sin(pi*land));
    if(t<1)block.worldToLocal(local.copy(from));
    root.scale.multiplyScalar(view.grow);
    street.scale.setScalar(ease(t/.46));
    tower.scale.y=ease((t-.54)/.77);
    top.scale.setScalar(.017+.011*Math.sin(t*6));
    const ride=(Math.max(0,age-.35)*.37)%1;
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
  const perch=new Vector3();
  return ({age,p},from,screen,view)=>{
    const rise=ease(age/.44),land=ease((p-.09)/.69);
    const right=view.mobile?.59:.846;
    const {w,h,mobile,unit}=view;
    const x=w*(mobile?.891:.532),y=h*(mobile?.34:.187);
    const radius=Math.min(w*(mobile?.037:.024),h*.042);
    launch(moon,from,rise,right,1.57,-.04,.18);
    moon.position.lerp(atPixel(perch,x,y,view),land);
    moon.position.y-=.098*Math.sin(pi*land);
    moon.scale.setScalar(view.grow*rise*(1.1*(1-land)+unit*radius/.109*land));
    moon.rotation.y=view.frame.angle;
    foreground(moon,view,.24*land);
    stars.forEach((star,i)=>star.scale.setScalar(.62+.41*Math.sin(i+age*4)));
    birds.forEach(({bird,wings},i)=>{
      const fly=clamp((age-i*.063)/.45);
      const turn=ease(fly),dive=ease((p-.07-.04*i)/.71);
      const a=age*1.18-i*.59;
      launch(bird,from,turn,right-.087*i,.87+.057*i,.48,.07);
      const dx=radius*(1.34*Math.sin(a)-.21*i);
      const dy=radius*(1.47+.35*Math.cos(a)+.298*i);
      bird.position.lerp(atPixel(perch,x+dx,y+dy,view),dive);
      bird.position.y+=(1-dive)*turn*.175*Math.sin(age*3+i*.76)+.19*Math.sin(pi*dive);
      bird.rotation.set(0,view.frame.angle-.22+pi*ease((.24-Math.cos(a))/.48)*dive,.18*Math.cos(a),'YXZ');
      bird.scale.setScalar(view.grow*(i?.91:1.32)*turn*(1-dive+unit*radius*(i?2:3.8)*dive));
      foreground(bird,view,.28*dive);
      wings.forEach((wing,j)=>wing.rotation.z=(j?1:-1)*(.43+.68*Math.sin(14*age+i)));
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
  return ({age,p},from,screen,view)=>notes.forEach((note,i)=>{
    const t=Math.max(0,age-.163*i);
    const side=i%2?1:-1;
    const end=ease((p-.22-.04*i)/.48);
    const turn=ease(t/.53);
    const x=side*(view.mobile?(side>0?.294:.515):.65)+.068*Math.sin(3*t);
    launch(note,from,turn,x,1.03+.165*i+.12*Math.sin(4*t),.18,.12);
    note.position.lerp(screen,end);
    note.position.y+=.067*Math.sin(pi*end);
    note.rotation.set(0,view.frame.angle+.27*Math.cos(4*t),.34*Math.cos(5*t));
    note.scale.setScalar(.87*turn*(1-end));
    foreground(note,view,.13*Math.sin(pi*end));
  });
}

function catWalk(root,shade,joints){
  const perch=new Vector3(),elbow=new Vector3();
  const {cat,animate}=kitten(root,true);
  const cast=shadow(root,shade,0,.001,0,.624,.54);
  const heart=group(root);
  for(const side of [-1,1])oval(heart,coral,side*.028,0,0,.037,.062,.022).rotation.z=-side*.68;
  return ({age,p},from,screen,view)=>{
    const jump=clamp(age/.3);
    const walk=1-ease((age-.28)/.32);
    const rub=ease((age-.52)/.23);
    const x=.345+.248*walk-.127*rub;
    const land=ease((p-.13)/.69);
    // 팔의 움직임에 맞춰 손목과 팔꿈치 사이에 착지
    joints['손.R'].bone.getWorldPosition(perch);
    joints['아래팔.R'].bone.getWorldPosition(elbow);
    perch.lerp(elbow,.975);
    perch.y+=.042;
    launch(cat,from,jump,x,.008,.234-.117*walk,.255);
    cast.position.set(x,.001,cat.position.z);
    cast.scale.setScalar(jump*(1-land));
    cat.position.lerp(perch,land);
    cat.position.y+=.32*Math.sin(pi*land);
    cat.rotation.set(-.17*Math.sin(jump*pi),-.38-.64*walk-.2*rub-.62*land,.17*rub*(1-land),'YXZ');
    cat.scale.setScalar(view.grow*(.52+.87*ease(jump)-1.137*land));
    cat.scale.y*=1-.17*Math.sin(pi*clamp((age-.3)/.172));
    animate(age*1.3,walk,rub*(1-land));
    const lift=clamp((age-.57)/.76);
    heart.position.set(.385,.54+.255*lift,.205);
    heart.rotation.y=view.frame.angle;
    heart.scale.setScalar(1.26*Math.sin(pi*lift)**.63);
    foreground(heart,view,.17*Math.sin(lift*pi));
  };
}
const models={odie:locomotive,centient:city,'burn-my-nest':nightFlight,'happy-cat':catWalk,companion:rhythm};
export function createGameScene(world,joints){
  const shade=shadowMap(),cache={};
  const feet=shadow(world,shade,0,.002,0,.92,.46);
  feet.visible=false;
  let last='';
  const from=new Vector3(),screen=new Vector3();
  function build(id){
    if(cache[id])return cache[id];
    const root=group(world);
    root.visible=false;
    return cache[id]={root,animate:models[id](root,shade,joints)};
  }
  function update(actor,id,origin,view,age,thought){
    if(id==='companion'&&origin.p>=.83)id='';
    feet.visible=!!id&&origin.p<.56;
    if(last!==id){
      if(last)cache[last].root.visible=false;
      if(id)build(id).root.visible=true;
      last=id;
    }
    if(id){
      const {animate}=cache[id];
      atPixel(from,origin.x*view.w,origin.y*view.h,view);
      view.screen.getWorldPosition(screen);
      animate(origin,from,screen,view);
    }
    // 한 팔로 반대쪽 팔꿈치를 받치고 손끝은 턱 아래에 고정
    if(thought>.001){
      reachLocal(joints,actor,1,-.061,.911,.192,-1,.19,0,thought);
      reachLocal(joints,actor,-1,-.053,1.158+.012*Math.cos(age*4),.171,.16,1,.42,thought);
    }
  }
  return {update,*prepare(){
    for(const id of Object.keys(models))yield build(id).root;
  }};
}
