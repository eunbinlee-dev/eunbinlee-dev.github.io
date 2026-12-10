// 핵심 구현 6개 도식: 전체 구성과 결을 맞춘 플로팅 글래스 세라믹 카드 · 은은한 딥 틸/슬레이트 선 · 예외 분기 포함

const LINE = "rgba(124, 142, 158, .54)";
const LINE_M = "rgba(148, 163, 176, .46)";
const ACC = "rgba(22, 132, 136, .54)";
const ACC_TIP = "rgba(22, 132, 136, .64)";
const ACC_EDGE = "rgba(22, 132, 136, .28)";
const ACC_FILL = "#edf8f8";
const ACC_WASH = "rgba(224, 245, 244, .74)";
const CHIP = "#f1f5f8";
const WARN_FILL = "#fbefed";
const WARN_EDGE = "rgba(166, 82, 73, .22)";
const BANNER_EDGE = "rgba(136, 154, 170, .30)";

function glassDefs(id) {
  return `<defs>
    <filter id="${id}-card" x="-16%" y="-18%" width="132%" height="148%">
      <feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#182635" flood-opacity="0.068"/>
      <feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#182635" flood-opacity="0.035"/>
    </filter>
    <filter id="${id}-chip" x="-18%" y="-24%" width="136%" height="162%">
      <feDropShadow dx="0" dy="2.5" stdDeviation="3.2" flood-color="#182635" flood-opacity="0.065"/>
    </filter>
  </defs>`;
}

function glassBox(filterId, x, y, w, h, { r = 10, fill = "#ffffff", stroke = "rgba(34, 52, 68, .08)", sw = .9 } = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" filter="url(#${filterId})"/>`;
}

const pill = (x, y, w, h, { fill = CHIP, stroke = null, sw = .85, r = 7 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ""}/>`;
const txt = (x, y, s, cls, anchor = "start", style = "") =>
  `<text class="${cls}" x="${x}" y="${y}"${anchor !== "start" ? ` text-anchor="${anchor}"` : ""}${style ? ` style="${style}"` : ""}>${s}</text>`;
const draw = (d, a, b, color = LINE, w = 1.25) =>
  `<path class="sw-draw" data-draw="${a},${b}" pathLength="1" d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rv = (a, b, inner, dy = 0) => `<g class="sw-reveal" data-reveal="${a},${b}"${dy ? ` data-dy="${dy}"` : ""}>${inner}</g>`;
function tip(x, y, dir, a, b, color = LINE) {
  const d = {
    r: `M${x - 5},${y - 3.3} L${x},${y} L${x - 5},${y + 3.3}`,
    l: `M${x + 5},${y - 3.3} L${x},${y} L${x + 5},${y + 3.3}`,
    d: `M${x - 3.3},${y - 5} L${x},${y} L${x + 3.3},${y - 5}`,
    u: `M${x - 3.3},${y + 5} L${x},${y} L${x + 3.3},${y + 5}`
  }[dir];
  return `<path class="sw-reveal" data-reveal="${a},${b}" d="${d}" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const check = (x, y, color = "rgba(22, 132, 136, .78)") =>
  `<path d="M${x - 3.4},${y} L${x - 1},${y + 2.6} L${x + 3.6},${y - 2.8}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
function lockGlyph(cx, cy, color) {
  return `<g transform="translate(${cx} ${cy})">
    <rect x="-4.5" y="-1" width="9" height="7" rx="1.6" fill="${color}"/>
    <path d="M-2.6,-1 V-3.3 A2.6,2.6 0 0 1 2.6,-3.3 V-1" fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round"/>
  </g>`;
}
// 예외 안내 띠: 점선 없이 은은한 실선 유리판 + 왼쪽 꼬리표
function banner(y, tag, body, a, b, { x = 40, w = 600, tagW = 44, warn = false } = {}) {
  return rv(a, b, `
    <rect x="${x}" y="${y}" width="${w}" height="28" rx="9" fill="rgba(255, 255, 255, .78)" stroke="${BANNER_EDGE}" stroke-width=".9"/>
    <rect x="${x + 8}" y="${y + 5}" width="${tagW}" height="18" rx="9" fill="${warn ? WARN_FILL : ACC_FILL}"/>
    ${txt(x + 8 + tagW / 2, y + 17.5, tag, warn ? "sw-stage-lbl is-warn" : "sw-bundle-tag", "middle", "font-size:10.5px")}
    ${txt(x + tagW + 18, y + 18, body, "sw-slot-s is-dim", "start", "font-size:11px")}
  `, 4);
}

/* ───────────────────────────────────────────────────────────────────────────
   1A) StatePriority 전이: 낮은 요청 거절 · 피격 선점 · 기절 잠금 · 착지 지연 · 입력만 잠금
   ─────────────────────────────────────────────────────────────────────────── */
function stateFigureHtml() {
  const rows = [
    { k: "Faint", ko: "기절", n: 4, y: 50 },
    { k: "Damaged", ko: "피격", n: 3, y: 78 },
    { k: "Attack", ko: "공격", n: 2, y: 106 },
    { k: "Movement", ko: "이동", n: 1, y: 134 },
    { k: "Idle", ko: "대기", n: 0, y: 162 }
  ];
  const byK = Object.fromEntries(rows.map(r => [r.k, r]));
  const row = (r, mode = "plain") => {
    const active = mode === "now" || mode === "lock";
    const fill = active ? ACC_FILL : mode === "cancel" ? "#f5f7f9" : CHIP;
    let tag = "";
    if (mode === "now") tag = txt(394, r.y + 15.2, "현재", "sw-mini is-accent", "end", "font-size:10.5px");
    if (mode === "cancel") tag = txt(394, r.y + 15.2, "취소", "sw-stage-lbl is-warn", "end", "font-size:10.5px");
    if (mode === "lock") tag = `${lockGlyph(366, r.y + 10.5, "rgba(15, 100, 104, .72)")}${txt(394, r.y + 15.2, "잠금", "sw-mini is-accent", "end", "font-size:10.5px")}`;
    return `${pill(238, r.y, 168, 23, active ? { fill, stroke: ACC_EDGE } : { fill })}
      <circle cx="253" cy="${r.y + 11.5}" r="7" fill="#ffffff" stroke="rgba(34, 52, 68, .08)" stroke-width=".8"/>
      ${txt(253, r.y + 15, r.n, active ? "sw-mini is-accent" : "sw-mini is-muted", "middle", "font-size:10px")}
      <text class="sw-chip-t${mode === "cancel" ? " is-muted" : ""}" x="268" y="${r.y + 15.2}">${r.k}<tspan class="sw-ko" dx="5">${r.ko}</tspan></text>
      ${tag}`;
  };
  const note = (r, body, a, b, lock = false) => `
    ${draw(`M422,${r.y + 11.5} H438`, a, a + .08, ACC)}
    ${rv(a + .02, b, `${glassBox("sws-chip", 440, r.y, 220, 23, { r: 7.5 })}
      ${lock ? lockGlyph(455, r.y + 10.5, "rgba(15, 100, 104, .70)") : `<circle cx="453" cy="${r.y + 11.5}" r="2.5" fill="rgba(22, 132, 136, .62)"/>`}
      ${txt(lock ? 467 : 463, r.y + 15.2, body, "sw-chip-t", "start", "font-size:11px")}`, 3)}`;
  return `<figure class="sw-fig" data-fig="state" aria-label="PlayerController가 StatePriority로 낮은 이동 요청은 거절하고 피격은 공격을 취소하며 선점하고, 기절은 이후 요청을 잠그며, 공격 중 착지는 공격 종료 뒤로 미루고 대화·컷신·장면 전환 중에는 입력만 잠그는 흐름">
    <svg class="sw-svg" viewBox="0 0 680 246" aria-hidden="true" focusable="false">
      ${glassDefs("sws")}
      ${glassBox("sws-card", 222, 10, 200, 190, { r: 12 })}
      ${txt(322, 28, "PlayerController", "sw-slot-h", "middle")}
      ${txt(322, 41, "StatePriority 비교", "sw-slot-s is-muted", "middle", "font-size:10.5px")}
      ${rows.map(r => row(r, r.k === "Attack" ? "now" : "plain")).join("")}

      <!-- 1) 낮은 우선순위 이동 요청 거절 -->
      ${rv(.02, .16, `${pill(40, 134, 96, 23)}${txt(88, 149.2, "이동 입력", "sw-chip-t is-muted", "middle")}`, 4)}
      ${draw("M136,145.5 H194", .08, .24, LINE_M)}
      ${rv(.20, .30, `<path d="M201.5,141 L210.5,150 M210.5,141 L201.5,150" stroke="#a65249" stroke-opacity=".72" stroke-width="1.6" stroke-linecap="round"/>
        ${txt(88, 172, "1 &lt; 2 거절", "sw-slot-s is-muted", "middle", "font-size:10.5px")}`)}

      <!-- 2) 피격 판정 선점: 공격 취소 -->
      ${rv(.26, .38, `${pill(40, 78, 96, 23, { fill: ACC_FILL, stroke: ACC_EDGE })}${txt(88, 93.2, "피격 판정", "sw-chip-t", "middle")}`, 4)}
      ${draw("M136,89.5 H219", .32, .46, ACC, 1.35)}
      ${tip(221, 89.5, "r", .42, .48, ACC_TIP)}
      ${rv(.36, .46, txt(178, 82, "선점", "sw-bundle-tag", "middle", "font-size:10.5px"))}
      ${rv(.44, .56, row(byK.Attack, "cancel"))}
      ${rv(.46, .58, row(byK.Damaged, "now"))}
      ${note(byK.Damaged, "공격 취소 및 무기 판정 OFF", .52, .66)}
      ${note(byK.Attack, "공격 종료 후 착지 전이", .58, .72)}

      <!-- 3) 체력 0 → 기절: 이후 모든 요청 잠금 -->
      ${rv(.62, .72, `${pill(40, 50, 96, 23, { fill: ACC_FILL, stroke: ACC_EDGE })}${txt(88, 65.2, "체력 0", "sw-chip-t", "middle")}`, 4)}
      ${draw("M136,61.5 H219", .66, .78, ACC, 1.35)}
      ${tip(221, 61.5, "r", .74, .80, ACC_TIP)}
      ${rv(.76, .86, row(byK.Damaged, "plain"))}
      ${rv(.76, .88, row(byK.Faint, "lock"))}
      ${note(byK.Faint, "이후 요청 모두 잠금", .80, .92, true)}

      ${banner(210, "대화·컷신·장면 전환", "입력만 잠금 (전이 규칙 유지)", .84, .98, { tagW: 118 })}
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   1B) 입력 시점 보정: 점프 버퍼 0.12s · 코요테 타임 · 프로필 SO 교체
   ─────────────────────────────────────────────────────────────────────────── */
function bufferFigureHtml() {
  return `<figure class="sw-fig" data-fig="buffer" aria-label="착지 0.12초 전 누른 점프를 버퍼에 보관해 착지 프레임에 소비하고 그보다 이른 입력은 폐기하며, 발판을 벗어난 직후 0.1초 안의 점프를 허용하고, 점프·이동 수치는 프로필 SO 교체로 바꾸는 구조">
    <svg class="sw-svg" viewBox="0 0 680 194" aria-hidden="true" focusable="false">
      ${glassDefs("swj")}

      <!-- 점프 버퍼 -->
      ${txt(28, 49, "점프 버퍼", "sw-row-lbl")}
      <line x1="130" y1="44" x2="420" y2="44" stroke="${LINE_M}" stroke-width="1.25" stroke-linecap="round"/>
      ${rv(.14, .30, `<rect x="298" y="30" width="102" height="28" rx="9" fill="${ACC_WASH}" stroke="${ACC_EDGE}" stroke-width=".85"/>
        ${txt(349, 22, "0.12s 버퍼", "sw-bundle-tag", "middle")}`)}
      ${rv(.02, .14, `<circle cx="214" cy="44" r="3.2" fill="rgba(124, 142, 158, .62)"/>
        ${txt(214, 69, "이른 입력", "sw-chip-t is-muted", "middle")}
        ${txt(214, 82, "0.12s 초과 폐기", "sw-slot-s is-muted", "middle", "font-size:10.5px")}`, 3)}
      ${rv(.20, .32, `<circle cx="340" cy="44" r="3.4" fill="rgba(22, 132, 136, .78)"/>
        ${txt(338, 69, "점프 입력", "sw-chip-t", "middle")}`, 3)}
      <line x1="400" y1="33" x2="400" y2="55" stroke="rgba(96, 112, 128, .55)" stroke-width="1.5" stroke-linecap="round"/>
      ${txt(400, 69, "착지", "sw-chip-t is-muted", "middle")}
      ${draw("M400,44 H426", .36, .46, ACC, 1.35)}
      ${tip(428, 44, "r", .42, .50, ACC_TIP)}
      ${rv(.42, .58, `${glassBox("swj-chip", 432, 31, 208, 26, { r: 8, fill: ACC_FILL, stroke: ACC_EDGE, sw: .9 })}
        ${txt(536, 48, "착지 즉시 점프 실행", "sw-chip-t", "middle")}`, 4)}

      <line x1="28" y1="93" x2="652" y2="93" stroke="rgba(124, 142, 158, .18)" stroke-width="1"/>

      <!-- 코요테 타임 -->
      ${txt(28, 127, "코요테 타임", "sw-row-lbl")}
      <line x1="130" y1="122" x2="420" y2="122" stroke="${LINE_M}" stroke-width="1.25" stroke-linecap="round"/>
      <line x1="130" y1="122" x2="300" y2="122" stroke="rgba(96, 112, 128, .50)" stroke-width="3.2" stroke-linecap="round"/>
      ${txt(215, 111, "발판 위", "sw-mini is-muted", "middle")}
      <line x1="300" y1="111" x2="300" y2="133" stroke="rgba(96, 112, 128, .55)" stroke-width="1.5" stroke-linecap="round"/>
      ${txt(296, 148, "발판 이탈", "sw-chip-t is-muted", "middle")}
      ${rv(.50, .64, `<rect x="300" y="108" width="72" height="28" rx="9" fill="${ACC_WASH}" stroke="${ACC_EDGE}" stroke-width=".85"/>
        ${txt(336, 102, "유예 0.1s", "sw-bundle-tag", "middle")}`)}
      ${rv(.56, .68, `<circle cx="358" cy="122" r="3.4" fill="rgba(22, 132, 136, .78)"/>
        ${txt(362, 148, "점프 입력", "sw-chip-t", "middle")}`, 3)}
      ${draw("M400,122 H426", .64, .74, ACC, 1.35)}
      ${tip(428, 122, "r", .70, .78, ACC_TIP)}
      ${rv(.68, .82, `${glassBox("swj-chip", 432, 109, 208, 26, { r: 8, fill: ACC_FILL, stroke: ACC_EDGE, sw: .9 })}
        ${txt(536, 126, "발판 이탈 직후 점프 허용", "sw-chip-t", "middle")}`, 4)}

      <!-- 수치 분리: 프로필 SO 교체 -->
      ${rv(.80, .96, `${txt(28, 177, "프로필 SO", "sw-row-lbl")}
        ${glassBox("swj-chip", 130, 160, 258, 24, { r: 8 })}
        ${txt(259, 176, "BaseJumpProfileSO (단일 · 다단 · 가변)", "sw-chip-t", "middle")}
        ${glassBox("swj-chip", 400, 160, 240, 24, { r: 8 })}
        ${txt(520, 176, "PhysicsProfileSO (지상 · 비행 · 수영)", "sw-chip-t", "middle")}`, 4)}
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   2) 유효 프레임 판정: 콜라이더 ON 시 기록 비움 · 같은 대상 1회 · 단일/범위 무기 · 취소 시 강제 OFF
   ─────────────────────────────────────────────────────────────────────────── */
function hitFigureHtml() {
  const frames = (x0, x1, fill, stroke) => {
    const w = x1 - x0;
    const ticks = [1, 2, 3].map(i => `<line x1="${(x0 + w * i / 4).toFixed(1)}" y1="38" x2="${(x0 + w * i / 4).toFixed(1)}" y2="56" stroke="#ffffff" stroke-opacity=".95" stroke-width="1.4"/>`).join("");
    return `${pill(x0, 34, w, 26, { fill, stroke, r: 7 })}${ticks}`;
  };
  const target = (x, on) => `<rect x="${x - 6}" y="227" width="12" height="12" rx="3" fill="${on ? "rgba(22, 132, 136, .62)" : "#ffffff"}" stroke="${on ? "rgba(22, 132, 136, .30)" : "rgba(124, 142, 158, .42)"}" stroke-width=".9"/>`;
  return `<figure class="sw-fig" data-fig="hit" aria-label="애니메이션 이벤트로 유효 프레임에만 무기 콜라이더를 켜고 켤 때 타격 기록을 비워, 같은 대상과의 재충돌은 무시하고 한 번만 피해를 주며, 단일 무기는 첫 대상만, 범위 무기는 대상별 HashSet으로 한 번씩 판정하고, 피격으로 공격이 끊기면 콜라이더를 강제로 끄는 흐름">
    <svg class="sw-svg" viewBox="0 0 680 300" aria-hidden="true" focusable="false">
      ${glassDefs("swh")}

      ${txt(28, 51, "휘두르기", "sw-row-lbl")}
      ${txt(206, 25, "준비", "sw-mini is-muted", "middle")}
      ${txt(380, 25, "유효 프레임", "sw-mini is-accent", "middle")}
      ${txt(553, 25, "회수", "sw-mini is-muted", "middle")}
      ${frames(120, 291, "#eef2f6", null)}
      ${frames(295, 465, ACC_FILL, ACC_EDGE)}
      ${frames(469, 640, "#eef2f6", null)}

      ${rv(.04, .18, `<line x1="295" y1="64" x2="295" y2="76" stroke="rgba(22, 132, 136, .62)" stroke-width="1.5" stroke-linecap="round"/>
        ${txt(295, 92, "콜라이더 ON (기록 비움)", "sw-mini is-accent", "middle")}`, 3)}

      <!-- 같은 대상과 반복 충돌: 첫 충돌만 피해 -->
      ${txt(28, 133, "같은 대상", "sw-row-lbl")}
      <line x1="120" y1="128" x2="640" y2="128" stroke="rgba(124, 142, 158, .22)" stroke-width="1" stroke-linecap="round"/>
      ${rv(.16, .26, `<circle cx="318" cy="128" r="3.8" fill="rgba(22, 132, 136, .80)"/>`)}
      ${draw("M318,133 V148", .20, .30, ACC, 1.35)}
      ${rv(.24, .38, `${pill(282, 150, 72, 24, { fill: ACC_FILL, stroke: ACC_EDGE })}${txt(318, 166, "1회 피해", "sw-chip-t", "middle")}`, 3)}
      ${rv(.34, .42, `<circle cx="386" cy="128" r="3.4" fill="rgba(124, 142, 158, .62)"/>`)}
      ${rv(.40, .48, `<circle cx="442" cy="128" r="3.4" fill="rgba(124, 142, 158, .62)"/>`)}
      ${draw("M386,133 V148", .38, .48, LINE_M)}
      ${draw("M442,133 V148", .44, .52, LINE_M)}
      ${rv(.46, .58, `${pill(362, 150, 108, 24)}${txt(416, 166, "재충돌 무시", "sw-chip-t is-muted", "middle")}`, 3)}
      ${rv(.52, .64, txt(376, 192, "휘두르기당 1회 판정", "sw-bundle-tag", "middle"))}

      ${rv(.56, .68, `<line x1="465" y1="64" x2="465" y2="76" stroke="rgba(96, 112, 128, .58)" stroke-width="1.5" stroke-linecap="round"/>
        ${txt(467, 92, "콜라이더 OFF", "sw-mini", "middle")}`, 3)}

      <line x1="28" y1="206" x2="652" y2="206" stroke="rgba(124, 142, 158, .18)" stroke-width="1"/>

      <!-- 판정 방식: WeaponDataSO 값으로 선택 -->
      ${rv(.64, .80, `${glassBox("swh-chip", 40, 216, 290, 34, { r: 9 })}
        ${txt(54, 237, "단일 무기", "sw-slot-h")}
        ${txt(116, 237, "첫 대상만 1회", "sw-slot-s is-dim")}
        ${target(266, true)}${target(288, false)}${target(310, false)}`, 4)}
      ${rv(.70, .86, `${glassBox("swh-chip", 350, 216, 290, 34, { r: 9 })}
        ${txt(364, 237, "범위 무기", "sw-slot-h")}
        ${txt(426, 237, "대상별 HashSet 1회", "sw-slot-s is-dim")}
        ${target(576, true)}${target(598, true)}${target(620, true)}`, 4)}

      ${banner(262, "예외", "공격 중 피격 → 콜라이더 OFF, 무적 및 넉백", .84, .98, { warn: true })}
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   3) 센서 기반 몬스터 AI: 감지 < 추적 반경 · 상태 객체 전이 · 낭떠러지·피격·사망 예외
   ─────────────────────────────────────────────────────────────────────────── */
function monsterFigureHtml() {
  const states = [
    { ko: "순찰", en: "Patrol", x: 236 },
    { ko: "경계", en: "Alert", x: 342 },
    { ko: "추적", en: "Chase", x: 448 },
    { ko: "공격", en: "Attack", x: 554 }
  ];
  const stateBox = (s, i) => rv(.02 + i * .08, .14 + i * .08, `${glassBox("swm-chip", s.x, 58, 86, 26, { r: 8, fill: i >= 2 ? ACC_FILL : "#ffffff", stroke: i >= 2 ? ACC_EDGE : "rgba(34, 52, 68, .08)" })}
    <text class="sw-chip-t" x="${s.x + 43}" y="75" text-anchor="middle">${s.ko}<tspan class="sw-ko" dx="4">${s.en}</tspan></text>`, 4);
  const exceptionRow = (y, tag, body, a, b, tagW) => rv(a, b, `${glassBox("swm-chip", 236, y, 404, 28, { r: 8 })}
    <rect x="244" y="${y + 5}" width="${tagW}" height="18" rx="9" fill="${CHIP}"/>
    ${txt(244 + tagW / 2, y + 17.5, tag, "sw-mini", "middle", "font-size:10.5px")}
    ${txt(254 + tagW, y + 18.5, body, "sw-slot-s is-dim", "start", "font-size:11px")}`, 4);
  return `<figure class="sw-fig" data-fig="monster" aria-label="감지 반경보다 넓은 추적 반경을 두어 경계선 떨림을 막고, DetectionSensor와 AttackRayProbe로 순찰·경계·추적·공격 상태를 전환하며, GroundAheadProbe가 앞 발판이 없으면 추적을 멈추고 돌아서고, 피격 중에는 AI를 멈췄다 재개하고 사망 시 ShutdownOnDeath로 종료하는 구조">
    <svg class="sw-svg" viewBox="0 0 680 278" aria-hidden="true" focusable="false">
      ${glassDefs("swm")}

      <!-- 감지 < 추적 반경(히스테리시스) -->
      ${txt(112, 24, "감지 &lt; 추적 반경", "sw-slot-s is-dim", "middle", "font-size:11px")}
      <circle cx="112" cy="118" r="84" fill="rgba(241, 245, 248, .72)" stroke="rgba(124, 142, 158, .34)" stroke-width="1"/>
      ${rv(.04, .20, `<circle cx="112" cy="118" r="46" fill="rgba(224, 245, 244, .66)" stroke="${ACC_EDGE}" stroke-width=".9"/>
        ${txt(112, 154, "감지", "sw-mini is-accent", "middle")}`)}
      ${txt(112, 193, "추적", "sw-mini is-muted", "middle")}
      <image class="sw-px" href="/assets/odie/toad-poison-idle-frame-0.png" x="93" y="101" width="38" height="32"/>
      ${rv(.10, .26, `<image class="sw-px" href="/assets/odie/odie-idle-frame-0.png" x="162" y="102" width="20" height="32"/>
        ${txt(172, 92, "추적 유지", "sw-slot-s is-muted", "middle", "font-size:10px")}`, 3)}
      ${rv(.06, .22, `${glassBox("swm-chip", 24, 220, 176, 42, { r: 9 })}
        ${txt(112, 237, "CharacterDefinitionSO", "sw-chip-t", "middle", "font-size:10.5px")}
        ${txt(112, 253, "감지 거리 · 속도 · 체력", "sw-slot-s is-muted", "middle", "font-size:10.5px")}`, 4)}

      <!-- IMonsterAIState 상태 전이 -->
      ${rv(.08, .22, txt(332, 30, "DetectionSensor", "sw-bundle-tag", "middle", "font-size:10.5px"))}
      ${rv(.26, .40, txt(544, 30, "AttackRayProbe", "sw-bundle-tag", "middle", "font-size:10.5px"))}
      ${states.map(stateBox).join("")}
      ${draw("M322,71 H338", .10, .18, LINE)}${tip(340, 71, "r", .14, .20)}
      ${rv(.10, .20, txt(332, 47, "감지 반경 진입", "sw-mini is-muted", "middle", "font-size:10.5px"))}
      ${draw("M428,71 H444", .18, .26, ACC)}${tip(446, 71, "r", .22, .28, ACC_TIP)}
      ${rv(.18, .28, txt(438, 47, "확인 후", "sw-mini is-muted", "middle", "font-size:10.5px"))}
      ${draw("M534,71 H550", .26, .34, ACC)}${tip(552, 71, "r", .30, .36, ACC_TIP)}
      ${rv(.26, .36, txt(544, 47, "사거리 안", "sw-mini is-muted", "middle", "font-size:10.5px"))}

      ${draw("M598,85 V96 Q598,104 590,104 H518 Q510,104 510,96 V91", .38, .52, LINE_M)}${tip(510, 87, "u", .48, .54, LINE_M)}
      ${rv(.44, .56, txt(554, 120, "사거리 이탈", "sw-mini is-muted", "middle", "font-size:10.5px"))}
      ${draw("M470,85 V112 Q470,120 462,120 H287 Q279,120 279,112 V91", .44, .62, LINE_M)}${tip(279, 87, "u", .58, .64, LINE_M)}
      ${rv(.52, .64, txt(375, 136, "반경 이탈 시 순찰 복귀", "sw-mini is-muted", "middle", "font-size:10.5px"))}

      <!-- 예외 분기 -->
      ${draw("M490,85 V154", .58, .70, ACC, 1.35)}${tip(490, 156, "d", .66, .72, ACC_TIP)}
      ${exceptionRow(158, "GroundAheadProbe", "앞 발판 없음 → 방향 전환", .66, .80, 116)}
      ${exceptionRow(196, "피격", "AI 일시 정지 → 넉백 회복 뒤 재개", .74, .88, 40)}
      ${exceptionRow(234, "사망", "센서와 상태 일괄 종료", .80, .96, 40)}
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   4) Tiled 레벨 파이프라인과 SceneFlowManager 전환 순서 · 예외 처리
   ─────────────────────────────────────────────────────────────────────────── */
function travelFigureHtml() {
  const steps = [
    "포털 잠금",
    "Fade In (입력 잠금)",
    "Additive 로드 및 이전 씬 해제",
    "Spawn ID 위치 배치",
    "카메라 선배치 및 경계 적용",
    "BGM 전환",
    "Fade Out (조작 복귀)"
  ];
  const exceptions = {
    0: { body: "전환 중 재진입 무시" },
    2: { body: "로딩 화면 최소 표시 시간 유지" },
    3: { body: "Spawn ID 없음 → DefaultSpawn + 경고", warn: true },
    5: { body: "다른 곡만 1초 크로스페이드" }
  };
  const top = i => 120 + i * 34;
  const a0 = .24, span = .085;
  const stepHtml = steps.map((s, i) => {
    const y = top(i), a = a0 + i * span;
    const last = i === steps.length - 1;
    const strong = last || i === 0;
    let out = rv(a, a + .12, `${glassBox("swt-chip", 40, y, 304, 26, { r: 8, fill: strong ? ACC_FILL : "#ffffff", stroke: strong ? ACC_EDGE : "rgba(34, 52, 68, .08)" })}
      <circle cx="57" cy="${y + 13}" r="8" fill="#ffffff" stroke="${ACC_EDGE}" stroke-width=".85"/>
      ${txt(57, y + 16.6, i + 1, "sw-mini is-accent", "middle", "font-size:10px")}
      ${txt(73, y + 17.5, s, "sw-chip-t")}`, 4);
    if (!last) out += draw(`M57,${y + 27} V${y + 33}`, a + .06, a + .10, ACC, 1.3);
    const ex = exceptions[i];
    if (ex) {
      out += draw(`M344,${y + 13} H378`, a + .05, a + .11, ex.warn ? "rgba(166, 82, 73, .42)" : LINE_M);
      out += tip(380, y + 13, "r", a + .08, a + .12, ex.warn ? "rgba(166, 82, 73, .50)" : LINE_M);
      out += rv(a + .07, a + .16, `${pill(384, y, 264, 26, { fill: ex.warn ? WARN_FILL : "rgba(255, 255, 255, .80)", stroke: ex.warn ? WARN_EDGE : BANNER_EDGE, r: 8 })}
        ${txt(396, y + 17.5, ex.body, ex.warn ? "sw-stage-lbl is-warn" : "sw-slot-s is-dim", "start", "font-size:11px")}`, 3);
    }
    return out;
  }).join("");
  return `<figure class="sw-fig" data-fig="travel" aria-label="Tiled TMX 맵을 Tilemap·충돌체와 포털·스폰 지점·보상 배치 데이터로 가져와 Spawn ID로 찾고, SceneFlowManager가 포털 잠금부터 Fade In·입력 잠금, Additive 로드와 Label Handle 해제, 스폰, 카메라 선배치, BGM 전환, Fade Out·조작 복귀까지 한 순서로 처리하며 이중 전환·최소 로딩 시간·없는 Spawn ID·같은 곡 유지를 예외로 다루는 흐름">
    <svg class="sw-svg" viewBox="0 0 680 364" aria-hidden="true" focusable="false">
      ${glassDefs("swt")}

      <!-- Tiled TMX → Tilemap·충돌체 + 오브젝트 레이어 → Spawn ID -->
      ${glassBox("swt-chip", 40, 30, 104, 28, { r: 8 })}
      ${txt(92, 48.5, "Tiled TMX", "sw-chip-t", "middle")}
      ${draw("M144,44 H160 Q166,44 166,38 V33 Q166,27 172,27 H184", .02, .14, LINE)}${tip(186, 27, "r", .10, .16)}
      ${draw("M160,44 Q166,44 166,50 V57 Q166,63 172,63 H184", .04, .16, LINE)}${tip(186, 63, "r", .12, .18)}
      ${rv(.08, .20, `${glassBox("swt-chip", 190, 14, 150, 26, { r: 8 })}${txt(265, 31.5, "Tilemap · 충돌체", "sw-chip-t", "middle")}`, 3)}
      ${rv(.10, .22, `${glassBox("swt-chip", 190, 50, 186, 26, { r: 8 })}${txt(283, 67.5, "포털 · 스폰 지점 · 보상 배치", "sw-chip-t", "middle")}`, 3)}
      ${draw("M376,63 H402", .16, .24, ACC, 1.35)}${tip(404, 63, "r", .20, .26, ACC_TIP)}
      ${rv(.18, .28, `${glassBox("swt-chip", 408, 50, 112, 26, { r: 8, fill: ACC_FILL, stroke: ACC_EDGE })}${txt(464, 67.5, "Spawn ID 데이터", "sw-chip-t", "middle")}`, 3)}

      <line x1="28" y1="92" x2="652" y2="92" stroke="rgba(124, 142, 158, .18)" stroke-width="1"/>
      ${txt(40, 111, "SceneFlowManager 전환 순서", "sw-slot-h")}
      ${txt(384, 111, "예외 처리", "sw-slot-h is-muted")}
      ${stepHtml}
    </svg>
  </figure>`;
}

/* ───────────────────────────────────────────────────────────────────────────
   5) 체크포인트 ID 동기화(SyncCheckpoints)와 이어하기 분기 · 백업 복원
   ─────────────────────────────────────────────────────────────────────────── */
function checkpointFigureHtml() {
  const xs = [140, 196, 252, 308];
  const idChip = (cx, y, id, { done = false, fresh = false, replay = false, keep = false } = {}) => {
    const accent = fresh || keep;
    const label = `${txt(done || replay ? cx - 6 : cx, y + 17.5, id, accent ? "sw-chip-t" : replay ? "sw-chip-t is-muted" : "sw-chip-t", "middle")}`;
    const mark = done ? check(cx + 9, y + 13) : replay ? `<path d="M${cx + 12.5},${y + 10.2} A4.2,4.2 0 1 0 ${cx + 13},${y + 15.8}" fill="none" stroke="rgba(124, 142, 158, .70)" stroke-width="1.3" stroke-linecap="round"/><path d="M${cx + 10.6},${y + 9.2} L${cx + 13},${y + 10.4} L${cx + 12.4},${y + 7.8}" fill="none" stroke="rgba(124, 142, 158, .70)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>` : "";
    return `${glassBox("swc-chip", cx - 23, y, 46, 26, { r: 8, fill: accent ? ACC_FILL : replay ? "#f6f8fa" : "#ffffff", stroke: accent ? ACC_EDGE : "rgba(34, 52, 68, .08)" })}${label}${mark}`;
  };
  return `<figure class="sw-fig" data-fig="checkpoint" aria-label="A·B·C를 통과한 저장 기록에 X가 A와 B 사이에 추가되면 SyncCheckpoints가 ID 기준으로 현재 순서에 맞춰 A만 통과로 유지하고 X부터 다시 진행시키며, 이어하기는 도입 튜토리얼 완료 여부에 따라 튜토리얼 또는 로드 완료 시점에만 갱신한 마지막 플레이 장면으로 보내고, 저장 파일 손상 시 Easy Save 3 백업본으로 복원하는 흐름">
    <svg class="sw-svg" viewBox="0 0 680 280" aria-hidden="true" focusable="false">
      ${glassDefs("swc")}

      ${txt(28, 55, "저장 기록", "sw-row-lbl")}
      ${idChip(xs[0], 37, "A", { done: true })}${idChip(xs[1], 37, "B", { done: true })}${idChip(xs[2], 37, "C", { done: true })}

      ${draw(`M${xs[0]},64 V92`, .10, .24, LINE)}
      ${draw(`M${xs[1]},64 L${xs[2]},92`, .14, .30, LINE)}
      ${draw(`M${xs[2]},64 L${xs[3]},92`, .18, .34, LINE)}

      ${txt(28, 111, "현재 순서", "sw-row-lbl")}
      ${idChip(xs[0], 93, "A")}
      ${rv(.04, .18, `${idChip(xs[1], 93, "X", { fresh: true })}${txt(xs[1], 87, "추가", "sw-bundle-tag", "middle", "font-size:10.5px")}`, 3)}
      ${idChip(xs[2], 93, "B")}${idChip(xs[3], 93, "C")}

      ${xs.map((x, i) => draw(`M${x},120 V156`, .36 + i * .03, .50 + i * .03, i === 0 ? ACC : LINE_M, i === 0 ? 1.35 : 1.2)).join("")}
      ${rv(.34, .48, txt(340, 142, "SyncCheckpoints", "sw-bundle-tag"))}

      ${txt(28, 177, "불러온 결과", "sw-row-lbl")}
      ${rv(.46, .60, `${idChip(xs[0], 159, "A", { done: true, keep: true })}${idChip(xs[1], 159, "X", { replay: true })}${idChip(xs[2], 159, "B", { replay: true })}${idChip(xs[3], 159, "C", { replay: true })}`, 4)}
      ${rv(.56, .70, `<path d="M118,192 V197 H162 V192" fill="none" stroke="rgba(22, 132, 136, .50)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
        ${txt(140, 212, "연속 통과만 유지", "sw-mini is-accent", "middle", "font-size:10.5px")}
        <path d="M174,192 V197 H330 V192" fill="none" stroke="rgba(124, 142, 158, .46)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
        ${txt(252, 212, "X부터 다시 진행", "sw-mini is-muted", "middle", "font-size:10.5px")}`)}

      <!-- 이어하기 분기 -->
      ${rv(.58, .70, `${glassBox("swc-chip", 510, 30, 92, 26, { r: 8 })}${txt(556, 47.5, "이어하기", "sw-chip-t", "middle")}`, 3)}
      ${draw("M556,57 V75", .62, .70, LINE)}${tip(556, 77, "d", .66, .72)}
      ${rv(.64, .76, `${glassBox("swc-chip", 476, 80, 160, 26, { r: 13 })}${txt(556, 97.5, "도입 튜토리얼 완료?", "sw-chip-t", "middle")}`, 3)}
      ${draw("M556,107 V112 Q556,118 550,118 H504 Q498,118 498,124 V131", .70, .80, LINE_M)}${tip(498, 134, "d", .76, .82, LINE_M)}
      ${draw("M556,112 Q556,118 562,118 H606 Q612,118 612,124 V131", .72, .82, ACC, 1.35)}${tip(612, 134, "d", .78, .84, ACC_TIP)}
      ${rv(.74, .84, `${txt(490, 131, "아니오", "sw-slot-s is-muted", "end", "font-size:10.5px")}${txt(620, 131, "예", "sw-slot-s is-accent", "start", "font-size:10.5px")}`)}
      ${rv(.76, .88, `${glassBox("swc-chip", 452, 138, 92, 26, { r: 8 })}${txt(498, 155.5, "튜토리얼부터", "sw-chip-t", "middle")}`, 3)}
      ${rv(.78, .90, `${glassBox("swc-chip", 552, 138, 120, 26, { r: 8, fill: ACC_FILL, stroke: ACC_EDGE })}${txt(612, 155.5, "마지막 플레이 장면", "sw-chip-t", "middle")}
        ${txt(612, 184, "플레이 장면 로드가", "sw-slot-s is-muted", "middle", "font-size:10.5px")}
        ${txt(612, 198, "끝난 시점에만 갱신", "sw-slot-s is-muted", "middle", "font-size:10.5px")}`, 3)}

      ${banner(236, "예외", "저장 파일 손상 → 백업본에서 직전 기록 복원", .86, .98, { warn: true })}
    </svg>
  </figure>`;
}

function buildEl(html) {
  const tpl = document.createElement("template");
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild;
}

const storyFiguresHtml = {
  state: [stateFigureHtml, bufferFigureHtml],
  hit: [hitFigureHtml],
  monster: [monsterFigureHtml],
  travel: [travelFigureHtml],
  save: [checkpointFigureHtml]
};

export function createStoryFigures(storyKind) {
  const builders = storyFiguresHtml[storyKind];
  return builders ? builders.map(fn => buildEl(fn())) : [];
}

const clamp01 = v => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const easeOut = t => 1 - (1 - t) * (1 - t) * (1 - t);

// 스크롤·재생 진행률(0～1)에 맞춰 선 그리기와 요소 드러내기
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
        return { el, a, b, dy: Number(el.dataset.dy || 0) };
      })
    };
  }
  for (const d of fig._cache.draws) {
    const t = easeOut(seg(p, d.a, d.b));
    d.el.style.strokeDashoffset = (1 - t).toFixed(4);
    d.el.style.opacity = t > .005 ? "1" : "0";
  }
  for (const r of fig._cache.reveals) {
    const t = easeOut(seg(p, r.a, r.b));
    r.el.style.opacity = t.toFixed(4);
    if (r.dy) r.el.style.transform = `translateY(${((1 - t) * r.dy).toFixed(2)}px)`;
  }
}
