import {
  WebGLRenderer, Scene, PerspectiveCamera, DirectionalLight, HemisphereLight,
  Group, Quaternion, Vector3, GLTFLoader, Color, PointLight
} from './vendor/three.js?v=db1beeffc5518add';
import { createGreeting } from './greeting.js?v=db1beeffc5518add';
import { createDevices } from './devices.js?v=db1beeffc5518add';
import { createWorkstation } from './workstation.js?v=db1beeffc5518add';
import { createCareer } from './career_scene.js?v=db1beeffc5518add';
import { createGameScene } from './game_scene.js?v=db1beeffc5518add';
import { createToolScene, activity } from './tool_scene.js?v=db1beeffc5518add';
import { createStage } from './supernova_stage.js?v=db1beeffc5518add';

const axisX = new Vector3(1, 0, 0);
const axisY = new Vector3(0, 1, 0);
const axisZ = new Vector3(0, 0, 1);
const smooth = (x) => x * x * (3 - 2 * x);
const limit = (x) => Math.max(0, Math.min(1, x));

export async function createActor(canvas,anchor) {
  const renderer = new WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:'low-power'});
  const world = new Scene();
  const actor = new Group();
  world.add(actor);
  const camera = new PerspectiveCamera(16, 1, 0.1, 20);
  camera.position.set(0, 1.33, 7.27);
  camera.lookAt(0, .913, 0);
  const {scene} = await new GLTFLoader().loadAsync('/assets/hologram/eunbin.glb');
  actor.add(scene);
  const fill = new HemisphereLight(0xdadffe, 0xba8771, .72);
  world.add(fill);
  function directional(colour, power, x, y, z) {
    const lamp = new DirectionalLight(colour, power);
    lamp.position.set(x, y, z);
    world.add(lamp);
    return lamp;
  }
  const lamp = directional(0xffd49e, 1.85, 4.5, 2.9, 3);
  const windowLight = directional(0xb9d5ff, .9, -4, 1.1, 4);
  const warmBack = directional(0xffb56e, 3.45, 3, 1.2, -3);
  const coolBack = directional(0x8998c3, 2.45, -4, 2, -4);
  const highlight = directional(0xebcfaa, 0, 4, .2, 1);

  const eyes = [], smiles = [], joints = {};
  scene.updateMatrixWorld(true);
  const edge = {value:new Color('#60e4ff')};
  scene.traverse(obj => {
    if (obj.isBone) {
      const key = obj.userData.name || obj.name;
      joints[key] = {bone:obj, neutral:obj.quaternion.clone(),
        axes:obj.parent.getWorldQuaternion(new Quaternion()).invert()};
    }
    if (!obj.isMesh) return;
    if (obj.morphTargetDictionary?.['미소'] !== undefined) {
      obj.morphTargetInfluences.fill(0);
      smiles.push(obj);
    } else if (obj.morphTargetInfluences) eyes.push(obj);
    // 발판과 뒤쪽 조명이 인물 가장자리에 반사되는 효과
    const mat = obj.material;
    mat.onBeforeCompile = shader => {
      shader.uniforms.projectLight = edge;
      shader.fragmentShader = 'uniform vec3 projectLight;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>', `
          vec3 viewDir = normalize(vViewPosition);
          float rim = pow(1.0-clamp(dot(normal,viewDir),0.,1.),3.2);
          outgoingLight += rim*(mix(vec3(.32,.42,.77),projectLight,smoothstep(-.8,.6,normal.x))*.24);
          #include <opaque_fragment>`);
    };
  });

  // 내보낸 뼈마다 다른 로컬 축을 모델 기준으로 통일
  const q = new Quaternion(), v = new Vector3();
  function pose(key, x, y, z) {
    const joint = joints[key];
    if (!joint) return;
    const rot = joint.bone.quaternion.copy(joint.neutral);
    function apply(axis, angle) {
      if (angle) rot.premultiply(q.setFromAxisAngle(v.copy(axis).applyQuaternion(joint.axes), angle));
    }
    apply(axisX,x);
    apply(axisZ,z);
    apply(axisY,y);
  }

  // 조명 개수가 바뀌면 모든 재질의 셰이더를 다시 만드므로 장면마다 켜고 끄지 않고 하나를 공유
  const accent=new PointLight(0xffffff,0,1);
  world.add(accent);
  const career=createCareer(actor,joints,pose,accent),games=createGameScene(world,joints);
  const tools=createToolScene(world);
  const devices=createDevices(world,joints);
  const stage=createStage(world);
  const workstation=createWorkstation(world,joints,pose,accent);
  const resize = () => {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(1.65,window.devicePixelRatio || 1));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  const state={};
  const tone=new Color();
  const hello=createGreeting(joints['머리'].bone,eyes,smiles);
  let last=0, active='', turnStarted=-10;
  function draw(t,target){
    const dt=Math.min(.09,t-last);
    last=t;
    const {key,section,mobile,hovered,still,playing,working}=target;
    const gameList=key==='games',toolList=key==='tools',history=key==='career';
    const inList=gameList||toolList;
    const coding=history&&target.era<3;
    const sceneKey=key+section+(key==='career'?target.era:'');
    // 같은 분류에서 작품을 넘길 때는 현재 시점 유지
    if(active!==sceneKey){
      if(!playing) state.progress=0;
      state.sitting=working&&state.working;
      state.working=working;
    }
    const progress=state.progress=still?Number(playing):limit((state.progress||0)+dt*(playing?1.12:-1.35));
    const approach=toolList?(still?1:smooth(limit(target.elapsed/.86))):working?(still||state.sitting?1:limit(target.elapsed/1.03)):0;
    if(working&&approach===1)state.sitting=true;
    const seated=smooth(approach);
    const watching=smooth(progress);
    const facing=1-watching;
    if(playing){
      devices.select(key,still);
      state.device=devices.type;
    }
    if(!playing&&!progress) devices.stop();
    const current=key==='career'?portraits[target.era]:shots[key];
    const detail=Boolean(section);
    const side=current?.side?1:0;
    const mirror=current?.side===-1?-1:1;
    const direction=mobile&&!detail?0:side;
    const age=still?6:target.elapsed;
    const time=still?0:t;
    const breath=Math.sin(2.2*time), sway=Math.sin(1.32*time);
    const towards=(name,value,rate=6,initial=0)=>{
      const start=state[name]??initial;
      return state[name]=start+(value-start)*(still?1:1-Math.exp(-dt*rate));
    };
    const night=towards('night',current?.lighting==='night'?1:0,4);
    const evening=towards('evening',current?.lighting==='evening'?1:0,4);
    lamp.intensity=1.85-1.33*night+.52*evening;
    windowLight.intensity=.9+.61*night-.34*evening;
    warmBack.intensity=3.45-1.8*watching-.95*seated-2.47*night+.81*evening;
    coolBack.intensity=2.45-.65*watching+1.08*night-1.17*evening;
    const movement=(start,length)=>Math.sin(Math.PI*limit((age-start)/length));
    if(active!==sceneKey){
      active=sceneKey;
      if(key==='games'&&!still) turnStarted=t;
      else turnStarted=-10;
      tone.set(current?.color||'#ffc681');
    }
    const presenting=working||playing;
    const lobbyAge=still?0:Math.max(0,age);
    if(!gameList||hovered)state.idleStart=t;
    const idle=still?0:t-(state.idleStart??=t);
    const moment=idle%6;
    const notice=toolList&&!still?activity(target.cards):{};
    const sample=gameList&&moment>1.23&&moment<5.9?gameOrder[Math.floor(idle/6)%gameOrder.length]:notice.id||'';
    const sceneId=inList?(hovered||sample):'';
    if(state.toy!==sceneId){
      state.toy=sceneId;
      state.toyAt=t;
    }
    const toyAge=still?2.61:t-state.toyAt;
    const train=sceneId==='odie';
    const surprise=train?Math.sin(Math.PI*limit((toyAge-.35)/.92)):0;
    const snuggle=sceneId==='happy-cat'?Math.sin(Math.PI*limit((toyAge-1.82)/1.45)):0;
    const bird=sceneId==='burn-my-nest'?smooth(limit(toyAge/.93))*(1-smooth(limit((toyAge-2.79)/1.24))):0;
    const concert=key==='companion'&&!detail;
    const quartet=sceneId==='companion';
    const pointing=sceneId?gallerySide[sceneId]:0;
    const directionY=sceneId?gazeHeight[sceneId]+bird*1.16:0;
    const thinking=towards('think',gameList&&!sceneId?1:0,5);
    const interested=towards('interest',gameList&&sceneId?1:0);
    const tilt=interested*(sceneId==='happy-cat'||sceneId==='odie'?.116:.041);
    const entry=still?1:smooth(limit((age-.58)/.57));
    const seek=thinking*entry*Math.sin(1.84*lobbyAge);
    const action=history&&!still?Math.sin(time*2.33):0;
    const reaction=current&&!detail&&!presenting?movement(.06,.92):0;
    const salute=history&&target.era===3&&age<1.75?age:hello.wave(t);
    const waveHand=still?0:smooth(limit(salute*3.4))*smooth(limit((1.68-salute)*2.3));
    const glance=detail ? .62 : current?.gaze || 0;
    // 회전 전 웅크리기와 착지 때 양발이 책상에 닿도록 높이 보정
    const phase=still?2:t-turnStarted;
    const jump=limit((phase-.18)/.61);
    const flight=4*jump*(1-jump);
    const crouch=Math.sin(Math.PI*limit(phase/.18))+.74*Math.sin(Math.PI*limit((phase-.79)/.21));
    const playful=Math.sin(Math.PI*limit(phase/1.06));
    const attention=train?1.25*smooth(limit(toyAge/2.84)):0;
    const glanceAt=quartet?(still?0:Math.sin(t*1.16)*.34):pointing*(1-attention);
    const x=towards('eyes',current?direction*glance+target.x*.16+action*.16:
      glanceAt*.84+seek*.79+target.x*(sceneId?.15:.48),9);
    const y=towards('pitch',current?(mobile&&!history?.60:current.pitch||0)+target.y*.12:
      directionY+target.y*.39,7);
    const spin=towards('spin',target.angle,13);
    const opening=current&&!detail&&!presenting&&!current.lighting?movement(.08,1.22):0;
    const body=towards('body',direction*(detail?1.18:current?.turn||0)+glanceAt*.3+seek*.18,4.8);
    const lean=towards('lean',detail?-.02:(current?.lean||0)*mirror+.085*playful
      -.042*thinking-.064*glanceAt+.036*action,5);
    const blink=still?0:Math.sin(Math.PI*limit(((time+.4)%4.32-3.7)/.2))**2;
    const blinkSmile=key==='happy-cat'||(key==='career'&&target.era===2);
    const shy=(key==='burn-my-nest'||sceneId==='burn-my-nest')&&!detail;
    const shut=towards('shut',blinkSmile?reaction**3:shy?.17:snuggle**2,14);
    const smile=towards('smile',detail?.48:current?.smile??(shy?.1:.45+interested*.43+playful*.46),6,.6);
    const parted=towards('mouth',detail?0:(current?.open||0)+reaction*.18+playful*.19+surprise*.36+snuggle*.15,7);
    const frown=towards('sad',shy?.33:0);
    const wide=towards('wide',detail?0:(current?.eyes||0)+reaction*.5+surprise*.96);
    for(const eye of eyes){
      eye.morphTargetInfluences[0]=Math.max(blink,shut);
      eye.morphTargetInfluences[1]=(1-eye.morphTargetInfluences[0])*limit(wide);
    }
    for(const face of smiles){
      const weights=face.morphTargetInfluences;
      weights[0]=limit(smile+waveHand*.21+breath*.028);
      weights[1]=frown;
      weights[2]=limit(parted+waveHand*.11);
      weights[3]=shy?.14:0;
      weights[4]=weights[2]*(1-weights[2])*.75;
    }

    // 시선과 몸의 회전에 시차를 둔 뒤 어깨, 팔꿈치, 손목 순서로 반응
    const turn=phase<.92?2*Math.PI*smooth(limit((phase-.10)/.82)):0;
    const yaw=spin+body+.1*x+.018*sway;
    actor.rotation.y=(working||playing?Math.atan2(Math.sin(yaw),Math.cos(yaw)):yaw)*facing+turn;
    actor.position.set(0,.164*flight-.045*crouch**2,0);
    const dip=reaction*(key==='odie'?.09:.04)+tilt+waveHand*(history?.043:0);
    pose('골반',0,.04*body,.008*sway);
    pose('허리',dip*.6,.11*body,.018*sway+lean*.35);
    pose('가슴',.016*breath+dip,.14*body,.01*breath+lean*.25);
    pose('목',y*.05,.075*x,lean*.25);
    pose('머리',y*.17+.014*breath-.03+dip,
      .28*x+.23*opening*direction,-.024-.045*x+.01*sway+.105*waveHand+lean-.09*opening*side);
    const greetRight=side>=0;
    for(const sign of [1,-1]){
      const suffix=sign===1?'.L':'.R';
      const bend=.34*crouch+flight*(sign>0?.48:.24)+(sign<0?.56*surprise:0);
      pose('허벅지'+suffix,-bend,0,sign*flight*.09);
      pose('정강이'+suffix,bend*2,0,0);
      pose('발'+suffix,-bend+.34*flight,0,0);
      const lead=sign===side;
      const lift=sign===(greetRight?-1:1)?waveHand:0;
      const motion=detail||presenting?null:lead?current?.near:current?.far;
      const [swing,spread,fold,twist]=motion||[-.085-.28*interested,.035+.075*interested,.08,.02];
      const push=lead?opening:0;
      const arm=towards('arm'+sign,swing,6,-.085);
      const out=towards('out'+sign,spread+playful*.64+surprise*.59,5.8,.04);
      const elbow=towards('elbow'+sign,fold,5.15,.08);
      const hand=towards('hand'+sign,twist,4.75);
      pose('쇄골'+suffix,0,0,sign*(.095*push+.075*lift));
      pose('위팔'+suffix,arm-.17*push-.26*lift,0,sign*(out+.023*breath+.09*push+lift*(1-out)));
      pose('아래팔'+suffix,-.14-.21*lift,0,sign*(elbow+.16*push+(1.5-elbow+.27*Math.sin(salute*15))*lift));
      pose('손'+suffix,0,sign*(-.4*elbow),sign*(hand+.23*lift*Math.sin(salute*15)));
    }
    const pc=state.device==='pc';
    if(watching){
      pose('골반',0,.04*body*facing,.004*sway);
      pose('허리',.025*watching,.11*body*facing,lean*.35*facing);
      pose('가슴',.012*breath,.14*body*facing,lean*.25*facing);
      pose('목',pc?.005:.052,.075*x*facing,0);
      pose('머리',.16*y*facing+(pc?.07:.18)*watching+.01*breath,.28*x*facing+.02*sway,lean*facing-.016);
      devices.pose(time,progress);
    }
    if(coding)actor.rotation.y=spin;
    accent.intensity=0;
    career(history?target.era:-1,time,Math.max(0,age),waveHand,still);
    let look;
    if(toolList){
      if(state.hover!==hovered||age<dt)state.hoverAt=t;
      state.hover=hovered;
      const step=(t-(state.hoverAt??=t))%7.8;
      const span=(n,a,b)=>still?0:Math.sin(Math.PI*limit((n-a)/(b-a)))**2;
      const rhythm=lobbyAge%17;
      const waiting=!hovered;
      const focus=towards('inspect',sceneId==='polpoland'?1:0,5);
      const yawn=towards('yawn',waiting?span(rhythm,10.3,12.7):hovered==='shorts-pipeline'?span(step,0,2.25):0,9);
      const sip=towards('drink',waiting?span(rhythm,2.2,5.4):hovered==='order-options'?span(step,0,2.68):0,9);
      const nod=notice.id===sceneId?notice.nod:0;
      look={focus,sip,yawn,nod,stretch:towards('stretch',waiting?span(rhythm,6.8,9.29):0),
        doze:towards('doze',waiting?span(rhythm,12.1,16.2):0),
        yaw:x+(!sceneId?.24*Math.sin(lobbyAge):0),pitch:y*.18+.17*nod,
        turn:spin+body+towards('swivel',!sceneId?-.14+.17*Math.sin(lobbyAge*.82):pointing*.11,5)};
    }else state.hover=null;
    const desk=workstation.update((working||toolList)&&key,Math.max(0,target.elapsed),actor,eyes,smiles,still,approach,look);
    const tint=towards('tint',(current&&!detail)||sceneId?1:0);
    if(inList)tone.set(shots[sceneId]?.color||'#ffc681');
    edge.value.lerp(tone,still?1:1-Math.exp(-dt*4));
    highlight.position.x=towards('litSide',inList?pointing*4:direction*4,8);
    highlight.position.y=inList?-.9*directionY:.2;
    highlight.color.copy(edge.value);
    highlight.intensity=(inList?1.35:.64)*tint+.31*opening;
    // 시선의 높이와 거리를 따로 움직여 측면에서 얼굴로 초점 이동
    const rect=anchor.getBoundingClientRect();
    const w=canvas.clientWidth,h=canvas.clientHeight;
    let zoom=presenting?1:toolList?1+.114*seated:current?.zoom||1;
    if(detail) zoom=section==='overview'?.86:section==='play'?.8:.74;
    if(!detail && mobile) zoom=Math.min(zoom,history?1.45:1.78);
    if(!detail && !mobile && current) zoom=Math.min(zoom,Math.max(key==='career'||key==='burn-my-nest'?2.04:1.68,target.aspect*1.44));
    // 좁은 화면의 이력 본문과 넓은 화면의 책상 다리에 맞춰 배율 제한
    if(coding)zoom=Math.min(current.zoom,mobile?1.56:1.45,w*(mobile?.96:.437)*2.044/(rect.height*1.62));
    const lens=towards('zoom',zoom,4.1,1)*(1+(coding?.009:.055)*opening);
    const orbit=towards('orbit',detail?-.26:presenting?0:coding?current.orbit:inList?-.108*target.x-.062*pointing:direction*(current?.orbit||0),3.8)+direction*opening*(coding?.035:history?.11:.33);
    const focus=towards('focus',coding?(mobile?.937:.872):toolList?.913-.117*seated:zoom<=1?.913/zoom:1.87-.96/zoom,4.6,.913);
    const radius=7.27/Math.pow(lens,.85);
    const centerX=rect.left+rect.width*.5, centerY=rect.top+rect.height*.5;
    const mix=(a,b)=>a+(b-a)*(desk?seated:watching);
    const baseHeight=4.496*h/(lens*rect.height*2.2);
    const tall=state.device==='portrait';
    // 카메라가 어깨를 돌아가는 구간에 여유를 두고 기기 중심으로 초점 이동
    const width=w/h;
    const left=mobile?.585:pc?.36:.38;
    const top=mobile?(concert?.304:.348):pc?.457:.505;
    const shotHeight=pc?Math.max(mobile?3.08:1.52,(mobile?1.48:2.03)/width)
      :tall?Math.max(mobile?(concert?1.54:1.24):.83,.55/width):Math.max(mobile?1.03:.63,(mobile?.64:.84)/width);
    const aimHeight=mix(focus,pc?1.30:1.09);
    const aimDepth=mix(0,pc?.743:.36);
    const azimuth=mix(orbit,pc?-2.38:-1.98);
    const distance=mix(radius,pc?2.68:1.35);
    const lift=mix(.417/lens,pc?.78:.60);
    const frame=desk?{
      x:mix(0,desk.x),y:mix(focus,desk.y),z:mix(0,desk.z),
      distance:mix(radius,desk.distance),angle:mix(orbit,desk.angle),lift:mix(.417/lens,desk.lift),
      height:mix(baseHeight,Math.max(desk.height/(mobile?.44:1),desk.span/((mobile?.98:.602)*width))),
      cx:mix(centerX,w*(mobile?.5:.313)),cy:mix(centerY,h*(mobile?.343:.512))
    }:{
      x:0,y:aimHeight,z:aimDepth,angle:azimuth,distance,lift,
      height:mix(baseHeight,shotHeight)*(1+.05*Math.sin(watching*Math.PI)),
      cx:mix(centerX,w*left),cy:mix(centerY,h*top)
    };
    const atDesk=towards('atDesk',coding?1:0,5);
    frame.x+=.096*atDesk;
    frame.z+=.295*atDesk;
    frame.lift+=1.14*atDesk;
    frame.lift+=towards('parallax',inList?(toolList?.86:0)-.175*target.y:0,4);
    // 캔버스 가장자리가 드러나지 않도록 카메라 안에서 시연 장면을 넘긴다.
    if(target.shift){
      frame.cy+=h*(mobile?.092:.18)*target.shift;
      frame.height*=1+.16*target.shift**2;
      frame.angle+=.075*target.shift;
    }
    camera.position.set(frame.x+Math.sin(frame.angle)*frame.distance,frame.y+frame.lift,
      frame.z+Math.cos(frame.angle)*frame.distance);
    camera.lookAt(frame.x,frame.y,frame.z);
    camera.fov=360/Math.PI*Math.atan(frame.height/(2*Math.hypot(frame.distance,frame.lift)));
    camera.setViewOffset(w,h,w/2-frame.cx,h/2-frame.cy,w,h);
    const view={frame,camera,unit:frame.height/h};
    const fade=gameList&&!hovered?smooth(limit((5.9-moment)/.36)):1;
    games.update(actor,gameList?sceneId:'',toyAge,lobbyAge,gameList?entry:0,thinking,view,target.cards.get(sceneId),fade);
    tools.update(view,toolList?target.cards:null,time,lobbyAge,still);
    const drawStage=stage.update(concert?'show':quartet?'desk':'',time,still,mobile,w,h,frame);
    hello.update(t,dt,still,camera);
    if(fresh){
      rehearse(fresh.part);
      fresh.done();
      fresh=null;
    }
    renderer.render(world,camera);
    drawStage?.(renderer);
    return sceneId;
  }
  // 첫 화면을 띄운 뒤 다른 장면의 모델과 셰이더를 쉬는 틈에 나눠 준비
  let fresh=null;
  // 처음 그릴 때 드는 전송과 파이프라인 생성을 미리 끝냄. 바로 뒤의 본 그리기가 화면을 지우고 다시 그림
  function rehearse(part){
    const changed=[];
    part.traverse(obj=>{
      changed.push([obj,obj.visible,obj.frustumCulled]);
      obj.visible=true;
      obj.frustumCulled=false;
    });
    part.traverseAncestors(obj=>{
      changed.push([obj,obj.visible,obj.frustumCulled]);
      obj.visible=true;
    });
    renderer.render(world,camera);
    for(const [obj,visible,culled] of changed){
      obj.visible=visible;
      obj.frustumCulled=culled;
    }
  }
  const drawOnce=part=>new Promise(done=>fresh={part,done});
  const rest=()=>new Promise(done=>window.requestIdleCallback?requestIdleCallback(done,{timeout:400}):setTimeout(done,60));
  async function prepare(){
    for(const part of [games,tools,devices,workstation,stage]){
      const steps=part.prepare();
      for(;;){
        await rest();
        const {value,done}=steps.next();
        if(done) break;
        await renderer.compileAsync(value,camera,world);
        if(part===stage) await renderer.compileAsync(value,camera,stage.overlay);
        if(value.parent) await drawOnce(value);
      }
    }
  }
  await renderer.compileAsync(world,camera);
  fresh={part:world,done(){}};
  return {draw,prepare,greet:hello.greet,resetGreeting:hello.reset};
}

// 가까운 팔과 반대편 팔의 어깨 각도, 벌림, 팔꿈치, 손목 회전
export const shots={
  odie:{side:-1,zoom:1,turn:.33,gaze:.75,orbit:.16,lean:-.045,smile:.8,open:.13,eyes:.45,color:'#ffda89',
    near:[-.18,.09,.16,0],far:[-.24,.1,.23,0]},
  centient:{side:1,zoom:1.68,turn:.28,gaze:.86,pitch:-.13,orbit:-.15,lean:.03,smile:.55,open:.1,eyes:.75,color:'#ffd281',
    near:[-.28,.49,.33,0],far:[-.65,.1,.2,0]},
  'burn-my-nest':{side:-1,zoom:2.2,turn:.28,gaze:.59,pitch:.45,orbit:.12,lean:.085,smile:0,color:'#c9c6ff',
    near:[-1.05,-.2,.23,0],far:[-.54,0,.1,0]},
  'happy-cat':{side:1,zoom:1.82,turn:.08,gaze:.26,pitch:.08,orbit:.04,lean:-.11,smile:1,open:.23,color:'#ffba78',
    near:[-.31,.06,.16,0],far:[-.34,-.02,.19,0]},
  companion:{side:-1,zoom:1.88,turn:.03,gaze:.32,orbit:-.11,lean:.1,smile:.97,eyes:.65,color:'#ff92d0',
    near:[-.44,.80,1.72,.23],far:[-.38,.06,.18,.04]},
  polpoland:{side:1,zoom:1,turn:.23,gaze:.54,orbit:.13,lean:-.045,smile:.67,color:'#ae9eff',
    near:[-.18,.06,.22,0],far:[-.13,.12,.12,0]},
  'shorts-pipeline':{side:-1,zoom:1.56,turn:.39,gaze:.72,orbit:-.13,lean:-.04,smile:.78,eyes:.68,open:.16,color:'#ff7979',
    near:[-.67,.76,.86,-.17],far:[-.53,-.03,.55,-.03]},
  'order-options':{side:1,zoom:1,turn:.1,gaze:.7,pitch:.15,orbit:-.09,lean:.04,smile:.33,color:'#ff9e8d',
    near:[-.09,.64,1.13,-.25],far:[-.08,.17,1.07,0]},
};

export const gameOrder=['centient','happy-cat','companion','odie','burn-my-nest'];
const gallerySide={polpoland:-1,'shorts-pipeline':1,'order-options':1,
  ...Object.fromEntries(gameOrder.map((id,i)=>[id,i%2?1:-1]))};
const gazeHeight={centient:1.55,'happy-cat':1.72,companion:1.22,odie:1.78,'burn-my-nest':-.12,
  polpoland:.24,'shorts-pipeline':-.62,'order-options':.93};

const homePortrait={side:1,zoom:1.625,gaze:.64,pitch:.22,turn:.28,orbit:-1.187,lean:-.05};
export const portraits=[
  {side:1,zoom:1.56,gaze:.21,turn:.11,orbit:-.943,lean:.018,smile:.81,eyes:.37,color:'#ffd398'},
  {...homePortrait,lighting:'night',smile:.22,color:'#92c6ff'},
  {...homePortrait,lighting:'evening',smile:.95,color:'#ffbc76'},
  {side:1,zoom:1.85,gaze:.24,turn:-.15,orbit:-.27,lean:.035,smile:.97,eyes:.42,color:'#ffe2a1'}
];
