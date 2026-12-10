// 전체 구성 지도: 왼쪽 PC 운영 앱(Electron) ↔ 4개 순환 운영 구역(주문·발주 수신 · 매입 후보·AI 판독 · 원스톱 주문·출고 · 매출·정산 통계)
import { toolIconsSvg } from "../detail/tool_icons.js?v=2be98d34fc4d67c4";

const U = 24;
const C = Math.cos(Math.PI / 6);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const readOnly = matchMedia("(max-width:760px)");

const P = (x, y, z = 0) => [(x - y) * C * U, ((x + y) / 2 - z) * U];
const fmt = p => p[0].toFixed(1) + "," + p[1].toFixed(1);
const poly = (pts, cls) => `<polygon class="${cls}" points="${pts.map(fmt).join(" ")}"/>`;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const ZONE_ORDER = ["intake", "collect", "fulfill", "analytics"];
const ZONE_META = {
  intake: { color: "#626f82", soft: "#f2f6fb" },
  collect: { color: "#8b6975", soft: "#f9f4f6" },
  fulfill: { color: "#c53733", soft: "#fff4f1" },
  analytics: { color: "#967351", soft: "#faf6f1" }
};

const TRUNK_DELAY = {
  "t-app-in": 240, "t-in-led": 300,
  "t-in-col": 380, "t-col-opt": 440, "t-col-ai": 470, "t-opt-prc": 510, "t-ai-prc": 540,
  "t-col-ful": 600, "t-ful-rec": 650, "t-ful-shp": 680, "t-rec-st": 720, "t-shp-st": 740,
  "t-ful-anl": 800, "t-anl-rep": 850, "t-rep-app": 900
};

function roundedPath(pts, r = 9) {
  let d = "M" + fmt(pts[0]);
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    if (l1 < .001 || l2 < .001) continue;
    const k = Math.min(r, l1 / 2, l2 / 2);
    const p = [b[0] - (b[0] - a[0]) / l1 * k, b[1] - (b[1] - a[1]) / l1 * k];
    const q = [b[0] + (c[0] - b[0]) / l2 * k, b[1] + (c[1] - b[1]) / l2 * k];
    d += " L" + fmt(p) + " Q" + fmt(b) + " " + fmt(q);
  }
  return d + " L" + fmt(pts[pts.length - 1]);
}
const routeD = pts => roundedPath(pts.map(([x, y]) => P(x, y)));

function roundedClosedPoly(pts, r = 20) {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n], curr = pts[i], next = pts[(i + 1) % n];
    const l1 = Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
    const l2 = Math.hypot(next[0] - curr[0], next[1] - curr[1]);
    const k = Math.min(r, l1 * .42, l2 * .42);
    const p1 = [curr[0] - (curr[0] - prev[0]) / l1 * k, curr[1] - (curr[1] - prev[1]) / l1 * k];
    const p2 = [curr[0] + (next[0] - curr[0]) / l2 * k, curr[1] + (next[1] - curr[1]) / l2 * k];
    d += (i === 0 ? `M${fmt(p1)}` : ` L${fmt(p1)}`) + ` Q${fmt(curr)} ${fmt(p2)}`;
  }
  return d + " Z";
}

function blockSvg(n, Pz) {
  const { x, y, w, d, h } = n;
  const top = [Pz(x, y, h), Pz(x + w, y, h), Pz(x + w, y + d, h), Pz(x, y + d, h)];
  const left = [Pz(x, y + d, 0), Pz(x + w, y + d, 0), Pz(x + w, y + d, h), Pz(x, y + d, h)];
  const right = [Pz(x + w, y, 0), Pz(x + w, y + d, 0), Pz(x + w, y + d, h), Pz(x + w, y, h)];
  let out = poly(left, "f-l") + poly(right, "f-r");
  if (n.kind === "rack") {
    const slots = Math.min(4, Math.floor(h / .5));
    for (let i = 1; i <= slots; i++) {
      const z = h * i / (slots + 1);
      out += `<path class="slot" d="M${fmt(Pz(x + w * .18, y + d, z))}L${fmt(Pz(x + w * .82, y + d, z))}M${fmt(Pz(x + w, y + d * .18, z))}L${fmt(Pz(x + w, y + d * .82, z))}"/>`;
    }
  }
  return out + poly(top, "f-t");
}

function sheetsSvg(n) {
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

// 운영 데스크톱 앱 PC 단말기: 유리판 위 각진 모니터(키보드 없음) + 앱 심볼 아이콘 + 하단 캡션
function browserHubSvg(n, iconHref) {
  const corners = [P(n.x, n.y), P(n.x + n.w, n.y), P(n.x + n.w, n.y + n.d), P(n.x, n.y + n.d)];
  const dGlass = roundedClosedPoly(corners, 18);
  const [cx, cy] = P(n.cx, n.cy);
  return `<g class="hub-art" aria-hidden="true">
    <ellipse class="hub-gl-aura" cx="${cx.toFixed(1)}" cy="${(cy + 4).toFixed(1)}" rx="88" ry="52" fill="url(#or-hub-aura)"/>
    <path class="hub-gl-plate" d="${dGlass}" filter="url(#map-hub-shadow)"/>
    <g class="hub-browser" transform="translate(${cx.toFixed(1)} ${(cy + 2).toFixed(1)})">
      <ellipse cx="0" cy="34.5" rx="28" ry="4.5" fill="#182532" opacity=".11"/>
      <polygon class="pc-stand-neck" points="-8,15 8,15 11,30 -11,30" fill="url(#or-stand-grad)"/>
      <rect class="pc-stand-foot" x="-24" y="29" width="48" height="4.2" rx="2.1" fill="url(#or-foot-grad)"/>
      <rect class="phone-shadow" x="-52" y="-42.5" width="104" height="60" rx="5.2" filter="url(#map-phone-shadow)"/>
      <rect class="phone-depth" x="-52" y="-42.5" width="104" height="60" rx="5.2"/>
      <rect class="phone-frame" x="-52" y="-45" width="104" height="60" rx="5.2" fill="url(#or-phone-body)"/>
      <path class="pc-chin" d="M-51.4,7.5 H51.4 V10.5 Q51.4,14.4 47.4,14.4 H-47.4 Q-51.4,14.4 -51.4,10.5 Z" fill="url(#or-chin-grad)"/>
      <circle cx="0" cy="11" r="1.2" fill="#7c8f9f"/>
      <rect class="phone-screen" x="-48.8" y="-42" width="97.6" height="49.5" rx="2.6" fill="url(#or-browser-screen)"/>
      <g clip-path="url(#or-browser-clip)">
        <rect x="-49" y="-42.5" width="98" height="12.5" fill="#e8eff5"/>
        <line x1="-49" y1="-30" x2="49" y2="-30" stroke="rgba(42,60,76,.12)" stroke-width=".7"/>
        <circle cx="-42" cy="-36.2" r="1.8" fill="#e4947a"/>
        <circle cx="-36.5" cy="-36.2" r="1.8" fill="#e6c064"/>
        <circle cx="-31" cy="-36.2" r="1.8" fill="#7ec29d"/>
        <rect x="-21" y="-39.2" width="56" height="6" rx="3" fill="#ffffff" stroke="rgba(42,60,76,.10)" stroke-width=".6"/>
        <text class="browser-url" x="7" y="-34.8" text-anchor="middle">Electron App</text>
        <polygon class="phone-glare" points="16,-30 50,-30 50,4 -6,-30"/>
      </g>
      <g class="phone-app" transform="translate(0 -11) scale(.82)">
        <rect class="phone-app-bg" x="-17" y="-17" width="34" height="34" rx="8" filter="url(#map-tile-shadow)"/>
        <image class="hub-app-img" href="${iconHref}" x="-16" y="-16" width="32" height="32" clip-path="url(#or-app-clip)"/>
        <rect class="phone-app-rim" x="-17" y="-17" width="34" height="34" rx="8"/>
      </g>
    </g>
    <text class="hub-caption" x="${cx.toFixed(1)}" y="${(cy + 56).toFixed(1)}">${esc(n.label)}</text>
  </g>`;
}

function shape(n, iconHref) {
  if (n.kind === "browser") return browserHubSvg(n, iconHref);
  if (n.kind === "drum") return drumSvg(n);
  if (n.kind === "sheets") return sheetsSvg(n);
  return blockSvg(n, P);
}

// 바닥에 눕힌 글자: x축 구간은 오른쪽 아래로, y축 구간은 오른쪽 위로 읽힘
function floorText(a, b, text, cls) {
  const alongX = Math.abs(a[1] - b[1]) < .01;
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const off = .38;
  const at = alongX ? P(mid[0], mid[1] - off) : P(mid[0] - off, mid[1]);
  const m = alongX ? `${C} .5 ${-C} .5` : `${C} -.5 ${C} .5`;
  return `<text class="${cls}" transform="matrix(${m} ${at[0].toFixed(1)} ${at[1].toFixed(1)})">${esc(text)}</text>`;
}

function defsSvg() {
  return `<defs>
    <filter id="map-glass-shadow" x="-18%" y="-18%" width="136%" height="146%">
      <feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#182635" flood-opacity="0.10"/>
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#182635" flood-opacity="0.05"/>
    </filter>
    <filter id="map-hub-shadow" x="-26%" y="-26%" width="152%" height="162%">
      <feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#182635" flood-opacity="0.12"/>
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#182635" flood-opacity="0.06"/>
    </filter>
    <filter id="map-phone-shadow" x="-24%" y="-18%" width="148%" height="148%">
      <feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#182635" flood-opacity="0.16"/>
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#182635" flood-opacity="0.09"/>
    </filter>
    <filter id="map-tile-shadow" x="-25%" y="-25%" width="150%" height="165%">
      <feDropShadow dx="0" dy="1.8" stdDeviation="2.1" flood-color="#182635" flood-opacity="0.11"/>
    </filter>
    <radialGradient id="or-hub-aura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#c53733" stop-opacity=".16"/>
      <stop offset="68%" stop-color="#c53733" stop-opacity=".04"/>
      <stop offset="100%" stop-color="#c53733" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="or-phone-body" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3e5163"/>
      <stop offset="55%" stop-color="#283847"/>
      <stop offset="100%" stop-color="#1d2a36"/>
    </linearGradient>
    <linearGradient id="or-chin-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#eef3f7"/>
      <stop offset="100%" stop-color="#d2dce5"/>
    </linearGradient>
    <linearGradient id="or-stand-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#c3ced8"/>
      <stop offset="100%" stop-color="#dce4ec"/>
    </linearGradient>
    <linearGradient id="or-foot-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#eaf0f5"/>
      <stop offset="100%" stop-color="#c6d1dc"/>
    </linearGradient>
    <linearGradient id="or-browser-screen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fffaf9"/>
      <stop offset="100%" stop-color="#f4eceb"/>
    </linearGradient>
    <clipPath id="or-browser-clip"><rect x="-48.8" y="-42" width="97.6" height="49.5" rx="2.6"/></clipPath>
    <clipPath id="or-app-clip"><rect x="-16" y="-16" width="32" height="32" rx="7.2"/></clipPath>
    <linearGradient id="glass-plate-fill" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity=".95"/>
      <stop offset="100%" stop-color="#f2f6fa" stop-opacity=".86"/>
    </linearGradient>
    <linearGradient id="glass-hub-fill" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity=".98"/>
      <stop offset="100%" stop-color="#fff4f1" stop-opacity=".92"/>
    </linearGradient>
    ${ZONE_ORDER.map(id => `<linearGradient id="glass-tint-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity=".94"/>
      <stop offset="100%" stop-color="${ZONE_META[id].soft}" stop-opacity=".88"/>
    </linearGradient>`).join("")}
  </defs>`;
}

function buildSvg({ roles, sections, nodes, trunks }, iconHref) {
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = ([x, y], pad = 0) => {
    bounds[0] = Math.min(bounds[0], x - pad); bounds[1] = Math.min(bounds[1], y - pad);
    bounds[2] = Math.max(bounds[2], x + pad); bounds[3] = Math.max(bounds[3], y + pad);
  };

  const parts = [defsSvg()];

  // 구역 판
  for (const s of sections) {
    const corners = [P(s.x, s.y), P(s.x + s.w, s.y), P(s.x + s.w, s.y + s.d), P(s.x, s.y + s.d)];
    corners.forEach(pt => grow(pt, 22));
    const dGlass = roundedClosedPoly(corners, 22);
    parts.push(`<g class="map-section zone-${s.id}" data-section="${s.id}" data-assembly="${s.id}">
      <path class="gl-plate" d="${dGlass}" fill="url(#glass-tint-${s.id})" filter="url(#map-glass-shadow)"/>
    </g>`);
  }

  // 간선
  for (const t of trunks) {
    const delay = TRUNK_DELAY[t.id] ?? 420;
    parts.push(`<path class="trunk" data-trunk="${t.id}" pathLength="1" style="--trunk-delay:${delay}ms" d="${routeD(t.points)}"/>`);
  }
  for (const t of trunks) {
    if (t.label) parts.push(floorText(t.points[t.at], t.points[t.at + 1], t.label, "trunk-label"));
  }
  parts.push('<g class="trunk-marks" aria-hidden="true"></g><g class="lit-layer" aria-hidden="true"></g>');

  // 구역 이름 배지: 실제 문자 폭 기준 점 간격 통일
  for (const s of sections) {
    const [x, y] = s.front ? P(s.x + s.w, s.y + s.d) : P(s.x, s.y);
    const baseline = y + (s.front ? 26 : -16);
    const label = roles[s.id];
    const ty = baseline + (s.front ? 10 : -4);
    const half = [...label].reduce((w, ch) => w + (ch === " " ? .28 : ch === "·" ? .38 : /[A-Za-z0-9]/.test(ch) ? .60 : .94), 0) * 7.8;
    const tx = x + 5;
    const dotX = tx - half - 10;
    grow([dotX - 6, ty - 14], 4);
    grow([tx + half + 6, ty + 6], 4);
    parts.push(`<text class="section-name" data-assembly="${s.id}" x="${x.toFixed(1)}" y="${baseline.toFixed(1)}">${esc(label)}</text>
      <g class="zone-badge" data-zone="${s.id}" data-assembly="${s.id}">
        <circle class="zb-gl-dot" cx="${dotX.toFixed(1)}" cy="${(ty - 6.5).toFixed(1)}" r="3.6" fill="${ZONE_META[s.id].color}"/>
        <text class="zb-gl-text" x="${tx.toFixed(1)}" y="${(ty - 1).toFixed(1)}">${esc(label)}</text>
      </g>`);
  }

  const zoneCount = new Map();
  const order = [...nodes].sort((a, b) => (a.x + a.w / 2 + a.y + a.d / 2) - (b.x + b.w / 2 + b.y + b.d / 2));
  for (const n of order) {
    const isDevice = n.kind === "browser";
    const sheetShift = n.kind === "sheets" ? .16 : 0;
    const [lx, ly] = P(n.x + n.w / 2 + sheetShift, n.y + n.d / 2 - sheetShift, n.kind === "sheets" ? .84 : n.h);
    for (const x of [n.x, n.x + n.w]) for (const y of [n.y, n.y + n.d]) { grow(P(x, y), isDevice ? 26 : 4); grow(P(x, y, n.h), isDevice ? 26 : 4); }
    const idx = zoneCount.get(n.plate) || 0;
    zoneCount.set(n.plate, idx + 1);
    const stagger = ` style="--stagger:${idx * 28}ms"`;

    let inner = shape(n, iconHref);
    if (isDevice) {
      const [dcx, dcy] = P(n.cx, n.cy);
      grow([dcx, dcy + 64], 10);
      grow([dcx - 56, dcy - 50], 6);
    } else {
      const hasIcons = Boolean(n.icons?.length);
      const hasSub = Boolean(n.sub);
      const iconDy = n.kind === "drum" ? -23.5 : -21.5;
      const labelY = hasSub ? ly - 1.5 : ly;
      const subY = ly + 12;
      if (hasIcons) {
        inner += toolIconsSvg(n.icons, lx, ly, { size: 16.5, gap: 4.6, dx: 0, dy: iconDy });
        grow([lx, ly + iconDy - 10], 6);
      }
      inner += `<text class="lid-label" x="${lx.toFixed(1)}" y="${labelY.toFixed(1)}" font-size="14">${esc(n.label)}</text>`;
      if (hasSub) inner += `<text class="node-sub" x="${lx.toFixed(1)}" y="${subY.toFixed(1)}">${esc(n.sub)}</text>`;
    }

    parts.push(`<g class="node t-${n.tone}${isDevice ? " is-device" : ""}" data-node="${n.id}" data-assembly="${n.plate}"${stagger} tabindex="0" role="button" aria-label="${esc(n.label)}">${inner}</g>`);
  }

  const view = [bounds[0] - 28, bounds[1] - 20, bounds[2] - bounds[0] + 56, bounds[3] - bounds[1] + 40];
  return { svg: parts.join(""), view };
}

function chevron(path, reverse) {
  const len = path.getTotalLength(), back = Math.min(len / 2, 46);
  const at = reverse ? back : len - back;
  const p = path.getPointAtLength(at), q = path.getPointAtLength(at + (reverse ? -1 : 1));
  const angle = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
  return `<path class="chevron" d="M-4.5,-3.6 L1,0 L-4.5,3.6" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${angle.toFixed(1)})"/>`;
}

function packet(d, reverse, cls, period, from = 0, to = 1) {
  const kp = reverse ? "1;1;0;0" : "0;0;1;1";
  const kt = `0;${from.toFixed(4)};${to.toFixed(4)};1`;
  const show = `<animate attributeName="opacity" begin="indefinite" dur="${period.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" values="0;1;0" keyTimes="0;${from.toFixed(4)};${Math.min(.9999, to).toFixed(4)}"/>`;
  return `<circle class="${cls}" r="${cls === "packet" ? 2.2 : 2.5}" opacity="0">
    <animateMotion begin="indefinite" dur="${period.toFixed(2)}s" repeatCount="indefinite" path="${d}" keyPoints="${kp}" keyTimes="${kt}" calcMode="linear"/>${show}</circle>`;
}

export function mountIsoMap(host, data, { signal, label, iconHref }) {
  const { nodes, relations, connections } = data;
  const byId = new Map(nodes.map(n => [n.id, n]));
  const relById = new Map(relations.map(r => [r.id, r]));
  host.classList.add("iso-map", "is-full");
  host.innerHTML = `<div class="iso-body"><div class="iso-stage-wrap"><div class="iso-stage"><svg class="iso-svg" role="group" aria-label="${esc(label)}"></svg></div></div><aside class="iso-card" aria-live="polite" hidden></aside></div>`;

  const svg = host.querySelector(".iso-svg");
  const card = host.querySelector(".iso-card");
  const { svg: drawing, view } = buildSvg(data, iconHref);
  svg.setAttribute("viewBox", view.map(v => v.toFixed(1)).join(" "));
  svg.innerHTML = drawing;
  const blocks = new Map([...svg.querySelectorAll("[data-node]")].map(el => [el.dataset.node, el]));
  const litLayer = svg.querySelector(".lit-layer");
  const marks = svg.querySelector(".trunk-marks");
  const state = { pinned: null, hovered: null, focused: null };
  let painted = null;

  const plateOf = id => byId.get(id)?.plate;
  const routeInfo = new Map(relations.map(r => {
    const zones = [plateOf(r.from), plateOf(r.to)].filter(Boolean);
    return [r.id, { zones, start: P(...r.points[0]), end: P(...r.points[r.points.length - 1]) }];
  }));

  const startAnimations = (root, offset = 0) => {
    for (const a of root.querySelectorAll("animate, animateMotion")) a.beginElementAt(offset);
  };

  function drawMarks() {
    let out = "";
    for (const path of svg.querySelectorAll(".trunk")) {
      if (reduce.matches) out += chevron(path, false);
      else {
        const len = path.getTotalLength(), move = Math.max(2.2, len / 34), period = move + 1.4;
        out += packet(path.getAttribute("d"), false, "ambient", period, 0, move / period);
      }
    }
    marks.innerHTML = out;
    marks.querySelectorAll("circle").forEach((c, i) => startAnimations(c, -((i * 1.37) % 4)));
  }

  function litSet() {
    const id = state.pinned || state.hovered || state.focused;
    if (!id) return null;
    const conns = connections(id);
    return { key: id, self: id, nodes: new Set([id, ...conns.map(c => c.to)]), go: conns.map(c => c.rel) };
  }

  function drawLit(lit) {
    let under = "", over = "", pins = "";
    const pinKeys = new Set();
    const zones = new Set();
    const segs = lit.go.map(id => {
      const r = relById.get(id), d = routeD(r.points), info = routeInfo.get(id);
      under += `<path class="lit-halo" d="${d}"/>`;
      over += `<path class="lit-route" d="${d}"/>`;
      info.zones.forEach(z => zones.add(z));
      for (const pt of [info.start, info.end]) {
        const key = `${Math.round(pt[0])},${Math.round(pt[1])}`;
        if (pinKeys.has(key)) continue;
        pinKeys.add(key);
        pins += `<circle class="lit-pin" cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="1.6"/>`;
      }
      return { d, dir: r.from === lit.self ? 1 : -1 };
    });
    litLayer.innerHTML = under + over + pins;
    for (const sec of svg.querySelectorAll(".map-section")) sec.classList.toggle("is-linked", zones.has(sec.dataset.section));
    const paths = [...litLayer.querySelectorAll(".lit-route")];
    let extra = "";
    if (reduce.matches) extra = paths.map((p, i) => chevron(p, segs[i].dir < 0)).join("");
    else segs.forEach((s, i) => {
      const dur = Math.max(.8, paths[i].getTotalLength() / 150), period = dur + .7;
      extra += packet(s.d, s.dir < 0, "packet", period, 0, dur / period);
    });
    litLayer.insertAdjacentHTML("beforeend", extra);
    if (!reduce.matches) startAnimations(litLayer, 0);
  }

  function renderCard(id) {
    if (!id) { card.hidden = true; return; }
    const n = byId.get(id);
    card.hidden = false;
    card.innerHTML = `<div class="iso-card-head"><div><h4>${esc(n.label)}</h4><div class="iso-card-sub">${esc(n.code)}</div></div>
      <button type="button" class="iso-card-close" aria-label="설명 닫기">×</button></div>
      <p class="iso-card-body">${esc(n.text)}</p>`;
  }

  function render() {
    const lit = litSet();
    const key = lit ? lit.key : "";
    if (key === painted) return;
    painted = key;
    svg.classList.toggle("has-lit", !!lit);
    for (const [id, el] of blocks) {
      el.classList.toggle("lit", !!lit && lit.nodes.has(id));
      el.classList.toggle("self", !!lit && lit.self === id);
      el.setAttribute("aria-pressed", state.pinned === id ? "true" : "false");
    }
    if (lit) drawLit(lit);
    else {
      litLayer.innerHTML = "";
      for (const sec of svg.querySelectorAll(".map-section")) sec.classList.remove("is-linked");
    }
    renderCard(lit ? lit.self : null);
  }

  const pick = e => e.target.closest("[data-node]")?.dataset.node || null;
  const clear = () => { state.pinned = state.hovered = state.focused = null; render(); };

  svg.addEventListener("pointermove", e => {
    if (readOnly.matches || e.pointerType === "touch") return;
    const id = pick(e);
    if (state.hovered !== id) { state.hovered = id; render(); }
  });
  svg.addEventListener("pointerleave", () => { if (state.hovered) { state.hovered = null; render(); } });
  svg.addEventListener("click", e => {
    if (readOnly.matches) return;
    const id = pick(e);
    state.pinned = id && state.pinned !== id ? id : null;
    if (!state.pinned) state.hovered = state.focused = null;
    render();
  });
  svg.addEventListener("focusin", e => {
    if (readOnly.matches) return;
    const id = pick(e);
    if (id) { state.focused = id; render(); }
  });
  svg.addEventListener("focusout", e => {
    if (!svg.contains(e.relatedTarget) && state.focused) { state.focused = null; render(); }
  });
  svg.addEventListener("keydown", e => {
    if (e.key === "Escape") clear();
    else if (e.key === "Enter" || e.key === " ") {
      const id = pick(e);
      if (id) { e.preventDefault(); state.pinned = state.pinned === id ? null : id; render(); }
    }
  });
  card.addEventListener("click", e => { if (e.target.closest(".iso-card-close")) clear(); });
  document.addEventListener("pointerdown", e => { if (state.pinned && !host.contains(e.target) && !card.contains(e.target)) clear(); }, { signal });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && state.pinned) clear(); }, { signal });

  const syncMode = () => {
    for (const el of blocks.values()) {
      el.setAttribute("tabindex", readOnly.matches ? "-1" : "0");
      el.setAttribute("aria-hidden", readOnly.matches ? "true" : "false");
    }
    if (readOnly.matches) clear();
  };
  syncMode();
  drawMarks();
  reduce.addEventListener("change", () => { drawMarks(); painted = null; render(); }, { signal });
  readOnly.addEventListener("change", syncMode, { signal });
  return { svg, card, clear };
}
