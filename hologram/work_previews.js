import { paper, shortPreview } from './work_art.js?v=084426028dbf9dce';
import { loadArt, drawScreen, drawBoardPoster } from './work_screens.js?v=084426028dbf9dce';
import { secondsPerItem, drawOrderPoster } from './order_screen.js?v=084426028dbf9dce';
import { toolCovers } from './tool_covers.js?v=084426028dbf9dce';
import { makePreview } from '../previews.js?v=084426028dbf9dce';

const descriptions={
  polpoland:'AI 팀이 트렌드 조사와 쇼츠 편집, 릴스 발행을 분담하는 모습',
  'shorts-pipeline':'지구와 달, 토성을 주제로 만든 쇼츠의 순차 업로드',
  'order-options':'발주표를 따라 여러 쇼핑몰에서 상품을 찾아 장바구니에 담는 모습'
};
const posterTime={polpoland:3.84,'shorts-pipeline':5.05,'order-options':7.82*secondsPerItem};

const coverTime={polpoland:1.6,'shorts-pipeline':1.3,'order-options':.77*secondsPerItem};

// 상세 소개와 목록은 각 영역에 맞게 별도 구성
function drawPoster(p,id,t){
  if(id==='polpoland')drawBoardPoster(p,t);
  else if(id==='order-options')drawOrderPoster(p,t);
  else drawScreen(p,id,t);
}

// 글자가 많은 정지 화면은 글꼴과 그림이 준비된 뒤 한 번만 그려 계속 사용
const posters=new Map(),requests=new Map();
export function preparePoster(id){
  if(!requests.has(id))requests.set(id,Promise.all([document.fonts.ready,loadArt(id)]).then(()=>{
    const p=paper(960,540);
    toolCovers[id](p,coverTime[id]);
    posters.set(id,p.canvas);
  }));
  return requests.get(id);
}

export function makeMedia(work,demo=false,card){
  if(work.group!=='tools')return makePreview(work);
  const media=document.createElement('div');
  media.className='work-media'+(demo?' program-demo':'');
  media.setAttribute('role','img');
  media.ariaLabel=demo?work.summary:descriptions[work.id];
  const p=paper(960,540);
  media.append(p.canvas);
  const draw=t=>{
    if(card)card.time=t;
    if(demo)drawScreen(p,work.id,t);
    else toolCovers[work.id](p,t);
  };
  let start,request,last=0;
  const rest=()=>{
    const poster=!demo&&posters.get(work.id);
    if(!poster)return draw(coverTime[work.id]);
    if(card)card.time=coverTime[work.id];
    p.ctx.drawImage(poster,0,0);
  };
  function frame(now){
    if(!media.isConnected)return;
    if(now-last>48){
      // 첫 프레임의 시각은 재생 요청보다 앞설 수 있음
      start??=now;
      const t=(now-start)/1000;
      draw(demo&&work.id==='polpoland'?t%9:t);
      last=now;
    }
    request=requestAnimationFrame(frame);
  }
  // 3D 장면과 별도로 재생되는 미리보기는 선택된 카드와 열린 시연만 갱신
  new MutationObserver(()=>{
    cancelAnimationFrame(request);
    if(media.classList.contains('is-previewing')){
      start=null;
      request=requestAnimationFrame(frame);
    }else if(!demo)rest();
  }).observe(media,{attributes:true,attributeFilter:['class']});
  rest();
  const ready=demo?Promise.all([document.fonts.ready,loadArt(work.id)]):preparePoster(work.id);
  ready.then(()=>{
    if(!media.classList.contains('is-previewing'))rest();
  });
  return media;
}

// 상세 소개, 시연 목록, 장면 원화에도 같은 시안 사용
const stills=new Map();
export function programStill(id,progress){
  const key=id+':'+progress;
  if(stills.has(key))return stills.get(key);
  const p=progress===undefined?paper(960,540):paper(552,984);
  if(progress===undefined)drawPoster(p,id,posterTime[id]);
  else p.local(0,0,2,0,()=>shortPreview(p,0,progress));
  const url=p.canvas.toDataURL('image/webp',.94);
  stills.set(key,url);
  return url;
}
