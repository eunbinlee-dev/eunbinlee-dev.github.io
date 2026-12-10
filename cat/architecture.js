import { mountIsoMap } from "./iso_map.js?v=2be98d34fc4d67c4";
import { applyFigureProgress, figureHtml, mountFigures } from "./figures.js?v=2be98d34fc4d67c4";

// 상세: 1160px 반응형 웹 · 개요→영상 확장 전환 · 테두리 없는 전체 구성 · 스티키 2단 스크롤 연동 도판 시연

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const wideMq = matchMedia("(min-width: 960px)");
const clamp01 = v => Math.min(1, Math.max(0, v));

const overview = {
  genre: ["모바일 육성 게임", "1인 개발"],
  title: "우리집 행복한 고양이",
  summary: "아픈 고양이를 돌보고 치료한 뒤 새 가족을 찾아 주는 모바일 육성 게임입니다. 기획·클라이언트 구조·픽셀 아트·사운드·스토어 출시까지 전 과정을 단독 설계했습니다.",
  period: "2022.12 ～ 2025.01",
  release: "Google Play · App Store",
  role: "기획 · 개발 · 픽셀 아트 · 사운드 단독 진행",
  tech: ["Unity 2D", "C#", "URP 2D Shader", "Easy Save 3", "Odin Serializer", "Unity Ads", "Aseprite"],
  sections: [
    ["hc-sec-overview", "개요"],
    ["hc-sec-map", "전체 구성"],
    ["hc-sec-palette", "외형"],
    ["hc-sec-ai", "AI"],
    ["hc-sec-save", "저장"],
    ["hc-sec-reward", "광고"]
  ],
  media: {
    // 실제 플레이 영상이 준비되면 video 경로(예: "/assets/cat/cat-play.mp4")만 채우면 바로 재생됨
    video: null,
    poster: "/assets/cat/cat-room.webp",
    alt: "방에서 가구를 쓰며 지내는 픽셀 고양이 플레이 화면",
    caption: "플레이 영상 · 돌봄 → 치료 → 입양",
    placeholder: "플레이 영상 교체 예정"
  }
};

function mediaBlock(media) {
  if (media.video) {
    return `<figure class="hc-cinema-wrap">
      <div class="hc-video-frame is-video">
        <video controls playsinline muted loop preload="metadata" poster="${media.poster}" src="${media.video}" aria-label="${media.alt}"></video>
      </div>
      <figcaption>${media.caption}</figcaption>
    </figure>`;
  }
  return `<figure class="hc-cinema-wrap">
    <div class="hc-video-frame is-placeholder" role="img" aria-label="${media.alt} (${media.placeholder})">
      <img src="${media.poster}" alt="" aria-hidden="true">
      <div class="hc-video-badge">
        <span class="hc-play-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 6.5v11l9.5-5.5z"/></svg></span>
        <span class="hc-video-note">${media.placeholder}</span>
      </div>
    </div>
    <figcaption>${media.caption}</figcaption>
  </figure>`;
}

function beatsHtml(items) {
  return `<ol class="hc-beats" aria-label="동작 단계">${items.map(([at, text]) => `<li data-at="${at}"><span class="hc-beat-dot" aria-hidden="true"></span><span>${text}</span></li>`).join("")}</ol>`;
}

function detailView() {
  return `<div class="hc-progress" aria-hidden="true"><i></i></div>
  <article class="hc-article">
    <section class="hc-band hc-overview" id="hc-sec-overview" aria-labelledby="hc-title">
      <header class="hc-ov-head">
        <div class="hc-ov-intro">
          <p class="hc-kicker"><span class="hc-num">01</span>${overview.genre.join(" <span>·</span> ")}</p>
          <h2 id="hc-title">${overview.title}</h2>
          <p class="hc-summary">${overview.summary}</p>
        </div>
        <div class="hc-ov-meta">
          <dl class="hc-facts">
            <div><dt>기간</dt><dd>${overview.period}</dd></div>
            <div><dt>출시</dt><dd>${overview.release}</dd></div>
            <div><dt>역할</dt><dd>${overview.role}</dd></div>
          </dl>
          <div class="hc-tech-chips" aria-label="사용 기술">${overview.tech.map(t => `<span>${t}</span>`).join("")}</div>
        </div>
      </header>
      ${mediaBlock(overview.media)}
    </section>

    <section class="hc-band hc-chapter hc-map-section" id="hc-sec-map" aria-labelledby="hc-map-title">
      <div class="hc-stage-head">
        <div>
          <p class="hc-kicker"><span class="hc-num">02</span>아키텍처</p>
          <h3 id="hc-map-title">전체 구성</h3>
        </div>
        <p class="hc-stage-note hc-map-hint">블록을 누르면 역할과 화면을 확인합니다</p>
      </div>
      <div class="hc-map"></div>
    </section>

    <div class="hc-essay" id="hc-highlights-title">
      <section class="hc-band hc-chapter hc-story" id="hc-sec-palette" data-story="palette" aria-labelledby="hc-ch-palette">
        <div class="hc-story-pin">
          <div class="hc-story-copy">
            <p class="hc-kicker"><span class="hc-num">03</span>핵심 구현</p>
            <h3 id="hc-ch-palette">데이터 기반 2D 캐릭터·외형 파이프라인</h3>
            <p>품종과 의상 조합마다 스프라이트를 따로 그리면 리소스 작업량이 곱셈으로 늘어납니다. Aseprite 태그로 애니메이션 클립을 자동 생성하고, 회색 명암 원본 한 장에 <code class="hc-code">URP 2D Shader</code> 팔레트 룩업과 동기화 의상 레이어를 얹어 외형 조합을 분리했습니다.</p>
            <p class="hc-after">UI와 캐릭터 시트는 <code class="hc-code">SpriteAtlas</code>로 묶어 여러 마리가 한 방에 모여 있어도 드로우콜이 늘어나지 않게 유지했습니다.</p>
            ${beatsHtml([
              [0, "회색 명암 원본 1장 기준화"],
              [0.30, "URP 2D Shader 팔레트 LUT 치환"],
              [0.62, "치즈·검정 품종 외형 분기"]
            ])}
          </div>
          <div class="hc-story-stage">
            ${figureHtml("palette")}
            <div class="hc-fig-meter" aria-hidden="true"><i></i></div>
          </div>
        </div>
      </section>

      <section class="hc-band hc-chapter hc-story" id="hc-sec-ai" data-story="ai" aria-labelledby="hc-ch-ai">
        <div class="hc-story-pin">
          <div class="hc-story-copy">
            <p class="hc-kicker"><span class="hc-num">04</span>핵심 구현</p>
            <h3 id="hc-ch-ai">자율 행동 AI와 가구 자리 예약</h3>
            <p>고양이는 배고픔·피로·호감도 수치에 따라 상태 머신(<code class="hc-code">FSM</code>)으로 다음 행동을 고릅니다. 여러 마리가 같은 가구에 겹치지 않도록 이동 전에 가구 예약 테이블에서 빈 자리를 먼저 잠그고, 모든 가구가 차 있으면 대기 상태로 전환합니다.</p>
            <p class="hc-after">품종·가구·증상·입양 조건은 <code class="hc-code">ScriptableObject</code> 기준표로 분리해 새 콘텐츠를 추가할 때 행동 코드를 고치지 않게 설계했습니다.</p>
            ${beatsHtml([
              [0, "고양이 1이 점유한 방석 차단"],
              [0.36, "비어 있는 물그릇 경로 탐색"],
              [0.64, "이동 전 물그릇 자리 선잠금"]
            ])}
          </div>
          <div class="hc-story-stage">
            ${figureHtml("ai")}
            <div class="hc-fig-meter" aria-hidden="true"><i></i></div>
          </div>
        </div>
      </section>

      <section class="hc-band hc-chapter hc-story is-dual" id="hc-sec-save" data-story="save" aria-labelledby="hc-ch-save">
        <div class="hc-story-pin">
          <div class="hc-story-copy">
            <p class="hc-kicker"><span class="hc-num">05</span>핵심 구현</p>
            <h3 id="hc-ch-save">1초 병합 저장과 오프라인 경과 정산</h3>
            <p class="hc-save-p1">사료·물·호감도가 바뀔 때마다 디스크에 바로 쓰면 저사양 기기에서 짧은 멈칫함이 생깁니다. 일반 상태 변화는 더티 플래그(<code class="hc-code">isDirty</code>)로 모아 <code class="hc-code">1.0s</code> 단위로 한 번만 직렬화하고, 입양·보상처럼 유실되면 안 되는 시점만 즉시 기록합니다.</p>
            <p class="hc-save-p2">앱을 다시 열면 마지막 저장 시각과 현재 시각의 차이를 계산해 비운 시간만큼 포만감과 수분을 한 번에 정산합니다. 기기 시각이 과거로 돌아간 시간 역행(<code class="hc-code">&lt; 0h</code>)이 감지되면 비정상 차감을 막기 위해 정산을 보류합니다.</p>
            ${beatsHtml([
              [0, "매번 저장(3회) 대조"],
              [0.24, "1초 병합으로 1회 직렬화"],
              [0.58, "오프라인 8시간 사료·물 차감 정산"]
            ])}
          </div>
          <div class="hc-story-stage is-dual">
            ${figureHtml("batch")}
            ${figureHtml("offline")}
            <div class="hc-fig-meter" aria-hidden="true"><i></i></div>
          </div>
        </div>
      </section>

      <section class="hc-band hc-chapter hc-story" id="hc-sec-reward" data-story="reward" aria-labelledby="hc-ch-reward">
        <div class="hc-story-pin">
          <div class="hc-story-copy">
            <p class="hc-kicker"><span class="hc-num">06</span>핵심 구현</p>
            <h3 id="hc-ch-reward">광고 보상 보장과 스토어 연동 계층</h3>
            <p>서버가 없는 클라이언트 게임에서는 보상형 광고 완료 직후 앱이 강제 종료되면 보상이 그대로 사라지기 쉽습니다. 광고 SDK 콜백을 받자마자 지급 전에 로컬 <code class="hc-code">pending_rewards</code> 큐에 먼저 기록하고, 재화 지급과 큐 삭제를 묶어 처리합니다.</p>
            <p class="hc-after">광고·로그인·업데이트·결제 SDK는 공통 어댑터 인터페이스 뒤에 감춰 스토어 정책 변경이나 인앱 결제 기능 토글에 화면 코드를 건드리지 않고 대응했습니다.</p>
            ${beatsHtml([
              [0, "광고 완료 직후 로컬 대기 큐 선저장"],
              [0.40, "앱 강제 종료로 실행 흐름 단절"],
              [0.62, "재실행 시 대기 큐에서 안전 지급"]
            ])}
          </div>
          <div class="hc-story-stage">
            ${figureHtml("reward")}
            <div class="hc-fig-meter" aria-hidden="true"><i></i></div>
          </div>
        </div>
      </section>
    </div>
  </article>`;
}

// 자연스러운 웹 스크롤 + 상단 탭 스프링 이동 + 도판 5종·대표 영상·구성도 실시간 스크롤 연동
function mountScrollExperience(host, map) {
  const sheet = host.closest(".sheet");
  const bar = sheet?.querySelector(".sheet-bar");
  const progress = host.querySelector(".hc-progress i");
  const bands = [...host.querySelectorAll(".hc-band")];
  const cinema = host.querySelector(".hc-cinema-wrap");
  const mapEl = host.querySelector(".hc-map");
  const stories = [...host.querySelectorAll(".hc-story")].map(el => ({
    el,
    kind: el.dataset.story,
    figs: [...el.querySelectorAll(".sw-fig[data-fig]")],
    beats: [...el.querySelectorAll(".hc-beats li")].map(li => ({ li, at: Number(li.dataset.at || 0) })),
    meter: el.querySelector(".hc-fig-meter i"),
    p1: el.querySelector(".hc-save-p1"),
    p2: el.querySelector(".hc-save-p2")
  }));
  if (!sheet || !bands.length) return () => {};

  bar?.querySelector(".hc-bar-nav")?.remove();
  const barNav = document.createElement("nav");
  barNav.className = "hc-bar-nav";
  barNav.setAttribute("aria-label", "섹터 이동");
  barNav.innerHTML = overview.sections
    .map(([id, label], i) => `<button type="button" data-target="${id}"${i === 0 ? ' aria-current="true"' : ""}>${label}</button>`)
    .join("");
  const sheetName = bar?.querySelector(".sheet-name");
  if (bar) bar.insertBefore(barNav, sheetName || null);
  const tabs = [...barNav.querySelectorAll("button")];

  const stop = new AbortController();
  const OMEGA = 10.5;
  let glideRaf = 0;
  let scrollRaf = 0;
  let gliding = false;
  let goalTop = 0;
  let pos = 0;
  let vel = 0;
  let lastTick = 0;

  const stopGlide = () => {
    if (glideRaf) { cancelAnimationFrame(glideRaf); glideRaf = 0; }
    gliding = false;
    vel = 0;
  };

  const sectionTop = idx => {
    const band = bands[idx];
    if (!band) return 0;
    const barH = bar?.getBoundingClientRect().height || 52;
    const max = Math.max(0, sheet.scrollHeight - sheet.clientHeight);
    let raw = sheet.scrollTop + band.getBoundingClientRect().top - sheet.getBoundingClientRect().top - barH;
    // 데스크톱 스티키 스토리는 탭 클릭 시 2단계까지 그려진 안정 지점으로 이동
    if (wideMq.matches && band.classList.contains("hc-story")) {
      const viewH = sheet.clientHeight - barH;
      const travel = Math.max(0, band.offsetHeight - viewH);
      raw += Math.round(travel * .12);
    }
    return Math.min(max, Math.max(0, Math.round(raw)));
  };

  const syncBeats = (story, p) => {
    let current = 0;
    story.beats.forEach((b, i) => { if (p >= b.at) current = i; });
    story.beats.forEach((b, i) => {
      b.li.classList.toggle("is-done", i < current);
      b.li.classList.toggle("is-now", i === current);
    });
    if (story.meter) story.meter.style.transform = `scaleX(${p.toFixed(4)})`;
    if (story.p1 && story.p2) {
      const second = p >= .52;
      story.p1.classList.toggle("is-dim", wideMq.matches && second);
      story.p2.classList.toggle("is-dim", wideMq.matches && !second);
    }
  };

  const updateAll = () => {
    scrollRaf = 0;
    const sheetRect = sheet.getBoundingClientRect();
    const barH = bar?.getBoundingClientRect().height || 52;
    const viewTop = sheetRect.top + barH;
    const viewH = Math.max(1, sheetRect.height - barH);

    // 1) 상단 2px 전체 진행선
    if (progress) {
      const max = Math.max(1, sheet.scrollHeight - sheet.clientHeight);
      const ratio = clamp01(sheet.scrollTop / max);
      progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    // 2) 상단 바 현재 활성 탭 동기화
    const probe = viewTop + viewH * .32;
    let active = 0;
    bands.forEach((band, i) => {
      const r = band.getBoundingClientRect();
      if (r.top <= probe) active = i;
    });
    if (sheet.scrollTop + sheet.clientHeight >= sheet.scrollHeight - 4) active = bands.length - 1;
    tabs.forEach((btn, i) => {
      if (i === active) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
    });

    // 3) 움직임 줄이기 설정 시 모든 도판·영상 완료 상태 고정
    if (reduce.matches) {
      if (cinema) cinema.style.setProperty("--cp", "1");
      if (mapEl) mapEl.style.setProperty("--mp", "1");
      for (const s of stories) {
        s.figs.forEach(f => applyFigureProgress(f, 1));
        syncBeats(s, 1);
      }
      return;
    }

    // 4) 개요 → 대표 영상 스크롤 확장 연출
    if (cinema) {
      const r = cinema.getBoundingClientRect();
      const cp = clamp01((viewTop + viewH * .82 - r.top) / (viewH * .64));
      cinema.style.setProperty("--cp", cp.toFixed(4));
    }

    // 5) 전체 구성 지도 부드러운 진입 연출
    if (mapEl) {
      const r = mapEl.getBoundingClientRect();
      const mp = clamp01((viewTop + viewH * .92 - r.top) / (viewH * .48));
      mapEl.style.setProperty("--mp", mp.toFixed(4));
    }

    // 6) 핵심 구현 4장 스크롤 연동 도판 시연
    const stickyOn = wideMq.matches;
    for (const s of stories) {
      if (stickyOn) {
        const r = s.el.getBoundingClientRect();
        const travel = Math.max(1, s.el.offsetHeight - viewH);
        const startY = viewTop + viewH * .30;
        const endY = viewTop - travel * .84;
        const p = clamp01((startY - r.top) / Math.max(1, startY - endY));
        if (s.kind === "save" && s.figs.length === 2) {
          applyFigureProgress(s.figs[0], clamp01(p / .54));
          applyFigureProgress(s.figs[1], clamp01((p - .46) / .52));
        } else {
          s.figs.forEach(f => applyFigureProgress(f, p));
        }
        syncBeats(s, p);
      } else {
        // 모바일·좁은 창: 각 도판이 화면 중앙으로 올라올 때 자연스럽게 그려짐
        let sumP = 0;
        s.figs.forEach(fig => {
          const r = fig.getBoundingClientRect();
          const fp = clamp01((viewTop + viewH * .88 - r.top) / (viewH * .54));
          applyFigureProgress(fig, fp);
          sumP += fp;
        });
        const avgP = s.figs.length ? sumP / s.figs.length : 1;
        syncBeats(s, avgP);
      }
    }
  };

  const tickGlide = now => {
    const dt = Math.min(.05, Math.max(.001, (now - lastTick) / 1000));
    lastTick = now;
    const x0 = pos - goalTop;
    const exp = Math.exp(-OMEGA * dt);
    const a = vel + OMEGA * x0;
    pos = goalTop + (x0 + a * dt) * exp;
    vel = (vel - a * OMEGA * dt) * exp;

    if (Math.abs(pos - goalTop) < .75 && Math.abs(vel) < 28) {
      sheet.scrollTop = goalTop;
      stopGlide();
      updateAll();
      return;
    }
    sheet.scrollTop = pos;
    updateAll();
    glideRaf = requestAnimationFrame(tickGlide);
  };

  const glideTo = idx => {
    goalTop = sectionTop(idx);
    if (reduce.matches) {
      stopGlide();
      sheet.scrollTop = goalTop;
      updateAll();
      return;
    }
    if (!gliding) {
      pos = sheet.scrollTop;
      vel = 0;
      gliding = true;
      lastTick = performance.now();
      glideRaf = requestAnimationFrame(tickGlide);
    }
  };

  const scheduleUpdate = () => { if (!scrollRaf) scrollRaf = requestAnimationFrame(updateAll); };
  sheet.addEventListener("scroll", scheduleUpdate, { passive: true, signal: stop.signal });
  addEventListener("resize", scheduleUpdate, { signal: stop.signal });
  reduce.addEventListener("change", scheduleUpdate, { signal: stop.signal });
  wideMq.addEventListener("change", scheduleUpdate, { signal: stop.signal });

  // 탭 스프링 이동 중 사용자가 휠·터치·키보드로 조작하면 즉시 자연 스크롤에 양보
  sheet.addEventListener("wheel", stopGlide, { passive: true, signal: stop.signal });
  sheet.addEventListener("touchstart", stopGlide, { passive: true, signal: stop.signal });
  sheet.addEventListener("pointerdown", e => { if (e.target === sheet) stopGlide(); }, { passive: true, signal: stop.signal });
  addEventListener("keydown", e => {
    if (gliding && ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Space", "Home", "End"].includes(e.key)) stopGlide();
  }, { signal: stop.signal });

  // 블록 설명 카드가 열려 있으면 Esc 첫 입력은 카드만 닫고 상세 창 유지
  sheet.addEventListener("cancel", e => {
    if (map?.card && !map.card.hidden) {
      e.preventDefault();
      e.stopImmediatePropagation();
      map.select(null);
    }
  }, { capture: true, signal: stop.signal });

  tabs.forEach((btn, i) => {
    btn.addEventListener("click", () => glideTo(i), { signal: stop.signal });
  });

  updateAll();
  return () => {
    stopGlide();
    stop.abort();
    if (scrollRaf) cancelAnimationFrame(scrollRaf);
    barNav.remove();
  };
}

let live = null;

export function unmountCatArchitecture() {
  live?.stop();
  live = null;
}

let dockMap = null;
export function mountCatDock(host, onOpen) {
  dockMap?.destroy();
  host.innerHTML = `<div class="hc-dock-map"></div>`;
  dockMap = mountIsoMap(host.firstElementChild, { mode: "compact", onOpen: (id, opener) => onOpen(id, opener) });
}

export function mountCatArchitecture(host, focus) {
  unmountCatArchitecture();
  host.innerHTML = detailView();
  const map = mountIsoMap(host.querySelector(".hc-map"), { mode: "full", focus });
  const stopFigures = mountFigures(host);
  const stopScroll = mountScrollExperience(host, map);
  live = { stop() { stopScroll(); stopFigures(); map.destroy(); } };
}
