// 플레이·전체 구성 앞 구간만 첫 휠 이벤트부터 직접 제어해 컴포지터 관성 충돌(떨림)을 없애고,
// 정지 지점을 지나면 핵심 구현 구간과 위쪽 스크롤은 브라우저 기본 스크롤에 그대로 맡김
export function mountSoftCatch(view, getStops, isEnabled, onSettle, onScroll) {
  const passed = new Set();
  let caught = null;
  let owningGesture = false;
  let lastWheelAt = -Infinity;
  let minAfterCatch = Infinity;
  let sawDecay = false;
  let afterQuiet = false;
  let postQuietDist = 0;
  let currentY = window.scrollY;
  let targetY = currentY;
  let chaseRaf = 0;
  let lastFrameAt = 0;
  let bypassUntil = 0;

  function maxScrollY() {
    const root = document.documentElement;
    return Math.max(0, root.scrollHeight - root.clientHeight);
  }

  function writeY(y) {
    currentY = Math.max(0, Math.min(y, maxScrollY()));
    window.scrollTo({ top: currentY, behavior: "instant" });
    onScroll?.();
  }

  function stopChase() {
    if (chaseRaf) { cancelAnimationFrame(chaseRaf); chaseRaf = 0; }
  }

  function clearCatch() {
    stopChase();
    caught = null;
    owningGesture = false;
    minAfterCatch = Infinity;
    sawDecay = false;
    afterQuiet = false;
    postQuietDist = 0;
    currentY = targetY = window.scrollY;
  }

  function stepChase(now) {
    const dt = Math.min(.05, Math.max(.001, (now - lastFrameAt) / 1000));
    lastFrameAt = now;
    const diff = targetY - currentY;
    if (Math.abs(diff) <= .45) {
      writeY(targetY);
      chaseRaf = 0;
      onSettle?.();
      return;
    }
    // 반동 없는 지수 감속(60Hz·120Hz 동일 속도)
    writeY(currentY + diff * (1 - Math.exp(-22 * dt)));
    chaseRaf = requestAnimationFrame(stepChase);
  }

  function driveTo(nextTarget, smooth) {
    targetY = Math.max(0, Math.min(nextTarget, maxScrollY()));
    if (!smooth && !chaseRaf) {
      writeY(targetY);
      onSettle?.();
      return;
    }
    if (!chaseRaf) {
      currentY = window.scrollY;
      lastFrameAt = performance.now();
      chaseRaf = requestAnimationFrame(stepChase);
    }
  }

  function resetPassedAbove(y) {
    for (const stop of getStops()) {
      if (y < stop.top - 80) passed.delete(stop.id);
    }
  }

  function markBelow(y) {
    clearCatch();
    for (const stop of getStops()) {
      if (y >= stop.top - 2) passed.add(stop.id);
      else passed.delete(stop.id);
    }
  }

  function bypassForNav(targetTop) {
    bypassUntil = performance.now() + 900;
    markBelow(targetTop);
  }

  function nextUnpassed(y) {
    return getStops().find(stop => !passed.has(stop.id) && y < stop.top - 2) || null;
  }

  view.listen(window, "wheel", e => {
    if (!isEnabled() || e.defaultPrevented || e.ctrlKey || e.shiftKey || !e.deltaY ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
        e.target.closest?.("select, textarea, [contenteditable=true]")) return;

    const now = performance.now();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
    const delta = e.deltaY * unit;
    const gap = now - lastWheelAt;
    lastWheelAt = now;

    if (now < bypassUntil) bypassUntil = 0;
    if (gap >= 140) owningGesture = false;

    const baseY = chaseRaf ? targetY : window.scrollY;

    // 위로 스크롤: 새 제스처면 완전 기본 스크롤, 같은 터치 중 방향 반전이면 끊김 없이 이어서 이동
    if (delta < 0) {
      caught = null;
      minAfterCatch = Infinity;
      sawDecay = false;
      afterQuiet = false;
      postQuietDist = 0;
      if (!owningGesture) {
        stopChase();
        currentY = targetY = window.scrollY;
        return;
      }
      if (e.cancelable) e.preventDefault();
      driveTo(baseY + delta, Math.abs(delta) > 45);
      resetPassedAbove(targetY);
      return;
    }

    // 정지 지점에 머무는 동안 같은 관성 꼬리는 흡수하고 새 입력이 오면 해제
    if (caught) {
      const elapsed = now - caught.at;
      if (gap >= 140) {
        afterQuiet = true;
        postQuietDist = 0;
      }
      if (afterQuiet) {
        postQuietDist += delta;
      } else {
        if (delta <= 12) sawDecay = true;
        if (elapsed >= 120) minAfterCatch = Math.min(minAfterCatch, delta);
      }

      const freshAfterPause = afterQuiet && elapsed >= 200 && postQuietDist >= 4;
      const strongRePush = !afterQuiet && elapsed >= 280 && sawDecay && delta >= Math.max(14, minAfterCatch * 2.5);

      if (!freshAfterPause && !strongRePush) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      passed.add(caught.id);
      caught = null;
      minAfterCatch = Infinity;
      sawDecay = false;
      afterQuiet = false;
      postQuietDist = 0;
    }

    resetPassedAbove(baseY);
    const stop = nextUnpassed(baseY);

    // 앞으로 거칠 정지 지점이 없으면(핵심 구현 구간) 기본 스크롤 그대로 사용
    if (!stop && !owningGesture) return;

    if (e.cancelable) e.preventDefault();
    owningGesture = true;

    if (stop && baseY + delta >= stop.top - 2) {
      caught = { id: stop.id, top: stop.top, at: now };
      minAfterCatch = Infinity;
      sawDecay = false;
      afterQuiet = false;
      postQuietDist = 0;
      driveTo(stop.top, Math.abs(stop.top - window.scrollY) > 12);
      return;
    }

    driveTo(baseY + delta, Math.abs(delta) > 45);
  }, { passive: false });

  view.listen(window, "scroll", () => {
    if (chaseRaf || owningGesture || performance.now() < bypassUntil) return;
    currentY = targetY = window.scrollY;
    resetPassedAbove(currentY);
  }, { passive: true });

  view.listen(window, "pointerdown", clearCatch, { passive: true });
  view.listen(window, "touchstart", clearCatch, { passive: true });
  view.listen(window, "keydown", clearCatch, { passive: true });
  view.listen(window, "resize", clearCatch);
  view.listen(window, "blur", clearCatch);

  view.onLeave(stopChase);
  return { bypassForNav, markBelow, isGliding: () => Boolean(chaseRaf) };
}
