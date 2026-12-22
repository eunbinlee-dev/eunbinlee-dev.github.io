// WheelEvent에는 트랙패드에서 손을 뗀 시점이 없어 한 번의 밀기를 독립적으로 추적한다.
export function createWheelGesture() {
  let lastAt = -Infinity;
  let direction = 0;
  let distance = 0;
  let consumed = false;
  let peak = 0;
  let floor = Infinity;
  let lowSamples = 0;
  let renewedSamples = 0;
  let renewedDistance = 0;
  let previous = 0;
  let reverseDistance = 0;
  let reverseSamples = 0;
  let possibleTail = false;

  function begin(sign) {
    direction = sign;
    distance = 0;
    consumed = false;
    peak = 0;
    floor = Infinity;
    lowSamples = 0;
    renewedSamples = 0;
    renewedDistance = 0;
    possibleTail = false;
  }

  // stall: 화면이 마지막으로 멈춘 구간. 멈춘 동안의 입력은 하나로 묶여 오므로 쉰 시간에서 제외
  return function advance(delta, now, stall) {
    const sign = Math.sign(delta);
    if (!sign) return 0;
    const strength = Math.abs(delta);
    const gap = now - lastAt;
    const blocked = stall ? Math.max(0, Math.min(now, stall.to) - Math.max(lastAt, stall.from)) : 0;
    const quiet = gap - blocked >= 150;
    lastAt = now;
    if (quiet || !direction) {
      const lateTail = consumed && sign === direction && gap < 320 && strength <= 8 && strength <= previous;
      begin(sign);
      possibleTail = lateTail;
      reverseDistance = reverseSamples = 0;
    } else if (sign !== direction) {
      reverseDistance += strength;
      reverseSamples++;
      if (strength < 18 && (reverseDistance < 9 || reverseSamples < 2)) return 0;
      begin(sign);
      distance = reverseDistance - strength;
      reverseDistance = reverseSamples = 0;
    } else {
      reverseDistance = reverseSamples = 0;
    }
    // 묶여서 커진 입력도 같은 기준으로 비교하도록 16ms 분량으로 환산
    const pace = strength * 16 / Math.max(8, quiet ? 16 : gap);
    const samples = quiet ? 1 : Math.max(1, Math.round(gap / 16));
    if (consumed) {
      // 처음 힘이 붙는 구간과 이미 줄어든 관성 구분
      if (pace <= Math.min(10, peak * .55)) {
        lowSamples++;
        if (lowSamples >= 2) floor = Math.min(floor, pace);
      } else {
        lowSamples = 0;
      }
      // 작은 값이 반복되는 두 손가락 입력도 단일 튐과 구분해 누적
      if (pace >= Math.max(2, floor * 1.65) && pace >= previous * .84) {
        renewedSamples += samples;
        renewedDistance += (pace - floor) * samples;
      } else {
        renewedSamples = 0;
        renewedDistance = 0;
      }
      if (renewedSamples >= 3 && renewedDistance >= 8) {
        const impulse = renewedDistance;
        begin(sign);
        distance = impulse;
      }
    }
    if (possibleTail && !quiet && pace > previous) possibleTail = false;
    previous = pace;
    peak = Math.max(peak, pace);
    if (consumed) return 0;
    distance += strength;
    if (distance < 8 || possibleTail) return 0;
    consumed = true;
    return direction;
  };
}
