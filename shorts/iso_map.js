// 전체 구성 지도: PC 검토 사이트 진입점 + 4개 시스템 구역(주제·기획 · 중앙 제어·저장 · AI 제작 엔진 · 예약 게시)
// 블록 윗면에 실제 도구/엔진 보조 표기(Edge TTS · ComfyUI · FFmpeg · Durable Objects · R2 · Data API)를 함께 노출

const U = 24;
const C = Math.cos(Math.PI / 6);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const readOnly = matchMedia("(max-width:760px)");

const P = (x, y, z = 0) => [(x - y) * C * U, ((x + y) / 2 - z) * U];
const fmt = p => p[0].toFixed(1) + "," + p[1].toFixed(1);
const poly = (pts, cls) => `<polygon class="${cls}" points="${pts.map(fmt).join(" ")}"/>`;
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const ZONE_ORDER = ["topic", "engine", "publish", "state", "sched"];
const ZONE_META = {
  topic: { color: "#5b82b4", soft: "#f2f6fb" },
  engine: { color: "#b93c4c", soft: "#fdf3f5" },
  publish: { color: "#2f8f62", soft: "#f1faf5" },
  state: { color: "#516d8a", soft: "#f4f6f9" },
  sched: { color: "#b78334", soft: "#fdf8ee" }
};

// 간선은 왼쪽→가운데→오른쪽 제작 순서대로 그려짐
const TRUNK_DELAY = {
  "t-web": 260, "t-f1": 310, "t-f2": 360, "t-s1": 440,
  "t-f3": 510, "t-f4": 560, "t-s2": 640,
  "t-f5": 710, "t-f6": 760,
  "t-poll": 400, "t-state-up": 470, "t-sched-up": 540, "t-r2-bus": 620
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
  const [sx, sy] = P(cx, cy, 0);
  const shadow = `<ellipse cx="${sx.toFixed(1)}" cy="${(sy + 4).toFixed(1)}" rx="52" ry="30" fill="#182532" opacity=".08"/>`;
  let out = shadow + `<polygon class="f-body" points="${[...front(0), ...front(h).reverse()].map(fmt).join(" ")}"/>`;
  for (let i = 1; i < 3; i++) out += `<polyline class="band" points="${front(h * i / 3).map(fmt).join(" ")}"/>`;
  return out + `<polygon class="f-t" points="${ring(h, 0, Math.PI * 2, 36).map(fmt).join(" ")}"/>`;
}

// 검토 사이트 PC 단말기: 키보드 없는 각진 데스크톱 모니터(실버 친 · 스탠드) + 쇼츠 스튜디오 앱 마크·승인 배지
function browserHubSvg(n) {
  const corners = [P(n.x, n.y), P(n.x + n.w, n.y), P(n.x + n.w, n.y + n.d), P(n.x, n.y + n.d)];
  const dGlass = roundedClosedPoly(corners, 18);
  const [cx, cy] = P(n.cx, n.cy);
  return `<g class="hub-art" aria-hidden="true">
    <ellipse class="hub-gl-aura" cx="${cx.toFixed(1)}" cy="${(cy + 4).toFixed(1)}" rx="90" ry="54" fill="url(#sh-hub-aura)"/>
    <path class="hub-gl-plate" d="${dGlass}" filter="url(#map-hub-shadow)"/>
    <g class="hub-browser" transform="translate(${cx.toFixed(1)} ${(cy + 4).toFixed(1)})">
      <ellipse cx="0" cy="34.5" rx="28" ry="4.5" fill="#182532" opacity=".11"/>
      <polygon class="pc-stand-neck" points="-8,15 8,15 11,30 -11,30" fill="url(#sh-stand-grad)"/>
      <rect class="pc-stand-foot" x="-24" y="29" width="48" height="4.2" rx="2.1" fill="url(#sh-foot-grad)"/>
      <rect class="phone-shadow" x="-52" y="-42.5" width="104" height="60" rx="5.2" filter="url(#map-phone-shadow)"/>
      <rect class="phone-depth" x="-52" y="-42.5" width="104" height="60" rx="5.2"/>
      <rect class="phone-frame" x="-52" y="-45" width="104" height="60" rx="5.2" fill="url(#sh-phone-body)"/>
      <path class="pc-chin" d="M-51.4,7.5 H51.4 V10.5 Q51.4,14.4 47.4,14.4 H-47.4 Q-51.4,14.4 -51.4,10.5 Z" fill="url(#sh-chin-grad)"/>
      <circle cx="0" cy="11" r="1.2" fill="#7c8f9f"/>
      <rect class="phone-screen" x="-48.8" y="-42" width="97.6" height="49.5" rx="2.6" fill="url(#sh-browser-screen)"/>
      <g clip-path="url(#sh-browser-clip)">
        <rect x="-49" y="-42.5" width="98" height="12.5" fill="#f1e8ea"/>
        <line x1="-49" y1="-30" x2="49" y2="-30" stroke="rgba(42,60,76,.11)" stroke-width=".7"/>
        <circle cx="-42" cy="-36.2" r="1.8" fill="#e4947a"/>
        <circle cx="-36.5" cy="-36.2" r="1.8" fill="#e6c064"/>
        <circle cx="-31" cy="-36.2" r="1.8" fill="#7ec29d"/>
        <rect x="-23.5" y="-39.2" width="60" height="6" rx="3" fill="#ffffff" stroke="rgba(42,60,76,.10)" stroke-width=".6"/>
        <text class="browser-url" x="6.5" y="-34.8" text-anchor="middle">shorts studio</text>
        <polygon class="phone-glare" points="16,-30 50,-30 50,4 -6,-30"/>
      </g>
      <g class="phone-app" transform="translate(0 -11) scale(.80)">
        <rect class="phone-app-bg" x="-17" y="-17" width="34" height="34" rx="8" fill="url(#sh-app-grad)" filter="url(#map-tile-shadow)"/>
        <rect x="-6.6" y="-11.4" width="13.2" height="22.8" rx="3" fill="#ffffff"/>
        <path d="M-1.9,-3.4 V3.4 L3.6,0 Z" fill="#b93c4c"/>
        <rect x="-4.4" y="-8.8" width="2.2" height="2.2" rx=".6" fill="#efc3c9"/>
        <rect x="-1.1" y="-8.8" width="2.2" height="2.2" rx=".6" fill="#efc3c9"/>
        <rect x="2.2" y="-8.8" width="2.2" height="2.2" rx=".6" fill="#efc3c9"/>
        <rect x="-4.4" y="6.8" width="8.8" height="1.8" rx=".9" fill="#efc3c9"/>
        <rect class="phone-app-rim" x="-17" y="-17" width="34" height="34" rx="8"/>
      </g>
      <g class="browser-check" transform="translate(34 -20)">
        <circle cx="0" cy="0" r="6.4" fill="rgba(185,60,76,.12)" stroke="rgba(185,60,76,.62)" stroke-width="1"/>
        <path d="M-2.8,.2 L-.7,2.3 L3.1,-2.1" fill="none" stroke="#912b38" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </g>
  </g>`;
}

function shape(n) {
  if (n.kind === "browser") return browserHubSvg(n);
  if (n.kind === "drum") return drumSvg(n);
  if (n.kind === "sheets") return sheetsSvg(n);
  return blockSvg(n, P);
}

// 외부 AI · 서비스 미니 아이콘: 묶음 틀 없이 각자 독립 배지로 배치
function engineIconSvg(key, x, y, size = 18) {
  const s = size / 24;
  const wrap = inner => `<g class="tool-badge" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(4)})" filter="url(#map-tile-shadow)">${inner}</g>`;
  if (key === "comfy") {
    return wrap(`<rect width="24" height="24" rx="5.8" fill="#1d1a27"/>
      <path d="M11.6,5.2 H17.8 C18.8,5.2 19.3,6 19,7 L18.3,9.2 C18,10.1 17.2,10.6 16.2,10.6 H11.4 L10.3,14.2 H14.8 C15.8,14.2 16.3,15 16,16 L15.4,17.8 C15.1,18.7 14.3,19.2 13.3,19.2 H8.5 C7.5,19.2 7,18.4 7.3,17.4 L7.7,16.2 H6.6 C5.6,16.2 5.1,15.4 5.4,14.4 L7.2,8.8 C7.5,7.9 8.3,7.4 9.3,7.4 H10.4 L10.6,6.6 C10.8,5.7 11.2,5.2 11.6,5.2 Z" fill="#f2ff5c"/>`);
  }
  if (key === "higgsfield") {
    return wrap(`<rect width="24" height="24" rx="5.8" fill="#d0f51e" stroke="rgba(24,38,53,.14)" stroke-width=".9"/>
      <path d="M4.2,8.5 C6.5,8.5 7.5,5.2 10.2,5.6 C12.4,5.9 11.6,8.8 9.0,11.1 C6.6,13.2 6.0,15.8 8.0,16.6 C10.4,17.5 12.2,9.7 15.6,9.7 C18.3,9.7 19.1,13.1 17.6,16.3 C16.3,18.9 13.7,19.3 12.9,17.5 C12.2,15.9 14.1,13.5 17.2,13.3 H20.1" fill="none" stroke="#141612" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  if (key === "openai") {
    return wrap(`<rect width="24" height="24" rx="5.8" fill="#ffffff" stroke="rgba(24,38,53,.14)" stroke-width=".9"/>
      <g transform="translate(3.4 3.4) scale(0.716)">
        <path fill="#111315" d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/>
      </g>`);
  }
  if (key === "claude") {
    return wrap(`<rect width="24" height="24" rx="5.8" fill="#d97757"/>
      <g stroke="#fff9f5" stroke-width="2.1" stroke-linecap="round">
        <line x1="12" y1="12" x2="8.8" y2="4.9"/>
        <line x1="12" y1="12" x2="13.2" y2="5.2"/>
        <line x1="12" y1="12" x2="17.2" y2="6.6"/>
        <line x1="12" y1="12" x2="19.1" y2="10.7"/>
        <line x1="12" y1="12" x2="18.7" y2="14.2"/>
        <line x1="12" y1="12" x2="16.4" y2="18.1"/>
        <line x1="12" y1="12" x2="11.6" y2="19.2"/>
        <line x1="12" y1="12" x2="7.5" y2="17.8"/>
        <line x1="12" y1="12" x2="5.2" y2="14.6"/>
        <line x1="12" y1="12" x2="4.9" y2="10.4"/>
        <line x1="12" y1="12" x2="6.4" y2="7.1"/>
      </g>
      <circle cx="12" cy="12" r="2.6" fill="#fff9f5"/>`);
  }
  if (key === "youtube") {
    return wrap(`<rect width="24" height="24" rx="5.8" fill="#ffffff" stroke="rgba(24,38,53,.14)" stroke-width=".9"/>
      <g transform="translate(2.6 2.6) scale(0.783)">
        <path fill="#f01d24" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/>
        <path fill="#ffffff" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </g>`);
  }
  if (key === "reddit") {
    return wrap(`<rect width="24" height="24" rx="5.8" fill="#ff4500"/>
      <path d="M12.3,10.2 L13.4,5.9 L16.5,6.6" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="17.5" cy="6.8" r="1.45" fill="#ffffff"/>
      <circle cx="6.2" cy="12.6" r="1.8" fill="#ffffff"/>
      <circle cx="17.8" cy="12.6" r="1.8" fill="#ffffff"/>
      <ellipse cx="12" cy="14.1" rx="6.1" ry="4.5" fill="#ffffff"/>
      <circle cx="9.6" cy="13.5" r="1.15" fill="#ff4500"/>
      <circle cx="14.4" cy="13.5" r="1.15" fill="#ff4500"/>
      <path d="M9.7,16.1 Q12,17.5 14.3,16.1" fill="none" stroke="#ff4500" stroke-width="1.15" stroke-linecap="round"/>`);
  }
  if (key === "shorts") {
    return wrap(`<rect width="24" height="24" rx="5.8" fill="#ffffff" stroke="rgba(24,38,53,.14)" stroke-width=".9"/>
      <path fill="#f01d24" d="M17.4,3.4 C16.0,2.6 14.2,2.7 12.8,3.5 L6.5,7.2 C4.7,8.2 4.1,10.5 5.2,12.3 C5.7,13.1 6.4,13.6 7.3,13.9 L6.2,14.5 C4.5,15.5 3.9,17.8 4.9,19.5 C5.9,21.2 8.2,21.8 9.9,20.8 L17.2,16.5 C19.0,15.4 19.6,13.2 18.5,11.4 C18.0,10.6 17.3,10.1 16.4,9.8 L17.5,9.2 C19.2,8.2 19.8,5.9 18.8,4.2 C18.4,3.8 17.9,3.5 17.4,3.4 Z"/>
      <path fill="#ffffff" d="M10.1,9.0 V15.0 L15.3,12.0 Z"/>`);
  }
  if (key === "elevenlabs") {
    return wrap(`<rect width="24" height="24" rx="5.8" fill="#ffffff" stroke="rgba(24,38,53,.14)" stroke-width=".9"/>
      <rect x="7.4" y="5.6" width="3.2" height="12.8" rx=".7" fill="#111315"/>
      <rect x="13.4" y="5.6" width="3.2" height="12.8" rx=".7" fill="#111315"/>`);
  }
  if (key === "cloudflare") {
    return wrap(`<rect width="24" height="24" rx="5.8" fill="#f38020"/>
      <path fill="#ffffff" d="M16.9,15.6 H5.2 C4.6,15.6 4.1,15.1 4.2,14.5 C4.4,13.2 5.4,12.3 6.7,12.2 C6.9,10.9 8.0,10.0 9.3,10.0 C9.6,10.0 9.9,10.0 10.1,10.1 C10.8,8.7 12.2,7.7 13.9,7.7 C16.0,7.7 17.8,9.3 18.1,11.4 C18.3,11.3 18.5,11.3 18.7,11.3 C20.0,11.3 21.0,12.3 21.0,13.5 C21.0,14.7 20.0,15.6 18.7,15.6 H16.9 Z"/>
      <path d="M10.1,13.5 H16.7 M12.2,14.7 H16.7" stroke="#f38020" stroke-width=".95" stroke-linecap="round"/>`);
  }
  return "";
}

function toolDockSvg(icons, lx, ly, isDrum = false) {
  if (!icons?.length) return "";
  const size = 17.5, gap = 5.0;
  const w = icons.length * size + (icons.length - 1) * gap;
  const cx = lx;
  const cy = isDrum ? ly - 23.5 : ly - 23;
  const x0 = cx - w / 2, y0 = cy - size / 2;
  const chips = icons.map((k, i) => engineIconSvg(k, x0 + i * (size + gap), y0, size)).join("");
  return `<g class="tool-dock" aria-hidden="true">${chips}</g>`;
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
    <linearGradient id="sh-phone-body" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#415567"/>
      <stop offset="55%" stop-color="#314353"/>
      <stop offset="100%" stop-color="#253442"/>
    </linearGradient>
    <linearGradient id="sh-browser-screen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fcf8f9"/>
      <stop offset="100%" stop-color="#f2edf0"/>
    </linearGradient>
    <linearGradient id="sh-app-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#d4646f"/>
      <stop offset="100%" stop-color="#972e3b"/>
    </linearGradient>
    <radialGradient id="sh-hub-aura" cx="50%" cy="50%" r="52%">
      <stop offset="0%" stop-color="#b93c4c" stop-opacity="0.16"/>
      <stop offset="72%" stop-color="#b93c4c" stop-opacity="0.035"/>
      <stop offset="100%" stop-color="#b93c4c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="sh-chin-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e9eff5"/>
      <stop offset="100%" stop-color="#d2dce6"/>
    </linearGradient>
    <linearGradient id="sh-stand-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#9fb0bf"/>
      <stop offset="55%" stop-color="#c6d2dd"/>
      <stop offset="100%" stop-color="#8b9dad"/>
    </linearGradient>
    <linearGradient id="sh-foot-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#dde6ee"/>
      <stop offset="100%" stop-color="#a5b5c4"/>
    </linearGradient>
    <clipPath id="sh-browser-clip"><rect x="-48.8" y="-42" width="97.6" height="49.5" rx="2.6"/></clipPath>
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

  // 바닥판: 위쪽 3열 구역 + 아래쪽 단일 노드용 소형 유리 받침판(pad)
  for (const s of sections) {
    const corners = [P(s.x, s.y), P(s.x + s.w, s.y), P(s.x + s.w, s.y + s.d), P(s.x, s.y + s.d)];
    corners.forEach(p => grow(p));
    const r = s.pad ? 16 : 22;
    const flt = s.pad ? "url(#map-hub-shadow)" : "url(#map-glass-shadow)";
    parts.push(`<g class="map-section${s.pad ? " is-pad" : ""}" data-section="${s.id}" data-assembly="${s.id}">
      <g class="plate-art" data-zone="${s.id}" aria-hidden="true"><path class="gl-plate" d="${roundedClosedPoly(corners, r)}" fill="url(#glass-top-${s.id})" filter="${flt}"/></g>
      ${poly(corners, "section-floor")}</g>`);
  }

  for (const t of trunks) {
    t.points.forEach(([x, y]) => grow(P(x, y), 6));
    const cls = `trunk${t.editor ? " is-editor" : ""}${t.main ? " is-main" : ""}${t.flow ? " is-flow" : ""}`;
    parts.push(`<path class="${cls}" data-trunk="${t.id}" d="${routeD(t.points)}" pathLength="1" style="--td:${TRUNK_DELAY[t.id] || 560}ms"/>`);
  }
  for (const t of trunks) {
    if (t.label) parts.push(floorText(t.points[t.at], t.points[t.at + 1], t.label, `trunk-label${t.main ? " is-main" : ""}`));
  }
  parts.push('<g class="trunk-marks" aria-hidden="true"></g><g class="lit-layer" aria-hidden="true"></g>');

  // 구역 이름: 다중 블록 3열 구역에만 작은 구역 색 점 + 이름 표시(단일 소형 받침판은 블록 이름이 곧 역할)
  for (const s of sections) {
    if (s.pad) continue;
    let pt, dx = 0, dy = -18;
    if (s.labelPos === "colTop") {
      pt = P(s.x, s.y);
      dx = 46; dy = -26;
    } else if (s.front) {
      pt = P(s.x + s.w, s.y + s.d);
      dx = 0; dy = 34;
    } else {
      pt = P(s.x, s.y);
      dx = 0; dy = -18;
    }
    const label = roles[s.id];
    const x = pt[0] + dx, y = pt[1] + dy;
    const width = [...label].reduce((w, ch) => w + (ch === " " ? .35 : /[A-Za-z]/.test(ch) ? .62 : 1), 0) * 14 + 18;
    grow([x - width / 2, y], 12);
    grow([x + width / 2, y], 12);
    parts.push(`<text class="section-name" data-assembly="${s.id}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${esc(label)}</text>
      <g class="zone-badge" data-zone="${s.id}" data-assembly="${s.id}">
        <circle class="zb-gl-dot" cx="${(x - width / 2 - 4).toFixed(1)}" cy="${(y - 6).toFixed(1)}" r="3.8" fill="${ZONE_META[s.id].color}"/>
        <text class="zb-gl-text" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${esc(label)}</text>
      </g>`);
  }

  const zoneCount = new Map();
  const order = [...nodes].sort((a, b) => (a.x + a.w / 2 + a.y + a.d / 2) - (b.x + b.w / 2 + b.y + b.d / 2));
  for (const n of order) {
    const isDevice = n.kind === "browser";
    const sheetShift = n.kind === "sheets" ? .16 : 0;
    const [lx, ly] = P(n.x + n.w / 2 + sheetShift, n.y + n.d / 2 - sheetShift, n.kind === "sheets" ? .84 : n.h);
    const pad = isDevice ? 32 : 0;
    for (const x of [n.x, n.x + n.w]) for (const y of [n.y, n.y + n.d]) { grow(P(x, y), pad); grow(P(x, y, n.h), pad); }
    const idx = zoneCount.get(n.plate) || 0;
    zoneCount.set(n.plate, idx + 1);
    const stagger = ` style="--stagger:${idx * 28}ms"`;
    const hasIcons = Boolean(n.icons?.length);
    const tightSub = Boolean(n.sub && n.sub.length > 16);
    const subMarkup = !isDevice && n.sub
      ? `<text class="node-sub${tightSub ? " is-tight" : ""}" x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}">${esc(n.sub)}</text>`
      : "";
    const labelY = ly + (hasIcons ? -1.5 : n.sub ? -4.5 : 0);
    const labelMarkup = isDevice
      ? ""
      : `<text class="lid-label" x="${lx.toFixed(1)}" y="${labelY.toFixed(1)}" font-size="13">${esc(n.label)}</text>${subMarkup}${hasIcons ? toolDockSvg(n.icons, lx, ly, n.kind === "drum") : ""}`;
    const name = n.sub ? `${n.label} (${n.sub})` : n.label;
    parts.push(`<g class="node t-${n.tone}${n.editor ? " is-editor" : ""}" data-node="${n.id}" data-assembly="${n.plate}"${stagger} tabindex="0" role="button" aria-label="${esc(name)}">
      ${shape(n)}${labelMarkup}</g>`);
  }

  const view = [bounds[0] - 14, bounds[1] - 10, bounds[2] - bounds[0] + 28, bounds[3] - bounds[1] + 20];
  return { svg: parts.join(""), view };
}

/* 움직이는 점과 순차 흐름 화살촉: 주 제작 흐름(is-flow)은 정지 상태에서도 방향 화살촉으로 순서를 바로 읽히게 표시 */
function chevron(path, reverse, cls = "chevron", offset = 28) {
  const len = path.getTotalLength();
  if (len < 6) return "";
  const back = len < 48 ? len * .52 : Math.min(len * .46, offset);
  const at = reverse ? back : len - back;
  const p = path.getPointAtLength(at), q = path.getPointAtLength(at + (reverse ? -1 : 1));
  const angle = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
  return `<path class="${cls}" d="M-4.2,-3.3 L1.2,0 L-4.2,3.3" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${angle.toFixed(1)})"/>`;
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
      const isEditor = path.classList.contains("is-editor");
      const isFlow = path.classList.contains("is-flow");
      const isMain = path.classList.contains("is-main");
      if (isEditor || isFlow || reduce.matches) {
        const cls = `chevron${isMain ? " is-main" : ""}`;
        out += chevron(path, false, cls, isMain ? 30 : 14);
      }
      if (!reduce.matches && !isEditor) {
        const len = path.getTotalLength(), move = Math.max(2.0, len / 42), period = move + 1.2;
        out += packet(path.getAttribute("d"), false, isMain ? "ambient is-main" : "ambient", period, 0, move / period);
      }
    }
    marks.innerHTML = out;
    marks.querySelectorAll("circle").forEach((c, i) => startAnimations(c, -((i * 1.15) % 3.6)));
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
      return { d, editor: Boolean(r.editor) };
    });
    litLayer.innerHTML = under + over + pins;
    for (const sec of svg.querySelectorAll(".map-section")) sec.classList.toggle("is-linked", zones.has(sec.dataset.section));
    const paths = [...litLayer.querySelectorAll(".lit-route")];
    let extra = "";
    segs.forEach((s, i) => {
      if (reduce.matches || s.editor) extra += chevron(paths[i], false);
      else {
        const dur = Math.max(.8, paths[i].getTotalLength() / 150), period = dur + .7;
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
    else for (const sec of svg.querySelectorAll(".map-section")) sec.classList.remove("is-linked");
    for (const [id, el] of blocks) {
      el.classList.toggle("lit", Boolean(lit?.nodes.has(id)));
      el.classList.toggle("self", lit?.self === id);
      el.setAttribute("aria-pressed", String(id === state.pinned));
    }
  }

  // 설명 카드: 이미지 없이 제목·부제·역할 설명만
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
