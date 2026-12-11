// 구성 지도 플로팅 글래스 스타일: 둥근 부유 유리판·작품별 중앙 허브·구역 배지·연한 강조색 배선과 무테 이동 점
import { P } from "./iso_map.js?v=0c2268aab95deed4";

const SVG_NS = "http://www.w3.org/2000/svg";
const fmt = p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

// 작품 간 비교가 바로 되도록 4개 역할 색은 모든 작품 공통
export const ZONE_META = {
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

const parsePoints = str => str.trim().split(/\s+/).map(pair => pair.split(",").map(Number));

export function roundedClosedPoly(pts, r = 20) {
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

/**
 * @param sheet 상세 페이지 루트(.dt-page)
 * @param mapSvg 지도 SVG
 * @param content 지도 데이터(roles·sections·nodes·relations)
 * @param hubArt ({ cx, cy }) => SVG 문자열. 중앙 허브 판 위에 올릴 작품별 플랫폼 그림
 */
export function mountMapGlassStyle(sheet, mapSvg, content, hubArt) {
  const { roles, sections, nodes, relations } = content;
  sheet.dataset.mapStyle = "glass";

  const nodePlate = new Map(nodes.map(n => [n.id, n.plate]));
  const routeMeta = new Map();
  for (const r of relations) {
    const d = roundedOpenPath(r.points.map(([x, y]) => P(x, y)));
    const fromPlate = nodePlate.get(r.from);
    const toPlate = nodePlate.get(r.to);
    const zone = fromPlate === "control" ? toPlate : toPlate === "control" ? fromPlate : fromPlate;
    routeMeta.set(d, { zone, off: Boolean(r.off), startPt: P(...r.points[0]), endPt: P(...r.points[r.points.length - 1]) });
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
    <filter id="map-device-shadow" x="-30%" y="-24%" width="160%" height="160%">
      <feDropShadow dx="0" dy="5.5" stdDeviation="6" flood-color="#14202b" flood-opacity="0.16"/>
    </filter>
    <filter id="map-phone-shadow" x="-24%" y="-24%" width="148%" height="164%">
      <feDropShadow dx="0" dy="5.5" stdDeviation="6" flood-color="#14202b" flood-opacity="0.16"/>
    </filter>
    <filter id="map-tile-shadow" x="-25%" y="-25%" width="150%" height="165%">
      <feDropShadow dx="0" dy="1.8" stdDeviation="2.1" flood-color="#182635" flood-opacity="0.11"/>
    </filter>
    <linearGradient id="dt-phone-body" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#415567"/>
      <stop offset="55%" stop-color="#314353"/>
      <stop offset="100%" stop-color="#253442"/>
    </linearGradient>
    <linearGradient id="dt-phone-screen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f7fafd"/>
      <stop offset="100%" stop-color="#ebf1f6"/>
    </linearGradient>
    <linearGradient id="dt-pad-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#607b92"/>
      <stop offset="100%" stop-color="#475f74"/>
    </linearGradient>
    <clipPath id="dt-phone-clip"><rect x="-23.2" y="-41.6" width="46.4" height="81.2" rx="9"/></clipPath>
    <clipPath id="dt-phone-app-clip"><rect x="-17" y="-17" width="34" height="34" rx="8"/></clipPath>
    ${sections.map(({ id }) => `
      <linearGradient id="glass-top-${id}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
        <stop offset="100%" stop-color="${ZONE_META[id]?.soft || "#f6f8fb"}" stop-opacity="0.90"/>
      </linearGradient>`).join("")}
    <radialGradient id="glass-hub-aura" cx="50%" cy="50%" r="52%">
      <stop offset="0%" style="stop-color: var(--accent); stop-opacity: .18"/>
      <stop offset="72%" style="stop-color: var(--accent); stop-opacity: .04"/>
      <stop offset="100%" style="stop-color: var(--accent); stop-opacity: 0"/>
    </radialGradient>
  `;
  mapSvg.prepend(defs);

  // 1) 4개 구역 바닥판: 이중 선 없는 단일 둥근 유리판
  for (const secGroup of mapSvg.querySelectorAll(".map-section")) {
    const id = secGroup.dataset.section;
    const floor = secGroup.querySelector(".section-floor");
    if (!floor) continue;
    const art = svgEl("g", { class: "plate-art", "data-zone": id, "aria-hidden": "true" });
    art.innerHTML = `<path class="gl-plate" d="${roundedClosedPoly(parsePoints(floor.getAttribute("points")), 22)}" fill="url(#glass-top-${id})" filter="url(#map-glass-shadow)"/>`;
    secGroup.prepend(art);
  }

  // 2) 중앙 허브: 단일 둥근 유리판 + 작품 플랫폼 그림
  const hubNode = mapSvg.querySelector(".node.t-control");
  const hubBase = hubNode?.querySelector(".hub-base");
  if (hubNode && hubBase) {
    const pts = parsePoints(hubBase.getAttribute("points"));
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const art = svgEl("g", { class: "hub-art", "aria-hidden": "true" });
    art.innerHTML = `
      <ellipse class="hub-gl-aura" cx="${cx.toFixed(1)}" cy="${(cy + 4).toFixed(1)}" rx="94" ry="54" fill="url(#glass-hub-aura)"/>
      <path class="hub-gl-plate" d="${roundedClosedPoly(pts, 18)}" filter="url(#map-hub-shadow)"/>
      ${hubArt ? hubArt({ cx, cy }) : ""}`;
    hubNode.insertBefore(art, hubBase);
  }

  // 3) 구역 제목: 작은 역할 색 점 + 글자 (폰트 로드 후 실제 폭 기준 보정)
  const sectionById = new Map(sections.map(s => [s.id, s]));
  for (const txt of mapSvg.querySelectorAll(".section-name")) {
    const id = txt.dataset.assembly;
    const meta = ZONE_META[id];
    const sec = sectionById.get(id);
    if (!meta || !sec) continue;
    const x = parseFloat(txt.getAttribute("x"));
    const y = parseFloat(txt.getAttribute("y")) + (sec.front ? 10 : -4);
    const label = roles[id] || txt.textContent.trim();
    const textHalfW = [...label].reduce((w, ch) => w + (ch === " " ? 0.3 : 1), 0) * 7.7;
    const badge = svgEl("g", { class: "zone-badge", "data-zone": id, "data-assembly": id });
    badge.innerHTML = `
      <circle class="zb-gl-dot" cx="${(x - textHalfW - 4).toFixed(1)}" cy="${(y - 6).toFixed(1)}" r="3.8" fill="${meta.color}"/>
      <text class="zb-gl-text" x="${(x + 5).toFixed(1)}" y="${(y - 1).toFixed(1)}">${label}</text>`;
    txt.after(badge);
  }
  const placeBadges = () => {
    for (const b of mapSvg.querySelectorAll(".zone-badge")) {
      const box = b.querySelector(".zb-gl-text")?.getBBox();
      if (!box || !box.width) continue;
      const dot = b.querySelector(".zb-gl-dot");
      dot.setAttribute("cx", (box.x - 10).toFixed(1));
      dot.setAttribute("cy", (box.y + box.height * .54).toFixed(1));
    }
  };
  placeBadges();
  document.fonts?.ready?.then(placeBadges);

  // 4) 선택 시 연결선 끝점 핀과 무테 이동 점 정리, 연결된 구역 판만 은은하게 강조
  const litLayer = mapSvg.querySelector(".lit-layer");
  if (!litLayer) return;
  let observer = null;
  function decorateLitRoutes() {
    observer?.disconnect();
    try {
      const routes = [...litLayer.querySelectorAll(".lit-route")];
      const packets = [...litLayer.querySelectorAll(".packet")];
      const activeZones = new Set();
      litLayer.querySelectorAll(".lit-pin").forEach(el => el.remove());
      const pins = document.createDocumentFragment();
      const keys = new Set();
      for (const route of routes) {
        const info = routeMeta.get(route.getAttribute("d"));
        if (!info) continue;
        if (!info.off) activeZones.add(info.zone);
        for (const pt of [info.startPt, info.endPt]) {
          const key = `${Math.round(pt[0])},${Math.round(pt[1])},${info.off ? 1 : 0}`;
          if (keys.has(key)) continue;
          keys.add(key);
          pins.append(svgEl("circle", { class: `lit-pin${info.off ? " is-off" : ""}`, cx: pt[0].toFixed(1), cy: pt[1].toFixed(1), r: info.off ? "1.3" : "1.8" }));
        }
      }
      packets.forEach(pkt => pkt.setAttribute("r", "2.8"));
      if (routes.length) litLayer.insertBefore(pins, packets[0] || null);
      for (const sec of mapSvg.querySelectorAll(".map-section")) {
        sec.classList.toggle("is-linked", activeZones.has(sec.dataset.section));
      }
    } finally {
      observer?.observe(litLayer, { childList: true });
    }
  }
  observer = new MutationObserver(decorateLitRoutes);
  decorateLitRoutes();
}
