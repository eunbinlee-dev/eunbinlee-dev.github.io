import { SphereGeometry, CanvasTexture, SRGBColorSpace, PlaneGeometry, MeshBasicMaterial, InstancedMesh, RoundedBoxGeometry, Matrix4 } from './vendor/three.js?v=ac6e0c7693ca02f6';
import { box, surface, reachLocal, controls } from './devices.js?v=ac6e0c7693ca02f6';
import { group, mesh, drum, ring, oval, ink, cream, night, black, coral, gold, mint, luminous, kitten } from './miniatures.js?v=ac6e0c7693ca02f6';
import { chair, legs, shadow, shadowMap } from './workstation.js?v=ac6e0c7693ca02f6';
import { paper, ease } from './work_art.js?v=ac6e0c7693ca02f6';

const hoodieGray=0xadaeb1;

// 목 안쪽에서 등으로 이어지는 접힌 천의 단면 높이, 반폭, 앞끝과 뒤끝
function foldedHood(parent){
  const sections=[
    [1.155,0,-.028,-.028],
    [1.169,.043,.045,-.078],
    [1.18,.068,.067,-.096],
    [1.173,.083,.081,-.111],
    [1.151,.096,.087,-.124],
    [1.127,.103,.081,-.136],
    [1.116,.104,.046,-.14],
    [1.096,.103,-.017,-.132],
    [1.071,.099,-.045,-.138],
    [1.035,.089,-.058,-.134],
    [.998,.07,-.064,-.123],
    [.966,.042,-.07,-.112],
    [.949,.02,-.072,-.099],
    [.946,0,-.08,-.08]
  ];
  const segments=32;
  const fabric=new SphereGeometry(1,segments,sections.length-1);
  const points=fabric.attributes.position;
  sections.forEach(([height,width,front,back],row)=>{
    for(let j=0;j<=segments;j++){
      const angle=2*Math.PI*j/segments;
      const u=Math.sin(angle),v=Math.cos(angle);
      const fall=Math.max(0,1-Math.abs(row-4)/4);
      const under=Math.max(0,1-Math.abs(row-9)/4);
      const y=height-.035*fall*Math.max(0,v)**4+.02*under*u*u;
      const z=(front+back+(front-back)*v)/2+.01*under*Math.max(0,-v)**12;
      points.setXYZ(row*(segments+1)+j,width*u,y,z);
    }
  });
  fabric.computeVertexNormals();
  const hood=group(parent);
  mesh(hood,surface(hoodieGray),fabric,0,0,0);
  for(const side of [-1,1]){
    const length=side===1?.106:.122;
    const cord=drum(hood,cream,side*.024,1.124-length/2,.09,.0037,length);
    cord.rotation.set(-.065,0,.079*side);
    drum(hood,cream,side*.028,1.122-length,.094,.005,.015);
  }
  return hood;
}

// 기존 관절과 가중치를 유지하고 소매 끝과 밑단으로 갈수록 폭을 좁히는 재단
function sweatshirt(shirt){
  const geometry=shirt.geometry.clone();
  const {position,skinIndex}=geometry.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    const bone=shirt.skeleton.bones[skinIndex.getX(i)].name;
    if(/^(위팔|아래팔)/.test(bone)){
      const center=Math.sign(x)*(.087+(1.11-y)*.262);
      const extra=.36*Math.min(1,Math.max(0,(y-.707)/.056),Math.max(0,(1.14-y)/.112));
      position.setX(i,x+(x-center)*extra);
      position.setZ(i,z+(z+.02)*extra);
    }else{
      const fit=Math.min(1,Math.max(0,(1.17-y)/.1),Math.max(0,(y-.66)/.07));
      position.setX(i,x*(1+.16*fit));
      position.setZ(i,z*(1+.09*fit));
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

// 원본의 옷과 신발 재질은 집 장면을 벗어나면 즉시 복원
function homeClothes(actor,joints){
  const fabrics=new Map(),buttons=[];
  let top;
  const colors={'셔츠':hoodieGray,'바지':0x6b6061,'신발':0xecbd81};
  actor.traverse(obj=>{
    if(!obj.isMesh)return;
    const mat=obj.material;
    const type=mat.name.split(' ')[0];
    if(type==='단추')buttons.push(obj);
    if(mat.name==='셔츠 · 아이보리 면')top={obj,plain:obj.geometry,home:sweatshirt(obj)};
    if(colors[type])fabrics.set(mat,{plain:mat.color.clone(),home:colors[type]});
  });
  const hood=foldedHood(actor);
  joints['가슴'].bone.attach(hood);
  const slippers=[-1,1].map(side=>{
    const shoe=group(actor);
    const fleece=surface(0xffe3b0);
    oval(shoe,fleece,.097*side,.064,.039,.078,.061,.086);
    oval(shoe,cream,.097*side,.103,.002,.075,.022,.057);
    joints[side===1?'발.L':'발.R'].bone.attach(shoe);
    return shoe;
  });
  let previous;
  return home=>{
    if(home===previous)return;
    previous=home;
    for(const [mat,{plain,home:color}] of fabrics)mat.color.set(home?color:plain);
    if(top)top.obj.geometry=home?top.home:top.plain;
    for(const b of buttons)b.visible=!home;
    for(const shoe of slippers)shoe.visible=home;
    hood.visible=home;
  };
}

function easyChair(desk,shade){
  const chair=group(desk,0,.219,0);
  const oak=surface(0xb47747),sand=surface(0xe5a569),fabric=surface(0xffca8b);
  shadow(chair,shade,0,.002,0,1,.89);
  for(const x of [-1,1]){
    for(const z of [-1,1]){
      drum(chair,oak,.203*x,.163,.142*z,.032,.34,.023).rotation.set(-.094*z,0,.117*x);
    }
    box(chair,sand,[.107,.262,.408],[.216*x,.408,.002],.053);
  }
  box(chair,sand,[.521,.123,.447],[0,.297,0],.058);
  box(chair,fabric,[.435,.091,.416],[0,.34,.016],.044);
  box(chair,sand,[.56,.594,.183],[0,.544,-.228],.087).rotation.x=-.16;
  const pillow=box(chair,fabric,[.479,.417,.175],[0,.589,-.161],.086);
  pillow.rotation.x=-.17;
  for(const x of [-.144,.144])oval(chair,sand,x,.598,-.073,.017);
  return chair;
}

function coffee(table,shade){
  const mug=group(table,-.237,0,.625);
  shadow(mug,shade,0,.002,0,.43,.36);
  drum(mug,surface(0x835535),0,.009,0,.117,.014);
  drum(mug,cream,0,.089,0,.08,.151,.067);
  ring(mug,cream,0,.165,0,.077,.006).rotation.x=Math.PI/2;
  drum(mug,surface(0x6c3920),0,.166,0,.071,.003);
  ring(mug,cream,0,.094,.084,.044,.012).rotation.y=Math.PI/2;
  return mug;
}

const during=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));

// 손을 뗀 시간을 빼서 다시 타이핑할 때 같은 글자에서 시작
function deskAction(era,age,still){
  if(era===0)return {typing:age,look:0,reach:0};
  const testing=era===1;
  const duration=testing?6.9:8.2;
  const start=testing?1.87:1.46,end=testing?5.56:6.67;
  const cycle=still?(testing?0:3.9):age%duration;
  const active=Math.floor(age/duration)*(duration-end+start)+Math.min(cycle,start)+Math.max(0,cycle-end);
  const typing=still?6:active*(testing?1.34:.91);
  if(testing)return {cycle,typing,look:during(cycle,1.69,2.34,4.76,5.49),
    reach:during(cycle,start,2.46,5.06,end),lift:during(cycle,2.46,3.14,4.35,5.06)};
  return {cycle,typing,keys:during(cycle,1.9,2.49,5.78,6.36),look:during(cycle,1.35,1.94,6.06,6.74),
    reach:during(cycle,start,1.93,6.19,end),pet:during(cycle,2.48,3.12,5.05,5.73)};
}

function testPhone(parent,light){
  const phone=group(parent);
  const teal=surface(0x4e918f);
  box(phone,teal,[.189,.343,.032],[0,0,0],.016);
  box(phone,mint,[.084,.082,.012],[-.04,.117,.018],.006);
  const screen=luminous(0xc4efff);
  box(phone,screen,[.175,.318,.004],[0,0,-.017]);
  for(const i of [0,1]){
    const x=-.057+.034*i,y=.132-.035*i;
    drum(phone,ink,x,y,.027,.018,.011).rotation.x=Math.PI/2;
    drum(phone,black,x,y,.034,.013,.005).rotation.x=Math.PI/2;
  }
  oval(phone,screen,-.019,.137,.025,.009);
  box(phone,cream,[.042,.045,.002],[0,-.023,.016],.001).rotation.z=.78;
  phone.scale.setScalar(.93);
  function notify({cycle,lift}){
    const alert=during(cycle,1.48,1.59,1.98,2.09);
    const buzz=alert*Math.sin(49*cycle);
    const power=during(cycle,1.48,1.67,4.93,5.4);
    screen.color.setHex(0xc4efff).multiplyScalar(.028+power);
    phone.position.set(-.32+.047*lift+.004*buzz,.196+.175*lift,.26+.032*lift);
    phone.rotation.set(-.152-.27*lift,-2.35+1.03*lift,.115*lift+.022*buzz,'YXZ');
    light.color.setHex(0x8ad9ff);
    light.distance=.83;
    light.intensity=power*(.103+.018*lift+.054*alert);
    phone.localToWorld(light.position.set(0,.097,-.072));
  }
  return {phone,notify};
}

function graduation(parent){
  const cap=group(parent,0,1.754,-.012);
  cap.rotation.set(.13,.07,-.075);
  drum(cap,ink,0,-.03,0,.267,.131,.26);
  box(cap,night,[.595,.026,.595],[0,.048,0],.01).rotation.y=Math.PI/4;
  const tassel=group(cap,.358,.061,.063);
  box(cap,gold,[.383,.01,.011],[.184,.064,.032]).rotation.y=-.17;
  drum(tassel,gold,0,-.098,0,.006,.2);
  oval(tassel,gold,0,-.20,0,.018);
  drum(tassel,gold,0,-.24,0,.011,.072,.022);
  const diploma=group(parent);
  drum(diploma,cream,0,0,0,.044,.43);
  drum(diploma,coral,0,0,0,.046,.04);
  for(const side of [-1,1]){
    oval(diploma,coral,side*.024,0,.046,.029,.015,.012);
    box(diploma,coral,[.02,.08,.005],[side*.023,-.037,.046]).rotation.z=side*.35;
  }
  return {cap,tassel,diploma};
}

// 예제 코드가 입력되는 편집기
const examples=[
  ['void Update() {','  if (jumpPressed) {','    player.Jump();','  }','  camera.Follow(player);','}'],
  ['void OnSelect() {','  if (isReady) {','    view.Refresh();','    SaveChanges();','  }','}']
];
function editor(lid){
  const p=paper(640,394);
  const texture=new CanvasTexture(p.canvas);
  texture.colorSpace=SRGBColorSpace;
  mesh(lid,new MeshBasicMaterial({map:texture}),new PlaneGeometry(.71,.437),0,0,.023);
  let last;
  return (era,t)=>{
    const step=Math.floor(t*13)%110;
    if(last===era*110+step)return;
    last=era*110+step;
    const {rect,ctx}=p;
    rect(0,0,640,394,'#182136');
    rect(0,0,640,36,'#353c52');
    for(const [i,color] of ['#f2836c','#ffdb87','#62d6bc'].entries())rect(16+22*i,11,13,13,color,7);
    rect(0,36,111,358,'#222c44');
    for(let i=0;i<9;i++)rect(i%4?29:15,67+i*29,i%3?59:45,8,i%4?'#63728c':'#9db7d3',4);
    let remaining=step+16;
    ctx.font='24px monospace';
    examples[era].some((line,i)=>{
      const y=92+i*44;
      ctx.fillStyle='#7285a1';
      ctx.fillText(i+1,128,y);
      let x=168;
      for(const word of line.slice(0,remaining).split(/(\s+|[.(){}:;])/)){
        ctx.fillStyle=/^(void|if|for|in)$/.test(word)?'#f7a7ce':/^[A-Z]/.test(word)?'#fed598':'#a7e0fa';
        ctx.fillText(word,x,y);
        x+=ctx.measureText(word).width;
      }
      remaining-=line.length;
      if(remaining<=0||i===examples[era].length-1){
        if(remaining<=0||step%13<7)rect(x,y-22,4,27,'#fff1bc');
        return true;
      }
    });
    texture.needsUpdate=true;
  };
}

function notebook(table){
  const laptop=group(table,.09,0,.288);
  laptop.rotation.y=-2.64;
  const metal=surface(0xa3a7b5,.4,.42);
  box(laptop,metal,[.602,.024,.421],[0,.012,0],.011);
  box(laptop,night,[.418,.012,.023],[0,.026,-.196],.005);
  box(laptop,night,[.208,.001,.12],[0,.024,.126],.0005);
  box(laptop,metal,[.201,.001,.113],[0,.0246,.126],.0005);

  // 본체 윗면에서 키캡만 얇게 돌출
  const keys=new InstancedMesh(new RoundedBoxGeometry(.033,.004,.031,1,.0018),ink,65);
  const transform=new Matrix4();
  let count=0;
  for(let row=0;row<5;row++){
    for(let col=0;col<13;col++){
      if(row===4&&col>=4&&col<=8)continue;
      keys.setMatrixAt(count++,transform.makeTranslation((col-6)*.04,.025,row*.04-.14));
    }
  }
  keys.count=count;
  laptop.add(keys);
  box(laptop,ink,[.193,.004,.031],[0,.025,.02],.0018);
  return laptop;
}

function deskKitten(table,shade){
  const {cat,animate}=kitten(table);
  const footprint=shadow(table,shade,0,0,0,.428,.42);
  function move(t,{cycle,pet,keys}){
    const jump=4*keys*(1-keys);
    const crouch=during(cycle,1.53,1.78,1.87,2.1)+during(cycle,5.45,5.67,5.78,5.96);
    const turn=during(cycle,1.17,1.93,2.17,2.84);
    const floor=.008+.025*keys;
    cat.position.set(-.392+.379*keys,floor+.092*jump,.312+.057*keys);
    cat.scale.set(.94,.94+.062*jump-.14*crouch,.94);
    cat.rotation.set(.11*crouch-.12*jump,-1.09+2.37*turn-.11*keys+.12*Math.sin(t*2.2),0,'YXZ');
    footprint.position.set(cat.position.x,floor-.004,cat.position.z);
    footprint.scale.setScalar(1-.37*jump);
    animate(t,jump,pet);
  }
  return {cat,footprint,move};
}

function deskModel(parent,light){
  const desk=group(parent),shade=shadowMap(),wood=surface(0xaa6841);
  shadow(desk,shade,.085,.219,.316,2.25,1.56);
  const {seat}=chair(desk,shade),armchair=easyChair(desk,shade);
  seat.position.y=.219;
  const table=group(desk,0,.817,0),mug=coffee(table,shade);
  box(table,wood,[1.362,.068,.714],[.14,-.034,.441],.027);
  box(table,ink,[1.319,.03,.668],[.14,-.081,.441]);
  for(const x of [-.45,.731]){
    shadow(table,shade,x,-.597,.442,.345,.947);
    box(table,ink,[.082,.528,.095],[x,-.342,.442]);
    box(table,ink,[.104,.039,.596],[x,-.578,.442]);
  }
  const {board,mouse,wheel}=controls();
  table.add(board,mouse,wheel);
  board.position.set(.031,.022,.29);
  mouse.position.set(-.286,.033,.261);
  wheel.position.set(-.286,.058,.28);
  const mat=box(table,night,[.758,.006,.363],[-.017,.003,.294],.003);
  const lid=group(table),base=group(table,.492,0,.523);
  box(base,ink,[.321,.028,.285],[0,.015,0]);
  box(base,night,[.066,.367,.078],[.044,.201,.019]);
  box(lid,ink,[.765,.491,.043],[0,0,0],.021);
  box(lid,night,[.722,.457,.027],[0,0,-.022]);
  const code=editor(lid);
  const laptop=notebook(table);
  const {phone,notify}=testPhone(table,light);
  const dock=group(table,-.32,0,.26);
  dock.rotation.y=-2.35;
  shadow(dock,shade,0,.001,0,.362,.247);
  box(dock,ink,[.213,.035,.126],[0,.018,0],.016);
  box(dock,mint,[.128,.112,.017],[0,.079,.035],.007).rotation.x=-.152;
  const {cat,footprint,move}=deskKitten(table,shade);
  return (era,home,t,age,still)=>{
    const testing=era===1,pet=era===2;
    const action=deskAction(era,age,still);
    code(home?1:0,action.typing);
    seat.visible=board.visible=base.visible=mat.visible=mouse.visible=wheel.visible=!home;
    armchair.visible=mug.visible=laptop.visible=home;
    wood.color.setHex(home?0xc99163:0xaa6841);
    if(home){
      lid.position.set(0,.21,-.25).applyQuaternion(laptop.quaternion).add(laptop.position);
      lid.rotation.set(-.273,laptop.rotation.y,0,'YXZ');
      lid.scale.setScalar(.78);
    }else{
      lid.position.set(.453,.418,.535);
      lid.rotation.set(-.072,-2.016,0,'YXZ');
      lid.scale.setScalar(1);
    }
    dock.visible=phone.visible=testing;
    if(testing)notify(action);
    footprint.visible=cat.visible=pet;
    if(pet)move(t,action);
    return {phone,cat,laptop,action};
  };
}

export function createCareer(actor,joints,pose,light){
  const dress=homeClothes(actor,joints);
  const props=group(actor),workspace=group(props),update=deskModel(workspace,light);
  const {cap,diploma,tassel}=graduation(props);
  const head=joints['머리'].bone;
  head.attach(cap);
  return (era,t,age,wave,still)=>{
    props.visible=era>=0;
    cap.visible=diploma.visible=era===3;
    const home=era===1||era===2;
    dress(home);
    if(!props.visible)return;
    const breath=Math.sin(t*2.2);
    workspace.visible=era<3;
    if(era===3){
      tassel.rotation.z=.1*Math.sin(2.72*t);
      diploma.position.set(.238,.905+.019*breath,.239);
      diploma.rotation.set(.26,0,-.49-.17*Math.sin(2*t)-.31*wave);
      reachLocal(joints,diploma,1,0,-.071,-.043,0,.6,1);
      return;
    }
    actor.position.y=-.219;
    const {phone,cat,laptop,action}=update(era,home,t,age,still);
    const {typing,look,reach,pet=0,lift=0,keys=0}=action;
    const testing=era===1;
    const attention=look*(1-wave);
    pose('골반',0,0,0);
    const lean=testing?.109-.175*lift:era===2?-.094+.071*pet:.066;
    pose('허리',lean+.02*breath,.05-.134*attention,0);
    pose('가슴',.03*breath,.075-.115*attention,0);
    pose('목',.038,0,0);
    const pitch=testing?.094+.21*attention-.057*lift:era===2?.265+.143*attention-.123*pet:.106;
    const glance=testing?.815-.113*lift:.82-.41*keys;
    pose('머리',pitch+.046*breath,(home?.211:.35)-glance*attention-.82*wave,
      -.036+.061*attention+.089*pet+.066*wave);
    const beat=home?typing:t;
    for(const side of [-1,1]){
      legs(pose,side,0,0,1);
      const press=still?0:Math.sin(beat*16+side*1.4);
      const key=side*.084+.031*Math.sin(beat*2.21+side);
      if(home){
        reachLocal(joints,laptop,side,-key,.066+.009*press,.048+.022*Math.cos(3*beat+side),side*.18,-.56,-1);
      }else{
        const z=.209+.028*Math.sin(3*t+side);
        reachLocal(joints,actor,side,key,.917+.016*press,z,-side*.22,-.59,1);
      }
    }
    if(testing&&reach)reachLocal(joints,phone,-1,-.093,-.086,.015,.65,.93,.12,reach);
    if(era===2&&reach){
      reachLocal(joints,actor,1,.183,.936,.158,-.22,-.4,1,reach);
      reachLocal(joints,actor,-1,-.256,1.11,.115,-.12,.49,1,reach);
      const stroke=Math.sin(6*t);
      if(pet)reachLocal(joints,cat,-1,-.064+.026*stroke,.378+.012*stroke,.1+.025*stroke,.88,-.23,-.49,pet);
    }
    if(wave){
      const side=testing?1:-1;
      reachLocal(joints,actor,side,side*.332+.049*Math.sin(t*15),1.24,.214,0,1,0,wave);
    }
  };
}
