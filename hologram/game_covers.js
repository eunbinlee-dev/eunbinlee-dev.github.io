// 작품 목록 전용 구도. 기기와 상세 화면은 기존 시연 유지
const base='/assets/';

function footage(clip,poster){
  return '<video class="footage" muted playsinline loop preload="none" tabindex="-1" poster="'+base+poster+'" data-src="'+base+clip+'.mp4"></video>';
}

function windowSeat(){
  return `<svg class="window-seat" viewBox="0 0 164 80" aria-hidden="true" shape-rendering="crispEdges">
    <defs>
      <linearGradient id="dusk" x2="0" y2="1">
        <stop stop-color="#23345b"/><stop offset=".55" stop-color="#96739c"/><stop offset="1" stop-color="#ffb18c"/>
      </linearGradient>
      <radialGradient id="lamp-light">
        <stop stop-color="#fff5b6" stop-opacity=".94"/><stop offset=".38" stop-color="#ffbb6a" stop-opacity=".42"/><stop offset="1" stop-color="#ffad74" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path d="M0 0H164V60H0Z" fill="url(#dusk)"/>
    <path fill="#fff5cb" d="M34 6h1v1h-1zM60 13h2v1h-2zM95 7h1v1h-1zM109 16h1v1h-1zM142 11h1v1h-1z"/>
    <image href="cat/art/window_skyline.png" x="-55" y="25" width="178" height="41" class="skyline"/>
    <image href="cat/art/window_skyline.png" x="123" y="25" width="178" height="41" class="skyline"/>
    <path class="lit-windows" fill="#ffdb8d" d="M25 41h2v2h-2zM29 41h2v2h-2zM31 47h2v2h-2zM38 42h2v2h-2zM71 45h2v2h-2zM117 36h2v2h-2zM126 42h2v2h-2zM126 46h2v2h-2zM135 49h2v2h-2zM151 37h2v2h-2z"/>
    <path fill="#352535" d="M0 0h9v55h29V0h5v55h78V0h5v55h29V0h9v62H0z"/>
    <path fill="#885443" d="M7 0h2v55H7zM38 0h1v55h-1zM125 0h1v55h-1zM155 0h2v55h-2zM0 56h164v2H0z"/>
    <path fill="#ad6245" d="M0 60H164V80H0z"/>
    <path fill="#f2ad68" d="M0 60H164V63H0zM0 72h164v2H0z"/>
    <path fill="#62393b" d="M0 70h164v2H0zM0 78h164v2H0zM29 62h2v8h-2zM140 62h2v8h-2z"/>
    <path fill="#2f202e" d="M19 0h2v11h4v4h4v4h3v4H8v-4h3v-4h4v-4h4z"/>
    <path fill="#fff0ab" d="M9 21h22v2h-6v3H15v-3H9z"/>
    <circle cx="20" cy="24" r="39" fill="url(#lamp-light)"/>
    <path fill="#613236" d="M6 55h22v4H6zM3 61h28v4H3z"/>
    <path fill="#ffc782" d="M7 56h19v2H7zM4 62h24v2H4z"/>
    <path fill="#35686a" d="M4 59h26v2H4zM10 50h16v5H10z"/>
    <path fill="#ffe9ac" d="M11 51h14v2H11z"/>
    <path fill="#213c40" d="M141 54V40h-5v-7h4v4h4v10h2v-9h3v-5h5v8h-4v4h-4v9zM140 49h-6v-4h-4v-5h7v4h3z"/>
    <path fill="#60936b" d="M134 33h4v3h2v5h-3v-4h-3zM146 38h3v-5h5v-2h-7v4h-1zM130 40h7v3h-7z"/>
    <path fill="#6e3633" d="M134 51h19v5h-2v10h-15V56h-2z"/>
    <path fill="#d47949" d="M134 51h19v2h-19zM136 56h12v9h-12z"/>
    <ellipse cx="80" cy="72" rx="44" ry="4" fill="#5a3034" opacity=".64"/>
    <svg x="69" y="11" width="64" height="64" overflow="hidden">
      <image class="tabby" width="384" height="64" href="cat/art/tabby.png"/>
    </svg>
    <svg x="26" y="5" width="72" height="72" viewBox="0 0 64 64" overflow="hidden">
      <image class="ginger" width="384" height="64" href="cat/art/ginger.png"/>
    </svg>
    <image class="affection" href="cat/art/heart.png" x="74" y="7" width="14" height="12"/>
  </svg>`;
}

function noteRush(){
  return `<div class="rush-art">
    <img alt="" src="${base}hologram/games/note_rush_wide.png">
    <div class="note-hit"></div>
    <div class="note-rays"></div>
  </div>`;
}

function moon(){
  const scene='<image href="'+base+'previews/burn_focus.webp" width="1024" height="500"/>';
  return `<svg class="memory" viewBox="0 0 1024 500" aria-hidden="true">
    <defs>
      <path id="fragment" d="M349 60H416C432 60 407 108 448 108S464 60 480 60H544Q553 60 553 69V135C553 152 502 124 502 166S553 181 553 198V264Q553 273 544 273H480C459 273 490 325 447 325S434 273 414 273H349Q340 273 340 264V198C340 180 289 207 289 166S340 153 340 135V69Q340 60 349 60Z"/>
      <clipPath id="moon-clip"><use href="#fragment"/></clipPath>
    </defs>
    ${scene}
    <use href="#fragment" fill="#152336" stroke="#c2d8e2" stroke-width="5" stroke-dasharray="12 10"/>
    <g class="moon-piece">
      <g clip-path="url(#moon-clip)">${scene}</g>
      <use class="rim" href="#fragment" fill="none" stroke="#fff4d4" stroke-width="6"/>
    </g>
  </svg>`;
}

const covers={
  odie:['기관차 위에서 날아가는 새장을 쫓는 오디와 친구들',()=>footage('previews/odie_idle','previews/odie_wide.webp')],
  'happy-cat':['해 질 녘 창가에 나란히 앉은 치즈 고양이와 줄무늬 고양이',windowSeat],
  centient:['해 질 무렵 옥상에서 서울 골목을 내려다보는 아이',()=>footage('hologram/games/rooftop_sunset','hologram/games/rooftop_sunset.jpg')],
  companion:['음표 사이를 날아 별을 잡는 노트 러시의 미호',noteRush],
  'burn-my-nest':['두 사람이 마주 보는 밤길 원화에 달이 그려진 퍼즐 조각을 맞추는 장면',moon]
};

const pictures=[base+'previews/odie_wide.webp',base+'hologram/games/rooftop_sunset.jpg',
  base+'hologram/games/note_rush_wide.png',base+'previews/burn_focus.webp',
  ...['window_skyline','tabby','ginger','heart'].map(name=>'cat/art/'+name+'.png')];
let loaded;
// 게임 목록을 처음 열 때 표지가 늦게 나타나지 않도록 미리 받아 해독
export function loadCovers(){
  return loaded??=pictures.map(src=>{
    const image=new Image();
    image.src=src;
    image.decode().catch(()=>{});
    return image;
  });
}

export function gameCover(id){
  const [description,render]=covers[id];
  const media=document.createElement('div');
  media.className='work-media game-cover';
  media.setAttribute('role','img');
  media.ariaLabel=description;
  media.innerHTML=render();
  return media;
}
