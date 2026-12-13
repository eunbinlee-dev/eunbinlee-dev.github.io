const version=new URL(import.meta.url).search;
// 공개본의 작품별 구성도와 테마를 작업실 스타일과 분리
const themes={
  cat:'',odie:'odie-page',burn:'dt-page burn',centient:'centient-detail',
  polpoland:'polpo-detail',order:'order-detail',shorts:'shorts-detail',companion:'companion-detail'
};
const orderIcon='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="#bd3c36"/><path d="M11 9h18v22H11z" fill="white"/><path d="M14 14h12m-12 4h12m-12 5 4 4 7-7" fill="none" stroke="#bd3c36" stroke-width="2"/></svg>');

function resolveArtwork(el){
  for(const image of el.querySelectorAll('image[href],use[href]')){
    const href=image.getAttribute('href');
    if(href&&!href.startsWith('#'))image.setAttribute('href',new URL(href,new URL('../',import.meta.url)).href);
  }
}

function themed(host,folder,figure=false){
  const root=host.attachShadow({mode:'open'});
  const sheets=folder==='burn'?['detail/detail','burn/burn']:
    [...(figure?['cat/figures']:['cat/iso_map']),'cat/jacket'];
  if(folder!=='cat'&&folder!=='burn') sheets.push(folder+(folder==='odie'?'/page':'/theme'));
  const ready=sheets.concat('hologram/structure').map(path=>new Promise((resolve,reject)=>{
    const link=document.createElement('link');
    link.rel='stylesheet';
    link.href=new URL('../'+path+'.css'+version,import.meta.url).href;
    link.onload=resolve;
    link.onerror=reject;
    root.append(link);
  }));
  const frame=document.createElement('div');
  frame.className='art-frame '+(folder==='burn'?'':'cat-preview ')+themes[folder];
  frame.dataset.mapStyle='glass';
  root.append(frame);
  return {frame,ready:Promise.all(ready)};
}

export function mountDrawing(host,folder,figure){
  const {frame,ready}=themed(host,folder,true);
  resolveArtwork(figure);
  frame.append(figure);
  return ready;
}

export async function mountStructure(host,folder,data,signal,onPick){
  const burn=folder==='burn',legacy=folder==='odie'||folder==='cat';
  const {frame,ready}=themed(host,folder);
  const [{mountIsoMap},glass,{routeD}]=await Promise.all([
    import('../'+(burn?'detail':folder)+'/iso_map.js'+version),
    legacy?import('../'+folder+'/map_styles.js'+version):burn?import('../detail/map_glass.js?v=2ae157c91929dd2a'):null,
    import('../detail/iso_map.js?v=2ae157c91929dd2a'),ready
  ]);
  if(signal.aborted)return;
  const map=document.createElement('div');
  map.className='hc-map is-interactive';
  frame.append(map);
  const nodes=data.map.nodes.map(n=>n.href==='shortspipeline.html'?{...n,href:'#tools/shorts-pipeline/overview'}:n);
  const api=legacy?mountIsoMap(map):mountIsoMap(map,{...data.map,nodes},{
    signal,label:'전체 구성',iconHref:folder==='order'?orderIcon:data.overview.icon
  });
  signal.addEventListener('abort',()=>api.destroy?.(),{once:true});
  const svg=map.querySelector('.iso-svg');
  if(legacy) glass.mountMapGlassStyle(frame,map,svg);
  if(burn) glass.mountMapGlassStyle(frame,svg,data.map,data.overview.map.hubArt);
  resolveArtwork(svg);
  const {width,height}=svg.viewBox.baseVal;
  host.style.setProperty('--map-ratio',width/height);
  const blocks=[...svg.querySelectorAll('[data-node]')];
  const links=document.createElementNS(svg.namespaceURI,'g');
  links.classList.add('touch-links');
  svg.querySelector('.lit-layer').after(links);
  let selected;
  function pick(id){
    selected=id===selected?null:id;
    const node=nodes.find(n=>n.id===selected);
    if(node?.href){
      location.hash=node.href;
      return;
    }
    const related=new Set();
    links.replaceChildren();
    if(node)for(const rel of data.map.relations){
      if(rel.from!==selected&&rel.to!==selected)continue;
      related.add(rel.from===selected?rel.to:rel.from);
      const path=document.createElementNS(svg.namespaceURI,'path');
      path.setAttribute('d',routeD(rel.points));
      links.append(path);
    }
    for(const el of blocks){
      if(el.getAttribute('role')!=='link')el.setAttribute('aria-pressed',el.dataset.node===selected);
      el.classList.toggle('neighbor',related.has(el.dataset.node));
    }
    onPick(node);
  }
  // 원본 지도에서 좁은 화면은 읽기 전용이므로 터치 선택과 키보드 탐색도 지원
  const small=matchMedia('(max-width:760px)');
  function clear(){
    if(!selected)return false;
    if(api.clear)api.clear();
    else api.select?.(null);
    pick(null);
    return true;
  }
  const enable=()=>{
    for(const el of blocks){
      el.setAttribute('tabindex','0');
      el.removeAttribute('aria-hidden');
    }
  };
  small.addEventListener('change',enable,{signal});
  enable();
  map.addEventListener('click',event=>{
    pick(event.target.closest('[data-node]')?.dataset.node);
  },true);
  if(folder==='cat'){
    const correctShot=()=>{
      const image=api.card.querySelector('img');
      if(image)image.src=new URL(image.getAttribute('src'),new URL('../',import.meta.url)).href;
    };
    map.addEventListener('click',correctShot);
    map.addEventListener('keydown',correctShot);
  }
  map.addEventListener('keydown',event=>{
    const node=event.target.closest('[data-node]');
    if(node&&['Enter',' '].includes(event.key)){
      event.preventDefault();
      pick(node.dataset.node);
    }
  },true);
  const observer=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){
      map.classList.add('is-assembled');
      svg.unpauseAnimations();
    }else svg.pauseAnimations();
  });
  observer.observe(host);
  signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  return clear;
}
