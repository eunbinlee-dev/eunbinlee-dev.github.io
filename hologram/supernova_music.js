// 120 BPM의 짧은 네 마디. 선택을 바꾸거나 소리를 끄면 남은 음도 함께 중지
export function playTheme(context){
  const mix=context.createGain();
  mix.gain.value=.056;
  mix.connect(context.destination);
  const start=context.currentTime+.034;
  const voices=[];
  function note(pitch,step,length,volume,type){
    const osc=context.createOscillator(),envelope=context.createGain();
    const time=start+step*.25;
    osc.type=type;
    osc.frequency.value=440*2**((pitch-69)/12);
    envelope.gain.setValueAtTime(.0001,time);
    envelope.gain.exponentialRampToValueAtTime(volume,time+.014);
    envelope.gain.exponentialRampToValueAtTime(.0001,time+length);
    osc.connect(envelope).connect(mix);
    osc.start(time);
    osc.stop(time+length+.015);
    voices.push(osc);
  }
  const melody=[
    74,78,81,85,83,0,81,0, 78,0,74,76,78,0,0,0,
    71,74,78,81,79,0,78,0, 76,0,73,0,74,0,0,0
  ];
  melody.forEach((pitch,i)=>{
    if(pitch)note(pitch,i,i===28?1.24:.66,.55,'sine');
  });
  [50,47,43,45].forEach((pitch,i)=>{
    note(pitch,8*i,1.33,.72,'triangle');
    note(i===3?50:pitch+7,8*i+4,1.04,.5,'triangle');
  });
  return ()=>{
    const end=context.currentTime+.062;
    mix.gain.exponentialRampToValueAtTime(.0001,end);
    voices.forEach(voice=>voice.stop(end+.002));
    setTimeout(()=>mix.disconnect(),90);
  };
}
