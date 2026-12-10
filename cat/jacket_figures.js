// 핵심 구현 6개 도식: 전체 구성과 결을 맞춘 플로팅 글래스 세라믹 카드·은은한 테라코타/슬레이트 선

function glassDefs(id, extra = "") {
  return `<defs>
    <filter id="${id}-card" x="-16%" y="-18%" width="132%" height="148%">
      <feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#182635" flood-opacity="0.068"/>
      <feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#182635" flood-opacity="0.035"/>
    </filter>
    <filter id="${id}-chip" x="-18%" y="-24%" width="136%" height="162%">
      <feDropShadow dx="0" dy="2.5" stdDeviation="3.2" flood-color="#182635" flood-opacity="0.065"/>
    </filter>
    ${extra}
  </defs>`;
}

function glassBox(filterId, x, y, w, h, {
  r = 10,
  fill = "#ffffff",
  stroke = "rgba(34, 52, 68, .08)",
  sw = .9
} = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" filter="url(#${filterId})"/>`;
}

function lockGlyph(cx, cy, color) {
  return `<g transform="translate(${cx} ${cy})">
    <rect x="-4.5" y="-1" width="9" height="7" rx="1.6" fill="${color}"/>
    <path d="M-2.6,-1 V-3.3 A2.6,2.6 0 0 1 2.6,-3.3 V-1" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round"/>
  </g>`;
}

function rampSvg(cx, y, colors) {
  const start = cx - 34.5;
  return colors.map((c, i) => `<rect x="${start + i * 18}" y="${y}" width="15" height="10" rx="2.5" fill="${c}" stroke="#1c2633" stroke-opacity=".09" stroke-width=".7"/>`).join("");
}

function paddedCatTileSvg(filterId, x, { y = 34, frame, label, strong = false, fill = "#ffffff", stroke = "rgba(34, 52, 68, .08)", sw = .9, ramp }) {
  const cx = x + 55;
  return `${glassBox(filterId, x, y, 110, 166, { r: 11, fill, stroke, sw })}
    <ellipse cx="${cx - 2.5}" cy="${y + 109}" rx="19.5" ry="3.5" fill="#1c2633" opacity=".09"/>
    <svg x="${cx - 42}" y="${y + 14}" width="84" height="96" viewBox="${frame * 48 + 3} 0 42 48" overflow="hidden">
      <image class="sw-px" href="cat/art/coat_samples_padded.png" width="192" height="48"/>
    </svg>
    ${rampSvg(cx, y + 120, ramp)}
    <text class="sw-unit-t${strong ? " is-strong" : ""}" x="${cx}" y="${y + 152}" text-anchor="middle">${label}</text>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   1) 외형 파이프라인 통합 도식: 원본 → 공유 2D LUT(정점 색 행 선택) → 검정·치즈 분기 + 의상 동기화 → SpriteAtlas
   ─────────────────────────────────────────────────────────────────────────── */
function deepPaletteFigureHtml() {
  const f = "swp-card";
  return `<figure class="sw-fig" data-fig="palette" aria-label="회색 명암 원본 1장과 공유 2D 팔레트 LUT를 정점 색 행 인덱스로 치환해 검정·치즈 품종으로 분기하고 의상 레이어 동기화와 SpriteAtlas로 단일 머티리얼 배칭을 유지하는 파이프라인">
    <svg class="sw-svg" viewBox="0 0 680 340" aria-hidden="true" focusable="false">
      ${glassDefs("swp")}

      <!-- 상단 기준: 회색 명암 원본 타일 -->
      <g class="sw-base">
        ${paddedCatTileSvg(f, 58, {
          y: 34, frame: 0, label: "원본",
          ramp: ["#2e363f", "#646f7a", "#a0aab4", "#e4e8ec"]
        })}
      </g>

      <!-- 1단계: 원본 → 밝은 플로팅 글래스 공유 2D LUT 카드 (행 0: 치즈, 행 1: 검정) -->
      <path class="sw-draw" data-draw="0.04,0.20" pathLength="1" d="M168,117 H210" fill="none" stroke="rgba(124, 142, 158, .54)" stroke-width="1.25" stroke-linecap="round"/>
      <g class="sw-reveal" data-reveal="0.10,0.28" data-dy="5">
        ${glassBox("swp-chip", 212, 91, 96, 52, { r: 10, fill: "#ffffff", stroke: "rgba(34, 52, 68, .11)", sw: .95 })}
        <text x="221" y="110.5" fill="#9a5931" font-size="8.5" font-weight="700">행 0</text>
        <text x="221" y="130.5" fill="#526678" font-size="8.5" font-weight="650">행 1</text>
        <g transform="translate(245 102)">
          <rect x="0" y="0" width="13.5" height="9" rx="1.5" fill="#8b5c34"/>
          <rect x="13.5" y="0" width="13.5" height="9" fill="#c68746"/>
          <rect x="27" y="0" width="13.5" height="9" fill="#e6b16a"/>
          <rect x="40.5" y="0" width="13.5" height="9" rx="1.5" fill="#f7deb0"/>
          <rect x="0" y="20" width="13.5" height="9" rx="1.5" fill="#222831"/>
          <rect x="13.5" y="20" width="13.5" height="9" fill="#3e4756"/>
          <rect x="27" y="20" width="13.5" height="9" fill="#6c7788"/>
          <rect x="40.5" y="20" width="13.5" height="9" rx="1.5" fill="#d2d8e0"/>
        </g>
        <text class="sw-mini" x="260" y="160" text-anchor="middle">공유 2D LUT</text>
        <text class="sw-slot-s is-muted" x="260" y="174" text-anchor="middle" style="font-size:10px">정점 색 → 행 선택</text>
      </g>

      <!-- 2단계: 교차 없이 LUT 행 1 → 검정(직선), 행 0 → 치즈(상단 아치) 직접 연결 -->
      <path class="sw-draw" data-draw="0.22,0.44" pathLength="1" d="M308,126 H361" fill="none" stroke="rgba(124, 142, 158, .54)" stroke-width="1.25" stroke-linecap="round"/>
      <path class="sw-draw" data-draw="0.26,0.50" pathLength="1" d="M308,106 H330 Q336,106 336,100 V20 Q336,14 342,14 H553 Q559,14 559,20 V29" fill="none" stroke="rgba(184, 102, 55, .50)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="sw-reveal" data-reveal="0.40,0.50" d="M357,122.8 L362,126 L357,129.2" fill="none" stroke="rgba(124, 142, 158, .58)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="sw-reveal" data-reveal="0.46,0.56" d="M555.8,25.5 L559,30.5 L562.2,25.5" fill="none" stroke="rgba(184, 102, 55, .54)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>

      <g class="sw-reveal" data-reveal="0.34,0.56" data-dy="9">
        ${paddedCatTileSvg(f, 366, {
          y: 34, frame: 3, label: "검정", strong: true,
          fill: "#ffffff", stroke: "rgba(34, 52, 68, .09)",
          ramp: ["#222831", "#3e4756", "#6c7788", "#d2d8e0"]
        })}
      </g>
      <g class="sw-reveal" data-reveal="0.42,0.64" data-dy="9">
        ${paddedCatTileSvg(f, 504, {
          y: 34, frame: 1, label: "치즈", strong: true,
          fill: "#fffbf7", stroke: "rgba(184, 102, 55, .24)", sw: .95,
          ramp: ["#8b5c34", "#c68746", "#e6b16a", "#f7deb0"]
        })}
      </g>

      <!-- 상하 파이프라인 구분선 -->
      <line x1="54" y1="224" x2="626" y2="224" stroke="rgba(124, 142, 158, .18)" stroke-width="1"/>

      <!-- 3단계: 원본 → 의상 레이어 동기화 (normalizedTime 공유) -->
      <path class="sw-draw" data-draw="0.44,0.60" pathLength="1" d="M113,203 V240" fill="none" stroke="rgba(124, 142, 158, .50)" stroke-width="1.25" stroke-linecap="round"/>
      <path class="sw-reveal" data-reveal="0.56,0.64" d="M109.8,236.5 L113,241.5 L116.2,236.5" fill="none" stroke="rgba(124, 142, 158, .54)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>

      <g class="sw-reveal" data-reveal="0.50,0.72" data-dy="6">
        ${glassBox(f, 58, 246, 252, 72, { r: 11 })}
        <text class="sw-slot-h" x="72" y="266">의상 레이어 동기화</text>
        <text class="sw-slot-s is-accent" x="296" y="266" text-anchor="end">normalizedTime</text>
        <line x1="86" y1="291" x2="282" y2="291" stroke="rgba(184, 102, 55, .28)" stroke-width="1.25"/>
        <rect x="72" y="279" width="64" height="24" rx="7" fill="#f1f5f8"/>
        <text class="sw-mini" x="104" y="295" text-anchor="middle">Idle</text>
        <rect x="152" y="279" width="64" height="24" rx="7" fill="#fdf1e7" stroke="rgba(184, 102, 55, .24)" stroke-width=".85"/>
        <text class="sw-mini is-accent" x="184" y="295" text-anchor="middle">Walk</text>
        <rect x="232" y="279" width="64" height="24" rx="7" fill="#f1f5f8"/>
        <text class="sw-mini" x="264" y="295" text-anchor="middle">Sit</text>
      </g>

      <!-- 4단계: 검정·치즈 + 의상 동기화 → SpriteAtlas 단일 머티리얼 배칭 -->
      <path class="sw-draw" data-draw="0.60,0.76" pathLength="1" d="M421,203 V240" fill="none" stroke="rgba(124, 142, 158, .50)" stroke-width="1.25" stroke-linecap="round"/>
      <path class="sw-draw" data-draw="0.62,0.78" pathLength="1" d="M559,203 V240" fill="none" stroke="rgba(184, 102, 55, .48)" stroke-width="1.35" stroke-linecap="round"/>
      <path class="sw-draw" data-draw="0.64,0.80" pathLength="1" d="M310,282 H360" fill="none" stroke="rgba(184, 102, 55, .48)" stroke-width="1.35" stroke-linecap="round"/>
      <path class="sw-reveal" data-reveal="0.72,0.82" d="M417.8,236.5 L421,241.5 L424.2,236.5" fill="none" stroke="rgba(124, 142, 158, .54)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="sw-reveal" data-reveal="0.74,0.84" d="M555.8,236.5 L559,241.5 L562.2,236.5" fill="none" stroke="rgba(184, 102, 55, .52)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="sw-reveal" data-reveal="0.76,0.86" d="M356,278.8 L361,282 L356,285.2" fill="none" stroke="rgba(184, 102, 55, .52)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>

      <g class="sw-reveal" data-reveal="0.68,0.92" data-dy="6">
        ${glassBox(f, 366, 246, 248, 72, { r: 11, fill: "#fdf6ef", stroke: "rgba(184, 102, 55, .24)", sw: .95 })}
        <text class="sw-slot-h" x="380" y="266">SpriteAtlas</text>
        <text class="sw-slot-s is-accent" x="600" y="266" text-anchor="end">단일 머티리얼 배칭</text>
        <rect x="378" y="274" width="224" height="34" rx="7" fill="#ffffff" stroke="rgba(184, 102, 55, .14)" stroke-width=".75"/>
        <path d="M452,279 V303 M512,279 V303 M554,279 V303" stroke="rgba(184, 102, 55, .20)" stroke-width=".9" stroke-dasharray="2.5 2.5"/>
        <svg x="386" y="276" width="28" height="30" viewBox="147 0 42 48" overflow="hidden">
          <image class="sw-px" href="cat/art/coat_samples_padded.png" width="192" height="48"/>
        </svg>
        <svg x="418" y="276" width="28" height="30" viewBox="51 0 42 48" overflow="hidden">
          <image class="sw-px" href="cat/art/coat_samples_padded.png" width="192" height="48"/>
        </svg>
        <image class="sw-px" href="cat/art/bowl.png" x="464" y="279" width="37" height="23"/>
        <image class="sw-px" href="cat/art/heart.png" x="524" y="283" width="19" height="16"/>
        <image class="sw-px" href="cat/art/medicine.png" x="572" y="277" width="12" height="28"/>
      </g>
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   2) 자율 행동 AI 통합 도식: 배고픔 낮음 → FSM 급식 선점 → 사료 그릇 1 점유 차단(×) → 사료 그릇 2 선잠금 → 예외·대기 처리
   ─────────────────────────────────────────────────────────────────────────── */
function deepAiFigureHtml() {
  const f = "swa-card";
  const blocked = "M292,129 H217 Q209,129 209,137 V201";
  const reserve = "M388,129 H463 Q471,129 471,137 V201";
  return `<figure class="sw-fig" data-fig="ai" aria-label="배고픔이 낮아지면 FSM이 긴급 허기 상태로 급식을 결정하고, 점유된 사료 그릇 1을 피해 비어 있는 사료 그릇 2를 선잠금하며 전부 점유·이탈 시 대기 및 잠금 회수로 대응하는 흐름">
    <svg class="sw-svg" viewBox="0 0 680 318" aria-hidden="true" focusable="false">
      ${glassDefs("swa", `
        <mask id="ai-probe-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="680" height="318">
          <path class="sw-draw" data-draw="0.42,0.58" pathLength="1" d="${blocked}" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        </mask>
        <mask id="ai-idle-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="680" height="318">
          <path class="sw-draw" data-draw="0.80,0.92" pathLength="1" d="M424,52 H458" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
        </mask>
      `)}

      <!-- 상단 기준: 고양이 상태 수치 -->
      ${glassBox(f, 50, 18, 168, 68, { r: 11 })}
      <text class="sw-slot-h" x="64" y="37">상태 수치</text>
      <text class="sw-mini is-accent sw-reveal" data-reveal="0.10,0.24" x="204" y="37" text-anchor="end">배고픔 낮음</text>

      <rect x="64" y="47" width="42" height="6" rx="3" fill="#f3e6dc"/>
      <rect data-ai-hunger x="64" y="47" width="14" height="6" rx="3" fill="#cb824b"/>
      <text class="sw-mini" x="85" y="74" text-anchor="middle" style="font-size:10.5px">배고픔</text>

      <rect x="113" y="47" width="42" height="6" rx="3" fill="#e9eff4"/>
      <rect x="113" y="47" width="30" height="6" rx="3" fill="#708597"/>
      <text class="sw-mini is-muted" x="134" y="74" text-anchor="middle" style="font-size:10.5px">피로</text>

      <rect x="162" y="47" width="42" height="6" rx="3" fill="#e9eff4"/>
      <rect x="162" y="47" width="34" height="6" rx="3" fill="#708597"/>
      <text class="sw-mini is-muted" x="183" y="74" text-anchor="middle" style="font-size:10.5px">호감도</text>

      <!-- 1단계: 상태 수치 → FSM 긴급 허기 선점 -->
      <path class="sw-draw" data-draw="0.12,0.28" pathLength="1" d="M218,52 H250" fill="none" stroke="rgba(184, 102, 55, .48)" stroke-width="1.35" stroke-linecap="round"/>
      <path class="sw-reveal" data-reveal="0.24,0.32" d="M246,48.8 L251,52 L246,55.2" fill="none" stroke="rgba(184, 102, 55, .52)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>

      <g class="sw-reveal" data-reveal="0.18,0.34" data-dy="5">
        ${glassBox(f, 256, 18, 168, 68, { r: 11, fill: "#fdf6ef", stroke: "rgba(184, 102, 55, .24)", sw: .95 })}
        <text class="sw-slot-h" x="340" y="43" text-anchor="middle" style="fill:#8c522c">FSM 상태 판단</text>
        <rect x="268" y="53" width="144" height="22" rx="11" fill="#ffffff"/>
        <text class="sw-bundle-tag" x="340" y="68" text-anchor="middle">긴급 허기 선점 · 급식 결정</text>
      </g>

      <!-- 2단계: FSM → 고양이 2 급식 후보 조회 -->
      <path class="sw-draw" data-draw="0.28,0.40" pathLength="1" d="M340,88 V108" fill="none" stroke="rgba(184, 102, 55, .48)" stroke-width="1.35" stroke-linecap="round"/>
      <path class="sw-reveal" data-reveal="0.36,0.44" d="M336.8,104.5 L340,109.5 L343.2,104.5" fill="none" stroke="rgba(184, 102, 55, .52)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>

      <g class="sw-reveal" data-reveal="0.30,0.44" data-dy="5">
        ${glassBox("swa-chip", 292, 112, 96, 34, { r: 10, fill: "#ffffff", stroke: "rgba(56, 78, 96, .18)", sw: 1 })}
        <text class="sw-node-t" x="340" y="133.5" text-anchor="middle">고양이 2</text>
      </g>

      <!-- 2.5단계: 급식 결정에 맞춰 열리는 사료 그릇 예약 테이블 (같은 목적 후보 2칸) -->
      <g class="sw-reveal" data-reveal="0.26,0.42" data-dy="6">
        <rect x="74" y="178" width="532" height="124" rx="14" fill="rgba(224, 233, 241, .44)"/>
        <text class="sw-slot-s is-muted" x="94" y="197" style="font-size:10.5px">사료 그릇 예약 테이블</text>

        <!-- 후보 1: 사료 그릇 1 (고양이 1 점유 중) -->
        ${glassBox(f, 92, 206, 234, 82, { r: 11, fill: "#fbfcfd", stroke: "rgba(34, 52, 68, .07)" })}
        <rect data-ai-occupied-ring x="92" y="206" width="234" height="82" rx="11" fill="none" stroke="rgba(176, 92, 82, .58)" stroke-width="1.35" opacity="0"/>
        <text class="sw-slot-h" x="108" y="226">사료 그릇 1</text>
        <text class="sw-slot-s is-dim" x="310" y="226" text-anchor="end">점유</text>
        <rect x="108" y="240" width="202" height="34" rx="8" fill="#edf2f6"/>
        ${lockGlyph(179, 257, "#6a7b8a")}
        <text class="sw-chip-t is-muted" x="191" y="261">고양이 1</text>

        <!-- 후보 2: 사료 그릇 2 (빈 자리 → 선잠금으로 교체) -->
        <g data-ai-empty-slot>
          <rect x="354" y="206" width="234" height="82" rx="11" fill="rgba(255, 255, 255, .66)" stroke="rgba(136, 154, 170, .34)" stroke-width=".95" stroke-dasharray="4 3"/>
          <text class="sw-slot-h is-muted" x="370" y="226">사료 그릇 2</text>
          <text class="sw-slot-s is-muted" x="572" y="226" text-anchor="end">빈 자리</text>
          <rect x="370" y="240" width="202" height="34" rx="8" fill="rgba(237, 242, 246, .62)"/>
          <text class="sw-slot-s is-muted" x="471" y="261" text-anchor="middle">비어 있음</text>
        </g>
      </g>

      <!-- 4단계: 사료 그릇 2 예약 확정 카드 -->
      <g class="sw-reveal" data-reveal="0.72,0.88" data-dy="4">
        ${glassBox(f, 354, 206, 234, 82, { r: 11, fill: "#fdf6ef", stroke: "rgba(184, 102, 55, .24)", sw: .95 })}
        <text class="sw-slot-h" x="370" y="226">사료 그릇 2</text>
        <circle cx="542" cy="222" r="5" fill="#b46a3c"/>
        <path d="M539.8,222 L541.4,223.6 L544.3,220.4" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
        <text class="sw-slot-s is-accent" x="572" y="226" text-anchor="end">예약</text>
        <rect x="370" y="240" width="202" height="34" rx="8" fill="#ffffff" stroke="rgba(184, 102, 55, .26)" stroke-width=".9" stroke-dasharray="3.5 3"/>
        ${lockGlyph(441, 257, "#9a5931")}
        <text class="sw-mini is-accent" x="453" y="261">고양이 2</text>
      </g>

      <!-- 3단계: 사료 그릇 1 점선 탐색 드로우 + × 차단 팝 -->
      <path d="${blocked}" fill="none" stroke="rgba(136, 154, 170, .52)" stroke-width="1.25" stroke-dasharray="4 3.5" stroke-linecap="round" stroke-linejoin="round" mask="url(#ai-probe-mask)"/>
      <g transform="translate(209 162)">
        <g data-ai-reject opacity="0">
          <circle r="9" fill="#ffffff" stroke="rgba(176, 92, 82, .62)" stroke-width="1.2" filter="url(#swa-chip)"/>
          <path d="M-3,-3 L3,3 M3,-3 L-3,3" stroke="#a65249" stroke-width="1.4" stroke-linecap="round"/>
        </g>
      </g>

      <!-- 4단계: 비어 있는 사료 그릇 2로 선잠금 경로 -->
      <path class="sw-draw" data-draw="0.60,0.78" pathLength="1" d="${reserve}" fill="none" stroke="rgba(184, 102, 55, .52)" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="sw-reveal" data-reveal="0.74,0.82" d="M467.5,196.5 L471,202 L474.5,196.5" fill="none" stroke="rgba(184, 102, 55, .56)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="sw-reveal" data-reveal="0.62,0.76">
        <text class="sw-bundle-tag" x="484" y="165">선잠금</text>
      </g>

      <!-- 5단계: 우측 예외·대기 처리 -->
      <line x1="424" y1="52" x2="456" y2="52" stroke="rgba(136, 154, 170, .48)" stroke-width="1.2" stroke-dasharray="3.5 3" mask="url(#ai-idle-mask)"/>
      <path class="sw-reveal" data-reveal="0.88,0.95" d="M452.5,48.8 L457,52 L452.5,55.2" fill="none" stroke="rgba(136, 154, 170, .52)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="sw-reveal" data-reveal="0.84,0.98" data-dy="4">
        <rect x="462" y="18" width="168" height="68" rx="11" fill="rgba(255, 255, 255, .64)" stroke="rgba(136, 154, 170, .34)" stroke-width=".95" stroke-dasharray="4 3"/>
        <text class="sw-slot-h is-muted" x="546" y="38" text-anchor="middle">예외 · 대기 처리</text>
        <text class="sw-slot-s is-muted" x="546" y="56" text-anchor="middle" style="font-size:10.5px">전부 점유 시 → 대기 전환</text>
        <text class="sw-slot-s is-muted" x="546" y="72" text-anchor="middle" style="font-size:10.5px">이동·이탈 시 → 잠금 회수</text>
      </g>
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   3A) 1초 병합 저장: 플로팅 글래스 카드·은은한 타임라인·부드러운 병합선
   ─────────────────────────────────────────────────────────────────────────── */
function saveFileCardGlass(filterId, cx, y, { active = false } = {}) {
  const w = active ? 68 : 60;
  const h = active ? 28 : 26;
  const x = cx - w / 2;
  const stroke = active ? "#3d5364" : "#95a3b0";
  const line = active ? "#8698a7" : "#bcc7d1";
  const box = active
    ? glassBox(filterId, x, y, w, h, { r: 8, fill: "#ffffff", stroke: "rgba(56, 78, 96, .18)", sw: .95 })
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="rgba(255, 255, 255, .74)" stroke="rgba(34, 52, 68, .08)" stroke-width=".85"/>`;
  const badge = active ? `
    <g transform="translate(${x + w - 1} ${y + 1})">
      <circle r="5.6" fill="#465c6e" stroke="#ffffff" stroke-width="1.2"/>
      <path d="M-2,0 L-0.5,1.6 L2.3,-1.7" fill="none" stroke="#ffffff" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    </g>` : "";
  return `${box}
    <g transform="translate(${x + 15} ${y + h / 2})">
      <path d="M-4.3,-5.6 H1.4 L4.3,-2.8 V5.6 H-4.3 Z" fill="#ffffff" stroke="${stroke}" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M1.4,-5.6 V-2.8 H4.3" fill="none" stroke="${stroke}" stroke-width=".95" stroke-linejoin="round"/>
      <path d="M-2,0.4 H2 M-2,2.8 H1" stroke="${line}" stroke-width=".95" stroke-linecap="round"/>
    </g>
    <text class="${active ? "sw-mini" : "sw-mini is-muted"}" x="${x + 27}" y="${y + h / 2 + 4}">저장</text>
    ${badge}`;
}

function deepBatchFigureHtml() {
  const evs = [
    { name: "사료",  x: 170, w: 46, t0: 0.06, t1: 0.22 },
    { name: "물",    x: 274, w: 38, t0: 0.14, t1: 0.30 },
    { name: "호감도", x: 378, w: 58, t0: 0.22, t1: 0.38 }
  ];
  return `<figure class="sw-fig" data-fig="batch" aria-label="사료·물·호감도 변경을 isDirty 플래그로 1초 동안 모아 1번만 저장하되, 입양·보상 지급 및 OnApplicationPause 백그라운드 전환 시에는 즉시 저장하는 흐름">
    <svg class="sw-svg" viewBox="0 0 680 274" aria-hidden="true" focusable="false">
      ${glassDefs("swb")}

      <!-- 상단 행: 매번 저장 -->
      <text class="sw-row-lbl is-muted" x="28" y="62">매번 저장</text>
      <line x1="112" y1="50" x2="538" y2="50" stroke="rgba(148, 163, 176, .42)" stroke-width="1.25" stroke-linecap="round"/>
      <path d="M534.5,46.8 L540,50 L534.5,53.2" fill="none" stroke="rgba(148, 163, 176, .52)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${evs.map(item => `
        <rect x="${item.x - item.w / 2}" y="18" width="${item.w}" height="22" rx="11" fill="#ffffff" stroke="rgba(34, 52, 68, .08)" stroke-width=".8"/>
        <text class="sw-chip-t is-muted" x="${item.x}" y="33" text-anchor="middle">${item.name}</text>
        <circle cx="${item.x}" cy="50" r="2.8" fill="rgba(124, 142, 158, .66)"/>
        <g class="sw-reveal" data-reveal="${item.t0},${item.t1}" data-dy="5">
          <line x1="${item.x}" y1="54" x2="${item.x}" y2="70" stroke="rgba(148, 163, 176, .54)" stroke-width="1.15" stroke-linecap="round"/>
          <path d="M${item.x - 3},67 L${item.x},71 L${item.x + 3},67" fill="none" stroke="rgba(148, 163, 176, .62)" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
          ${saveFileCardGlass("swb-chip", item.x, 74, { active: false })}
        </g>
      `).join("")}
      <g class="sw-reveal" data-reveal="0.30,0.46" data-dy="4">
        <rect x="566" y="46" width="86" height="26" rx="13" fill="rgba(226, 234, 241, .68)"/>
        <text class="sw-count is-muted" x="609" y="63" text-anchor="middle">3번 저장</text>
      </g>

      <!-- 행 구분선 -->
      <line x1="28" y1="114" x2="652" y2="114" stroke="rgba(124, 142, 158, .18)" stroke-width="1"/>

      <!-- 하단 행: 1초 병합 -->
      <text class="sw-row-lbl" x="28" y="172">1초 병합</text>

      <!-- 1초 동안 모으는 부드러운 틴트 영역 -->
      <g class="sw-reveal" data-reveal="0.34,0.54">
        <rect x="136" y="126" width="284" height="58" rx="12" fill="rgba(251, 238, 227, .64)" stroke="rgba(184, 102, 55, .18)" stroke-width=".85"/>
      </g>

      <!-- 공유 시간축 -->
      <line x1="112" y1="160" x2="538" y2="160" stroke="rgba(148, 163, 176, .42)" stroke-width="1.25" stroke-linecap="round"/>
      <path d="M534.5,156.8 L540,160 L534.5,163.2" fill="none" stroke="rgba(148, 163, 176, .52)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- 3건 병합선 -->
      <path class="sw-draw" data-draw="0.40,0.74" pathLength="1" d="M170,164 V170 Q170,176 176,176 H474 Q482,176 482,184 V190" fill="none" stroke="rgba(184, 102, 55, .52)" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="sw-draw" data-draw="0.48,0.58" pathLength="1" d="M274,164 V176" fill="none" stroke="rgba(184, 102, 55, .52)" stroke-width="1.45" stroke-linecap="round"/>
      <path class="sw-draw" data-draw="0.56,0.66" pathLength="1" d="M378,164 V176" fill="none" stroke="rgba(184, 102, 55, .52)" stroke-width="1.45" stroke-linecap="round"/>
      <path class="sw-reveal" data-reveal="0.70,0.80" d="M478.5,187 L482,191.5 L485.5,187" fill="none" stroke="rgba(184, 102, 55, .56)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>

      ${evs.map(item => `
        <rect x="${item.x - item.w / 2}" y="132" width="${item.w}" height="22" rx="11" fill="#ffffff" stroke="rgba(184, 102, 55, .14)" stroke-width=".75"/>
        <text class="sw-chip-t" x="${item.x}" y="147" text-anchor="middle">${item.name}</text>
        <circle cx="${item.x}" cy="160" r="2.9" fill="rgba(184, 102, 55, .72)"/>
      `).join("")}

      <!-- isDirty · 1초 뒤 눈금 · 단일 저장 카드 · 1번 저장 배지 -->
      <g class="sw-reveal" data-reveal="0.64,0.80" data-dy="4">
        <line x1="482" y1="154" x2="482" y2="166" stroke="rgba(184, 102, 55, .56)" stroke-width="1.35" stroke-linecap="round"/>
        <text class="sw-bundle-tag" x="482" y="146" text-anchor="middle">isDirty · 1초 뒤</text>
      </g>
      <g class="sw-reveal" data-reveal="0.70,0.88" data-dy="6">
        ${saveFileCardGlass("swb-chip", 482, 194, { active: true })}
      </g>
      <g class="sw-reveal" data-reveal="0.76,0.92" data-dy="4">
        <rect x="566" y="160" width="86" height="26" rx="13" fill="#fdf1e7" stroke="rgba(184, 102, 55, .24)" stroke-width=".85"/>
        <text class="sw-count is-accent" x="609" y="177" text-anchor="middle">1번 저장</text>
      </g>

      <!-- 예외: 입양·보상·백그라운드 전환 시 즉시 저장 -->
      <g class="sw-reveal" data-reveal="0.80,0.96" data-dy="4">
        <rect x="112" y="234" width="540" height="26" rx="8" fill="rgba(255, 255, 255, .74)" stroke="rgba(136, 154, 170, .32)" stroke-width=".9" stroke-dasharray="4 3"/>
        <rect x="120" y="239" width="82" height="16" rx="8" fill="#fdf1e7"/>
        <text class="sw-bundle-tag" x="161" y="250.5" text-anchor="middle" style="font-size:10px">즉시 저장 예외</text>
        <text class="sw-slot-s is-muted" x="212" y="250.5" style="font-size:10.5px">입양 · 보상 지급 · 백그라운드 전환(OnApplicationPause) 시 대기 없이 바로 기록</text>
      </g>
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   3B) 오프라인 경과 정산: 플로팅 글래스 카드 2장 + 은은한 경과 브리지 + 예외 방어 바
   ─────────────────────────────────────────────────────────────────────────── */
function deepOfflineFigureHtml() {
  return `<figure class="sw-fig" data-fig="offline" aria-label="22시에 가득 차 있던 사료와 물 게이지가 8시간 뒤 06시 재실행 시 비운 시간만큼 줄어든 상태 비교와 시간 역행 보류·하한 클램프 예외 처리">
    <svg class="sw-svg" viewBox="0 0 680 186" aria-hidden="true" focusable="false">
      ${glassDefs("swo", `
        <pattern id="sw3b-hatch-a" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#f9ece1"/>
          <line x1="0" y1="0" x2="0" y2="6" stroke="#d9a074" stroke-opacity=".48" stroke-width="1.5"/>
        </pattern>
        <pattern id="sw3b-hatch-w" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#eaf0f5"/>
          <line x1="0" y1="0" x2="0" y2="6" stroke="#8ea4b5" stroke-opacity=".46" stroke-width="1.5"/>
        </pattern>
        <clipPath id="sw3b-food-clip">
          <rect x="476" y="66" width="140" height="14" rx="7"/>
        </clipPath>
        <clipPath id="sw3b-water-clip">
          <rect x="476" y="96" width="134" height="14" rx="7"/>
        </clipPath>
      `)}

      <!-- 기준: 왼쪽 카드 22:00 종료 -->
      ${glassBox("swo-card", 34, 20, 222, 104, { r: 12 })}
      <path d="M55,38.5 a5.5,5.5 0 1 0 6,7.2 a4.8,4.8 0 0 1 -6,-7.2 Z" fill="#6a7b8a"/>
      <text class="sw-time-h" x="68" y="46">22:00 종료</text>

      <text class="sw-bar-lbl" x="50" y="77">사료</text>
      <rect x="86" y="66" width="152" height="14" rx="7" fill="#eef2f6"/>
      <rect x="86" y="66" width="140" height="14" rx="7" fill="#cb824b"/>
      <path d="M124,66 v14 M162,66 v14 M200,66 v14" stroke="#ffffff" stroke-opacity=".28" stroke-width="1"/>

      <text class="sw-bar-lbl" x="50" y="107">물</text>
      <rect x="86" y="96" width="152" height="14" rx="7" fill="#eef2f6"/>
      <rect x="86" y="96" width="134" height="14" rx="7" fill="#5b7588"/>
      <path d="M124,96 v14 M162,96 v14 M200,96 v14" stroke="#ffffff" stroke-opacity=".28" stroke-width="1"/>

      <!-- 1단계: 중앙 8시간 경과 브리지 -->
      <path class="sw-draw" data-draw="0.08,0.40" pathLength="1" d="M264,73 H412" fill="none" stroke="rgba(124, 142, 158, .50)" stroke-width="1.3" stroke-linecap="round"/>
      <g class="sw-reveal" data-reveal="0.22,0.44">
        <path d="M294,69.5 v7 M340,69.5 v7 M386,69.5 v7" stroke="rgba(148, 163, 176, .48)" stroke-width="1"/>
        <path d="M407.5,69.2 L413,73 L407.5,76.8" fill="none" stroke="rgba(124, 142, 158, .58)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="sw-reveal" data-reveal="0.16,0.38" data-dy="5">
        <rect x="303" y="41" width="74" height="22" rx="11" fill="#ffffff" stroke="rgba(34, 52, 68, .08)" stroke-width=".85" filter="url(#swo-chip)"/>
        <text class="sw-gap-lbl" x="340" y="56" text-anchor="middle">8시간 경과</text>
      </g>

      <!-- 2~3단계: 오른쪽 06:00 재실행 카드 -->
      <g class="sw-reveal" data-reveal="0.30,0.52" data-dy="6">
        ${glassBox("swo-card", 424, 20, 222, 104, { r: 12, stroke: "rgba(56, 78, 96, .12)" })}
        <g transform="translate(445 41.5)" stroke="#cb824b" stroke-width="1.15" stroke-linecap="round">
          <circle r="3.4" fill="#dd9e69" stroke="none"/>
          <path d="M0,-6.2 v1.3 M0,4.9 v1.3 M-6.2,0 h1.3 M4.9,0 h1.3 M-4.3,-4.3 l.9,.9 M3.4,3.4 l.9,.9 M4.3,-4.3 l-.9,.9 M-3.4,3.4 l-.9,.9"/>
        </g>
        <text class="sw-time-h is-strong" x="458" y="46">06:00 재실행</text>

        <text class="sw-bar-lbl" x="440" y="77">사료</text>
        <rect x="476" y="66" width="152" height="14" rx="7" fill="#eef2f6"/>
        <rect x="476" y="66" width="140" height="14" rx="7" fill="url(#sw3b-hatch-a)"/>
        <rect data-drain="food" clip-path="url(#sw3b-food-clip)" x="476" y="66" width="98" height="14" fill="#cb824b"/>
        <path d="M514,66 v14 M552,66 v14" stroke="#ffffff" stroke-opacity=".28" stroke-width="1"/>
        <line data-cut="food" x1="574" y1="64" x2="574" y2="82" stroke="rgba(132, 73, 35, .72)" stroke-width="1.15"/>

        <text class="sw-bar-lbl" x="440" y="107">물</text>
        <rect x="476" y="96" width="152" height="14" rx="7" fill="#eef2f6"/>
        <rect x="476" y="96" width="134" height="14" rx="7" fill="url(#sw3b-hatch-w)"/>
        <rect data-drain="water" clip-path="url(#sw3b-water-clip)" x="476" y="96" width="76" height="14" fill="#5b7588"/>
        <path d="M514,96 v14" stroke="#ffffff" stroke-opacity=".28" stroke-width="1"/>
        <line data-cut="water" x1="552" y1="94" x2="552" y2="112" stroke="rgba(51, 71, 83, .72)" stroke-width="1.15"/>
      </g>

      <!-- 4단계: 시간 역행 보류 · 하한 클램프 예외 방어 -->
      <g class="sw-reveal" data-reveal="0.72,0.94" data-dy="4">
        <rect x="34" y="140" width="298" height="30" rx="9" fill="rgba(255, 255, 255, .72)" stroke="rgba(136, 154, 170, .32)" stroke-width=".9" stroke-dasharray="4 3"/>
        <text class="sw-slot-s is-muted" x="48" y="159" style="font-size:10.5px">기기 시각 역행(&lt; 0h)</text>
        <text class="sw-mini is-accent" x="318" y="159" text-anchor="end" style="font-size:10.5px">→ 정산 보류</text>

        <rect x="348" y="140" width="298" height="30" rx="9" fill="rgba(255, 255, 255, .72)" stroke="rgba(136, 154, 170, .32)" stroke-width=".9" stroke-dasharray="4 3"/>
        <text class="sw-slot-s is-muted" x="362" y="159" style="font-size:10.5px">장기 미접속 누적</text>
        <text class="sw-mini" x="632" y="159" text-anchor="end" style="font-size:10.5px">→ 하한 클램프(음수 방지)</text>
      </g>
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   4A) 광고 보상 보장: 선저장·대기 큐 유지 → 강제 종료(×) → 재실행·지급 복구 경로
   ─────────────────────────────────────────────────────────────────────────── */
function diskSvgGlass(cx, cy) {
  const rx = 12.5, ry = 4.5, h = 15;
  return `<g transform="translate(${cx} ${cy})">
    <ellipse cx="0" cy="${h / 2 + 4}" rx="${rx}" ry="3.2" fill="#1c2633" opacity=".08"/>
    <path d="M-${rx},-${h / 2} v${h} c0,${(ry * 1.15).toFixed(1)} ${rx * 2},${(ry * 1.15).toFixed(1)} ${rx * 2},0 v-${h}" fill="#5c7689" stroke="rgba(34, 52, 68, .20)" stroke-width=".9"/>
    <ellipse cx="0" cy="-${h / 2}" rx="${rx}" ry="${ry}" fill="#e9f1f6" stroke="rgba(34, 52, 68, .20)" stroke-width=".9"/>
  </g>`;
}

function deepRewardFigureHtml() {
  const f = "swr-card";
  const pSave = "M248,55 V130 Q248,138 256,138 H286";
  const pRecover = "M474,138 H572 Q580,138 580,130 V77";
  return `<figure class="sw-fig" data-fig="reward" aria-label="광고 완료 뒤 보상을 로컬 저장소에 먼저 기록해 앱이 강제 종료되어도 대기 큐로 우회해 재실행 시 안전하게 지급하는 2단 흐름">
    <svg class="sw-svg" viewBox="0 0 680 188" aria-hidden="true" focusable="false">
      ${glassDefs("swr")}

      <text class="sw-row-lbl is-muted" x="28" y="59">앱 실행</text>
      <line x1="28" y1="96" x2="652" y2="96" stroke="rgba(124, 142, 158, .18)" stroke-width="1"/>
      <text class="sw-row-lbl" x="28" y="142">로컬 저장</text>

      ${glassBox(f, 112, 38, 98, 34, { r: 10 })}
      <g transform="translate(130 55)">
        <circle r="7.5" fill="#edf2f6"/>
        <polygon points="-1.8,-3.1 -1.8,3.1 3.4,0" fill="#465c6e"/>
      </g>
      <text class="sw-node-t" x="145" y="59.5">광고 완료</text>

      <!-- 1단계: 지급 전 로컬 선저장 경로 + 대기 큐 유지 카드 -->
      <path class="sw-draw" data-draw="0.06,0.16" pathLength="1" d="M210,55 H248" fill="none" stroke="rgba(124, 142, 158, .54)" stroke-width="1.3"/>
      <path class="sw-draw" data-draw="0.14,0.36" pathLength="1" d="${pSave}" fill="none" stroke="rgba(184, 102, 55, .52)" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="sw-reveal" data-reveal="0.14,0.28">
        <circle cx="248" cy="55" r="2.8" fill="rgba(184, 102, 55, .74)"/>
        <text class="sw-bundle-tag" x="236" y="118" text-anchor="end">선저장</text>
      </g>
      <path class="sw-reveal" data-reveal="0.32,0.40" d="M281.5,134.8 L286.5,138 L281.5,141.2" fill="none" stroke="rgba(184, 102, 55, .56)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="sw-reveal" data-reveal="0.28,0.46" data-dy="6">
        ${glassBox(f, 290, 114, 184, 48, { r: 11, fill: "#fdf6ef", stroke: "rgba(184, 102, 55, .24)", sw: .95 })}
        ${diskSvgGlass(319, 139)}
        <rect x="346" y="125" width="112" height="26" rx="13" fill="#ffffff"/>
        <g transform="translate(362 138)">
          <path d="M0,3.6 L-3.4,0.2 A2.2,2.2 0 0 1 0,-2.4 A2.2,2.2 0 0 1 3.4,0.2 Z" fill="#cb824b"/>
        </g>
        <text class="sw-chip-t" x="373" y="142">대기 큐 유지</text>
      </g>

      <!-- 2단계: 앱 강제 종료 (상단 실행 흐름 단절) -->
      <g class="sw-reveal" data-reveal="0.40,0.58">
        <line x1="254" y1="55" x2="364" y2="55" stroke="rgba(148, 163, 176, .48)" stroke-width="1.25" stroke-dasharray="4 3.5"/>
        <line x1="400" y1="55" x2="512" y2="55" stroke="rgba(148, 163, 176, .48)" stroke-width="1.25" stroke-dasharray="4 3.5"/>
      </g>
      <g class="sw-reveal" data-reveal="0.46,0.62" data-dy="5">
        <text class="sw-stage-lbl is-warn" x="382" y="34" text-anchor="middle">강제 종료</text>
        <g transform="translate(382 55)">
          <circle r="9.5" fill="#ffffff" stroke="rgba(176, 92, 82, .60)" stroke-width="1.2" filter="url(#swr-chip)"/>
          <path d="M-3.2,-3.2 L3.2,3.2 M3.2,-3.2 L-3.2,3.2" stroke="#a65249" stroke-width="1.4" stroke-linecap="round"/>
        </g>
      </g>

      <!-- 3단계: 대기 큐 → 재실행·지급 복구 경로 + 최종 완료 노드 -->
      <path class="sw-draw" data-draw="0.58,0.84" pathLength="1" d="${pRecover}" fill="none" stroke="rgba(184, 102, 55, .52)" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="sw-reveal" data-reveal="0.80,0.88" d="M576.5,80.5 L580,75.5 L583.5,80.5" fill="none" stroke="rgba(184, 102, 55, .56)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="sw-reveal" data-reveal="0.74,0.92" data-dy="6">
        ${glassBox(f, 518, 38, 124, 34, { r: 10, stroke: "rgba(56, 78, 96, .18)", sw: 1 })}
        <g transform="translate(536 55)">
          <circle r="7.5" fill="#465c6e"/>
          <path d="M-2.8,0 L-0.7,2.1 L3.1,-2.2" fill="none" stroke="#ffffff" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <text class="sw-node-t" x="551" y="59.5">재실행 · 지급</text>
      </g>
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   4B) 스토어 연동 계층: 화면 코드 ↔ 공통 어댑터 인터페이스 ↔ 외부 SDK 4종(IAP 출시본 OFF 토글)
   ─────────────────────────────────────────────────────────────────────────── */
function adapterFigureHtml() {
  const f = "swd-card";
  const sdkYs = [31, 65, 99, 133];
  return `<figure class="sw-fig" data-fig="adapter" aria-label="광고·로그인·업데이트·결제 SDK를 공통 어댑터 인터페이스 뒤에 감춰 화면 코드를 건드리지 않고 정책 변경과 인앱 결제 토글에 대응하는 계층 구조">
    <svg class="sw-svg" viewBox="0 0 680 166" aria-hidden="true" focusable="false">
      ${glassDefs("swd")}

      <!-- 기준: 왼쪽 화면·진행 코드 -->
      <g class="sw-reveal" data-reveal="0.58,0.86" data-dy="3">
        <text class="sw-mini is-muted" x="110" y="24" text-anchor="middle">심사·정책 변경 시 수정 없음</text>
      </g>
      ${glassBox(f, 34, 34, 152, 98, { r: 11, stroke: "rgba(56, 78, 96, .16)", sw: .95 })}
      <text class="sw-slot-h" x="110" y="57" text-anchor="middle">화면 · 진행 코드</text>
      <rect x="48" y="69" width="124" height="22" rx="7" fill="#f1f5f8"/>
      <text class="sw-mini" x="110" y="84" text-anchor="middle">상점 · 진료 · 입양</text>
      <rect x="48" y="97" width="124" height="22" rx="7" fill="#f1f5f8"/>
      <text class="sw-mini" x="110" y="112" text-anchor="middle">GameCoordinator</text>

      <!-- 1단계: 화면 코드 → 공통 어댑터 -->
      <path class="sw-draw" data-draw="0.06,0.28" pathLength="1" d="M186,83 H238" fill="none" stroke="rgba(124, 142, 158, .54)" stroke-width="1.3" stroke-linecap="round"/>
      <path class="sw-reveal" data-reveal="0.22,0.32" d="M233.8,79.6 L239,83 L233.8,86.4" fill="none" stroke="rgba(124, 142, 158, .60)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>

      <g class="sw-reveal" data-reveal="0.16,0.44" data-dy="5">
        ${glassBox(f, 244, 20, 112, 126, { r: 11, fill: "#fdf6ef", stroke: "rgba(184, 102, 55, .24)", sw: .95 })}
        <text class="sw-slot-h" x="300" y="71" text-anchor="middle" style="fill:#8c522c">공통 어댑터</text>
        <text class="sw-slot-s is-accent" x="300" y="89" text-anchor="middle">인터페이스</text>
        <rect x="262" y="108" width="76" height="20" rx="10" fill="#ffffff"/>
        <text class="sw-bundle-tag" x="300" y="122" text-anchor="middle">의존성 격리</text>
      </g>

      <!-- 2단계: 공통 어댑터 → 외부 SDK 4종 분기선 -->
      <path class="sw-draw" data-draw="0.34,0.62" pathLength="1" d="M356,83 H386 Q392,83 392,77 V37 Q392,31 398,31 H424" fill="none" stroke="rgba(184, 102, 55, .48)" stroke-width="1.35" stroke-linecap="round"/>
      <path class="sw-draw" data-draw="0.38,0.64" pathLength="1" d="M386,83 Q392,83 392,77 V71 Q392,65 398,65 H424" fill="none" stroke="rgba(184, 102, 55, .48)" stroke-width="1.35" stroke-linecap="round"/>
      <path class="sw-draw" data-draw="0.42,0.68" pathLength="1" d="M386,83 Q392,83 392,89 V93 Q392,99 398,99 H424" fill="none" stroke="rgba(184, 102, 55, .48)" stroke-width="1.35" stroke-linecap="round"/>
      <g class="sw-reveal" data-reveal="0.48,0.72">
        <path d="M392,93 V127 Q392,133 398,133 H424" fill="none" stroke="rgba(148, 163, 176, .48)" stroke-width="1.2" stroke-dasharray="4 3" stroke-linecap="round"/>
      </g>

      <!-- 3단계: 오른쪽 SDK 4종 (출시본 활성 3종 + IAP 토글 OFF) -->
      <g class="sw-reveal" data-reveal="0.48,0.70" data-dy="4">
        ${glassBox("swd-chip", 430, sdkYs[0] - 13, 216, 26, { r: 8 })}
        <text class="sw-chip-t" x="444" y="${sdkYs[0] + 4}">Unity Ads · 광고 정책·연령 분기</text>
        <circle cx="630" cy="${sdkYs[0]}" r="3" fill="rgba(184, 102, 55, .64)"/>
      </g>

      <g class="sw-reveal" data-reveal="0.54,0.76" data-dy="4">
        ${glassBox("swd-chip", 430, sdkYs[1] - 13, 216, 26, { r: 8 })}
        <text class="sw-chip-t" x="444" y="${sdkYs[1] + 4}">Play 게임즈 · Game Center</text>
        <circle cx="630" cy="${sdkYs[1]}" r="3" fill="rgba(184, 102, 55, .64)"/>
      </g>

      <g class="sw-reveal" data-reveal="0.60,0.82" data-dy="4">
        ${glassBox("swd-chip", 430, sdkYs[2] - 13, 216, 26, { r: 8 })}
        <text class="sw-chip-t" x="444" y="${sdkYs[2] + 4}">In-App Update · 버전 확인</text>
        <circle cx="630" cy="${sdkYs[2]}" r="3" fill="rgba(184, 102, 55, .64)"/>
      </g>

      <g class="sw-reveal" data-reveal="0.66,0.90" data-dy="4">
        <rect x="430" y="${sdkYs[3] - 13}" width="216" height="26" rx="8" fill="rgba(255, 255, 255, .62)" stroke="rgba(136, 154, 170, .34)" stroke-width=".9" stroke-dasharray="4 3"/>
        <text class="sw-chip-t is-muted" x="444" y="${sdkYs[3] + 4}">Unity IAP · 인앱 결제</text>
        <rect x="572" y="${sdkYs[3] - 9}" width="66" height="18" rx="9" fill="#eaf0f5"/>
        <circle cx="581" cy="${sdkYs[3]}" r="4.2" fill="#9aa7b4"/>
        <text class="sw-slot-s is-muted" x="611" y="${sdkYs[3] + 4}" text-anchor="middle" style="font-size:10.5px">OFF</text>
      </g>
    </svg>
  </figure>`;
}

function buildEl(html) {
  const tpl = document.createElement("template");
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild;
}

const storyFiguresHtml = {
  palette: [deepPaletteFigureHtml],
  ai:      [deepAiFigureHtml],
  save:    [deepBatchFigureHtml, deepOfflineFigureHtml],
  reward:  [deepRewardFigureHtml, adapterFigureHtml]
};

export function createStoryFigures(storyKind) {
  const builders = storyFiguresHtml[storyKind];
  return builders ? builders.map(fn => buildEl(fn())) : null;
}

// 하위 호환용 유지
export function createDeepFigure(storyKind) {
  const list = createStoryFigures(storyKind);
  return list ? list[0] : null;
}
export function createCompanionFigure(storyKind) {
  const list = createStoryFigures(storyKind);
  return list && list.length > 1 ? list[1] : null;
}

const clamp01 = v => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutBack = t => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

// 2장 AI 도식 전용 미세 연출: 배고픔 감소 · 방석 점유 반발(× 탄성 팝) · 물그릇 빈 슬롯 교체
export function applyDeepFigureExtras(fig, rawP) {
  if (!fig || fig.dataset.fig !== "ai") return;
  const p = clamp01(rawP);
  if (!fig._aiExtra) {
    fig._aiExtra = {
      hunger: fig.querySelector("[data-ai-hunger]"),
      reject: fig.querySelector("[data-ai-reject]"),
      ring: fig.querySelector("[data-ai-occupied-ring]"),
      empty: fig.querySelector("[data-ai-empty-slot]")
    };
  }
  const { hunger, reject, ring, empty } = fig._aiExtra;
  if (hunger) {
    const ht = easeInOut(seg(p, 0, .20));
    hunger.setAttribute("width", (36 - 22 * ht).toFixed(1));
    hunger.setAttribute("fill", ht > .45 ? "#cb824b" : "#708597");
  }
  if (reject) {
    const rt = seg(p, .54, .65);
    const scale = rt <= 0 ? .45 : .45 + .55 * easeOutBack(rt);
    reject.setAttribute("opacity", clamp01(rt * 2.2).toFixed(4));
    reject.setAttribute("transform", `scale(${scale.toFixed(4)})`);
  }
  if (ring) {
    const pulse = p < .52 || p > .78 ? 0 : Math.sin(seg(p, .52, .78) * Math.PI) * .55;
    ring.setAttribute("opacity", pulse.toFixed(4));
  }
  if (empty) {
    const et = seg(p, .72, .82);
    empty.style.opacity = (1 - et).toFixed(4);
  }
}
