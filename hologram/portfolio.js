import { playTheme } from './supernova_music.js?v=084426028dbf9dce';
import { projects } from '../projects.js?v=084426028dbf9dce';
import { createWheelGesture } from '../wheel_gesture.js?v=084426028dbf9dce';
import { createActor, shots, portraits, gameOrder } from './actor.js?v=084426028dbf9dce';
import { previewPoster, playPreview, resetPreview } from '../previews.js?v=084426028dbf9dce';
import { makeMedia, preparePoster } from './work_previews.js?v=084426028dbf9dce';
import { startEntrance } from './entrance.js?v=084426028dbf9dce';
import { gameCover, loadCovers } from './game_covers.js?v=084426028dbf9dce';
import { reviewAt, reviewCycle } from './work_screens.js?v=084426028dbf9dce';
import { openReader, hideReader, clearSelection } from './reader.js?v=084426028dbf9dce';

const $ = selector => document.querySelector(selector);
const gallery = $('#gallery'), panel = $('#panel'), content = $('#content'), footer = $('footer');
const root = $('#room');
const cards=new Map();
const originalCovers=new URLSearchParams(location.search).get('covers')==='original';
let entrance,ambient='';
const order=[...gameOrder,'polpoland','shorts-pipeline','order-options'];
const works=order.map(id=>{
  const data=projects.find(p=>p.id===id);
  const work={...data,poster:previewPoster(data)};
  if(id==='order-options'){
    work.title='쇼핑몰 발주 자동화 시스템';
    work.summary='쇼핑몰별 매입가와 재고를 비교하고 AI로 옵션을 재확인한 뒤 장바구니 담기부터 주문과 정산까지 처리합니다.';
  }
  return work;
});
const icon = id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const vertical=matchMedia('(max-aspect-ratio: 4/5), (max-width:659px) and (orientation:portrait)');
const pointer={x:0,y:0,angle:0};
let group, current, list, actor, drag, sound;
let enabled=false;
let section;
let playing=false;
let poseKey='', entered=0, hovered='', era=0;
const selection=()=>current?.id || group;
function showCamera(){
  const key=selection();
  const shot=key==='career'?portraits[era]:shots[key];
  root.classList.toggle('timeline',key==='career');
  root.classList.toggle('coding',key==='career'&&era<3);
  root.dataset.scene=key;
  root.dataset.lighting=shot?.lighting||'';
  root.classList.toggle('closer',Boolean(shot && shot.zoom>1.2 && !section));
  root.style.setProperty('--glow',shot?.color||'#68efff');
  const name=key+section+(key==='career'?era:'');
  if(poseKey!==name){
    actor?.resetGreeting();
    poseKey=name;
    entered=performance.now()/1000;
  }
}
function syncPreviews(){
  const visible=!reduce.matches&&!document.hidden;
  for(const [id,{media}] of cards){
    const active=visible&&id===(hovered||ambient);
    if(active!==media.classList.contains('is-previewing'))(active?playPreview:resetPreview)(media);
  }
}
document.addEventListener('visibilitychange',syncPreviews);
reduce.addEventListener('change',syncPreviews);

const snd=$('#audio');
let stopTheme;
function syncMusic(){
  if(enabled && current?.id==='companion' && !section && !document.hidden){
    stopTheme??=playTheme(sound);
  }else{
    stopTheme?.();
    stopTheme=null;
  }
}
document.addEventListener('visibilitychange',syncMusic);
function chime(high=false) {
  if(!enabled||stopTheme) return;
  const now=sound.currentTime;
  [high?622:392,high?932:587].forEach((freq,i)=>{
    const source=sound.createOscillator(), gain=sound.createGain();
    const t=now+i*.055;
    source.frequency.value=freq;
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(.04,t+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.5);
    source.connect(gain).connect(sound.destination);
    source.start(t);
    source.stop(t+.53);
  });
}
snd.onclick=()=>{
  sound ||= new AudioContext();
  sound.resume();
  enabled=!enabled;
  snd.innerHTML=icon(enabled?'sound':'muted');
  snd.ariaLabel=snd.title=enabled?'소리 끄기':'소리 켜기';
  syncMusic();
  chime(true);
};

// 프로필 아이콘으로 기본 정보와 연락처를 한 팝오버에서 표시·복사
const contactPopover=$('#contact-popover');
const profileBtn=$('#profile-btn');
if(contactPopover && profileBtn){
  const copyButtons=[...contactPopover.querySelectorAll('.contact-copy')];
  const copyTimers=new Map();
  let profileOpen=false;
  const resetCopy=btn=>{
    clearTimeout(copyTimers.get(btn));
    copyTimers.delete(btn);
    btn.textContent='복사';
    btn.classList.remove('copied');
  };
  const closeContact=()=>{
    if(!profileOpen) return;
    profileOpen=false;
    profileBtn.setAttribute('aria-expanded','false');
    contactPopover.hidden=true;
    copyButtons.forEach(resetCopy);
  };
  profileBtn.onclick=event=>{
    event.stopPropagation();
    if(profileOpen) return closeContact();
    profileOpen=true;
    profileBtn.setAttribute('aria-expanded','true');
    contactPopover.hidden=false;
  };
  for(const btn of copyButtons){
    btn.onclick=async event=>{
      event.stopPropagation();
      try{
        await navigator.clipboard.writeText(btn.dataset.copy||'');
        btn.textContent='복사됨';
        btn.classList.add('copied');
        clearTimeout(copyTimers.get(btn));
        copyTimers.set(btn,setTimeout(()=>resetCopy(btn),1500));
      }catch{}
    };
  }
  document.addEventListener('click',event=>{
    if(profileOpen && !event.target.closest('.actions')) closeContact();
  });
  window.addEventListener('keydown',event=>{
    if(event.key==='Escape' && profileOpen){
      event.stopImmediatePropagation();
      closeContact();
    }
  },true);
}

function exhibit(work,i) {
  const button=document.createElement('a');
  button.href='#'+group+'/'+work.id;
  button.className='exhibit work-item enter';
  button.dataset.id=work.id;
  button.setAttribute('aria-label',work.title);
  button.style.setProperty('--i',i);
  button.style.setProperty('--tint',shots[work.id].color);
  button.innerHTML='<div class="frame"><div class="media"></div>'+
    '<span class="caption">'+work.title+'</span></div>';
  const card={button,time:0};
  if(work.group==='tools'){
    card.pin=document.createElement('i');
    card.pin.className='pin';
    button.querySelector('.frame').append(card.pin);
  }
  cards.set(work.id,card);
  const media=work.group==='games'&&!originalCovers?gameCover(work.id):makeMedia(work,false,card);
  card.media=media;
  media.dataset.id=work.id;
  button.querySelector('.media').append(media);
  button.addEventListener('animationend',e=>{
    if(e.animationName==='boot') button.classList.remove('enter');
  });
  const indicate=()=>{
    if(current) return;
    cards.get(hovered)?.button.classList.remove('selected');
    hovered=work.id;
    syncPreviews();
    gallery.style.setProperty('--reflection',shots[work.id].color);
    gallery.style.setProperty('--light-x',button.offsetLeft+'px');
    gallery.classList.add('lit');
    button.classList.add('selected');
  };
  button.onpointerenter=e=>{if(e.pointerType!=='touch')indicate()};
  button.onfocus=()=>{if(button.matches(':focus-visible'))indicate()};
  button.onpointerleave=button.onblur=()=>{
    button.classList.remove('selected');
    if(hovered===work.id){
      hovered='';
      syncPreviews();
      gallery.classList.remove('lit');
    }
  };
  return button;
}
const two=n=>String(n).padStart(2,'0');
function count(index, total) {
  footer.hidden=false;
  $('#counter').innerHTML='<strong>'+two(index+1)+'</strong><i></i>'+two(total);
  $('#counter').style.setProperty('--progress',100*(index+1)/total+'%');
}
const notes={
  odie:'숲속 철로와 광산을 탐험하는 2D 픽셀 액션 어드벤처의 Unity 클라이언트를 전담 개발했습니다.',
  centient:'1980년대 골목을 배경으로 Unity 본편과 웹 데모, 멀티플레이 서버, 전용 웹 기획 도구까지 구축했습니다.',
  'burn-my-nest':'터치 연출로 기억을 따라가는 세로형 인터랙티브 게임과 장면 제작용 에디터 도구를 개발했습니다.',
  'happy-cat':'아픈 고양이를 돌보고 새 가족을 찾아 주는 모바일 육성 게임을 기획부터 출시까지 1인 제작했습니다.',
  companion:'모바일 앱 안에서 즐기는 WebGL 미니게임과 3D AI 캐릭터 통화 런타임을 Unity로 연동했습니다.',
  polpoland:'팀 일정 보드에 AI 리서치와 멀티 PC 작업 배정을 묶어 PC 웹과 iPhone 앱으로 연동한 운영 허브입니다.',
  'shorts-pipeline':'주제 수집과 AI 장면, 음성 생성부터 사람 검토, YouTube 예약 게시까지 잇는 자동화 시스템입니다.',
  'order-options':'쇼핑몰별 매입가 비교와 AI 옵션 확인, 자동 장바구니부터 주문과 정산까지 잇는 데스크톱 시스템입니다.'
};
const showcaseTags={
  centient:['Unity 6','Blender MCP','Three.js','웹 기획 도구'],
  'happy-cat':['1인 출시','URP 2D Shader','자율 AI','오프라인 저장'],
  companion:['WebGL 미니게임','UaaL 3D 통화','React Native'],
  odie:['상태 우선순위','입력 버퍼','Addressables','FMOD'],
  'burn-my-nest':['AI 원화 조립','Unity 에디터 툴','WebGL'],
  polpoland:['Cloudflare','Durable Objects','React','SwiftUI'],
  'shorts-pipeline':['Durable Objects','ComfyUI','FFmpeg','YouTube API'],
  'order-options':['Electron','Python','SQLite','Vision OCR']
};
const tagsHtml=id=>'<div class="showcase-tags">'+(showcaseTags[id]||[]).map(t=>'<span>'+t+'</span>').join('')+'</div>';
function showcase(work){
  content.innerHTML='<div class="headline"><h2 id="name">'+work.title+'</h2></div>'+
    '<p class="description">'+notes[work.id]+'</p>'+
    tagsHtml(work.id)+
    '<div class="project-actions">'+
    '<button class="more" id="expand">자세히 보기'+icon('arrow')+'</button></div>';
  $('#expand').onclick=()=>navigateSection('overview',true);
}
function detail(work){
  content.innerHTML='<div class="headline"><h2 id="name">'+work.title+'</h2></div>'+
    '<div class="reel"></div><div class="info"><div><p class="description">'+notes[work.id]+'</p>'+
    tagsHtml(work.id)+'</div>'+
    '<button class="more" id="expand">자세히 보기'+icon('arrow')+'</button></div>';
  $('#expand').onclick=()=>navigateSection('overview',true);
  const reel=$('.reel');
  const media=makeMedia(work);
  media.dataset.id=work.id;
  reel.append(media);
  if(!reduce.matches) playPreview(media);
}
function navigateSection(tab,push=false){
  const hash='#'+group+'/'+current.id;
  if(section&&tab===section)return;
  const state=push?{...history.state,summary:hash}:history.state;
  history[push?'pushState':'replaceState'](state,'',hash+(tab?'/'+tab:''));
  if(section&&tab){section=tab;return;}
  show();
  chime(true);
}
function exitReader(){
  if(history.state?.summary==='#'+group+'/'+current.id) history.back();
  else navigateSection('');
}

const milestones=[
  {
    period:'2025.04 ～ 2026.12',title:'청담미디어',
    employment:['정규직 ～ 2026.07','프로젝트 협업 ～ 2026.12'],
    tasks:['Unity 게임 클라이언트 전담 개발, 장면과 챕터 에디터 도구 제작','Supernova 앱용 WebGL 미니게임과 3D 캐릭터 통화 연동','Unity 3D 월드의 웹 데모 변환 파이프라인과 멀티플레이 서버 구축']
  },
  {
    period:'2023.06 ～ 2025.01',title:'프리랜서',
    tasks:['크몽 외주로 쇼핑몰 발주와 옵션 자동 대조 데스크톱 앱 납품','연세대 예방의학교실 연구 앱 호환성 검증 및 오류 재현','모바일 앱 심사 거절 원인 분석 및 Google Play, App Store 출시 지원']
  },
  {
    period:'2022.12 ～ 2025.01',title:'우리집 행복한 고양이',
    tasks:['기획, Unity 개발, 픽셀 아트, 사운드까지 모바일 게임 1인 제작','2D 팔레트 셰이더, 고양이 자율 행동 AI, 오프라인 저장과 보상 구조 구현','Google Play와 App Store 정식 출시 및 운영']
  },
  {
    period:'2020.03 졸업',title:'단국대학교',
    tasks:['소프트웨어학과 학사','정보처리기사']
  }
];
// 한 번 밀 때 한 시기·한 탭만 이동. 탭 경계에서는 관성으로 건너뛰지 않도록 쿨다운 중 예약을 쌓지 않음
const tabOrder=['career','games','tools'];
const eraPause=700,gesture=createWheelGesture();
let followScroll,movedAt=-eraPause,waiting;
function switchTab(target){
  if(!target||target===group) return;
  clearTimeout(waiting);
  movedAt=performance.now();
  if(target==='career'&&group==='games') era=milestones.length-1;
  history.pushState(null,'','#'+target);
  show();
  chime();
}
function stepTab(direction){
  const left=movedAt+eraPause-performance.now();
  if(left>0) return;
  const next=tabOrder[tabOrder.indexOf(group)+direction];
  if(next) switchTab(next);
}
function turnEra(direction){
  clearTimeout(waiting);
  const left=movedAt+eraPause-performance.now();
  if(left>0){
    if(era+direction>=0&&era+direction<milestones.length){
      waiting=setTimeout(turnEra,left,direction);
    }
    return;
  }
  const next=era+direction;
  if(next>=milestones.length) return switchTab('games');
  if(next>=0) followScroll?.(next);
}
function wheelPage(event){
  if(event.ctrlKey||Math.abs(event.deltaX)>Math.abs(event.deltaY)) return;
  event.preventDefault();
  const unit=event.deltaMode===1?16:event.deltaMode===2?innerHeight:1;
  const direction=gesture(event.deltaY*unit,event.timeStamp,noteStall(performance.now()));
  if(!direction) return;
  if(group==='career') turnEra(direction);
  else stepTab(direction);
}
function career(){
  content.innerHTML='<h2 id="name" class="sr-only">이은빈 이력</h2>';
  const entries=milestones.map(({period,title,employment,tasks},i)=>{
    const item=document.createElement('section');
    item.innerHTML='<h3><button><small>'+period+'</small>'+title+'</button></h3>'+
      (employment?'<p class="employment">'+employment.map(label=>'<span>'+label+'</span>').join('')+'</p>':'')+
      '<ul>'+tasks.map(task=>'<li>'+task+'</li>').join('')+'</ul>';
    item.querySelector('button').onclick=()=>goTo(i);
    content.append(item);
    return item;
  });
  function highlight(i){
    era=i;
    showCamera();
    entries.forEach((el,j)=>{
      el.classList.toggle('present',i===j);
      el.querySelector('button').setAttribute('aria-pressed',i===j);
    });
  }
  const middle=el=>el.offsetTop+el.offsetHeight/2;
  const stop=el=>middle(el)-content.clientHeight*.47;
  let held;
  function goTo(i,immediate=false){
    const item=entries[i];
    if(!item) return;
    if(!immediate) movedAt=performance.now();
    held=null;
    content.scrollTo({top:stop(item),behavior:reduce.matches||immediate?'instant':'smooth'});
  }
  highlight(era);
  goTo(era,true);
  // 길게 쓸어도 손을 댄 시기에서 한 칸까지만 이동. 스크롤을 잠시 막아 남은 관성도 함께 정지
  let touching=false,unlocking,touchStart;
  const unlock=()=>{content.style.overflowY=''};
  function unlockSoon(){
    clearTimeout(unlocking);
    unlocking=setTimeout(unlock,250);
  }
  content.ontouchstart=event=>{
    clearTimeout(unlocking);
    unlock();
    touching=true;
    held=entries[era];
    touchStart=event.touches.length===1?{x:event.touches[0].clientX,y:event.touches[0].clientY}:null;
  };
  content.ontouchend=event=>{
    touching=false;
    const start=touchStart,atEnd=held===entries[entries.length-1];
    touchStart=null;
    unlockSoon();
    if(atEnd&&start&&!event.touches.length&&!(window.visualViewport?.scale>1)){
      const end=event.changedTouches[0];
      const dx=start.x-end.clientX,dy=start.y-end.clientY;
      if(dy>55&&dy>Math.abs(dx)*1.4) switchTab('games');
    }
  };
  content.ontouchcancel=()=>{
    touching=false;
    touchStart=null;
    unlockSoon();
  };
  function limitSwipe(){
    if(!held) return;
    const direction=content.scrollTop>stop(held)?1:-1;
    const next=entries[entries.indexOf(held)+direction];
    if(!next||(content.scrollTop-stop(next))*direction<=1) return;
    content.style.overflowY='hidden';
    content.scrollTop=stop(next);
    // 손을 뗀 뒤 관성으로 도착해도 잠금이 남지 않도록 해제
    if(!touching) unlockSoon();
  }
  content.onscroll=()=>{
    limitSwipe();
    const y=content.scrollTop+content.clientHeight*.47;
    const distance=el=>Math.abs(middle(el)-y);
    const nearest=entries.reduce((a,b)=>distance(a)<distance(b)?a:b);
    const index=entries.indexOf(nearest);
    if(index!==era) highlight(index);
  };
  followScroll=goTo;
}
window.addEventListener('resize',()=>followScroll?.(era,true));

// 기존 작품별 주소와 본문 위치
function restoreLegacyAddress(){
  const url=new URL(location.href);
  const work=works.find(w=>w.id===url.searchParams.get('project'));
  if(work){
    const part=location.hash.slice(1);
    let target='overview';
    if(['map','plan','hc-sec-map'].includes(part))target='map';
    else if(['build','notes','hc-highlights-title','highlights'].includes(part))target='build';
    else if(/^play($|-)/.test(part))target='play';
    else if(/^hc-sec-[a-z0-9-]+$/.test(part)&&part!=='hc-sec-overview')target='build/'+part.slice(7);
    url.searchParams.delete('project');
    url.hash=work.group+'/'+work.id+'/'+target;
  }else if(url.hash==='#programs')url.hash='tools';
  else if(['#history','#intro'].includes(url.hash))url.hash='career';
  else return;
  history.replaceState(null,'',url);
}
function show(origin=null){
  stopTurn();
  restoreLegacyAddress();
  const [tab,slug,subpage]=location.hash.slice(1).split('/');
  const before=current;
  const previousGroup=group;
  const previousSection=section;
  // 기존 전체 목록의 공유 주소도 각 작품의 분류로 연결
  const legacyGroup=tab==='all'?works.find(w=>w.id===slug)?.group:null;
  group=legacyGroup||(['games','tools'].includes(tab)?tab:'career');
  const historyView=group==='career';
  list=works.filter(w=>w.group===group);
  current=list.find(work=>work.id===slug);
  section=current&&['overview','play','map','build'].includes(subpage)?subpage:'';
  if(tab==='all'||(slug&&!current)){
    const path='#'+group+(current?'/'+current.id+(section?'/'+section:''):'');
    history.replaceState(null,'',path);
  }
  syncMusic();
  const expanded=Boolean(current)||historyView;
  const switching=before&&current&&!previousSection&&!section;
  const topLevel=!current&&!section;
  if(topLevel&&previousGroup&&previousGroup!==group) movedAt=performance.now();
  followScroll=null;
  content.onscroll=content.ontouchstart=content.ontouchend=content.ontouchcancel=null;
  content.style.overflowY='';
  clearTimeout(waiting);
  // 작품 시연·본문 스크롤과 분리해 상위 탭(이력·게임·AI 도구) 화면에서만 탭·시기 휠 이동 연결
  root[topLevel?'addEventListener':'removeEventListener']('wheel',wheelPage,{passive:false});
  hovered='';
  gallery.classList.remove('lit');
  pointer.angle=0;
  const presenting=Boolean(current&&!section&&!root.classList.contains('error'));
  playing=presenting&&group==='games';
  entrance=origin&&presenting&&actor&&!reduce.matches?startEntrance(origin):null;
  root.classList.toggle('arriving',!!entrance);
  root.classList.toggle('playing',playing);
  root.classList.toggle('showcase',presenting);
  root.classList.toggle('working',presenting&&group==='tools');
  root.classList.toggle('reading',!!section);
  root.classList.toggle('expanded',expanded);
  showCamera();
  if(entrance){
    entered+=entrance.lead;
    root.style.setProperty('--lead',entrance.lead+'s');
  }
  for (const a of document.querySelectorAll('nav a')){
    if(a.hash==='#'+group) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  cards.clear();
  ambient='';
  document.querySelectorAll('.work-media.is-previewing').forEach(resetPreview);
  gallery.hidden=expanded&&!entrance;
  gallery.inert=expanded;
  gallery.setAttribute('aria-hidden',String(expanded));
  if(historyView) gallery.replaceChildren();
  if(!section) hideReader();
  else {
    panel.hidden=true;
    footer.hidden=true;
    content.replaceChildren();
    openReader(current,section,navigateSection,exitReader,()=>closePanel(true));
    return;
  }
  panel.hidden=!expanded;
  $('#close').hidden=historyView;
  panel.classList.toggle('career',historyView);
  if (expanded) {
    content.scrollTop=0;
    if(current){
      if(presenting) showcase(current);
      else detail(current);
      count(list.indexOf(current),list.length);
    } else {
      career();
      footer.hidden=true;
    }
    if(!switching){
      panel.classList.remove('appear');
      void panel.offsetHeight;
      panel.classList.add('appear');
      panel.focus({preventScroll:true});
    }
  } else {
    footer.hidden=true;
    content.replaceChildren();
    gallery.dataset.count=list.length;
    gallery.replaceChildren(...list.map(exhibit));
    syncPreviews();
    if(before && document.activeElement===document.body) {
      gallery.querySelector('a[href$="/'+before.id+'"]')?.focus({preventScroll:true});
    }
  }
}
// 작품을 넘길 때도 오른쪽 조작부 유지
gallery.addEventListener('click',event=>{
  const entry=event.target.closest('a');
  if(!entry?.hash || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
  event.preventDefault();
  const origin=cards.get(entry.dataset.id);
  entry.classList.add('departing');
  history.pushState({fromGallery:'#'+group},'',entry.hash);
  show(origin);
  chime(true);
});
const character=$('#character');
const exitTime=.12;
const turnDurationScale=1.2;
let turn;
function stopTurn(){
  if(!turn) return;
  turn=null;
  character.style.opacity=content.style.opacity=content.style.transform='';
}
function switchWork(work){
  history.replaceState(history.state,'','#'+group+'/'+work.id);
  show();
  chime(true);
}
function advance(direction) {
  if(!current||section) return;
  const index=list.indexOf(turn?.next||current);
  const next=list[(index+direction+list.length)%list.length];
  if(next===current) return stopTurn();
  if(!actor||reduce.matches) return switchWork(next);
  // 빠르게 다시 넘겨도 이미 시작한 동작은 처음부터 재생하지 않는다.
  if(turn?.next) turn.next=next;
  else turn={direction,next,start:performance.now()};
}
// 전환 초반에는 기존 장면을 밀어내고, 새 장면과 글은 조금씩 시차를 두고 감쇠한다.
function spring(t){
  return Math.exp(-8.6*t)*(Math.cos(17*t)+.13*Math.sin(17*t));
}
function turnFrame(ms){
  if(!turn) return 0;
  const {direction,next,start}=turn;
  let t=Math.max(0,(ms-start)/(1000*turnDurationScale));
  if(next&&(t>=exitTime||reduce.matches)){
    switchWork(next);
    turn={direction,start:ms};
    t=0;
  }
  if(reduce.matches||t>=.64){
    stopTurn();
    return 0;
  }
  const leaving=!!turn.next;
  const push=(t/exitTime)**2;
  const scene=leaving?-push:spring(t);
  const text=leaving?-push:spring(Math.max(0,t-.032));
  character.style.opacity=leaving?1-.88*push:.12+.88*Math.min(1,t/.125);
  content.style.opacity=leaving?1-push:Math.min(1,Math.max(0,t-.032)/.115);
  content.style.transform='translateY('+(direction*text*8)+'dvh) scale('+(1-.07*(leaving?push:text))+')';
  return scene*direction;
}
function closePanel(all=false){
  if (!current) return;
  if (section&&!all) return exitReader();
  if (history.state?.fromGallery==='#'+group){
    return history.go(section&&history.state.summary?-2:-1);
  }
  history.replaceState(null,'','#'+group);
  show();
  chime();
}
$('#close').onclick=()=>closePanel();
$('#prev').onclick=()=>advance(-1);
$('#nextPage').onclick=()=>advance(1);
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey) return;
  if(section){
    if(e.key==='Escape'&&!document.fullscreenElement&&!clearSelection()) exitReader();
    return;
  }
  if(e.key==='Escape') closePanel();
  if(followScroll && ['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();
    if(!e.repeat) turnEra(['ArrowDown','ArrowRight'].includes(e.key)?1:-1);
    return;
  }
  if(!current&&!section&&['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();
    if(!e.repeat) stepTab(e.key==='ArrowDown'?1:-1);
    return;
  }
  if(e.key==='ArrowLeft') advance(-1);
  if(e.key==='ArrowRight') advance(1);
});
window.addEventListener('hashchange',()=>{show();chime(!!current)});
const greet=$('#greet');
greet.onpointerdown=e=>{
  greet.setPointerCapture(e.pointerId);
  drag={x:e.clientX,initial:pointer.angle,moved:false};
};
greet.onlostpointercapture=()=>{
  if(!drag?.moved) return;
  const turns=Math.round(pointer.angle/(Math.PI*2));
  pointer.angle=turns*Math.PI*2;
};
greet.onclick=e=>{
  if(e.detail && drag?.moved) return;
  chime(actor?.greet(performance.now()/1000));
};
window.addEventListener('pointermove',e=>{
  if (greet.hasPointerCapture(e.pointerId)&&drag){
    pointer.angle=drag.initial+(e.clientX-drag.x)*.018;
    if(Math.abs(pointer.angle-drag.initial)>.08) drag.moved=true;
    return;
  }
  if (e.pointerType==='touch' || reduce.matches) return;
  pointer.x=2*e.clientX/innerWidth-1;
  pointer.y=2*e.clientY/innerHeight-1;
  root.style.setProperty('--x',pointer.x*6+'px');
  root.style.setProperty('--y',pointer.y*4+'px');
},{passive:true});
// 시연 장면과 소개 영역에서만 작품을 넘기고, 긴 설명은 직접 스크롤한다.
function canScrollProjects(target){
  return current&&!section&&!(content.contains(target)&&content.scrollHeight>content.clientHeight+1);
}
const projectWheel=createWheelGesture();
root.addEventListener('wheel',event=>{
  if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||
     !canScrollProjects(event.target)) return;
  const unit=event.deltaMode===1?16:event.deltaMode===2?innerHeight:1;
  if(!event.deltaY||Math.abs(event.deltaX)>=Math.abs(event.deltaY)) return;
  const direction=projectWheel(event.deltaY*unit,event.timeStamp,noteStall(performance.now()));
  if(direction) advance(direction);
},{passive:true});

let swipe;
root.addEventListener('touchstart',event=>{
  const canSwipeTab=!current&&!section&&group!=='career';
  swipe=(current||canSwipeTab)&&!section&&event.touches.length===1&&!greet.contains(event.target)
    ?event.touches[0]:null;
},{passive:true});
root.addEventListener('touchcancel',()=>{swipe=null},{passive:true});
root.addEventListener('touchend',event=>{
  const start=swipe;
  swipe=null;
  if(!start||event.touches.length||window.visualViewport?.scale>1) return;
  const end=event.changedTouches[0];
  const dx=start.clientX-end.clientX, dy=start.clientY-end.clientY;
  if(!current&&!section&&group!=='career'){
    if(Math.abs(dy)>55&&Math.abs(dy)>Math.abs(dx)*1.4) stepTab(Math.sign(dy));
    return;
  }
  if(Math.abs(dy)>55&&Math.abs(dy)>Math.abs(dx)*1.4&&canScrollProjects(event.target)){
    advance(Math.sign(dy));
  }else if(panel.contains(event.target)&&Math.abs(dx)>55&&Math.abs(dy)<35){
    advance(Math.sign(dx));
  }
},{passive:true});

let last=0, lastNotice;
// 새 장면 준비 등으로 화면이 멈춘 구간. 바로 이어진 멈춤은 하나로 합침
const stall={from:0,to:0};
function noteStall(now){
  if(last&&now-last>=120){
    if(last-stall.to>100) stall.from=last;
    stall.to=now;
  }
  return stall;
}
function draw(ms){
  requestAnimationFrame(draw);
  if(ms-last<(reduce.matches?90:15)) return;
  noteStall(ms);
  last=ms;
  const shift=turnFrame(ms);
  const key=selection();
  const elapsed=Math.max(0,ms/1000-entered);
  if(section&&elapsed>1)return;
  const review=key==='polpoland'&&!section&&!reduce.matches&&elapsed%reviewCycle>=reviewAt;
  if(review&&!lastNotice) chime(true);
  lastNotice=review;
  if(entrance){
    entrance.age=Math.max(0,ms/1000-entered+entrance.lead);
    entrance.p=elapsed/1.16;
  }
  if(entrance&&(entrance.p>=1||reduce.matches)){
    if(reduce.matches)entered=ms/1000;
    entrance=null;
    gallery.hidden=true;
    root.classList.remove('arriving');
  }
  // 포인터가 없는 화면에서도 한 번에 한 작품만 재생
  if((key==='games'||key==='tools')&&!reduce.matches){
    const period=key==='games'?3.5:4.35;
    const index=Math.floor(Math.max(0,elapsed)/period)%list.length;
    const id=originalCovers&&key==='games'?'':list[index].id;
    if(ambient!==id){
      ambient=id;
      syncPreviews();
    }
  }
  actor.draw(ms/1000,{
    still:reduce.matches,cards,shift,entrance,ambient:reduce.matches?'':ambient,
    key, section, era, playing, working:current?.group==='tools'&&!section, elapsed, hovered,
    x:pointer.x, y:pointer.y, angle:pointer.angle,
    mobile:vertical.matches, aspect:innerWidth/innerHeight
  });
}
show();
createActor(character,$('.actor')).then(result=>{
  actor=result;
  entered=performance.now()/1000;
  requestAnimationFrame(draw);
  // 첫 화면이 움직이기 시작한 뒤 나머지 목록과 장면 준비
  setTimeout(async()=>{
    loadCovers();
    await actor.prepare();
    for(const work of works)if(work.group==='tools')await preparePoster(work.id);
  },300);
}).catch(err=>{
  console.error(err);
  root.classList.add('error');
  if(root.classList.contains('showcase')) show();
});
