const covers={
  centient:['해 질 무렵 옥상에서 서울 골목을 내려다보는 아이',
    '/assets/hologram/games/sunset.jpg','/assets/hologram/games/sunset.mp4'],
  'happy-cat':['고양이의 머리를 쓰다듬으면 하트가 피어나는 모습',
    '/assets/hologram/games/care.jpg','/assets/hologram/games/care.mp4'],
  companion:['영상 통화로 인사하는 미호',
    '/assets/hologram/games/call.jpg','/assets/hologram/games/call.mp4'],
  odie:['오디가 운전하는 기관차가 숲속을 달리는 장면',
    '/assets/hologram/games/railway.jpg','/assets/hologram/games/railway.mp4'],
  'burn-my-nest':['웃는 얼굴에 두 사람의 기억을 담은 퍼즐이 겹치는 순간',
    '/assets/hologram/games/memory.jpg','/assets/hologram/games/memory.mp4']
};

let loaded;
export function loadCovers(){
  return loaded??=Object.values(covers).map(([,src])=>{
    const image=new Image();
    image.src=src;
    image.decode().catch(()=>{});
    return image;
  });
}

export function gameCover(id){
  const [description,poster,clip]=covers[id];
  const media=document.createElement('div');
  media.className='work-media game-cover';
  media.setAttribute('role','img');
  media.ariaLabel=description;
  const video=document.createElement('video');
  video.muted=video.playsInline=video.loop=true;
  video.preload='none';
  video.dataset.src=clip;
  video.tabIndex=-1;
  const image=new Image();
  image.alt='';
  image.src=poster;
  // 재생 제한과 느린 연결에서도 첫 화면 유지
  video.onplaying=()=>{if(!video.paused)video.classList.add('is-playing')};
  media.append(video,image);
  return media;
}
