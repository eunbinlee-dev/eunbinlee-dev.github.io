// 기기 화면과 작품 카드에 공통으로 쓰는 시연용 그림
export const clamp=x=>Math.min(1,Math.max(0,x));
export function ease(t,start,end){
  const p=clamp((t-start)/(end-start));
  return p*p*(3-2*p);
}
export function paper(width,height){
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  const ctx=canvas.getContext('2d');
  function rect(x,y,w,h,color,r=0){
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.fill();
  }
  function label(text,x,y,size,color='#191b30',weight=690){
    ctx.fillStyle=color;
    ctx.font=weight+' '+size+'px Pretendard, sans-serif';
    ctx.fillText(text,x,y);
  }
  function picture(img,x,y,w,h,r=0){
    if(!img?.naturalWidth) return;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.clip();
    ctx.drawImage(img,x,y,w,h);
    ctx.restore();
  }
  function path(d,fill,stroke,width=1){
    const shape=new Path2D(d);
    if(fill){
      ctx.fillStyle=fill;
      ctx.fill(shape);
    }
    if(stroke){
      ctx.strokeStyle=stroke;
      ctx.lineWidth=width;
      ctx.lineJoin=ctx.lineCap='round';
      ctx.stroke(shape);
    }
  }
  function gradient(x,y,w,h,...colors){
    const g=ctx.createLinearGradient(x,y,x+w,y+h);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  function local(x,y,scale,angle,draw){
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    ctx.rotate(angle);
    draw();
    ctx.restore();
  }
  function tick(x,y,scale=1,color='white'){
    local(x,y,scale,0,()=>path('M-15 0L-5 10L16 -12',null,color,6));
  }
  function pointer(x,y,s,color='#1e1833'){
    local(x,y,s,0,()=>path('M0 0L17 67L30 47L48 73L61 64L43 39L68 34Z',color,'white',5));
  }
  function cart(x,y,s,color='white'){
    local(x,y,s,0,()=>{
      path('M0 0H13L26 55H79L90 15H18M30 72h1M74 72h1',null,color,8);
      for(const x of [24,68]) rect(x,65,15,15,color,8);
    });
  }
  return {canvas,ctx,rect,label,picture,path,gradient,local,tick,pointer,cart};
}

// 가상 러닝화. 상품 상세와 장바구니가 같은 색상과 형태를 공유
export function runner(p,x,y,scale,angle,navy,lime){
  const {ctx,path,rect,gradient,local}=p;
  local(x,y,scale,angle,()=>{
    const mesh='M32 161Q45 134 111 129L183 103L300 24Q313 12 327 27L356 67Q423 91 448 39Q464 18 478 43L509 150L482 182L96 206Z';
    path('M457 42Q446 1 481 14L488 61',null,navy,13);
    path('M240 75L292 8Q308 -4 324 18L357 69',navy);
    path(mesh,gradient(150,78,34,113,'#ffffff','#f0efed',lime),navy,4);
    ctx.save();
    ctx.clip(new Path2D(mesh));
    for(let j=0;j<16;j++)for(let i=0;i<45;i++){
      rect(30+11*i+j%2*5,72+8*j,5,3,'#365b8847',2);
    }
    ctx.restore();
    path('M20 170Q53 135 140 146L236 129L180 165L107 181Z',lime);
    path('M303 33Q374 119 458 39L476 90Q352 115 305 64Z',navy);
    path('M479 67L502 124L401 137L423 107Z',navy);
    path('M405 108L480 82L487 101L402 128Z',lime);
    path('M163 118L286 33L320 65L210 128Z',lime);
    path('M192 157L333 76L390 84L329 124L456 95L305 161L249 162L310 116Z',navy);
    path('M205 151L332 85H360L311 99Z',lime);
    for(let i=0;i<5;i++){
      const x=202+i*20,y=91-i*13;
      local(x,y,1,-.6,()=>{
        rect(2,3,13,34,'#3d5c8b',6);
        rect(0,-2,11,31,'white',6);
      });
    }
    path('M20 170Q67 187 202 168L485 149L515 173L486 216L374 220L335 210L260 225L144 231Q29 227 20 170Z',navy);
    path('M15 153Q110 194 257 157L501 119Q527 126 518 155L494 198L370 207L324 198Q110 252 26 190Q10 179 15 153Z',gradient(12,145,10,70,'#fbffff','#edf5ff','#95b3d6'),navy,4);
    path('M355 157L513 126L504 152L420 180L343 183Z',navy);
    path('M327 170L510 129L504 144L365 175Z',lime);
    path('M50 177Q144 206 275 163M87 201L183 199M465 174L488 166',null,'#718cbb',4);
    path('M131 223L164 223M187 223L209 221M401 217L433 215M451 215L474 212',null,lime,9);
  });
}

export function stars(p,count,w,h,shift=0){
  for(let i=0;i<count;i++){
    const x=(i*157.26)%w, y=(i*i*17.42+47+shift)%h;
    const r=i%4+1;
    p.rect(x,y,r,r,'#ffffffaf',r);
    if(i%17===0)p.local(x,y,.77,0,()=>p.path('M-12 0Q0 0 0 -16Q0 0 12 0Q0 0 0 16Q0 0 -12 0','white'));
  }
}
const topics=[
  ['푸른 지구','왜 파랗게 보일까?','#6cffe4','#16459a'],
  ['달의 뒷면','왜 안 보일까?','#9de9ff','#385386'],
  ['토성의 고리','무엇으로 만들었을까?','#ffd493','#a82c55']
];
export function shortPreview(p,index,progress,caption=progress>.53){
  const {ctx,rect,label,path,gradient,local}=p;
  const theme=index%3,ring=theme===2,earth=theme===0;
  const [title,sub,accent,base]=topics[theme];
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0,0,276,492,18);
  ctx.clip();
  rect(0,0,276,492,gradient(0,0,110,492,'#080b26',base,'#0b0c25'));
  stars(p,89,276,492,progress*24);
  local(138,205-38*progress,1,-.37,()=>{
    const halo=ctx.createRadialGradient(0,0,74,0,0,152);
    halo.addColorStop(0,accent);
    halo.addColorStop(1,accent+'00');
    rect(-152,-152,304,304,halo);
    const orbit=()=>{
      for(const [r,color,w] of [[151,'#fff1cd',5],[140,'#ffce8a',9],[129,'#ebb589',3]]){
        ctx.beginPath();
        ctx.ellipse(0,0,r,r*.185,0,0,Math.PI*2);
        ctx.strokeStyle=color;
        ctx.lineWidth=w;
        ctx.stroke();
      }
    };
    if(ring) orbit();
    const radius=ring?84:102;
    const globe=ctx.createRadialGradient(-47,-38,3,0,0,radius);
    globe.addColorStop(0,ring?'#feebaf':earth?'#60f2ff':'#f0f6ff');
    globe.addColorStop(.64,ring?'#f89d5d':earth?'#1478e8':'#8eb4e4');
    globe.addColorStop(1,ring?'#75234c':earth?'#0e2779':'#25345f');
    ctx.save();
    ctx.beginPath();
    ctx.arc(0,0,radius,0,2*Math.PI);
    ctx.fillStyle=globe;
    ctx.fill();
    ctx.clip();
    if(earth){
      local(progress*28-19,0,1,.37,()=>{
        const land=gradient(-60,-90,70,155,'#caff91','#44e6ab','#149d99');
        path('M-113 -38L-76 -86L-25 -100L-8 -82L-22 -67L-36 -54L-33 -38L-13 -42L-20 -24L-48 -12L-52 0L-36 13L-40 19L-73 -2L-78 -19Z M-35 13L-10 16L11 35L-9 67L-23 85L-34 57L-47 37Z M-7 -100L20 -99L5 -70L-4 -71Z M36 -81L91 -92L128 -13L95 -21L75 -33L65 -19L43 -39L20 -28L16 -48L46 -56Z M31 -26L64 -17L84 11L69 42L52 56L40 15L12 6L10 -5Z',land);
        path('M-96 -35Q-52 -66 -5 -56M-102 0Q-63 -26 -22 -24M-36 -20L-7 -22M-57 54Q-18 29 25 32M9 -4Q55 -23 87 -11M25 66Q60 42 91 44',null,'#ffffffa0',6);
      });
    }else if(ring){
      for(let i=0;i<9;i++)rect(-90,i*15-72,180,i%3*3+1,'#fff4cb3b');
    }else{
      for(const [x,y,r] of [[35,43,20],[-51,3,12],[42,-27,10],[-36,28,23],[-10,-52,16],[-13,75,10],[66,4,7]]){
        rect(x-r,y-r,r*2,r*2,'#22365f42',r);
      }
    }
    rect(-110,-110,220,220,gradient(-56,-69,116,137,'#ffffff22','#17204800','#090c4180'));
    ctx.restore();
    if(ring){
      ctx.beginPath();
      ctx.rect(-166,0,332,64);
      ctx.clip();
      orbit();
    }
  });
  if(caption){
    ctx.textAlign='center';
    label(title,138,365,49,'white',850);
    label(sub,138,416,theme===2?26:theme===1?36:31,accent,750);
  }
  ctx.restore();
}
