(() => {
  "use strict";

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const styles = new Map();
  const pages = new Map();
  let currentPath = location.pathname;
  let view = createView();
  let routeVersion = 0;
  let transition;
  let finishOpening;
  let previews;
  const previewsReady = import("../previews.js?v=2be98d34fc4d67c4").then(module => { previews = module; });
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

  function moveMedia(media, parent) {
    if (media.parentElement === parent) return;
    if (media.isConnected && parent.moveBefore) parent.moveBefore(media, null);
    else parent.append(media);
  }

  function mountMedia(media, opening) {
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
    let landing;
    function place() {
      const film = sheet.classList.contains("film-mode") && !sheet.classList.contains("no-play");
      const target = film && front ? front : slot;
      if (landing) {
        if (landing.parentElement !== target) target.append(landing);
      } else if (media.parentElement !== target) {
        moveMedia(media, target);
        play();
      }
    }
    document.body.classList.add("has-project-preview");
    if (opening) {
      landing = media.cloneNode(false);
      landing.removeAttribute("style");
      landing.style.visibility = "hidden";
      landing.setAttribute("aria-hidden", "true");
      place();
      play();
      const { from, gallery, homeStyle } = opening;
      media.classList.add("moving-preview");
      media.style.width = from.width + "px";
      let x = from.left, y = from.top, width = from.width;
      const position = (lift = 0) => {
        media.style.transform = `translate3d(${x}px, ${y - lift}px, 0) scale(${width / from.width})`;
      };
      position();
      let frame, lastTime, elapsed = 0, previousEase = 0;
      const finish = () => {
        if (!landing) return;
        finishOpening = null;
        cancelAnimationFrame(frame);
        view.signal.removeEventListener("abort", finish);
        landing.remove();
        landing = null;
        gallery.remove();
        homeStyle.media = "not all";
        media.classList.remove("moving-preview");
        for (const prop of ["position", "width", "transform"]) media.style.removeProperty(prop);
        place();
      };
      finishOpening = finish;
      view.onLeave(finish);
      function drawOpening(time) {
        // 긴 렌더링 한 번에 이동 장면 전체가 지나가지 않도록 프레임당 진행량 제한
        elapsed += Math.min(time - (lastTime ?? time), 40);
        lastTime = time;
        const t = Math.min(elapsed / 600, 1);
        const ease = t * t * (3 - 2 * t);
        const fraction = (ease - previousEase) / (1 - previousEase);
        previousEase = ease;
        const to = landing.getBoundingClientRect();
        x += (to.left - x) * fraction;
        y += (to.top - y) * fraction;
        width += (to.width - width) * fraction;
        // 두 자리가 겹칠 때에도 카드가 살짝 떠서 안착하는 동작 유지
        const distance = Math.hypot(to.left - from.left, to.top - from.top);
        const lift = Math.max(0, 1 - distance / 64) * 22 * Math.sin(Math.PI * t);
        position(lift);
        gallery.style.opacity = String(1 - ease);
        if (t < 1) frame = requestAnimationFrame(drawOpening);
        else finish();
      }
      frame = requestAnimationFrame(drawOpening);
    } else {
      place();
    }
    view.listen(reducedMotion, "change", () => {
      if (reducedMotion.matches) finishOpening?.();
      play();
    });
    view.listen(document, "visibilitychange", play);
    view.observe(place).observe(sheet, { attributes: true, attributeFilter: ["class"] });
  }

  function cardFor(id) {
    return id && document.querySelector('a.work-item[data-id="' + CSS.escape(id) + '"]');
  }

  function inViewport(el) {
    const rect = el?.getBoundingClientRect();
    return rect?.width > 0 && rect.top < innerHeight && rect.bottom > 0;
  }

  function navigate(url, traverse = false) {
    const version = ++routeVersion;
    if (url.pathname === currentPath) { markPending(null); return; }
    finishOpening?.();
    transition?.skipTransition();

    prepare(url).then(page => {
      if (version !== routeVersion) return;
      const returning = !page.project;
      const project = page.project || document.body.dataset.project;
      const card = cardFor(project);
      const media = returning ? document.querySelector(".hc-sheet .work-media") : card?.querySelector(".work-media");
      const shared = inViewport(media);
      const oldY = scrollY;
      const from = location.href;
      const home = document.querySelector("main.home-main");
      let opening;
      if (!returning && home && shared && !reducedMotion.matches) {
        const gallery = document.createElement("div");
        gallery.inert = true;
        gallery.className = "home-page leaving-gallery";
        const homeStyle = document.querySelector('link[href*="home.css"]');
        opening = { from: media.getBoundingClientRect(), gallery, homeStyle };
      }

      function swap() {
        if (version !== routeVersion) return;
        view.close();
        markPending(null);
        if (!traverse) {
          if (!returning) {
            history.replaceState({ ...history.state, galleryY: oldY }, "", from);
            history.pushState({ galleryFrom: from, galleryY: oldY, galleryDocument: performance.timeOrigin }, "", url);
          } else if (history.state?.galleryFrom) {
            history.replaceState({ galleryY: history.state.galleryY }, "", url);
          } else {
            history.pushState(null, "", url);
          }
        }
        currentPath = url.pathname;
        const oldNodes = Array.from(document.body.childNodes);
        if (media && !returning) {
          // 화면 교체 중에도 같은 영상 디코더와 애니메이션 타임라인 유지
          if (opening) {
            const spacer = media.cloneNode(false);
            spacer.style.visibility = "hidden";
            media.before(spacer);
          }
          media.style.position = "fixed";
          moveMedia(media, document.body);
        } else if (media) {
          previews.resetPreview(media);
        }
        for (const video of document.querySelectorAll("video")) {
          if (!media?.contains(video)) video.pause();
        }
        view = createView();
        for (const [href, { link }] of styles) link.media = page.styles.includes(href) ? "all" : "not all";
        document.title = page.title;
        document.querySelector('meta[name="theme-color"]').content = page.theme;
        document.body.className = page.className;
        if (page.project) document.body.dataset.project = page.project;
        else delete document.body.dataset.project;
        for (const node of oldNodes) {
          if (opening && node === home) opening.gallery.append(home);
          else node.remove();
        }
        document.body.append(...page.content.map(node => node.cloneNode(true)));
        window.scrollTo({ top: 0, behavior: "instant" });
        page.mount(view, media);

        if (returning) {
          const link = cardFor(project);
          if (Number.isFinite(history.state?.galleryY)) {
            window.scrollTo({ top: history.state.galleryY, behavior: "instant" });
          } else if (url.hash) {
            document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
          }
          if (link && !inViewport(link.querySelector(".work-media"))) link.scrollIntoView({ block: "center", behavior: "instant" });
          if (keyboardInput) link?.focus({ preventScroll: true });
          prepareVisibleCards();
        } else {
          if (opening) {
            opening.homeStyle.media = "all";
            document.body.append(opening.gallery);
            opening.gallery.scrollTop = oldY;
          } else {
            media?.style.removeProperty("position");
          }
          mountMedia(media, opening);
          document.querySelector("main")?.focus({ preventScroll: true });
        }
      }

      if (opening || reducedMotion.matches || !document.startViewTransition) {
        swap();
        view.settlePreview?.();
        return;
      }
      pendingLink?.removeAttribute("aria-busy");
      if (shared) media.style.viewTransitionName = "project-card";
      document.documentElement.classList.toggle("return-fade", !shared);
      const running = document.startViewTransition(swap);
      transition = running;
      running.finished.finally(() => {
        if (transition !== running) return;
        media?.style.removeProperty("view-transition-name");
        document.documentElement.classList.remove("return-fade");
        transition = null;
        view.settlePreview?.();
      }).catch(reportError);
    }).catch(error => {
      if (version !== routeVersion) return;
      markPending(null);
      if (traverse) history.replaceState(null, "", currentPath);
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
    if (!history.state?.galleryFrom) return false;
    const nav = window.navigation;
    if (!nav?.currentEntry) return history.state.galleryDocument === performance.timeOrigin;
    const previous = nav.entries()[nav.currentEntry.index - 1];
    return previous?.sameDocument && previous.url === history.state.galleryFrom;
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
    if (link.matches(".sheet-close") && hasGalleryHistory()) history.back();
    else navigate(url);
  });
  window.addEventListener("popstate", () => navigate(new URL(location.href), true));
})();
