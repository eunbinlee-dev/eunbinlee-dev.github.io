// 핵심 구현 도식 공통 도구: 플로팅 글래스 카드·연결선·화살표 마크업과 진입 시 1회 재생 진행 적용

const clamp01 = v => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp01((p - a) / Math.max(.0001, b - a));
const easeOut = t => 1 - Math.pow(1 - t, 3);

export function glassDefs(id) {
  return `<defs>
    <filter id="${id}-card" x="-16%" y="-18%" width="132%" height="148%">
      <feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#182635" flood-opacity="0.068"/>
      <feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#182635" flood-opacity="0.035"/>
    </filter>
    <filter id="${id}-chip" x="-18%" y="-24%" width="136%" height="162%">
      <feDropShadow dx="0" dy="2.5" stdDeviation="3.2" flood-color="#182635" flood-opacity="0.065"/>
    </filter>
  </defs>`;
}

/** 흰 세라믹 카드. tone: "" | "accent"(강조 틴트) | "except"(예외 분기) | "soft"(옅은 칩) */
export function card(fid, x, y, w, h, { r = 10, tone = "", shadow = "card" } = {}) {
  const cls = `fk-card${tone ? " is-" + tone : ""}`;
  const filter = tone === "except" ? "" : ` filter="url(#${fid}-${shadow})"`;
  return `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${filter}/>`;
}

/** 진입 시 그려지는 연결선. tone: "" | "accent" | "except" */
export function line(d, [a, b], tone = "") {
  return `<path class="sw-draw fk-line${tone ? " is-" + tone : ""}" data-draw="${a},${b}" pathLength="1" d="${d}"/>`;
}

/** 선 끝 화살촉. dir: r·l·u·d */
export function head(x, y, dir, [a, b], tone = "") {
  const shapes = {
    r: `M${x - 4.2},${y - 3.2} L${x + .8},${y} L${x - 4.2},${y + 3.2}`,
    l: `M${x + 4.2},${y - 3.2} L${x - .8},${y} L${x + 4.2},${y + 3.2}`,
    d: `M${x - 3.2},${y - 4.2} L${x},${y + .8} L${x + 3.2},${y - 4.2}`,
    u: `M${x - 3.2},${y + 4.2} L${x},${y - .8} L${x + 3.2},${y + 4.2}`
  };
  return `<path class="sw-reveal fk-head${tone ? " is-" + tone : ""}" data-reveal="${a},${b}" d="${shapes[dir]}"/>`;
}

/** 진입 시 떠오르는 묶음 */
export function reveal([a, b], inner, dy = 6) {
  return `<g class="sw-reveal" data-reveal="${a},${b}"${dy ? ` data-dy="${dy}"` : ""}>${inner}</g>`;
}

/** 버림·거부 표시(작은 × 배지) */
export function reject(cx, cy) {
  return `<g class="fk-reject" transform="translate(${cx} ${cy})"><circle r="6.2"/><path d="M-2.3,-2.3 L2.3,2.3 M2.3,-2.3 L-2.3,2.3"/></g>`;
}

/** 통과 표시(작은 체크 배지) */
export function pass(cx, cy) {
  return `<g class="fk-pass" transform="translate(${cx} ${cy})"><circle r="6.2"/><path d="M-2.6,.2 L-.7,2.1 L2.8,-1.9"/></g>`;
}

export function figure(fig, label, viewBox, body) {
  const el = document.createElement("figure");
  el.className = "sw-fig";
  el.dataset.fig = fig;
  el.setAttribute("aria-label", label);
  const vh = Number(viewBox.trim().split(/\s+/)[3]);
  if (vh > 0) el.style.setProperty("--fig-h", String(vh));
  el.innerHTML = `<svg class="sw-svg" viewBox="${viewBox}" aria-hidden="true" focusable="false">${body}</svg>`;
  return el;
}

export function applyFigureProgress(fig, rawP) {
  if (!fig) return;
  const p = clamp01(rawP);
  if (!fig._cache) {
    fig._cache = {
      draws: [...fig.querySelectorAll("[data-draw]")].map(el => {
        const [a, b] = el.dataset.draw.split(",").map(Number);
        return { el, a, b };
      }),
      reveals: [...fig.querySelectorAll("[data-reveal]")].map(el => {
        const [a, b] = el.dataset.reveal.split(",").map(Number);
        return { el, a, b, dy: Number(el.dataset.dy || 0) };
      })
    };
  }
  for (const d of fig._cache.draws) {
    const t = easeOut(seg(p, d.a, d.b));
    d.el.style.strokeDashoffset = (1 - t).toFixed(4);
    d.el.style.opacity = t > .005 ? "1" : "0";
  }
  for (const r of fig._cache.reveals) {
    const t = easeOut(seg(p, r.a, r.b));
    r.el.style.opacity = t.toFixed(4);
    if (r.dy) r.el.style.transform = `translateY(${((1 - t) * r.dy).toFixed(2)}px)`;
  }
}
