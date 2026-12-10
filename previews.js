// 썸네일 전용 장면. 상세 페이지의 원본 미디어와 독립적으로 재생.
const assets = "/assets/";

const scenes = {
  "happy-cat": { clip: "cats", poster: "cat/cat-title.webp", alt: "살짝 위아래로 움직이는 타이틀 아래 나란히 앉은 여덟 고양이가 눈을 깜빡이고 꼬리를 흔들며 말풍선으로 반응하는 장면" },
  odie: { clip: "odie_idle", poster: "previews/odie_wide.webp", alt: "기관차가 가볍게 들썩이며 연기를 내뿜고, 위에서는 용과 매달린 새장이 천천히 흔들리는 오디 오디세이 포스터" },
  centient: { clip: "rooftop", alt: "카메라가 옥상을 돌며 보여 주는 서울 골목" },
  "burn-my-nest": { clip: "burn_focus", alt: "달 뜬 골목에서 마주 보는 두 인물이 휴대폰 화면 안으로 모인다. 뒤쪽 골목이 흐려지고 화면 안에서 퍼즐, 상자, 손잡이, 술잔 플레이가 이어진다." },
  companion: { clip: "companion_focus", touchAutoplay: false, alt: "Note Rush의 가로 원화가 미호의 세로 원화로 이어지고 두 휴대폰에서 캐릭터 홈, 커뮤니티, 영상 통화가 Note Rush와 On the Run 플레이 사이에 번갈아 나타난다." },
  polpoland: { alt: "모니터의 polpoLAND 팀 보드에서 작업 카드가 진행 중으로 옮겨지는 예시" },
  "shorts-pipeline": { alt: "유튜브 로고 아래 편집 타임라인이 움직이고 쇼츠 장면에 자막이 합성되는 예시" },
  "order-options": { alt: "발주 옵션, 판매처별 가격과 재고를 대조해 매입 후보를 고르는 예시" }
};

function picture(path, className = "") {
  return `<img class="${className}" src="${assets}${path}" alt="" loading="lazy" decoding="async" draggable="false">`;
}

function clip(name, poster = `previews/${name}.webp`) {
  const src = `${assets}previews/${name}`;
  return `<video class="preview-clip" data-src="${src}.mp4" muted playsinline loop preload="none" tabindex="-1"></video>
    ${picture(poster, "clip-poster")}`;
}

function monitor(content, style) {
  return `<div class="monitor ${style}"><div class="monitor-foot"></div><div class="monitor-neck"></div>
    <div class="monitor-shell"><div class="monitor-display">${content}</div></div></div>`;
}

function board() {
  const columns = [
    ["할 일", "효과음 넣기", "튜토리얼 동선"],
    ["진행 중", "", "플레이테스트"],
    ["완료", "첫 장면 완성", "기획서 정리"]
  ];
  return `<div class="board-ui">
    <div class="board-nav"><b><img src="polpoland/app_icon.svg" alt="">polpoLAND</b><span>대시보드</span><strong>작업</strong><span>AI 팀</span><span>리서치</span></div>
    <div class="board-main"><strong>작업 보드</strong><div class="board-columns">
    ${columns.map(([title, a, b]) => `<div class="board-column"><b>${title}</b><div class="board-space">${a ? `<i>${a}</i>` : ""}</div><i>${b}</i></div>`).join("")}
    <div class="moving-task"><small>게임 제작</small>장면 그림 생성</div>
    </div></div></div>`;
}

function shorts() {
  const art = "automation/shorts-art.webp";
  return `<div class="shorts-ui">
    <div class="shorts-cut">${picture(art)}${picture("automation/shorts-cover.webp","shorts-output")}</div>
    <div class="shorts-edit">${picture("automation/youtube_icon.svg", "edit-youtube-logo")}<div class="edit-ruler"></div>
      <div class="filmstrip">${[1,2,3,4].map(() => picture(art)).join("")}</div>
      <div class="subtitle-track">이미 탔는데 왜 더 뜨겁게 할까?</div><div class="sound-track"></div><div class="playhead"></div>
    </div></div>`;
}

function orders() {
  return `<div class="order-ui"><div class="order-header"><b>발주 옵션 비교</b><span>DEMO-101</span></div>
    <div class="order-query"><strong>블랙 <i>/</i> 260</strong><span>요청 옵션</span><em class="order-result"><i>재고 대조 중</i><i>매입 후보 확인</i></em></div>
    <div class="offer-table"><div><b>판매처</b><b>매입가</b><b>옵션 재고</b></div>
      <div class="first-offer"><span>판매처 A</span><strong>89,000원</strong><span>구매 가능</span></div>
      <div class="chosen-offer"><span>판매처 B</span><strong>83,500원</strong><span>구매 가능</span></div>
      <div class="sold-out"><span>판매처 C</span><strong>81,000원</strong><span>품절</span></div>
    </div></div>`;
}

function artwork(id, scene) {
  if (scene.clip) return clip(scene.clip, scene.poster);
  if (scene.poster) return picture(scene.poster, "work-poster");
  switch (id) {
    case "polpoland": return monitor(board(), "board-monitor");
    case "shorts-pipeline": return monitor(shorts(), "shorts-monitor");
    case "order-options": return monitor(orders(), "order-monitor");
    default: return "";
  }
}

export function makePreview(project) {
  const scene = scenes[project.id];
  const media = document.createElement("div");
  media.className = "work-media";
  media.setAttribute("role", "img");
  media.setAttribute("aria-label", scene?.alt || project.alt);
  const stage = document.createElement("div");
  stage.className = "preview-stage";
  stage.setAttribute("aria-hidden", "true");
  stage.innerHTML = scene ? artwork(project.id, scene) : picture(project.thumb);
  media.append(stage);
  return media;
}

// 터치에서는 화면 중앙에 가장 가까운 카드 한 장, 포인터와 키보드에서는 선택한 카드 한 장만 재생.
export function enablePreviews(cards) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const touch = matchMedia("(hover: none)");
  const visible = new Set();
  let pointed = null;
  let focused = null;
  let active = null;
  let pending = false;

  function closest() {
    let best = null;
    let distance = Infinity;
    for (const card of visible) {
      const rect = card.querySelector(".work-media").getBoundingClientRect();
      const offset = Math.abs((rect.top + rect.bottom - innerHeight) / 2);
      if (offset < distance && rect.bottom > innerHeight * .25 && rect.top < innerHeight * .75) {
        distance = offset;
        best = card;
      }
    }
    return scenes[best?.dataset.id]?.touchAutoplay === false ? null : best;
  }

  function startVideo(video) {
    if (!video.src) {
      video.preload = "auto";
      video.src = video.dataset.src;
    }
    video.play().catch(() => {}); // 자동 재생 제한 시 표지 유지
  }

  function update() {
    pending = false;
    const candidate = focused || (touch.matches ? closest() : pointed);
    const next = !document.hidden && !reduced.matches && visible.has(candidate) ? candidate : null;
    if (next === active) return;
    if (active) {
      active.classList.remove("is-previewing");
      for (const video of active.querySelectorAll("video")) {
        video.pause();
        video.classList.remove("is-playing");
        if (video.readyState) video.currentTime = 0;
      }
    }
    active = next;
    if (!active) return;
    active.classList.add("is-previewing");
    active.querySelectorAll("video").forEach(startVideo);
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = entry.target.closest(".work-item");
      if (entry.isIntersecting) visible.add(card);
      else visible.delete(card);
    }
    schedule();
  });

  for (const card of cards) {
    observer.observe(card.querySelector(".work-media"));
    for (const video of card.querySelectorAll("video")) {
      video.addEventListener("playing", () => {
        if (active !== card || video.paused) return;
        video.classList.add("is-playing");
      });
    }
    card.addEventListener("pointerenter", event => {
      if (event.pointerType !== "touch") pointed = card;
      update();
    });
    // Tab으로 스크롤될 때 정지한 포인터가 다른 카드를 통과해도 포커스 유지
    card.addEventListener("pointermove", event => {
      if (focused && event.pointerType !== "touch" && (event.movementX || event.movementY)) {
        focused = null;
        update();
      }
    });
    card.addEventListener("pointerleave", () => { if (pointed === card) pointed = null; update(); });
    card.addEventListener("focus", () => { focused = card.matches(":focus-visible") ? card : null; update(); });
    card.addEventListener("blur", () => { focused = null; update(); });
  }
  window.addEventListener("scroll", () => { if (touch.matches) schedule(); }, { passive: true });
  window.addEventListener("resize", schedule);
  document.addEventListener("visibilitychange", update);
  for (const query of [reduced, touch]) query.addEventListener("change", update);
}
