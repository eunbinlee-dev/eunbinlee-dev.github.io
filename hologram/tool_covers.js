import { ease, runner, shortPreview } from './work_art.js?v=ac6e0c7693ca02f6';
import { item, orderFrame, secondsPerItem } from './order_screen.js?v=ac6e0c7693ca02f6';
import { art } from './work_screens.js?v=ac6e0c7693ca02f6';

// 목록 크기에서 알아볼 수 있는 단위로 시연 장면 재구성
function assignments(p,t){
  const {rect,gradient,path,picture,label,tick,local}=p;
  rect(0,0,960,540,gradient(0,0,960,540,'#281452','#513193','#8455cc'));
  const now=t%4.35;
  const jobs=[['research','트렌드 조사'],['shorts','쇼츠 편집'],['insta','릴스 발행']];
  jobs.forEach(([owner,name],i)=>{
    const y=114+156*i;
    const x=now-1.09*i;
    const active=ease(x,0,.48);
    const done=ease(x,.76,1.1);
    const link='M228 270C390 270 303 '+y+' 453 '+y;
    path(link,null,'#e5dbff57',8);
    if(active){
      local(0,0,1,0,()=>{
        p.ctx.beginPath();
        p.ctx.rect(228,0,225*active,540);
        p.ctx.clip();
        path(link,null,'#d5f76d',8);
      });
    }
    const left=425-16*Math.sin(active*Math.PI);
    rect(left,y-62,468,124,'#fcfaff',28);
    picture(art[owner],left+19,y-44,88,88,24);
    label(name,left+134,y+18,47,'#2c1c48',590);
    rect(left+382,y-27,54,54,done?'#c7f055':'#e9e1f8',27);
    if(done)tick(left+409,y,.95*done,'#2c1c48');
    else rect(left+397,y-12,24,24,active?'#8a56dd':'#c9bbe3',12);
  });
  const spin=1+.039*Math.sin(now*5.76);
  local(168,270,spin,0,()=>{
    rect(-119,-119,238,238,'#d8c6ff3a',78);
    rect(-100,-100,200,200,'#cbf94e',60);
    picture(art.lead,-100,-100,200,200,59);
  });
}

function uploads(p,t){
  const {rect,gradient,local,picture,tick}=p;
  rect(0,0,960,540,gradient(0,0,885,340,'#201b39','#303b6a','#47213f'));
  for(let i=0;i<3;i++){
    const progress=ease(t%4.35,.11+i*1.1,1.21+i*1.1);
    const y=55-19*Math.sin(progress*Math.PI);
    local(71+284*i,y,.9,0,()=>shortPreview(p,i,.46+.47*progress,true));
    const x=100+284*i;
    rect(x,y+413,188,7,'#ffffff44',4);
    if(progress)rect(x,y+413,188*progress,7,'#ff364b',4);
    if(progress===1){
      rect(x+149,y+16,52,52,'#e9fffc',26);
      tick(x+175,y+42,.85,'#217c70');
    }
  }
  rect(32,23,127,89,'white',23);
  picture(art.youtube,46,34,100,67);
}

function cart(p,t){
  const {rect,gradient,ctx,label,tick}=p;
  const {n,phase,confirmed,done}=orderFrame(t+7*secondsPerItem);
  const data=item(n);
  rect(0,0,960,540,gradient(90,0,930,520,'#ffedce','#ffc997','#f69b80'));
  const lift=Math.sin(phase*Math.PI);
  const sway=ease(phase,.77,1)+ease(phase,0,.16)-1;
  rect(98,337,475,17,'#8d391329',12);
  runner(p,35-22*sway,130-24*lift,1.01,-.12+.065*lift,data.base,data.trim);
  rect(630,60,261,288,'#faefeaee',38);
  p.cart(704,110,1.21,'#a23b30');
  ctx.textAlign='center';
  label(done+' / 48',760,298,55,'#542e29',580);
  ctx.textAlign='left';
  rect(54,394,837,104,'#fffaf4',29);
  label(data.store,96,464,52,'#3c2622',610);
  ctx.textAlign='right';
  label(data.price+'원',742,464,52,'#3c2622',510);
  ctx.textAlign='left';
  rect(782,410,72,72,confirmed?'#21835e':'#f4ddd2',36);
  if(confirmed)tick(818,446,1.13);
  else p.local(818,446,1,phase*10,()=>p.path('M0 -21A21 21 0 1 1 -21 0',null,'#c4503c',6));
}

export const toolCovers={polpoland:assignments,'shorts-pipeline':uploads,'order-options':cart};
