// 세로로 긴 창에서도 첫 화면에 보이는 시연은 스크롤 후 자동 재생
function reachedPlaybackPosition(rect, headerBottom, viewportHeight) {
  if (window.scrollY < headerBottom) return false;
  const halfHeight = Math.min(rect.height, viewportHeight) / 2;
  const startLine = headerBottom + viewportHeight * .75;
  return rect.top + halfHeight <= startLine && rect.bottom - halfHeight >= headerBottom;
}

export function mountReelPlayback(view, video, motion) {
  let active = false;
  let reveal;
  if (video) {
    reveal = document.createElement("button");
    reveal.type = "button";
    reveal.className = "reel-controls-reveal";
    reveal.hidden = true;
    reveal.setAttribute("aria-label", "영상 재생 및 재생바 표시");
    video.after(reveal);

    // 첫 탭이 기본 영상 조작으로 전달돼 재생이 멈추는 현상 방지
    view.listen(reveal, "click", event => {
      active = true;
      video.controls = true;
      reveal.hidden = true;
      if (event.detail === 0) video.focus({ preventScroll: true });
      if (video.paused) video.play().catch(() => {});
    });
  }

  function setActive(shouldPlay, canReveal = shouldPlay) {
    if (!video) return;
    const next = shouldPlay && !document.hidden;
    if (next !== active) {
      active = next;
      video.controls = false;
      if (!active) video.pause();
      if (video.readyState > 0 && video.currentTime > (active ? .05 : 0)) {
        try { video.currentTime = 0; } catch {}
      }
      if (active && !motion.matches) video.play().catch(() => {});
    }
    const hideButton = !canReveal || document.hidden || video.controls;
    if (reveal.hidden !== hideButton) reveal.hidden = hideButton;
  }

  function updateInline(headerBottom, viewportBottom) {
    if (!video) return;
    const rect = video.getBoundingClientRect();
    const viewportHeight = viewportBottom - headerBottom;
    const visible = viewportHeight > 0 && rect.height > 0 && rect.bottom > headerBottom && rect.top < viewportBottom;
    setActive(visible && (active || reachedPlaybackPosition(rect, headerBottom, viewportHeight)), visible);
  }

  view.onLeave(() => setActive(false));
  return { setActive, updateInline };
}
