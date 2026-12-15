import {
  Group, Mesh, MeshBasicMaterial, PlaneGeometry, CylinderGeometry, TorusGeometry, Vector3,
  CanvasTexture
} from './vendor/three.js?v=b995881ca3c65f91';
import { surface, box, phone, controls, monitorStand, reach } from './devices.js?v=b995881ca3c65f91';
import { secondsPerItem } from './order_screen.js?v=b995881ca3c65f91';
import { workScreens, reviewAt, reviewCycle } from './work_screens.js?v=b995881ca3c65f91';

const pi=Math.PI;
const blend=(a,b,t)=>a+(b-a)*t;
const ease=(x,a,b)=>{
  const s=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return s*s*(3-2*s);
};
const top=.594;
function cylinder(parent,material,x,y,z,r,h,base=r){
  const part=new Mesh(new CylinderGeometry(r,base,h,24),material);
  part.position.set(x,y,z);
  parent.add(part);
  return part;
}

export function shadowMap(){
  const c=document.createElement('canvas');
  c.width=c.height=128;
  const ctx=c.getContext('2d'), gradient=ctx.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'#080515ee');
  gradient.addColorStop(.55,'#08051299');
  gradient.addColorStop(1,'#08040e00');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,128,128);
  return new MeshBasicMaterial({map:new CanvasTexture(c),transparent:true,depthWrite:false});
}
export function shadow(parent,mat,x,y,z,w,d){
  const mesh=new Mesh(new PlaneGeometry(w,d),mat);
  mesh.rotation.x=-pi/2;
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}

export function chair(parent,shadowMat){
  const seat=new Group(),back=new Group();
  const frame=surface(0x262537),fabric=surface(0x49495d),edge=surface(0x7b7485);
  const trim=surface(0xdd954d),chrome=surface(0xada1a3,.24,.48);
  parent.add(seat);
  shadow(seat,shadowMat,0,.001,0,1.02,.97);
  cylinder(seat,chrome,0,.17,0,.035,.18);
  cylinder(seat,frame,0,.12,0,.057,.12);
  for(let i=0;i<5;i++){
    const spoke=new Group();
    seat.add(spoke);
    spoke.rotation.y=i*2*pi/5+.3;
    box(spoke,frame,[.053,.043,.275],[0,.078,.13],.018).rotation.x=.11;
    cylinder(spoke,frame,0,.038,.254,.037,.059).rotation.z=pi/2;
    cylinder(spoke,edge,0,.038,.254,.017,.061).rotation.z=pi/2;
  }
  box(seat,frame,[.393,.066,.37],[0,.236,.008],.031);
  box(seat,edge,[.436,.064,.401],[0,.272,.01],.031);
  box(seat,fabric,[.44,.126,.401],[0,.32,.01],.059);
  shadow(seat,shadowMat,0,.384,.01,.42,.375);
  for(const side of [-1,1]){
    box(seat,frame,[.045,.257,.055],[.214*side,.404,0],.019);
    box(seat,fabric,[.078,.049,.254],[.211*side,.542,.012],.024);
    cylinder(seat,trim,.232*side,.327,0,.031,.023).rotation.z=pi/2;
  }
  seat.add(back);
  back.position.set(0,.309,-.056);
  box(back,frame,[.413,.731,.113],[0,.364,-.087],.05);
  box(back,edge,[.431,.711,.084],[0,.376,-.066],.041);
  box(back,fabric,[.417,.703,.100],[0,.376,-.036],.049);
  box(back,trim,[.042,.056,.029],[-.209,.511,-.049],.009);
  box(back,frame,[.105,.202,.06],[0,.795,-.138],.024);
  box(back,fabric,[.42,.18,.112],[0,.878,-.15],.055);
  return {seat,back};
}

function accessories(table,shade){
  const peach=surface(0xc36a42), light=surface(0xfbe8be);
  const cup=new Group();
  table.add(cup);
  cup.position.set(-.382,top,.862);
  const cupShadow=shadow(cup,shade,0,.002,0,.33,.255);
  cylinder(cup,peach,0,.089,0,.084,.175,.073);
  cylinder(cup,light,0,.175,0,.084,.007);
  cylinder(cup,surface(0x352018),0,.179,0,.076,.002);
  const handle=new Mesh(new TorusGeometry(.05,.014,12,24),peach);
  handle.rotation.y=-pi/2;
  handle.position.set(0,.088,.083);
  cup.add(handle);
  const files=new Group();
  table.add(files);
  const paper=surface(0xfaf0d8), card=surface(0xd2b292),line=surface(0xa69180);
  const tabs=[peach,surface(0x6caa9e),surface(0xffca66)];
  for(let i=0;i<2;i++){
    const stack=new Group();
    files.add(stack);
    stack.position.set(-.555,top+.002,.386+.42*i);
    shadow(stack,shade,0,.001,0,.55,.68);
    for(let j=0;j<(i?3:6);j++){
      const bundle=new Group();
      stack.add(bundle);
      bundle.rotation.y=Math.sin(j*4+i)*.147;
      bundle.position.y=j*.034;
      box(bundle,card,[.247,.005,.343],[0,.004,0],.002);
      box(bundle,paper,[.241,.027,.333],[0,.02,0],.004);
      box(bundle,tabs[(i+j)%3],[.049,.005,.077],[-.121,.016,.10-j*.036],.002);
      if(j===(i?2:5)){
        for(let k=0;k<6;k++){
          box(bundle,line,[k===5?.083:.186,.002,.006],[k===5?.05:0,.034,-.118+k*.031],.001);
        }
      }
    }
  }
  return {cup,cupShadow,files};
}

function buildStation(parent){
  const desk=new Group(), shade=shadowMap();
  parent.add(desk);
  const walnut=surface(0x885139), frame=surface(0x313040);
  box(desk,walnut,[1.72,.083,1.08],[0,top-.0415,.708],.026);
  box(desk,surface(0x573326),[1.69,.044,1.04],[0,top-.092,.709],.014);
  for(const x of [-.745,.745]){
    shadow(desk,shade,x,0,.706,.43,1.58);
    box(desk,frame,[.086,.515,.104],[x,.278,.713],.024);
    box(desk,frame,[.105,.053,.83],[x,.028,.713],.024);
    box(desk,frame,[.127,.064,.69],[x,.48,.713],.018);
  }
  const input=controls();
  desk.add(input.group);
  input.group.position.y=top-.818;
  input.board.position.set(.08,.846,.334);
  box(desk,surface(0x343444),[.773,.01,.362],[.018,top+.005,.369],.005);
  const heelShadow=shadow(desk,shade,0,top+.011,.249,.47,.149);
  const main=monitorStand(), aux=monitorStand();
  for(const unit of [main,aux]){
    const pivot=new Group();
    desk.add(pivot);
    pivot.add(unit.group);
    unit.group.position.set(0,-.82,-.743);
    unit.monitor.rotation.y=pi;
    unit.pivot=pivot;
    shadow(pivot,shade,0,.002,0,.79,.36);
  }
  main.pivot.position.set(.098,top,.825);
  main.pivot.rotation.y=.81;
  aux.pivot.position.set(.64,top,.41);
  aux.pivot.rotation.y=1.39;
  aux.pivot.scale.setScalar(.74);
  const dock=new Group(), mobile=phone(true);
  desk.add(dock);
  dock.position.set(-.411,top,.542);
  dock.rotation.y=pi+1.31;
  shadow(dock,shade,0,.002,0,.45,.36);
  box(dock,frame,[.218,.028,.181],[0,.018,0],.014);
  box(dock,surface(0x918e95),[.107,.197,.031],[0,.12,-.023],.01);
  dock.add(mobile.group);
  mobile.group.position.set(0,.238,0);
  mobile.group.rotation.x=-.28;
  const {files,cup,cupShadow}=accessories(desk,shade);
  const {seat,back}=chair(parent,shade);
  const screens=workScreens(main.screen,aux.screen,mobile.screen);
  shadow(desk,shade,0,0,.672,2.23,1.49);
  return {desk,input,main,aux,dock,cup,cupShadow,files,seat,back,screens,heelShadow};
}

// 종아리의 중립 자세에서 이미 꺾인 각도까지 반영한 무릎과 발목 회전
export function legs(pose,side,lift,slide,sit){
  const suffix=side===1?'.L':'.R';
  const swing=ease(lift,0,.71);
  const settle=ease(lift,.68,1);
  const y=blend(.108,.116,sit)+.625*swing-.082*settle;
  const z=blend(-.024,.278,sit)-.038*swing+.173*settle;
  const hip=.625-.219*sit;
  const dy=y-hip;
  const a=.269,b=.25;
  const knee=Math.acos(Math.min(1,(z*z+dy*dy-a*a-b*b)/(2*a*b)));
  const thigh=Math.atan2(z,-dy)+Math.atan2(b*Math.sin(knee),a+b*Math.cos(knee));
  pose('허벅지'+suffix,-thigh+.041,0,side*(.077*sit+.05*slide));
  pose('정강이'+suffix,knee-.181,0,0);
  pose('발'+suffix,thigh-knee+.14-1.39*swing,side*.07*sit,side*.03*sit);
}

const wrist=new Vector3(),palm=new Vector3();
function hands(joints,side,chairZ,rest,clock,click,cup,offset,grip){
  // 휴식 중에는 양손을 팔걸이에 고정
  if(cup){
    wrist.set(-.255,.745+.017*Math.sin(clock*1.86),.033+chairZ);
  }else if(rest===1){
    wrist.set(.207*side,.595,.055+chairZ);
  }else{
    const left=side===1;
    const x=left?.171+.013*Math.sin(clock*2.15):-.255;
    const y=top+(left?.09+.009*Math.sin(clock*12):.098-.014*click);
    wrist.set(blend(x,.207*side,rest),blend(y,.595,rest)+.071*Math.sin(rest*pi),blend(left?.279:.238,.055+chairZ,rest));
  }
  wrist.z+=offset;
  palm.set(0,blend(-.23,-.08,rest),1);
  reach(joints,side,wrist,palm,grip);
  if(cup){
    // 손목에서 손잡이까지 거리를 고정하고 잔은 수평으로 유지
    joints['손.R'].bone.getWorldPosition(cup.position);
    cup.parent.worldToLocal(cup.position);
    cup.position.y-=.084;
    cup.position.z+=.134;
  }
}

// 목록에서는 의자와 찻잔만 남겨 작업 결과를 지켜보는 자세
function lounge(model,actor,joints,pose,eyes,smiles,still,clock,sit,look){
  const {desk,seat,back,cup,cupShadow}=model;
  const {focus,sip,yawn,stretch,doze,yaw,pitch,turn,nod}=look;
  const breath=still?0:Math.sin(clock*1.76);
  const rest=doze+.42*yawn;
  desk.visible=false;
  seat.visible=true;
  seat.rotation.y=actor.rotation.y=turn;
  seat.position.z=-.65*(1-ease(sit,0,.82));
  actor.position.set(0,-.219*sit,0);
  const settle=.22*Math.sin(pi*sit);
  const lean=settle+sit*(.163*focus-.121-.166*rest-.062*stretch+.026*breath);
  back.rotation.x=-.17-.23*rest+.127*focus;
  pose('골반',0,0,0);
  pose('허리',lean,.08*yaw,0);
  pose('가슴',.054*focus+.012*breath,0,.036*stretch);
  pose('목',.072-.051*yawn,0,0);
  pose('머리',.046+pitch+.09*nod+.11*focus+.23*doze-.16*yawn-.06*sip+.018*breath,.51*yaw*(1-.94*sip),.154*doze-.104*yawn);
  for(const side of [-1,1]){
    legs(pose,side,0,0,sit);
    const suffix=side===1?'.L':'.R';
    pose('쇄골'+suffix,0,0,0);
    pose('위팔'+suffix,0,0,side*.17);
    pose('아래팔'+suffix,-.3,0,0);
    pose('손'+suffix,0,0,0);
  }
  cup.visible=sit>.14;
  if(cup.parent!==actor)actor.add(cup);
  cupShadow.visible=false;
  const hold=ease(sit,.14,.87);
  cup.scale.setScalar(hold*.84);
  const bring=hold*sip;
  cup.position.set(-.098+.066*bring,.747+.011*breath+.411*bring+.068*focus,.196+.141*bring);
  cup.rotation.set(-.52*bring,-pi/2,0,'XYZ');
  // 잔의 기울기에 따라 손목이 손잡이를 따라가는 위치
  cup.localToWorld(wrist.set(0,.086,.154));
  reach(joints,-1,wrist,palm.set(.4,.22,1).transformDirection(actor.matrixWorld),hold);
  wrist.set(.208+.12*stretch-.174*yawn,.815+.413*yawn+.154*focus+.541*stretch,
    .092+.12*yawn+.16*focus-.048*stretch);
  actor.localToWorld(wrist);
  palm.set(-.4-.45*yawn,.9*(stretch+yawn),1-.8*stretch).transformDirection(actor.matrixWorld);
  reach(joints,1,wrist,palm,hold);
  for(const eye of eyes){
    const m=eye.morphTargetInfluences;
    m[0]=Math.max(m[0],doze,yawn,.72*sip);
    m[1]=focus*.66*(1-m[0]);
  }
  for(const face of smiles){
    const m=face.morphTargetInfluences;
    m[0]=.63-.28*focus-.56*yawn+.18*sip+.36*nod;
    m[2]=.04+doze*.12+yawn*.89;
    m[3]=.81*yawn;
    m[4]=m[2]*(1-m[2])*.75;
  }
}

export function createWorkstation(world,joints,pose,light){
  const root=new Group();
  root.visible=false;
  world.add(root);
  let model, previous, gettingUp=false, lastRest=0;
  let fromChair=false,chairYaw=0,cupTilt=0;
  const inHand=new Vector3(),tray=new Vector3();
  function update(key,t,actor,eyes,smiles,still,approach,look){
    if(model?.cup.parent===actor && !look){
      chairYaw=model.seat.rotation.y;
      cupTilt=model.cup.rotation.x;
      inHand.copy(model.cup.position);
      model.desk.add(model.cup);
      model.cup.rotation.set(0,0,0);
      model.seat.rotation.y=0;
    }
    if(!key){
      previous=null;
      if(root.visible) root.visible=false;
      return;
    }
    root.visible=true;
    model ||= buildStation(root);
    const {desk,input,main,aux,dock,cup,cupShadow,files,seat,back,screens}=model;
    if(look){
      root.position.z=0;
      lounge(model,actor,joints,pose,eyes,smiles,still,t,approach,look);
      previous='tools';
      return;
    }
    const shorts=key==='shorts-pipeline',team=key==='polpoland',order=key==='order-options';
    const elapsed=still?shorts?7:11:Math.max(0,t);
    const clock=team?elapsed%reviewCycle:elapsed;
    if(previous!==key){
      fromChair=previous==='tools';
      gettingUp=previous==='shorts-pipeline'&&lastRest>.7;
      previous=key;
    }
    const sit=fromChair?1:ease(approach,.17,.88);
    const pulse=still?0:Math.sin(elapsed*(shorts?1.56:2.07));
    if(elapsed>=.76) gettingUp=false;
    const waking=gettingUp?1-ease(clock,0,.76):0;
    const nap=shorts?ease(clock,.66,1.43):waking;
    lastRest=nap;
    const rest=team?waking:1;
    const sleep=shorts?ease(clock,.44,1.16):waking;
    const slide=shorts?ease(clock,.65,1.18):waking;
    const relief=order?ease(clock,secondsPerItem,secondsPerItem+1.25):0;
    const notice=team?ease(clock,reviewAt,reviewAt+.66)*(1-ease(clock,reviewCycle-.8,reviewCycle)):0;
    const inspect=team?ease(clock,reviewAt+.24,reviewAt+1.6)*(1-ease(clock,reviewAt+3.28,reviewAt+4.78)):0;
    // 첫 착석 이후에는 보드와 휴대폰 사이만 반복
    const board=team?blend(elapsed<reviewCycle?0:.55,1,ease(clock,.81,2.14))*(1-.45*ease(clock,reviewAt+3.3,reviewAt+4.8)):0;
    const shop=order?ease(clock,1.1,2.72)*(1-.53*ease(clock,9.4,11.3)):0;
    const click=team?ease(clock,1.37,1.59)*(1-ease(clock,1.59,1.78)):0;
    const swivel=team?-.06-.49*inspect:order?-.1-.11*relief:-.12-.57*sleep;
    const recline=nap*(.44+.01*pulse)+(order?.105+.035*relief:0);
    const lean=(order?.05*(1-relief):.054*(1-slide))*sit+.25*Math.sin(sit*pi);
    const nod=order&&!still?Math.sin(ease(clock%(secondsPerItem*5),5.9,6.61)*pi)*.105:0;

    // 발을 바닥에 둔 채 골반이 뒤로 내려가도록 의자와 카메라의 기준점 동기화
    root.position.z=-.302*(fromChair?ease(approach,0,.72):sit);
    const distance=fromChair?1-ease(approach,0,.69):0;
    desk.position.set(3.55*distance,0,.91*distance);
    desk.visible=fromChair||approach>.02;
    seat.visible=fromChair||approach>.02;
    screens(key,clock);
    aux.pivot.visible=dock.visible=team;
    const setDown=ease(approach,.49,.86);
    cupShadow.visible=!order&&(!fromChair||setDown>.92);
    cup.visible=!order||approach>.44;
    cup.rotation.y=pi;
    cup.scale.setScalar(order?.81*ease(approach,.44,.75):1);
    if(!order)cup.position.set(-.436,top,team?.294:.413);
    files.visible=order;
    model.heelShadow.visible=shorts&&clock>1.62;
    model.heelShadow.scale.setScalar(ease(clock,1.62,2.01));
    main.pivot.position.set(team?-.023:.102,top,team?.941:order?.9:.815);
    main.pivot.rotation.y=team?.64:.87;
    main.pivot.scale.setScalar(team?.97:1.06);
    light.color.setHex(shorts?0xffb48a:team?0xc3b6ff:0xb3dbff);
    light.distance=1.45;
    light.intensity=(shorts?.07:.11)*sit;
    light.position.set(-.16,1.06,root.position.z+.44);
    input.board.position.x=shorts?.139:.067;
    input.board.position.z=shorts?.466:.334;
    input.mouse.position.z=shorts?.409:.305;
    input.wheel.position.z=input.mouse.position.z+.035;
    input.mouse.position.y=.855-.003*click;
    input.wheel.position.y=.879-.003*click;
    dock.rotation.z=team&&!still?.028*Math.sin((clock-reviewAt)*55)*ease(clock,reviewAt,reviewAt+.09)*(1-ease(clock,reviewAt+.28,reviewAt+.56)):0;
    // 무릎을 먼저 접을 공간 확보 후 신발 뒤꿈치를 책상 모서리에 안착
    seat.position.z=-(order?.088*sit:0)-(fromChair?0:.68)*(1-ease(approach,0,.66))-.28*slide+.10*(shorts?ease(clock,1.65,2.01):waking)*slide;
    back.rotation.x=-.061-recline;
    actor.position.set(0,-.219*sit,root.position.z+seat.position.z*ease(approach,.6,.91));
    seat.rotation.y=fromChair?chairYaw*(1-ease(approach,0,.5)):0;
    if(fromChair)actor.rotation.y=seat.rotation.y;
    else actor.rotation.y*=1-ease(approach,0,.45);
    pose('골반',0,0,0);
    pose('허리',lean-recline*.76,0,.01*pulse);
    pose('가슴',-recline*.24+.009*pulse,0,0);
    pose('목',-.053*sleep,swivel*.22*sit,0);
    const watching=fromChair?1-ease(elapsed,.49,.81):0;
    const glance=team?-.41:.42;
    pose('머리',.075+.21*inspect-.173*sleep+.018*pulse+nod+(order?.22:.09)*watching,
      blend(swivel*.78*sit,glance,watching),.13*sleep-.05*relief);
    for(const side of [1,-1]){
      const suffix=side===1?'.L':'.R';
      const lift=shorts?ease(clock,side===1?1.04:1.28,side===1?1.76:2.01):waking;
      legs(pose,side,lift,slide,sit);
      pose('쇄골'+suffix,0,0,0);
      pose('위팔'+suffix,-.07,0,0);
      pose('아래팔'+suffix,-.22,0,0);
      pose('손'+suffix,0,0,0);
      const typing=team&&fromChair?1-ease(approach,.37,.82):rest;
      hands(joints,side,seat.position.z,typing,elapsed,click,order&&side===-1?cup:null,
        root.position.z,fromChair?1:ease(approach,.38,.87));
    }
    // 목록에서 들던 잔을 따라가며 발주 확인 중에는 손에, 나머지는 책상 위에 안착
    if(fromChair&&approach<.98){
      actor.localToWorld(tray.copy(inHand));
      desk.worldToLocal(tray);
      cup.visible=true;
      cup.position.lerp(tray,1-setDown);
      cup.position.y+=.09*Math.sin(pi*setDown);
      cup.rotation.set(cupTilt*(1-setDown),blend(-pi/2,-pi,setDown),0);
      cup.scale.setScalar(blend(.84,order?.81:1,setDown));
      cup.localToWorld(wrist.set(0,.086,.154));
      reach(joints,-1,wrist,palm.set(.4,.22,1).transformDirection(actor.matrixWorld),1-ease(approach,.84,.98));
    }else cup.rotation.x=0;
    for(const eye of eyes){
      eye.morphTargetInfluences[0]=Math.max(eye.morphTargetInfluences[0],sleep,order?.13*(1-relief):0);
      eye.morphTargetInfluences[1]=(team?.32*notice:order?.37*relief:0)*(1-eye.morphTargetInfluences[0]);
    }
    for(const face of smiles){
      const m=face.morphTargetInfluences;
      m[0]=order?.96*relief:shorts?.48+.25*sleep:.4+.49*notice;
      m[1]=order?.13*(1-relief):0;
      m[2]=shorts?sleep*(.18+.072*pulse):.07*relief;
      m[3]=sleep*.53;
      m[4]=m[2]*(1-m[2])*.75;
    }
    // 결과가 넘어가는 순간에만 휴대폰을 따라가고, 옵션 선택 동안에는 상품 화면에 초점 유지
    const focus=team?board:shop;
    const angle=team?-1.94-.22*board:-1.57-.49*shop;
    const z=team?.431+.396*board:.41+.44*shop;
    return {
      screen:main.screen,
      x:team?blend(-.036*board,-.413,inspect):.09*shop,
      y:shorts?.875:blend(.913+.151*focus,.837,inspect),
      z:root.position.z+(shorts?.339-.159*slide:blend(z,.542,inspect)),
      angle:shorts?-1.24-.17*slide:blend(angle,-1.47,inspect),
      height:shorts?2.19:blend(2.13-1.1*focus,.78,inspect),
      span:shorts?2.61:blend(2.37-1.01*focus,.68,inspect),
      distance:blend(3.6-1.56*focus,1.42,inspect),
      lift:shorts?.83:blend(.94-(team?.54:.65)*focus,.39,inspect)
    };
  }
  return {update,*prepare(){
    model ||= buildStation(root);
    yield root;
    // 모니터 글자는 처음 그릴 때 가장 느려 미리 한 번 그림
    for(const key of ['polpoland','shorts-pipeline','order-options']){
      model.screens(key,0);
      yield root;
    }
  }};
}
