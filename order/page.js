// 발주 옵션 비교 앱 상세: 고양이 상세(cat/jacket.js)와 같은 소개→플레이 픽셀 전환·전체 구성 조립·도식 재생·상단 목차 동작
// 표지는 홈 카드와 같은 비교 표 한 장 구성이라 벤토 슬롯 비율을 측정해 16:9 무대 안 앞면 위치를 계산
import { mountSoftCatch } from "../detail/soft_catch.js?v=2";
import { chapters, connections, keepPairs, nodes, overview, play, relations, roles, sections, trunks } from "./content.js?v=5";
import { mountIsoMap } from "./iso_map.js?v=5";
import { applyFigureProgress, createFigure, figureDurations } from "./figures.js?v=4";

export function mount(view) {
  const host = document.querySelector("#order-arch");
  const sheet = host.closest(".cat-preview");
  const bar = sheet.querySelector(".sheet-bar");
  const hasPlay = Boolean(play.video);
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
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

  // 앱 심볼: 에메랄드 둥근 사각형 + 발주서 표 + 대조 완료 체크
  const symbolSvg = gid => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#55bb8c"/><stop offset="1" stop-color="#23744d"/></linearGradient></defs><rect width="52" height="52" rx="12" fill="url(#${gid})"/><rect x="12.5" y="11.5" width="23" height="28.5" rx="3.6" fill="#fff"/><path d="M17.2 18.6h13.6M17.2 24.2h13.6M17.2 29.8h7.6" stroke="#a9d6be" stroke-width="2.2" stroke-linecap="round"/><circle cx="35.6" cy="35.6" r="10.2" fill="#2a8157"/><circle cx="35.6" cy="35.6" r="8.1" fill="#fff"/><path d="M31.9 35.7l2.6 2.6 4.9-5.2" fill="none" stroke="#2f8f62" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const iconHref = "data:image/svg+xml," + encodeURIComponent(symbolSvg("s"));

  /* ───────────── 문서 구성 ───────────── */
  const playFace = play.video
    ? `<video class="reel-play" muted loop playsinline preload="auto"${play.poster ? ` poster="${esc(play.poster)}"` : ""} src="${esc(play.video)}" aria-label="${esc(play.label)}"></video>`
    : `<div class="reel-placeholder" role="img" aria-label="${esc(play.label)} 자리">
        <span class="reel-placeholder-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>
        <span class="reel-placeholder-note" aria-hidden="true">시연 영상 준비 중</span>
      </div>`;

  host.innerHTML = `<div class="hc-progress" aria-hidden="true"><i></i></div>
  <article class="hc-article">
    <section class="hc-band hc-overview" id="hc-sec-overview" aria-labelledby="hc-title">
      <header class="hc-ov-head">
        <div class="hc-c-bento">
          <div class="hc-c-card hc-c-title-card">
            <div class="hc-title-lockup">
              ${symbolSvg("hc-symbol-grad").replace("<svg ", '<svg class="hc-title-icon" width="52" height="52" aria-hidden="true" focusable="false" ')}
              <h2 id="hc-title">${esc(overview.title)}</h2>
            </div>
            <p class="hc-summary">${overview.summary.map(s => `<span class="hc-sent">${esc(s)}</span>`).join(" ")}</p>
          </div>
          <div class="hc-c-card hc-c-media-card" aria-hidden="true"><div class="hc-c-media-slot"></div></div>
          <div class="hc-c-subrow">
            <div class="hc-c-card hc-c-info-card">
              <dl class="hc-facts">${overview.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
            </div>
            <div class="hc-c-card hc-c-stack-card">
              <div class="hc-c-card-label">기술 스택</div>
              <div class="hc-tech-chips hc-c-stack-grid">${overview.stack.map(s => `<span class="hc-c-stack-item"><i aria-hidden="true"></i>${esc(s)}</span>`).join("")}</div>
            </div>
          </div>
        </div>
      </header>
      <div class="reel-run" id="play">
        <div class="reel-stage">
          <div class="reel-origin" aria-hidden="true"></div>
          <div class="reel-gate">
            <div class="reel-backdrop" aria-hidden="true"><canvas class="reel-ambient" width="96" height="54"></canvas></div>
            <figure class="reel-frame">
              <div class="reel-media">
                <div class="reel-card">
                  <div class="reel-face reel-face-front">
                    <div class="cv-sheet" role="img" aria-label="${esc(overview.coverAlt)}">
                      <img src="${esc(overview.cover)}" width="1600" height="864" alt="" decoding="async">
                    </div>
                  </div>
                  <div class="reel-face reel-face-back">${playFace}</div>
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

    <div class="hc-essay" id="hc-highlights-title" role="region" aria-label="핵심 구현"></div>
  </article>`;

  const article = host.querySelector(".hc-article");
  const overviewEl = article.querySelector(".hc-overview");
  const intro = overviewEl.querySelector(".hc-ov-head");
  const bentoMediaSlot = intro.querySelector(".hc-c-media-slot");
  const mapBand = article.querySelector(".hc-map-section");
  const essay = article.querySelector(".hc-essay");

  // 핵심 구현: 모든 장은 소제목 → 본문 → 도식, 도식 두 개인 장은 본문·도식 쌍을 차례로
  const noteFigures = chapters.flatMap(ch => {
    const dual = ch.blocks.length > 1;
    const story = element("section", `hc-band hc-chapter hc-story${dual ? " is-dual is-copy-first" : ""}`);
    story.id = `hc-sec-${ch.id}`;
    story.dataset.story = ch.id;
    story.setAttribute("aria-labelledby", `hc-ch-${ch.id}`);
    const pin = element("div", "hc-story-pin");
    const title = element("h3", "");
    title.id = `hc-ch-${ch.id}`;
    title.textContent = ch.title;
    pin.append(title);
    const holder = dual ? element("div", "save-examples") : pin;
    if (dual) pin.append(holder);
    const figures = ch.blocks.map(block => {
      const figure = createFigure(block.fig);
      const ids = block.text.map((html, i) => {
        const p = element("p", "");
        p.id = `${block.fig}-description${block.text.length > 1 ? `-${i + 1}` : ""}`;
        p.innerHTML = html;
        (dual ? null : pin)?.append(p);
        return p;
      });
      figure.setAttribute("aria-describedby", ids.map(p => p.id).join(" "));
      if (dual) {
        const example = element("div", "save-example");
        example.append(...ids, figure);
        holder.append(example);
      } else {
        pin.append(figure);
      }
      return { figure, progress: -1, duration: figureDurations[block.fig] || 1300, state: "idle", startAt: 0 };
    });
    story.append(pin);
    essay.append(story);
    return figures;
  });

  // 괄호 영문 코드가 괄호 앞에서 끊기지 않게 "한글(code)조사" 묶음
  for (const p of article.querySelectorAll(".hc-story p")) {
    for (const code of [...p.querySelectorAll("code")]) {
      const prev = code.previousSibling;
      const next = code.nextSibling;
      if (prev?.nodeType !== Node.TEXT_NODE || next?.nodeType !== Node.TEXT_NODE) continue;
      const mPrev = prev.nodeValue.match(/([가-힣·]+)\($/u);
      const mNext = next.nodeValue.match(/^\)([가-힣]*)/u);
      if (!mPrev || !mNext) continue;
      prev.nodeValue = prev.nodeValue.slice(0, mPrev.index);
      const wrap = element("span", "hc-nowrap");
      wrap.append(`${mPrev[1]}(`, code, `)${mNext[1]}`);
      next.nodeValue = next.nodeValue.slice(mNext[0].length);
      p.insertBefore(wrap, next);
    }
  }

  // 짧은 수식어·어절 쌍이 어색하게 끊기지 않도록 비분리 공백 적용
  for (const el of article.querySelectorAll(".hc-summary, .hc-facts dd, .hc-map-hint, .hc-story h3, .hc-story p")) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) textNodes.push(node);
    for (const node of textNodes) {
      let text = node.nodeValue;
      for (const phrase of keepPairs) text = text.replaceAll(phrase, phrase.replaceAll(" ", " "));
      // 가운뎃점 앞뒤에서 줄이 갈리지 않도록 단어 결합 문자 삽입
      text = text.replace(/([가-힣A-Za-z0-9])·(?=[가-힣A-Za-z])/gu, "$1\u2060·\u2060");
      // 묶음·코드 바로 앞 한두 글자 수식어(앱, 새, 판 등)는 뒤 단어와 함께 이동
      const after = node.nextSibling;
      if (after?.nodeType === Node.ELEMENT_NODE && after.matches("code, .hc-nowrap")) {
        text = text.replace(/(^|\s)([가-힣]{1,2}) $/u, "$1$2 ");
      }
      if (text !== node.nodeValue) node.nodeValue = text;
    }
  }

  /* ───────────── 전체 구성 지도 ───────────── */
  const map = mapBand.querySelector(".hc-map");
  const mapHead = mapBand.querySelector(".hc-stage-head");
  const mapHint = mapHead.querySelector(".hc-map-hint");
  const mapApi = mountIsoMap(map, { roles, sections, nodes, trunks, relations, connections }, { signal: view.signal, label: "발주 옵션 비교 앱 전체 구성", iconHref });
  const mapSvg = mapApi.svg;
  const mapCard = mapApi.card;
  const viewBox = mapSvg.viewBox.baseVal;
  map.style.setProperty("--map-aspect", viewBox.width / viewBox.height);
  sheet.dataset.mapStyle = "glass";

  function clearMapSelection() {
    if (mapSvg.contains(document.activeElement) || mapCard.contains(document.activeElement)) document.activeElement.blur();
    if (mapSvg.classList.contains("has-lit") || !mapCard.hidden) mapApi.clear();
  }

  // 설명 카드는 1080px 이상에서 왼쪽 칼럼, 760~1079px에서 지도 바로 아래
  const cardSlot = element("div", "map-card-slot");
  cardSlot.append(mapCard);
  function placeMapCardSlot() {
    if (mapWide.matches) {
      if (cardSlot.parentElement !== mapHead) mapHead.insertBefore(cardSlot, mapHint);
    } else if (cardSlot.parentElement !== mapBand || cardSlot.previousElementSibling !== map) {
      map.after(cardSlot);
    }
  }
  placeMapCardSlot();

  // 좁은 화면: 지도는 보기 전용, 블록 역할은 목록으로
  const mapDetails = element("details", "map-index");
  mapDetails.innerHTML = '<summary>블록별 역할</summary><label>블록 선택 <select></select></label><div class="map-index-sub"></div><p></p>';
  const blockList = mapDetails.querySelector("select");
  for (const node of nodes) blockList.add(new Option(node.label + (node.owner ? ` (${node.owner})` : ""), node.id));
  function describeBlock() {
    const meta = nodes.find(node => node.id === blockList.value);
    mapDetails.querySelector(".map-index-sub").textContent = meta.code;
    mapDetails.querySelector("p").textContent = meta.text;
  }
  blockList.addEventListener("change", describeBlock);
  describeBlock();
  mapBand.append(mapDetails);

  /* ───────────── 소개 표지 → 플레이 16:9 픽셀 전환 ───────────── */
  const run = overviewEl.querySelector(".reel-run");
  const stage = run.querySelector(".reel-stage");
  const backdrop = run.querySelector(".reel-backdrop");
  const ambientCanvas = run.querySelector(".reel-ambient");
  const media = run.querySelector(".reel-media");
  const cardEl = run.querySelector(".reel-card");
  const frontFace = run.querySelector(".reel-face-front");
  const backFace = run.querySelector(".reel-face-back");
  const coverBox = run.querySelector(".cv-sheet");
  const playVideo = run.querySelector(".reel-play");
  const pixelCanvas = run.querySelector(".reel-pixels");

  const PLAY_ASPECT = 1011 / 569;
  const COVER_PLAY_SCALE = 1.24;
  const COVER_STORE_ASPECT = 1024 / 500;
  const PIXEL_OUT_STEPS = [96, 48, 24, 12, 6];
  const PIXEL_IN_STEPS = [6, 12, 24, 48, 96];
  const PIXEL_SEQUENCE = [
    ...PIXEL_OUT_STEPS.map(cols => ({ cols, isCover: true })),
    ...PIXEL_IN_STEPS.map(cols => ({ cols, isCover: false }))
  ];
  let mobilePlayTimer = 0;
  let playAreaActive = false;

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

  const loadImage = src => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    return img;
  };
  const isReady = src => src instanceof HTMLCanvasElement || (src.complete && src.naturalWidth > 0);
  const coverImg = loadImage(overview.cover);
  const posterImg = play.poster ? loadImage(play.poster) : null;

  // 앞면이 16:9 무대에서 차지하는 비율(벤토 슬롯 비율에 맞춰 측정마다 갱신)
  let face = { x: 0, y: 0, w: 1, h: 1 };
  let faceStyle = { pad: 10, outerR: 18, innerR: 11 };
  function setFace(aspect) {
    face = aspect >= PLAY_ASPECT
      ? { x: 0, w: 1, h: PLAY_ASPECT / aspect, y: (1 - PLAY_ASPECT / aspect) / 2 }
      : { y: 0, h: 1, w: aspect / PLAY_ASPECT, x: (1 - aspect / PLAY_ASPECT) / 2 };
    media.style.setProperty("--face-x", (face.x * 100).toFixed(4) + "%");
    media.style.setProperty("--face-y", (face.y * 100).toFixed(4) + "%");
    media.style.setProperty("--face-w", (face.w * 100).toFixed(4) + "%");
    media.style.setProperty("--face-h", (face.h * 100).toFixed(4) + "%");
  }
  function readFaceStyle() {
    const fs = getComputedStyle(frontFace);
    faceStyle = {
      pad: parseFloat(fs.paddingTop) || 10,
      outerR: parseFloat(fs.borderTopLeftRadius) || 18,
      innerR: parseFloat(getComputedStyle(coverBox).borderTopLeftRadius) || 11
    };
  }

  // 비교 표 표지를 픽셀 전환용 캔버스에 같은 비율로 다시 그림(CSS .cv-sheet와 같은 배치)
  const coverCanvas = document.createElement("canvas");
  let coverAspect = 0;
  let coverPainted = false;
  function paintCoverCanvas(aspect) {
    if (coverPainted && Math.abs(aspect - coverAspect) < .002) return coverCanvas;
    if (!isReady(coverImg)) return null;
    const h = 360;
    const w = Math.max(2, Math.round(h * aspect));
    coverCanvas.width = w;
    coverCanvas.height = h;
    const ctx = coverCanvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#edf6f1");
    grad.addColorStop(1, "#eef2f7");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    const imgH = h * .84;
    const imgW = w * .9;
    const x = (w - imgW) / 2;
    const y = (h - imgH) / 2;
    const r = h * .03;
    ctx.save();
    ctx.shadowColor = "rgba(24, 38, 53, .10)";
    ctx.shadowBlur = h * .07;
    ctx.shadowOffsetY = h * .032;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, imgW, imgH, r) : ctx.rect(x, y, imgW, imgH);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();
    // object-fit: cover + 왼쪽 위 기준과 같은 잘림
    const nw = coverImg.naturalWidth, nh = coverImg.naturalHeight;
    const scale = Math.max(imgW / nw, imgH / nh);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, imgW, imgH, r) : ctx.rect(x, y, imgW, imgH);
    ctx.clip();
    ctx.drawImage(coverImg, 0, 0, imgW / scale, imgH / scale, x, y, imgW, imgH);
    ctx.restore();
    coverAspect = aspect;
    coverPainted = true;
    return coverCanvas;
  }

  // 영상 포스터가 없을 때 플레이 쪽 전환 목표: 빈 글래스 프레임과 같은 모양
  const placeholderCanvas = document.createElement("canvas");
  (function paintPlaceholder() {
    const w = 320, h = 180;
    placeholderCanvas.width = w;
    placeholderCanvas.height = h;
    const ctx = placeholderCanvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#f1f8f4");
    grad.addColorStop(1, "#eef2f8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 - 8, 18, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w / 2 - 4.5, h / 2 - 15);
    ctx.lineTo(w / 2 + 7, h / 2 - 8);
    ctx.lineTo(w / 2 - 4.5, h / 2 - 1);
    ctx.closePath();
    ctx.fillStyle = "rgba(47, 143, 98, .78)";
    ctx.fill();
  })();
  const playSource = () => (posterImg && isReady(posterImg) ? posterImg : placeholderCanvas);

  // 밝은 격자 무대 위 은은한 배경 빛을 1회만 구워 프레임 드롭 방지
  function bakeAmbientBackdrop() {
    const ctx = ambientCanvas.getContext("2d");
    if (!ctx) return;
    const W = ambientCanvas.width;
    const H = ambientCanvas.height;
    const source = posterImg && isReady(posterImg) ? posterImg : paintCoverCanvas(coverAspect || COVER_STORE_ASPECT);
    ctx.clearRect(0, 0, W, H);
    if (!source) return;
    const tiny = document.createElement("canvas");
    tiny.width = 20;
    tiny.height = 12;
    const tctx = tiny.getContext("2d");
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(source, 0, 0, 20, 12);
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

  // 표지 단계는 앞면 위치, 플레이 단계는 16:9 전체에 같은 글래스 프레임을 그린 뒤 안쪽만 픽셀화
  function drawPixelFrame(cols, isCover) {
    if (!pixelCtx) return false;
    const W = pixelCanvas.width;
    const H = pixelCanvas.height;
    const scale = W / Math.max(1, pixelCssW);
    const f = isCover ? face : { x: 0, y: 0, w: 1, h: 1 };
    const destX = Math.round(W * f.x);
    const destY = Math.round(H * f.y);
    const destW = Math.round(W * f.w);
    const destH = Math.round(H * f.h);
    const pad = Math.round(faceStyle.pad * scale);
    const outerR = Math.round(faceStyle.outerR * scale);
    const innerR = Math.round(faceStyle.innerR * scale);
    const innerX = destX + pad;
    const innerY = destY + pad;
    const innerW = Math.max(2, destW - pad * 2);
    const innerH = Math.max(2, destH - pad * 2);
    const source = isCover ? paintCoverCanvas(innerW / innerH) : playSource();
    if (!source || !isReady(source)) return false;
    const rows = Math.max(1, Math.round(cols * innerH / Math.max(1, innerW)));
    pixelTiny.width = cols;
    pixelTiny.height = rows;
    pixelTinyCtx.imageSmoothingEnabled = true;
    pixelTinyCtx.drawImage(source, 0, 0, cols, rows);

    pixelCtx.clearRect(0, 0, W, H);
    // 전환 중에도 글래스 외곽 프레임을 유지해 표지·영상 간 깜빡임 방지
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
    pixelState = "cover";
    pixelCanvas.classList.remove("on");
    cardEl.style.opacity = "1";
    backFace.style.opacity = "0";
    media.classList.remove("is-playing");
  }
  function showPlay() {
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
    lastDrawnStep = -1;
    showCover();
    syncPlayVideo(false);
  }

  function snapPixelToPlay() {
    pixelToken++;
    clearTimeout(pixelTimer);
    pixelTimer = 0;
    lastDrawnStep = -1;
    showPlay();
  }

  // 좁은 화면: 플레이 영역이 보이고 1.1초 뒤 같은 10단계 전환을 시간 기준으로 재생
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
      const cur = PIXEL_SEQUENCE[idx];
      if (!drawPixelFrame(cur.cols, cur.isCover)) {
        pixelTimer = setTimeout(step, 40);
        return;
      }
      if (idx === 0) {
        pixelCanvas.classList.add("on");
        cardEl.style.opacity = "0";
      }
      idx++;
      if (idx < PIXEL_SEQUENCE.length) {
        pixelTimer = setTimeout(step, cur.isCover ? 65 : 75);
      } else {
        showPlay();
        pixelCanvas.classList.add("on");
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

  const onAssetLoad = () => {
    coverPainted = false;
    bakeAmbientBackdrop();
    if (filmMode && dimensions && pixelState === "transitioning") {
      lastDrawnStep = -1;
      paintReel(visualP, true);
    }
  };
  for (const img of [coverImg, posterImg].filter(Boolean)) {
    if (!img.complete) view.listen(img, "load", onAssetLoad, { once: true });
  }
  bakeAmbientBackdrop();

  function paintReel(p, force = false) {
    if (!filmMode || !dimensions) return;
    if (!force && lastPaintedP === p) return;
    lastPaintedP = p;
    const { x, startMediaY, startScale, endX, endY } = dimensions;
    const expand = ease(p);
    const scale = mix(startScale, 1, expand);
    const fx = mix(x, endX, expand);
    const fy = mix(startMediaY, endY, expand);
    stage.style.setProperty("--open", expand.toFixed(4));
    media.style.transform = `translate3d(${fx.toFixed(2)}px, ${fy.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
    backdrop.style.opacity = ease(clamp(p * 1.35)).toFixed(4);
    intro.style.opacity = (1 - ease(clamp(p * 3.2))).toFixed(4);
    intro.style.pointerEvents = p > .15 ? "none" : "";

    // 스크롤 시작(0.03)부터 전체 화면 안착(0.965)까지 표지 역순 → 플레이 정순 10단계를 이동과 한 호흡으로 진행
    if (p <= .03) {
      if (pixelState !== "cover" || force) {
        lastDrawnStep = -1;
        showCover();
        syncPlayVideo(false);
      }
    } else if (p >= .965) {
      if (pixelState !== "play" || force) {
        lastDrawnStep = -1;
        showPlay();
        syncPlayVideo(true);
      }
    } else {
      const norm = (p - .03) / (.965 - .03);
      const stepIdx = Math.min(PIXEL_SEQUENCE.length - 1, Math.floor(norm * PIXEL_SEQUENCE.length));
      pixelState = "transitioning";
      if (force || stepIdx !== lastDrawnStep) {
        const cur = PIXEL_SEQUENCE[stepIdx];
        if (drawPixelFrame(cur.cols, cur.isCover)) {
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
      // 벤토 슬롯은 스크롤되는 소개 안에 있으므로 sticky 무대 대신 같은 좌표계(run) 기준으로 계산해 스크롤 중 재측정·새로고침 때 밀림 방지
      const runRect = run.getBoundingClientRect();
      const box = bentoMediaSlot.getBoundingClientRect();
      const slotAspect = box.width / Math.max(1, box.height);
      // 표지 앞면이 슬롯을 정확히 덮는 16:9 무대 크기
      const startW = Math.max(box.width, box.height * PLAY_ASPECT);
      const endW = Math.min(Math.round(startW * COVER_PLAY_SCALE), Math.round(width * .84), Math.round(height * .78 * PLAY_ASPECT), 1011);
      const endH = endW / PLAY_ASPECT;
      stage.style.setProperty("--end-w", endW + "px");
      setFace(slotAspect);
      readFaceStyle();
      resizePixelCanvas(endW, endH);
      const startScale = startW / endW;
      const startH = startW / PLAY_ASPECT;
      dimensions = {
        width, height, barH,
        runStartY: window.scrollY + runRect.top - barH,
        travel: Math.max(1, run.offsetHeight - height),
        x: (box.left - runRect.left) - face.x * startW,
        startMediaY: (box.top - runRect.top) - face.y * startH,
        startScale, endW, endH,
        endX: (width - endW) / 2,
        endY: (height - endH) / 2
      };
    } else {
      cancelAnimationFrame(reelRaf);
      reelRaf = 0;
      stage.style.removeProperty("--end-w");
      media.style.transform = "";
      backdrop.style.transform = "";
      backdrop.style.opacity = "";
      intro.style.opacity = "";
      intro.style.pointerEvents = "";
      setFace(COVER_STORE_ASPECT);
      readFaceStyle();
      const endW = media.getBoundingClientRect().width || Math.min(width * .92, 1011);
      const endH = endW / PLAY_ASPECT;
      resizePixelCanvas(endW, endH);
      if (hasPlay && motion.matches) snapPixelToPlay();
      else resetPixelToCover();
      dimensions = { width, height, barH, runStartY: 0, travel: 1, x: 0, startMediaY: 0, startScale: 1, endW, endH, endX: 0, endY: 0 };
    }
    coverPainted = false;
    if (previousFilm !== undefined && previousFilm !== filmMode && currentSection === "#play") {
      scrollToHash("#play", true);
    }
    syncReelTarget(true);
    schedule();
  }

  /* ───────────── 핵심 구현 도식 재생 ───────────── */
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
        const reached = (mid <= triggerY && rect.bottom > dimensions.barH + 24) || (atBottom && rect.top < height);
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

  /* ───────────── 목차·진행선·지도 조립 ───────────── */
  const points = hasPlay ? [overviewEl, run, mapBand, essay] : [overviewEl, mapBand, essay];
  const progressBar = host.querySelector(".hc-progress");
  // 진행선을 상단 바 내부 하단에 붙여 끝단 바운스 스크롤 때 상단 바에서 분리되지 않게 고정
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
    if (motion.matches || mapFramed) setMapAssembled(true);
    else if (mapOffscreen) setMapAssembled(false);
    updateNotes();
    let selected = 0;
    points.forEach((s, i) => { if (s.getBoundingClientRect().top < dimensions.barH + viewport * .28) selected = i; });
    if (hasPlay && filmMode && selected <= 1) selected = phase > .1 ? 1 : 0;
    nav.forEach((a, k) => k === selected ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"));
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - viewport);
    progressLine.style.transform = `scaleX(${window.scrollY / maxScroll})`;
    captureResizeAnchor(selected);
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(draw); }

  // 창 크기를 바꾸면 위쪽 소개·플레이 높이가 달라져 보던 위치가 밀리므로, 화면 상단 요소 기준으로 위치 유지
  // 플레이 구간은 measure()의 기존 복귀 처리를 따름
  let resizeAnchor = null;
  const RESIZE_ANCHOR_TARGETS = "h2, h3, p, figure, .hc-map, .map-card-slot";
  function captureResizeAnchor(selected) {
    resizeAnchor = null;
    if (window.scrollY < 4 || selected <= (hasPlay ? 1 : 0)) return;
    // 구간·도식은 해상도별 여백·비율로 높이가 달라지므로, 바 아래에서 시작하는 첫 본문 요소를 기준으로 삼음
    const barBottom = dimensions.barH;
    let el = null;
    let straddle = null;
    for (const c of host.querySelectorAll(RESIZE_ANCHOR_TARGETS)) {
      const r = c.getBoundingClientRect();
      if (r.bottom <= barBottom) continue;
      if (r.top >= barBottom - 1) { el = c; break; }
      straddle = c;
    }
    // 긴 도식이 상단을 채워 다음 요소가 멀면 걸쳐 있는 요소 기준
    if (straddle && (!el || el.getBoundingClientRect().top > barBottom + window.innerHeight * .4)) el = straddle;
    el ||= points[selected];
    resizeAnchor = { el, top: el.getBoundingClientRect().top };
  }
  function onResize() {
    const anchor = resizeAnchor;
    measure();
    if (!anchor?.el.isConnected) return;
    const delta = anchor.el.getBoundingClientRect().top - anchor.top;
    if (Math.abs(delta) < 1) return;
    const top = window.scrollY + delta;
    softCatch.bypassForNav(top);
    window.scrollTo({ top, behavior: "instant" });
  }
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
    // 마우스 클릭 뒤 포커스 표시가 남지 않게 해제(키보드 이동은 유지)
    if (e.detail > 0) link.blur();
    history.replaceState(history.state, "", link.hash);
    scrollToHash(link.hash);
    if (link.classList.contains("skip")) host.focus({ preventScroll: true });
  });
  view.listen(window, "scroll", () => { syncReelTarget(); schedule(); }, { passive: true });
  view.listen(window, "resize", onResize);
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
  // 표지 이미지가 늦게 디코딩돼 벤토 높이가 바뀌는 경우 대비
  view.listen(window, "load", () => measure(), { once: true });

  view.onLeave(() => {
    [raf, reelRaf, noteRaf].forEach(cancelAnimationFrame);
    [mobilePlayTimer, mapInteractTimer, pixelTimer].forEach(clearTimeout);
  });
}
