import { clamp, ease, runner } from './work_art.js?v=084426028dbf9dce';

// 공개 시연 전용 상품과 금액. 발주표와 브라우저가 같은 행의 상태를 읽음
const stores=[
  ['무신사','#171717'],['ABC마트','#c82e26'],['SSG','#282627'],
  ['롯데ON','#d32b41'],['GS샵','#476d23'],['현대Hmall','#11606f']
];
const models=[
  ['RN','네이비','#172745','#aabfdb'],['CL','크림','#996a40','#dbc29c'],
  ['TR','블랙','#202226','#999faa'],['FR','버건디','#882442','#ed977f'],
  ['SD','그린','#1c5043','#a3c4ad'],['LT','실버','#586074','#d0d4e1'],
  ['VR','블루','#1f4a89','#5f9fd5']
];
const prices=[71800,52800,69900,81400,58900,65800,48500,76300,55800];
const money=new Intl.NumberFormat('ko-KR');
const ink='#1d1d1d',sub='#676767',green='#237749',red='#c93b36';
const count=48;
export const secondsPerItem=1.42;
export function item(n){
  const [store,accent]=stores[n%stores.length];
  const [model,color,base,trim]=models[n%models.length];
  const price=prices[n%prices.length];
  return {id:model+'-'+(1700+n%8000),price:money.format(price),cap:money.format(Math.ceil((price+3600)/1000)*1000),
    size:230+(n*7%11)*5,store,accent,color,base,trim};
}
export function orderFrame(t){
  const pos=Math.max(0,t)/secondsPerItem;
  const n=Math.floor(pos),phase=pos-n;
  const confirmed=phase>=.7;
  const batch=Math.floor(n/count),current=n%count;
  return {n,phase,batch,current,selected:phase>=.3,confirmed,done:current+Number(confirmed),
    step:confirmed?'담김':phase>=.54?'담는 중':phase>=.3?'재고 확인':'검색 중'};
}

function parcel(p,x,y,scale){
  p.local(x,y,scale,0,()=>{
    p.path('M0 11L23 0L46 11L23 23Z','#e76c60');
    p.path('M0 13L22 25V48L0 36Z',red);
    p.path('M24 25L46 13V36L24 48Z','#ad2e2b');
    p.path('M13 6L34 17V27',null,'white',3);
  });
}
export function drawOrderPoster(p,t){
  const {ctx,rect,label,local,path,tick}=p;
  const {n,current,done,phase,confirmed}=orderFrame(t);
  rect(0,0,960,540,'#fff');
  parcel(p,54,40,1.35);
  label('장바구니',148,95,60,ink,560);
  ctx.textAlign='right';
  label(done+' / '+count,897,94,50,sub,450);
  ctx.textAlign='start';
  rect(55,144,850,7,'#eee',4);
  rect(55,144,850*(current+clamp(phase/.7))/count,7,red,4);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0,162,960,378);
  ctx.clip();
  const slide=ease(phase,.84,1);
  for(let i=0;i<3;i++){
    const index=n+i-1,y=252+(i-slide)*176;
    if(index<0||i===2&&!slide)continue;
    const data=item(index);
    rect(54,y-64,197,127,'#f5f5f5',15);
    runner(p,64,y-33,.332,-.03,data.base,data.trim);
    label(data.store,298,y+18,48,ink,480);
    ctx.textAlign='right';
    label(data.price+'원',789,y+19,48,ink,490);
    ctx.textAlign='start';
    if(!i||i===1&&confirmed){
      rect(840,y-32,64,64,'#e2f4e9',32);
      tick(872,y,1.05,green);
    }else if(i===1){
      local(872,y,.96,phase*10,()=>path('M0 -23A23 23 0 1 1 -23 0',null,'#888',5));
    }
    if(!i||i===1&&slide)rect(54,y+88,850,2,'#ececec');
  }
  ctx.restore();
}

function rail(p){
  const {rect,label,path,local}=p;
  rect(0,0,76,540,'#efefef');
  rect(75,0,1,540,'#d7d7d7');
  parcel(p,15,13,1);
  const icons=['M-10 -9H10V12H-10ZM-5 -12H5V-6H-5ZM-5 0H5M-5 6H4',
    'M-10 -11H10V12L4 8L0 12L-4 8L-10 12ZM-5 -5H5M-5 1H5','M-13 -5H13M-13 6H13M-5 -10V0M6 1V11'];
  rect(6,78,64,75,'white',10);
  for(let i=0;i<3;i++){
    const color=i?sub:ink;
    local(38,103+i*84,1,0,()=>path(icons[i],null,color,2.6));
    label(['발주','구매 내역','설정'][i],i===1?7:19,140+i*84,i===1?16:21,color,470);
  }
}

// 실행 중인 한 행을 따라가며 직전 결과와 다음 대기 행을 함께 표시
function sheet(p,state,split){
  const {ctx,rect,label,local,path}=p;
  const {n,phase,current,batch,step,done}=state;
  const right=split?600:960;
  rect(0,0,960,540,'#fff');
  rail(p);
  rect(91,14,103,43,ink,9);
  label('전체 '+count,103,44,24,'white',510);
  label('담김 '+done,221,44,24,ink,510);
  if(!split)label('검토 0',346,43,21,sub,430);
  const file='발주_'+String(batch%99+1).padStart(2,'0')+'.xlsx';
  if(split)label(file,438,43,21,sub,440);
  else label('후보 없음 0',438,43,21,sub,420);
  if(!split){
    rect(586,14,185,45,'#f6f6f6',8);
    label('품번, 색상, 브랜드',603,43,18,sub,420);
    label(file,788,44,20,ink,490);
    path('M925 23v19m-8 -8l8 8 8 -8m-18 14h20',null,sub,2);
  }
  rect(76,70,right-76,44,'#f5f5f5');
  const headings=split?['품번','확보가','쇼핑몰','상태']:['품번','색상','사이즈','매입 상한','현재 확보가','쇼핑몰','카드','상태'];
  const stops=split?[98,225,350,495]:[99,235,332,421,540,675,788,866];
  headings.forEach((h,i)=>label(h,stops[i],99,21,sub,450));
  const visible=5,height=357/visible;
  const start=row=>Math.max(0,Math.min(count-visible,row-2));
  const first=start(current);
  const slide=(start(current+1)-first)*ease(phase,.84,1);
  ctx.save();
  ctx.beginPath();
  ctx.rect(76,114,right-76,357);
  ctx.clip();
  for(let i=0;i<=visible&&first+i<count;i++){
    const row=first+i,active=row===current,completed=row<done;
    const y=Math.round(114+(i-slide)*height);
    const data=item(batch*count+row);
    if(active){
      rect(76,y,right-76,height,completed?'#ecf8f0':'#f1f1f1');
      rect(76,y,4,height,completed?green:ink);
    }
    const cells=split?[data.id,data.price,data.store]:[data.id,data.color,data.size,data.cap,data.price,data.store,['신한','현대','국민'][row%3]];
    const known=completed||active&&phase>.15;
    cells.forEach((value,j)=>{
      if(!known&&j>=(split?1:4))return;
      const price=j===(split?1:4);
      label(value,stops[j],y+44,split?24:21,!known?sub:ink,price?530:440);
    });
    const status=completed?'담김':active?step:'대기';
    const x=stops.at(-1);
    if(completed) rect(x,y+30,11,11,'#2f8f5b',6);
    else if(active)local(x+6,y+36,1,phase*22,()=>path('M0 -7A7 7 0 1 1 -7 0',null,ink,3));
    else rect(x,y+31,10,10,'#d7d7d7',5);
    label(status,x+18,y+44,status.length>3?19:22,completed?green:active?ink:sub,active?530:430);
    rect(76,y+height-1,right-76,1,'#dfdfdf');
  }
  ctx.restore();
  rect(76,471,right-76,5,'#ededed');
  rect(76,471,(right-76)*(current+clamp(phase/.7))/count,5,red);
  label(done+' / '+count,98,517,25,ink,540);
  label(item(n).store+'  '+step,210,517,22,sub,440);
  rect(right-126,488,111,43,'#eeeeee',8);
  label('일시정지',right-109,517,21,ink,450);
}

function product(p,state){
  const {rect,label,cart,local,path,pointer,tick}=p;
  const {n,phase,selected,confirmed}=state;
  const data=item(n);
  const countForStore=Math.floor(state.current/stores.length)+Number(confirmed);
  local(600,0,1,0,()=>{
    rect(0,0,360,540,'white');
    rect(0,0,360,46,'#e6e6e6');
    for(let i=0;i<3;i++)rect(14+i*17,18,10,10,'#afafaf',5);
    rect(75,8,270,30,'#f9f9f9',8);
    label('상품 상세  /  '+data.id,99,30,18,sub,430);
    rect(0,46,360,82,data.accent);
    label(data.store,21,102,39,'white',570);
    cart(260,72,.425);
    label(countForStore,308,101,28,'white',500);
    rect(0,128,360,171,'#f3f3f3');
    rect(59,264,239,10,'#00000011',5);
    runner(p,43,157,.515,-.017,data.base,data.trim);
    label(data.id+'   '+data.color,21,332,23,sub,440);
    label(data.price+'원',19,382,42,ink,560);
    for(let i=0;i<3;i++){
      const x=20+i*108,marked=selected&&i===1;
      rect(x,398,100,46,marked?ink:'#eeeeee',5);
      label(data.size+(i-1)*5,x+27,430,25,marked?'white':ink,480);
    }
    rect(20,460,317,63,confirmed?green:ink,7);
    if(confirmed){
      tick(70,492,1);
      label('장바구니 담김',102,504,30,'white',530);
    }else{
      cart(49,478,.35);
      label('장바구니 담기',100,504,30,'white',500);
      const a=ease(phase,.05,.29),b=ease(phase,.35,.53);
      pointer(278-70*a+88*b,319+104*a+68*b,.64-.16*Math.sin(Math.PI*ease(phase,.5,.6)));
    }
    if(phase>=.54&&phase<.75){
      const fly=ease(phase,.54,.75);
      local(174+106*fly,207-117*fly,.98-.64*fly,0,()=>{
        rect(-76,-76,152,152,'#ffffffed',76);
        runner(p,-69,-27,.26,0,data.base,data.trim);
      });
    }
    rect(0,0,2,540,'#cecece');
  });
}
export function drawOrders(p,t){
  const state=orderFrame(t);
  const split=state.current!==0||state.phase>.43;
  sheet(p,state,split);
  if(split)product(p,state);
}
