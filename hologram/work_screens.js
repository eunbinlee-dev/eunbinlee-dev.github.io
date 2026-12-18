import { CanvasTexture, SRGBColorSpace, LinearFilter } from './vendor/three.js?v=ac6e0c7693ca02f6';
import { clamp, ease, paper, shortPreview } from './work_art.js?v=ac6e0c7693ca02f6';
import { drawOrders } from './order_screen.js?v=ac6e0c7693ca02f6';

export const reviewAt=6.1;
export const reviewCycle=12;
const ink='#2b1650',purple='#7b4dff',muted='#736a81',line='#ece7f4',lime='#c6f24e';
export const art={};
let version=0;
function icon(name,file){
  const image=art[name]=new Image();
  image.src=new URL(file,import.meta.url).href;
  return image.decode().catch(()=>{}).then(()=>version++);
}
let boardReady,shortsReady;
export function loadArt(id){
  if(id==='polpoland')return boardReady??=Promise.all([
    icon('brand','../polpoland/app_icon.svg'),
    ...['research','lead','shorts','insta'].map(name=>icon(name,'/assets/automation/team_'+name+'.webp'))
  ]);
  if(id==='shorts-pipeline')return shortsReady??=icon('youtube','/assets/automation/youtube_icon.svg');
  return Promise.resolve();
}

const menu=[
  ['대시보드','M0 0H7V7H0ZM13 0H20V11H13ZM0 13H7V20H0ZM13 16H20V20H13Z'],
  ['작업','M0 0H21V20H0ZM7 0V20M14 0V20'],
  ['AI 팀','M1 6H21V21H1ZM11 0V6M7 12V15M15 12V15M-2 11V16M24 11V16'],
  ['리서치','M-1 7L18 0L22 10L1 15ZM7 14L12 22M16 3L19 10'],
  ['프로젝트','M0 3H7L10 6H20V10H5L1 20V3ZM1 20H19L23 10H18'],
  ['라이브러리','M0 1V19M6 1V19M12 1V19M16 1L22 19']
];

function navigation(p,selected){
  const {rect,picture,label,local,path}=p;
  rect(0,0,174,540,'#2a194e');
  picture(art.brand,15,24,35,35,9);
  label('polpoLAND',55,49,19,'white',640);
  menu.forEach(([name,d],i)=>{
    const active=i===selected,y=95+53*i;
    const color=active?ink:'#e4dcfa';
    if(active) rect(11,y-6,152,45,lime,8);
    local(24,y+6,1,0,()=>path(d,null,color,2));
    label(name,58,y+24,21,color,active?550:430);
  });
  rect(18,467,138,1,'#ffffff33');
  avatar(p,'은빈',22,484,34);
  label('은빈',68,509,22,'white',520);
}
function avatar(p,owner,x,y,w){
  p.rect(x,y,w,w,owner==='은빈'?'#e0e6ed':'#faf7fe',w/2);
  if(owner==='은빈')p.label('은',x+w*.19,y+w*.728,w*.65,'#4e5d73',510);
  else p.picture(art[owner],x,y,w,w,w/2);
}
const statusIcons=['M10 0A10 10 0 1 1 9.99 0','M10 0A10 10 0 1 1 9.99 0M10 3V17A7 7 0 0 0 10 3','M-1 10L5 16L19 2M12 16L24 4'];
function columnTitle(p,x,y,i,scale=1){
  p.local(x,y,scale,0,()=>{
    p.path(statusIcons[i],null,i?purple:'#bdb6ca',2.2);
    p.label(['할 일','진행 중','완료'][i],32,18,24,ink,530);
  });
}

export function drawBoardPoster(p,t){
  const {rect,picture,label,local,path}=p;
  rect(0,0,960,540,'white');
  rect(0,0,132,540,'#2a194e');
  picture(art.brand,28,34,76,76,18);
  menu.slice(0,3).forEach(([,icon],i)=>{
    const y=181+118*i;
    if(i===1)rect(19,y-24,94,94,lime,18);
    local(44,y,2.1,0,()=>path(icon,null,i===1?ink:'#d2c8e9',1.7));
  });
  label('작업 보드',183,98,58,ink,570);
  for(const [i,owner] of ['은빈','research','lead'].entries()){
    rect(699+i*66,36,84,84,'white',42);
    avatar(p,owner,704+i*66,41,74);
  }
  rect(181,145,728,2,line);
  const done=t>=reviewAt;
  for(let i=0;i<2;i++){
    const x=176+383*i;
    columnTitle(p,x+10,196,i&&done?2:i,1.98);
    rect(x,279,352,203,i?'#f2edff':'#f7f6fa',18);
    label(i?'트렌드 조사':'대본 검토',x+28,356,50,ink,510);
    avatar(p,i?'research':'은빈',x+29,389,58);
    label(i?'리서치 AI':'은빈',x+104,433,42,i?'#614599':muted,440);
    if(i&&!done)rect(x+28,469,294*ease(t,0,reviewAt),6,purple,3);
  }
}

function drawBoard(p,t){
  const {rect,label,ctx,pointer}=p;
  rect(0,0,960,540,'white');
  navigation(p,1);
  label('작업',209,59,34,ink,600);
  label('보드',330,57,24,ink,560);
  label('캘린더',416,57,23,muted,440);
  rect(200,86,731,2,line);
  rect(329,85,45,3,purple,2);
  for(const [i,owner] of ['은빈','research','lead','shorts'].entries()){
    avatar(p,owner,747+i*47,26,38);
  }
  const picked=ease(t,1.5,2.5),sent=ease(t,5.14,reviewAt);
  const progress=clamp((t-2.55)/2.54);
  const stacks=[
    [['별빛 퍼즐','효과음 넣기','은빈'],['쇼츠 제작','채널 소개 문구','insta']],
    [['쇼츠 제작','대본 작성','shorts']],
    [['별빛 퍼즐','기획서 정리','lead']]
  ];
  function task(x,y,item,highlight=false){
    const [project,title,owner]=item;
    rect(x,y,220,102,highlight?'#9b7dee':line,11);
    const border=highlight?2:1;
    rect(x+border,y+border,220-2*border,102-2*border,highlight?'#fcfbff':'white',10);
    label(project,x+15,y+36,19,highlight?'#6647b9':muted,440);
    label(title,x+15,y+77,25,ink,highlight?550:480);
    avatar(p,owner,x+172,y+13,33);
    if(highlight&&picked===1&&sent<1)rect(x+15,y+92,190*progress,4,purple,2);
  }
  for(let i=0;i<3;i++){
    const x=199+i*248;
    const count=[1-picked,picked-sent,sent][i];
    columnTitle(p,x+13,122,i);
    label(stacks[i].length+Math.round(count),x+(i===1?129:105),140,21,muted,430);
    label('+',x+203,140,27,muted,400);
    rect(x,164,240,351,'#f6f5fa',12);
    stacks[i].forEach((item,j)=>task(x+10,174+114*(j+count),item));
  }
  const moving=picked+sent;
  const x=209+248*moving,y=174-12*Math.abs(Math.sin(moving*Math.PI));
  ctx.save();
  ctx.shadowColor='#2b165016';
  ctx.shadowBlur=10;
  ctx.shadowOffsetY=3;
  task(x,y,[sent>.57?'AI 조사 완료':picked>.5?'리서치 AI':'쇼츠 제작','트렌드 조사',picked>.5?'research':'은빈'],true);
  ctx.restore();
  if(picked<1)pointer(x+171,y+60,.57);
}
function drawTeam(p,t){
  const {rect,picture,label}=p;
  rect(0,0,960,540,'white');
  navigation(p,2);
  label('AI 팀',215,65,42,ink,590);
  label('업무',217,126,29,ink,540);
  label('실행',334,126,29,muted,450);
  rect(213,147,701,2,line);
  rect(216,146,54,4,purple);
  const rows=[
    ['research','리서치 AI',t>=reviewAt?'검토 요청':t>2?'조사 중':'대기'],
    ['shorts','쇼츠 AI','대본 작성'],['lead','팀장 AI','일정 확인'],['insta','인스타 AI','대기']
  ];
  rows.forEach(([icon,name,state],i)=>{
    const y=165+i*91;
    picture(art[icon],216,y+8,64,64,17);
    label(name,306,y+51,31,ink,490);
    label(state,706,y+51,29,i?muted:purple,470);
    rect(216,y+84,693,2,line);
  });
}
function drawWidget(p,t){
  const {rect,label,picture,gradient}=p;
  const awake=t>=reviewAt;
  rect(0,0,360,640,gradient(0,0,200,640,'#221946',awake?'#6552a4':'#141225'));
  label('21:08',72,129,82,awake?'white':'#aaa3ba',560);
  if(!awake)return;
  const y=207-45*ease(t,reviewAt,reviewAt+.36);
  rect(15,y,330,245,'#faf8ff',30);
  picture(art.brand,36,y+24,43,43,12);
  label('polpoLAND',91,y+58,34,ink,590);
  label('트렌드 조사',36,y+132,53,ink,560);
  picture(art.research,36,y+164,41,41,20);
  label('리서치 AI',87,y+194,28,purple,480);
  label('검토 요청',221,y+194,25,muted,440);
  rect(111,612,138,7,'#fffcfa',4);
}
export const episodeDuration=7.6, uploadDone=5.55;
function drawShorts(p,t){
  const {rect,label,picture,tick,local}=p;
  const episode=Math.floor(t/episodeDuration),time=t%episodeDuration;
  const edit=clamp(time/3.4),upload=clamp((time-3.4)/(uploadDone-3.4)),done=time>=uploadDone;
  rect(0,0,960,540,'#191919');
  picture(art.youtube,54,83,79,55);
  label('YouTube Studio',151,128,50,'#fafafa',770);
  const stage=done?'예약 완료':edit===1?'업로드 중':time<1.23?'장면 생성':time<2.28?'음성 합성':'자막 합성';
  label(stage,50,287,78,'white',740);
  if(done){
    rect(55,349,48,48,'#7ddaaa',24);
    tick(79,373,.89,'#181a1c');
    const hour=String((9+episode*3)%24).padStart(2,'0');
    label(hour+':00 공개 예정',123,388,42,'#e1e1e1',560);
  }else{
    rect(55,363,449,12,'#474747',6);
    rect(55,363,449*(edit===1?upload:edit),12,'#ff3047',6);
  }
  local(627,34,.96,0,()=>shortPreview(p,episode,edit));
}

export function drawScreen(p,id,t){
  if(id==='polpoland')drawBoard(p,t);
  else if(id==='shorts-pipeline')drawShorts(p,t);
  else drawOrders(p,t);
}

export function workScreens(main,aux,phone){
  function panel(mesh,w=960,h=540){
    const p=paper(w,h);
    const map=new CanvasTexture(p.canvas);
    map.colorSpace=SRGBColorSpace;
    map.minFilter=LinearFilter;
    map.generateMipmaps=false;
    mesh.material.map=map;
    return p;
  }
  const screen=panel(main),team=panel(aux),widget=panel(phone,360,640);
  let last,previous;
  return (key,t)=>{
    if(previous!==key){
      loadArt(key);
      previous=key;
    }
    const stamp=key+':'+version+':'+Math.floor((key==='polpoland'?Math.min(7,t):t)*20);
    if(stamp===last) return;
    last=stamp;
    drawScreen(screen,key,t);
    main.material.map.needsUpdate=true;
    if(key==='polpoland'){
      drawTeam(team,t);
      drawWidget(widget,t);
      phone.material.map.needsUpdate=aux.material.map.needsUpdate=true;
    }
  };
}
