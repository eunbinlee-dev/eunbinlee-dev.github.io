// 작품 상세 공통 실행: 소개 벤토 → 플레이 16:9 픽셀 전환 → 전체 구성 지도 조립 → 핵심 구현 도식 1회 재생
// 기준 완성본(우리집 행복한 고양이)의 동작을 작품별 설정(cfg)으로 받도록 일반화
import { mountIsoMap } from "./iso_map.js?v=6f7708c03d4e4e70";
import { mountMapGlassStyle } from "./map_glass.js?v=6f7708c03d4e4e70";
import { applyFigureProgress } from "./figure_kit.js?v=6f7708c03d4e4e70";
import { mountSoftCatch } from "./soft_catch.js?v=6f7708c03d4e4e70";

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const wide = matchMedia("(min-width: 1080px) and (min-height: 580px)");
const mapWide = matchMedia("(min-width: 1080px)");
const clamp = n => Math.max(0, Math.min(1, n));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const element = (tag, className) => Object.assign(document.createElement(tag), { className });
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const PLAY_ASPECT = 1011 / 569;
const COVER_PLAY_SCALE = 1.24;
const PIXEL_OUT_STEPS = [96, 48, 24, 12, 6];
const PIXEL_IN_STEPS = [6, 12, 24, 48, 96];
const PIXEL_SEQUENCE = [
  ...PIXEL_OUT_STEPS.map(cols => ({ cols, isCover: true })),
  ...PIXEL_IN_STEPS.map(cols => ({ cols, isCover: false }))
];
const MAP_INTERACT_DELAY = 1360;

function loadImage(src) {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  return img;
}
const ready = img => img && img.complete && img.naturalWidth > 0;

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

// object-fit: cover 방식으로 이미지 일부를 잘라 그림
function drawCover(ctx, img, x, y, w, h, focusY = .5) {
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const s = Math.max(w / iw, h / ih);
  const sw = w / s, sh = h / s;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) * focusY, sw, sh, x, y, w, h);
}

export function mountDetailPage(view, cfg) {
  const host = document.querySelector("#detail-main");
  const sheet = host.closest(".dt-page");
  const bar = sheet.querySelector(".sheet-bar");
  const hasPlay = Boolean(cfg.play?.video);
  if (!hasPlay) {
    sheet.classList.add("no-play");
    bar.querySelector('nav a[href="#play"]')?.remove();
  }
  const nav = [...bar.querySelectorAll("nav a")];
  const accent = () => getComputedStyle(sheet).getPropertyValue("--accent").trim() || "#4b7796";
  const accentRgb = () => getComputedStyle(sheet).getPropertyValue("--accent-rgb").trim() || "75, 119, 150";

  /* ── 1) 화면 골격 ─────────────────────────────────────────────── */
  const chapterHtml = ch => {
    const dual = ch.blocks.length > 1;
    return `<section class="hc-band hc-chapter hc-story${dual ? " is-dual is-copy-first" : ""}" id="hc-sec-${ch.id}" data-story="${ch.id}" aria-labelledby="hc-ch-${ch.id}">
      <div class="hc-story-pin"><h3 id="hc-ch-${ch.id}">${ch.title}</h3>${dual ? '<div class="save-examples"></div>' : ""}</div>
    </section>`;
  };
  host.innerHTML = `<div class="hc-progress" aria-hidden="true"><i></i></div>
  <article class="hc-article">
    <section class="hc-band hc-overview" id="hc-sec-overview" aria-labelledby="hc-title">
      <header class="hc-ov-head">
        <div class="hc-c-bento">
          <div class="hc-c-card hc-c-title-card">
            <div class="hc-title-lockup">
              <img class="hc-title-icon" src="${cfg.icon.src}" width="52" height="52" alt="" aria-hidden="true">
              <h2 id="hc-title">${esc(cfg.title)}</h2>
            </div>
            <p class="hc-summary"></p>
          </div>
          <div class="hc-c-card hc-c-media-card" aria-hidden="true"><div class="hc-c-media-slot"></div></div>
          <div class="hc-c-subrow">
            <div class="hc-c-card hc-c-info-card">
              <dl class="hc-facts">${cfg.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
            </div>
            <div class="hc-c-card hc-c-stack-card">
              <div class="hc-c-card-label">기술 스택</div>
              <div class="hc-tech-chips hc-c-stack-grid">${cfg.stack.map(s => `<span class="hc-c-stack-item"><i aria-hidden="true"></i>${s}</span>`).join("")}</div>
            </div>
          </div>
        </div>
      </header>
      <div class="reel-run" id="play">
        <div class="reel-stage">
          <div class="reel-origin" aria-hidden="true"></div>
          <div class="reel-gate">
            <div class="reel-backdrop" aria-hidden="true"><canvas class="reel-ambient" width="96" height="54" aria-hidden="true"></canvas></div>
            <figure class="reel-frame">
              <div class="reel-media">
                <div class="reel-card">
                  <div class="reel-face reel-face-front"><canvas class="reel-cover" role="img" aria-label="${esc(cfg.cover.alt)}"></canvas></div>
                  <div class="reel-face reel-face-back">${cfg.play.video
                    ? `<video class="reel-play" muted loop playsinline preload="auto"${cfg.play.poster ? ` poster="${cfg.play.poster}"` : ""} src="${cfg.play.video}" aria-label="${esc(cfg.play.alt)}"></video>`
                    : `<canvas class="reel-play is-placeholder" role="img" aria-label="${esc(cfg.play.placeholder)}"></canvas>`}</div>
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
      ${cfg.chapters.map(chapterHtml).join("")}
    </div>
  </article>`;

  const article = host.querySelector(".hc-article");
  const overview = article.querySelector(".hc-overview");
  const intro = overview.querySelector(".hc-ov-head");
  const bentoMediaSlot = intro.querySelector(".hc-c-media-slot");
  const run = overview.querySelector(".reel-run");
  const stage = run.querySelector(".reel-stage");
  const backdrop = run.querySelector(".reel-backdrop");
  const ambientCanvas = run.querySelector(".reel-ambient");
  const media = run.querySelector(".reel-media");
  const cardEl = run.querySelector(".reel-card");
  const frontFace = run.querySelector(".reel-face-front");
  const backFace = run.querySelector(".reel-face-back");
  const coverCanvas = run.querySelector(".reel-cover");
  const playEl = run.querySelector(".reel-play");
  const playVideo = playEl.tagName === "VIDEO" ? playEl : null;
  const pixelCanvas = run.querySelector(".reel-pixels");
  const mapBand = article.querySelector(".hc-map-section");
  const essay = article.querySelector(".hc-essay");

  // 소개 요약: 문장 단위 줄바꿈
  const summaryEl = intro.querySelector(".hc-summary");
  cfg.summary.forEach((part, i) => {
    if (i > 0) summaryEl.append(" ");
    summaryEl.append(Object.assign(element("span", "hc-sent"), { textContent: part }));
  });

  /* ── 2) 핵심 구현: 모든 장을 소제목 → 본문 → 도식 순서로 배치 ───────────── */
  const noteFigures = [];
  for (const ch of cfg.chapters) {
    const section = essay.querySelector(`#hc-sec-${ch.id}`);
    const column = section.querySelector(".hc-story-pin");
    const examples = section.querySelector(".save-examples");
    for (const block of ch.blocks) {
      const parts = Array.isArray(block.text) ? block.text : [block.text];
      const figure = block.figure();
      const ps = parts.map((html, i) => {
        const p = element("p", "");
        p.innerHTML = html;
        p.id = `${figure.dataset.fig}-description${parts.length > 1 ? `-${i + 1}` : ""}`;
        return p;
      });
      figure.setAttribute("aria-describedby", ps.map(p => p.id).join(" "));
      if (examples) {
        const example = element("div", "save-example");
        example.append(...ps, figure);
        examples.append(example);
      } else {
        column.append(...ps, figure);
      }
      noteFigures.push({ figure, progress: -1, duration: block.duration || 1350, state: "idle", startAt: 0 });
    }
  }

  // 괄호 영문 코드가 괄호 앞에서 끊기지 않게 묶음
  if (cfg.nowrapTerms?.length) {
    const termRx = new RegExp(`(${cfg.nowrapTerms.join("|")})\\($`, "u");
    for (const p of essay.querySelectorAll(".hc-story p")) {
      for (const code of [...p.querySelectorAll("code")]) {
        const prev = code.previousSibling;
        const next = code.nextSibling;
        if (prev?.nodeType !== Node.TEXT_NODE || next?.nodeType !== Node.TEXT_NODE) continue;
        const mPrev = prev.nodeValue.match(termRx);
        const mNext = next.nodeValue.match(/^\)([가-힣]*)/u);
        if (!mPrev || !mNext) continue;
        prev.nodeValue = prev.nodeValue.slice(0, mPrev.index);
        const wrap = element("span", "hc-nowrap");
        wrap.append(`${mPrev[1]}(`, code, `)${mNext[1]}`);
        next.nodeValue = next.nodeValue.slice(mNext[0].length);
        p.insertBefore(wrap, next);
      }
    }
  }

  /* ── 3) 전체 구성 지도 ─────────────────────────────────────────── */
  const content = cfg.map.content;
  const map = mapBand.querySelector(".hc-map");
  const mapHead = mapBand.querySelector(".hc-stage-head");
  const mapHint = mapHead.querySelector(".hc-map-hint");
  const iso = mountIsoMap(map, content, { label: cfg.map.label });
  view.onLeave(() => iso.destroy());
  const mapSvg = iso.svg;
  const mapCard = iso.card;
  const nodeById = new Map(content.nodes.map(node => [node.id, node]));
  const viewBox = mapSvg.viewBox.baseVal;
  map.style.setProperty("--map-aspect", viewBox.width / viewBox.height);
  const zoneCount = new Map();
  for (const block of map.querySelectorAll("[data-node]")) {
    const zone = nodeById.get(block.dataset.node).plate;
    block.dataset.assembly = zone;
    const idx = zoneCount.get(zone) || 0;
    zoneCount.set(zone, idx + 1);
    if (zone !== "control") block.style.setProperty("--stagger", `${idx * 28}ms`);
  }
  for (const floor of map.querySelectorAll("[data-section]")) floor.dataset.assembly = floor.dataset.section;
  [...map.querySelectorAll(".trunk")].forEach((trunk, i) => {
    trunk.setAttribute("pathLength", "1");
    trunk.style.setProperty("--td", (cfg.map.trunkDelays?.[trunk.dataset.trunk]) || `${360 + i * 52}ms`);
  });
  mountMapGlassStyle(sheet, mapSvg, content, cfg.map.hubArt);

  function clearMapSelection() {
    if (mapSvg.contains(document.activeElement)) document.activeElement.blur();
    if (mapSvg.classList.contains("has-lit") || !mapCard.hidden) {
      mapSvg.dispatchEvent(new PointerEvent("pointerleave"));
      iso.select(null);
    }
  }

  // 설명 카드: 1080px 이상은 제목 아래 고정 칸, 760～1079px은 지도 바로 아래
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
  let enhancingCard = false;
  view.observe(() => {
    if (enhancingCard || mapCard.hidden) return;
    const h3 = mapCard.querySelector(":scope > h3");
    if (!h3) return;
    enhancingCard = true;
    const head = element("div", "iso-card-head");
    const titleWrap = element("div", "");
    titleWrap.append(h3);
    const activeNode = mapSvg.querySelector('[data-node][aria-pressed="true"]');
    const meta = activeNode ? nodeById.get(activeNode.dataset.node) : null;
    if (meta?.code) titleWrap.append(Object.assign(element("div", "iso-card-sub"), { textContent: meta.code }));
    const closeBtn = element("button", "iso-card-close");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "설명 닫기");
    closeBtn.textContent = "×";
    closeBtn.addEventListener("click", clearMapSelection);
    head.append(titleWrap, closeBtn);
    mapCard.prepend(head);
    enhancingCard = false;
  }).observe(mapCard, { childList: true });

  // 759px 이하: 접이식 블록 목록
  const mapDetails = element("details", "map-index");
  mapDetails.innerHTML = '<summary>블록별 역할</summary><label>블록 선택 <select></select></label><div class="map-index-sub"></div><p></p>';
  const blockList = mapDetails.querySelector("select");
  for (const node of content.nodes) blockList.add(new Option(node.label, node.id));
  function describeBlock() {
    const meta = nodeById.get(blockList.value);
    mapDetails.querySelector(".map-index-sub").textContent = meta.code || "";
    mapDetails.querySelector("p").textContent = meta.text;
  }
  blockList.addEventListener("change", describeBlock);
  describeBlock();
  mapBand.append(mapDetails);

  /* ── 4) 짧은 어절 쌍·단위가 어색하게 끊기지 않게 비분리 공백 적용 ─────────── */
  const keepPairs = [...(cfg.keepPairs || [])].sort((a, b) => b.length - a.length);
  for (const el of article.querySelectorAll(".hc-summary, .hc-facts dd, .hc-map-hint, .hc-story h3, .hc-story p, .map-index p, .map-index-sub")) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) textNodes.push(node);
    for (const node of textNodes) {
      let text = node.nodeValue;
      for (const phrase of keepPairs) text = text.replaceAll(phrase, phrase.replaceAll(" ", " "));
      if (text !== node.nodeValue) node.nodeValue = text;
    }
  }
  // 지도 설명 카드도 같은 규칙으로 표시
  const keepText = text => keepPairs.reduce((t, phrase) => t.replaceAll(phrase, phrase.replaceAll(" ", " ")), text);
  for (const node of content.nodes) node.text = keepText(node.text);
  describeBlock();

  /* ── 5) 표지·플레이 면 그리기 ─────────────────────────────────── */
  const coverImages = cfg.cover.images.map(loadImage);
  const posterImg = cfg.play.poster ? loadImage(cfg.play.poster) : null;
  const playSource = posterImg || playEl; // 영상이 없으면 자리 표시 캔버스를 전환 끝 화면으로 사용
  let coverBox = { left: 0, top: 0, w: 1, h: 1 };

  function paintCover() {
    const rect = frontFace.getBoundingClientRect();
    const st = getComputedStyle(frontFace);
    const pad = parseFloat(st.paddingLeft) || 0;
    // 변환 배율을 되돌려 실제 CSS 크기로 계산
    const scale = rect.width / Math.max(1, frontFace.offsetWidth);
    const cssW = Math.max(2, frontFace.offsetWidth - pad * 2);
    const cssH = Math.max(2, frontFace.offsetHeight - pad * 2);
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = Math.round(cssW * dpr), H = Math.round(cssH * dpr);
    if (coverCanvas.width !== W || coverCanvas.height !== H) { coverCanvas.width = W; coverCanvas.height = H; }
    const ctx = coverCanvas.getContext("2d");
    if (!ctx) return;
    cfg.cover.paint(ctx, W, H, dpr, coverImages);
    void scale;
  }

  function paintPlaceholder() {
    if (playVideo) return;
    const pad = parseFloat(getComputedStyle(backFace).paddingLeft) || 0;
    const cssW = Math.max(2, backFace.offsetWidth - pad * 2);
    const cssH = Math.max(2, backFace.offsetHeight - pad * 2);
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = Math.round(cssW * dpr), H = Math.round(cssH * dpr);
    if (playEl.width !== W || playEl.height !== H) { playEl.width = W; playEl.height = H; }
    const ctx = playEl.getContext("2d");
    if (!ctx) return;
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#f2f6f9");
    bg.addColorStop(1, "#e3ebf1");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // 세로형 화면 윤곽 + 재생 표시 + 짧은 안내
    const ph = H * .72, pw = ph * 9 / 16;
    const px = (W - pw) / 2, py = (H - ph) / 2 - H * .03;
    ctx.save();
    ctx.shadowColor = "rgba(24, 38, 53, .10)";
    ctx.shadowBlur = 22 * dpr;
    ctx.shadowOffsetY = 8 * dpr;
    roundRectPath(ctx, px, py, pw, ph, 16 * dpr);
    ctx.fillStyle = "rgba(255, 255, 255, .9)";
    ctx.fill();
    ctx.restore();
    roundRectPath(ctx, px, py, pw, ph, 16 * dpr);
    ctx.strokeStyle = "rgba(34, 52, 68, .10)";
    ctx.lineWidth = dpr;
    ctx.stroke();
    const cx = W / 2, cy = py + ph / 2;
    ctx.fillStyle = `rgba(${accentRgb()}, .12)`;
    ctx.beginPath();
    ctx.arc(cx, cy, 19 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent();
    ctx.beginPath();
    ctx.moveTo(cx - 5 * dpr, cy - 7 * dpr);
    ctx.lineTo(cx + 8 * dpr, cy);
    ctx.lineTo(cx - 5 * dpr, cy + 7 * dpr);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#6c7a88";
    ctx.font = `600 ${Math.round(12.5 * dpr)}px Pretendard, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(cfg.play.placeholder, cx, py + ph + 14 * dpr);
  }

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

  // 밝은 격자 무대 위 은은한 배경 빛을 1회만 구워 프레임 드롭 방지
  function bakeAmbientBackdrop() {
    const ctx = ambientCanvas.getContext("2d");
    const src = posterImg && ready(posterImg) ? posterImg : (!posterImg && playEl.width > 2 ? playEl : null);
    if (!ctx || !src) return;
    const W = ambientCanvas.width, H = ambientCanvas.height;
    ctx.clearRect(0, 0, W, H);
    const tiny = document.createElement("canvas");
    tiny.width = 20;
    tiny.height = 12;
    const tctx = tiny.getContext("2d");
    tctx.imageSmoothingQuality = "high";
    tctx.drawImage(src, 0, 0, 20, 12);
    ctx.save();
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = .26;
    if ("filter" in ctx) ctx.filter = "blur(9px) saturate(1.12) brightness(1.16)";
    ctx.drawImage(tiny, -6, -6, W + 12, H + 12);
    ctx.restore();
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
  if (posterImg && !ready(posterImg)) view.listen(posterImg, "load", bakeAmbientBackdrop, { once: true });

  /* ── 6) 표지 → 플레이 10단계 픽셀 전환 ─────────────────────────── */
  const pixelCtx = pixelCanvas.getContext("2d");
  const pixelTiny = document.createElement("canvas");
  const pixelTinyCtx = pixelTiny.getContext("2d");
  let pixelState = "cover"; // "cover" | "transitioning" | "play"
  let lastDrawnStep = -1;
  let pixelToken = 0;
  let pixelTimer = 0;
  let pixelCssW = 871;

  function resizePixelCanvas(w, h) {
    pixelCssW = Math.max(1, w);
    const dpr = Math.min(2, devicePixelRatio || 1);
    const pw = Math.max(2, Math.round(w * dpr));
    const ph = Math.max(2, Math.round(h * dpr));
    if (pixelCanvas.width !== pw || pixelCanvas.height !== ph) {
      pixelCanvas.width = pw;
      pixelCanvas.height = ph;
      lastDrawnStep = -1;
    }
  }

  const sourceReady = src => src instanceof HTMLCanvasElement ? src.width > 2 : ready(src);

  function drawPixelFrame(src, cols, isCover) {
    if (!pixelCtx || !sourceReady(src)) return false;
    const W = pixelCanvas.width;
    const H = pixelCanvas.height;
    const scale = W / Math.max(1, pixelCssW);
    // 표지 단계는 16:9 무대 안 표지 영역에, 플레이 단계는 무대 전체에 그림
    const destX = isCover ? Math.round(W * coverBox.left) : 0;
    const destY = isCover ? Math.round(H * coverBox.top) : 0;
    const destW = isCover ? Math.round(W * coverBox.w) : W;
    const destH = isCover ? Math.round(H * coverBox.h) : H;
    const pad = Math.round(10 * scale);
    const innerW = Math.max(2, destW - pad * 2);
    const innerH = Math.max(2, destH - pad * 2);
    const rows = Math.max(1, Math.round(cols * innerH / Math.max(1, innerW)));
    pixelTiny.width = cols;
    pixelTiny.height = rows;
    pixelTinyCtx.imageSmoothingEnabled = true;
    pixelTinyCtx.drawImage(src, 0, 0, cols, rows);
    pixelCtx.clearRect(0, 0, W, H);
    // 전환 중에도 흰 글래스 외곽 프레임을 유지해 표지·영상 간 깜빡임 방지
    pixelCtx.save();
    roundRectPath(pixelCtx, destX, destY, destW, destH, Math.round(18 * scale));
    pixelCtx.fillStyle = "rgba(255, 255, 255, 0.88)";
    pixelCtx.fill();
    pixelCtx.strokeStyle = "rgba(255, 255, 255, 0.98)";
    pixelCtx.lineWidth = Math.max(1, scale);
    pixelCtx.stroke();
    pixelCtx.restore();
    pixelCtx.save();
    roundRectPath(pixelCtx, destX + pad, destY + pad, innerW, innerH, Math.round(11 * scale));
    pixelCtx.clip();
    pixelCtx.imageSmoothingEnabled = false;
    pixelCtx.drawImage(pixelTiny, 0, 0, cols, rows, destX + pad, destY + pad, innerW, innerH);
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

  // 좁은 화면: 화면에 들어오고 잠시 뒤 같은 10단계를 시간 기준으로 재생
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
      if (!sourceReady(coverCanvas) || !sourceReady(playSource)) {
        pixelTimer = setTimeout(step, 40);
        return;
      }
      const cur = PIXEL_SEQUENCE[idx];
      if (idx === 0) {
        pixelCanvas.classList.add("on");
        cardEl.style.opacity = "0";
      }
      drawPixelFrame(cur.isCover ? coverCanvas : playSource, cur.cols, cur.isCover);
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

  const repaintOnLoad = () => {
    paintCover();
    if (filmMode && dimensions && pixelState === "transitioning") {
      lastDrawnStep = -1;
      paintReel(visualP, true);
    }
  };
  coverImages.forEach(img => { if (!ready(img)) view.listen(img, "load", repaintOnLoad, { once: true }); });

  function paintReel(p, force = false) {
    if (!filmMode || !dimensions) return;
    if (!force && lastPaintedP === p) return;
    lastPaintedP = p;
    const { startX, startY, startScale, endX, endY } = dimensions;
    const expand = ease(p);
    const scale = mix(startScale, 1, expand);
    stage.style.setProperty("--open", expand.toFixed(4));
    media.style.transform = `translate3d(${mix(startX, endX, expand).toFixed(2)}px, ${mix(startY, endY, expand).toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
    backdrop.style.opacity = ease(clamp(p * 1.35)).toFixed(4);
    intro.style.opacity = (1 - ease(clamp(p * 3.2))).toFixed(4);
    intro.style.pointerEvents = p > .15 ? "none" : "";

    // 스크롤 시작(p > 0.03)과 동시에 10단계 픽셀 전환, 전체 화면 안착(p >= 0.965) 순간 선명하게 켜짐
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
        if (drawPixelFrame(cur.isCover ? coverCanvas : playSource, cur.cols, cur.isCover)) {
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
    // 빠른 휠 기준 약 0.72초 동안 이동과 10단계 픽셀 전환이 한 호흡으로 끝남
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

  // 16:9 무대 안에서 소개 표지 슬롯과 같은 비율의 가운데 영역(contain)
  function setCoverBox(aspect) {
    coverBox = aspect >= PLAY_ASPECT
      ? { left: 0, w: 1, h: PLAY_ASPECT / aspect, top: (1 - PLAY_ASPECT / aspect) / 2 }
      : { top: 0, h: 1, w: aspect / PLAY_ASPECT, left: (1 - aspect / PLAY_ASPECT) / 2 };
    frontFace.style.setProperty("--cover-left", (coverBox.left * 100).toFixed(4) + "%");
    frontFace.style.setProperty("--cover-top", (coverBox.top * 100).toFixed(4) + "%");
    frontFace.style.setProperty("--cover-w", (coverBox.w * 100).toFixed(4) + "%");
    frontFace.style.setProperty("--cover-h", (coverBox.h * 100).toFixed(4) + "%");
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
      // 벤토 슬롯은 스크롤되는 소개 안에 있으므로 sticky 무대가 아닌 같은 좌표계(run) 기준으로 계산해 새로고침·재측정 시 밀림 방지
      const runRect = run.getBoundingClientRect();
      const box = bentoMediaSlot.getBoundingClientRect();
      const startW = box.width;
      const startH = box.height;
      setCoverBox(startW / Math.max(1, startH));
      // 플레이 화면은 표지보다 1.24배 크게 무대 가운데 안착
      const endW = Math.min(Math.round(startW * COVER_PLAY_SCALE / coverBox.w), Math.round(width * .84), Math.round(height * .78 * PLAY_ASPECT), 1011);
      const endH = endW / PLAY_ASPECT;
      stage.style.setProperty("--end-w", endW + "px");
      resizePixelCanvas(endW, endH);
      const startScale = startW / (coverBox.w * endW);
      dimensions = {
        width, height, barH,
        runStartY: window.scrollY + runRect.top - barH,
        travel: Math.max(1, run.offsetHeight - height),
        startScale,
        startX: (box.left - runRect.left) - coverBox.left * endW * startScale,
        startY: (box.top - runRect.top) - coverBox.top * endH * startScale,
        endX: (width - endW) / 2,
        endY: (height - endH) / 2
      };
    } else {
      cancelAnimationFrame(reelRaf);
      reelRaf = 0;
      setCoverBox(PLAY_ASPECT);
      const endW = Math.min(width * .92, 1011);
      resizePixelCanvas(endW, endW / PLAY_ASPECT);
      media.style.transform = "";
      backdrop.style.opacity = "";
      intro.style.opacity = "";
      intro.style.pointerEvents = "";
      if (hasPlay && motion.matches) snapPixelToPlay();
      else resetPixelToCover();
      dimensions = { width, height, barH, runStartY: 0, travel: 1, startScale: 1, startX: 0, startY: 0, endX: 0, endY: 0 };
    }
    paintCover();
    paintPlaceholder();
    bakeAmbientBackdrop();
    if (previousFilm !== undefined && previousFilm !== filmMode && currentSection === "#play") scrollToHash("#play", true);
    syncReelTarget(true);
    schedule();
  }

  /* ── 7) 핵심 구현 도식: 화면 진입 시 각자 1회 재생, 화면 밖이면 초기화 ─────── */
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
    // 도식 세로 중앙이 상단 바 아래 74% 선을 넘어 올라오면 재생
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
      if (rect.top >= height || rect.bottom <= dimensions.barH) {
        if (entry.state !== "idle" || entry.progress !== 0) {
          entry.state = "idle";
          paintFigure(entry, 0);
        }
        continue;
      }
      if (entry.state === "idle") {
        const mid = rect.top + rect.height / 2;
        const fullyVisible = rect.top >= dimensions.barH && rect.bottom <= height;
        if (fullyVisible || (mid <= triggerY && rect.bottom > dimensions.barH + 24) || (atBottom && rect.top < height)) {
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

  /* ── 8) 진행선·탭·지도 조립 ──────────────────────────────────── */
  const points = hasPlay ? [overview, run, mapBand, essay] : [overview, mapBand, essay];
  const progressBar = host.querySelector(".hc-progress");
  // 진행선을 상단 바 내부 하단에 붙여 끝단 바운스 스크롤 시 분리되지 않게 고정
  bar.append(progressBar);
  const progressLine = progressBar.querySelector("i");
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
    // 전체 구성이 화면에 약 75% 들어오면 조립 시작, 완료 전까지 호버·클릭 차단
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
    progressLine.style.transform = `scaleX(${Math.min(1, window.scrollY / maxScroll)})`;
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
    if (!target || !dimensions) return;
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
    // 마우스 클릭 후 포커스 테두리가 남지 않게 해제(키보드 탐색은 유지)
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
  // 웹폰트 적용 후 벤토 높이가 바뀌므로 표지 슬롯 재측정
  view.afterFonts(measure);
  view.onLeave(() => {
    [raf, reelRaf, noteRaf].forEach(cancelAnimationFrame);
    [mobilePlayTimer, mapInteractTimer, pixelTimer].forEach(clearTimeout);
  });
}
