import { makePreview } from "../previews.js?v=6";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const styles = new Map();
const pages = new Map();
let currentPath = location.pathname;
let view = createView();
let routeVersion = 0;
let transition;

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
      const response = await fetch(url);
      if (!response.ok) throw new Error("작품을 불러올 수 없습니다.");
      const doc = new DOMParser().parseFromString(await response.text(), "text/html");
      const page = describe(doc, url);
      const [entry] = await Promise.all([import(page.entry), ...page.styles.map(prepareStyle)]);
      return { ...page, mount: entry.mount };
    })();
    pages.set(url.pathname, ready);
    ready.catch(() => pages.delete(url.pathname));
  }
  return pages.get(url.pathname);
}

function mountMedia(media) {
  const sheet = document.querySelector(".hc-sheet");
  const slot = sheet.querySelector(".hc-c-media-slot");
  const front = sheet.querySelector(".reel-face-front");
  media ??= makePreview({ id: document.body.dataset.project });
  media.dataset.id = document.body.dataset.project;
  for (const img of media.querySelectorAll("img")) img.loading = "eager";
  function place() {
    const film = sheet.classList.contains("film-mode") && !sheet.classList.contains("no-play");
    const target = film && front ? front : slot;
    if (media.parentElement !== target) target.append(media);
  }
  place();
  view.observe(place).observe(sheet, { attributes: true, attributeFilter: ["class"] });
  document.body.classList.add("has-project-preview");
  return media;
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
  transition?.skipTransition();
  if (url.pathname === currentPath) return;

  prepare(url).then(page => {
    if (version !== routeVersion) return;
    const returning = !page.project;
    const project = page.project || document.body.dataset.project;
    const card = cardFor(project);
    const media = returning ? document.querySelector(".hc-sheet .work-media") : card?.querySelector(".work-media");
    const animated = media && inViewport(media) && !reducedMotion.matches && document.startViewTransition;
    const oldY = scrollY;
    const from = location.href;
    const video = media?.querySelector("video");
    const phase = media?.getAnimations({ subtree: true }).find(a => a.animationName)?.currentTime;
    const isPlaying = card?.classList.contains("is-previewing");

    function swap() {
      if (version !== routeVersion) return;
      if (!traverse) {
        if (!returning) history.replaceState({ ...history.state, galleryY: oldY }, "", from);
        history.pushState(returning ? null : { galleryFrom: from }, "", url);
      }
      currentPath = url.pathname;
      video?.pause();
      view.close();
      document.querySelectorAll("video").forEach(el => el.pause());
      view = createView();
      for (const [href, { link }] of styles) link.media = page.styles.includes(href) ? "all" : "not all";
      document.title = page.title;
      document.querySelector('meta[name="theme-color"]').content = page.theme;
      document.body.className = page.className;
      if (page.project) document.body.dataset.project = page.project;
      else delete document.body.dataset.project;
      document.body.replaceChildren(...page.content.map(node => node.cloneNode(true)));
      window.scrollTo({ top: 0, behavior: "instant" });
      page.mount(view, media);

      if (returning) {
        if (media) media.classList.remove("is-previewing");
        const link = cardFor(project);
        if (Number.isFinite(history.state?.galleryY)) {
          window.scrollTo({ top: history.state.galleryY, behavior: "instant" });
        } else if (url.hash) {
          document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
        }
        if (link && !inViewport(link.querySelector(".work-media"))) link.scrollIntoView({ block: "center", behavior: "instant" });
        link?.focus({ preventScroll: true });
      } else {
        const entry = mountMedia(media);
        if (isPlaying && entry.querySelector(".monitor")) {
          entry.classList.add("is-previewing");
          for (const anim of entry.getAnimations({ subtree: true })) {
            if (anim.animationName && Number.isFinite(phase)) {
              anim.pause();
              anim.currentTime = phase;
            }
          }
        }
        document.querySelector("main")?.focus({ preventScroll: true });
      }
    }

    if (!animated) { swap(); return; }
    media.style.viewTransitionName = "project-card";
    const running = document.startViewTransition(swap);
    transition = running;
    running.finished.finally(() => {
      if (transition !== running) return;
      media.style.removeProperty("view-transition-name");
      transition = null;
    }).catch(reportError);
  }).catch(error => {
    if (version !== routeVersion) return;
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
const initial = describe(document, location.href);
const entry = await import(initial.entry);
pages.set(currentPath, Promise.resolve({ ...initial, mount: entry.mount }));
history.scrollRestoration = "manual";
entry.mount(view);
if (initial.project) mountMedia();

// 카드를 가리키는 동안 소개 화면 준비. 실패하면 클릭 시 재시도
function prepareCard(event) {
  const card = event.target.closest("a.work-item[href]");
  if (card && !card.contains(event.relatedTarget)) prepare(new URL(card.href)).catch(() => {});
}
document.addEventListener("pointerover", prepareCard);
document.addEventListener("focusin", prepareCard);

document.addEventListener("click", event => {
  const link = event.target.closest("a.work-item[href], a.sheet-close[href]");
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      link.target && link.target !== "_self" || link.hasAttribute("download")) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin) return;
  event.preventDefault();
  if (link.matches(".sheet-close") && history.state?.galleryFrom) history.back();
  else navigate(url);
});
window.addEventListener("popstate", () => navigate(new URL(location.href), true));
