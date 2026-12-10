// 전체 구성 지도: 아이소메트릭 블록·단말 아이콘·에디터 점선·선택 강조와 플로팅 글래스 판을 한 번에 그림
// 고양이·오디 상세와 같은 플로팅 글래스 세라믹 언어를 유지하고, Unity 본편 앱(스마트폰)과 웹 데모 브라우저 창을 앞쪽 좌·우 진입점으로 배치
import { toolIconsSvg } from "../detail/tool_icons.js?v=3";

const U = 24;
const C = Math.cos(Math.PI / 6);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const readOnly = matchMedia("(max-width:760px)");

const P = (x, y, z = 0) => [(x - y) * C * U, ((x + y) / 2 - z) * U];
const fmt = p => p[0].toFixed(1) + "," + p[1].toFixed(1);
const poly = (pts, cls) => `<polygon class="${cls}" points="${pts.map(fmt).join(" ")}"/>`;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const ZONE_ORDER = ["studio", "build", "unity", "web", "infra"];
const ZONE_META = {
  studio: { color: "#c96f3b", soft: "#fdf5ef" },
  build: { color: "#b0821e", soft: "#fcf8ec" },
  unity: { color: "#5b7186", soft: "#f3f6f9" },
  web: { color: "#4f86a8", soft: "#f1f7fb" },
  infra: { color: "#2f8f62", soft: "#f1faf5" }
};

// 간선은 3D 제작·동기화 → Unity 본편 → 빌드 추출 → 웹 데모 → 서버·호스팅 → 스토어 유입 순으로 그려짐
const TRUNK_DELAY = {
  "t-model": 240, "t-sync": 290,
  "t-app": 330, "t-hub-world": 370, "t-hub-save": 390, "t-world-village": 410, "t-save-village": 430,
  "t-extract": 360, "t-pack": 400, "t-nav": 440, "t-mesh": 460,
  "t-br-ctl": 490, "t-br-out": 510, "t-ctl-run": 530, "t-ctl-out": 550, "t-run-sync": 570,
  "t-socket": 600, "t-rules": 620, "t-origin-br": 640, "t-cf-br": 660, "t-room-origin": 680, "t-origin-cf": 700,
  "t-funnel": 740
};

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

// 앱 아이콘·브라우저 뷰포트 공용 소형 골목 지붕 마크
const miniRoofGlyph = `
  <rect x="-17" y="-17" width="34" height="34" rx="8" fill="url(#ce-app-sky)"/>
  <circle cx="6.5" cy="-7.5" r="3.4" fill="#e9b75a"/>
  <path d="M-12,4 L-3.5,-.5 L3.5,3 L-4.5,8 Z" fill="#8a7558"/>
  <path d="M-12,4 L-4.5,8 V12.5 L-12,9 Z" fill="#dabc82"/>
  <path d="M-4.5,8 L3.5,3 V8 L-4.5,12.5 Z" fill="#aa8c67"/>
  <path d="M-4.5,-.5 L4,-5.5 L12.5,-1 L4,4.5 Z" fill="#91876c"/>
  <path d="M-4.5,-.5 L4,4.5 V11 L-4.5,6.5 Z" fill="#edcf94"/>
  <path d="M4,4.5 L12.5,-1 V6 L4,11 Z" fill="#bd9c65"/>
  <path d="M-2.2,1 L2.8,3.8 V5.2 L-2.2,2.4 Z" fill="#f9e4b8"/>
  <path d="M6.2,5.2 L8.3,3.8 V6.6 L6.2,8 Z" fill="#586563"/>
`;

const casualPadBody = "M-8.8,-10.2 H8.8 C14.8,-10.2 18.2,-6.0 18.5,1.0"
  + " C18.8,7.4 16.0,11.8 11.8,11.8 C9.1,11.8 7.3,9.1 6.0,6.9"
  + " Q4.9,5.3 3.0,5.3 H-3.0 Q-4.9,5.3 -6.0,6.9"
  + " C-7.3,9.1 -9.1,11.8 -11.8,11.8 C-16.0,11.8 -18.8,7.4 -18.5,1.0"
  + " C-18.2,-6.0 -14.8,-10.2 -8.8,-10.2 Z";

// Unity 본편 앱 단말기: 유리판 위 세로형 3D 스마트폰(상단 다이내믹 아일랜드 · 정중앙 앱 아이콘 · 우상단 미니 컨트롤러 · 하단 홈바)
function phoneHubSvg(n) {
  const corners = [P(n.x, n.y), P(n.x + n.w, n.y), P(n.x + n.w, n.y + n.d), P(n.x, n.y + n.d)];
  const dGlass = roundedClosedPoly(corners, 18);
  const [cx, cy] = P(n.cx, n.cy);
  return `<g class="hub-art" aria-hidden="true">
    <ellipse class="hub-gl-aura" cx="${cx.toFixed(1)}" cy="${(cy + 4).toFixed(1)}" rx="84" ry="52" fill="url(#ce-hub-aura)"/>
    <path class="hub-gl-plate" d="${dGlass}" filter="url(#map-hub-shadow)"/>
    <g class="hub-phone" transform="translate(${cx.toFixed(1)} ${(cy - 3).toFixed(1)})">
      <rect class="phone-shadow" x="-26.5" y="-42.5" width="53" height="88" rx="12" filter="url(#map-phone-shadow)"/>
      <rect class="phone-depth" x="-26.5" y="-42.5" width="53" height="88" rx="12"/>
      <rect class="phone-side-btn" x="-28.2" y="-22" width="1.8" height="8" rx=".9"/>
      <rect class="phone-side-btn" x="-28.2" y="-11" width="1.8" height="8" rx=".9"/>
      <rect class="phone-side-btn" x="26.4" y="-17" width="1.8" height="11" rx=".9"/>
      <rect class="phone-frame" x="-26.5" y="-45" width="53" height="88" rx="12" fill="url(#ce-phone-body)"/>
      <rect class="phone-screen" x="-23.2" y="-41.6" width="46.4" height="81.2" rx="9" fill="url(#ce-phone-screen)"/>
      <g clip-path="url(#ce-phone-clip)">
        <polygon class="phone-glare" points="-2,-42 25,-42 25,2 -18,-42"/>
      </g>
      <rect class="phone-island" x="-8.5" y="-37.8" width="17" height="3.6" rx="1.8"/>
      <g class="phone-app" transform="translate(0 -1) scale(.92)">
        <rect class="phone-app-bg" x="-17" y="-17" width="34" height="34" rx="8" filter="url(#map-tile-shadow)"/>
        ${miniRoofGlyph}
        <rect class="phone-app-rim" x="-17" y="-17" width="34" height="34" rx="8"/>
      </g>
      <g class="phone-pad-mini" transform="translate(13.5 -24.8) scale(.32)">
        <rect class="phone-pad-bumper" x="-13" y="-12.2" width="7.2" height="2.8" rx="1.4"/>
        <rect class="phone-pad-bumper" x="5.8" y="-12.2" width="7.2" height="2.8" rx="1.4"/>
        <path class="phone-pad-shell" d="${casualPadBody}" fill="url(#ce-pad-grad)"/>
        <rect class="phone-pad-dpad" x="-13.6" y="-2.9" width="8.8" height="3.2" rx="1.6"/>
        <rect class="phone-pad-dpad" x="-10.8" y="-5.7" width="3.2" height="8.8" rx="1.6"/>
        <circle class="phone-pad-btn-o" cx="11.6" cy="-3.2" r="2.5"/>
        <circle class="phone-pad-btn-g" cx="6.8" cy="1.2" r="2.5"/>
      </g>
      <rect class="phone-home-bar" x="-9.5" y="34.8" width="19" height="1.8" rx=".9"/>
    </g>
  </g>`;
}

// 웹 데모 PC 단말기: 유리판 위 각진 데스크톱 모니터(실버 친 · 스탠드) + 브라우저 화면
function browserHubSvg(n) {
  const corners = [P(n.x, n.y), P(n.x + n.w, n.y), P(n.x + n.w, n.y + n.d), P(n.x, n.y + n.d)];
  const dGlass = roundedClosedPoly(corners, 18);
  const [cx, cy] = P(n.cx, n.cy);
  return `<g class="hub-art" aria-hidden="true">
    <ellipse class="hub-gl-aura" cx="${cx.toFixed(1)}" cy="${(cy + 4).toFixed(1)}" rx="88" ry="52" fill="url(#ce-web-aura)"/>
    <path class="hub-gl-plate" d="${dGlass}" filter="url(#map-hub-shadow)"/>
    <g class="hub-browser" transform="translate(${cx.toFixed(1)} ${(cy + 4).toFixed(1)})">
      <ellipse cx="0" cy="34.5" rx="28" ry="4.5" fill="#182532" opacity=".11"/>
      <polygon class="pc-stand-neck" points="-8,15 8,15 11,30 -11,30" fill="url(#ce-stand-grad)"/>
      <rect class="pc-stand-foot" x="-24" y="29" width="48" height="4.2" rx="2.1" fill="url(#ce-foot-grad)"/>
      <rect class="phone-shadow" x="-52" y="-42.5" width="104" height="60" rx="5.2" filter="url(#map-phone-shadow)"/>
      <rect class="phone-depth" x="-52" y="-42.5" width="104" height="60" rx="5.2"/>
      <rect class="phone-frame" x="-52" y="-45" width="104" height="60" rx="5.2" fill="url(#ce-phone-body)"/>
      <path class="pc-chin" d="M-51.4,7.5 H51.4 V10.5 Q51.4,14.4 47.4,14.4 H-47.4 Q-51.4,14.4 -51.4,10.5 Z" fill="url(#ce-chin-grad)"/>
      <circle cx="0" cy="11" r="1.2" fill="#7c8f9f"/>
      <rect class="phone-screen" x="-48.8" y="-42" width="97.6" height="49.5" rx="2.6" fill="url(#ce-browser-screen)"/>
      <g clip-path="url(#ce-browser-clip)">
        <rect x="-49" y="-42.5" width="98" height="12.5" fill="#e8eff5"/>
        <line x1="-49" y1="-30" x2="49" y2="-30" stroke="rgba(42,60,76,.12)" stroke-width=".7"/>
        <circle cx="-42" cy="-36.2" r="1.8" fill="#e4947a"/>
        <circle cx="-36.5" cy="-36.2" r="1.8" fill="#e6c064"/>
        <circle cx="-31" cy="-36.2" r="1.8" fill="#7ec29d"/>
        <rect x="-23.5" y="-39.2" width="60" height="6" rx="3" fill="#ffffff" stroke="rgba(42,60,76,.10)" stroke-width=".6"/>
        <text class="browser-url" x="6.5" y="-34.8" text-anchor="middle">dev.centient.to</text>
        <polygon class="phone-glare" points="16,-30 50,-30 50,4 -6,-30"/>
      </g>
      <g class="phone-app" transform="translate(0 -11) scale(.80)">
        <rect class="phone-app-bg" x="-17" y="-17" width="34" height="34" rx="8" filter="url(#map-tile-shadow)"/>
        ${miniRoofGlyph}
        <rect class="phone-app-rim" x="-17" y="-17" width="34" height="34" rx="8"/>
      </g>
      <g class="browser-globe" transform="translate(36 -20.5)">
        <circle cx="0" cy="0" r="6.4" fill="rgba(79,134,168,.14)" stroke="rgba(79,134,168,.64)" stroke-width="1"/>
        <ellipse cx="0" cy="0" rx="3.0" ry="6.4" fill="none" stroke="rgba(79,134,168,.64)" stroke-width=".85"/>
        <line x1="-6.2" y1="0" x2="6.2" y2="0" stroke="rgba(79,134,168,.64)" stroke-width=".85"/>
      </g>
    </g>
  </g>`;
}

function shape(n) {
  if (n.kind === "phone") return phoneHubSvg(n);
  if (n.kind === "browser") return browserHubSvg(n);
  if (n.kind === "drum") return drumSvg(n);
  if (n.kind === "sheets") return sheetsSvg(n);
  return blockSvg(n, P);
}

// 바닥에 눕힌 글자: x축 구간은 오른쪽 아래로, y축 구간은 오른쪽 위로 읽힘
function floorText(a, b, text, cls) {
  const alongX = a[1] === b[1];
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
    <linearGradient id="ce-phone-body" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#415567"/>
      <stop offset="55%" stop-color="#314353"/>
      <stop offset="100%" stop-color="#253442"/>
    </linearGradient>
    <linearGradient id="ce-phone-screen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fbf7ec"/>
      <stop offset="100%" stop-color="#eef3f7"/>
    </linearGradient>
    <linearGradient id="ce-browser-screen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f5f9fc"/>
      <stop offset="100%" stop-color="#eaf1f7"/>
    </linearGradient>
    <linearGradient id="ce-pad-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#607b92"/>
      <stop offset="100%" stop-color="#475f74"/>
    </linearGradient>
    <linearGradient id="ce-app-sky" x1="0%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#fff9e7"/>
      <stop offset="100%" stop-color="#ebd9ac"/>
    </linearGradient>
    <radialGradient id="ce-hub-aura" cx="50%" cy="50%" r="52%">
      <stop offset="0%" stop-color="#b0821e" stop-opacity="0.17"/>
      <stop offset="72%" stop-color="#b0821e" stop-opacity="0.035"/>
      <stop offset="100%" stop-color="#b0821e" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ce-web-aura" cx="50%" cy="50%" r="52%">
      <stop offset="0%" stop-color="#4f86a8" stop-opacity="0.16"/>
      <stop offset="72%" stop-color="#4f86a8" stop-opacity="0.035"/>
      <stop offset="100%" stop-color="#4f86a8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ce-chin-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e9eff5"/>
      <stop offset="100%" stop-color="#d2dce6"/>
    </linearGradient>
    <linearGradient id="ce-stand-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#9fb0bf"/>
      <stop offset="55%" stop-color="#c6d2dd"/>
      <stop offset="100%" stop-color="#8b9dad"/>
    </linearGradient>
    <linearGradient id="ce-foot-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#dde6ee"/>
      <stop offset="100%" stop-color="#a5b5c4"/>
    </linearGradient>
    <clipPath id="ce-phone-clip"><rect x="-23.2" y="-41.6" width="46.4" height="81.2" rx="9"/></clipPath>
    <clipPath id="ce-browser-clip"><rect x="-48.8" y="-42" width="97.6" height="49.5" rx="2.6"/></clipPath>
    ${ZONE_ORDER.map(id => `
      <linearGradient id="glass-top-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
        <stop offset="100%" stop-color="${ZONE_META[id].soft}" stop-opacity="0.90"/>
      </linearGradient>`).join("")}
  </defs>`;
}

function buildSvg(data) {
  const { roles, sections, nodes, trunks } = data;
  const parts = [defsSvg()];
  const bounds = [Infinity, Infinity, -Infinity, -Infinity];
  const grow = ([px, py], pad = 0) => {
    bounds[0] = Math.min(bounds[0], px - pad); bounds[1] = Math.min(bounds[1], py - pad);
    bounds[2] = Math.max(bounds[2], px + pad); bounds[3] = Math.max(bounds[3], py + pad);
  };

  // 단계 바닥판: 이중 선 없는 단일 둥근 유리판
  for (const s of sections) {
    const corners = [P(s.x, s.y), P(s.x + s.w, s.y), P(s.x + s.w, s.y + s.d), P(s.x, s.y + s.d)];
    corners.forEach(p => grow(p));
    parts.push(`<g class="map-section" data-section="${s.id}" data-assembly="${s.id}">
      <g class="plate-art" data-zone="${s.id}" aria-hidden="true"><path class="gl-plate" d="${roundedClosedPoly(corners, 22)}" fill="url(#glass-top-${s.id})" filter="url(#map-glass-shadow)"/></g>
      ${poly(corners, "section-floor")}</g>`);
  }

  for (const t of trunks) {
    t.points.forEach(([x, y]) => grow(P(x, y), 6));
    parts.push(`<path class="trunk${t.editor ? " is-editor" : ""}" data-trunk="${t.id}" d="${routeD(t.points)}" pathLength="1" style="--td:${TRUNK_DELAY[t.id] || 560}ms"/>`);
  }
  for (const t of trunks) {
    if (t.label) parts.push(floorText(t.points[t.at], t.points[t.at + 1], t.label, "trunk-label"));
  }
  parts.push('<g class="trunk-marks" aria-hidden="true"></g><g class="lit-layer" aria-hidden="true"></g>');

  // 구역 이름: 작은 구역 색 점 + 이름 (판 위치에 맞춰 여백 쪽에 배치)
  for (const s of sections) {
    let pt, dx = 0, dy = -16, anchor = "middle";
    if (s.labelPos === "right") {
      pt = P(s.x + s.w, s.y);
      dx = 18; dy = -2; anchor = "start";
    } else if (s.labelPos === "left") {
      pt = P(s.x, s.y + s.d);
      dx = -16; dy = -12; anchor = "end";
    } else {
      pt = P(s.x, s.y);
      dx = 0; dy = -18; anchor = "middle";
    }
    const label = roles[s.id];
    const x = pt[0] + dx, y = pt[1] + dy;
    const width = [...label].reduce((w, ch) => w + (ch === " " ? .35 : /[A-Za-z]/.test(ch) ? .62 : 1), 0) * 14 + 18;
    if (anchor === "start") { grow([x - 16, y], 12); grow([x + width, y], 12); }
    else if (anchor === "end") { grow([x - width, y], 12); grow([x + 6, y], 12); }
    else { grow([x - width / 2, y], 12); grow([x + width / 2, y], 12); }
    parts.push(`<text class="section-name" data-assembly="${s.id}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${esc(label)}</text>
      <g class="zone-badge" data-zone="${s.id}" data-assembly="${s.id}">
        <circle class="zb-gl-dot" cx="${(x - 10).toFixed(1)}" cy="${(y - 6).toFixed(1)}" r="3.8" fill="${ZONE_META[s.id].color}"/>
        <text class="zb-gl-text" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${esc(label)}</text>
      </g>`);
  }

  const zoneCount = new Map();
  const order = [...nodes].sort((a, b) => (a.x + a.w / 2 + a.y + a.d / 2) - (b.x + b.w / 2 + b.y + b.d / 2));
  for (const n of order) {
    const isDevice = n.kind === "phone" || n.kind === "browser";
    const sheetShift = n.kind === "sheets" ? .16 : 0;
    const [lx, ly] = P(n.x + n.w / 2 + sheetShift, n.y + n.d / 2 - sheetShift, n.kind === "sheets" ? .84 : n.h);
    const pad = isDevice ? 30 : 0;
    for (const x of [n.x, n.x + n.w]) for (const y of [n.y, n.y + n.d]) { grow(P(x, y), pad); grow(P(x, y, n.h), pad); }
    const idx = zoneCount.get(n.plate) || 0;
    zoneCount.set(n.plate, idx + 1);
    const stagger = ` style="--stagger:${idx * 28}ms"`;
    const hasIcons = Boolean(n.icons?.length);
    const hasSub = Boolean(n.sub);
    if (hasIcons) grow([lx, ly - 32], 4);
    const caption = hasSub
      ? `<text class="node-sub${n.sub.length > 14 ? " is-tight" : ""}" x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}">${esc(n.sub)}</text>`
      : n.editor
        ? `<text class="node-status" x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}">에디터 추출</text>`
        : "";
    const labelY = ly + (hasSub ? -1.5 : n.editor ? -4.5 : hasIcons ? 3 : 0);
    const name = n.label + (hasSub ? ` (${n.sub})` : n.editor ? " (에디터 추출)" : "");
    const iconsMarkup = !isDevice && hasIcons
      ? toolIconsSvg(n.icons, lx, ly, { size: 16.5, dx: 0, dy: n.kind === "drum" ? -22 : hasSub ? -21.5 : -19.5 })
      : "";
    const labelMarkup = isDevice ? "" : `<text class="lid-label" x="${lx.toFixed(1)}" y="${labelY.toFixed(1)}" font-size="14">${esc(n.label)}</text>${iconsMarkup}`;
    parts.push(`<g class="node t-${n.tone}${n.editor ? " is-editor" : ""}" data-node="${n.id}" data-assembly="${n.plate}"${stagger} tabindex="0" role="button" aria-label="${esc(name)}">
      ${shape(n)}${labelMarkup}${caption}</g>`);
  }

  const view = [bounds[0] - 14, bounds[1] - 10, bounds[2] - bounds[0] + 28, bounds[3] - bounds[1] + 20];
  return { svg: parts.join(""), view };
}

/* 움직이는 점. 움직임을 줄인 환경과 빌드 시점(점선) 간선은 고정 방향 표시 */
function chevron(path, reverse) {
  const len = path.getTotalLength(), back = Math.min(len / 2, 42);
  const at = reverse ? back : len - back;
  const p = path.getPointAtLength(at), q = path.getPointAtLength(at + (reverse ? -1 : 1));
  const angle = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
  return `<path class="chevron" d="M-4.5,-3.6 L1,0 L-4.5,3.6" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${angle.toFixed(1)})"/>`;
}

function packet(d, reverse, cls, period, from = 0, to = 1) {
  const kp = reverse ? "1;1;0;0" : "0;0;1;1";
  const kt = `0;${from.toFixed(4)};${to.toFixed(4)};1`;
  const show = `<animate attributeName="opacity" begin="indefinite" dur="${period.toFixed(2)}s" repeatCount="indefinite" calcMode="discrete" values="0;1;0" keyTimes="0;${from.toFixed(4)};${Math.min(.9999, to).toFixed(4)}"/>`;
  return `<circle class="${cls}" r="${cls === "packet" ? 2.8 : 2.4}" opacity="0">
    <animateMotion begin="indefinite" dur="${period.toFixed(2)}s" repeatCount="indefinite" path="${d}" keyPoints="${kp}" keyTimes="${kt}" calcMode="linear"/>${show}</circle>`;
}

export function mountIsoMap(host, data, { label }) {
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

  // 선택 시 연결선의 양 끝과 소속 구역 표시용 정보
  const plateOf = id => byId.get(id)?.plate;
  const routeInfo = new Map(relations.map(r => {
    const zones = [plateOf(r.from), plateOf(r.to)].filter(z => z && z !== "entry");
    return [r.id, { zones, start: P(...r.points[0]), end: P(...r.points[r.points.length - 1]) }];
  }));

  const startAnimations = (root, offset = 0) => {
    for (const a of root.querySelectorAll("animate, animateMotion")) a.beginElementAt(offset);
  };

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
      over += `<path class="lit-route${r.editor ? " is-editor" : ""}" d="${d}"/>`;
      info.zones.forEach(z => zones.add(z));
      for (const pt of [info.start, info.end]) {
        const key = `${Math.round(pt[0])},${Math.round(pt[1])}`;
        if (pinKeys.has(key)) continue;
        pinKeys.add(key);
        pins += `<circle class="lit-pin" cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="1.8"/>`;
      }
      return { d, dir: r.from === lit.self ? 1 : -1, editor: Boolean(r.editor) };
    });
    litLayer.innerHTML = under + over + pins;
    for (const sec of svg.querySelectorAll(".map-section")) sec.classList.toggle("is-linked", zones.has(sec.dataset.section));
    const paths = [...litLayer.querySelectorAll(".lit-route")];
    let extra = "";
    segs.forEach((s, i) => {
      if (reduce.matches || s.editor) extra += chevron(paths[i], s.dir < 0);
      else {
        const dur = Math.max(.8, paths[i].getTotalLength() / 150), period = dur + .7;
        extra += packet(s.d, s.dir < 0, "packet", period, 0, dur / period);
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
    else for (const sec of svg.querySelectorAll(".map-section")) sec.classList.remove("is-linked");
    for (const [id, el] of blocks) {
      el.classList.toggle("lit", Boolean(lit?.nodes.has(id)));
      el.classList.toggle("self", lit?.self === id);
      el.setAttribute("aria-pressed", String(id === state.pinned));
    }
  }

  // 설명 카드: 이미지 없이 제목·부제·역할 설명만
  // 한 글자 관형어·수사가 줄 끝에 홀로 남지 않도록 다음 어절과 묶음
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
  }

  svg.addEventListener("pointerover", e => {
    if (e.pointerType === "touch" || readOnly.matches) return;
    state.hovered = e.target.closest("[data-node]")?.dataset.node || null;
    paint();
  });
  svg.addEventListener("pointerleave", () => { state.hovered = null; paint(); });
  svg.addEventListener("focusin", e => { if (readOnly.matches) return; state.focused = e.target.closest("[data-node]")?.dataset.node || null; paint(); });
  svg.addEventListener("focusout", () => { state.focused = null; paint(); });
  svg.addEventListener("click", e => choose(e.target.closest("[data-node]")));
  svg.addEventListener("keydown", e => {
    const el = e.target.closest("[data-node]");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); choose(el); }
  });
  host.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !state.pinned) return;
    e.preventDefault();
    const origin = blocks.get(state.pinned);
    select(null);
    origin?.focus({ preventScroll: true });
  });

  reduce.addEventListener("change", () => { drawMarks(); paint(true); });
  readOnly.addEventListener("change", syncMode);
  drawMarks();
  select(null);
  syncMode();

  // 구역 색 점은 실제 글자 폭 기준으로 배치(폰트 로드 후 한 번 더)
  const placeBadges = () => {
    for (const b of svg.querySelectorAll(".zone-badge")) {
      const box = b.querySelector(".zb-gl-text").getBBox();
      if (!box.width) continue;
      const dot = b.querySelector(".zb-gl-dot");
      dot.setAttribute("cx", (box.x - 10).toFixed(1));
      dot.setAttribute("cy", (box.y + box.height * .54).toFixed(1));
    }
  };
  placeBadges();
  document.fonts?.ready?.then(placeBadges);

  return { svg, card, select, selected: () => state.pinned, clear: () => { state.hovered = state.focused = null; select(null); } };
}
