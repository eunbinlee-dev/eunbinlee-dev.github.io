import {
  Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, RoundedBoxGeometry, PlaneGeometry,
  Vector3, Quaternion, InstancedMesh, Matrix4, PointLight, VideoTexture, CanvasTexture,
  LinearFilter, SRGBColorSpace
} from './vendor/three.js?v=504cfd7166149279';

const sources={
  odie:{type:'pc',still:'odie/odie_poster.webp',video:'odie/odie_play.mp4'},
  centient:{type:'pc',still:'seoul/village_poster.webp',video:'seoul/village_play.mp4'},
  'burn-my-nest':{type:'portrait',still:'film/burn_poster.webp',video:'film/burn_play.mp4'},
  'happy-cat':{type:'landscape',still:'cat/cat_play_poster.webp',video:'cat/cat_play_original.mp4'},
  companion:{type:'portrait',still:'supernova/supernova_poster.webp',video:'supernova/supernova_play.mp4'}
};
const companionTouches=[5.55,7.07,8.53,14.78];
const asset=path=>'/assets/'+path;
const files=new Map();
function file(path){
  if(!files.has(path)){
    files.set(path,fetch(asset(path)).then(r=>r.ok?r.blob():Promise.reject(r.status)).catch(()=>{
      files.delete(path);
      return null;
    }));
  }
  return files.get(path);
}
// 큰 사진의 해독으로 장면 전환이 멈추지 않도록 별도 스레드에서 해독. 위아래 방향은 좌표로 보정
async function photo(path){
  const blob=await file(path);
  if(!blob) return null;
  const map=new CanvasTexture(await createImageBitmap(blob));
  map.colorSpace=SRGBColorSpace;
  map.flipY=false;
  map.repeat.y=-1;
  map.offset.y=1;
  return map;
}
function release(map){
  map?.image?.close?.();
  map?.dispose();
}

export function surface(color, roughness=.72,metalness=.05){
  return new MeshStandardMaterial({color,roughness,metalness});
}
export function box(parent,material,size,position,radius=.01){
  const mesh=new Mesh(new RoundedBoxGeometry(...size,2,radius),material);
  parent.add(mesh);
  mesh.position.set(...position);
  return mesh;
}
function display(group,w,h,front){
  const screen=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({color:0xffffff}));
  screen.position.z=front;
  group.add(screen);
  return screen;
}

export function phone(tall){
  const group=new Group();
  const w=tall?.223:.408, h=tall?.408:.223;
  const rim=surface(0x918d99,.32,.68);
  const dark=surface(0x111119,.28);
  box(group,rim,[w,h,.030],[0,0,0],.015);
  box(group,dark,[w-.005,h-.005,.012],[0,0,.011],.006);
  const screen=display(group,tall?.205:.364,tall?.364:.205,.0175);
  box(group,surface(0x44454e),tall?[.048,.004,.001]:[.004,.048,.001],
    [tall?0:-.193,tall?.193:0,.0175],.0005);
  box(group,rim,tall?[.005,.042,.009]:[.042,.005,.009],[tall?w/2:.07,tall?.07:h/2,0],.002);
  box(group,surface(0xffbd74),[.004,.006,.002],[tall?.039:-.193,tall?.192:-.039,.0176],.001);
  group.position.set(0,1.09,.36);
  return {group,screen};
}

export function monitorStand(){
  const group=new Group(), monitor=new Group();
  const slate=surface(0x32303a), ink=surface(0x191821), trim=surface(0x9b9495,.32,.6);
  box(group,ink,[.45,.028,.22],[0,.834,.76],.012);
  box(group,trim,[.088,.35,.065],[0,1,.79],.018);
  group.add(monitor);
  monitor.position.set(0,1.305,.743);
  monitor.rotation.y=Math.PI+.13;
  box(monitor,slate,[1.10,.656,.067],[0,0,0],.032);
  box(monitor,ink,[1.083,.64,.015],[0,0,.031],.007);
  const screen=display(monitor,1.043,.586,.039);
  box(monitor,new MeshBasicMaterial({color:0xffd699}),[.016,.004,.002],[.482,-.305,.04],.001);
  return {group,screen,monitor};
}

export function controls(){
  const group=new Group();
  const slate=surface(0x32303a), ink=surface(0x191821);
  const ivory=surface(0xfbf1dc), coral=surface(0xff845f), key=surface(0x65616c);
  const board=new Group();
  group.add(board);
  board.position.set(.064,.845,.307);
  board.rotation.y=Math.PI;
  box(board,slate,[.484,.033,.187],[0,0,0],.015);
  const keys=new InstancedMesh(new RoundedBoxGeometry(.029,.021,.029,1,.004),key,70);
  board.add(keys);
  const matrix=new Matrix4();
  let index=0;
  for(let row=0;row<5;row++){
    for(let col=0;col<14;col++){
      if(!row&&col>=4&&col<10) continue;
      const x=(col-6.5)*.033,z=(2-row)*.034;
      if(row===4&&col===0||row===2&&col===13){
        box(board,coral,[.029,.021,.029],[x,.024,z],.004);
      }else if(col===0||col===13||!row){
        box(board,ivory,[.029,.021,.029],[x,.024,z],.004);
      }else keys.setMatrixAt(index++,matrix.makeTranslation(x,.024,z));
    }
  }
  keys.count=index;
  box(board,ivory,[.191,.021,.029],[0,.024,.068],.004);
  const mouse=box(group,ivory,[.092,.048,.137],[-.255,.855,.305],.024);
  const wheel=box(group,ink,[.011,.012,.032],[-.255,.879,.34],.005);
  return {group,board,mouse,wheel};
}

function computer(){
  const {group,screen}=monitorStand();
  const {group:input,mouse,wheel}=controls();
  group.add(input);
  box(group,surface(0x684436),[1.9,.075,1.06],[0,.782,.612],.024);
  const frame=surface(0x282631);
  box(group,frame,[.789,.009,.411],[.022,.826,.324],.004);
  for(const x of [-.814,.814]){
    box(group,frame,[.085,.72,.1],[x,.39,.62],.019);
    box(group,frame,[.11,.064,.86],[x,.033,.62],.022);
    box(group,frame,[.113,.062,.72],[x,.722,.62],.016);
  }
  return {group,screen,mouse,wheel};
}

// 어깨와 손목 사이의 거리, 실제 위팔과 아래팔 길이로 팔꿈치 위치 계산
const axis=new Vector3(0,1,0);
const from=new Vector3(),to=new Vector3(),heading=new Vector3(),pole=new Vector3();
const elbow=new Vector3(),shoulder=new Vector3(),goal=new Vector3(),palmAxis=new Vector3();
const parent=new Quaternion(),world=new Quaternion(),rotation=new Quaternion();
function aim(bone,vector,weight){
  bone.getWorldQuaternion(world);
  bone.parent.getWorldQuaternion(parent).invert();
  from.copy(axis).applyQuaternion(world);
  rotation.setFromUnitVectors(from,vector.normalize());
  world.premultiply(rotation).premultiply(parent);
  bone.quaternion.slerp(world,weight);
}
export function reach(joints,sign,wrist,palm,weight){
  const suffix=sign===1?'.L':'.R';
  const upper=joints['위팔'+suffix].bone,lower=joints['아래팔'+suffix].bone,hand=joints['손'+suffix].bone;
  const a=lower.position.length(),b=hand.position.length();
  upper.getWorldPosition(shoulder);
  heading.subVectors(wrist,shoulder);
  const distance=Math.min(heading.length(),a+b-.001);
  heading.normalize();
  const along=(a*a-b*b+distance*distance)/(2*distance);
  pole.set(sign*.5,-1,-.24);
  pole.addScaledVector(heading,-pole.dot(heading)).normalize();
  elbow.copy(shoulder).addScaledVector(heading,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)));
  aim(upper,to.subVectors(elbow,shoulder),weight);
  aim(lower,to.subVectors(wrist,elbow),weight);
  aim(hand,palm,weight);
}

const localGoal=new Vector3(),localPalm=new Vector3();
export function reachLocal(joints,parent,side,x,y,z,dx,dy,dz,weight=1){
  parent.localToWorld(localGoal.set(x,y,z));
  localPalm.set(dx,dy,dz).transformDirection(parent.matrixWorld);
  reach(joints,side,localGoal,localPalm,weight);
}

export function createDevices(scene,joints){
  const models=new Map();
  const gripOffset=new Vector3();
  const glow=new PointLight(0xc3dfff,0,.95);
  scene.add(glow);
  const dot=document.createElement('canvas');
  dot.width=dot.height=1;
  const blank=new CanvasTexture(dot);
  let active,source,player,videoMap,poster,second,chosen,started,loading;
  function build(type){
    if(!models.has(type)){
      const model=type==='pc'?computer():phone(type==='portrait');
      model.group.visible=false;
      model.screen.material.map=blank;
      models.set(type,model);
      scene.add(model.group);
    }
    return models.get(type);
  }
  function stop(){
    if(!active) return;
    active.group.visible=false;
    active.screen.material.map=blank;
    active=loading=null;
    if(player){
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    videoMap?.dispose();
    release(poster);
    release(second);
    player=videoMap=poster=second=null;
    glow.intensity=0;
    chosen=null;
  }
  function select(key,still){
    if(chosen===key) return;
    stop();
    source=sources[key];
    if(!source) return;
    chosen=key;
    active=build(source.type);
    active.group.visible=false;
    const request=loading={};
    // 해독이 끝나기 전에 다른 작품으로 넘어가면 바로 정리
    const load=(path,assign)=>photo(path).then(map=>request===loading?assign(map):release(map)).catch(()=>{});
    load(source.still,map=>poster=map);
    if(!still&&source.second) load(source.second,map=>second=map);
    if(!still&&source.video){
      player=document.createElement('video');
      player.muted=true;
      player.playsInline=true;
      player.loop=true;
      player.preload='auto';
      player.src=asset(source.video);
      videoMap=new VideoTexture(player);
      videoMap.colorSpace=SRGBColorSpace;
      videoMap.minFilter=LinearFilter;
    }
    started=null;
  }
  function pose(t,progress,travel){
    if(!active) return;
    const {group,screen,mouse,wheel}=active;
    const pc=source.type==='pc',tall=source.type==='portrait';
    const ease=(start,end)=>{
      const s=Math.min(1,Math.max(0,(progress-start)/(end-start)));
      return s*s*(3-2*s);
    };
    const weight=pc?ease(.17,.76):ease(.008,.26);
    group.visible=pc?travel>.27:progress>.132;
    group.scale.setScalar(pc?1:(tall?1:.91)*ease(.132,.268));
    if(started===null&&travel>=.71){
      started=t;
      player?.play().catch(()=>{});
    }
    const material=screen.material;
    const texture=player?.readyState>=2?videoMap:second&&Math.floor((t-started)/4)%2?second:poster||blank;
    if(material.map!==texture){
      const image=texture.image;
      if(image?.videoWidth){
        // 모니터보다 넓은 영상의 양끝을 같은 비율로 잘라 원본 비율 유지
        const {width,height}=screen.geometry.parameters;
        texture.repeat.x=Math.min(1,width*image.videoHeight/(height*image.videoWidth));
        texture.offset.x=(1-texture.repeat.x)/2;
      }
      material.map=texture;
      material.needsUpdate=true;
    }
    glow.position.set(0,pc?1.26:1.14,pc?.60:.31);
    glow.intensity=(pc?.115:.036)*weight;
    if(pc){
      const distance=1-ease(0,.7);
      group.position.set(3.55*distance,0,1.03*distance);
      mouse.position.x=wheel.position.x=-.255+.016*Math.sin(t*2.1);
      mouse.position.z=.292+.021*Math.cos(t*1.6);
      wheel.position.z=mouse.position.z+.035;
      for(const sign of [-1,1]){
        const left=sign===1;
        goal.set(left?.186+.014*Math.sin(t*3):mouse.position.x,left?.906+.008*Math.sin(t*13):.912,left?.243:mouse.position.z-.061);
        goal.y+=.082*Math.sin(weight*Math.PI);
        reach(joints,sign,goal,palmAxis.set(0,-.25,1),weight);
      }
    }else{
      // 허리 앞에서 잡은 뒤 두 손이 기기를 따라 눈높이 쪽으로 이동
      const low=1-ease(.31,.91);
      group.position.set(-.038*low,1.09+.006*Math.sin(t*2.2)-.20*low,.36-.202*low);
      group.rotation.set(-.76+.34*low+.014*Math.sin(t*1.73),Math.PI+.25+.02*Math.sin(t),.04-.16*low+.016*Math.sin(t*1.45),'YXZ');
      for(const sign of [1,-1]){
        const tapping=tall&&sign===-1;
        const tap=(.5+.5*Math.sin(t*(tapping?6:4)+sign))**3;
        if(tapping&&chosen==='companion'){
          // 통화 자막이 보이도록 모서리를 잡고 실제 선택 장면에 맞춰 터치
          const time=player?.currentTime||0;
          let distance=Infinity;
          for(const at of companionTouches)distance=Math.min(distance,Math.abs(at-time));
          const press=Math.max(0,1-distance/.27)**2;
          const playing=(time>8.7&&time<13.83)||time>=15;
          goal.set(.184-.066*press,-.17+.008*Math.sin(t*2)+.015*press,.057-.014*press+(playing?.014*tap:0));
          to.set(-.88,.2,-.38);
        }else if(tapping){
          goal.set(.143,-.094+.023*Math.sin(t*2),.071+.018*tap);
          to.set(-.84,.27,-.44);
        }else{
          goal.set(-sign*(tall?.126:.216),tall?-.136:-.078,.024);
          if(chosen==='companion')goal.y-=.024;
          to.set(sign*(tall?.28:.22+.19*tap),.95,.28-.2*tap);
        }
        // 세로폰을 들어 올린 뒤에만 엄지를 화면 쪽으로 이동
        if(tapping)goal.lerp(gripOffset.set(.132,-.128,.032),1-ease(.34,.79));
        group.localToWorld(goal);
        const palm=palmAxis.copy(to).applyQuaternion(group.quaternion);
        reach(joints,sign,goal,palm,tapping?ease(.027,.29):weight);
        if(sign===1&&progress<.43){
          // 손이 허리에서 앞으로 나오는 동안 휴대폰 모서리를 왼손에 고정
          joints['손.L'].bone.getWorldPosition(gripOffset);
          gripOffset.sub(goal);
          gripOffset.z+=.052*(1-weight);
          group.position.addScaledVector(gripOffset,1-ease(.29,.43));
        }
      }
    }
  }
  function *prepare(){
    for(const {still,second} of Object.values(sources)){
      file(still);
      if(second) file(second);
    }
    for(const type of ['pc','landscape','portrait']) yield build(type).group;
    // 영상 화면은 사진 화면과 다른 셰이더 사용
    const map=new VideoTexture(document.createElement('video'));
    map.colorSpace=SRGBColorSpace;
    yield new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({map}));
  }
  return {select,pose,stop,prepare,get screen(){return active?.screen;},get type(){return source?.type;}};
}
