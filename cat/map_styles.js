// 전체 구성 지도 플로팅 글래스 스타일 적용
// 원본 iso_map.js를 수정하지 않고 마운트된 SVG 위에 둥근 부유 유리판·단일 허브 받침·은은한 테라코타 배선·무테 이동 점을 덧입힘
import { nodes, relations, roles, sections } from "./map_content.js?v=5455cfeb09072122";

const SVG_NS = "http://www.w3.org/2000/svg";
const U = 24;
const C = Math.cos(Math.PI / 6);
const P = (x, y, z = 0) => [(x - y) * C * U, ((x + y) / 2 - z) * U];
const fmt = p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

const ZONE_ORDER = ["scenes", "rules", "records", "ext"];
const ZONE_META = {
  scenes: { color: "#d4733d", soft: "#fff7f0" },
  rules: { color: "#516d8a", soft: "#f6f8fb" },
  records: { color: "#2c8fae", soft: "#f2fafc" },
  ext: { color: "#2e9a74", soft: "#f1fbf6" }
};

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function parsePoints(str) {
  return str.trim().split(/\s+/).map(pair => pair.split(",").map(Number));
}

function roundedClosedPoly(pts, r = 20) {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const l1 = Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
    const l2 = Math.hypot(next[0] - curr[0], next[1] - curr[1]);
    if (l1 < 0.001 || l2 < 0.001) continue;
    const k = Math.min(r, l1 * 0.42, l2 * 0.42);
    const p1 = [curr[0] - (curr[0] - prev[0]) / l1 * k, curr[1] - (curr[1] - prev[1]) / l1 * k];
    const p2 = [curr[0] + (next[0] - curr[0]) / l2 * k, curr[1] + (next[1] - curr[1]) / l2 * k];
    d += (i === 0 ? `M${fmt(p1)}` : ` L${fmt(p1)}`) + ` Q${fmt(curr)} ${fmt(p2)}`;
  }
  return d + " Z";
}

function roundedOpenPath(pts, r = 9) {
  let d = "M" + fmt(pts[0]);
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.min(r, l1 / 2, l2 / 2);
    const p = [b[0] - (b[0] - a[0]) / l1 * k, b[1] - (b[1] - a[1]) / l1 * k];
    const q = [b[0] + (c[0] - b[0]) / l2 * k, b[1] + (c[1] - b[1]) / l2 * k];
    d += " L" + fmt(p) + " Q" + fmt(b) + " " + fmt(q);
  }
  return d + " L" + fmt(pts[pts.length - 1]);
}

export function mountMapGlassStyle(sheet, map, mapSvg) {
  sheet.dataset.mapStyle = "glass";

  const nodePlate = new Map(nodes.map(n => [n.id, n.plate]));
  const routeMeta = new Map();
  for (const r of relations) {
    const d = roundedOpenPath(r.points.map(([x, y]) => P(x, y)));
    const fromPlate = nodePlate.get(r.from);
    const toPlate = nodePlate.get(r.to);
    const zone = fromPlate === "control" ? toPlate : toPlate === "control" ? fromPlate : fromPlate;
    const startPt = P(...r.points[0]);
    const endPt = P(...r.points[r.points.length - 1]);
    routeMeta.set(d, { zone, off: Boolean(r.off), startPt, endPt });
  }

  // 부유 유리판 그림자·그라데이션 정의
  const defs = svgEl("defs");
  defs.innerHTML = `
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
    <linearGradient id="phone-body-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#415567"/>
      <stop offset="55%" stop-color="#314353"/>
      <stop offset="100%" stop-color="#253442"/>
    </linearGradient>
    <linearGradient id="phone-screen-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f4f7fa"/>
      <stop offset="100%" stop-color="#e7eef5"/>
    </linearGradient>
    <linearGradient id="phone-pad-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#607b92"/>
      <stop offset="100%" stop-color="#475f74"/>
    </linearGradient>
    <clipPath id="phone-screen-clip">
      <rect x="-24.6" y="-43.4" width="49.2" height="84.8" rx="9.4"/>
    </clipPath>
    <clipPath id="phone-app-clip">
      <rect x="-18" y="-18" width="36" height="36" rx="8.5"/>
    </clipPath>
    ${ZONE_ORDER.map(id => {
      const z = ZONE_META[id];
      return `
        <linearGradient id="glass-top-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
          <stop offset="100%" stop-color="${z.soft}" stop-opacity="0.90"/>
        </linearGradient>
      `;
    }).join("")}
    <radialGradient id="glass-hub-aura" cx="50%" cy="50%" r="52%">
      <stop offset="0%" stop-color="#c47240" stop-opacity="0.18"/>
      <stop offset="72%" stop-color="#c47240" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#c47240" stop-opacity="0"/>
    </radialGradient>
  `;
  mapSvg.prepend(defs);

  // 1) 4개 구역 바닥판: 이중 선 없는 깔끔한 단일 둥근 유리판
  for (const secGroup of mapSvg.querySelectorAll(".map-section")) {
    const id = secGroup.dataset.section;
    const floor = secGroup.querySelector(".section-floor");
    if (!floor || !ZONE_META[id]) continue;
    const pts = parsePoints(floor.getAttribute("points"));
    const dGlass = roundedClosedPoly(pts, 22);
    const art = svgEl("g", { class: "plate-art", "data-zone": id, "aria-hidden": "true" });
    art.innerHTML = `<path class="gl-plate" d="${dGlass}" fill="url(#glass-top-${id})" filter="url(#map-glass-shadow)"/>`;
    secGroup.prepend(art);
  }

  // 2) 중앙 허브: 단일 둥근 유리판 위 세로형 3D 스마트폰(상단 다이내믹 아일랜드 · 정중앙 앱 아이콘 · 우상단 미니 컨트롤러 · 하단 홈바)
  const gameNode = mapSvg.querySelector('.node[data-node="game"]');
  const gpBase = gameNode?.querySelector(".gamepad-base");
  if (gameNode && gpBase) {
    const pts = parsePoints(gpBase.getAttribute("points"));
    const dHubGlass = roundedClosedPoly(pts, 18);
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const casualPadBody = "M-8.8,-10.2 H8.8 C14.8,-10.2 18.2,-6.0 18.5,1.0"
      + " C18.8,7.4 16.0,11.8 11.8,11.8 C9.1,11.8 7.3,9.1 6.0,6.9"
      + " Q4.9,5.3 3.0,5.3 H-3.0 Q-4.9,5.3 -6.0,6.9"
      + " C-7.3,9.1 -9.1,11.8 -11.8,11.8 C-16.0,11.8 -18.8,7.4 -18.5,1.0"
      + " C-18.2,-6.0 -14.8,-10.2 -8.8,-10.2 Z";
    const hubArt = svgEl("g", { class: "hub-art", "aria-hidden": "true" });
    hubArt.innerHTML = `
      <ellipse class="hub-gl-aura" cx="${cx.toFixed(1)}" cy="${(cy + 4).toFixed(1)}" rx="94" ry="56" fill="url(#glass-hub-aura)"/>
      <path class="hub-gl-plate" d="${dHubGlass}" filter="url(#map-hub-shadow)"/>
      <g class="hub-phone" transform="translate(${cx.toFixed(1)} ${(cy - 3).toFixed(1)})">
        <rect class="phone-shadow" x="-28" y="-44.2" width="56" height="91.6" rx="12.6" filter="url(#map-phone-shadow)"/>
        <rect class="phone-depth" x="-28" y="-44.2" width="56" height="91.6" rx="12.6"/>
        <rect class="phone-side-btn" x="-29.8" y="-23" width="1.9" height="8.5" rx=".95"/>
        <rect class="phone-side-btn" x="-29.8" y="-11.5" width="1.9" height="8.5" rx=".95"/>
        <rect class="phone-side-btn" x="27.9" y="-18" width="1.9" height="11.5" rx=".95"/>
        <rect class="phone-frame" x="-28" y="-47" width="56" height="91.6" rx="12.6" fill="url(#phone-body-grad)"/>
        <rect class="phone-screen" x="-24.6" y="-43.4" width="49.2" height="84.8" rx="9.4" fill="url(#phone-screen-grad)"/>
        <g clip-path="url(#phone-screen-clip)">
          <polygon class="phone-glare" points="-2,-44 26,-44 26,4 -18,-44"/>
        </g>
        <rect class="phone-island" x="-9" y="-39.5" width="18" height="3.8" rx="1.9"/>
        <g class="phone-app" transform="translate(0 -1)">
          <rect class="phone-app-bg" x="-18" y="-18" width="36" height="36" rx="8.5" filter="url(#map-tile-shadow)"/>
          <image class="phone-app-img" href="/assets/cat/cat-app-icon.png" x="-18" y="-18" width="36" height="36" preserveAspectRatio="xMidYMid meet" clip-path="url(#phone-app-clip)"/>
          <rect class="phone-app-rim" x="-18" y="-18" width="36" height="36" rx="8.5"/>
        </g>
        <g class="phone-pad-mini" transform="translate(14.5 -26) scale(.34)">
          <rect class="phone-pad-bumper" x="-13" y="-12.2" width="7.2" height="2.8" rx="1.4"/>
          <rect class="phone-pad-bumper" x="5.8" y="-12.2" width="7.2" height="2.8" rx="1.4"/>
          <path class="phone-pad-shell" d="${casualPadBody}" fill="url(#phone-pad-grad)"/>
          <rect class="phone-pad-dpad" x="-13.6" y="-2.9" width="8.8" height="3.2" rx="1.6"/>
          <rect class="phone-pad-dpad" x="-10.8" y="-5.7" width="3.2" height="8.8" rx="1.6"/>
          <circle class="phone-pad-btn-o" cx="11.6" cy="-3.2" r="2.5"/>
          <circle class="phone-pad-btn-g" cx="6.8" cy="1.2" r="2.5"/>
        </g>
        <rect class="phone-home-bar" x="-10" y="36.2" width="20" height="1.8" rx=".9"/>
      </g>
    `;
    gameNode.insertBefore(hubArt, gpBase);
  }

  // 3) 4개 구역 제목: 작은 구역 색상 점 + 깔끔한 타이포그래피
  const sectionById = new Map(sections.map(s => [s.id, s]));
  [...mapSvg.querySelectorAll(".section-name")].forEach((txt, i) => {
    const id = txt.dataset.assembly || ZONE_ORDER[i];
    const meta = ZONE_META[id];
    const sec = sectionById.get(id);
    if (!meta || !sec) return;
    const x = parseFloat(txt.getAttribute("x"));
    const y = parseFloat(txt.getAttribute("y")) + (sec.front ? 10 : -4);
    const label = roles[id] || txt.textContent.trim();
    const visualChars = [...label].reduce((w, ch) => w + (ch === " " ? 0.35 : 1), 0);
    const textHalfW = visualChars * 6.8;

    const badge = svgEl("g", { class: "zone-badge", "data-zone": id, "data-assembly": id });
    badge.innerHTML = `
      <circle class="zb-gl-dot" cx="${(x - textHalfW - 7).toFixed(1)}" cy="${(y - 5.5).toFixed(1)}" r="3.4" fill="${meta.color}"/>
      <text class="zb-gl-text" x="${(x + 5).toFixed(1)}" y="${(y - 1).toFixed(1)}">${label}</text>
    `;
    txt.after(badge);
  });

  // 4) 선택 시 연결선·이동 점 정제: 과한 점선 오버레이·두꺼운 흰 점 테두리 제거, 은은한 실선·무테 점 유지
  const litLayer = mapSvg.querySelector(".lit-layer");
  let litObserver = null;

  function decorateLitRoutes() {
    if (!litLayer) return;
    litObserver?.disconnect();
    try {
      const routes = [...litLayer.querySelectorAll(".lit-route")];
      const packets = [...litLayer.querySelectorAll(".packet")];
      const activeZones = new Set();

      litLayer.querySelectorAll(".lit-pin").forEach(el => el.remove());

      const pinFrag = document.createDocumentFragment();
      const pinKeys = new Set();

      routes.forEach(route => {
        const info = routeMeta.get(route.getAttribute("d"));
        if (!info) return;
        if (!info.off) activeZones.add(info.zone);
        for (const pt of [info.startPt, info.endPt]) {
          const key = `${Math.round(pt[0])},${Math.round(pt[1])},${info.off ? 1 : 0}`;
          if (pinKeys.has(key)) continue;
          pinKeys.add(key);
          pinFrag.append(svgEl("circle", {
            class: `lit-pin${info.off ? " is-off" : ""}`,
            cx: pt[0].toFixed(1),
            cy: pt[1].toFixed(1),
            r: info.off ? "1.3" : "1.6"
          }));
        }
      });

      // 이동하는 원형 패킷 크기를 은은하게 정제(테두리는 CSS에서 제거)
      packets.forEach(pkt => pkt.setAttribute("r", "2.2"));

      if (routes.length) {
        const firstPacket = packets[0] || null;
        litLayer.insertBefore(pinFrag, firstPacket);
      }

      for (const sec of mapSvg.querySelectorAll(".map-section")) {
        sec.classList.toggle("is-linked", activeZones.has(sec.dataset.section));
      }
    } finally {
      litObserver?.observe(litLayer, { childList: true });
    }
  }

  if (litLayer) {
    litObserver = new MutationObserver(decorateLitRoutes);
    decorateLitRoutes();
  }
}
