import { projects } from "./projects.js?v=0c2268aab95deed4";

import { makePreview, enablePreviews } from "./previews.js?v=0c2268aab95deed4";

const $ = s => document.querySelector(s);
const asset = path => "/assets/" + path;
let dialog;
const byId = new Map(projects.map(p => [p.id, p]));

const leadVideos = {
  "burn-my-nest": { image: "film/puzzle.webp", video: "film/puzzle-play.mp4" }
};

const cardConfig = {
  "happy-cat": {
    kind: "모바일 1인 개발",
    desc: "아픈 고양이를 돌보고 치료해 새 가족을 찾아 주는 모바일 육성 게임입니다.",
    facts: [["담당", "1인 개발 전담 (출시·운영)"], ["기술", "Unity 2D, C#, URP 2D Shader, Easy Save 3, Aseprite"]],
    standalone: "myhappycat.html"
  },
  odie: {
    kind: "2D 액션 어드벤처",
    desc: "숲속 철로와 광산을 탐험하며 몬스터와 맞서는 2D 픽셀 액션 어드벤처입니다.",
    facts: [["담당", "Unity 클라이언트 전담"], ["기술", "Unity 2D, C#, ScriptableObject, Addressables, FMOD, Tiled"]],
    standalone: "odieodyssey.html"
  },
  centient: {
    kind: "3D 어드벤처",
    desc: "웹 데모로 체험하고 Unity 본편으로 이어지는 1980년대 골목 3D 게임입니다.",
    facts: [["담당", "Unity 본편, 웹 데모, 멀티플레이"], ["기술", "Unity 6, Three.js, WebSocket, Node.js, Cloudflare, Blender MCP"]],
    standalone: "centientmetaverse.html"
  },
  "burn-my-nest": {
    kind: "인터랙티브 내러티브",
    desc: "기억을 맞추고 잔을 채우는 터치 연출로 감정을 따라가는 인터랙티브 게임입니다.",
    facts: [["담당", "Unity 클라이언트 전담"], ["기술", "Unity 2D, C#, WebGL, Unity Editor, uGUI, ScriptableObject"]],
    standalone: "burnmynest.html"
  },
  polpoland: {
    kind: "팀 협업 운영 허브",
    desc: "팀 일정 보드에 리서치와 AI 팀원 작업 배정을 묶은 운영 도구입니다.",
    facts: [["담당", "전체 설계, 웹·iOS 개발"], ["기술", "Cloudflare Workers, Durable Objects, R2, React, SwiftUI, Node.js"]],
    standalone: "polpoland.html"
  },
  "shorts-pipeline": {
    standalone: "shortspipeline.html",
    kind: "AI 영상 자동화",
    desc: "주제 기획과 AI 영상 생성부터 검토, YouTube 예약 게시까지 잇는 자동화 도구입니다.",
    facts: [["담당", "자동화 파이프라인 설계·개발 전담"], ["기술", "Cloudflare Workers, Durable Objects, R2, ComfyUI, FFmpeg, YouTube API"]]
  },
  companion: {
    kind: "모바일 캐릭터 앱",
    desc: "3D AI 캐릭터와 통화하고 미니게임과 랭킹을 함께 즐기는 모바일 앱입니다.",
    facts: [["담당", "Unity 클라이언트 전담"], ["기술", "Unity, C#, WebGL, UaaL, React Native Bridge"]],
    standalone: "supernova.html"
  },
  "order-options": {
    kind: "데스크톱 업무 자동화",
    desc: "다중 쇼핑몰 주문 수집과 매입 옵션 비교, 매출 정산까지 처리하는 자동화 시스템입니다.",
    facts: [["담당", "발주·정산 시스템 설계·개발 전담"], ["기술", "Electron, Node.js, Python, SQLite, Vision OCR"]],
    standalone: "orderoptions.html"
  }
};

let trigger = null;
let returnY = 0;

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

function renderCard(project, sharedMedia) {
  const cfg = cardConfig[project.id] || {
    kind: project.type,
    desc: project.summary,
    facts: [["기술", project.stack.slice(0, 3).join(" · ")]]
  };

  const item = cfg.standalone ? el("a", "work-item") : el("button", "work-item");
  if (cfg.standalone) {
    item.href = cfg.standalone;
  } else {
    item.type = "button";
    item.addEventListener("click", () => openFromPage(project, item));
  }
  item.dataset.id = project.id;

  const media = sharedMedia?.dataset.id === project.id ? sharedMedia : makePreview(project);
  media.dataset.id = project.id;
  const details = el("div", "work-notes");
  details.append(el("p", "work-desc", cfg.desc));
  if (cfg.facts?.length) {
    const drawer = el("dl", "work-drawer");
    for (const [label, value] of cfg.facts) {
      const col = el("div");
      col.append(el("dt", "", label), el("dd", "", value));
      drawer.append(col);
    }
    details.append(drawer);
  }

  const caption = el("div", "work-caption");
  const head = el("div", "work-head");
  head.append(el("h3", "work-title", project.title), el("span", "work-kind", cfg.kind));
  caption.append(head, details);

  item.append(media, caption);
  return item;
}

function renderGrids(view, sharedMedia) {
  const games = ["centient", "happy-cat", "odie", "burn-my-nest", "companion"]
    .map(id => byId.get(id))
    .filter(Boolean);
  $("#games-grid")?.replaceChildren(...games.map(project => renderCard(project, sharedMedia)));

  const programs = ["shorts-pipeline", "polpoland", "order-options"]
    .map(id => byId.get(id))
    .filter(Boolean);
  $("#programs-grid")?.replaceChildren(...programs.map(project => renderCard(project, sharedMedia)));
  enablePreviews(document.querySelectorAll(".work-item"), view, sharedMedia);
}

function photo(path, alt) {
  const img = el("img");
  img.src = asset(path);
  img.alt = alt;
  img.decoding = "async";
  img.loading = "lazy";
  return img;
}

function figureFor(project, part) {
  const wrap = el("div", "part-media");
  if (part.portrait) wrap.classList.add("portrait");
  if (project.pixelArt) wrap.classList.add("pixel-art");
  const figure = el("figure");
  if (part.video) {
    const video = el("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "none";
    video.poster = asset(part.image);
    video.src = asset(part.video);
    video.setAttribute("aria-label", part.alt);
    figure.append(video);
  } else {
    figure.append(photo(part.image, part.alt));
  }
  figure.append(el("figcaption", "", part.caption));
  wrap.append(figure);
  return wrap;
}

function showProject(project) {
  const detailPage = cardConfig[project.id]?.standalone;
  if (detailPage) {
    location.replace(detailPage);
    return;
  }
  dialog.querySelectorAll("video").forEach(v => v.pause());
  dialog.style.setProperty("--hue", project.color);
  dialog.dataset.group = project.group === "games" ? "games" : "tools";
  $("#sheet-name").textContent = project.title;
  $("#project-title").textContent = project.title;
  $("#project-type").textContent = project.type;

  const facts = $("#project-facts");
  facts.replaceChildren();
  for (const [label, value] of [["기간", project.period], ["담당", project.role], ["기술", project.stack.join(", ")]]) {
    if (!value) continue;
    const row = el("div");
    row.append(el("dt", "", label), el("dd", "", value));
    facts.append(row);
  }

  $("#project-lead").textContent = project.lead;

  const ai = $("#project-ai");
  ai.hidden = !project.ai;
  if (project.ai) {
    ai.querySelector(".ai-tool ul").replaceChildren(...project.ai.tool.map(t => el("li", "", t)));
    ai.querySelector(".ai-self ul").replaceChildren(...project.ai.self.map(t => el("li", "", t)));
  }

  const media = $("#project-media");
  media.replaceChildren();
  media.className = "lead-media";
  const lead = project.parts[0];
  const lv = leadVideos[project.id];
  if (project.pixelArt) media.classList.add("pixel-art");
  if (lv?.video && lead?.portrait) media.classList.add("portrait");
  if (lv?.video) {
    const v = el("video");
    v.controls = true;
    v.playsInline = true;
    v.muted = true;
    v.loop = true;
    v.preload = "metadata";
    v.poster = asset(lv.image);
    v.src = asset(lv.video);
    v.setAttribute("aria-label", lead?.alt || project.alt);
    media.append(v);
  } else {
    media.append(photo(project.scene?.play?.image || project.thumb, project.alt));
  }

  const shown = new Set([project.scene?.play?.image || project.thumb, lv?.image]);
  const parts = $("#project-parts");
  parts.replaceChildren();
  for (const part of project.parts) {
    const row = el("section", "part");
    const text = el("div", "part-text");
    text.append(el("h3", "", part.title), el("p", "", part.text));
    if (part.steps) {
      const steps = el("ol", "steps");
      steps.setAttribute("aria-label", "처리 순서");
      for (const step of part.steps) {
        const li = el("li");
        li.append(el("span", "", step));
        steps.append(li);
      }
      text.append(steps);
    }
    if (!part.image || shown.has(part.image)) row.classList.add("text-only");
    else {
      row.append(figureFor(project, part));
      shown.add(part.image);
    }
    row.append(text);
    parts.append(row);
  }

  $("#project-links").replaceChildren();

  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  document.title = project.title + " · 이은빈 포트폴리오";
}

function openFromPage(project, opener) {
  trigger = opener;
  returnY = scrollY;
  const url = new URL(location.href);
  url.searchParams.set("project", project.id);
  history.pushState({ detail: true, returnY }, "", url);
  showProject(project);
}

function closeProject() {
  if (history.state?.detail) history.back();
  else {
    const url = new URL(location.href);
    url.searchParams.delete("project");
    history.replaceState(null, "", url);
    syncRoute();
  }
}

function syncRoute() {
  const id = new URLSearchParams(location.search).get("project");
  const project = byId.get(id);
  if (project) {
    showProject(project);
  } else if (dialog.open) {
    dialog.querySelectorAll("video").forEach(v => v.pause());
    dialog.close();
    $("#project-media").replaceChildren();
    document.title = "이은빈 · 게임 개발자";
    const back = trigger;
    const top = returnY;
    trigger = null;
    requestAnimationFrame(() => {
      scrollTo({ top, behavior: "instant" });
      back?.focus({ preventScroll: true });
    });
  }
}

export function mount(view, sharedMedia) {
  dialog = $("#project-dialog");
  renderGrids(view, sharedMedia);

  dialog.addEventListener("cancel", e => {
    e.preventDefault();
    closeProject();
  });
  dialog.addEventListener("click", e => {
    if (e.target.closest("[data-dismiss]")) closeProject();
  });
  view.listen(window, "popstate", syncRoute);

  syncRoute();
}
