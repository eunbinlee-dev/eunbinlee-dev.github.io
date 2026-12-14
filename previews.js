// 썸네일 전용 장면. 상세 페이지의 원본 미디어와 독립적으로 재생.
const assets = new URL("/assets/", import.meta.url).href;
const playbackStarts = new WeakMap();
let pointerX, pointerY;
document.addEventListener("pointermove", event => {
  if (event.pointerType === "touch") return;
  pointerX = event.clientX;
  pointerY = event.clientY;
}, { capture: true, passive: true });

const scenes = {
  "happy-cat": { clip: "cats", poster: "cat/cat-title.webp", alt: "살짝 위아래로 움직이는 타이틀 아래 나란히 앉은 여덟 고양이가 눈을 깜빡이고 꼬리를 흔들며 말풍선으로 반응하는 장면" },
  odie: { clip: "odie_idle", poster: "previews/odie_wide.webp", alt: "기관차가 가볍게 들썩이며 연기를 내뿜고, 위에서는 용과 매달린 새장이 천천히 흔들리는 오디 오디세이 포스터" },
  centient: { video: "hologram/games/rooftop_sunset.mp4", poster: "hologram/games/rooftop_sunset.jpg", alt: "해 질 무렵 옥상에서 서울 골목을 내려다보는 아이" },
  "burn-my-nest": { clip: "burn_focus", alt: "달 뜬 골목에서 마주 보는 두 인물이 휴대폰 화면 안으로 모인다. 뒤쪽 골목이 흐려지고 화면 안에서 퍼즐, 상자, 손잡이, 술잔 플레이가 이어진다." },
  companion: { clip: "companion_focus", touchAutoplay: false, alt: "Note Rush의 가로 원화가 미호의 세로 원화로 이어지고 두 휴대폰에서 캐릭터 홈, 커뮤니티, 영상 통화가 Note Rush와 On the Run 플레이 사이에 번갈아 나타난다." },
  polpoland: { alt: "팀장AI가 쇼츠AI, 인스타AI, 리서치AI, 그림AI에게 업무를 배정한다. 팀원들의 회신에 이어 작업 보드와 채널 리서치 노트가 나타난다." },
  "shorts-pipeline": { alt: "유튜브 로고 아래 편집 타임라인이 움직이고 쇼츠 장면에 자막이 합성되는 예시" },
  "order-options": { alt: "모니터 안에서 확보가 비교표가 주문 목록으로 바뀌고, 선택한 두 주문에 송장이 등록되는 시안" }
};

function picture(path, className = "") {
  return `<img class="${className}" src="${assets}${path}" alt="" loading="lazy" decoding="async" draggable="false">`;
}

function clip(src, poster) {
  return `<video class="preview-clip" data-src="${assets}${src}" muted playsinline loop preload="none" tabindex="-1"></video>
    ${picture(poster, "clip-poster")}`;
}

function monitor(content, style) {
  return `<div class="monitor ${style}"><div class="monitor-foot"></div><div class="monitor-neck"></div>
    <div class="monitor-shell"><div class="monitor-display">${content}</div></div></div>`;
}

function board() {
  const columns = [
    ["할 일", "다음 주 주제", "캡션 초안"],
    ["진행 중", "", "장면 편집"],
    ["완료", "", "게시 예약"]
  ];
  const members = [
    { name: "쇼츠AI", icon: "automation/team_shorts.webp" },
    { name: "인스타AI", icon: "automation/team_insta.webp" },
    { name: "리서치AI", icon: "automation/team_research.webp" },
    { name: "그림AI", icon: "automation/team_art.png" }
  ];
  const routes = members.map((_, index) => {
    const x = (index + .5) * 100 / members.length;
    return `M50 0 V50 H${x} V100`;
  });
  return `<div class="board-ui">
    <div class="board-nav"><b><img src="${new URL("polpoland/app_icon.svg", import.meta.url).href}" alt="">polpoLAND</b>
      <div class="board-tabs"><span>작업</span><span>AI 팀</span><span>리서치</span></div>
    </div>
    <div class="board-pages">
      <div class="board-page team-page"><strong>AI 팀</strong>
        <div class="team-chart">
          <div class="team-lead">${picture("automation/team_lead.webp")}<b>팀장AI</b></div>
          <svg class="team-routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            ${routes.map(route => `<path d="${route}"/>`).join("")}
            ${routes.map(route => `<path class="team-pulse" pathLength="1" d="${route}"/>`).join("")}
          </svg>
          <div class="team-members">${members.map(({name, icon}) => `<div class="team-member">${picture(icon)}<b>${name}</b></div>`).join("")}</div>
        </div>
      </div>
      <div class="board-page task-page"><strong>작업 보드</strong><div class="board-columns">
        ${columns.map(([title, a, b]) => `<div class="board-column"><b>${title}</b><div class="board-space">${a ? `<i>${a}</i>` : ""}</div><i>${b}</i></div>`).join("")}
        <div class="moving-task"><small>리서치</small>채널 반응 정리</div>
      </div></div>
      <div class="board-page research-page"><strong>리서치 노트</strong>
        <div class="research-sheet"><div class="research-sources"><b>확인한 지표</b><span>쇼츠 조회 수</span><span>릴스 저장 수</span></div>
          <div class="research-finding"><b>채널 동향</b><div class="research-bars">${[30,46,39,61,73,92].map(h => `<i style="height:${h}%"></i>`).join("")}</div><span>짧은 영상 반응 추이</span></div>
        </div>
      </div>
    </div></div>`;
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
  const sheets = [
    { tab: "발주 비교", label: "현재 확보가", value: "71,800", unit: "원", ref: "TR-2401", heading: "판매처 비교",
      cols: ["쇼핑몰", "확보가", "판정"], rows: [["스토어 A", "71,800", "확보"], ["스토어 B", "74,500", "후보"], ["스토어 C", "76,200", "후보"]] },
    { tab: "주문 관리", label: "선택 주문", value: "02", unit: "건", ref: "SO-01081 외 1건", heading: "출고 지시",
      cols: ["주문번호", "판매처", "상태"], rows: [["SO-01081", "판매몰 A", "선택"], ["SO-01082", "판매몰 B", "선택"], ["SO-01083", "판매몰 C", "대기"]] },
    { tab: "출고 관리", label: "출고 완료", value: "02", unit: "건", ref: "TRK-4011 외 1건", heading: "출고 현황",
      cols: ["주문번호", "송장", "상태"], rows: [["SO-01081", "등록", "출고 완료"], ["SO-01082", "등록", "출고 완료"], ["SO-01083", "—", "대기"]] }
  ];
  const panel = (s, i) => `<div class="order-sheet order-sheet-${i}">
    <div class="order-ticket"><span>${s.label}</span><strong>${s.value}<small>${s.unit}</small></strong>
      <small class="order-ref">${s.ref}</small></div>
    <div class="order-ledger"><strong>${s.heading}</strong><div class="order-fields">${s.cols.map(c => `<span>${c}</span>`).join("")}</div>
      ${s.rows.map((r, n) => `<div class="order-line"><b>${r[0]}</b><span>${r[1]}</span><span class="${n < (i ? 2 : 1) ? "marked" : ""}">${r[2]}</span></div>`).join("")}</div>
  </div>`;
  return `<div class="order-ui"><div class="order-menu">${sheets.map(s => `<span>${s.tab}</span>`).join("")}<i></i></div>
    <div class="order-sheets">${sheets.map(panel).join("")}</div></div>`;
}

function artwork(id, scene) {
  if (scene.video) return clip(scene.video, scene.poster);
  if (scene.clip) return clip(`previews/${scene.clip}.mp4`, scene.poster || `previews/${scene.clip}.webp`);
  if (scene.poster) return picture(scene.poster, "work-poster");
  switch (id) {
    case "polpoland": return monitor(board(), "board-monitor");
    case "shorts-pipeline": return monitor(shorts(), "shorts-monitor");
    case "order-options": return monitor(orders(), "order-monitor");
    default: return "";
  }
}

export function previewPoster(project) {
  const scene = scenes[project.id];
  return scene?.poster || (scene?.clip ? `previews/${scene.clip}.webp` : project.thumb);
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
  const video = stage.querySelector("video");
  video?.addEventListener("playing", () => {
    if (!video.paused) video.classList.add("is-playing");
  });
  media.addEventListener("animationstart", () => syncPreviewAnimations(media));
  media.append(stage);
  return media;
}

// 같은 장면의 CSS 애니메이션은 하나의 시작 시각을 공유
function syncPreviewAnimations(media) {
  const start = playbackStarts.get(media);
  if (start == null) return;
  for (const animation of media.getAnimations({ subtree: true })) {
    if (animation.animationName && animation.startTime !== start) animation.startTime = start;
  }
}

export function playPreview(media) {
  if (!playbackStarts.has(media)) playbackStarts.set(media, document.timeline.currentTime ?? performance.now());
  media.classList.add("is-previewing");
  syncPreviewAnimations(media);
  const video = media.querySelector("video");
  if (!video) return;
  if (!video.src) {
    video.preload = "auto";
    video.src = video.dataset.src;
  }
  if (video.paused) video.play().catch(() => {}); // 자동 재생 제한 시 표지 유지
}

export function resetPreview(media) {
  playbackStarts.delete(media);
  media.classList.remove("is-previewing");
  const video = media.querySelector("video");
  if (!video) return;
  video.pause();
  video.classList.remove("is-playing");
  if (video.readyState && video.currentTime) video.currentTime = 0;
}

// 터치에서는 화면 중앙에 가장 가까운 카드 한 장, 포인터와 키보드에서는 선택한 카드 한 장만 재생.
export function enablePreviews(cards, view, returnedMedia) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const touch = matchMedia("(hover: none)");
  const visible = new Set();
  let pointed = null;
  let focused = null;
  let active = null;
  let pending = false;
  let opening = null;
  let held = returnedMedia?.closest(".work-item");
  let settled = !held;

  view.selectPreview = card => { opening = card; update(); };
  // 복귀 직후 브라우저가 합성하는 hover 이벤트로 첫 장면이 풀리지 않도록 실제 포인터 위치 확인
  function releaseOutside() {
    if (!settled || !held || touch.matches || held === document.activeElement) return;
    const box = held.getBoundingClientRect();
    if (!(pointerX >= box.left && pointerX < box.right && pointerY >= box.top && pointerY < box.bottom)) held = null;
  }
  view.settlePreview = () => {
    settled = true;
    releaseOutside();
  };
  if (held) view.listen(document, "pointermove", releaseOutside, { passive: true });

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

  function update() {
    pending = false;
    if (view.signal.aborted) return;
    const candidate = opening || focused || (touch.matches ? closest() : pointed);
    const eligible = opening || (candidate !== held && visible.has(candidate));
    const next = !document.hidden && !reduced.matches && eligible ? candidate : null;
    if (next === active) return;
    if (active) resetPreview(active.querySelector(".work-media"));
    active = next;
    if (active) playPreview(active.querySelector(".work-media"));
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
    observer.observe(card);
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
    card.addEventListener("pointerleave", () => {
      if (pointed === card) pointed = null;
      update();
    });
    card.addEventListener("focus", () => { focused = card.matches(":focus-visible") ? card : null; update(); });
    card.addEventListener("blur", () => {
      if (settled && held === card) held = null;
      focused = null;
      update();
    });
  }
  view.listen(window, "scroll", () => {
    if (!touch.matches) return;
    if (settled && held && closest() !== held) held = null;
    schedule();
  }, { passive: true });
  view.listen(window, "resize", schedule);
  view.listen(document, "visibilitychange", update);
  for (const query of [reduced, touch]) view.listen(query, "change", update);
  view.onLeave(() => observer.disconnect());
}
