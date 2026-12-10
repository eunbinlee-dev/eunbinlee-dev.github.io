(() => {
  "use strict";

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const styles = new Map();
  const pages = new Map();
  const navigationToken = {};
  const detailPositions = new Map();
  let galleryPosition, galleryY = entryState()?.galleryY;
  let currentPath = location.pathname;
  let view = createView();
  let routeVersion = 0;
  let pendingRoute, activeFlight, incomingFade;
  const travelTiming = { duration: 480, easing: "cubic-bezier(.28,.45,.22,1)" };
  let previews;
  const previewsReady = import("../previews.js?v=5455cfeb09072122").then(module => { previews = module; });
  let pendingLink;
  let keyboardInput = false;

  function markPending(link) {
    pendingLink?.removeAttribute("aria-busy");
    pendingLink = link;
    link?.setAttribute("aria-busy", "true");
    view.selectPreview?.(link?.matches(".work-item") ? link : null);
  }

  function createView() {
    const controller = new AbortController();
    const signal = controller.signal;
    const onLeave = callback => signal.addEventListener("abort", callback, { once: true });
    return {
      signal, onLeave,
      close: () => controller.abort(),
      listen(target, name, callback, options) {
        target.addEventListener(name, callback, { ...options, signal });
      },
      observe(callback) {
        const observer = new MutationObserver(callback);
        onLeave(() => observer.disconnect());
        return observer;
      },
      afterFonts(callback) {
        document.fonts.ready.then(() => { if (!signal.aborted) callback(); });
      }
    };
  }

  function describe(doc, url) {
    const resolve = link => new URL(link.getAttribute("href"), url).href;
    return {
      title: doc.title,
      theme: doc.querySelector('meta[name="theme-color"]').content,
      project: doc.body.dataset.project,
      className: doc.body.className,
      content: Array.from(doc.body.children, node => node.cloneNode(true)),
      entry: resolve(doc.querySelector("link[data-view-entry]")),
      styles: Array.from(doc.querySelectorAll('link[rel="stylesheet"]'), resolve)
    };
  }

  function prepareStyle(href) {
    if (!styles.has(href)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.media = "not all";
      const ready = new Promise((resolve, reject) => {
        link.onload = resolve;
        link.onerror = () => {
          link.remove();
          styles.delete(href);
          reject(new Error("작품 스타일을 불러올 수 없습니다."));
        };
      });
      styles.set(href, { link, ready });
      // 상세 테마 뒤에 공통 썸네일·전환 규칙을 적용
      document.head.insertBefore(link, document.querySelector('link[href^="previews.css"]'));
    }
    return styles.get(href).ready;
  }

  function prepare(url) {
    if (!pages.has(url.pathname)) {
      const ready = (async () => {
        const response = await fetch(url, { cache: "no-cache" });
        if (!response.ok) throw new Error("작품을 불러올 수 없습니다.");
        const doc = new DOMParser().parseFromString(await response.text(), "text/html");
        const page = describe(doc, url);
        const [entry] = await Promise.all([import(page.entry), previewsReady, ...page.styles.map(prepareStyle)]);
        return { ...page, mount: entry.mount };
      })();
      pages.set(url.pathname, ready);
      ready.catch(() => pages.delete(url.pathname));
    }
    return pages.get(url.pathname);
  }

  function moveMedia(media, parent, before = null) {
    if (media.parentElement === parent) return;
    if (media.isConnected && parent.moveBefore) parent.moveBefore(media, before);
    else parent.insertBefore(media, before);
  }

  function mountMedia(media, landing) {
    const sheet = document.querySelector(".hc-sheet");
    const slot = sheet.querySelector(".hc-c-media-slot");
    const front = sheet.querySelector(".reel-face-front");
    media ??= previews.makePreview({ id: document.body.dataset.project });
    media.dataset.id = document.body.dataset.project;
    for (const img of media.querySelectorAll("img")) img.loading = "eager";
    function play() {
      if (reducedMotion.matches) previews.resetPreview(media);
      else if (!document.hidden) previews.playPreview(media);
      else media.querySelector("video")?.pause();
    }
    let display = landing || media;
    function place() {
      if (display === media && media.classList.contains("moving-preview")) return;
      const film = sheet.classList.contains("film-mode") && !sheet.classList.contains("no-play");
      const target = film && front ? front : slot;
      if (display.parentElement !== target) {
        moveMedia(display, target);
        if (display === media) play();
      }
    }
    document.body.classList.add("has-project-preview");
    place();
    play();
    view.listen(reducedMotion, "change", play);
    view.listen(document, "visibilitychange", play);
    view.observe(place).observe(sheet, { attributes: true, attributeFilter: ["class"] });
    return () => { display = media; place(); play(); };
  }

  function cardFor(id) {
    return id && document.querySelector('a.work-item[data-id="' + CSS.escape(id) + '"]');
  }

  function visibleRect(rect) {
    return rect && rect.width > 0 && rect.top < innerHeight && rect.bottom > 0;
  }

  function clearPosition(media) {
    media.classList.remove("moving-preview");
    for (const prop of ["width", "transform", "position", "inset"]) media.style.removeProperty(prop);
  }

  function transform(rect, originalWidth) {
    return `translate3d(${rect.left}px, ${rect.top}px, 0) scale(${rect.width / originalWidth})`;
  }

  function placeholder(media) {
    const box = media.cloneNode(false);
    box.removeAttribute("style");
    box.classList.remove("moving-preview", "is-previewing");
    box.style.visibility = "hidden";
    box.setAttribute("aria-hidden", "true");
    return box;
  }

  function entryState() {
    return window.navigation?.currentEntry?.getState() ?? history.state;
  }

  async function changeAddress(url, state, replace) {
    if (window.navigation?.currentEntry) {
      await window.navigation.navigate(url.href, {
        history: replace ? "replace" : "push", state, info: navigationToken
      }).finished;
    } else {
      try {
        if (replace) history.replaceState(state, "", url);
        else history.pushState(state, "", url);
      } catch (error) {
        if (error.name !== "SecurityError") throw error;
        if (replace) location.replace(url);
        else location.assign(url);
        return false;
      }
    }
    return true;
  }

  function remember(rect) {
    return { rect, viewportWidth: innerWidth, viewportHeight: innerHeight };
  }

  function atCurrentSize(position) {
    return position?.viewportWidth === innerWidth && position.viewportHeight === innerHeight;
  }

  function firstDestination(route, card) {
    const saved = card ? detailPositions.get(route.id) : galleryPosition;
    if (atCurrentSize(saved) && (card || saved.id === route.id)) return saved.rect;
    const { left, width, height } = route.from;
    if (!card) return { left, width, top: (innerHeight - height) / 2 };
    const grid = card.closest(".work-grid").getBoundingClientRect();
    const bar = innerWidth <= 650 ? 44 : 52;
    const wide = innerWidth >= 1080 && innerHeight >= 580;
    return {
      left: grid.right - width, width,
      top: wide ? (innerHeight + bar - height) / 2 : bar + Math.max(24, Math.min(innerWidth * .04, 40))
    };
  }

  function startFlight(media, start, end, width, duration, lift) {
    const frames = [{ transform: transform(start, width) }];
    if (lift) {
      const height = Math.max(0, 1 - Math.hypot(end.left - start.left, end.top - start.top) / 64) * 22;
      if (height) frames.push({ transform: transform({
        left: (start.left + end.left) / 2, top: (start.top + end.top) / 2 - height,
        width: (start.width + end.width) / 2
      }, width) });
    }
    frames.push({ transform: transform(end, width) });
    return media.animate(frames, { ...travelTiming, duration, fill: "both" });
  }

  function afterDeparture() {
    // 빠른 캐시 응답도 첫 이동 프레임을 그린 다음에 상세 문서를 구성
    return new Promise(resolve => {
      const timeout = setTimeout(done, 100);
      let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(done); });
      function done() {
        clearTimeout(timeout);
        cancelAnimationFrame(frame);
        resolve();
      }
    });
  }

  function restorePending() {
    if (!pendingRoute) return;
    const { media, source } = pendingRoute;
    pendingRoute.motion?.cancel();
    if (source?.isConnected) {
      moveMedia(media, source.parentElement, source);
      clearPosition(media);
      source.remove();
    }
    document.documentElement.classList.remove("route-pending");
    pendingRoute = null;
  }

  function stageRoute(url) {
    if (pendingRoute?.path === url.pathname) return pendingRoute;
    restorePending();
    document.querySelector(".route-error")?.remove();
    // 왕복 중 방향이 바뀌면 직전 도착점 대신 현재 보이는 위치에서 출발
    incomingFade?.cancel();
    const interrupted = activeFlight?.media;
    const currentRect = interrupted?.getBoundingClientRect();
    activeFlight?.finish();
    const id = document.body.dataset.project;
    const card = id ? null : [...document.querySelectorAll("a.work-item")].find(a => a.pathname === url.pathname);
    const media = id ? document.querySelector(".hc-sheet .work-media") : card?.querySelector(".work-media");
    const layout = media?.getBoundingClientRect();
    const from = media === interrupted && currentRect ? currentRect : layout;
    const route = { path: url.pathname, id: id || card?.dataset.id, media, from, oldY: scrollY };
    if (card && layout) {
      galleryY = route.oldY;
      galleryPosition = { ...remember(layout), id: route.id };
    }
    if (media && visibleRect(from) && !reducedMotion.matches) {
      route.to = firstDestination(route, card);
      route.source = placeholder(media);
      media.before(route.source);
      moveMedia(media, document.body);
      media.classList.add("moving-preview");
      media.style.width = from.width + "px";
      media.style.transform = transform(from, from.width);
      route.motion = startFlight(media, from, route.to, from.width, travelTiming.duration, true);
      route.departed = afterDeparture();
    }
    document.documentElement.classList.add("route-pending");
    pendingRoute = route;
    return route;
  }

  function playTransition(element, frames, duration) {
    const animation = element.animate(frames, { ...travelTiming, duration, fill: "both" });
    // 상세의 첫 렌더가 늦어져도 출발 프레임을 건너뛰지 않고, 갱신이 안정되면 합성기에서 계속 재생
    animation.pause();
    animation.currentTime = 0;
    let previous = document.timeline.currentTime, progress = 0, steady = 0;
    function start(time) {
      if (animation.playState !== "paused") return;
      const delta = time - (previous ?? time);
      previous = time;
      steady = delta > 0 && delta < 55 ? steady + 1 : 0;
      progress += Math.min(delta, 32);
      animation.currentTime = Math.min(progress, duration - 1);
      if (steady >= 2 || progress >= Math.min(duration, 140)) animation.play();
      else requestAnimationFrame(start);
    }
    requestAnimationFrame(start);
    return animation;
  }

  function animateMedia(route, landing, onArrival) {
    const { from, media } = route;
    const fade = incomingFade;
    const home = landing.closest(".work-item");
    const originX = scrollX, originY = scrollY;
    if (home) {
      // 복귀 프레임의 원점을 문서에 고정해 관성 스크롤도 카드와 같은 거리만큼 이동
      media.style.position = "absolute";
      media.style.inset = `${originY}px auto auto ${originX}px`;
    }
    function flightRect(element) {
      const rect = element.getBoundingClientRect();
      if (!home) return rect;
      return { left: rect.left + scrollX - originX, top: rect.top + scrollY - originY, width: rect.width };
    }
    let flight = route.motion, destination = route.to, pendingFrame;
    function settle() {
      if (activeFlight?.finish !== finish || flight.playState !== "finished") return;
      if (fade && fade.playState !== "finished" && fade.playState !== "idle") return;
      retarget();
      if (flight.playState === "finished") finish();
    }
    function retarget() {
      pendingFrame = 0;
      const end = flightRect(landing);
      if (end.width <= 0) return;
      if (Math.abs(end.left - destination.left) < 1 && Math.abs(end.top - destination.top) < 1 &&
          Math.abs(end.width - destination.width) < 1) return;
      const current = flightRect(media);
      const remaining = flight.effect.getComputedTiming().endTime - Number(flight.currentTime);
      flight.onfinish = null;
      flight.cancel();
      destination = end;
      flight = startFlight(media, current, end, from.width, Math.max(140, remaining), false);
      flight.onfinish = settle;
    }
    function schedule() {
      if (!pendingFrame) pendingFrame = requestAnimationFrame(retarget);
    }
    function onDetailScroll() {
      if (scrollY <= 0 || activeFlight?.finish !== finish) return;
      // 스크롤 재생이 시작되기 전 실제 썸네일을 상세 표지로 인계
      fade?.finish();
      finish();
    }
    const observer = new ResizeObserver(schedule);
    function finish() {
      if (activeFlight?.finish !== finish) return;
      activeFlight = null;
      flight.cancel();
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", onDetailScroll, true);
      cancelAnimationFrame(pendingFrame);
      moveMedia(media, landing.parentElement, landing);
      clearPosition(media);
      landing.remove();
      if (document.body.dataset.project && scrollY === 0) {
        detailPositions.set(route.id, remember(media.getBoundingClientRect()));
      }
      onArrival();
    }
    activeFlight = { media, finish };
    // 느린 응답에서 이동이 먼저 끝나도 페이드 위에 실제 썸네일을 유지
    flight.onfinish = settle;
    fade?.finished.then(settle, () => {});
    schedule();
    observer.observe(landing);
    observer.observe(landing.closest(".hc-ov-head, .work-grid, .hc-overview") || landing.parentElement);
    window.addEventListener("resize", schedule);
    if (!home) {
      window.addEventListener("scroll", onDetailScroll, { capture: true, passive: true });
      onDetailScroll();
    }
  }

  function navigate(url, traverse = false) {
    const version = ++routeVersion;
    if (url.pathname === currentPath) { restorePending(); markPending(null); return; }
    const route = stageRoute(url);
    Promise.all([prepare(url), route.departed]).then(async ([page]) => {
      if (version !== routeVersion) return;
      const returning = !page.project;
      if (!traverse) {
        const state = returning ? { galleryY } : {
          galleryFrom: location.href, galleryY, galleryDocument: performance.timeOrigin
        };
        if (!await changeAddress(url, state, returning && !!entryState()?.galleryFrom)) return;
        if (version !== routeVersion) return;
      }
      const media = returning || route.id === page.project ? route.media : null;
      const landing = route.motion && media && !reducedMotion.matches ? placeholder(media) : null;
      if (!landing) route.motion?.cancel();
      view.close();
      markPending(null);
      currentPath = url.pathname;
      for (const video of document.querySelectorAll("video")) {
        if (!media?.contains(video)) video.pause();
      }
      if (returning && media) previews.resetPreview(media);
      view = createView();
      for (const [href, { link }] of styles) {
        const query = page.styles.includes(href) ? "all" : "not all";
        if ((link.media || "all") !== query) link.media = query;
      }
      document.title = page.title;
      document.querySelector('meta[name="theme-color"]').content = page.theme;
      document.body.className = page.className;
      if (page.project) document.body.dataset.project = page.project;
      else delete document.body.dataset.project;
      for (const node of Array.from(document.body.childNodes)) {
        if (node !== media) node.remove();
      }
      document.body.append(...page.content.map(node => node.cloneNode(true)));
      pendingRoute = null;
      document.documentElement.classList.remove("route-pending");
      if (media && !landing) clearPosition(media);
      window.scrollTo({ top: 0, behavior: "instant" });
      page.mount(view, returning ? landing || media : media);
      let arriveDetail;
      if (returning) {
        const link = cardFor(route.id);
        if (Number.isFinite(galleryY)) {
          window.scrollTo({ top: galleryY, behavior: "instant" });
        } else if (url.hash) {
          document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
        }
        const sameLayout = atCurrentSize(galleryPosition) && galleryPosition.id === route.id;
        if (!sameLayout && link && !visibleRect(link.querySelector(".work-media")?.getBoundingClientRect())) {
          link.scrollIntoView({ block: "center", behavior: "instant" });
        }
        if (keyboardInput) link?.focus({ preventScroll: true });
        prepareVisibleCards();
      } else {
        arriveDetail = mountMedia(media, landing);
        document.querySelector(".hc-sheet main")?.focus({ preventScroll: true });
      }
      if (!reducedMotion.matches) {
        // 긴 상세 문서 전체를 한 장으로 그리지 않고 화면 크기의 단색 면만 페이드
        const veil = document.createElement("div");
        veil.className = "route-veil";
        veil.setAttribute("aria-hidden", "true");
        document.body.append(veil);
        incomingFade = playTransition(veil, [{ opacity: 1 }, { opacity: 0 }], travelTiming.duration);
        incomingFade.onfinish = incomingFade.oncancel = () => veil.remove();
      }
      const arrived = () => {
        arriveDetail?.();
        view.settlePreview?.();
      };
      if (landing) animateMedia(route, landing, arrived);
      else arrived();
    }).catch(error => {
      if (version !== routeVersion) return;
      restorePending();
      markPending(null);
      if (error.name === "AbortError") return;
      if (traverse) changeAddress(new URL(currentPath, location.href), null, true).catch(console.error);
      const note = document.querySelector(".route-error") || document.createElement("p");
      note.className = "route-error";
      note.setAttribute("role", "alert");
      note.textContent = "화면을 불러오지 못했습니다. 다시 눌러 주세요.";
      document.body.append(note);
      console.error(error);
    });
  }

  for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
    styles.set(link.href, { link, ready: Promise.resolve() });
  }
  history.scrollRestoration = "manual";
  document.addEventListener("DOMContentLoaded", async () => {
    const initialView = view;
    const path = currentPath;
    const initial = describe(document, location.href);
    const ready = import(initial.entry).then(entry => ({ ...initial, mount: entry.mount }));
    pages.set(path, ready);
    const [page] = await Promise.all([ready, previewsReady]);
    if (view !== initialView) return;
    page.mount(view);
    if (page.project) mountMedia();
    else prepareVisibleCards();
  }, { once: true });

  // 터치에서는 화면에 잠시 머문 카드만 미리 준비
  function prepareVisibleCards() {
    if (!matchMedia("(hover: none)").matches || navigator.connection?.saveData) return;
    const timers = new Map();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const card = entry.target;
        clearTimeout(timers.get(card));
        timers.delete(card);
        if (entry.intersectionRatio < .5) continue;
        timers.set(card, setTimeout(() => {
          observer.unobserve(card);
          timers.delete(card);
          prepare(new URL(card.href)).catch(() => {});
        }, 120));
      }
    }, { threshold: .5 });
    for (const card of document.querySelectorAll("a.work-item")) observer.observe(card);
    view.onLeave(() => {
      observer.disconnect();
      timers.forEach(timer => clearTimeout(timer));
    });
  }

  // 카드를 가리키는 동안 소개 화면 준비. 실패하면 클릭 시 재시도
  function prepareCard(event) {
    const card = event.target.closest("a.work-item[href], a.sheet-close[href]");
    if (card && !card.contains(event.relatedTarget)) prepare(new URL(card.href)).catch(() => {});
  }
  document.addEventListener("pointerover", prepareCard);
  document.addEventListener("focusin", prepareCard);
  document.addEventListener("pointerdown", () => { keyboardInput = false; }, true);
  document.addEventListener("keydown", () => { keyboardInput = true; }, true);

  function hasGalleryHistory() {
    const state = entryState();
    if (!state?.galleryFrom) return false;
    const nav = window.navigation;
    if (!nav?.currentEntry) return state.galleryDocument === performance.timeOrigin;
    const previous = nav.entries()[nav.currentEntry.index - 1];
    return previous?.sameDocument && previous.url === state.galleryFrom;
  }

  document.addEventListener("click", event => {
    const link = event.target.closest("a.work-item[href], a.sheet-close[href]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.target && link.target !== "_self" || link.hasAttribute("download")) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin) return;
    event.preventDefault();
    if (pendingLink === link) return;
    keyboardInput = event.detail === 0;
    markPending(link);
    if (link.matches(".sheet-close") && hasGalleryHistory()) {
      stageRoute(new URL(entryState().galleryFrom));
      history.back();
    } else navigate(url);
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      incomingFade?.cancel();
      pendingRoute?.motion?.pause();
      activeFlight?.finish();
    }
  });
  window.navigation?.addEventListener("navigate", event => {
    if (event.info === navigationToken && event.canIntercept) {
      event.intercept({ handler: () => {}, scroll: "manual", focusReset: "manual" });
    }
  });
  window.addEventListener("popstate", () => navigate(new URL(location.href), true));
})();
