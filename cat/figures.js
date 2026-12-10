// 핵심 구현 시각 도판 5종: 단일 viewBox SVG + 스크롤 진행률(0→1) 연동 시연(멈추면 정지, 위로 올리면 되감기)

const clamp01 = v => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const easeOut = t => 1 - (1 - t) * (1 - t) * (1 - t);
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

// 4색 팔레트 막대 (SVG)
function rampSvg(cx, y, colors) {
  const start = cx - 34.5;
  return colors.map((c, i) => `<rect x="${start + i * 18}" y="${y}" width="15" height="10" rx="2" fill="${c}" stroke="#1c2633" stroke-opacity=".16" stroke-width="1"/>`).join("");
}

// iso_map과 같은 무광 2.5px 하단 입체감 사각 판
function matteBox(x, y, w, h, { r = 8, fill = "#ffffff", stroke = "#c8d2da", depth = "#d4dde4", sw = 1.15 } = {}) {
  return `<rect x="${x}" y="${y + 2.5}" width="${w}" height="${h}" rx="${r}" fill="${depth}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

// coat_samples.png(144x48, 4프레임 × 36x48)를 2배 정수 비율(72x96)로 잘라 표시
function paletteTileSvg(x, { frame, label, strong = false, stroke = "#cbd4dc", depth = "#d4dde4", sw = 1.15, marks = false, ramp }) {
  const cx = x + 55;
  const reg = marks
    ? `<path d="M${x + 8},40 V34 H${x + 14} M${x + 96},34 H${x + 102} V40 M${x + 8},178 V184 H${x + 14} M${x + 96},184 H${x + 102} V178" fill="none" stroke="#9aa7b2" stroke-opacity=".7" stroke-width="1"/>`
    : "";
  return `${matteBox(x, 26, 110, 166, { r: 9, fill: "#ffffff", stroke, depth, sw })}
    ${reg}
    <ellipse cx="${cx}" cy="135" rx="22" ry="3.6" fill="#1c2633" opacity=".11"/>
    <svg x="${cx - 36}" y="40" width="72" height="96" viewBox="${frame * 36} 0 36 48" overflow="hidden">
      <image class="sw-px" href="cat/art/coat_samples.png" width="144" height="48"/>
    </svg>
    ${rampSvg(cx, 146, ramp)}
    <text class="sw-unit-t${strong ? " is-strong" : ""}" x="${cx}" y="178" text-anchor="middle">${label}</text>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   1) 팔레트 스왑: 원본 시편 → LUT 칩 활성 → 분기선 그리기 → 치즈·검정 분기
   ─────────────────────────────────────────────────────────────────────────── */
function paletteFigureHtml() {
  return `<figure class="sw-fig" data-fig="palette" aria-label="명암 원본 고양이 1장과 팔레트 치환으로 치즈와 검정 품종을 만드는 구조">
    <svg class="sw-svg" viewBox="0 0 680 218" aria-hidden="true" focusable="false">
      <!-- 기준: 회색 명암 원본 타일 -->
      <g class="sw-base">
        ${paletteTileSvg(76, {
          frame: 0, label: "원본", marks: true,
          ramp: ["#2e363f", "#646f7a", "#a0aab4", "#e4e8ec"]
        })}
      </g>

      <!-- 1단계: 원본 → LUT 칩 경로 + 무광 LUT 칩 -->
      <path class="sw-draw" data-draw="0.06,0.28" pathLength="1" d="M208,109 H248" fill="none" stroke="#9aa7b2" stroke-width="1.6" stroke-linecap="round"/>
      <g class="sw-reveal" data-reveal="0.14,0.38" data-dy="6">
        <rect x="248" y="94.5" width="46" height="34" rx="7" fill="#1e2d36"/>
        <rect x="248" y="92" width="46" height="34" rx="7" fill="#334753" stroke="#243540" stroke-width="1"/>
        <g transform="translate(255 100)">
          <rect x="0" y="0" width="8" height="6" fill="#8b5c34"/>
          <rect x="8" y="0" width="8" height="6" fill="#c68746"/>
          <rect x="16" y="0" width="8" height="6" fill="#e6b16a"/>
          <rect x="24" y="0" width="8" height="6" fill="#f7deb0"/>
          <rect x="0" y="12" width="8" height="6" fill="#222831"/>
          <rect x="8" y="12" width="8" height="6" fill="#3e4756"/>
          <rect x="16" y="12" width="8" height="6" fill="#6c7788"/>
          <rect x="24" y="12" width="8" height="6" fill="#d2d8e0"/>
        </g>
      </g>

      <!-- 2단계: LUT → 치즈 · 검정 분기 경로 -->
      <path class="sw-draw" data-draw="0.32,0.58" pathLength="1" d="M294,109 H312 Q318,109 318,103 V91 Q318,85 324,85 H340" fill="none" stroke="#c78149" stroke-width="1.65" stroke-linecap="round"/>
      <path class="sw-draw" data-draw="0.38,0.64" pathLength="1" d="M294,109 H312 Q318,109 318,115 V127 Q318,133 324,133 H340" fill="none" stroke="#8f9ca8" stroke-width="1.6" stroke-linecap="round"/>
      <path class="sw-reveal" data-reveal="0.54,0.66" d="M335.5,81.8 L340.5,85 L335.5,88.2" fill="none" stroke="#c78149" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="sw-reveal" data-reveal="0.60,0.72" d="M335.5,129.8 L340.5,133 L335.5,136.2" fill="none" stroke="#8f9ca8" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- 3단계: 치즈·검정 결과 타일 순차 등장 -->
      <g class="sw-reveal" data-reveal="0.52,0.78" data-dy="12">
        ${paletteTileSvg(364, {
          frame: 1, label: "치즈", strong: true,
          stroke: "#d69e72", depth: "#ebd0b8", sw: 1.2,
          ramp: ["#8b5c34", "#c68746", "#e6b16a", "#f7deb0"]
        })}
      </g>
      <g class="sw-reveal" data-reveal="0.64,0.90" data-dy="12">
        ${paletteTileSvg(494, {
          frame: 3, label: "검정", strong: true,
          stroke: "#aebac4", depth: "#c6d0d8",
          ramp: ["#222831", "#3e4756", "#6c7788", "#d2d8e0"]
        })}
      </g>
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   2) 자율 행동 AI · 자리 예약: 방석 차단(×) → 물그릇 선잠금 경로 → 예약 확정
   ─────────────────────────────────────────────────────────────────────────── */
function lockGlyph(cx, cy, color) {
  return `<g transform="translate(${cx} ${cy})">
    <rect x="-4.5" y="-1" width="9" height="7" rx="1.6" fill="${color}"/>
    <path d="M-2.6,-1 V-3.3 A2.6,2.6 0 0 1 2.6,-3.3 V-1" fill="none" stroke="${color}" stroke-width="1.35" stroke-linecap="round"/>
  </g>`;
}

function aiFigureHtml() {
  const blocked = "M189,175 H142 Q134,175 134,167 V119";
  const goWater = "M285,175 H332 Q340,175 340,167 V120";
  return `<figure class="sw-fig" data-fig="ai" aria-label="고양이 1이 점유한 방석은 피하고 비어 있는 물그릇 자리를 먼저 잠가 예약하는 흐름">
    <svg class="sw-svg" viewBox="0 0 680 214" aria-hidden="true" focusable="false">
      <!-- 가구 배치 구역 (기준) -->
      <rect x="34" y="16" width="612" height="110" rx="10" fill="#f3f6f8" stroke="#dce3e9" stroke-width="1"/>
      <path d="M42,28 v-4 h4 M634,24 h4 v4 M42,114 v4 h4 M634,118 h4 v-4" fill="none" stroke="#adb8c2" stroke-width="1.1" stroke-linecap="round"/>

      <!-- 슬롯 1: 방석 (이미 점유 중) -->
      ${matteBox(50, 29, 168, 84, { r: 8, fill: "#f7f9fb", stroke: "#c3cdd6", depth: "#d7dfe6" })}
      <text class="sw-slot-h" x="64" y="49">방석</text>
      <text class="sw-slot-s is-dim" x="204" y="49" text-anchor="end">점유</text>
      <rect x="64" y="63" width="140" height="34" rx="7" fill="#e8eef3" stroke="#c7d1da" stroke-width="1"/>
      ${lockGlyph(104, 80, "#5e6d7b")}
      <text class="sw-chip-t is-muted" x="116" y="84">고양이 1</text>

      <!-- 슬롯 2: 물그릇 (기본 비어 있는 상태 → 3단계에서 테라코타 예약 잠금으로 전환) -->
      <rect x="256" y="29" width="168" height="84" rx="8" fill="#fbfcfd" stroke="#c8d2da" stroke-width="1.1" stroke-dasharray="4 3"/>
      <text class="sw-slot-h is-muted" x="270" y="49">물그릇</text>
      <text class="sw-slot-s is-muted" x="410" y="49" text-anchor="end">빈 자리</text>
      <rect x="270" y="63" width="140" height="34" rx="7" fill="#f5f8fa" stroke="#d4dce3" stroke-width="1" stroke-dasharray="3 3"/>
      <text class="sw-slot-s is-muted" x="340" y="84" text-anchor="middle">비어 있음</text>

      <g class="sw-reveal" data-reveal="0.62,0.88" data-dy="4">
        ${matteBox(256, 29, 168, 84, { r: 8, fill: "#fdf7f2", stroke: "#d69e72", depth: "#ebd0b8" })}
        <text class="sw-slot-h" x="270" y="49">물그릇</text>
        <circle cx="380" cy="45" r="5" fill="#844923"/>
        <path d="M377.8,45 L379.4,46.6 L382.3,43.4" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
        <text class="sw-slot-s is-accent" x="410" y="49" text-anchor="end">예약</text>
        <rect x="270" y="63" width="140" height="34" rx="7" fill="#ffffff" stroke="#d69e72" stroke-width="1.1" stroke-dasharray="3.5 3"/>
        ${lockGlyph(310, 80, "#844923")}
        <text class="sw-mini is-accent" x="322" y="84">고양이 2</text>
      </g>

      <!-- 슬롯 3: 스크래처 (빈 자리) -->
      <rect x="462" y="29" width="168" height="84" rx="8" fill="#fbfcfd" stroke="#c8d2da" stroke-width="1.1" stroke-dasharray="4 3"/>
      <text class="sw-slot-h is-muted" x="476" y="49">스크래처</text>
      <text class="sw-slot-s is-muted" x="616" y="49" text-anchor="end">빈 자리</text>
      <rect x="476" y="63" width="140" height="34" rx="7" fill="#f5f8fa" stroke="#d4dce3" stroke-width="1" stroke-dasharray="3 3"/>
      <text class="sw-slot-s is-muted" x="546" y="84" text-anchor="middle">비어 있음</text>

      <!-- 1단계: 방석 접근 차단 경로 + × 배지 -->
      <g class="sw-reveal" data-reveal="0.08,0.34">
        <path d="${blocked}" fill="none" stroke="#aeb9c3" stroke-width="1.5" stroke-dasharray="4 3.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="sw-reveal" data-reveal="0.22,0.40" data-dy="5">
        <g transform="translate(134 149)">
          <circle r="9.5" fill="#ffffff" stroke="#9c4b43" stroke-width="1.4"/>
          <path d="M-3.2,-3.2 L3.2,3.2 M3.2,-3.2 L-3.2,3.2" stroke="#9c4b43" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </g>

      <!-- 2단계: 비어 있는 물그릇으로 선잠금 실선 경로 -->
      <path class="sw-draw" data-draw="0.36,0.68" pathLength="1" d="${goWater}" fill="none" stroke="#b8723c" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="sw-reveal" data-reveal="0.62,0.74" d="M335.8,124.5 L340,118 L344.2,124.5" fill="none" stroke="#b8723c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- 기준: 이동할 대상을 고르는 고양이 2 노드 -->
      ${matteBox(189, 158, 96, 34, { r: 8, fill: "#ffffff", stroke: "#4f6574", depth: "#cfd8e0", sw: 1.25 })}
      <text class="sw-node-t" x="237" y="179.5" text-anchor="middle">고양이 2</text>
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   3A) 1초 병합 저장: 상단 3번 저장 순차 표시 → 하단 1초 병합선 드로우 → 1번 저장
   ─────────────────────────────────────────────────────────────────────────── */
function diskSvg(cx, cy, { muted = false, small = false, strong = false, check = false } = {}) {
  const rx = small ? 13 : 17, ry = small ? 4.8 : 6, h = small ? 16 : 22;
  const solid = strong || (!muted && !small);
  const top = muted ? "#eef2f5" : solid ? "#eaf0f4" : "#f1f5f8";
  const body = muted ? "#cfd7de" : solid ? "#526d7f" : "#bac7d2";
  const stroke = muted ? "#8b98a4" : solid ? "#334753" : "#768694";
  const bands = muted || small ? "" : `
    <path d="M-${rx},-2 c0,${(ry * 0.9).toFixed(1)} ${rx * 2},${(ry * 0.9).toFixed(1)} ${rx * 2},0" fill="none" stroke="#ffffff" stroke-opacity=".42" stroke-width=".9"/>
    <path d="M-${rx},5 c0,${(ry * 0.9).toFixed(1)} ${rx * 2},${(ry * 0.9).toFixed(1)} ${rx * 2},0" fill="none" stroke="#ffffff" stroke-opacity=".34" stroke-width=".9"/>`;
  const badge = check ? `
    <g transform="translate(15 -14)">
      <circle r="6.5" fill="#334753" stroke="#ffffff" stroke-width="1.3"/>
      <path d="M-2.4,0 L-0.6,2 L2.8,-2" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>` : "";
  return `<g transform="translate(${cx} ${cy})">
    <ellipse cx="0" cy="${h / 2 + 4.5}" rx="${rx}" ry="3.5" fill="#1c2633" opacity="${muted ? ".06" : ".1"}"/>
    <path d="M-${rx},-${h / 2} v${h} c0,${(ry * 1.15).toFixed(1)} ${rx * 2},${(ry * 1.15).toFixed(1)} ${rx * 2},0 v-${h}" fill="${body}" stroke="${stroke}" stroke-width="1.1"/>
    ${bands}
    <ellipse cx="0" cy="-${h / 2}" rx="${rx}" ry="${ry}" fill="${top}" stroke="${stroke}" stroke-width="1.1"/>
    ${badge}
  </g>`;
}

function saveFileCard(cx, y, { active = false } = {}) {
  const w = active ? 66 : 58;
  const h = active ? 28 : 26;
  const x = cx - w / 2;
  const stroke = active ? "#334753" : "#8b98a4";
  const line = active ? "#758796" : "#b2bdc7";
  const box = active
    ? matteBox(x, y, w, h, { r: 7, fill: "#ffffff", stroke: "#4f6574", depth: "#cfd8e0", sw: 1.25 })
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#f5f7f9" stroke="#cbd4dc" stroke-width="1"/>`;
  const badge = active ? `
    <g transform="translate(${x + w - 1} ${y + 1})">
      <circle r="6" fill="#334753" stroke="#ffffff" stroke-width="1.3"/>
      <path d="M-2.2,0 L-0.6,1.8 L2.6,-1.9" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
    </g>` : "";
  return `${box}
    <g transform="translate(${x + 15} ${y + h / 2})">
      <path d="M-4.5,-6 H1.5 L4.5,-3 V6 H-4.5 Z" fill="#ffffff" stroke="${stroke}" stroke-width="1.15" stroke-linejoin="round"/>
      <path d="M1.5,-6 V-3 H4.5" fill="none" stroke="${stroke}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M-2.2,0.4 H2.2 M-2.2,3 H1.1" stroke="${line}" stroke-width="1" stroke-linecap="round"/>
    </g>
    <text class="${active ? "sw-mini" : "sw-mini is-muted"}" x="${x + 27}" y="${y + h / 2 + 4}">저장</text>
    ${badge}`;
}

function batchSaveFigureHtml() {
  const evs = [
    { name: "사료",  x: 170, w: 46, t0: 0.06, t1: 0.22 },
    { name: "물",    x: 274, w: 38, t0: 0.14, t1: 0.30 },
    { name: "호감도", x: 378, w: 58, t0: 0.22, t1: 0.38 }
  ];
  return `<figure class="sw-fig" data-fig="batch" aria-label="같은 시간 동안 사료·물·호감도가 바뀔 때 매번 저장하면 3번 저장되지만 1초 병합 저장은 1초 동안 모아 1번만 저장하는 대조">
    <svg class="sw-svg" viewBox="0 0 680 238" aria-hidden="true" focusable="false">
      <!-- 상단 행: 매번 저장 -->
      <text class="sw-row-lbl is-muted" x="28" y="62">매번 저장</text>
      <line x1="112" y1="50" x2="538" y2="50" stroke="#d5dde4" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M534,46.5 L540,50 L534,53.5" fill="none" stroke="#b6c1cc" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      ${evs.map(item => `
        <rect x="${item.x - item.w / 2}" y="18" width="${item.w}" height="22" rx="11" fill="#ffffff" stroke="#d2dae1" stroke-width="1"/>
        <text class="sw-chip-t is-muted" x="${item.x}" y="33" text-anchor="middle">${item.name}</text>
        <circle cx="${item.x}" cy="50" r="3.6" fill="#8b98a4" stroke="#ffffff" stroke-width="1.4"/>
        <g class="sw-reveal" data-reveal="${item.t0},${item.t1}" data-dy="5">
          <line x1="${item.x}" y1="54" x2="${item.x}" y2="70" stroke="#aeb9c4" stroke-width="1.35" stroke-linecap="round"/>
          <path d="M${item.x - 3.3},66.8 L${item.x},71.2 L${item.x + 3.3},66.8" fill="none" stroke="#9aa6b2" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
          ${saveFileCard(item.x, 74, { active: false })}
        </g>
      `).join("")}
      <g class="sw-reveal" data-reveal="0.30,0.46" data-dy="4">
        <rect x="566" y="46" width="86" height="26" rx="13" fill="#eef2f5" stroke="#cbd4dc" stroke-width="1"/>
        <text class="sw-count is-muted" x="609" y="63" text-anchor="middle">3번 저장</text>
      </g>

      <!-- 행 구분선 -->
      <line x1="28" y1="114" x2="652" y2="114" stroke="#e3e9ee" stroke-width="1"/>

      <!-- 하단 행: 1초 병합 -->
      <text class="sw-row-lbl" x="28" y="172">1초 병합</text>

      <!-- 2단계: 1초 동안 모으는 구간 -->
      <g class="sw-reveal" data-reveal="0.34,0.54">
        <rect x="136" y="126" width="284" height="58" rx="9" fill="#fdf7f2" stroke="#e6c3a6" stroke-width="1"/>
      </g>

      <!-- 공유 시간축 -->
      <line x1="112" y1="160" x2="538" y2="160" stroke="#d5dde4" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M534,156.5 L540,160 L534,163.5" fill="none" stroke="#b6c1cc" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- 2단계: 3건이 합쳐져 1초 뒤로 흐르는 병합선 -->
      <path class="sw-draw" data-draw="0.40,0.74" pathLength="1" d="M170,164 V170 Q170,176 176,176 H474 Q482,176 482,184 V190" fill="none" stroke="#b8723c" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="sw-draw" data-draw="0.48,0.58" pathLength="1" d="M274,164 V176" fill="none" stroke="#b8723c" stroke-width="1.85" stroke-linecap="round"/>
      <path class="sw-draw" data-draw="0.56,0.66" pathLength="1" d="M378,164 V176" fill="none" stroke="#b8723c" stroke-width="1.85" stroke-linecap="round"/>
      <path class="sw-reveal" data-reveal="0.70,0.80" d="M478,186.5 L482,191.5 L486,186.5" fill="none" stroke="#b8723c" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>

      ${evs.map(item => `
        <rect x="${item.x - item.w / 2}" y="132" width="${item.w}" height="22" rx="11" fill="#ffffff" stroke="#d8cfc6" stroke-width="1"/>
        <text class="sw-chip-t" x="${item.x}" y="147" text-anchor="middle">${item.name}</text>
        <circle cx="${item.x}" cy="160" r="3.8" fill="#c78149" stroke="#ffffff" stroke-width="1.4"/>
      `).join("")}

      <!-- 3단계: 1초 뒤 시점 눈금 · 단일 저장 카드 · 1번 저장 배지 -->
      <g class="sw-reveal" data-reveal="0.64,0.80" data-dy="4">
        <line x1="482" y1="154" x2="482" y2="166" stroke="#b8723c" stroke-width="1.6" stroke-linecap="round"/>
        <text class="sw-bundle-tag" x="482" y="147" text-anchor="middle">1초 뒤</text>
      </g>
      <g class="sw-reveal" data-reveal="0.70,0.88" data-dy="6">
        ${saveFileCard(482, 194, { active: true })}
      </g>
      <g class="sw-reveal" data-reveal="0.76,0.92" data-dy="4">
        <rect x="566" y="160" width="86" height="26" rx="13" fill="#fdf5ee" stroke="#d69e72" stroke-width="1"/>
        <text class="sw-count is-accent" x="609" y="177" text-anchor="middle">1번 저장</text>
      </g>
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   3B) 오프라인 경과 정산: 8시간 브리지 드로우 → 06:00 카드 → 사료·물 게이지 실시간 차감
   ─────────────────────────────────────────────────────────────────────────── */
function offlineFigureHtml() {
  return `<figure class="sw-fig" data-fig="offline" aria-label="22시에 가득 차 있던 사료와 물 게이지가 8시간 뒤 06시 재실행 시 비운 시간만큼 줄어든 상태 비교">
    <svg class="sw-svg" viewBox="0 0 680 150" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="sw3b-hatch-a" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#f7e8db"/>
          <line x1="0" y1="0" x2="0" y2="6" stroke="#d69e72" stroke-opacity=".55" stroke-width="1.6"/>
        </pattern>
        <pattern id="sw3b-hatch-w" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#e8eef3"/>
          <line x1="0" y1="0" x2="0" y2="6" stroke="#8aa0b1" stroke-opacity=".55" stroke-width="1.6"/>
        </pattern>
        <clipPath id="sw3b-food-clip">
          <rect x="476" y="68" width="140" height="14" rx="7"/>
        </clipPath>
        <clipPath id="sw3b-water-clip">
          <rect x="476" y="98" width="134" height="14" rx="7"/>
        </clipPath>
      </defs>

      <!-- 기준: 왼쪽 카드 22:00 종료 -->
      ${matteBox(34, 22, 222, 104, { r: 9, fill: "#ffffff", stroke: "#cbd4dc", depth: "#d6dfe6" })}
      <path d="M55,40.5 a5.5,5.5 0 1 0 6,7.2 a4.8,4.8 0 0 1 -6,-7.2 Z" fill="#5e6d7b"/>
      <text class="sw-time-h" x="68" y="48">22:00 종료</text>

      <text class="sw-bar-lbl" x="50" y="79">사료</text>
      <rect x="86" y="68" width="152" height="14" rx="7" fill="#edf1f4"/>
      <rect x="86" y="68" width="140" height="14" rx="7" fill="#c78149"/>
      <path d="M124,68 v14 M162,68 v14 M200,68 v14" stroke="#ffffff" stroke-opacity=".28" stroke-width="1"/>

      <text class="sw-bar-lbl" x="50" y="109">물</text>
      <rect x="86" y="98" width="152" height="14" rx="7" fill="#edf1f4"/>
      <rect x="86" y="98" width="134" height="14" rx="7" fill="#526d7f"/>
      <path d="M124,98 v14 M162,98 v14 M200,98 v14" stroke="#ffffff" stroke-opacity=".28" stroke-width="1"/>

      <!-- 1단계: 중앙 8시간 경과 브리지 드로우 -->
      <path class="sw-draw" data-draw="0.08,0.40" pathLength="1" d="M264,75 H412" fill="none" stroke="#9aa7b2" stroke-width="1.6" stroke-linecap="round"/>
      <g class="sw-reveal" data-reveal="0.22,0.44">
        <path d="M294,71 v8 M340,71 v8 M386,71 v8" stroke="#c3cdd6" stroke-width="1.1"/>
        <path d="M407,70.5 L413,75 L407,79.5" fill="none" stroke="#8593a0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="sw-reveal" data-reveal="0.16,0.38" data-dy="5">
        <rect x="303" y="43" width="74" height="22" rx="11" fill="#ffffff" stroke="#cdd6de" stroke-width="1"/>
        <text class="sw-gap-lbl" x="340" y="58" text-anchor="middle">8시간 경과</text>
      </g>

      <!-- 2~3단계: 오른쪽 06:00 재실행 카드 + 사료·물 게이지 실시간 차감 -->
      <g class="sw-reveal" data-reveal="0.30,0.52" data-dy="6">
        ${matteBox(424, 22, 222, 104, { r: 9, fill: "#ffffff", stroke: "#b8c7d3", depth: "#cad7e0" })}
        <g transform="translate(445 43.5)" stroke="#c78149" stroke-width="1.2" stroke-linecap="round">
          <circle r="3.4" fill="#d99a64" stroke="none"/>
          <path d="M0,-6.2 v1.3 M0,4.9 v1.3 M-6.2,0 h1.3 M4.9,0 h1.3 M-4.3,-4.3 l.9,.9 M3.4,3.4 l.9,.9 M4.3,-4.3 l-.9,.9 M-3.4,3.4 l-.9,.9"/>
        </g>
        <text class="sw-time-h is-strong" x="458" y="48">06:00 재실행</text>

        <text class="sw-bar-lbl" x="440" y="79">사료</text>
        <rect x="476" y="68" width="152" height="14" rx="7" fill="#edf1f4"/>
        <rect x="476" y="68" width="140" height="14" rx="7" fill="url(#sw3b-hatch-a)"/>
        <rect data-drain="food" clip-path="url(#sw3b-food-clip)" x="476" y="68" width="98" height="14" fill="#c78149"/>
        <path d="M514,68 v14 M552,68 v14" stroke="#ffffff" stroke-opacity=".28" stroke-width="1"/>
        <line data-cut="food" x1="574" y1="66" x2="574" y2="84" stroke="#844923" stroke-width="1.25"/>

        <text class="sw-bar-lbl" x="440" y="109">물</text>
        <rect x="476" y="98" width="152" height="14" rx="7" fill="#edf1f4"/>
        <rect x="476" y="98" width="134" height="14" rx="7" fill="url(#sw3b-hatch-w)"/>
        <rect data-drain="water" clip-path="url(#sw3b-water-clip)" x="476" y="98" width="76" height="14" fill="#526d7f"/>
        <path d="M514,98 v14" stroke="#ffffff" stroke-opacity=".28" stroke-width="1"/>
        <line data-cut="water" x1="552" y1="96" x2="552" y2="114" stroke="#334753" stroke-width="1.25"/>
      </g>
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   4) 광고 보상 보장: 선저장·대기 큐 유지 → 강제 종료(×) → 재실행·지급 복구 경로
   ─────────────────────────────────────────────────────────────────────────── */
function rewardFigureHtml() {
  const pSave = "M248,55 V130 Q248,138 256,138 H286";
  const pRecover = "M474,138 H572 Q580,138 580,130 V77";
  return `<figure class="sw-fig" data-fig="reward" aria-label="광고 완료 뒤 보상을 로컬 저장소에 먼저 기록해 앱이 강제 종료되어도 대기 큐로 우회해 재실행 시 안전하게 지급하는 2단 흐름">
    <svg class="sw-svg" viewBox="0 0 680 188" aria-hidden="true" focusable="false">
      <!-- 기준: 레인 라벨·구분선·광고 완료 노드 -->
      <text class="sw-row-lbl is-muted" x="28" y="59">앱 실행</text>
      <line x1="28" y1="96" x2="652" y2="96" stroke="#e3e9ee" stroke-width="1"/>
      <text class="sw-row-lbl" x="28" y="142">로컬 저장</text>

      ${matteBox(112, 38, 98, 34, { r: 8, fill: "#ffffff", stroke: "#c3cdd6", depth: "#d6dfe6", sw: 1.15 })}
      <g transform="translate(130 55)">
        <circle r="7.5" fill="#eef2f5" stroke="#c8d2da" stroke-width="1"/>
        <polygon points="-1.8,-3.1 -1.8,3.1 3.4,0" fill="#334753"/>
      </g>
      <text class="sw-node-t" x="145" y="59.5">광고 완료</text>

      <!-- 1단계: 지급 전 로컬 선저장 경로 + 대기 큐 유지 카드 -->
      <path class="sw-draw" data-draw="0.06,0.16" pathLength="1" d="M210,55 H248" fill="none" stroke="#6c7b88" stroke-width="1.65"/>
      <path class="sw-draw" data-draw="0.14,0.36" pathLength="1" d="${pSave}" fill="none" stroke="#b8723c" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="sw-reveal" data-reveal="0.14,0.28">
        <circle cx="248" cy="55" r="3.4" fill="#844923" stroke="#ffffff" stroke-width="1.25"/>
        <text class="sw-bundle-tag" x="236" y="118" text-anchor="end">선저장</text>
      </g>
      <path class="sw-reveal" data-reveal="0.32,0.40" d="M281,134 L287,138 L281,142" fill="none" stroke="#b8723c" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="sw-reveal" data-reveal="0.28,0.46" data-dy="6">
        ${matteBox(290, 114, 184, 48, { r: 9, fill: "#fdf7f2", stroke: "#d69e72", depth: "#ebd0b8", sw: 1.2 })}
        ${diskSvg(319, 139, { small: true, strong: true })}
        <rect x="346" y="125" width="112" height="26" rx="13" fill="#ffffff" stroke="#d5dce3" stroke-width="1"/>
        <g transform="translate(362 138)">
          <path d="M0,3.6 L-3.4,0.2 A2.2,2.2 0 0 1 0,-2.4 A2.2,2.2 0 0 1 3.4,0.2 Z" fill="#c78149"/>
        </g>
        <text class="sw-chip-t" x="373" y="142">대기 큐 유지</text>
      </g>

      <!-- 2단계: 앱 강제 종료 (상단 실행 흐름 단절) -->
      <g class="sw-reveal" data-reveal="0.40,0.58">
        <line x1="254" y1="55" x2="364" y2="55" stroke="#c3cdd6" stroke-width="1.5" stroke-dasharray="4 3.5"/>
        <line x1="400" y1="55" x2="512" y2="55" stroke="#c3cdd6" stroke-width="1.5" stroke-dasharray="4 3.5"/>
      </g>
      <g class="sw-reveal" data-reveal="0.46,0.62" data-dy="5">
        <text class="sw-stage-lbl is-warn" x="382" y="34" text-anchor="middle">강제 종료</text>
        <g transform="translate(382 55)">
          <circle r="10" fill="#ffffff" stroke="#9c4b43" stroke-width="1.45"/>
          <path d="M-3.4,-3.4 L3.4,3.4 M3.4,-3.4 L-3.4,3.4" stroke="#9c4b43" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </g>

      <!-- 3단계: 대기 큐 → 재실행·지급 복구 경로 + 최종 완료 노드 -->
      <path class="sw-draw" data-draw="0.58,0.84" pathLength="1" d="${pRecover}" fill="none" stroke="#b8723c" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="sw-reveal" data-reveal="0.80,0.88" d="M576,81 L580,75 L584,81" fill="none" stroke="#b8723c" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="sw-reveal" data-reveal="0.74,0.92" data-dy="6">
        ${matteBox(518, 38, 124, 34, { r: 8, fill: "#ffffff", stroke: "#4f6574", depth: "#cfd8e0", sw: 1.25 })}
        <g transform="translate(536 55)">
          <circle r="7.5" fill="#334753"/>
          <path d="M-2.8,0 L-0.7,2.1 L3.1,-2.2" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <text class="sw-node-t" x="551" y="59.5">재실행 · 지급</text>
      </g>
    </svg>
  </figure>`;
}

const figures = {
  palette: paletteFigureHtml,
  ai:      aiFigureHtml,
  batch:   batchSaveFigureHtml,
  offline: offlineFigureHtml,
  reward:  rewardFigureHtml
};

export function figureHtml(kind) {
  const draw = figures[kind];
  return draw ? draw() : "";
}

// 지정된 도판 요소에 진행률 p(0~1)를 즉시 반영 (스크롤 연동 · 움직임 줄이기 시 1 고정)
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
        const dy = Number(el.dataset.dy || 0);
        return { el, a, b, dy };
      }),
      foodBar: fig.querySelector('[data-drain="food"]'),
      foodCut: fig.querySelector('[data-cut="food"]'),
      waterBar: fig.querySelector('[data-drain="water"]'),
      waterCut: fig.querySelector('[data-cut="water"]')
    };
  }

  const { draws, reveals, foodBar, foodCut, waterBar, waterCut } = fig._cache;

  for (const d of draws) {
    const t = easeOut(seg(p, d.a, d.b));
    d.el.style.strokeDashoffset = (1 - t).toFixed(4);
    d.el.style.opacity = t > .005 ? "1" : "0";
  }

  for (const r of reveals) {
    const t = easeOut(seg(p, r.a, r.b));
    r.el.style.opacity = t.toFixed(4);
    if (r.dy) r.el.style.transform = `translateY(${((1 - t) * r.dy).toFixed(2)}px)`;
  }

  // 오프라인 정산 게이지: 스크롤에 따라 22:00 만충(140/134) → 06:00 정산(98/76)으로 실시간 차감
  if (foodBar && foodCut && waterBar && waterCut) {
    const dt = easeInOut(seg(p, .46, .88));
    const fw = 140 - 42 * dt;
    const ww = 134 - 58 * dt;
    const fx = 476 + fw;
    const wx = 476 + ww;
    foodBar.setAttribute("width", fw.toFixed(1));
    foodCut.setAttribute("x1", fx.toFixed(1));
    foodCut.setAttribute("x2", fx.toFixed(1));
    foodCut.style.opacity = dt > .04 ? "1" : "0";
    waterBar.setAttribute("width", ww.toFixed(1));
    waterCut.setAttribute("x1", wx.toFixed(1));
    waterCut.setAttribute("x2", wx.toFixed(1));
    waterCut.style.opacity = dt > .04 ? "1" : "0";
  }
}

export function mountFigures(host) {
  const figs = [...host.querySelectorAll(".sw-fig[data-fig]")];
  figs.forEach(f => applyFigureProgress(f, 1));
  return () => {};
}
