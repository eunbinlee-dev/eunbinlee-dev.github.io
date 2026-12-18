import { mountStructure, mountDrawing } from './structure.js?v=ac6e0c7693ca02f6';
import { loadArt } from './work_screens.js?v=ac6e0c7693ca02f6';
import { makeMedia, programStill } from './work_previews.js?v=ac6e0c7693ca02f6';
import { playPreview, resetPreview } from '../previews.js?v=ac6e0c7693ca02f6';
// 기존 포트폴리오의 본문과 도식을 같은 장면에서 표시
const host=document.querySelector('#reader');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const file=path=>path.startsWith('data:')?path:'/assets/'+path;
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const directories={
  odie:'odie', centient:'centient', 'happy-cat':'cat', 'burn-my-nest':'burn',
  companion:'companion', polpoland:'polpoland', 'order-options':'order', 'shorts-pipeline':'shorts'
};
const tabs={overview:'소개',map:'전체 구성',build:'핵심 구현'};
const synopsis={
  odie:['숲속 철로와 광산을 탐험하며 몬스터와 맞서는 2D 픽셀 액션 어드벤처','플레이어와 몬스터가 공통 이동과 전투 규칙을 공유하고, 맵을 이동해도 체크포인트 기준으로 진행을 이어 갑니다.'],
  centient:['1980년대 서울 골목에서 친구를 만나고 하루를 그림일기로 남기는 3D 게임','Unity 원본 씬을 웹 데모로 추출하고, 방 서버에서 실시간 위치와 미니게임 판정을 동기화합니다.'],
  'burn-my-nest':['흩어진 기억을 퍼즐로 맞추며 두 사람의 이야기를 따라가는 세로형 터치 게임','AI 원화를 조작 레이어로 분리해 장면을 조립하고, 터치 인터랙션 흐름을 Unity 클라이언트와 에디터 도구로 묶었습니다.'],
  'happy-cat':['아픈 고양이를 돌보고 치료해 새 가족을 찾아 주는 모바일 육성 게임','고양이 자율 행동 AI와 가구 상호작용, 앱 종료 중 경과 시간 반영까지 로컬 저장 구조로 연결했습니다.'],
  companion:['AI 캐릭터와 통화하고 미니게임과 랭킹을 함께 즐기는 모바일 앱','React Native 앱 안에서 WebGL 미니게임과 랭킹을 연동하고, 통화 시 UaaL 3D 런타임이 캐릭터 동작을 담당합니다.'],
  polpoland:['일정 보드, AI 리서치, 멀티 PC 작업 배정을 하나로 묶은 팀 운영 허브','Cloudflare 서버를 중심으로 PC 웹, iPhone 앱, 멀티 PC 실행기가 실시간으로 상태를 동기화합니다.'],
  'shorts-pipeline':['주제 수집부터 AI 영상 생성, 검토, YouTube 예약 게시까지 잇는 자동화 시스템','승인 기반 상태 서버와 주기 스케줄러가 장면과 음성, 영상 합성을 순차 실행하고, 확정된 결과물만 예약 업로드합니다.'],
  'order-options':['쇼핑몰별 매입가 비교와 AI 옵션 확인, 주문과 정산까지 잇는 데스크톱 자동화 시스템','주문과 발주 수집부터 판매처 최저가 비교, AI 옵션 재확인, 장바구니와 출고, 매출 정산까지 한 흐름으로 연결합니다.']
};
const topics={
  odie:{state:'입력 순서와 행동 우선순위',hit:'공격 한 번에 한 번만 타격',monster:'몬스터의 탐지와 추격',travel:'Tiled 맵과 장면 전환',save:'체크포인트에서 이어하기'},
  centient:{export:'Unity 장면을 웹으로 옮기기',resume:'이야기 중단 지점 복구',borrow:'연출 중 캐릭터 제어',save:'저장 데이터와 복귀 위치',authority:'실시간 경기 판정과 복구',hosting:'서버 배치와 지연 시간 개선'},
  'burn-my-nest':{layout:'원화 레이어 자동 배치',boundary:'AI 원화 제작과 검수',tools:'장면 조립과 챕터 테스트',rotate:'손잡이 회전 보정'},
  'happy-cat':{palette:'회색 원본과 색상표로 품종별 털색 표현',ai:'가구 예약 대기 중 메모리 할당 제거',save:'저장과 오프라인 시간 계산',reward:'광고 보상과 스토어 연동'},
  companion:{contract:'앱과 게임 간 메시지 전달',roundtrip:'점수 중복 전송 방지',lifecycle:'Unity 통화 화면 재사용',version:'이전 통화의 이벤트 분리'},
  polpoland:{hub:'사람과 AI의 접근 권한',conflict:'같은 카드의 동시 수정',sync:'바뀐 보드만 실시간 동기화',failover:'작업 PC 장애 시 자동 인계',evidence:'AI 조사 결과의 근거 검증'},
  'shorts-pipeline':{ledger:'제작 단계별 상태 관리',comfy:'GPU 작업 배정과 복구',regen:'수정할 장면만 다시 생성',timing:'음성 길이와 장면 동기화',approve:'최종 검수와 원본 백업',publish:'중복 없는 예약 업로드'},
  'order-options':{intake:'중복 발주 방지와 작업 저장',collect:'판매처 검색과 가격 필터',evidence:'AI 옵션 판독과 재확인',cart:'중복 담기 방지와 금액 확인',settlement:'출고 연동과 매출 정산'}
};
const textBlock = text => text.map(line=>'<p>'+line+'</p>').join('');
let session,clearBlock;
const cache=new Map();

async function contentFor(work){
  const folder=directories[work.id];
  const module=name=>import('../'+folder+'/'+name+'.js'+new URL(import.meta.url).search);
  if(folder==='odie' || folder==='cat'){
    const cat=folder==='cat';
    const [page,diagram,anim,map]=await Promise.all([
      module(cat?'jacket':'page'),module(cat?'jacket_figures':'figures'),module('figures'),module('map_content')
    ]);
    const {intro,chapters}=cat ? {
      intro:{
        summary:[work.summary,'기획, Unity 개발, 픽셀 아트, 사운드부터 Google Play와 App Store 출시와 운영까지 단독으로 진행했습니다.'],
        facts:[['기간',work.period.replace('–','～')],['출시','Google Play, App Store'],['역할','기획부터 출시와 운영까지 단독 제작']],
        stack:['Unity 2D','C#','URP 2D Shader','Easy Save 3','Unity Ads','Aseprite']
      },
      chapters:Object.entries(page.catChapterCopy()).map(([id,copy])=>({id,copy}))
    } : page.odieContent();
    return {overview:intro,map,chapters,draw(ch){
      const figs=diagram.createStoryFigures(ch.id);
      return figs.map((figure,i)=>({figure,text:figs.length>1?[ch.copy[i]]:ch.copy}));
    },paint(figure,t){
      anim.applyFigureProgress(figure,t);
      diagram.applyDeepFigureExtras?.(figure,t);
    }};
  }
  if(folder==='burn'){
    const [page,kit]=await Promise.all([module('content'),import('../detail/figure_kit.js?v=ac6e0c7693ca02f6')]);
    const data=page.burnContent();
    return {overview:data,map:data.map.content,chapters:data.chapters,
      draw:ch=>ch.blocks.map(b=>({text:b.text,figure:b.figure()})),paint:kit.applyFigureProgress};
  }
  const [data,art]=await Promise.all([module('content'),module('figures')]);
  return {overview:data.overview,map:data,chapters:data.chapters,
    draw:ch=>ch.blocks.map(b=>({text:b.text,figure:art.createFigure(b.fig)})),paint:art.applyFigureProgress};
}
function stop(){
  session?.abort();
  clearBlock=null;
  host.querySelectorAll('video').forEach(v=>v.pause());
  host.querySelectorAll('.work-media').forEach(resetPreview);
}
export function hideReader(){
  if(host.hidden) return;
  stop();
  host.hidden=true;
  host.replaceChildren();
}
export function clearSelection(){
  return clearBlock?.();
}

function overview(work,data,area,play){
  const {facts,stack,summary}=data.overview;
  area.innerHTML=`<div class="overview">
    <div class="spec">
      <h2 id="book-title">${work.title}</h2>
      <p>${synopsis[work.id][0]}</p>
      <dl>${facts.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v.replaceAll(/ *· */g,', ')+'</dd>').join('')}
      <dt>기술</dt><dd class="technologies">${stack.map(t=>'<span>'+t+'</span>').join('')}</dd></dl>
    </div>
    <div class="showreel"></div>
  </div>`;
  const extra=work.id==='companion'
    ? '미호가 상대의 말을 듣고, 생각하고, 대답하는 동작을 통화 상태에 맞춰 전환했습니다. 미니게임 두 종을 WebGL로 만들고 게임이 끝나면 앱에 점수를 보내 랭킹에 반영하도록 연결했습니다.'
    : summary.slice(1).join(' ');
  if(work.ai||extra){
    const note=document.createElement('section');
    note.className='credit';
    note.innerHTML='<h3>'+(work.ai?'담당 작업과 AI 활용':'담당 작업')+'</h3>';
    if(extra)note.innerHTML+='<p>'+extra+'</p>';
    if(work.ai)note.innerHTML+='<dl><dt>AI 활용</dt><dd>'+work.ai.tool.join(', ')+'</dd><dt>직접 담당</dt><dd>'+work.ai.self.join('. ')+'</dd>'+(work.ai.impact?'<dt>제작 효과</dt><dd>'+work.ai.impact+'</dd>':'')+'</dl>';
    area.querySelector('.spec').append(note);
  }
  demo(work,area.querySelector('.showreel'),play);
  if(work.id==='happy-cat'||work.id==='centient'||work.id==='odie'){
    const stories=work.parts.slice(0,work.id==='happy-cat'?1:2);
    const info=area.querySelector('.overview');
    const details=document.createElement('div');
    details.className='project-story';
    details.innerHTML=stories.map(story=>'<h3>'+story.title+'</h3><p>'+story.text+'</p>'+
      (story.steps?'<p class="step-line">'+story.steps.join(' → ')+'</p>':'')).join('');
    info.append(details,info.querySelector('.credit'));
  }
}

const galleries={
  odie:work=>[
    {title:'플레이',image:'odie/odie_poster.webp',video:'odie/odie_play.mp4',
      alt:'충전소를 떠난 오디가 몬스터와 싸우고 기차에서 부탁을 받아 광산을 탐험하는 시연 영상',
      text:'광산에서 석탄을 구해 멈춰 있던 기차를 다시 움직이는 여정'},
    {...work.parts[0],title:'전투',text:'숲속 철로에서 몬스터와 맞서는 오디'},
    {title:'미니게임',image:work.scene.play.image,alt:work.scene.play.caption,text:work.scene.play.caption},
    {...work.parts[1],title:'Tiled',text:work.scene.build.caption}
  ],
  centient:work=>[
    {...work.parts[0],title:'플레이',text:'도마와 등교해 축구하고 소독차를 따라 달린 하루'},
    {...work.parts[2],title:'웹 기획 도구',text:'인물 21명의 대사와 분기 선택지, 화면 시안 95장을 한 곳에서 관리'}
  ],
  'happy-cat':work=>[
    {title:'플레이',thumbnail:'cat/cat-care.webp',image:'cat/cat_play_poster.webp',video:'cat/cat_play_original.mp4',
      alt:'고양이 돌보기',text:'고양이를 구조하고 치료해 새 가족을 찾아주는 과정'},
    {...work.parts[1],title:'Aseprite',text:'눈, 코, 입, 몸을 레이어로 분리해 다양한 외형과 표정 제작'},
    {title:'GarageBand',image:'cat/garageband.webp',alt:'GarageBand에서 여러 트랙으로 작업한 게임 음악',
      text:'여러 악기 트랙을 조합해 게임 배경음악과 효과음 제작'}
  ],
  companion:()=>[
    {title:'플레이',image:'supernova/supernova_poster.webp',video:'supernova/supernova_play.mp4',portrait:true,
      alt:'미호와 영상 통화를 하고 앱에서 Note Rush와 On The Run을 선택해 플레이하는 시연 영상'}
  ],
  'burn-my-nest':()=>[
    {title:'플레이',image:'film/burn_poster.webp',video:'film/burn_play.mp4',portrait:true,
      alt:'손잡이를 돌려 손목시계를 뽑고, 말풍선과 기억 퍼즐을 맞춘 뒤 두 잔을 채우는 플레이 영상'}
  ]
};

function demo(work,area,play){
  const galleryFor=galleries[work.id];
  const scenes=galleryFor?galleryFor(work):[...work.parts];
  const order=work.id==='order-options';
  if(order) scenes.unshift(
    {title:'쇼핑몰 발주 자동화와 출고 관리 시안',image:'automation/order_console.webp',video:'automation/order_console.mp4',text:work.summary+' 주문 관리와 송장 등록은 가상 데이터를 사용한 확장 시안입니다.'});
  const motion={
    polpoland:'AI 담당자 배정과 검토 요청', 'shorts-pipeline':'쇼츠 제작과 예약 업로드',
    'order-options':'쇼핑몰별 장바구니 자동 담기'
  };
  if(motion[work.id]) scenes.unshift({title:motion[work.id],image:work.poster,preview:true,text:work.summary});
  const gallery=document.createElement('div');
  gallery.className='demo-gallery';
  area.append(gallery);
  const controls=document.createElement('div');
  controls.className='stills';
  controls.setAttribute('aria-label','시연 장면');
  const stage=document.createElement('div');
  gallery.append(stage);
  stage.className='screen';
  const copy=document.createElement(galleryFor?'p':'div');
  copy.className='demo-copy';
  if(galleryFor)copy.setAttribute('aria-live','polite');
  if(!galleryFor||scenes.some(scene=>scene.text))area.append(copy);
  const show=i=>{
    const scene=scenes[i];
    stage.querySelector('video')?.pause();
    stage.querySelectorAll('.work-media').forEach(resetPreview);
    stage.replaceChildren();
    gallery.classList.toggle('tall',Boolean(scene.portrait));
    const background=new URL(file(scene.image),document.baseURI).href;
    stage.style.setProperty('--art','url("'+background+'")');
    if(scene.preview){
      const preview=makeMedia(work,true);
      preview.dataset.id=work.id;
      const toggle=document.createElement('button');
      toggle.className='round demo-motion';
      const run=playing=>{
        (playing?playPreview:resetPreview)(preview);
        toggle.ariaLabel=toggle.title=playing?'미리보기 정지':'미리보기 재생';
        toggle.innerHTML=icon(playing?'pause':'play');
      };
      toggle.onclick=()=>run(!preview.classList.contains('is-previewing'));
      stage.append(preview,toggle);
      run(!reduced.matches);
    }else if(scene.video){
      const art=document.createElement('video');
      art.loop=art.playsInline=art.controls=art.muted=true;
      art.src=file(scene.video);
      art.poster=file(scene.image);
      art.setAttribute('aria-label',galleryFor?scene.alt:scene.title);
      stage.append(art);
      if (!reduced.matches) art.play().catch(()=>{});
    }else{
      const art=document.createElement('img');
      art.src=file(scene.image);
      art.alt=scene.alt||scene.title;
      stage.append(art);
    }
    controls.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',+button.dataset.index===i));
    if(galleryFor){
      copy.textContent=scene.text;
      return;
    }
    const parts=i===scenes.findLastIndex(s=>s.image)?[scene,...scenes.filter(s=>!s.image)]:[scene];
    copy.innerHTML=parts.map(part=>'<h3>'+part.title+'</h3><p>'+part.text+'</p>'+
      (part.steps?'<p class="step-line">'+part.steps.join(' → ')+'</p>':'')).join('');
  };
  if(scenes.length>1)scenes.forEach((scene,i)=>{
    if(!scene.image) return;
    const button=document.createElement('button');
    button.dataset.index=i;
    if(work.id==='shorts-pipeline'&&scene.portrait)button.className='short-frame';
    button.ariaLabel=scene.title;
    button.innerHTML='<img src="'+file(scene.thumbnail||scene.image)+'" alt="">';
    if(galleryFor)button.append(scene.title);
    else button.title=scene.title;
    button.onclick=()=>show(i);
    controls.append(button);
  });
  if(controls.childElementCount)gallery.append(controls);
  show(play&&order?1:0);
}

function zoomControl(frame,label){
  const zoom=document.createElement('button');
  zoom.type='button';
  zoom.className='round zoom-map';
  zoom.innerHTML='<svg aria-hidden="true"><circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6M7 10h6"/><path class="vertical" d="M10 7v6"/></svg>';
  const set=large=>{
    frame.classList.toggle('magnified',large);
    zoom.setAttribute('aria-pressed',large);
    zoom.title=zoom.ariaLabel=label+(large?' 축소':' 확대');
    if(large){
      frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)*.5;
      frame.scrollTop=(frame.scrollHeight-frame.clientHeight)*.5;
    }
  };
  zoom.onclick=()=>set(!frame.classList.contains('magnified'));
  frame.after(zoom);
  set(false);
}

// 작은 화면에서는 도식 자체를 눌러 읽던 위치를 확대
function bindFigureZoom(frame,figure,signal){
  const small=matchMedia('(max-width:800px)');
  const set=(large,ratio=.5)=>{
    frame.classList.toggle('magnified',large);
    if(small.matches)frame.setAttribute('aria-pressed',large);
    frame.scrollLeft=large?ratio*frame.scrollWidth-frame.clientWidth/2:0;
  };
  const sync=()=>{
    if(small.matches){
      frame.setAttribute('role','button');
      frame.setAttribute('aria-label',figure.getAttribute('aria-label')||'도식');
    }else{
      for(const key of ['role','aria-label','aria-pressed'])frame.removeAttribute(key);
    }
    set(false);
  };
  sync();
  small.addEventListener('change',sync,{signal});
  frame.onclick=event=>{
    if(!small.matches)return;
    const ratio=event.detail?(event.clientX-frame.getBoundingClientRect().left)/frame.clientWidth:.5;
    set(!frame.classList.contains('magnified'),ratio);
  };
  frame.onkeydown=event=>{
    if(small.matches&&['Enter',' '].includes(event.key)){
      event.preventDefault();
      set(!frame.classList.contains('magnified'));
    }
  };
}

async function structure(work,data,area,signal){
  area.innerHTML=`<div class="structure-intro"><h3>전체 구성</h3>
      <p>${synopsis[work.id][1]}</p></div>
    <div class="drawing">
      <div class="map-window"><div class="architecture"></div></div>
    </div>
    <div class="node-note" aria-live="polite"></div>`;
  const note=area.querySelector('.node-note');
  const frame=area.querySelector('.map-window');
  zoomControl(frame,'구성도');
  const clear=await mountStructure(frame.firstElementChild,directories[work.id],data,signal,node=>{
    note.replaceChildren();
    if(!node)return;
    const title=document.createElement('h4');
    title.textContent=node.label;
    const close=document.createElement('button');
    close.className='round';
    close.title=close.ariaLabel='설명 닫기';
    close.innerHTML=icon('cross');
    close.onclick=clearSelection;
    const body=document.createElement('p');
    body.textContent=node.text;
    note.append(title,close,body);
    const shot=data.map.shots?.[node.id];
    if(shot){
      const image=document.createElement('img');
      image.alt=shot.alt;
      image.src=new URL(shot.src,new URL('../',import.meta.url)).href;
      note.append(image);
    }
    if(node.code){
      const sub=document.createElement('small');
      sub.textContent=node.code;
      note.append(sub);
    }
  });
  if(!signal.aborted)clearBlock=clear;
}

function implementations(work,data,area,signal){
  area.innerHTML='<h3>핵심 구현</h3><div class="chapters"></div>';
  const chapters=area.lastElementChild;
  // 본문은 한 번에 배치하고 도식의 움직임만 화면에 들어올 때 시작
  const figures=new WeakMap();
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting||signal.aborted)continue;
      observer.unobserve(target);
      const figure=figures.get(target);
      let start;
      function tick(now){
        if(signal.aborted)return;
        start??=now;
        const p=reduced.matches?1:Math.min(1,(now-start)/1250);
        data.paint(figure,p);
        if(p<1)requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  },{root:area.parentElement});
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  const draw=async(ch,el)=>{
    for(const {figure,text} of data.draw(ch)){
      const scroll=document.createElement('div');
      scroll.className='diagram';
      scroll.tabIndex=0;
      const drawing=document.createElement('div');
      scroll.append(drawing);
      const wrap=document.createElement('div');
      wrap.className='figure-wrap';
      wrap.append(scroll);
      el.append(wrap);
      if(galleries[work.id])bindFigureZoom(scroll,figure,signal);
      else zoomControl(scroll,'도식');
      el.insertAdjacentHTML('beforeend',textBlock(text));
      await mountDrawing(drawing,directories[work.id],figure);
      if(signal.aborted)return;
      data.paint(figure,reduced.matches?1:0);
      if(!reduced.matches){
        figures.set(scroll,figure);
        observer.observe(scroll);
      }
    }
  };
  data.chapters.forEach((ch,i)=>{
    const row=document.createElement('section');
    row.dataset.chapter=ch.id;
    const title=topics[work.id]?.[ch.id]||ch.title;
    row.innerHTML='<h4><span>'+String(i+1).padStart(2,'0')+'</span>'+title+'</h4>';
    chapters.append(row);
    draw(ch,row).catch(error=>{
      if(signal.aborted)return;
      console.error(error);
      row.insertAdjacentHTML('beforeend','<p>구현 도식을 불러오지 못했습니다.</p>');
    });
  });
}

function navigate(area,section,change){
  const sections=[...area.children];
  const buttons=[...host.querySelectorAll('[data-section]')];
  let selected='';
  const activate=key=>{
    if(selected===key)return;
    selected=key;
    host.classList.toggle('past-intro',key!=='overview');
    buttons.forEach(button=>{
      if(button.dataset.section===key)button.setAttribute('aria-current','location');
      else button.removeAttribute('aria-current');
    });
    if(section!=='play'||key!=='overview')change(key);
    section=key;
  };
  const scrollTo=(key,smooth)=>{
    const item=sections.find(s=>s.dataset.part===key)||sections[0];
    const chapter=location.hash.split('/')[3];
    const target=key==='play'?area.querySelector('.showreel'):
      key==='build'&&chapter?[...item.querySelectorAll('[data-chapter]')].find(el=>el.dataset.chapter===chapter):null;
    const top=target?target.getBoundingClientRect().top-area.getBoundingClientRect().top+area.scrollTop:item.offsetTop;
    area.scrollTo({top,behavior:smooth&&!reduced.matches?'smooth':'instant'});
    activate(item.dataset.part);
  };
  buttons.forEach(button=>button.onclick=()=>scrollTo(button.dataset.section,true));
  area.onscroll=()=>{
    if(!area.isConnected)return;
    const end=area.scrollHeight-area.scrollTop-area.clientHeight<3;
    const shown=sections.findLast(s=>s.offsetTop<=area.scrollTop+area.clientHeight*.25);
    activate(end?'build':shown?.dataset.part||'overview');
  };
  scrollTo(section,false);
}

export async function openReader(work,section,change,exit,close){
  stop();
  session=new AbortController();
  const {signal}=session;
  host.classList.remove('past-intro');
  host.hidden=false;
  host.innerHTML=`<div class="book-head"><div>
    <button class="round return" title="소개 창으로 돌아가기" aria-label="소개 창으로 돌아가기">${icon('arrow')}</button>
    <span class="running-title" aria-hidden="true">${work.title}</span>
    <div class="book-tabs">${Object.entries(tabs).map(([t,name])=>'<button data-section="'+t+'">'+name+'</button>').join('')}</div>
    <button class="round dismiss" title="작품 닫기" aria-label="작품 닫기">${icon('cross')}</button>
  </div></div><div class="page-body" tabindex="0" aria-label="${work.title} 상세 내용" aria-busy="true"></div>`;
  host.querySelector('.return').onclick=exit;
  host.querySelector('.dismiss').onclick=close;
  const area=host.querySelector('.page-body');
  area.dataset.work=work.id;
  area.classList.toggle('has-gallery',Boolean(galleries[work.id]));
  area.classList.toggle('portrait-reel',work.id==='burn-my-nest'||work.id==='companion');
  host.focus({preventScroll:true});
  try{
    if(!cache.has(work.id)) cache.set(work.id,contentFor(work));
    const setup=work.group==='tools'?loadArt(work.id):null;
    const [data]=await Promise.all([cache.get(work.id),document.fonts.ready,setup]);
    if(signal.aborted)return;
    if(work.group==='tools'){
      work={...work,poster:programStill(work.id)};
      if(work.id==='shorts-pipeline'){
        work.parts=work.parts.map((part,i)=>({...part,image:programStill(work.id,i?1:.2),
          alt:i?'제목과 자막을 합성한 지구 쇼츠 표지':'지구를 주제로 한 쇼츠 예시 장면'}));
      }
    }
    area.innerHTML=Object.keys(tabs).map(key=>'<section data-part="'+key+'"></section>').join('');
    const [intro,plan,build]=area.children;
    overview(work,data,intro,section==='play');
    implementations(work,data,build,signal);
    try{
      await structure(work,data,plan,signal);
    }catch(error){
      if(signal.aborted)return;
      console.error(error);
      plan.querySelector('.drawing').innerHTML='<p>구성도를 불러오지 못했습니다.</p>';
    }
    if(signal.aborted)return;
    navigate(area,section,change);
  }catch(error){
    if(signal.aborted)return;
    cache.delete(work.id);
    console.error(error);
    area.innerHTML='<p>내용을 불러오지 못했습니다.</p><button class="more">다시 불러오기</button>';
    area.querySelector('button').onclick=()=>openReader(work,section,change,exit,close);
  }finally{
    area.removeAttribute('aria-busy');
  }
}
