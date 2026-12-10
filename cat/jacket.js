import { mountSoftCatch } from "../detail/soft_catch.js?v=2be98d34fc4d67c4";
import { mountCatArchitecture, unmountCatArchitecture } from "./architecture.js?v=2be98d34fc4d67c4";
import { applyFigureProgress } from "./figures.js?v=2be98d34fc4d67c4";
import { applyDeepFigureExtras, createStoryFigures } from "./jacket_figures.js?v=2be98d34fc4d67c4";
import { nodes } from "./map_content.js?v=2be98d34fc4d67c4";
import { mountMapGlassStyle } from "./map_styles.js?v=2be98d34fc4d67c4";

export function mount(view) {
  const host = document.querySelector("#cat-arch");
  const sheet = host.closest(".cat-preview");
  const bar = sheet.querySelector(".sheet-bar");
  const nav = [...bar.querySelectorAll("nav a")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 1080px) and (min-height: 580px)");
  const mapWide = matchMedia("(min-width: 1080px)");
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const element = (tag, className) => Object.assign(document.createElement(tag), { className });

  mountCatArchitecture(host);
  view.onLeave(unmountCatArchitecture);
  const article = host.querySelector(".hc-article");
  const overview = article.querySelector(".hc-overview");
  const intro = overview.querySelector(".hc-ov-head");
  // 타이틀 위 장식용 키커 제거 후 플로팅 글래스 4카드 벤토 레이아웃 구성
  intro.querySelector(".hc-ov-intro .hc-kicker")?.remove();
  const titleEl = intro.querySelector("#hc-title");
  const summaryOrig = intro.querySelector(".hc-summary");
  const stackNames = ["Unity 2D", "C#", "URP 2D Shader", "Easy Save 3", "Unity Ads", "Aseprite"];
  const appIconHtml = `<img class="hc-title-icon" src="/assets/cat/cat-app-icon.png" width="52" height="52" alt="" aria-hidden="true">`;
  const summaryHtml = summaryOrig ? summaryOrig.textContent.trim() : "";

  intro.innerHTML = `
    <div class="hc-c-bento">
      <div class="hc-c-card hc-c-title-card">
        <div class="hc-title-lockup">
          ${appIconHtml}
          <h2 id="hc-title">${titleEl ? titleEl.textContent.trim() : "우리집 행복한 고양이"}</h2>
        </div>
        <p class="hc-summary">${summaryHtml}</p>
      </div>
      <div class="hc-c-card hc-c-media-card" aria-hidden="true">
        <div class="hc-c-media-slot"></div>
      </div>
      <div class="hc-c-subrow">
        <div class="hc-c-card hc-c-info-card">
          <dl class="hc-facts">
            <div><dt>기간</dt><dd>2022.12 ～ 2025.01</dd></div>
            <div><dt>출시</dt><dd>Google Play · App Store</dd></div>
            <div><dt>역할</dt><dd>기획 · 개발 · 아트 · 사운드 단독</dd></div>
          </dl>
        </div>
        <div class="hc-c-card hc-c-stack-card">
          <div class="hc-c-card-label">기술 스택</div>
          <div class="hc-tech-chips hc-c-stack-grid">
            ${stackNames.map(label => `<span class="hc-c-stack-item"><i aria-hidden="true"></i>${label}</span>`).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
  const bentoMediaSlot = intro.querySelector(".hc-c-media-slot");

  const mapBand = article.querySelector(".hc-map-section");
  const essay = article.querySelector(".hc-essay");
  const chapters = [...essay.querySelectorAll(".hc-story")];
  const PLAY_MEDIA = {
    poster: "/assets/cat/cat_play_poster.webp",
    video: "/assets/cat/cat_play_original.mp4"
  };

  const run = element("div", "reel-run");
  run.id = "play";
  run.innerHTML = `<div class="reel-stage">
    <div class="reel-origin" aria-hidden="true"></div>
    <div class="reel-gate">
      <div class="reel-backdrop" aria-hidden="true">
        <canvas class="reel-ambient" width="96" height="54" aria-hidden="true"></canvas>
      </div>
      <figure class="reel-frame">
        <div class="reel-media">
          <div class="reel-card">
            <div class="reel-face reel-face-front">
              <img class="reel-cover" src="/assets/cat/cat-title.webp" width="1024" height="500" alt="우리집 행복한 고양이 스토어 표지">
            </div>
            <div class="reel-face reel-face-back">
              <video class="reel-play" muted loop playsinline preload="auto" poster="${PLAY_MEDIA.poster}" src="${PLAY_MEDIA.video}" aria-label="우리집 행복한 고양이 플레이 영상"></video>
            </div>
          </div>
          <canvas class="reel-pixels" aria-hidden="true"></canvas>
        </div>
      </figure>
    </div>
  </div>`;
  overview.querySelector(".hc-cinema-wrap").replaceWith(run);
  const stage = run.querySelector(".reel-stage");
  const backdrop = run.querySelector(".reel-backdrop");
  const ambientCanvas = run.querySelector(".reel-ambient");
  const media = run.querySelector(".reel-media");
  const cardEl = run.querySelector(".reel-card");
  const frontFace = run.querySelector(".reel-face-front");
  const backFace = run.querySelector(".reel-face-back");
  const coverImg = run.querySelector(".reel-cover");
  const playVideo = run.querySelector(".reel-play");
  const pixelCanvas = run.querySelector(".reel-pixels");
  const origin = run.querySelector(".reel-origin");

  const map = mapBand.querySelector(".hc-map");
  const mapSvg = map.querySelector(".iso-svg");
  const mapHead = mapBand.querySelector(".hc-stage-head");
  const mapHint = mapHead.querySelector(".hc-map-hint");
  const mapCard = map.querySelector(".iso-card");
  const nodeById = new Map(nodes.map(node => [node.id, node]));
  const viewBox = mapSvg.viewBox.baseVal;
  map.style.setProperty("--map-aspect", viewBox.width / viewBox.height);
  const zones = new Map(nodes.map(node => [node.id, node.plate]));
  const zoneCount = new Map();
  for (const block of map.querySelectorAll("[data-node]")) {
    const zone = zones.get(block.dataset.node);
    block.dataset.assembly = zone;
    const idx = zoneCount.get(zone) || 0;
    zoneCount.set(zone, idx + 1);
    if (zone !== "control") block.style.setProperty("--stagger", `${idx * 28}ms`);
  }
  for (const floor of map.querySelectorAll("[data-section]")) floor.dataset.assembly = floor.dataset.section;
  const sectionIds = ["scenes", "rules", "records", "ext"];
  [...map.querySelectorAll(".section-name")].forEach((el, i) => {
    if (sectionIds[i]) el.dataset.assembly = sectionIds[i];
  });
  const trunkDelays = {
    "t-open": "360ms", "t-boot": "470ms", "t-restore": "580ms", "t-ext": "690ms",
    "t-act": "520ms", "t-write": "640ms", "t-read": "710ms", "t-mark": "760ms", "t-save": "820ms"
  };
  for (const trunk of map.querySelectorAll(".trunk")) {
    trunk.setAttribute("pathLength", "1");
    trunk.style.setProperty("--td", trunkDelays[trunk.dataset.trunk] || "560ms");
  }
  mountMapGlassStyle(sheet, map, mapSvg);

  function clearMapSelection() {
    if (mapSvg.contains(document.activeElement)) document.activeElement.blur();
    if (mapSvg.classList.contains("has-lit") || (mapCard && !mapCard.hidden)) {
      mapSvg.dispatchEvent(new PointerEvent("pointerleave"));
      mapSvg.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }
  }

  // 설명 카드를 1080px 이상에서는 왼쪽 고정 칼럼에, 중간 폭(760~1079px)에서는 지도 바로 아래에 배치해 여백 쏠림과 지도 흔들림 해소
  let cardSlot = null;
  function placeMapCardSlot() {
    if (!cardSlot) return;
    if (mapWide.matches) {
      if (cardSlot.parentElement !== mapHead) mapHead.insertBefore(cardSlot, mapHint);
    } else if (cardSlot.parentElement !== mapBand || cardSlot.previousElementSibling !== map) {
      map.after(cardSlot);
    }
  }
  if (mapHint) mapHint.textContent = "블록을 누르면 역할과 연결을 확인합니다";
  if (mapCard) {
    cardSlot = element("div", "map-card-slot");
    cardSlot.append(mapCard);
    placeMapCardSlot();

    let enhancingCard = false;
    const enhanceMapCard = () => {
      if (enhancingCard || mapCard.hidden) return;
      const h3 = mapCard.querySelector(":scope > h3");
      if (!h3) return;
      enhancingCard = true;
      // 전체 구성 카드에서는 스크린샷 이미지 대신 역할·연결 설명에 집중
      mapCard.querySelector(".iso-shot")?.remove();
      const head = element("div", "iso-card-head");
      const titleWrap = element("div", "");
      titleWrap.append(h3);
      const activeNode = mapSvg.querySelector('[data-node][aria-pressed="true"]');
      const meta = activeNode ? nodeById.get(activeNode.dataset.node) : null;
      const subText = meta?.code || (meta?.places && meta.places !== meta.label ? meta.places : "");
      if (subText) {
        const sub = element("div", "iso-card-sub");
        sub.textContent = subText;
        titleWrap.append(sub);
      }
      const textEl = mapCard.querySelector(".iso-card-text");
      if (textEl && meta?.text) textEl.textContent = meta.text;
      const closeBtn = element("button", "iso-card-close");
      closeBtn.type = "button";
      closeBtn.setAttribute("aria-label", "설명 닫기");
      closeBtn.textContent = "×";
      closeBtn.addEventListener("click", clearMapSelection);
      head.append(titleWrap, closeBtn);
      mapCard.prepend(head);
      enhancingCard = false;
    };
    view.observe(enhanceMapCard).observe(mapCard, { childList: true });
  }
  const mapDetails = element("details", "map-index");
  mapDetails.innerHTML = '<summary>블록별 역할</summary><label>블록 선택 <select></select></label><div class="map-index-sub"></div><p></p>';
  const blockList = mapDetails.querySelector("select");
  for (const node of nodes) blockList.add(new Option(node.label, node.id));
  function describeBlock() {
    const meta = nodes.find(node => node.id === blockList.value);
    const sub = meta.code || (meta.places && meta.places !== meta.label ? meta.places : "");
    mapDetails.querySelector(".map-index-sub").textContent = sub;
    mapDetails.querySelector("p").textContent = meta.text;
  }
  blockList.addEventListener("change", describeBlock);
  describeBlock();
  mapBand.append(mapDetails);

  const figureDurations = {
    palette: 1350,
    ai: 1650,
    batch: 1150, offline: 1150,
    reward: 1300, adapter: 1200
  };
  // 시니어·실무 기준에 맞춰 원리·예외 대응·실제 심사 변동까지 드러나는 핵심 구현 본문
  const chapterCopy = {
    palette: [
      '품종·의상 조합마다 스프라이트를 따로 만들면 리소스가 곱셈으로 늘어나고, 품종별 머티리얼을 복제하면 배칭이 깨집니다. 회색 명암 원본 한 장에 모든 품종 색상을 행 단위로 담은 2D 팔레트 LUT 텍스처를 공유하고, <code class="hc-code">SpriteRenderer</code> 정점 색 채널로 행 인덱스만 넘겨 <code class="hc-code">URP 2D Shader</code>에서 단일 머티리얼로 품종 외형을 치환했습니다.',
      '의상 레이어는 본체 <code class="hc-code">Animator</code>의 정규화 시간(<code class="hc-code">normalizedTime</code>)과 Aseprite 태그 클립을 공유해 동작 어긋남을 막았고, 캐릭터·의상·UI 시트를 <code class="hc-code">SpriteAtlas</code>로 묶어 여러 마리가 한 방에 모여도 드로우콜이 늘어나지 않게 유지했습니다.'
    ],
    ai: [
      '상태 머신(<code class="hc-code">FSM</code>)은 치료·긴급 허기처럼 우선순위가 높은 상태를 일반 놀이보다 먼저 선점합니다. 여러 마리가 같은 가구에 몰리지 않도록 이동 전 예약 테이블에서 빈 자리를 선잠금하고, 이동 중 가구 재배치·방 이탈이 일어나면 취소 콜백으로 잠금을 즉시 회수해 점유 고착을 막았습니다.',
      '모든 가구가 점유 중이면 대기 상태로 전환하고, 품종·가구·증상·입양 조건은 <code class="hc-code">ScriptableObject</code> 기준표로 분리해 새 콘텐츠를 추가해도 행동 코드를 고치지 않게 설계했습니다.'
    ],
    save: [
      '사료·물·호감도가 바뀔 때마다 디스크에 쓰면 저사양 기기에서 프레임 끊김이 생깁니다. 일반 변화는 더티 플래그(<code class="hc-code">isDirty</code>)로 모아 <code class="hc-code">1.0s</code> 주기로 한 번만 직렬화하되, 입양·보상 지급이나 앱 백그라운드 전환(<code class="hc-code">OnApplicationPause</code>) 시에는 남은 변경분을 즉시 기록해 마지막 1초 유실을 막았습니다.',
      '앱 재실행 시 마지막 저장 시각과의 차이로 비운 시간만큼 포만감·수분을 일괄 정산합니다. 기기 시각이 과거로 돌아간 시간 역행(<code class="hc-code">&lt; 0h</code>)은 정산을 보류하고, 장기간 미접속으로 수치가 음수로 내려가지 않도록 하한 클램프를 적용했습니다.'
    ],
    reward: [
      '서버가 없는 클라이언트 게임에서는 광고 완료 직후 앱이 강제 종료되면 보상이 유실되기 쉽습니다. SDK 콜백 즉시 고유 ID(<code class="hc-code">rewardId</code>)를 로컬 <code class="hc-code">pending_rewards</code> 큐에 선저장하고, 재화 반영과 큐 제거를 하나의 저장 단위로 묶어 크래시 복구 시 누락과 중복 지급을 함께 막았습니다.',
      '광고·로그인·업데이트·결제 SDK는 공통 어댑터 인터페이스 뒤에 격리했습니다. Google Play 심사 중 광고 정책·연령 분기 수정이나 출시본 인앱 결제(<code class="hc-code">Unity IAP</code>) 비활성화 전환에도 화면·진행 코드를 건드리지 않고 어댑터 계층에서만 대응했습니다.'
    ]
  };

  // 핵심 구현 구간: 상단 탭 강조와 흰 배경 전환으로 구분하고 1장부터 동일한 1화면 레이아웃으로 시작
  essay.setAttribute("role", "region");
  essay.setAttribute("aria-label", "핵심 구현");

  const copyFirstStories = new Set(["save", "reward"]);
  const noteFigures = chapters.flatMap(ch => {
    const column = ch.querySelector(".hc-story-pin");
    const copy = ch.querySelector(".hc-story-copy");
    const title = copy.querySelector("h3");
    const paragraphs = [...copy.querySelectorAll("p:not(.hc-kicker)")];
    const upgraded = chapterCopy[ch.dataset.story];
    if (upgraded) paragraphs.forEach((p, i) => { if (upgraded[i]) p.innerHTML = upgraded[i]; });
    const drawings = createStoryFigures(ch.dataset.story) || [...ch.querySelectorAll(".sw-fig")];
    const copyFirst = drawings.length > 1 && copyFirstStories.has(ch.dataset.story);
    if (drawings.length > 1) ch.classList.add("is-dual");
    if (copyFirst) ch.classList.add("is-copy-first");
    column.replaceChildren(title);

    // 각 장 성격에 따라 단일 통합 도식, 도식→글, 글→도식 순서를 선택해 배치
    if (drawings.length === 1) column.append(paragraphs.shift());
    let examples = column;
    if (drawings.length > 1) {
      examples = element("div", "save-examples");
      column.append(examples);
    }
    return drawings.map((figure, index) => {
      const explanation = paragraphs[index];
      explanation.id = figure.dataset.fig + "-description";
      figure.setAttribute("aria-describedby", explanation.id);
      if (examples === column) {
        column.append(figure, explanation);
      } else {
        const example = element("div", "save-example");
        if (copyFirst) example.append(explanation, figure);
        else example.append(figure, explanation);
        examples.append(example);
      }
      return {
        figure,
        progress: -1,
        duration: figureDurations[figure.dataset.fig] || 1250,
        state: "idle",
        startAt: 0
      };
    });
  });

  // 소개 요약은 문장 단위로 균형 있게 줄바꿈하고, 중점 나열 구문은 넓은 화면에서 한 줄 유지
  const summaryEl = overview.querySelector(".hc-summary");
  if (summaryEl) {
    const parts = summaryEl.textContent.trim().split(/(?<=\.)\s+/);
    summaryEl.replaceChildren();
    parts.forEach((part, idx) => {
      if (idx > 0) summaryEl.append(" ");
      const span = element("span", "hc-sent");
      const listMatch = part.match(/기획·.+?출시까지/);
      if (listMatch) {
        const i = listMatch.index;
        if (i > 0) span.append(part.slice(0, i));
        const keep = element("span", "hc-keep-wide");
        keep.textContent = listMatch[0];
        span.append(keep);
        if (i + listMatch[0].length < part.length) span.append(part.slice(i + listMatch[0].length));
      } else {
        span.textContent = part;
      }
      summaryEl.append(span);
    });
  }

  // 괄호 영문 코드가 괄호 앞에서 끊기지 않게 묶음
  for (const p of article.querySelectorAll(".hc-story p")) {
    for (const code of [...p.querySelectorAll("code")]) {
      const prev = code.previousSibling;
      const next = code.nextSibling;
      if (prev?.nodeType !== Node.TEXT_NODE || next?.nodeType !== Node.TEXT_NODE) continue;
      const mPrev = prev.nodeValue.match(/(정규화 시간|상태 머신|더티 플래그|백그라운드 전환|시간 역행|고유 ID|인앱 결제)\($/u);
      const mNext = next.nodeValue.match(/^\)([가-힣]*)/u);
      if (!mPrev || !mNext) continue;
      prev.nodeValue = prev.nodeValue.slice(0, mPrev.index);
      const wrap = element("span", "hc-nowrap");
      wrap.append(`${mPrev[1]}(`, code, `)${mNext[1]}`);
      next.nodeValue = next.nodeValue.slice(mNext[0].length);
      p.insertBefore(wrap, next);
    }
  }

  // 짧은 수식어·단위·어절 쌍이 어색하게 끊기지 않도록 비분리 공백 적용
  const keepPairs = [
    "치료한 뒤", "새 가족을 찾아 주는", "모바일 육성 게임입니다.", "클라이언트 구조", "픽셀 아트", "스토어 출시까지",
    "전 과정을", "단독 설계했습니다.", "단독 진행",
    "놓인 집에서", "고양이의 하루가", "역할과 연결을",
    "데이터 기반", "2D 캐릭터·외형", "따로 만들면", "곱셈으로 늘어나고,", "배칭이 깨집니다.",
    "회색 명암 원본", "한 장에", "모든 품종 색상을", "행 단위로", "2D 팔레트 LUT", "LUT 텍스처를",
    "정점 색 채널로", "행 인덱스만", "단일 머티리얼로", "품종 외형을", "URP 2D Shader",
    "의상 레이어는", "Aseprite 태그 클립을", "동작 어긋남을 막았고,", "여러 마리가", "한 방에", "늘어나지 않게",
    "자율 행동", "자리 예약", "긴급 허기처럼", "우선순위가 높은", "일반 놀이보다", "먼저 선점합니다.",
    "같은 가구에", "이동 전 예약 테이블에서", "빈 자리를", "이동 중", "가구 재배치·방 이탈이",
    "취소 콜백으로", "즉시 회수해", "점유 고착을",
    "모든 가구가", "점유 중이면", "대기 상태로", "새 콘텐츠를", "행동 코드를", "고치지 않게",
    "1초 병합 저장과", "오프라인 경과 정산", "바뀔 때마다", "저사양 기기에서", "프레임 끊김이",
    "일반 변화는", "한 번만 직렬화하되,", "남은 변경분을", "즉시 기록해", "마지막 1초", "유실을 막았습니다.",
    "앱 재실행 시", "마지막 저장 시각과의", "비운 시간만큼", "일괄 정산합니다.", "기기 시각이", "과거로 돌아간",
    "< 0h", "정산을 보류하고,", "장기간 미접속으로", "하한 클램프를",
    "광고 보상 보장과", "스토어 연동 계층", "서버가 없는", "클라이언트 게임에서는", "광고 완료 직후",
    "강제 종료되면", "유실되기 쉽습니다.", "SDK 콜백 즉시", "재화 반영과", "하나의 저장 단위로", "크래시 복구 시",
    "누락과 중복 지급을", "함께 막았습니다.",
    "공통 어댑터", "인터페이스 뒤에", "Google Play 심사 중", "광고 정책·연령 분기", "비활성화 전환에도",
    "건드리지 않고", "어댑터 계층에서만", "Unity IAP"
  ];
  for (const el of article.querySelectorAll(".hc-summary, .hc-facts dd, .hc-map-hint, .hc-story h3, .hc-story p, .reel-frame figcaption span")) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) textNodes.push(node);
    for (const node of textNodes) {
      let text = node.nodeValue;
      for (const phrase of keepPairs) text = text.replaceAll(phrase, phrase.replaceAll(" ", "\u00A0"));
      // code 태그 앞뒤 짧은 수식어·단위 결합(예: 1.0s 주기로, 로컬 pending_rewards, 본체 Animator의)
      text = text
        .replace(/(로컬|광고|본체|앱) $/u, "$1\u00A0")
        .replace(/^ (주기로|단위로|기준표로|큐에|SDK|시에는|정점)/u, "\u00A0$1");
      if (text !== node.nodeValue) node.nodeValue = text;
    }
  }

  const PLAY_ASPECT = 1011 / 569;
  const COVER_PLAY_SCALE = 1.24;
  const COVER_INSET_Y = 0.0662;
  const PIXEL_OUT_STEPS = [96, 48, 24, 12, 6];
  const PIXEL_IN_STEPS = [6, 12, 24, 48, 96];
  let mobilePlayTimer = 0;
  let playAreaActive = false;

  function syncPlayVideo(shouldPlay) {
    const active = shouldPlay && !document.hidden;
    if (active === playAreaActive) return;
    playAreaActive = active;
    playVideo.controls = active;
    if (!active) {
      playVideo.pause();
      try { if (playVideo.readyState > 0) playVideo.currentTime = 0; } catch {}
    } else {
      // 픽셀 전환(첫 프레임 포스터)에서 자연스럽게 이어지도록 매 진입마다 0초부터 재생
      try { if (playVideo.readyState > 0 && playVideo.currentTime > .05) playVideo.currentTime = 0; } catch {}
      if (!motion.matches) playVideo.play().catch(() => {});
    }
  }

  const posterImg = new Image();
  posterImg.decoding = "async";
  posterImg.src = PLAY_MEDIA.poster;

  // 밝은 세라믹 격자 무대 위에 어우러지는 은은한 파스텔 배경 빛을 1회만 구워 프레임 드롭 방지
  function bakeAmbientBackdrop() {
    const ctx = ambientCanvas.getContext("2d");
    if (!ctx) return;
    const W = ambientCanvas.width;
    const H = ambientCanvas.height;
    ctx.clearRect(0, 0, W, H);
    if (!posterImg.complete || !posterImg.naturalWidth) return;
    const tiny = document.createElement("canvas");
    tiny.width = 20;
    tiny.height = 12;
    const tctx = tiny.getContext("2d");
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(posterImg, 0, 0, 20, 12);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = .26;
    if ("filter" in ctx) ctx.filter = "blur(9px) saturate(1.12) brightness(1.16)";
    ctx.drawImage(tiny, -6, -6, W + 12, H + 12);
    ctx.restore();
    // 가장자리를 투명하게 페더링해 격자 배경과 경계 없이 어우러지게 처리
    ctx.save();
    ctx.globalCompositeOperation = "destination-in";
    const grad = ctx.createRadialGradient(W * .5, H * .5, Math.min(W, H) * .12, W * .5, H * .5, Math.max(W, H) * .54);
    grad.addColorStop(0, "rgba(0, 0, 0, 1)");
    grad.addColorStop(.68, "rgba(0, 0, 0, .42)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  bakeAmbientBackdrop();
  if (!posterImg.complete) view.listen(posterImg, "load", bakeAmbientBackdrop, { once: true });

  // 갤러리(#projects)와 동일한 단계형 픽셀 전환:
  // 데스크톱에서는 스크롤 시작(0.03)부터 전체 화면 안착(0.965)까지 표지 역순(96->48->24->12->6) -> 플레이 정순(6->12->24->48->96)을
  // 이동과 정확히 한 호흡으로 동기화해 전체 화면이 되는 순간 원본 플레이 화면이 딱 켜지게 맞춤
  const PIXEL_SEQUENCE = [
    ...PIXEL_OUT_STEPS.map(cols => ({ cols, isCover: true })),
    ...PIXEL_IN_STEPS.map(cols => ({ cols, isCover: false }))
  ];
  const pixelCtx = pixelCanvas.getContext("2d");
  const pixelTiny = document.createElement("canvas");
  const pixelTinyCtx = pixelTiny.getContext("2d");
  let pixelState = "cover"; // "cover" | "transitioning" | "play"
  let lastDrawnStep = -1;
  let pixelToken = 0;
  let pixelTimer = 0;
  let pixelCssW = 871;
  let pixelCssH = 490;

  function resizePixelCanvas(w, h) {
    pixelCssW = Math.max(1, w);
    pixelCssH = Math.max(1, h);
    const dpr = Math.min(2, devicePixelRatio || 1);
    const pw = Math.max(2, Math.round(pixelCssW * dpr));
    const ph = Math.max(2, Math.round(pixelCssH * dpr));
    if (pixelCanvas.width !== pw || pixelCanvas.height !== ph) {
      pixelCanvas.width = pw;
      pixelCanvas.height = ph;
      lastDrawnStep = -1;
    }
  }

  function drawPixelFrame(img, cols, isCover) {
    if (!pixelCtx || !img.complete || !img.naturalWidth) return false;
    const W = pixelCanvas.width;
    const H = pixelCanvas.height;
    const scale = W / Math.max(1, pixelCssW);
    const destY = isCover ? Math.round(H * COVER_INSET_Y) : 0;
    const destH = isCover ? H - destY * 2 : H;
    const pad = Math.round(10 * scale);
    const outerR = Math.round(18 * scale);
    const innerR = Math.round(11 * scale);
    const innerX = pad;
    const innerY = destY + pad;
    const innerW = Math.max(2, W - pad * 2);
    const innerH = Math.max(2, destH - pad * 2);
    const rows = Math.max(1, Math.round(cols * innerH / Math.max(1, innerW)));
    pixelTiny.width = cols;
    pixelTiny.height = rows;
    pixelTinyCtx.imageSmoothingEnabled = true;
    pixelTinyCtx.drawImage(img, 0, 0, cols, rows);

    pixelCtx.clearRect(0, 0, W, H);
    // 전환 중에도 플로팅 글래스 외곽 프레임을 유지해 표지·영상 간 깜빡임 방지
    pixelCtx.save();
    pixelCtx.beginPath();
    if (pixelCtx.roundRect) pixelCtx.roundRect(0, destY, W, destH, outerR);
    else pixelCtx.rect(0, destY, W, destH);
    pixelCtx.fillStyle = "rgba(255, 255, 255, 0.88)";
    pixelCtx.fill();
    pixelCtx.strokeStyle = "rgba(255, 255, 255, 0.98)";
    pixelCtx.lineWidth = Math.max(1, scale);
    pixelCtx.stroke();
    pixelCtx.restore();

    pixelCtx.save();
    pixelCtx.beginPath();
    if (pixelCtx.roundRect) pixelCtx.roundRect(innerX, innerY, innerW, innerH, innerR);
    else pixelCtx.rect(innerX, innerY, innerW, innerH);
    pixelCtx.clip();
    pixelCtx.imageSmoothingEnabled = false;
    pixelCtx.drawImage(pixelTiny, 0, 0, cols, rows, innerX, innerY, innerW, innerH);
    pixelCtx.restore();
    return true;
  }

  function resetPixelToCover() {
    pixelToken++;
    clearTimeout(pixelTimer);
    pixelTimer = 0;
    lastDrawnStep = -1;
    pixelState = "cover";
    pixelCanvas.classList.remove("on");
    cardEl.style.opacity = "1";
    backFace.style.opacity = "0";
    media.classList.remove("is-playing");
    syncPlayVideo(false);
  }

  function snapPixelToPlay() {
    pixelToken++;
    clearTimeout(pixelTimer);
    pixelTimer = 0;
    lastDrawnStep = -1;
    pixelState = "play";
    pixelCanvas.classList.remove("on");
    cardEl.style.opacity = "1";
    backFace.style.opacity = "1";
    media.classList.add("is-playing");
  }

  function startMobilePixelTransition() {
    if (pixelState === "play" || pixelState === "transitioning") return;
    if (motion.matches || !pixelCtx) {
      snapPixelToPlay();
      syncPlayVideo(true);
      return;
    }
    const token = ++pixelToken;
    clearTimeout(pixelTimer);
    pixelTimer = 0;
    pixelState = "transitioning";
    let idx = 0;

    function step() {
      pixelTimer = 0;
      if (token !== pixelToken) return;
      if (!coverImg.naturalWidth || !posterImg.naturalWidth) {
        pixelTimer = setTimeout(step, 40);
        return;
      }
      const cur = PIXEL_SEQUENCE[idx];
      const img = cur.isCover ? coverImg : posterImg;
      if (idx === 0) {
        pixelCanvas.classList.add("on");
        cardEl.style.opacity = "0";
      }
      drawPixelFrame(img, cur.cols, cur.isCover);
      idx++;
      if (idx < PIXEL_SEQUENCE.length) {
        pixelTimer = setTimeout(step, cur.isCover ? 65 : 75);
      } else {
        backFace.style.opacity = "1";
        cardEl.style.opacity = "1";
        media.classList.add("is-playing");
        pixelState = "play";
        syncPlayVideo(true);
        pixelTimer = setTimeout(() => {
          pixelTimer = 0;
          if (token === pixelToken) pixelCanvas.classList.remove("on");
        }, 60);
      }
    }
    step();
  }

  let dimensions;
  let filmMode;
  let targetP = 0;
  let visualP = 0;
  let visualVel = 0;
  let lastPaintedP = -1;
  let reelRaf = 0;
  let lastReelAt = 0;
  let raf = 0;

  const repaintPixelOnLoad = () => {
    if (filmMode && dimensions && pixelState === "transitioning") {
      lastDrawnStep = -1;
      paintReel(visualP, true);
    }
  };
  if (!coverImg.complete) view.listen(coverImg, "load", repaintPixelOnLoad, { once: true });
  if (!posterImg.complete) view.listen(posterImg, "load", repaintPixelOnLoad, { once: true });

  function paintReel(p, force = false) {
    if (!filmMode || !dimensions) return;
    if (!force && lastPaintedP === p) return;
    lastPaintedP = p;
    const { x, startMediaY, startW, endW, endX, endY } = dimensions;
    const expand = ease(p);
    const scale = mix(startW / endW, 1, expand);
    const fx = mix(x, endX, expand);
    const fy = mix(startMediaY, endY, expand);
    stage.style.setProperty("--open", expand.toFixed(4));
    media.style.transform = `translate3d(${fx.toFixed(2)}px, ${fy.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
    backdrop.style.opacity = ease(clamp(p * 1.35)).toFixed(4);
    intro.style.opacity = (1 - ease(clamp(p * 3.2))).toFixed(4);
    intro.style.pointerEvents = p > .15 ? "none" : "";

    // 스크롤 시작(p > 0.03)과 동시에 10단계 픽셀 전환을 진행하고 전체 화면 안착(p >= 0.965) 순간 선명하게 켜짐
    if (p <= .03) {
      if (pixelState !== "cover" || force) {
        lastDrawnStep = -1;
        pixelState = "cover";
        pixelCanvas.classList.remove("on");
        cardEl.style.opacity = "1";
        backFace.style.opacity = "0";
        media.classList.remove("is-playing");
        syncPlayVideo(false);
      }
    } else if (p >= .965) {
      if (pixelState !== "play" || force) {
        lastDrawnStep = -1;
        pixelState = "play";
        pixelCanvas.classList.remove("on");
        cardEl.style.opacity = "1";
        backFace.style.opacity = "1";
        media.classList.add("is-playing");
        syncPlayVideo(true);
      }
    } else {
      const norm = (p - .03) / (.965 - .03);
      const stepIdx = Math.min(PIXEL_SEQUENCE.length - 1, Math.floor(norm * PIXEL_SEQUENCE.length));
      pixelState = "transitioning";
      if (force || stepIdx !== lastDrawnStep) {
        const cur = PIXEL_SEQUENCE[stepIdx];
        if (drawPixelFrame(cur.isCover ? coverImg : posterImg, cur.cols, cur.isCover)) {
          lastDrawnStep = stepIdx;
          pixelCanvas.classList.add("on");
          cardEl.style.opacity = "0";
        }
      }
    }
  }

  function tickReel(now) {
    reelRaf = 0;
    const dt = Math.min(.05, Math.max(.001, (now - lastReelAt) / 1000));
    lastReelAt = now;
    const diff = targetP - visualP;
    if (Math.abs(diff) < .0006 && Math.abs(visualVel) < .001) {
      visualP = targetP;
      visualVel = 0;
      paintReel(visualP);
      schedule();
      return;
    }
    const goingDown = diff > 0;
    // 빠른 휠 기준 약 0.72초 동안 이동과 10단계 픽셀 전환(단계당 ~68ms)이 한 호흡으로 끝나며 전체 화면에 딱 켜짐
    const maxSpeed = goingDown ? 1.52 : 1.95;
    const desiredVel = Math.max(-maxSpeed, Math.min(maxSpeed, diff * (goingDown ? 9.5 : 11.5)));
    visualVel += (desiredVel - visualVel) * (1 - Math.exp(-24 * dt));
    visualP = clamp(visualP + visualVel * dt);
    if ((goingDown && visualP > targetP) || (!goingDown && visualP < targetP)) {
      visualP = targetP;
      visualVel = 0;
    }
    paintReel(visualP);
    reelRaf = requestAnimationFrame(tickReel);
  }

  const REEL_EXPAND_END = 1;
  function syncReelTarget(immediate = false) {
    if (!filmMode || !dimensions) return 0;
    targetP = clamp((window.scrollY - dimensions.runStartY) / (dimensions.travel * REEL_EXPAND_END));
    const offscreen = run.getBoundingClientRect().bottom <= dimensions.barH;
    if (immediate || offscreen) {
      cancelAnimationFrame(reelRaf);
      reelRaf = 0;
      visualP = targetP;
      visualVel = 0;
      paintReel(visualP, true);
      return visualP;
    }
    if (!reelRaf && (Math.abs(targetP - visualP) >= .0006 || Math.abs(visualVel) >= .001)) {
      lastReelAt = performance.now();
      reelRaf = requestAnimationFrame(tickReel);
    }
    return targetP;
  }

  function measure() {
    const previousFilm = filmMode;
    const currentSection = nav.find(a => a.hasAttribute("aria-current"))?.hash;
    lastPaintedP = -1;
    filmMode = wide.matches && !motion.matches;
    sheet.classList.toggle("film-mode", filmMode);
    placeMapCardSlot();
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const barH = bar.offsetHeight;
    if (filmMode) {
      clearTimeout(mobilePlayTimer);
      mobilePlayTimer = 0;
      const runRect = run.getBoundingClientRect();
      const box = (bentoMediaSlot || origin).getBoundingClientRect();
      // 벤토 슬롯은 스크롤되는 .hc-overview 안에 있으므로 sticky 무대(stage) 대신 같은 좌표계(run) 기준으로 계산해 스크롤 중 재측정·새로고침 시 밀림 방지
      const refRect = bentoMediaSlot ? runRect : stage.getBoundingClientRect();
      const startW = box.width;
      const startH = box.height;
      // 플레이 화면은 스토어 표지보다 여유 있게 확대해 밝은 글래스 프레임 중앙에 안착
      const endW = Math.min(Math.round(startW * COVER_PLAY_SCALE), Math.round(width * .84), Math.round(height * .78 * PLAY_ASPECT), 1011);
      const endH = endW / PLAY_ASPECT;
      stage.style.setProperty("--end-w", endW + "px");
      resizePixelCanvas(endW, endH);
      const endX = (width - endW) / 2;
      const endY = (height - endH) / 2;
      const startScale = startW / endW;
      const startMediaY = (box.top - refRect.top) - (endH * startScale - startH) / 2;
      const runStartY = window.scrollY + runRect.top - barH;
      const travel = Math.max(1, run.offsetHeight - height);
      dimensions = {
        width, height, barH, runStartY, travel,
        x: box.left - refRect.left, y: box.top - refRect.top,
        startMediaY, startW, startH, endW, endH, endX, endY
      };
    } else {
      cancelAnimationFrame(reelRaf);
      reelRaf = 0;
      const endW = Math.min(width * .92, 1011);
      const endH = endW / PLAY_ASPECT;
      resizePixelCanvas(endW, endH);
      media.style.transform = "";
      backdrop.style.transform = "";
      backdrop.style.opacity = "";
      intro.style.opacity = "";
      intro.style.pointerEvents = "";
      frontFace.style.borderColor = "";
      if (motion.matches) snapPixelToPlay();
      else resetPixelToCover();
      dimensions = { width, height, barH, runStartY: 0, travel: 1, x: 0, y: 0, startMediaY: 0, startW: 0, startH: 0, endW, endH, endX: 0, endY: 0 };
    }
    if (previousFilm !== undefined && previousFilm !== filmMode && currentSection === "#play") {
      scrollToHash("#play", true);
    }
    syncReelTarget(true);
    schedule();
  }
  let noteRaf = 0;

  function paintFigure(entry, p) {
    if (entry.progress !== p) {
      entry.progress = p;
      applyFigureProgress(entry.figure, p);
      applyDeepFigureExtras(entry.figure, p);
    }
  }

  function tickNotes(now) {
    noteRaf = 0;
    let active = false;
    for (const entry of noteFigures) {
      if (entry.state !== "playing") continue;
      const t = clamp((now - entry.startAt) / entry.duration);
      paintFigure(entry, t);
      if (t >= 1) entry.state = "done";
      else active = true;
    }
    if (active) noteRaf = requestAnimationFrame(tickNotes);
  }

  function updateNotes() {
    const height = document.documentElement.clientHeight;
    const view = Math.max(1, height - dimensions.barH);
    // 각 도식의 세로 중앙이 상단 바 아래 74% 높이 선을 넘어 올라오면 독립적으로 1회 재생
    const triggerY = dimensions.barH + view * .74;
    const atBottom = document.documentElement.scrollHeight - height - window.scrollY <= 12;
    let needTick = false;
    for (const entry of noteFigures) {
      if (motion.matches) {
        entry.state = "done";
        paintFigure(entry, 1);
        continue;
      }
      const rect = entry.figure.getBoundingClientRect();
      const offscreen = rect.top >= height || rect.bottom <= dimensions.barH;
      if (offscreen) {
        if (entry.state !== "idle" || entry.progress !== 0) {
          entry.state = "idle";
          paintFigure(entry, 0);
        }
        continue;
      }
      if (entry.state === "idle") {
        const mid = rect.top + rect.height / 2;
        const fullyVisible = rect.top >= dimensions.barH && rect.bottom <= height;
        const reached = fullyVisible || (mid <= triggerY && rect.bottom > dimensions.barH + 24) || (atBottom && rect.top < height);
        if (reached) {
          entry.state = "playing";
          entry.startAt = performance.now() + 60;
          paintFigure(entry, 0);
          needTick = true;
        } else if (entry.progress !== 0) {
          paintFigure(entry, 0);
        }
      } else if (entry.state === "playing") {
        needTick = true;
      }
    }
    if (needTick && !noteRaf) noteRaf = requestAnimationFrame(tickNotes);
  }
  const points = [overview, run, mapBand, essay];
  const progressBar = host.querySelector(".hc-progress");
  // 진행선을 상단 바 내부 하단에 붙여 macOS 끝단 바운스 스크롤 시 상단 바에서 분리되지 않게 고정
  if (progressBar) bar.append(progressBar);
  const progressLine = progressBar?.querySelector("i");
  const MAP_INTERACT_DELAY = 1360;
  let mapInteractTimer = 0;

  function setMapAssembled(assembled) {
    if (assembled) {
      if (!map.classList.contains("is-assembled")) {
        map.classList.add("is-assembled");
        clearTimeout(mapInteractTimer);
        if (motion.matches) {
          map.classList.add("is-interactive");
        } else {
          map.classList.remove("is-interactive");
          mapInteractTimer = setTimeout(() => {
            mapInteractTimer = 0;
            if (map.classList.contains("is-assembled")) map.classList.add("is-interactive");
          }, MAP_INTERACT_DELAY);
        }
      } else if (motion.matches) {
        clearTimeout(mapInteractTimer);
        mapInteractTimer = 0;
        map.classList.add("is-interactive");
      }
      return;
    }
    clearTimeout(mapInteractTimer);
    mapInteractTimer = 0;
    clearMapSelection();
    map.classList.remove("is-assembled", "is-interactive");
  }

  function draw() {
    raf = 0;
    const phase = syncReelTarget();
    const band = mapBand.getBoundingClientRect();
    const viewport = document.documentElement.clientHeight;
    const runRect = run.getBoundingClientRect();
    const playVisible = runRect.bottom > dimensions.barH + 40 && runRect.top < viewport - 40;
    if (filmMode) {
      syncPlayVideo(pixelState === "play" && playVisible);
    } else if (playVisible && !document.hidden) {
      if (pixelState === "cover" && !mobilePlayTimer) {
        mobilePlayTimer = setTimeout(() => {
          mobilePlayTimer = 0;
          startMobilePixelTransition();
        }, 1100);
      } else if (pixelState === "play") {
        syncPlayVideo(true);
      }
    } else {
      clearTimeout(mobilePlayTimer);
      mobilePlayTimer = 0;
      if (pixelState !== "cover") resetPixelToCover();
      else syncPlayVideo(false);
    }
    const mapOffscreen = band.top >= viewport || band.bottom <= dimensions.barH;
    if (mapOffscreen) clearMapSelection();
    // 전체 구성이 화면에 약 75% 들어오면 사방 조립을 시작하고, 완료 전까지 호버 차단
    const viewH = Math.max(1, viewport - dimensions.barH);
    const visibleH = Math.max(0, Math.min(band.bottom, viewport) - Math.max(band.top, dimensions.barH));
    const mapFramed = wide.matches
      ? visibleH >= Math.min(band.height, viewH) * .75
      : band.top <= dimensions.barH + viewport * .58 && band.bottom >= dimensions.barH + 80;
    if (motion.matches || mapFramed) {
      setMapAssembled(true);
    } else if (mapOffscreen) {
      setMapAssembled(false);
    }
    updateNotes();
    let selected = 0;
    points.forEach((s,i) => { if (s.getBoundingClientRect().top < dimensions.barH + viewport * .28) selected = i; });
    if (filmMode && selected <= 1) selected = phase > .1 ? 1 : 0;
    nav.forEach((a,k) => k === selected ? a.setAttribute("aria-current","location") : a.removeAttribute("aria-current"));
    const maxScroll = Math.max(1,document.documentElement.scrollHeight - viewport);
    progressLine.style.transform = `scaleX(${window.scrollY/maxScroll})`;
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(draw); }
  function positionFor(el) {
    const root = document.documentElement;
    let top = window.scrollY + el.getBoundingClientRect().top - dimensions.barH;
    if (el === run && filmMode) top += Math.round((run.offsetHeight - stage.clientHeight) * REEL_EXPAND_END);
    return Math.max(0, Math.min(top, root.scrollHeight - root.clientHeight));
  }

  const softCatch = mountSoftCatch(view,
    () => filmMode
      ? [{ id: "play", top: positionFor(run) }, { id: "map", top: positionFor(mapBand) }]
      : [{ id: "map", top: positionFor(mapBand) }],
    () => !motion.matches && wide.matches,
    schedule,
    syncReelTarget
  );

  function scrollToHash(hash, instant = false) {
    const aliases = {
      "#package": "#hc-sec-overview", "#plan": "#hc-sec-map",
      "#notes": "#hc-highlights-title",
      "#play-room": "#play", "#play-care": "#play", "#play-heal": "#play", "#play-adopt": "#play"
    };
    const id = (aliases[hash] || hash).slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    if (target !== mapBand) clearMapSelection();
    const top = positionFor(target);
    softCatch.bypassForNav(top);
    window.scrollTo({ top, behavior: instant || motion.matches ? "instant" : "smooth" });
  }
  view.listen(document, "visibilitychange", () => {
    if (document.hidden) { clearMapSelection(); syncPlayVideo(false); }
    else schedule();
  });
  view.listen(window, "pagehide", clearMapSelection);
  view.listen(window, "pageshow", clearMapSelection);
  sheet.addEventListener("click", e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || !document.getElementById(link.hash.slice(1)) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (e.detail > 0) link.blur();
    history.replaceState(history.state, "", link.hash);
    scrollToHash(link.hash);
    if (link.classList.contains("skip")) host.focus({ preventScroll:true });
  });
  view.listen(window, "scroll", () => { syncReelTarget(); schedule(); }, { passive: true });
  view.listen(window, "resize", measure);
  view.listen(wide, "change", measure);
  view.listen(mapWide, "change", placeMapCardSlot);
  view.listen(motion, "change", () => {
    syncPlayVideo(false);
    measure();
  });
  view.listen(window, "hashchange", () => scrollToHash(location.hash, true));
  measure();
  view.afterFonts(measure);
  if (location.hash) {
    const initialHash = location.hash;
    let userMoved = false;
    const markMoved = () => { userMoved = true; };
    view.listen(window, "wheel", markMoved, { passive: true, once: true });
    view.listen(window, "touchstart", markMoved, { passive: true, once: true });
    scrollToHash(initialHash, true);
    // 브라우저 기본 프래그먼트 스크롤이 초기 위치를 되돌리는 현상 방지
    view.listen(window, "load", () => {
      if (!userMoved && location.hash === initialHash) {
        measure();
        scrollToHash(initialHash, true);
        draw();
      }
    }, { once: true });
  }
  draw();
  view.afterFonts(measure);

  view.onLeave(() => {
    [raf, reelRaf, noteRaf].forEach(cancelAnimationFrame);
    [mobilePlayTimer, mapInteractTimer, pixelTimer].forEach(clearTimeout);
  });
}
