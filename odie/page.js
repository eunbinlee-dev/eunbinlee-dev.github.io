import { mountSoftCatch } from "../detail/soft_catch.js?v=2be98d34fc4d67c4";
import { mountIsoMap } from "./iso_map.js?v=2be98d34fc4d67c4";
import { applyFigureProgress, createStoryFigures } from "./figures.js?v=2be98d34fc4d67c4";
import { nodes } from "./map_content.js?v=2be98d34fc4d67c4";
import { mountMapGlassStyle } from "./map_styles.js?v=2be98d34fc4d67c4";

const PLAY_MEDIA = {
  video: "",
  poster: ""
};
const COVER = { src: "/assets/odie/cover-train-012.jpg", width: 1920, height: 1080, focusX: .5, focusY: .8 };

export function mount(view) {
  const host = document.querySelector("#odie-arch");
  const sheet = host.closest(".odie-page");
  const bar = sheet.querySelector(".sheet-bar");
  const hasPlay = Boolean(PLAY_MEDIA.video);
  if (!hasPlay) {
    sheet.classList.add("no-play");
    bar.querySelector('nav a[href="#play"]')?.remove();
  }
  const nav = [...bar.querySelectorAll("nav a")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const wide = matchMedia("(min-width: 1080px) and (min-height: 580px)");
  const mapWide = matchMedia("(min-width: 1080px)");
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const element = (tag, className) => Object.assign(document.createElement(tag), { className });
  const code = s => `<code class="hc-code">${s}</code>`;
  const nowrap = s => `<span class="hc-nowrap">${s}</span>`;

  const intro = {
    title: "Odie Odyssey",
    summary: [
      "숲속 철로와 광산을 탐험하며 몬스터와 맞서는 2D 픽셀 액션 어드벤처입니다.",
      "전투·몬스터 AI부터 장면 전환과 진행 저장까지 Unity로 설계하고 구현했습니다."
    ],
    facts: [["기간", "2025.06 ～ 2026.01"], ["구성", "기획 · 디자인 협업"], ["역할", "Unity 클라이언트 개발 전담"]],
    stack: ["Unity 2D", "C#", "ScriptableObject", "Addressables", "FMOD", "Tiled"]
  };

  // 핵심 구현: ① 단순 구현이 깨지는 이유 ② 설계 원리 ③ 예외 대응 ④ 변경 격리. 세부 단계는 도식에 맡기고 본문은 고양이 상세와 같은 읽기 호흡으로 유지
  const chapters = [
    {
      id: "state", title: "상태 우선순위 전이와 입력 버퍼",
      copy: [
        `스크립트가 각자 애니메이션과 속도를 바꾸면 공격 중 착지나 피격 때 상태가 덮어써집니다. 모든 전이를 ${code("PlayerController")}의 ${code("StatePriority")}로 통합해 높은 요청만 선점하고, 컷신·전환 중에는 입력만 잠급니다.`,
        `착지 직전 점프를 ${code("0.12s")} 버퍼에 담아 착지 순간 실행하고, 발판 이탈 뒤 ${code("0.1s")} 코요테 타임과 가변 높이 점프를 적용했습니다. 이동·점프 수치는 프로필 ${code("ScriptableObject")}로 분리해 컨트롤러 수정 없이 확장합니다.`
      ]
    },
    {
      id: "hit", title: "유효 프레임 판정과 휘두르기당 1회 타격",
      copy: [
        `무기 콜라이더를 공격 내내 켜 두면 준비 동작에도 피해가 들어가고, 충돌이 프레임마다 반복돼 한 번 휘두를 때 같은 적을 여러 번 맞힙니다. 공통 전투 인터페이스(${code("ICombatController")}) 아래 플레이어·몬스터 전투를 나누고, 애니메이션 이벤트로 유효 프레임에만 판정을 켜며 단일은 첫 대상·범위는 대상별 ${code("HashSet")}으로 휘두르기당 1회 타격만 허용했습니다.`,
        `공격이 피격으로 끊기면 판정이 켜진 채 남을 수 있어 상태 전환 시 콜라이더를 강제로 끕니다. 피해량과 단일·범위 판정 방식은 ${code("WeaponDataSO")}로 분리해 새 무기는 데이터만 추가합니다.`
      ]
    },
    {
      id: "monster", title: "센서 기반 몬스터 AI",
      copy: [
        `플레이어와의 거리를 한 기준으로만 비교하면 경계선에서 추적과 순찰이 번갈아 바뀌어 몬스터가 떨립니다. ${code("MonsterAIController")}는 감지 반경보다 넓은 추적 반경을 따로 둬 경계 떨림을 막고, 순찰·경계·추적·공격을 ${code("IMonsterAIState")} 상태 객체로 나눠 진입·이탈 처리를 분리했습니다.`,
        `공격 사거리와 앞 발판 유무는 별도 전방 센서로 판정해 낭떠러지 추락을 막고, 피격 시 일시 정지·사망 시 센서 일괄 종료를 처리했습니다. 감지 거리·체력은 ${code("CharacterDefinitionSO")}에서 읽고 실제 이동은 공통 ${code("MovementController")}에 위임해 새 몬스터를 데이터로 추가합니다.`
      ]
    },
    {
      id: "travel", title: "Tiled 레벨 파이프라인과 장면 전환 순서",
      copy: [
        `Tiled에서 맵을 고칠 때마다 Unity에서 포털과 스폰 지점을 손으로 다시 맞추면 누락과 어긋남이 생깁니다. 에디터 시점에 TMX 맵을 Tilemap·충돌체와 ${code("Spawn ID")} 배치 데이터로 함께 변환해, 런타임 파싱 없이 다시 가져오기만으로 레벨 수정이 반영되게 했습니다.`,
        `포털 진입부터 조작 복귀까지는 ${code("SceneFlowManager")}가 단일 순서로 묶어 이중 전환을 차단합니다. 새 장면을 Additive로 로드하면서 이전 장면의 ${code("Addressables")} Handle을 해제하고, 스폰 위치에 카메라 선배치와 BGM 크로스페이드를 거쳐 조작을 돌려주며 누락된 Spawn ID는 ${code("DefaultSpawn")}으로 대체합니다.`
      ]
    },
    {
      id: "save", title: "체크포인트 ID 동기화와 이어하기",
      copy: [
        `튜토리얼 체크포인트를 순서 번호로 저장하면 기획 수정으로 중간 단계가 추가될 때 번호가 밀려 건너뛴 구간이 통과로 처리됩니다. ${nowrap(`진행 기록(${code("SaveData")})은`)} 체크포인트를 ID로 저장하고, 로드 시 현재 순서와 대조해 처음부터 연속으로 통과한 구간까지만 인정합니다.`,
        `이어하기는 플레이 장면 로드가 끝난 시점에만 마지막 장면을 갱신해 로딩 중 종료돼도 잘못된 장면으로 들어가지 않습니다. 도입 미완료 시 튜토리얼로 보내고, ${code("Easy Save 3")} 백업본으로 저장 파일 손상에 대비합니다.`
      ]
    }
  ];
  const figureDurations = { state: 1500, buffer: 1350, hit: 1400, monster: 1500, travel: 1650, checkpoint: 1400 };

  /* ── 문서 골격 ───────────────────────────────────────────────────────────── */
  const backFaceHtml = PLAY_MEDIA.video
    ? `<video class="reel-play" muted loop playsinline preload="auto"${PLAY_MEDIA.poster ? ` poster="${PLAY_MEDIA.poster}"` : ""} src="${PLAY_MEDIA.video}" aria-label="동굴 지형에서 오디가 몬스터와 맞서는 플레이 장면"></video>`
    : `<div class="reel-placeholder" role="img" aria-label="Odie Odyssey 플레이 영상 준비 중"></div>`;

  host.innerHTML = `<article class="hc-article">
    <section class="hc-band hc-overview" id="hc-sec-overview" aria-labelledby="hc-title">
      <header class="hc-ov-head">
        <div class="hc-c-bento">
          <div class="hc-c-card hc-c-title-card">
            <div class="hc-title-lockup">
              <h2 id="hc-title">${intro.title}</h2>
            </div>
            <p class="hc-summary">${intro.summary.map(s => `<span class="hc-sent">${s}</span>`).join(" ")}</p>
          </div>
          <div class="hc-c-card hc-c-media-card" aria-hidden="true">
            <div class="hc-c-media-slot"></div>
          </div>
          <div class="hc-c-subrow">
            <div class="hc-c-card hc-c-info-card">
              <dl class="hc-facts">${intro.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
            </div>
            <div class="hc-c-card hc-c-stack-card">
              <div class="hc-c-card-label">기술 스택</div>
              <div class="hc-tech-chips hc-c-stack-grid">
                ${intro.stack.map(label => `<span class="hc-c-stack-item"><i aria-hidden="true"></i>${label}</span>`).join("")}
              </div>
            </div>
          </div>
        </div>
      </header>
      <div class="reel-run" id="play">
        <div class="reel-stage">
          <div class="reel-origin" aria-hidden="true"></div>
          <div class="reel-gate">
            <div class="reel-backdrop" aria-hidden="true">
              <canvas class="reel-ambient" width="96" height="54" aria-hidden="true"></canvas>
            </div>
            <figure class="reel-frame">
              <div class="reel-media">
                <div class="reel-card">
                  <div class="reel-face reel-face-front">
                    <img class="reel-cover" src="${COVER.src}" width="${COVER.width}" height="${COVER.height}" alt="숲속 철로를 달리는 열차가 보이는 Odie Odyssey 표지">
                  </div>
                  <div class="reel-face reel-face-back">${backFaceHtml}</div>
                </div>
                <canvas class="reel-pixels" aria-hidden="true"></canvas>
              </div>
            </figure>
          </div>
        </div>
      </div>
    </section>

    <section class="hc-band hc-chapter hc-map-section" id="hc-sec-map" aria-labelledby="hc-map-title">
      <div class="hc-stage-head">
        <div><h3 id="hc-map-title">전체 구성</h3></div>
        <p class="hc-stage-note hc-map-hint">블록을 누르면 역할과 연결을 확인합니다</p>
      </div>
      <div class="hc-map"></div>
    </section>

    <div class="hc-essay" id="hc-highlights-title" role="region" aria-label="핵심 구현">
      ${chapters.map(ch => `<section class="hc-band hc-chapter hc-story" id="hc-sec-${ch.id}" data-story="${ch.id}" aria-labelledby="hc-ch-${ch.id}">
        <div class="hc-story-pin"><h3 id="hc-ch-${ch.id}">${ch.title}</h3></div>
      </section>`).join("")}
    </div>
  </article>`;

  const article = host.querySelector(".hc-article");
  const overview = article.querySelector(".hc-overview");
  const introEl = overview.querySelector(".hc-ov-head");
  const bentoMediaSlot = introEl.querySelector(".hc-c-media-slot");
  const mapBand = article.querySelector(".hc-map-section");
  const essay = article.querySelector(".hc-essay");

  const run = overview.querySelector(".reel-run");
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

  /* ── 읽기 품질: 짧은 수식어·단위·어절 쌍 비분리 ─────────────────────────── */
  const keepPairs = [
    "2D 픽셀", "액션 어드벤처입니다.", "몬스터 AI부터", "장면 전환과", "진행 저장까지", "Unity 클라이언트", "클라이언트 전반을",
    "구현했습니다.", "디자인 협업", "개발 전담", "역할과 연결을",
    "우선순위 전이와", "입력 버퍼", "각자 애니메이션과", "공격 중 착지나", "피격 순간에", "서로 덮어써", "한 곳으로", "높은 우선순위만",
    "종료 뒤로", "입력만 잠급니다.",
    "몇 프레임", "입력 시점에서", "착지 직전", "착지 프레임에", "벗어난 뒤", "코요테 타임과", "가변 높이", "다단 점프나", "고치지 않습니다.",
    "유효 프레임", "1회 타격", "공격 내내", "준비 동작에도", "한 번", "같은 적을", "여러 번", "공통 전투", "플레이어·몬스터 전투를",
    "1회 타격만", "허용했습니다.", "켜진 채", "상태 전환 시", "강제로 끕니다.", "판정 방식은", "새 무기는", "데이터만 추가합니다.",
    "한 기준으로만", "번갈아 바뀌어", "감지 반경보다", "추적 반경을", "경계 떨림을", "상태 객체로", "진입·이탈 처리를",
    "공격 사거리와", "앞 발판", "별도 전방", "낭떠러지 추락을", "일시 정지·사망", "일괄 종료를", "실제 이동은", "새 몬스터를", "데이터로 추가합니다.",
    "레벨 파이프라인과", "장면 전환 순서", "포털과 스폰 지점을", "손으로 다시", "누락과 어긋남이", "에디터 시점에", "TMX 맵을",
    "배치 데이터로", "런타임 파싱", "다시 가져오기만으로", "조작 복귀까지는", "단일 순서로", "이중 전환을", "새 장면을", "이전 장면의",
    "스폰 위치에", "카메라 선배치와", "BGM 크로스페이드를", "누락된 Spawn ID는",
    "ID 동기화와", "순서 번호로", "기획 수정으로", "중간 단계가", "번호가 밀려", "건너뛴 구간이", "통과로 처리됩니다.", "ID로 저장하고,",
    "현재 순서와", "처음부터 연속으로", "통과한 구간까지만", "마지막 장면을", "로드가 끝난", "로딩 중", "잘못된 장면으로",
    "도입 미완료 시", "Easy Save 3", "저장 파일"
  ];
  // 한 글자 관형어·부사(한·새·각·두 등)는 다음 어절과 붙이고, code 뒤 짧은 조사·단위는 앞말에 붙임
  function keepTogether(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) textNodes.push(node);
    for (const node of textNodes) {
      let text = node.nodeValue;
      for (const phrase of keepPairs) text = text.replaceAll(phrase, phrase.replaceAll(" ", "\u00A0"));
      text = text.replace(/(^|[\s(])([가-힣])\s(?=\S)/gu, "$1$2\u00A0");
      text = text.replace(/^ (버퍼에|동안|비교|프로필|상태|데이터로|에서|으로|로)/u, "\u00A0$1");
      if (text !== node.nodeValue) node.nodeValue = text;
    }
  }
  /* ── 전체 구성 지도 ─────────────────────────────────────────────────────── */
  const map = mapBand.querySelector(".hc-map");
  const isoMap = mountIsoMap(map, { mode: "full" });
  view.onLeave(() => isoMap.destroy());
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
    block.style.setProperty("--stagger", `${idx * 28}ms`);
  }
  // 바닥판과 구역 이름(.section-name)은 data-section으로 구역을 알 수 있음
  for (const el of map.querySelectorAll("[data-section]")) el.dataset.assembly = el.dataset.section;
  // 진입 간선 → 계층 안 간선 → 기둥 간선 순으로 그려짐
  const trunkDelays = {
    "t-entry": "440ms", "t-act": "520ms", "t-data": "600ms", "t-level": "640ms", "t-import": "680ms",
    "t-travel": "720ms", "t-spawn": "760ms", "t-cam": "800ms", "t-load": "840ms", "t-asset": "880ms", "t-bgm": "900ms"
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
      isoMap.select(null);
    }
  }

  // 설명 카드: 1080px 이상은 왼쪽 제목 아래, 760～1079px은 지도 바로 아래, 759px 이하는 접이식 선택 목록
  let cardSlot = null;
  function placeMapCardSlot() {
    if (!cardSlot) return;
    if (mapWide.matches) {
      if (cardSlot.parentElement !== mapHead) mapHead.insertBefore(cardSlot, mapHint);
    } else if (cardSlot.parentElement !== mapBand || cardSlot.previousElementSibling !== map) {
      map.after(cardSlot);
    }
  }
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
      const head = element("div", "iso-card-head");
      const titleWrap = element("div", "");
      titleWrap.append(h3);
      const activeNode = mapSvg.querySelector('[data-node][aria-pressed="true"]');
      const meta = activeNode ? nodeById.get(activeNode.dataset.node) : null;
      if (meta?.code) {
        const sub = element("div", "iso-card-sub");
        sub.textContent = meta.code;
        titleWrap.append(sub);
      }
      const closeBtn = element("button", "iso-card-close");
      closeBtn.type = "button";
      closeBtn.setAttribute("aria-label", "설명 닫기");
      closeBtn.textContent = "×";
      closeBtn.addEventListener("click", clearMapSelection);
      head.append(titleWrap, closeBtn);
      mapCard.prepend(head);
      const cardText = mapCard.querySelector("p");
      if (cardText) keepTogether(cardText);
      enhancingCard = false;
    };
    view.observe(enhanceMapCard).observe(mapCard, { childList: true });
  }
  const mapDetails = element("details", "map-index");
  mapDetails.innerHTML = '<summary>블록별 역할</summary><label>블록 선택 <select></select></label><div class="map-index-sub"></div><p></p>';
  const blockList = mapDetails.querySelector("select");
  for (const node of nodes) blockList.add(new Option(node.label, node.id));
  function describeBlock() {
    const meta = nodeById.get(blockList.value);
    mapDetails.querySelector(".map-index-sub").textContent = meta.code || "";
    const text = mapDetails.querySelector("p");
    text.textContent = meta.text;
    keepTogether(text);
  }
  blockList.addEventListener("change", describeBlock);
  describeBlock();
  mapBand.append(mapDetails);

  /* ── 핵심 구현: 소제목 → 본문 → 도식(2도식 장은 본문 1 → 도식 1 → 본문 2 → 도식 2) ── */
  const noteFigures = chapters.flatMap(ch => {
    const section = essay.querySelector(`[data-story="${ch.id}"]`);
    const column = section.querySelector(".hc-story-pin");
    const drawings = createStoryFigures(ch.id);
    const paragraphs = ch.copy.map((html, i) => {
      const p = element("p", i ? "hc-after" : "");
      p.innerHTML = html;
      return p;
    });
    if (drawings.length > 1) {
      section.classList.add("is-dual", "is-copy-first");
      const examples = element("div", "save-examples");
      drawings.forEach((figure, i) => {
        const example = element("div", "save-example");
        example.append(paragraphs[i], figure);
        examples.append(example);
      });
      column.append(examples);
    } else {
      column.append(...paragraphs, ...drawings);
    }
    drawings.forEach((figure, i) => {
      const describer = paragraphs[Math.min(i, paragraphs.length - 1)];
      describer.id ||= `${figure.dataset.fig}-description`;
      figure.setAttribute("aria-describedby", describer.id);
    });
    return drawings.map(figure => ({
      figure,
      progress: -1,
      duration: figureDurations[figure.dataset.fig] || 1300,
      state: "idle",
      startAt: 0
    }));
  });

  for (const el of article.querySelectorAll(".hc-summary, .hc-facts dd, .hc-map-hint, .hc-story h3, .hc-story p")) keepTogether(el);

  /* ── 소개 표지 → 플레이 16:9 픽셀 전환 ──────────────────────────────────── */
  const PLAY_ASPECT = 16 / 9;
  const COVER_PLAY_SCALE = 1.24;
  const PIXEL_OUT_STEPS = [96, 48, 24, 12, 6];
  const PIXEL_IN_STEPS = [6, 12, 24, 48, 96];
  const PIXEL_SEQUENCE = [
    ...PIXEL_OUT_STEPS.map(cols => ({ cols, isCover: true })),
    ...PIXEL_IN_STEPS.map(cols => ({ cols, isCover: false }))
  ];
  let mobilePlayTimer = 0;
  let playAreaActive = false;
  // 표지 슬롯 비율이 16:9와 다를 때 표지 유리 프레임이 미디어 상자 안에서 차지하는 안쪽 여백(비율)
  let faceInset = { x: 0, y: 0 };

  function syncPlayVideo(shouldPlay) {
    const active = shouldPlay && !document.hidden;
    if (active === playAreaActive) return;
    playAreaActive = active;
    if (!playVideo) return;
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

  // 영상이 없을 때 픽셀 전환의 도착 화면이자 빈 영상 자리: 같은 캔버스를 그대로 써서 전환 끝에 화면이 튀지 않게 처리
  function paintPlaceholderFrame(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return canvas;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 640, 360);
    const bg = ctx.createLinearGradient(0, 0, 0, 360);
    bg.addColorStop(0, "#f8fafc");
    bg.addColorStop(1, "#ebf0f4");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 360);
    const glow = ctx.createRadialGradient(320, 160, 8, 320, 160, 210);
    glow.addColorStop(0, "rgba(22, 132, 136, .10)");
    glow.addColorStop(1, "rgba(22, 132, 136, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 640, 360);
    ctx.save();
    ctx.shadowColor = "rgba(24, 38, 53, .10)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.arc(320, 156, 30, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(311.5, 142);
    ctx.lineTo(311.5, 170);
    ctx.lineTo(335, 156);
    ctx.closePath();
    ctx.fillStyle = "rgba(22, 132, 136, .86)";
    ctx.fill();
    ctx.fillStyle = "#7c8a98";
    ctx.font = "600 15px Pretendard, -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("플레이 영상 준비 중", 320, 214);
    return canvas;
  }
  function createPlaceholderFrame() {
    const canvas = document.createElement("canvas");
    canvas.className = "reel-ph-canvas";
    canvas.width = 1280;
    canvas.height = 720;
    return paintPlaceholderFrame(canvas);
  }

  const posterImg = PLAY_MEDIA.poster ? Object.assign(new Image(), { decoding: "async", src: PLAY_MEDIA.poster }) : null;
  const placeholderFrame = createPlaceholderFrame();
  backFace.querySelector(".reel-placeholder")?.append(placeholderFrame);
  const playSource = () => (posterImg && posterImg.complete && posterImg.naturalWidth ? posterImg : placeholderFrame);
  const sourceReady = src => src instanceof HTMLCanvasElement || (src.complete && src.naturalWidth > 0);
  const sourceSize = src => src instanceof HTMLCanvasElement ? [src.width, src.height] : [src.naturalWidth, src.naturalHeight];

  // 밝은 격자 무대 위에 어우러지는 은은한 파스텔 배경 빛을 1회만 구워 프레임 드롭 방지
  function bakeAmbientBackdrop() {
    const ctx = ambientCanvas.getContext("2d");
    if (!ctx) return;
    const W = ambientCanvas.width;
    const H = ambientCanvas.height;
    const src = posterImg && sourceReady(posterImg) ? posterImg : coverImg;
    ctx.clearRect(0, 0, W, H);
    if (!sourceReady(src)) return;
    const tiny = document.createElement("canvas");
    tiny.width = 20;
    tiny.height = 12;
    const tctx = tiny.getContext("2d");
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(src, 0, 0, 20, 12);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = .24;
    if ("filter" in ctx) ctx.filter = "blur(9px) saturate(1.08) brightness(1.18)";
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
  if (!coverImg.complete) view.listen(coverImg, "load", bakeAmbientBackdrop, { once: true });
  if (posterImg && !posterImg.complete) view.listen(posterImg, "load", bakeAmbientBackdrop, { once: true });

  const pixelCtx = pixelCanvas.getContext("2d");
  const pixelTiny = document.createElement("canvas");
  const pixelTinyCtx = pixelTiny.getContext("2d");
  let pixelState = "cover"; // "cover" | "transitioning" | "play"
  let lastDrawnStep = -1;
  let pixelToken = 0;
  let pixelTimer = 0;
  let pixelCssW = 880;
  let pixelCssH = 495;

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

  function drawPixelFrame(src, cols, isCover) {
    if (!pixelCtx || !sourceReady(src)) return false;
    const W = pixelCanvas.width;
    const H = pixelCanvas.height;
    const scale = W / Math.max(1, pixelCssW);
    // 표지는 벤토 슬롯과 같은 비율의 안쪽 상자, 플레이 화면은 16:9 전체
    const destX = isCover ? Math.round(W * faceInset.x) : 0;
    const destY = isCover ? Math.round(H * faceInset.y) : 0;
    const destW = W - destX * 2;
    const destH = H - destY * 2;
    const pad = Math.round(10 * scale);
    const outerR = Math.round(18 * scale);
    const innerR = Math.round(11 * scale);
    const innerX = destX + pad;
    const innerY = destY + pad;
    const innerW = Math.max(2, destW - pad * 2);
    const innerH = Math.max(2, destH - pad * 2);
    const rows = Math.max(1, Math.round(cols * innerH / innerW));
    // object-fit: cover와 같은 자르기(표지는 열차가 보이는 아래쪽 기준)
    const [sw, sh] = sourceSize(src);
    const aspect = innerW / innerH;
    let cw = sw, ch = sh;
    if (sw / sh > aspect) cw = sh * aspect;
    else ch = sw / aspect;
    const fx = isCover ? COVER.focusX : .5;
    const fy = isCover ? COVER.focusY : .5;
    pixelTiny.width = cols;
    pixelTiny.height = rows;
    pixelTinyCtx.imageSmoothingEnabled = true;
    pixelTinyCtx.drawImage(src, (sw - cw) * fx, (sh - ch) * fy, cw, ch, 0, 0, cols, rows);

    pixelCtx.clearRect(0, 0, W, H);
    // 전환 중에도 플로팅 글래스 외곽 프레임을 유지해 표지·영상 간 깜빡임 방지
    pixelCtx.save();
    pixelCtx.beginPath();
    if (pixelCtx.roundRect) pixelCtx.roundRect(destX, destY, destW, destH, outerR);
    else pixelCtx.rect(destX, destY, destW, destH);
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

  function showCover() {
    lastDrawnStep = -1;
    pixelState = "cover";
    pixelCanvas.classList.remove("on");
    cardEl.style.opacity = "1";
    backFace.style.opacity = "0";
    media.classList.remove("is-playing");
    syncPlayVideo(false);
  }

  function showPlay() {
    lastDrawnStep = -1;
    pixelState = "play";
    pixelCanvas.classList.remove("on");
    cardEl.style.opacity = "1";
    backFace.style.opacity = "1";
    media.classList.add("is-playing");
  }

  function resetPixelToCover() {
    pixelToken++;
    clearTimeout(pixelTimer);
    pixelTimer = 0;
    showCover();
  }

  function snapPixelToPlay() {
    pixelToken++;
    clearTimeout(pixelTimer);
    pixelTimer = 0;
    showPlay();
  }

  // 좁은 화면: 플레이 영역이 보이면 같은 10단계를 시간 기반으로 재생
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
      if (!sourceReady(coverImg)) {
        pixelTimer = setTimeout(step, 40);
        return;
      }
      const cur = PIXEL_SEQUENCE[idx];
      if (idx === 0) {
        pixelCanvas.classList.add("on");
        cardEl.style.opacity = "0";
      }
      drawPixelFrame(cur.isCover ? coverImg : playSource(), cur.cols, cur.isCover);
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
  if (posterImg && !posterImg.complete) view.listen(posterImg, "load", repaintPixelOnLoad, { once: true });

  function paintReel(p, force = false) {
    if (!filmMode || !dimensions) return;
    if (!force && lastPaintedP === p) return;
    lastPaintedP = p;
    const { startX, startY, startScale, endX, endY } = dimensions;
    const expand = ease(p);
    const scale = mix(startScale, 1, expand);
    const fx = mix(startX, endX, expand);
    const fy = mix(startY, endY, expand);
    stage.style.setProperty("--open", expand.toFixed(4));
    media.style.transform = `translate3d(${fx.toFixed(2)}px, ${fy.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
    backdrop.style.opacity = ease(clamp(p * 1.35)).toFixed(4);
    introEl.style.opacity = (1 - ease(clamp(p * 3.2))).toFixed(4);
    introEl.style.pointerEvents = p > .15 ? "none" : "";

    // 스크롤 시작(p > 0.03)과 동시에 10단계 픽셀 전환을 진행하고 전체 화면 안착(p >= 0.965) 순간 선명하게 켜짐
    if (p <= .03) {
      if (pixelState !== "cover" || force) showCover();
    } else if (p >= .965) {
      if (pixelState !== "play" || force) {
        showPlay();
        syncPlayVideo(true);
      }
    } else {
      const norm = (p - .03) / (.965 - .03);
      const stepIdx = Math.min(PIXEL_SEQUENCE.length - 1, Math.floor(norm * PIXEL_SEQUENCE.length));
      pixelState = "transitioning";
      if (force || stepIdx !== lastDrawnStep) {
        const cur = PIXEL_SEQUENCE[stepIdx];
        if (drawPixelFrame(cur.isCover ? coverImg : playSource(), cur.cols, cur.isCover)) {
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
    // 빠른 휠 기준 약 0.72초 동안 이동과 10단계 픽셀 전환(단계당 ~68ms)이 한 호흡으로 끝남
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

  function syncReelTarget(immediate = false) {
    if (!filmMode || !dimensions) return 0;
    if (!hasPlay) {
      targetP = 0;
      visualP = 0;
      visualVel = 0;
      paintReel(0, immediate);
      return 0;
    }
    targetP = clamp((window.scrollY - dimensions.runStartY) / dimensions.travel);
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

  function setFaceInset(x, y) {
    faceInset = { x, y };
    media.style.setProperty("--face-x", `${(x * 100).toFixed(4)}%`);
    media.style.setProperty("--face-y", `${(y * 100).toFixed(4)}%`);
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
      // 벤토 슬롯은 스크롤되는 .hc-overview 안에 있으므로 sticky 무대 대신 같은 좌표계(run) 기준으로 계산해 재측정·새로고침 시 밀림 방지
      const refRect = bentoMediaSlot ? runRect : stage.getBoundingClientRect();
      const startW = Math.max(1, box.width);
      const startH = Math.max(1, box.height);
      // 플레이 화면은 표지 카드보다 1.24배 크게, 무대 안 밝은 글래스 프레임 중앙에 안착
      const fit = Math.max(startW, startH * PLAY_ASPECT) * COVER_PLAY_SCALE;
      const endW = Math.round(Math.min(fit, width * .84, height * .78 * PLAY_ASPECT, 1024));
      const endH = endW / PLAY_ASPECT;
      // 표지 카드(슬롯 비율)가 16:9 미디어 상자 안에 꼭 맞도록 시작 배율과 안쪽 여백 계산
      const startScale = Math.max(startW / endW, startH / endH);
      setFaceInset((1 - startW / (endW * startScale)) / 2, (1 - startH / (endH * startScale)) / 2);
      stage.style.setProperty("--end-w", endW + "px");
      resizePixelCanvas(endW, endH);
      const endX = (width - endW) / 2;
      const endY = (height - endH) / 2;
      const startX = (box.left - refRect.left) - (endW * startScale - startW) / 2;
      const startY = (box.top - refRect.top) - (endH * startScale - startH) / 2;
      const runStartY = window.scrollY + runRect.top - barH;
      const travel = Math.max(1, run.offsetHeight - height);
      dimensions = { width, height, barH, runStartY, travel, startX, startY, startScale, startW, startH, endW, endH, endX, endY };
    } else {
      cancelAnimationFrame(reelRaf);
      reelRaf = 0;
      setFaceInset(0, 0);
      const endW = Math.min(width * .92, 1024);
      const endH = endW / PLAY_ASPECT;
      resizePixelCanvas(endW, endH);
      media.style.transform = "";
      backdrop.style.transform = "";
      backdrop.style.opacity = "";
      introEl.style.opacity = "";
      introEl.style.pointerEvents = "";
      if (hasPlay && motion.matches) snapPixelToPlay();
      else resetPixelToCover();
      dimensions = { width, height, barH, runStartY: 0, travel: 1, startX: 0, startY: 0, startScale: 1, startW: 0, startH: 0, endW, endH, endX: 0, endY: 0 };
    }
    if (previousFilm !== undefined && previousFilm !== filmMode && currentSection === "#play") {
      scrollToHash("#play", true);
    }
    syncReelTarget(true);
    schedule();
  }

  /* ── 핵심 구현 도식: 화면 74% 선을 넘을 때 각자 1회 재생, 화면 밖으로 나가면 초기화 ── */
  let noteRaf = 0;

  function paintFigure(entry, p) {
    if (entry.progress !== p) {
      entry.progress = p;
      applyFigureProgress(entry.figure, p);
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

  /* ── 진행선·탭·지도 조립 ─────────────────────────────────────────────────── */
  const points = hasPlay ? [overview, run, mapBand, essay] : [overview, mapBand, essay];
  // 진행선을 상단 바 내부 하단에 붙여 macOS 끝단 바운스 스크롤 시 상단 바에서 분리되지 않게 고정
  const progressBar = element("div", "hc-progress");
  progressBar.setAttribute("aria-hidden", "true");
  progressBar.append(document.createElement("i"));
  bar.append(progressBar);
  const progressLine = progressBar.querySelector("i");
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
      syncPlayVideo(hasPlay && pixelState === "play" && playVisible);
    } else if (hasPlay && playVisible && !document.hidden) {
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
    // 전체 구성이 화면에 약 75% 들어오면 사방 조립을 시작하고, 완료 전까지 호버·클릭 차단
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
    points.forEach((s, i) => { if (s.getBoundingClientRect().top < dimensions.barH + viewport * .28) selected = i; });
    if (hasPlay && filmMode && selected <= 1) selected = phase > .1 ? 1 : 0;
    nav.forEach((a, k) => k === selected ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"));
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - viewport);
    progressLine.style.transform = `scaleX(${clamp(window.scrollY / maxScroll)})`;
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(draw); }
  function positionFor(el) {
    const root = document.documentElement;
    let top = window.scrollY + el.getBoundingClientRect().top - dimensions.barH;
    if (el === run && filmMode) top += Math.round(run.offsetHeight - stage.clientHeight);
    return Math.max(0, Math.min(top, root.scrollHeight - root.clientHeight));
  }

  const softCatch = mountSoftCatch(view,
    () => hasPlay && filmMode
      ? [{ id: "play", top: positionFor(run) }, { id: "map", top: positionFor(mapBand) }]
      : [{ id: "map", top: positionFor(mapBand) }],
    () => !motion.matches && wide.matches,
    schedule,
    syncReelTarget
  );

  function scrollToHash(hash, instant = false) {
    const target = document.getElementById(hash.slice(1));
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
    // 마우스 클릭 후 탭에 포커스 테두리가 남지 않게 해제(키보드 탐색은 유지)
    if (e.detail > 0) link.blur();
    history.replaceState(history.state, "", link.hash);
    scrollToHash(link.hash);
    if (link.classList.contains("skip")) host.focus({ preventScroll: true });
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
  // 웹폰트 로드 뒤 벤토 높이가 바뀌므로 표지 슬롯을 다시 측정하고 빈 영상 자리 문구도 본문 글꼴로 다시 그림
  view.afterFonts(() => {
    if (!PLAY_MEDIA.video) paintPlaceholderFrame(placeholderFrame);
    measure();
  });

  view.onLeave(() => {
    [raf, reelRaf, noteRaf].forEach(cancelAnimationFrame);
    [mobilePlayTimer, mapInteractTimer, pixelTimer].forEach(clearTimeout);
  });
}
