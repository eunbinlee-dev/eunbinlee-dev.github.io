// 전체 구성 지도: 사용자 단말(PC 웹 허브 · iPhone 앱) + 중앙 Cloudflare 운영 허브 + 4축 연동 시스템(허브-앤-스포크)
// 고양이 상세(cat/iso_map.js)와 같은 클래스 구조를 유지하고, 연동 시스템(YouTube 자동화 시스템)은 클릭 시 해당 상세 페이지로 이동
import { toolIconsSvg } from "../detail/tool_icons.js?v=129ffa89dd70bbe8";

const U = 24;
const C = Math.cos(Math.PI / 6);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const readOnly = matchMedia("(max-width:760px)");

const P = (x, y, z = 0) => [(x - y) * C * U, ((x + y) / 2 - z) * U];
const fmt = p => p[0].toFixed(1) + "," + p[1].toFixed(1);
const poly = (pts, cls) => `<polygon class="${cls}" points="${pts.map(fmt).join(" ")}"/>`;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const ZONE_ORDER = ["core", "board", "research", "devices", "youtube"];
const ZONE_META = {
  core: { color: "#7358cc", soft: "#f5f2fe" },
  board: { color: "#4f7fb8", soft: "#f2f6fc" },
  research: { color: "#bf8a33", soft: "#fdf8ee" },
  devices: { color: "#2f8f62", soft: "#f1faf5" },
  youtube: { color: "#b93c4c", soft: "#fdf3f5" }
};

// 간선은 사용자 단말 → 운영 허브 → 4축 연동 시스템 순서로 그려짐
const TRUNK_DELAY = {
  "t-web": 260, "t-iphone": 300,
  "t-gw-state": 360, "t-gw-r2": 400, "t-state-r2": 440,
  "t-board-gw": 500, "t-board-proj": 560,
  "t-res-flow": 520, "t-res-state": 580,
  "t-dev-state": 620, "t-dev-agents": 680,
  "t-yt-state": 660, "t-yt-r2": 720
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

/* 블록 모양 */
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

// PC 웹 허브 단말기: 키보드 없는 데스크톱 모니터(실버 친 · 스탠드) + polpoLAND 아이콘
function browserHubSvg(n) {
  const corners = [P(n.x, n.y), P(n.x + n.w, n.y), P(n.x + n.w, n.y + n.d), P(n.x, n.y + n.d)];
  const dGlass = roundedClosedPoly(corners, 18);
  const [cx, cy] = P(n.cx, n.cy);
  return `<g class="hub-art" aria-hidden="true">
    <ellipse class="hub-gl-aura" cx="${cx.toFixed(1)}" cy="${(cy + 4).toFixed(1)}" rx="84" ry="50" fill="url(#pl-web-aura)"/>
    <path class="hub-gl-plate" d="${dGlass}" filter="url(#map-hub-shadow)"/>
    <g class="hub-browser" transform="translate(${cx.toFixed(1)} ${(cy + 2).toFixed(1)})">
      <ellipse cx="0" cy="34.5" rx="28" ry="4.5" fill="#182532" opacity=".11"/>
      <polygon class="pc-stand-neck" points="-8,15 8,15 11,30 -11,30" fill="url(#pl-stand-grad)"/>
      <rect class="pc-stand-foot" x="-24" y="29" width="48" height="4.2" rx="2.1" fill="url(#pl-foot-grad)"/>
      <rect class="phone-shadow" x="-52" y="-42.5" width="104" height="60" rx="5.2" filter="url(#map-phone-shadow)"/>
      <rect class="phone-depth" x="-52" y="-42.5" width="104" height="60" rx="5.2"/>
      <rect class="phone-frame" x="-52" y="-45" width="104" height="60" rx="5.2" fill="url(#pl-phone-body)"/>
      <path class="pc-chin" d="M-51.4,7.5 H51.4 V10.5 Q51.4,14.4 47.4,14.4 H-47.4 Q-51.4,14.4 -51.4,10.5 Z" fill="url(#pl-chin-grad)"/>
      <circle cx="0" cy="11" r="1.2" fill="#7c8f9f"/>
      <rect class="phone-screen" x="-48.8" y="-42" width="97.6" height="49.5" rx="2.6" fill="url(#pl-browser-screen)"/>
      <g clip-path="url(#pl-browser-clip)">
        <rect x="-49" y="-42.5" width="98" height="12.5" fill="#eeebf8"/>
        <line x1="-49" y1="-30" x2="49" y2="-30" stroke="rgba(42,60,76,.11)" stroke-width=".7"/>
        <circle cx="-42" cy="-36.2" r="1.8" fill="#e4947a"/>
        <circle cx="-36.5" cy="-36.2" r="1.8" fill="#e6c064"/>
        <circle cx="-31" cy="-36.2" r="1.8" fill="#7ec29d"/>
        <rect x="-23.5" y="-39.2" width="58" height="6" rx="3" fill="#ffffff" stroke="rgba(42,60,76,.10)" stroke-width=".6"/>
        <text class="browser-url" x="5.5" y="-34.8" text-anchor="middle">polpoLAND</text>
        <polygon class="phone-glare" points="16,-30 50,-30 50,4 -6,-30"/>
      </g>
      <g class="phone-app" transform="translate(0 -11) scale(.82)">
        <rect class="phone-app-bg" x="-17" y="-17" width="34" height="34" rx="8" fill="#c6f24e" filter="url(#map-tile-shadow)"/>
        <image href="polpoland/app_icon.svg" x="-17" y="-17" width="34" height="34" clip-path="url(#pl-app-clip)"/>
        <rect class="phone-app-rim" x="-17" y="-17" width="34" height="34" rx="8"/>
      </g>
    </g>
  </g>`;
}

// iPhone 앱 단말기: 세로형 3D 스마트폰 + polpoLAND 아이콘 + 상단 푸시 알림 배지
function phoneHubSvg(n) {
  const corners = [P(n.x, n.y), P(n.x + n.w, n.y), P(n.x + n.w, n.y + n.d), P(n.x, n.y + n.d)];
  const dGlass = roundedClosedPoly(corners, 18);
  const [cx, cy] = P(n.cx, n.cy);
  return `<g class="hub-art" aria-hidden="true">
    <ellipse class="hub-gl-aura" cx="${cx.toFixed(1)}" cy="${(cy + 4).toFixed(1)}" rx="82" ry="50" fill="url(#pl-hub-aura)"/>
    <path class="hub-gl-plate" d="${dGlass}" filter="url(#map-hub-shadow)"/>
    <g class="hub-phone" transform="translate(${cx.toFixed(1)} ${(cy - 4).toFixed(1)})">
      <rect class="phone-shadow" x="-26.5" y="-42.5" width="53" height="88" rx="12" filter="url(#map-phone-shadow)"/>
      <rect class="phone-depth" x="-26.5" y="-42.5" width="53" height="88" rx="12"/>
      <rect class="phone-side-btn" x="-28.2" y="-22" width="1.8" height="8" rx=".9"/>
      <rect class="phone-side-btn" x="-28.2" y="-11" width="1.8" height="8" rx=".9"/>
      <rect class="phone-side-btn" x="26.4" y="-17" width="1.8" height="11" rx=".9"/>
      <rect class="phone-frame" x="-26.5" y="-45" width="53" height="88" rx="12" fill="url(#pl-phone-body)"/>
      <rect class="phone-screen" x="-23.2" y="-41.6" width="46.4" height="81.2" rx="9" fill="url(#pl-phone-screen)"/>
      <g clip-path="url(#pl-phone-clip)">
        <polygon class="phone-glare" points="-2,-42 25,-42 25,2 -18,-42"/>
      </g>
      <rect class="phone-island" x="-8.5" y="-37.8" width="17" height="3.6" rx="1.8"/>
      <g class="phone-app" transform="translate(0 1) scale(.90)">
        <rect class="phone-app-bg" x="-17" y="-17" width="34" height="34" rx="8" fill="#c6f24e" filter="url(#map-tile-shadow)"/>
        <image href="polpoland/app_icon.svg" x="-17" y="-17" width="34" height="34" clip-path="url(#pl-app-clip)"/>
        <rect class="phone-app-rim" x="-17" y="-17" width="34" height="34" rx="8"/>
      </g>
      <g transform="translate(14 -24)">
        <circle cx="0" cy="0" r="5.2" fill="#7358cc" stroke="#ffffff" stroke-width="1.2"/>
        <path d="M-2.2,.6 H2.2 L1.6,-.5 V-1.6 C1.6,-2.4 .9,-3 0,-3 C-.9,-3 -1.6,-2.4 -1.6,-1.6 V-.5 Z" fill="#ffffff"/>
        <circle cx="0" cy="1.7" r=".7" fill="#ffffff"/>
      </g>
      <rect class="phone-home-bar" x="-9.5" y="34.8" width="19" height="1.8" rx=".9"/>
    </g>
  </g>`;
}

function shape(n) {
  if (n.kind === "browser") return browserHubSvg(n);
  if (n.kind === "phone") return phoneHubSvg(n);
  if (n.kind === "drum") return drumSvg(n);
  if (n.kind === "sheets") return sheetsSvg(n);
  return blockSvg(n, P);
}

// 바닥에 눕힌 글자: x축 구간은 오른쪽 아래로, y축 구간은 오른쪽 위로 읽힘
function floorText(a, b, text, cls) {
  const alongX = Math.abs(a[1] - b[1]) < .01;
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const off = .34;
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
    <filter id="map-hub-shadow" x="-22%" y="-22%" width="144%" height="156%">
      <feDropShadow dx="0" dy="9" stdDeviation="11" flood-color="#1b2a38" flood-opacity="0.12"/>
    </filter>
    <filter id="map-phone-shadow" x="-24%" y="-24%" width="148%" height="164%">
      <feDropShadow dx="0" dy="5.5" stdDeviation="6" flood-color="#14202b" flood-opacity="0.16"/>
    </filter>
    <filter id="map-tile-shadow" x="-25%" y="-25%" width="150%" height="165%">
      <feDropShadow dx="0" dy="1.8" stdDeviation="2.1" flood-color="#182635" flood-opacity="0.11"/>
    </filter>
    <radialGradient id="pl-web-aura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#7358cc" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#7358cc" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="pl-hub-aura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#5b82b4" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#5b82b4" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="pl-phone-body" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#384756"/>
      <stop offset="50%" stop-color="#263340"/>
      <stop offset="100%" stop-color="#19232d"/>
    </linearGradient>
    <linearGradient id="pl-phone-screen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f3f0fc"/>
    </linearGradient>
    <linearGradient id="pl-browser-screen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f4f1fd"/>
    </linearGradient>
    <linearGradient id="pl-chin-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#dfe7ee"/>
      <stop offset="100%" stop-color="#c3ced8"/>
    </linearGradient>
    <linearGradient id="pl-stand-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#aebbc7"/>
      <stop offset="50%" stop-color="#e3eaf0"/>
      <stop offset="100%" stop-color="#9aa8b6"/>
    </linearGradient>
    <linearGradient id="pl-foot-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e5ebf1"/>
      <stop offset="100%" stop-color="#b5c2ce"/>
    </linearGradient>
    <clipPath id="pl-browser-clip"><rect x="-48.8" y="-42" width="97.6" height="49.5" rx="2.6"/></clipPath>
    <clipPath id="pl-phone-clip"><rect x="-23.2" y="-41.6" width="46.4" height="81.2" rx="9"/></clipPath>
    <clipPath id="pl-app-clip"><rect x="-17" y="-17" width="34" height="34" rx="8"/></clipPath>
    ${ZONE_ORDER.map(id => `
      <linearGradient id="glass-top-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
        <stop offset="100%" stop-color="${ZONE_META[id].soft}" stop-opacity="0.90"/>
      </linearGradient>`).join("")}
  </defs>`;
}

function zoneLabelAnchor(s) {
  if (s.labelPos === "topLeft") {
    const [x, y] = P(s.x + 1.4, s.y);
    return { x: x + 10, y: y - 20, front: false };
  }
  if (s.labelPos === "top") {
    const [x, y] = P(s.x + 0.6, s.y);
    return { x, y: y - 16, front: false };
  }
  if (s.labelPos === "topRight") {
    const [x, y] = P(s.x + s.w * .72, s.y);
    return { x: x + 16, y: y - 16, front: false };
  }
  const [x, y] = s.front ? P(s.x + s.w, s.y + s.d) : P(s.x, s.y);
  return { x, y: y + (s.front ? 26 : -14), front: Boolean(s.front) };
}

function buildSvg(data) {
  const { roles, sections, nodes, trunks } = data;
  const parts = [defsSvg()];
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = ([px, py], pad = 0) => {
    bounds[0] = Math.min(bounds[0], px - pad); bounds[1] = Math.min(bounds[1], py - pad);
    bounds[2] = Math.max(bounds[2], px + pad); bounds[3] = Math.max(bounds[3], py + pad);
  };

  // 단계 바닥판: 단일 둥근 유리판
  for (const s of sections) {
    const corners = [P(s.x, s.y), P(s.x + s.w, s.y), P(s.x + s.w, s.y + s.d), P(s.x, s.y + s.d)];
    corners.forEach(p => grow(p, 10));
    parts.push(`<g class="map-section" data-section="${s.id}" data-assembly="${s.id}">
      <g class="plate-art" data-zone="${s.id}" aria-hidden="true"><path class="gl-plate" d="${roundedClosedPoly(corners, 22)}" fill="url(#glass-top-${s.id})" filter="url(#map-glass-shadow)"/></g>
      ${poly(corners, "section-floor")}</g>`);
  }

  for (const t of trunks) {
    t.points.forEach(([x, y]) => grow(P(x, y), 6));
    parts.push(`<path class="trunk" data-trunk="${t.id}" d="${routeD(t.points)}" pathLength="1" style="--td:${TRUNK_DELAY[t.id] || 560}ms"/>`);
  }
  for (const t of trunks) {
    if (t.label) parts.push(floorText(t.points[t.at], t.points[t.at + 1], t.label, "trunk-label"));
  }
  parts.push('<g class="trunk-marks" aria-hidden="true"></g><g class="lit-layer" aria-hidden="true"></g>');

  // 구역 이름 배지: 글자 실제 너비에 맞춰 구역 색 점 간격을 일정하게 유지
  for (const s of sections) {
    const { x, y, front } = zoneLabelAnchor(s);
    const label = roles[s.id];
    const ty = y + (front ? 10 : -4);
    const half = [...label].reduce((w, ch) => w + (ch === " " ? .26 : ch === "·" ? .36 : /[A-Za-z]/.test(ch) ? .56 : .94), 0) * 7.1;
    const tx = x + 5;
    const dotX = tx - half - 9;
    grow([dotX - 6, ty - 14], 4);
    grow([tx + half + 6, ty + 6], 4);
    parts.push(`<text class="section-name" data-assembly="${s.id}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${esc(label)}</text>
      <g class="zone-badge" data-zone="${s.id}" data-assembly="${s.id}">
        <circle class="zb-gl-dot" cx="${dotX.toFixed(1)}" cy="${(ty - 6.5).toFixed(1)}" r="3.6" fill="${ZONE_META[s.id].color}"/>
        <text class="zb-gl-text" x="${tx.toFixed(1)}" y="${(ty - 1).toFixed(1)}">${esc(label)}</text>
      </g>`);
  }

  const zoneCount = new Map();
  const order = [...nodes].sort((a, b) => (a.x + a.w / 2 + a.y + a.d / 2) - (b.x + b.w / 2 + b.y + b.d / 2));
  for (const n of order) {
    const isDevice = n.kind === "browser" || n.kind === "phone";
    const sheetShift = n.kind === "sheets" ? .16 : 0;
    const [lx, ly] = P(n.x + n.w / 2 + sheetShift, n.y + n.d / 2 - sheetShift, n.kind === "sheets" ? .84 : n.h);
    for (const x of [n.x, n.x + n.w]) for (const y of [n.y, n.y + n.d]) { grow(P(x, y), isDevice ? 22 : 4); grow(P(x, y, n.h), isDevice ? 22 : 4); }
    const idx = zoneCount.get(n.plate) || 0;
    zoneCount.set(n.plate, idx + 1);
    const stagger = ` style="--stagger:${idx * 28}ms"`;

    let inner = shape(n);
    if (isDevice) {
      const [dcx, dcy] = P(n.cx, n.cy);
      const labelY = dcy + (n.kind === "phone" ? 56 : 56);
      grow([dcx, labelY + 18], 12);
      const cap = `<text class="hub-caption" x="${dcx.toFixed(1)}" y="${labelY.toFixed(1)}">${esc(n.label)}</text>${n.sub ? `<text class="hub-sub" x="${dcx.toFixed(1)}" y="${(labelY + 14).toFixed(1)}">${esc(n.sub)}</text>` : ""}`;
      inner = inner.replace(/<\/g>$/, cap + "</g>");
    } else {
      const hasIcons = Boolean(n.icons?.length);
      const hasSub = Boolean(n.sub);
      const multi = Array.isArray(n.lines) && n.lines.length > 1;
      const iconDy = multi ? -26.5 : n.kind === "drum" ? -23.5 : -21.5;
      const labelY = multi ? ly - 7.5 : hasSub ? ly - 1.5 : ly;
      const subY = multi ? ly + 17.5 : ly + 12;
      if (hasIcons) {
        inner += toolIconsSvg(n.icons, lx, ly, { size: 16.5, gap: 4.6, dx: 0, dy: iconDy });
        grow([lx, ly + iconDy - 10], 6);
      }
      if (multi) {
        const spans = n.lines.map((line, i) => `<tspan x="${lx.toFixed(1)}" dy="${i === 0 ? 0 : 13.5}">${esc(line)}</tspan>`).join("");
        inner += `<text class="lid-label" x="${lx.toFixed(1)}" y="${labelY.toFixed(1)}" font-size="14">${spans}</text>`;
      } else {
        inner += `<text class="lid-label" x="${lx.toFixed(1)}" y="${labelY.toFixed(1)}" font-size="14">${esc(n.label)}</text>`;
      }
      if (hasSub) {
        const subCls = `node-sub${n.tight ? " is-tight" : ""}${n.href ? " is-link-sub" : ""}`;
        inner += `<text class="${subCls}" x="${lx.toFixed(1)}" y="${subY.toFixed(1)}">${esc(n.sub)}</text>`;
      }
    }

    const roleAttr = n.href ? 'role="link"' : 'role="button"';
    const ariaLabel = n.href ? `${n.label} 상세 페이지로 이동` : n.label;
    parts.push(`<g class="node t-${n.tone}${isDevice ? " is-device" : ""}${n.href ? " is-link" : ""}" data-node="${n.id}" data-assembly="${n.plate}"${stagger} tabindex="0" ${roleAttr} aria-label="${esc(ariaLabel)}">${inner}</g>`);
  }

  const view = [bounds[0] - 18, bounds[1] - 14, bounds[2] - bounds[0] + 36, bounds[3] - bounds[1] + 28];
  return { svg: parts.join(""), view };
}

/* 움직이는 점. 움직임을 줄인 환경에서만 점 대신 방향 표시 */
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

export function mountIsoMap(host, data, { signal, label }) {
  const { nodes, relations, connections } = data;
  const byId = new Map(nodes.map(n => [n.id, n]));
  const relById = new Map(relations.map(r => [r.id, r]));
  host.classList.add("iso-map", "is-full");
  host.innerHTML = `<div class="iso-body"><div class="iso-stage-wrap"><div class="iso-stage"><svg class="iso-svg" role="group" aria-label="${esc(label)}"></svg></div></div><aside class="iso-card" aria-live="polite" hidden></aside></div>`;

  const svg = host.querySelector(".iso-svg");
  const card = host.querySelector(".iso-card");
  const { svg: drawing, view } = buildSvg(data);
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
    else for (const sec of svg.querySelectorAll(".map-section")) sec.classList.remove("is-linked");
    for (const [id, el] of blocks) {
      el.classList.toggle("lit", Boolean(lit?.nodes.has(id)));
      el.classList.toggle("self", lit?.self === id);
      if (!byId.get(id)?.href) el.setAttribute("aria-pressed", String(id === state.pinned));
    }
  }

  const glue = t => t.replace(/(^|\s)([가-힣])\s(?=\S)/gu, "$1$2\u00a0")
    .replace(/([가-힣A-Za-z0-9])·(?=[가-힣A-Za-z])/gu, "$1\u2060·\u2060");
  function renderCard() {
    const n = byId.get(state.pinned);
    card.hidden = !n;
    card.innerHTML = n ? `<div class="iso-card-head"><div><h3>${esc(n.label)}</h3><div class="iso-card-sub">${esc(n.code)}</div></div>
      <button type="button" class="iso-card-close" aria-label="설명 닫기">×</button></div>
      <p class="iso-card-text">${glue(esc(n.text))}</p>` : "";
  }
  card.addEventListener("click", e => {
    if (!e.target.closest(".iso-card-close")) return;
    if (e.detail > 0) e.target.blur();
    select(null);
  });

  function select(id) {
    const n = id ? byId.get(id) : null;
    if (n?.href) {
      window.location.href = n.href;
      return;
    }
    state.pinned = state.pinned === id ? null : id;
    if (!state.pinned) { state.hovered = null; state.focused = null; }
    renderCard();
    paint();
  }

  for (const [id, el] of blocks) {
    el.addEventListener("pointerenter", () => { if (!readOnly.matches) { state.hovered = id; paint(); } });
    el.addEventListener("pointerleave", () => { if (state.hovered === id) { state.hovered = null; paint(); } });
    el.addEventListener("focus", () => { state.focused = id; paint(); });
    el.addEventListener("blur", () => { if (state.focused === id) { state.focused = null; paint(); } });
    el.addEventListener("click", e => {
      if (readOnly.matches) return;
      e.stopPropagation();
      if (e.detail > 0) el.blur();
      select(id);
    });
    el.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(id); }
      if (e.key === "Escape") { state.pinned = null; renderCard(); paint(); }
    });
  }
  svg.addEventListener("click", () => { if (state.pinned) { state.pinned = null; renderCard(); paint(); } });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && state.pinned) { state.pinned = null; renderCard(); paint(); } }, { signal });
  const onReduce = () => { drawMarks(); paint(true); };
  reduce.addEventListener("change", onReduce, { signal });
  drawMarks();

  return {
    svg,
    card,
    clear() { state.pinned = null; state.hovered = null; state.focused = null; renderCard(); paint(true); }
  };
}
