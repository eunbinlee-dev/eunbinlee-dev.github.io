import { ease } from './work_art.js?v=b995881ca3c65f91';

// 소품이 움직이는 시간과 기기로 돌아서는 시간을 분리
const scenes={
  centient:       {lead:.74,side: 1,offset:.12,lift:1.97,focus:.81},
  'happy-cat':    {lead:.78,side: 1,offset:.06,lift:1.24,focus:.79},
  companion:      {lead:.74,side:-1,offset:.19,lift:.54,focus:.88},
  odie:           {lead:.73,side: 1,offset:0,  lift:1.34,focus:.81},
  'burn-my-nest': {lead:.65,side: 1,offset:.12,lift:.32,focus:.95},
  polpoland:      {lead:.62,side:-1,offset:.17,lift:1.61,focus:.74},
  'shorts-pipeline':{lead:.6,side:1,offset:.17,lift:1.55,focus:.74},
  'order-options':  {lead:.65,side:1,offset:.17,lift:1.68,focus:.74}
};

// 카메라 이동 후에도 같은 소품의 동작 시간을 유지
export function settledScene(id,elapsed,still,time){
  return {p:1,age:still?2:scenes[id].lead+elapsed,time,x:.5,y:.5,width:0};
}

export function startEntrance({button,media,pin,time}){
  const id=button.dataset.id;
  const bounds=(pin||media).getBoundingClientRect();
  return {...scenes[id],id,time,age:0,p:0,
    x:(bounds.left+bounds.width/2)/innerWidth,
    y:(bounds.top+bounds.height/2)/innerHeight,
    width:button.offsetWidth/innerWidth};
}

export function frameEntrance(out,initial,shot,travel,w,h,mobile){
  const {id,age,lead,side,offset,focus,lift,p}=shot;
  const reveal=ease(age,0,.51);
  const drift=ease(age,.15,lead+.22);
  const wide=id==='odie'||id==='centient';
  const height=mobile?Math.max(3.38,(wide?1.98:1.81)*h/w):wide?2.98:2.77;
  const hold={
    x:0,y:focus,z:0,angle:-side*(.045+.16*drift),distance:6.5-.61*drift,lift,
    height:height*(1.069-.069*drift),
    cx:w*(.5-side*offset),cy:h*(mobile?.475:.49)
  };
  for(const field in hold){
    const from=initial?.[field]??hold[field];
    const start=from+(hold[field]-from)*reveal;
    out[field]=start+(out[field]-start)*travel;
  }
  const arc=Math.sin(Math.PI*p);
  out.lift+=(id==='centient'?.47:id==='odie'?-.39:.24)*arc;
  out.angle-=.128*arc;
  out.height*=1-.061*arc;
}
