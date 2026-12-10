// 전체 구성 지도 플로팅 글래스 스타일 적용
// 마운트된 SVG 위에 둥근 부유 유리판·왼쪽 아래 PC 게임 화면 진입점·딥 틸 배선·무테 이동 점을 덧입힘
import { nodes, relations, roles } from "./map_content.js?v=6";

const SVG_NS = "http://www.w3.org/2000/svg";
const U = 24;
const C = Math.cos(Math.PI / 6);
const P = (x, y, z = 0) => [(x - y) * C * U, ((x + y) / 2 - z) * U];
const fmt = p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

const ZONE_ORDER = ["scenes", "rules", "records", "flow"];
const ZONE_META = {
  scenes: { color: "#d4733d", soft: "#fff7f0" },
  rules: { color: "#516d8a", soft: "#f6f8fb" },
  records: { color: "#2c8fae", soft: "#f2fafc" },
  flow: { color: "#2e9a74", soft: "#f1fbf6" }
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
    const zones = new Set([fromPlate, toPlate]);
    const startPt = P(...r.points[0]);
    const endPt = P(...r.points[r.points.length - 1]);
    routeMeta.set(d, { zones, off: Boolean(r.off), startPt, endPt });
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
    <linearGradient id="odie-monitor-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#415567"/>
      <stop offset="55%" stop-color="#314353"/>
      <stop offset="100%" stop-color="#253442"/>
    </linearGradient>
    <linearGradient id="odie-screen-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#eafaf4"/>
      <stop offset="100%" stop-color="#dcf2ea"/>
    </linearGradient>
    <linearGradient id="odie-chin-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e9eff5"/>
      <stop offset="100%" stop-color="#d2dce6"/>
    </linearGradient>
    <linearGradient id="odie-stand-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#9fb0bf"/>
      <stop offset="55%" stop-color="#c6d2dd"/>
      <stop offset="100%" stop-color="#8b9dad"/>
    </linearGradient>
    <linearGradient id="odie-foot-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#dde6ee"/>
      <stop offset="100%" stop-color="#a5b5c4"/>
    </linearGradient>
    <linearGradient id="phone-pad-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#607b92"/>
      <stop offset="100%" stop-color="#475f74"/>
    </linearGradient>
    <clipPath id="odie-screen-clip">
      <rect x="-50" y="-42.5" width="100" height="50.5" rx="2.6"/>
    </clipPath>
    <clipPath id="odie-badge-clip">
      <rect x="-17" y="-17" width="34" height="34" rx="8.5"/>
    </clipPath>
    <radialGradient id="glass-hub-aura" cx="50%" cy="50%" r="52%">
      <stop offset="0%" stop-color="#168488" stop-opacity="0.16"/>
      <stop offset="72%" stop-color="#168488" stop-opacity="0.035"/>
      <stop offset="100%" stop-color="#168488" stop-opacity="0"/>
    </radialGradient>
    ${ZONE_ORDER.map(id => {
      const z = ZONE_META[id];
      return `
        <linearGradient id="glass-top-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
          <stop offset="100%" stop-color="${z.soft}" stop-opacity="0.90"/>
        </linearGradient>
      `;
    }).join("")}
  `;
  mapSvg.prepend(defs);

  // 1) 구역 바닥판: 이중 선 없는 깔끔한 단일 둥근 유리판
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

  // 1-2) 왼쪽 아래 진입점 허브: 유리판 위 각진 데스크톱 PC 모니터(실버 친 · 뚜렷한 스탠드)
  const clientNode = mapSvg.querySelector('.node[data-node="client"]');
  const clientBase = clientNode?.querySelector(".gamepad-base");
  if (clientNode && clientBase) {
    const pts = parsePoints(clientBase.getAttribute("points"));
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
      <g class="hub-monitor" transform="translate(${cx.toFixed(1)} ${(cy + 4).toFixed(1)})">
        <ellipse cx="0" cy="35" rx="29" ry="4.5" fill="#182532" opacity=".11"/>
        <polygon class="monitor-stand-neck" points="-8,15.5 8,15.5 11.5,30.5 -11.5,30.5" fill="url(#odie-stand-grad)"/>
        <rect class="monitor-stand-base" x="-25" y="29.5" width="50" height="4.4" rx="2.2" fill="url(#odie-foot-grad)"/>
        <rect class="phone-shadow" x="-54" y="-43" width="108" height="61" rx="5.4" filter="url(#map-phone-shadow)"/>
        <rect class="phone-depth" x="-54" y="-43" width="108" height="61" rx="5.4"/>
        <rect class="phone-frame" x="-54" y="-45.5" width="108" height="61" rx="5.4" fill="url(#odie-monitor-grad)"/>
        <path class="pc-chin" d="M-53.4,8 H53.4 V11 Q53.4,14.9 49.4,14.9 H-49.4 Q-53.4,14.9 -53.4,11 Z" fill="url(#odie-chin-grad)"/>
        <circle cx="0" cy="11.5" r="1.2" fill="#7c8f9f"/>
        <rect class="phone-screen" x="-50" y="-42.5" width="100" height="50.5" rx="2.6" fill="url(#odie-screen-grad)"/>
        <g clip-path="url(#odie-screen-clip)">
          <rect x="-50" y="0" width="100" height="8" fill="#b7decf" opacity=".55"/>
          <polygon class="phone-glare" points="16,-43 52,-43 52,-4 -10,-43"/>
        </g>
        <g class="phone-app" transform="translate(0 -17.5)">
          <rect class="phone-app-bg" x="-17" y="-17" width="34" height="34" rx="8.5" filter="url(#map-tile-shadow)"/>
          <image class="phone-app-img" href="/assets/odie/odie-idle-frame-0.png" x="-11" y="-14.2" width="22" height="28.4" preserveAspectRatio="xMidYMid meet" clip-path="url(#odie-badge-clip)"/>
          <rect class="phone-app-rim" x="-17" y="-17" width="34" height="34" rx="8.5"/>
        </g>
        <g class="phone-pad-mini" transform="translate(35 -30.5) scale(.40)">
          <rect class="phone-pad-bumper" x="-13" y="-12.2" width="7.2" height="2.8" rx="1.4"/>
          <rect class="phone-pad-bumper" x="5.8" y="-12.2" width="7.2" height="2.8" rx="1.4"/>
          <path class="phone-pad-shell" d="${casualPadBody}" fill="url(#phone-pad-grad)"/>
          <rect class="phone-pad-dpad" x="-13.6" y="-2.9" width="8.8" height="3.2" rx="1.6"/>
          <rect class="phone-pad-dpad" x="-10.8" y="-5.7" width="3.2" height="8.8" rx="1.6"/>
          <circle class="phone-pad-btn-o" cx="11.6" cy="-3.2" r="2.5"/>
          <circle class="phone-pad-btn-g" cx="6.8" cy="1.2" r="2.5"/>
        </g>
      </g>
    `;
    clientNode.insertBefore(hubArt, clientBase);
  }

  // 2) 구역 제목: 작은 구역 색 점 + 어두운 슬레이트 글자 한 줄
  for (const txt of mapSvg.querySelectorAll(".section-name")) {
    const id = txt.dataset.section;
    const meta = ZONE_META[id];
    if (!meta) continue;
    const x = parseFloat(txt.getAttribute("x"));
    const y = parseFloat(txt.getAttribute("y"));
    const label = roles[id] || txt.textContent.trim();
    const anchor = txt.dataset.anchor || "middle";
    const badge = svgEl("g", { class: "zone-badge", "data-zone": id, "data-assembly": id });
    badge.innerHTML = `<circle class="zb-gl-dot" r="3.6" fill="${meta.color}"/><text class="zb-gl-text" x="${x.toFixed(1)}" y="${(y - 1).toFixed(1)}" text-anchor="${anchor}">${label}</text>`;
    txt.after(badge);
    // 글자 폭을 실제로 재서 점을 글자 왼쪽에 붙임
    const width = badge.querySelector("text").getComputedTextLength() || [...label].length * 15;
    const left = anchor === "end" ? x - width : x - width / 2;
    const dot = badge.querySelector("circle");
    dot.setAttribute("cx", (left - 9).toFixed(1));
    dot.setAttribute("cy", (y - 6.5).toFixed(1));
  }

  // 3) 선택 시 연결선·이동 점 정제: 과한 점선 오버레이·두꺼운 흰 점 테두리 제거, 은은한 실선·무테 점 유지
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
        if (!info.off) info.zones.forEach(z => activeZones.add(z));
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
