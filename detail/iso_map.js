// 작품 상세 공통 등각 구성 지도: 작품별 지도 데이터(content)를 받아 구역·블록·간선·연결 강조를 그림
import { toolIconsSvg } from "./tool_icons.js?v=75c72064e864155d";

const U = 24;
const C = Math.cos(Math.PI / 6);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const readOnly = matchMedia("(max-width:760px)");
// 넓은 화면은 오른쪽 위 여백, 그다음 아래 가운데(두 구역 사이 빈 곳)
const CORNERS = ["tr", "bc", "br", "bl", "tl"];

export const P = (x, y, z = 0) => [(x - y) * C * U, ((x + y) / 2 - z) * U];
const fmt = p => p[0].toFixed(1) + "," + p[1].toFixed(1);
const poly = (pts, cls) => `<polygon class="${cls}" points="${pts.map(fmt).join(" ")}"/>`;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function roundedPath(pts, r = 9) {
  let d = "M" + fmt(pts[0]);
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.min(r, l1 / 2, l2 / 2);
    const p = [b[0] - (b[0] - a[0]) / l1 * k, b[1] - (b[1] - a[1]) / l1 * k];
    const q = [b[0] + (c[0] - b[0]) / l2 * k, b[1] + (c[1] - b[1]) / l2 * k];
    d += " L" + fmt(p) + " Q" + fmt(b) + " " + fmt(q);
  }
  return d + " L" + fmt(pts[pts.length - 1]);
}
export const routeD = pts => roundedPath(pts.map(([x, y]) => P(x, y)));

/* 블록 모양 */
function blockSvg(n, Pz) {
  const { x, y, w, d, h } = n;
  const top = [Pz(x, y, h), Pz(x + w, y, h), Pz(x + w, y + d, h), Pz(x, y + d, h)];
  const left = [Pz(x, y + d, 0), Pz(x + w, y + d, 0), Pz(x + w, y + d, h), Pz(x, y + d, h)];
  const right = [Pz(x + w, y, 0), Pz(x + w, y + d, 0), Pz(x + w, y + d, h), Pz(x + w, y, h)];
  let out = poly(left, "f-l") + poly(right, "f-r");
  if (n.kind === "rack") {
    // 서버 선반처럼 옆면에 홈
    const slots = Math.min(4, Math.floor(h / .5));
    for (let i = 1; i <= slots; i++) {
      const z = h * i / (slots + 1);
      out += `<path class="slot" d="M${fmt(Pz(x + w * .18, y + d, z))}L${fmt(Pz(x + w * .82, y + d, z))}M${fmt(Pz(x + w, y + d * .18, z))}L${fmt(Pz(x + w, y + d * .82, z))}"/>`;
    }
  }
  return out + poly(top, "f-t");
}

function sheetsSvg(n) {
  // 종이 묶음처럼 얇은 판 세 장
  let out = "";
  for (let i = 0; i < 3; i++) {
    const z0 = i * .32;
    out += blockSvg({ ...n, x: n.x + i * .08, y: n.y - i * .08, kind: "slab", h: .2 }, (a, b, z) => P(a, b, z + z0));
  }
  return out;
}

function drumSvg(n) {
  const cx = n.x + n.w / 2, cy = n.y + n.d / 2, r = n.w / 2, h = n.h;
  const ring = (z, from, to, steps) => Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + (to - from) * i / steps;
    return P(cx + r * Math.cos(a), cy + r * Math.sin(a), z);
  });
  const front = z => ring(z, -Math.PI / 4, Math.PI * 3 / 4, 18);
  let out = `<polygon class="f-body" points="${[...front(0), ...front(h).reverse()].map(fmt).join(" ")}"/>`;
  for (let i = 1; i < 3; i++) out += `<polyline class="band" points="${front(h * i / 3).map(fmt).join(" ")}"/>`;
  return out + `<polygon class="f-t" points="${ring(h, 0, Math.PI * 2, 36).map(fmt).join(" ")}"/>`;
}

// 중앙 허브는 바닥판만 그리고 실제 그림은 작품별 허브(.hub-art)가 덧입힘
function hubSvg(n) {
  const { x, y, w, d } = n;
  return poly([P(x, y), P(x + w, y), P(x + w, y + d), P(x, y + d)], "hub-base");
}

function shape(n) {
  if (n.kind === "hub") return hubSvg(n);
  if (n.kind === "drum") return drumSvg(n);
  if (n.kind === "sheets") return sheetsSvg(n);
  return blockSvg(n, P);
}

// 바닥에 눕힌 글자: x축 구간은 오른쪽 아래로, y축 구간은 오른쪽 위로 읽힘
function floorText(a, b, text, cls) {
  const alongX = a[1] === b[1];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const off = .32;
  const at = alongX ? P(mid[0], mid[1] - off) : P(mid[0] - off, mid[1]);
  const m = alongX ? `${C} .5 ${-C} .5` : `${C} -.5 ${C} .5`;
  return `<text class="${cls}" transform="matrix(${m} ${at[0].toFixed(1)} ${at[1].toFixed(1)})">${esc(text)}</text>`;
}

function buildSvg({ roles, sections, nodes, trunks }) {
  const parts = [];
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = ([px, py], pad = 0) => {
    bounds[0] = Math.min(bounds[0], px - pad); bounds[1] = Math.min(bounds[1], py - pad);
    bounds[2] = Math.max(bounds[2], px + pad); bounds[3] = Math.max(bounds[3], py + pad);
  };

  let grid = "";
  for (let i = -24; i <= 24; i += 2) grid += `M${fmt(P(i, -24))}L${fmt(P(i, 24))}M${fmt(P(-24, i))}L${fmt(P(24, i))}`;
  parts.push(`<path class="iso-grid" d="${grid}"/>`);

  for (const s of sections) {
    const corners = [P(s.x, s.y), P(s.x + s.w, s.y), P(s.x + s.w, s.y + s.d), P(s.x, s.y + s.d)];
    corners.forEach(p => grow(p));
    parts.push(`<g class="map-section" data-section="${s.id}">${poly(corners, "section-floor")}</g>`);
  }

  // 구역 사이 간선과 바닥 이름
  for (const t of trunks) {
    t.points.forEach(([x, y]) => grow(P(x, y), 6));
    parts.push(`<path class="trunk${t.editor ? " is-editor" : ""}" data-trunk="${t.id}" d="${routeD(t.points)}"/>`);
  }
  for (const t of trunks) {
    if (t.label) parts.push(floorText(t.points[t.at], t.points[t.at + 1], t.label, "trunk-label"));
  }
  parts.push('<g class="trunk-marks" aria-hidden="true"></g><g class="lit-layer" aria-hidden="true"></g>');

  for (const s of sections) {
    const [x, y] = s.front ? P(s.x + s.w, s.y + s.d) : P(s.x, s.y);
    const baseline = y + (s.front ? 26 : -14);
    grow([x, baseline], 16);
    parts.push(`<text class="section-name" data-assembly="${s.id}" x="${x.toFixed(1)}" y="${baseline.toFixed(1)}">${esc(roles[s.id])}</text>`);
  }

  const order = [...nodes].sort((a, b) => (a.x + a.w / 2 + a.y + a.d / 2) - (b.x + b.w / 2 + b.y + b.d / 2));
  for (const n of order) {
    const sheetShift = n.kind === "sheets" ? .16 : 0;
    const [lx, ly] = P(n.x + n.w / 2 + sheetShift, n.y + n.d / 2 - sheetShift, n.kind === "sheets" ? .84 : n.h);
    const hub = n.kind === "hub";
    const pad = hub ? 30 : 0;
    for (const x of [n.x, n.x + n.w]) for (const y of [n.y, n.y + n.d]) { grow(P(x, y), pad); grow(P(x, y, n.h), pad); }
    const hasIcons = Boolean(n.icons?.length);
    const hasSub = Boolean(n.sub);
    if (hasIcons) grow([lx, ly - 32], 4);
    const labelY = ly + (hasSub ? -1.5 : hasIcons ? 3 : 0);
    const subMarkup = !hub && hasSub
      ? `<text class="node-sub${n.sub.length > 14 ? " is-tight" : ""}" x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}">${esc(n.sub)}</text>`
      : "";
    const iconsMarkup = !hub && hasIcons
      ? toolIconsSvg(n.icons, lx, ly, { size: 16.5, gap: 4.5, dx: 0, dy: hasSub ? -21.5 : -19.5 })
      : "";
    const cls = `node t-${n.tone}${n.off ? " is-off" : ""}${n.editor ? " is-editor" : ""}`;
    parts.push(`<g class="${cls}" data-node="${n.id}" tabindex="0" role="button" aria-label="${esc(n.label)}">
      ${shape(n)}${hub ? "" : `<text class="lid-label" x="${lx.toFixed(1)}" y="${labelY.toFixed(1)}" font-size="12">${esc(n.label)}</text>${subMarkup}${iconsMarkup}`}</g>`);
  }

  const view = [bounds[0] - 14, bounds[1] - 10, bounds[2] - bounds[0] + 28, bounds[3] - bounds[1] + 20];
  return { svg: parts.join(""), view };
}

/* 움직이는 점. 움직임을 줄인 환경에서만 점 대신 방향 표시 */
// 도착 블록 바로 앞: 같은 블록으로 모이는 선은 같은 자리에 겹침. 블록 높이에 가리지 않도록 46px 앞
function chevron(path, reverse) {
  const len = path.getTotalLength(), back = Math.min(len / 2, 46);
  const at = reverse ? back : len - back;
  const p = path.getPointAtLength(at), q = path.getPointAtLength(at + (reverse ? -1 : 1));
  const angle = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
  return `<path class="chevron" d="M-4.5,-3.6 L1,0 L-4.5,3.6" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${angle.toFixed(1)})"/>`;
}

// 한 주기 안에서 [시작, 끝] 비율 구간에만 선을 따라 이동
function packet(d, reverse, cls, period, from = 0, to = 1) {
  const kp = reverse ? "1;1;0;0" : "0;0;1;1";
  const kt = `0;${from.toFixed(4)};${to.toFixed(4)};1`;
  const show = `<animate attributeName="opacity" begin="indefinite" dur="${period.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" values="0;1;0" keyTimes="0;${from.toFixed(4)};${Math.min(.9999, to).toFixed(4)}"/>`;
  return `<circle class="${cls}" r="${cls === "packet" ? 3.6 : 2.5}" opacity="0">
    <animateMotion begin="indefinite" dur="${period.toFixed(2)}s" repeatCount="indefinite" path="${d}" keyPoints="${kp}" keyTimes="${kt}" calcMode="linear"/>${show}</circle>`;
}

// 선택한 블록 기준으로 보내는 것과 받는 것
export function connectionsOf(relations, id) {
  const out = [];
  for (const r of relations) {
    if (r.from === id) out.push({ rel: r.id, to: r.to, sends: r.send, gets: r.reply, off: r.off });
    else if (r.to === id) out.push({ rel: r.id, to: r.from, sends: r.reply, gets: r.send, off: r.off });
  }
  return out;
}

export function mountIsoMap(host, content, { label = "프로젝트 구성 지도" } = {}) {
  const { nodes, relations } = content;
  const byId = new Map(nodes.map(n => [n.id, n]));
  const relById = new Map(relations.map(r => [r.id, r]));
  const connections = id => connectionsOf(relations, id);

  host.classList.add("iso-map", "is-full");
  host.innerHTML = `<div class="iso-body"><div class="iso-stage-wrap"><div class="iso-stage"><svg class="iso-svg" role="group" aria-label="${esc(label)}"></svg></div></div><aside class="iso-card" aria-live="polite" hidden></aside></div>`;

  const svg = host.querySelector(".iso-svg");
  const card = host.querySelector(".iso-card");
  const { svg: drawing, view } = buildSvg(content);
  svg.setAttribute("viewBox", view.map(v => v.toFixed(1)).join(" "));
  svg.innerHTML = drawing;
  const blocks = new Map([...svg.querySelectorAll("[data-node]")].map(el => [el.dataset.node, el]));
  const litLayer = svg.querySelector(".lit-layer");
  const marks = svg.querySelector(".trunk-marks");
  const stop = new AbortController();
  const on = { signal: stop.signal };
  const state = { pinned: null, hovered: null, focused: null };
  let painted = null;

  const startAnimations = (root, offset = 0) => {
    for (const a of root.querySelectorAll("animate, animateMotion")) a.beginElementAt(offset);
  };

  // 개요: 런타임 간선은 느리게 움직이는 점, 빌드·에디터(점선) 간선과 움직임 축소 환경은 고정 방향 표시
  function drawMarks() {
    let out = "";
    for (const path of svg.querySelectorAll(".trunk")) {
      if (reduce.matches || path.classList.contains("is-editor")) out += chevron(path, false);
      else {
        const len = path.getTotalLength(), move = Math.max(2.2, len / 34), period = move + 1.4;
        out += packet(path.getAttribute("d"), false, "ambient", period, 0, move / period);
      }
    }
    marks.innerHTML = out;
    // 간선마다 출발 시점을 흩뜨림
    marks.querySelectorAll("circle").forEach((c, i) => startAnimations(c, -((i * 1.37) % 4)));
  }

  function litSet() {
    const id = state.pinned || state.hovered || state.focused;
    if (!id) return null;
    const conns = connections(id);
    return { key: `n:${id}`, self: id, nodes: new Set([id, ...conns.map(c => c.to)]), go: conns.map(c => [c.rel, c.to === relById.get(c.rel).to ? 1 : -1]) };
  }

  function drawLit(lit) {
    let under = "", over = "";
    // 꺼 둔 경로를 먼저 그려 공유 구간은 실선으로 보이게 함
    const go = [...lit.go].sort((a, b) => Boolean(relById.get(b[0]).off) - Boolean(relById.get(a[0]).off));
    const segs = go.map(([id]) => {
      const r = relById.get(id), d = routeD(r.points);
      under += `<path class="lit-halo" d="${d}"/>`;
      over += `<path class="lit-route${r.off ? " is-off" : ""}${r.editor ? " is-editor" : ""}" d="${d}"/>`;
      return { d, off: Boolean(r.off), editor: Boolean(r.editor) };
    });
    litLayer.innerHTML = under + over;
    const paths = [...litLayer.querySelectorAll(".lit-route")];
    const lens = paths.map(p => p.getTotalLength());
    let extra = "";
    const speed = 150;
    segs.forEach((s, i) => {
      if (s.off) return;
      if (reduce.matches || s.editor) extra += chevron(paths[i], false);
      else {
        const dur = Math.max(.8, lens[i] / speed), period = dur + .7;
        extra += packet(s.d, false, "packet", period, 0, dur / period);
      }
    });
    litLayer.insertAdjacentHTML("beforeend", extra);
    startAnimations(litLayer);
  }

  function paint(force = false) {
    const lit = litSet();
    const key = lit?.key || "";
    if (!force && key === painted) return;
    painted = key;
    svg.classList.toggle("has-lit", Boolean(lit));
    litLayer.replaceChildren();
    if (lit) drawLit(lit);
    for (const [id, el] of blocks) {
      el.classList.toggle("lit", Boolean(lit?.nodes.has(id)));
      el.classList.toggle("self", lit?.self === id);
      el.setAttribute("aria-pressed", String(id === state.pinned));
    }
  }

  function renderCard() {
    card.hidden = !state.pinned;
    const n = byId.get(state.pinned);
    card.innerHTML = n ? `<h3>${esc(n.label)}</h3><p class="iso-card-text">${esc(n.text)}</p>` : "";
    placeCard();
  }

  // 후보 위치 중 선택한 블록과 연결 블록을 가장 덜 가리는 곳. 모바일(760px 이하)은 보기 전용
  function placeCard() {
    if (card.hidden || readOnly.matches) return;
    const linked = new Set(state.pinned ? connections(state.pinned).map(c => c.to) : []);
    const weight = id => id === state.pinned ? 5 : linked.has(id) ? 1 : .15;
    const boxes = [...blocks].map(([id, el]) => [el.getBoundingClientRect(), weight(id)]);
    let best = null;
    for (const corner of CORNERS) {
      card.dataset.corner = corner;
      const c = card.getBoundingClientRect();
      const cover = boxes.reduce((sum, [r, w]) => sum + w * Math.max(0, Math.min(c.right, r.right) - Math.max(c.left, r.left)) * Math.max(0, Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top)), 0);
      if (!best || cover < best.cover) best = { corner, cover };
      if (!cover) break;
    }
    card.dataset.corner = best.corner;
  }

  function select(id) {
    state.pinned = !readOnly.matches && byId.has(id) ? id : null;
    state.hovered = state.focused = null;
    renderCard();
    paint(true);
  }

  function choose(el) {
    if (readOnly.matches) return;
    const id = el?.dataset.node || null;
    select(id === state.pinned ? null : id);
  }

  function syncMode() {
    const locked = readOnly.matches;
    for (const el of blocks.values()) el.setAttribute("tabindex", locked ? "-1" : "0");
    if (locked && state.pinned) select(null);
    else placeCard();
  }

  svg.addEventListener("pointerover", e => {
    if (e.pointerType === "touch" || readOnly.matches) return;
    state.hovered = e.target.closest("[data-node]")?.dataset.node || null;
    paint();
  }, on);
  svg.addEventListener("pointerleave", () => { state.hovered = null; paint(); }, on);
  svg.addEventListener("focusin", e => { if (readOnly.matches) return; state.focused = e.target.closest("[data-node]")?.dataset.node || null; paint(); }, on);
  svg.addEventListener("focusout", () => { state.focused = null; paint(); }, on);
  svg.addEventListener("click", e => choose(e.target.closest("[data-node]")), on);
  svg.addEventListener("keydown", e => {
    const el = e.target.closest("[data-node]");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); choose(el); }
  }, on);

  // Esc로 선택 해제
  host.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !state.pinned) return;
    e.preventDefault();
    e.stopPropagation();
    const origin = blocks.get(state.pinned);
    select(null);
    origin?.focus({ preventScroll: true });
  }, on);

  reduce.addEventListener("change", () => { drawMarks(); paint(true); }, on);
  readOnly.addEventListener("change", syncMode, on);
  addEventListener("resize", placeCard, on);
  drawMarks();
  select(null);
  syncMode();
  return {
    destroy() { stop.abort(); litLayer.replaceChildren(); marks.replaceChildren(); },
    select,
    card,
    svg
  };
}
