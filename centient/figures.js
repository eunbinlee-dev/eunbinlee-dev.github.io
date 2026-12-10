// 핵심 구현 도식: 전체 구성과 같은 플로팅 글래스 세라믹 카드·은은한 골드 앰버/슬레이트 선
// 도식 안 모듈·개념 이름은 본문과 전체 구성 블록 표기를 그대로 사용

const EM = {
  line: "rgba(176, 130, 30, .54)",
  head: "rgba(176, 130, 30, .64)",
  edge: "rgba(176, 130, 30, .28)",
  soft: "#fcf8ec",
  chip: "#f5ead0",
  dot: "#b0821e",
  ink: "#876212"
};
const SLATE = {
  line: "rgba(124, 142, 158, .54)",
  head: "rgba(124, 142, 158, .58)",
  dash: "rgba(136, 154, 170, .46)",
  edge: "rgba(34, 52, 68, .08)",
  band: "rgba(224, 233, 241, .36)",
  grid: "rgba(124, 142, 158, .16)"
};
// 거절·실패 표시는 강조색(골드 앰버)과 구분되는 벽돌색
const WARN = { edge: "rgba(160, 66, 50, .52)", ink: "#9c3b2d", soft: "rgba(160, 66, 50, .06)" };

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

function glassBox(filterId, x, y, w, h, { r = 11, fill = "#ffffff", stroke = SLATE.edge, sw = .9 } = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" filter="url(#${filterId})"/>`;
}
const accentBox = (f, x, y, w, h) => glassBox(f, x, y, w, h, { fill: EM.soft, stroke: EM.edge, sw: .95 });

// 선과 화살촉. 진행률 구간 [a, b]에 그려지고 화살촉은 끝 무렵 나타남
function line(d, [a, b], { accent = false, dashed = false } = {}) {
  const stroke = accent ? EM.line : dashed ? SLATE.dash : SLATE.line;
  const width = accent ? 1.45 : 1.25;
  if (dashed) return `<path class="sw-reveal" data-reveal="${a},${b}" d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="4 3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<path class="sw-draw" data-draw="${a},${b}" pathLength="1" d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function head(x, y, dir, [a, b], { accent = false, dashed = false } = {}) {
  const shapes = {
    right: `M${x - 4.5},${y - 3.2} L${x + .5},${y} L${x - 4.5},${y + 3.2}`,
    left: `M${x + 4.5},${y - 3.2} L${x - .5},${y} L${x + 4.5},${y + 3.2}`,
    down: `M${x - 3.2},${y - 4.5} L${x},${y + .5} L${x + 3.2},${y - 4.5}`,
    up: `M${x - 3.2},${y + 4.5} L${x},${y - .5} L${x + 3.2},${y + 4.5}`
  };
  const stroke = accent ? EM.head : dashed ? SLATE.dash : SLATE.head;
  return `<path class="sw-reveal" data-reveal="${a},${b}" d="${shapes[dir]}" fill="none" stroke="${stroke}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const reveal = ([a, b], body, dy = 0) => `<g class="sw-reveal" data-reveal="${a},${b}"${dy ? ` data-dy="${dy}"` : ""}>${body}</g>`;

function pill(cx, y, w, h, text, { fill = "#f1f5f8", stroke = "", cls = "sw-chip-t", size = 10.5, dashed = false } = {}) {
  const border = dashed ? ` stroke="rgba(136, 154, 170, .46)" stroke-width=".9" stroke-dasharray="3.5 3"` : stroke ? ` stroke="${stroke}" stroke-width=".85"` : "";
  return `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"${border}/>
    <text class="${cls}" x="${cx}" y="${y + h / 2 + 3.8}" text-anchor="middle" style="font-size:${size}px">${text}</text>`;
}
const accentPill = (cx, y, w, h, text, size = 10.5) => pill(cx, y, w, h, text, { fill: EM.chip, stroke: EM.edge, cls: "sw-chip-t is-accent", size });
const checkMark = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="6.4" fill="${EM.chip}" stroke="${EM.edge}" stroke-width=".8"/>
  <path d="M${cx - 2.8},${cy + .1} L${cx - .8},${cy + 2.1} L${cx + 2.9},${cy - 1.9}" fill="none" stroke="${EM.ink}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>`;

function figure(kind, height, label, body) {
  return `<figure class="sw-fig" data-fig="${kind}" style="--fig-h:${height}" aria-label="${label}">
    <svg class="sw-svg" viewBox="0 0 680 ${height}" aria-hidden="true" focusable="false">${body}</svg>
  </figure>`;
}

const tx = (x, y, s, { cls = "sw-slot-s is-dim", anchor = "start", size = 10.5, fill = "" } = {}) =>
  `<text class="${cls}" x="${x}" y="${y}"${anchor === "start" ? "" : ` text-anchor="${anchor}"`} style="font-size:${size}px${fill ? `;fill:${fill}` : ""}">${s}</text>`;
const warnTx = (x, y, s, anchor = "start", size = 10.5) => tx(x, y, s, { cls: "sw-slot-s", anchor, size, fill: WARN.ink });
const xMark = (cx, cy, f) => `<circle cx="${cx}" cy="${cy}" r="8.5" fill="#ffffff" stroke="${WARN.edge}" stroke-width="1.15" filter="url(#${f})"/>
  <path d="M${cx - 2.8},${cy - 2.8} L${cx + 2.8},${cy + 2.8} M${cx + 2.8},${cy - 2.8} L${cx - 2.8},${cy + 2.8}" stroke="${WARN.ink}" stroke-width="1.35" stroke-linecap="round"/>`;
const warnPill = (cx, y, w, h, text, size = 10) => `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#ffffff" stroke="${WARN.edge}" stroke-width=".95"/>
  ${warnTx(cx, y + h / 2 + 3.6, text, "middle", size)}`;

// 가로 화살표 한 줄과 가운데 위 라벨
function msg(from, to, y, text, [a, b], { accent = false, dashed = false, warn = false } = {}) {
  const dir = to > from ? 1 : -1;
  const x0 = from + dir * 4, x1 = to - dir * 6;
  const label = warn
    ? warnTx((from + to) / 2, y - 7, text, "middle")
    : tx((from + to) / 2, y - 7, text, { cls: `sw-slot-s ${accent ? "is-accent" : "is-dim"}`, anchor: "middle" });
  return `${line(`M${x0},${y} H${x1}`, [a, b], { accent, dashed })}${head(x1 + dir, y, dir > 0 ? "right" : "left", [b - .06, b], { accent, dashed })}
    ${reveal([a + .02, b], label)}`;
}

/* 1) 단방향 추출·압축: Unity 단일 Village 씬 → 장면·격자 추출 → 메시 압축 → Three.js 한 버퍼 조립. 하단은 AI 협업 작성과 직접 검증 기준 */
function exportFigure() {
  const f = "sex-card";
  const X = [20, 184, 348, 512], CW = 148, CH = 62, Y = 46;
  const card = (x, title, code, [a, b], accent = false) => reveal([a, b], `
    ${accent ? accentBox(f, x, Y, CW, CH) : glassBox(f, x, Y, CW, CH)}
    <text class="sw-mini" x="${x + 12}" y="${Y + 25}">${title}</text>
    ${tx(x + 12, Y + 44, code, { cls: "sw-slot-s is-accent", size: 9.8 })}
  `, 4);
  const arrow = (x0, x1, [a, b], dashed = false) => `${line(`M${x0 + 3},${Y + CH / 2} H${x1 - 5}`, [a, b], { accent: true, dashed })}${head(x1 - 4, Y + CH / 2, "right", [b - .04, b], { accent: true, dashed })}`;
  const note = (x, text, [a, b]) => reveal([a, b], pill(x + CW / 2, Y + 74, CW, 24, text, { fill: "#ffffff", stroke: SLATE.edge, size: 9.6 }), 3);
  return figure("export", 254, "Unity 단일 원본 Village 씬에서 VillageSceneExport가 Z 부호·감김 변환과 24 m 공간 묶음으로 메시와 0.125 m 보행 격자를 추출하고, pack_scene_geometry.py가 정점 중복을 합쳐 95.45 MB를 55.54 MB 단일 버퍼 v2로 압축하면 unity-world.js가 웹 데모 장면을 조립하는 단방향 파이프라인. 변환 도구는 AI와 협업해 작성하고 동일 시점 촬영 대조·실제 보행·scene.test.mjs로 직접 검증", `
    ${glassDefs("sex")}
    ${card(X[0], "Unity 원본 씬", "Village.unity", [.02, .14], true)}
    ${note(X[0], "단일 원본 (1 m 기준)", [.08, .18])}
    ${arrow(X[0] + CW, X[1], [.14, .22], true)}

    ${card(X[1], "장면·격자 추출", "VillageSceneExport", [.18, .30])}
    ${note(X[1], "좌표 변환 (24 m 묶음)", [.24, .34])}
    ${arrow(X[1] + CW, X[2], [.30, .38], true)}

    ${card(X[2], "메시 압축", "pack_scene_geometry", [.34, .46])}
    ${note(X[2], "정점 합침 (95→55 MB)", [.40, .50])}
    ${arrow(X[2] + CW, X[3], [.46, .54])}

    ${card(X[3], "웹 장면 조립", "unity-world.js", [.50, .62], true)}
    ${note(X[3], "단일 버퍼 (60 FPS)", [.56, .66])}

    ${reveal([.68, .86], `
      ${glassBox(f, 20, 166, 640, 74)}
      ${tx(36, 192, "AI 협업 작성", { cls: "sw-slot-s is-muted", size: 10.5 })}
      ${[[142, "좌표·감김 변환"], [328, "정점 합침 v2 압축"], [502, "결정적 gzip 빌드"]].map(([x, t]) => `
        <circle cx="${x}" cy="188" r="4.8" fill="#eef2f6" stroke="${SLATE.dash}" stroke-width=".9"/>
        ${tx(x + 12, 192, t, { cls: "sw-slot-s is-dim", size: 10 })}`).join("")}
      <line x1="36" y1="204" x2="644" y2="204" stroke="${SLATE.grid}" stroke-width=".9"/>
      ${tx(36, 225, "직접 검증", { cls: "sw-slot-s is-accent", size: 10.5 })}
      ${checkMark(142, 221)}${tx(154, 225, "동일 시점 촬영 대조", { size: 10 })}
      ${checkMark(328, 221)}${tx(340, 225, "실제 보행 및 카메라", { size: 10 })}
      ${checkMark(502, 221)}${tx(514, 225, "scene.test.mjs", { size: 10 })}
    `, 4)}
  `);
}

/* 2) 이야기 재개 순서: 앱을 다시 열면 5장부터 역순 탐색하고, 누락 데이터 역검증·원자적 보상 확정 후 복원 */
function resumeFigure() {
  const f = "srs-card";
  const BX = 24, BW = 278, RH = 28, STEP = 40, Y0 = 52, OX = 338, OW = 318;
  const rungs = [
    ["5장 마지막 산책", "장별 중단 키"],
    ["4장 그림일기", "일기·답 역검증"],
    ["3장 수거차 알바", "보상 원자 확정"],
    ["2장 대종 오락실", "단계·쪽 복원"],
    ["1장 첫 등교", "구간 값 복원"],
    ["보행 위치 · 새 게임", "checkpoint.v1"]
  ];
  const ry = i => Y0 + i * STEP;
  const p = i => .06 + i * .1;
  const rung = (i, [name, sub]) => reveal([p(i), p(i) + .08], `
    ${i < 5 ? glassBox(f, BX, ry(i), BW, RH, { r: 8.5 }) : `<rect x="${BX}" y="${ry(i)}" width="${BW}" height="${RH}" rx="8.5" fill="#ffffff" stroke="${SLATE.edge}" stroke-width=".9"/>`}
    <text class="sw-mini" x="${BX + 13}" y="${ry(i) + 18.5}">${name}</text>
    ${tx(BX + BW - 12, ry(i) + 18.5, sub, { cls: `sw-slot-s ${i < 5 ? "is-accent" : "is-dim"}`, anchor: "end", size: 9.8 })}
  `, 3);
  const down = i => `${line(`M${BX + 32},${ry(i) + RH + 2} V${ry(i + 1) - 4}`, [p(i) + .05, p(i) + .1], { dashed: true })}${head(BX + 32, ry(i + 1) - 3, "down", [p(i) + .08, p(i) + .1], { dashed: true })}`;
  const side = (i, text, [a, b], check = false) => reveal([a, b], `
    ${glassBox(f, OX, ry(i), OW, RH, check ? { r: 8.5, fill: EM.soft, stroke: EM.edge, sw: .95 } : { r: 8.5 })}
    ${tx(OX + 13, ry(i) + 18.5, text, { cls: check ? "sw-slot-s is-accent" : "sw-slot-s is-dim", size: 9.8 })}
  `, 3);
  const out = (i, [a, b], accent = true) => `${line(`M${BX + BW + 4},${ry(i) + RH / 2} H${OX - 6}`, [a, b], { accent })}${head(OX - 5, ry(i) + RH / 2, "right", [b - .04, b], { accent })}`;
  return figure("resume", 342, "앱 재실행 시 VillageWorld가 5장부터 1장 순으로 중단 지점을 역순 탐색하고, 4장은 일기·답 누락 시 선택 직전으로 롤백, 3장은 확정된 보상을 중복 지급하지 않고 결과 단계로 열며, 중단 이야기가 없으면 checkpoint.v1 보행 복귀나 새 게임으로 진입하는 구조. 2～5장 단계는 100·200·300·400번대 고정 구간 ID 사용", `
    ${glassDefs("srs")}
    ${reveal([.0, .08], pill(BX + BW / 2, 12, 212, 24, "앱 재실행 시 역순 탐색"), 3)}
    ${line(`M${BX + BW / 2},36 V${Y0 - 4}`, [.03, .08], { accent: true })}${head(BX + BW / 2, Y0 - 3, "down", [.06, .09], { accent: true })}
    ${rungs.map((r, i) => rung(i, r)).join("")}
    ${rungs.slice(0, -1).map((_, i) => down(i)).join("")}
    ${reveal([p(0) + .05, p(0) + .11], tx(BX + 42, ry(0) + RH + 10.5, "없으면 다음", { cls: "sw-slot-s is-muted", size: 9.2 }))}

    ${[0, 1, 2, 3, 4].map(i => out(i, [p(i) + .04, p(i) + .1], true)).join("")}
    ${out(5, [.58, .66], false)}
    ${side(0, "저장한 단계와 대사 쪽부터 재개", [.12, .20])}
    ${side(1, "누락된 일기·답 감지 → 이전 선택 단계로 롤백", [.22, .32], true)}
    ${side(2, "보상 원자 확정 → 재진입 시 결과 단계로", [.32, .42], true)}
    ${side(3, "저장한 단계부터 재개", [.42, .50])}
    ${side(4, "기존 선택 답 유지한 채 재개", [.52, .60])}
    ${side(5, "가까운 시작점으로 안전 복귀", [.62, .72])}

    ${reveal([.74, .90], `
      ${glassBox(f, 24, 294, 632, 38, { r: 9.5 })}
      <text class="sw-mini" x="38" y="317">장별 고정 구간 ID</text>
      ${["1장 순번", "2장 100", "3장 200", "4장 300", "5장 400"].map((t, k) => k === 0
        ? pill(214 + k * 76, 302, 66, 22, t, { fill: "#f3f6f9", stroke: SLATE.edge, size: 9.6 })
        : accentPill(214 + k * 76, 302, 66, 22, t, 9.6)).join("")}
    `, 3)}
  `);
}

/* 3) 점유와 반환: 이야기 연출 동안 마을 시계·주민·공용 차량을 빌리고 반환 시 현재 시각 경로로 복귀 */
function borrowFigure() {
  const B0 = 156, B1 = 248, D0 = 260, D1 = 460, A0 = 472, A1 = 656;
  const lane = (cy, name, sub, [a, b]) => reveal([a, b], `
    <rect x="24" y="${cy - 21}" width="632" height="42" rx="10" fill="${SLATE.band}"/>
    <text class="sw-mini" x="36" y="${cy - 2}">${name}</text>
    ${tx(36, cy + 12, sub, { cls: "sw-slot-s is-muted", size: 9.4 })}
  `);
  const bar = (x0, x1, cy, l1, l2, kind, [a, b]) => {
    const h = l2 ? 32 : 24;
    const style = kind === "accent" ? `fill="${EM.chip}" stroke="${EM.edge}" stroke-width=".9"`
      : kind === "warn" ? `fill="#ffffff" stroke="${WARN.edge}" stroke-width="1"`
      : `fill="#ffffff" stroke="${SLATE.line}" stroke-width=".9"`;
    const cls = kind === "accent" ? "sw-slot-s is-accent" : "sw-slot-s is-dim";
    const t1 = kind === "warn" ? warnTx((x0 + x1) / 2, l2 ? cy - 3 : cy + 3.6, l1, "middle", 9.8)
      : tx((x0 + x1) / 2, l2 ? cy - 3 : cy + 3.6, l1, { cls, anchor: "middle", size: 9.8 });
    return reveal([a, b], `
      <rect x="${x0}" y="${cy - h / 2}" width="${x1 - x0}" height="${h}" rx="7" ${style}/>
      ${t1}${l2 ? tx((x0 + x1) / 2, cy + 10.5, l2, { cls: "sw-slot-s is-muted", anchor: "middle", size: 9.2 }) : ""}
    `, 3);
  };
  const L = [80, 130, 180, 244];
  return figure("borrow", 276, "연출 구간 동안 마을 시계는 단계별로 고정되고, 주민은 storyControlled 점유로 시간표 이동만 멈춘 채 발 위치를 유지하다 반환 시 현재 시각 경로로 복귀하며, 공용 차량은 출발 연출을 보류했다 반환 후 출발하는 점유·반환 프로토콜. 비점유 일반 활동은 종료 시각에 즉시 마감", `
    ${glassDefs("sbr")}
    ${reveal([.0, .1], `
      <rect x="${D0 - 4}" y="50" width="${D1 - D0 + 8}" height="158" rx="10" fill="${EM.soft}" stroke="${EM.edge}" stroke-width=".9"/>
      ${tx((B0 + B1) / 2, 36, "점유 전", { cls: "sw-slot-s is-muted", anchor: "middle", size: 10 })}
      ${tx((D0 + D1) / 2, 36, "연출 점유 (Borrow)", { cls: "sw-slot-s is-accent", anchor: "middle", size: 10.5 })}
      ${tx((A0 + A1) / 2, 36, "반환 후 (Release)", { cls: "sw-slot-s is-muted", anchor: "middle", size: 10 })}
    `)}
    ${lane(L[0], "마을 시계", "핵심 등교 구간", [.04, .12])}
    ${lane(L[1], "주민 일과", "7일 시간표 NPC", [.06, .14])}
    ${lane(L[2], "공용 차량", "시간대 활동 개체", [.08, .16])}

    ${bar(B0, B1, L[0], "시계 진행", "", "", [.12, .20])}
    ${bar(D0, D1, L[0], "단계별 시각 고정", "조명 및 일과 이탈 차단", "accent", [.24, .34])}
    ${bar(A0, A1, L[0], "마을 시계 재개", "", "", [.50, .60])}

    ${bar(B0, B1, L[1], "시간표 이동", "", "", [.14, .22])}
    ${bar(D0, D1, L[1], "storyControlled 점유", "이동 중지 (발 위치 유지)", "accent", [.28, .38])}
    ${bar(A0, A1, L[1], "현재 시각 경로 재탐색", "밀린 시간 완만 추격", "", [.54, .64])}

    ${bar(B0, B1, L[2], "활동 대기", "", "", [.16, .24])}
    ${bar(D0, D1, L[2], "출발 연출 보류", "반환 전까지 종료 유예", "accent", [.32, .42])}
    ${bar(A0, A1, L[2], "반환 후 정상 출발", "", "", [.58, .68])}

    ${reveal([.68, .78], `
      <line x1="24" y1="216" x2="656" y2="216" stroke="${SLATE.grid}" stroke-width="1"/>
      <rect x="24" y="${L[3] - 21}" width="632" height="42" rx="10" fill="${WARN.soft}"/>
      <text class="sw-mini" x="36" y="${L[3] - 2}">일반 활동</text>
      ${tx(36, L[3] + 12, "연출 비점유", { cls: "sw-slot-s is-muted", size: 9.4 })}
    `)}
    ${bar(B0, B1, L[3], "활동 시작", "", "", [.72, .80])}
    ${bar(D0, A1, L[3], "종료 시각 도달 시 즉시 마감 및 차량 출발", "", "warn", [.78, .90])}
  `);
}

/* 4) 복귀 구역: 예시 격자에서 시작점 3곳이 보행 거리로 칸을 나눔. 모든 라벨을 불투명 배지로 띄워 건물·칸 겹침 제거 */
function spawnFigure() {
  const f = "ssp-card";
  const C = 22, Rn = 12, S = 14, GX = 24, GY = 40;
  const blocked = new Set();
  const block = (c0, c1, r0, r1) => { for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) blocked.add(r * C + c); };
  block(11, 11, 0, 10);  // 담장(맨 아래 한 줄만 열림)
  block(3, 6, 1, 3);     // 건물
  block(15, 19, 0, 0); block(15, 15, 1, 3); block(19, 19, 1, 3); block(15, 19, 4, 4); // 막힌 마당 둘레
  const pocket = new Set();
  for (let c = 16; c <= 18; c++) for (let r = 1; r <= 3; r++) pocket.add(r * C + c);
  const seeds = [[2, 9, "집 앞"], [14, 6, "정문 밖"], [20, 10, "사진관 앞"]];
  const fills = ["#f2e2ba", "#d9e6f2", "#d5ede0"];
  const edges = ["rgba(176, 130, 30, .62)", "rgba(79, 134, 168, .62)", "rgba(47, 143, 98, .58)"];
  // 8방향 다익스트라: 대각선은 양옆 칸도 지날 수 있을 때만
  const open = (c, r) => c >= 0 && r >= 0 && c < C && r < Rn && !blocked.has(r * C + c) && !pocket.has(r * C + c);
  const dist = new Array(C * Rn).fill(Infinity), owner = new Array(C * Rn).fill(-1);
  const queue = [];
  seeds.forEach(([c, r], i) => { dist[r * C + c] = 0; owner[r * C + c] = i; queue.push([0, c, r]); });
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [d, c, r] = queue.shift();
    if (d > dist[r * C + c]) continue;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const nc = c + dc, nr = r + dr;
      if (!open(nc, nr)) continue;
      if (dc && dr && !(open(c + dc, r) && open(c, r + dr))) continue;
      const nd = d + Math.hypot(dc, dr), k = nr * C + nc;
      if (nd < dist[k] - 1e-9) { dist[k] = nd; owner[k] = owner[r * C + c]; queue.push([nd, nc, nr]); }
    }
  }
  for (const k of pocket) {
    const c = k % C, r = Math.floor(k / C);
    let best = Infinity;
    for (let j = 0; j < C * Rn; j++) {
      if (owner[j] < 0 || pocket.has(j)) continue;
      const d = Math.hypot(j % C - c, Math.floor(j / C) - r);
      if (d < best) { best = d; owner[k] = owner[j]; }
    }
  }
  const cx = c => GX + c * S, cy = r => GY + r * S;
  let cells = "";
  for (let r = 0; r < Rn; r++) for (let c = 0; c < C; c++) {
    const k = r * C + c;
    const fill = blocked.has(k) ? "#c4cacf" : fills[owner[k]];
    cells += `<rect x="${cx(c) + .6}" y="${cy(r) + .6}" width="${S - 1.2}" height="${S - 1.2}" rx="2" fill="${fill}"${pocket.has(k) ? ` stroke="${edges[owner[k]]}" stroke-width="1"` : ""}/>`;
  }
  const X = [10, 3];
  const mid = (c, r) => [cx(c) + S / 2, cy(r) + S / 2];
  const [xx, xy] = mid(...X), [bx, by] = mid(seeds[1][0], seeds[1][1]);
  const walk = [mid(10, 3), mid(9, 4), mid(8, 5), mid(7, 6), mid(6, 7), mid(5, 8), mid(4, 9), mid(3, 9), mid(2, 9)];
  const steps = [
    "이웃 칸 연결 (높이 차 235 mm 이하)",
    "대각선은 양옆 칸도 지날 수 있을 때만",
    "시작점 6곳 동시 다익스트라 탐색",
    "닿지 않는 칸 → 가장 가까운 연결 칸"
  ];
  const maps = [["학교 안", "정문 밖"], ["방 안", "출입구가 속한 구역"], ["야외", "저장 위치의 구역"], ["손상 기록", "집 앞"]];
  return figure("spawn", 282, "예시 보행 격자에서 세 시작점이 걸어서 가는 거리로 칸을 나누고, 담장 바로 옆 칸은 직선으로 가까운 정문 밖이 아니라 걸어서 가까운 집 앞 구역에 속하며, 막힌 마당은 가장 가까운 연결 칸의 구역을 따르는 spawn_regions.py 구역 나누기와 안전 복귀 분기", `
    ${glassDefs("ssp")}
    ${reveal([.04, .3], cells)}
    ${seeds.map(([c, r, name], i) => {
      const [sx, sy] = mid(c, r);
      const lx = Math.min(Math.max(sx, GX + 34), GX + C * S - 34);
      return reveal([.24 + i * .04, .34 + i * .04], `
        <circle cx="${sx}" cy="${sy}" r="5" fill="#ffffff" stroke="${i === 0 ? EM.dot : SLATE.line}" stroke-width="1.6"/>
        ${pill(lx, sy + 9, 62, 18, name, { fill: "#ffffff", stroke: SLATE.edge, size: 9.5 })}
      `, 3);
    }).join("")}
    ${reveal([.38, .46], tx(cx(16) + 21, cy(0) - 5, "막힌 마당", { cls: "sw-slot-s is-muted", anchor: "middle", size: 9.5 }))}

    ${line(`M${xx},${xy} L${bx},${by}`, [.46, .56], { dashed: true })}
    ${reveal([.50, .58], warnPill((xx + bx) / 2 + 28, (xy + by) / 2 - 22, 62, 18, `직선 ${Math.hypot(seeds[1][0] - X[0], seeds[1][1] - X[1])}칸`, 9.2))}
    ${line(walk.map((pt, i) => `${i ? "L" : "M"}${pt[0]},${pt[1]}`).join(" "), [.56, .70], { accent: true })}
    ${reveal([.56, .64], `<circle cx="${xx}" cy="${xy}" r="4.2" fill="${EM.dot}"/>`)}
    ${reveal([.64, .72], pill(cx(7.8), cy(8.4), 112, 19, `걸어서 ${dist[X[1] * C + X[0]].toFixed(1)}칸 → 집 앞`, { fill: "#ffffff", stroke: EM.edge, cls: "sw-chip-t is-accent", size: 9.2 }))}

    ${steps.map((s, i) => reveal([.10 + i * .08, .20 + i * .08], `
      <circle cx="${376}" cy="${48 + i * 26}" r="8" fill="${EM.chip}" stroke="${EM.edge}" stroke-width=".8"/>
      ${tx(376, 51.5 + i * 26, String(i + 1), { cls: "sw-slot-s is-accent", anchor: "middle", size: 9.5 })}
      ${tx(392, 52 + i * 26, s, { size: 10 })}
    `)).join("")}
    ${reveal([.72, .84], `
      ${glassBox(f, 362, 154, 294, 118)}
      ${tx(376, 174, "안전 복귀 분기", { cls: "sw-slot-s is-accent", size: 10.2 })}
      ${maps.map(([k, v], i) => `${tx(376, 198 + i * 21, k, { size: 10 })}${tx(458, 198 + i * 21, "→", { cls: "sw-slot-s is-muted", size: 10 })}${tx(476, 198 + i * 21, v, { cls: "sw-slot-s is-dim", size: 10 })}`).join("")}
    `, 4)}
    ${reveal([.80, .90], tx(GX, 240, "색상: 가까운 시작점 / 회색: 이동 불가", { cls: "sw-slot-s is-muted", size: 9.5 }))}
  `);
}

/* 5) 이동 허용량: room.mjs 규칙(초당 7.5 m 회복 · 상한 5.2 m) 모의 그래프. 6 m 거절 배지를 빈 영역으로 내려 선 겹침 제거 */
function budgetFigure() {
  const X0 = 66, X1 = 650, YT = 54, YB = 180, TMAX = 2250;
  const tx0 = t => X0 + t / TMAX * (X1 - X0);
  const yv = v => YB - v / 5.2 * (YB - YT);
  const phases = [[600, 6.2, 0], [75, 6.2, 6], [1500, 12, 0]];
  let b = 5.2, last = 0, sx = 0, cxp = 0, corrected = -1e9, t = 0;
  const pts = [[0, 5.2]], ev = [];
  for (const [dur, speed, tele] of phases) {
    const end = t + dur;
    let first = true;
    while (t < end) {
      t += 75;
      cxp += tele && first ? tele : speed * .075;
      first = false;
      b = Math.min(5.2, b + (t - last) * .0075);
      last = t;
      pts.push([t, b]);
      const d = cxp - sx;
      if (d > b) {
        if (t - corrected >= 250) { corrected = t; cxp = sx; ev.push([t, "correct"]); } else ev.push([t, "reject"]);
      } else { b -= d; sx = cxp; pts.push([t, b]); ev.push([t, "ok"]); }
    }
  }
  const prog = tt => .12 + tt / TMAX * .7;
  const path = pts.map(([tt, v], i) => `${i ? "L" : "M"}${tx0(tt).toFixed(1)},${yv(v).toFixed(1)}`).join(" ");
  const LY = 216;
  const teleX = tx0(675);
  return figure("budget", 284, "room.mjs가 이동 허용량을 초당 7.5 m씩 상한 5.2 m까지 채우고 75 ms마다 받은 이동 거리만큼 쓰는 그래프. 6.2 m/s 달리기는 상한 근처를 유지하고, 6 m 순간이동은 허용량을 넘어 버리고 correct를 보내며, 속도값은 정상으로 보내며 실제로 초당 12 m씩 움직이면 허용량이 줄다 바닥나 거절되고 교정은 250 ms에 한 번만 보냄", `
    ${reveal([.0, .1], `
      ${[0, 2.6, 5.2].map(v => `<line x1="${X0}" y1="${yv(v)}" x2="${X1}" y2="${yv(v)}" stroke="${SLATE.grid}" stroke-width="1"${v ? ` stroke-dasharray="2 3"` : ""}/>
        ${tx(X0 - 8, yv(v) + 3.5, `${v} m`, { cls: "sw-slot-s is-muted", anchor: "end", size: 9.5 })}`).join("")}
      ${[0, 500, 1000, 1500, 2000].map(tt => tx(tx0(tt), 254, tt ? `${tt / 1000}초` : "0", { cls: "sw-slot-s is-muted", anchor: "middle", size: 9.5 })).join("")}
      ${tx(X0, 30, "이동 허용량", { cls: "sw-mini" })}
      ${tx(X0 + 82, 30, "초당 7.5 m 회복 (상한 5.2 m)", { cls: "sw-slot-s is-muted", size: 10 })}
    `)}
    ${reveal([.06, .14], `
      ${tx(tx0(300), YT - 8, "정상 달리기 (상한 유지)", { cls: "sw-slot-s is-dim", anchor: "middle", size: 10 })}
      ${tx(tx0(1450), YT - 8, "비정상 고속 이동 (12 m/s)", { cls: "sw-slot-s is-dim", anchor: "middle", size: 10 })}
    `)}
    <path class="sw-draw" data-draw=".12,.82" pathLength="1" d="${path}" fill="none" stroke="${EM.line}" stroke-width="1.5" stroke-linejoin="round"/>
    ${reveal([.1, .16], `<line x1="${X0}" y1="${LY}" x2="${X1}" y2="${LY}" stroke="${SLATE.grid}" stroke-width="1"/>`)}
    ${ev.map(([tt, k]) => {
      const x = tx0(tt).toFixed(1);
      const body = k === "ok" ? `<circle cx="${x}" cy="${LY}" r="2.6" fill="${EM.dot}" opacity=".75"/>`
        : `<path d="M${x - 3.2},${LY - 3.2} L${+x + 3.2},${LY + 3.2} M${+x + 3.2},${LY - 3.2} L${x - 3.2},${LY + 3.2}" stroke="${WARN.ink}" stroke-width="1.3" stroke-linecap="round"/>`;
      return reveal([prog(tt), prog(tt) + .03], body);
    }).join("")}
    ${ev.filter(([, k]) => k === "correct").map(([tt]) => reveal([prog(tt) + .01, prog(tt) + .06], `
      <line x1="${tx0(tt)}" y1="${LY - 8}" x2="${tx0(tt)}" y2="${YB + 4}" stroke="${WARN.edge}" stroke-width="1" stroke-dasharray="2 2"/>
      ${warnPill(tx0(tt), LY + 8, 54, 18, "correct", 9.5)}
    `, 3)).join("")}
    ${reveal([prog(675), prog(675) + .06], `
      <line x1="${teleX}" y1="${yv(5.2) + 4}" x2="${teleX}" y2="${yv(2.5) - 10}" stroke="${WARN.edge}" stroke-width="1" stroke-dasharray="2 2"/>
      ${warnPill(teleX, yv(2.5) - 10, 108, 20, "상한 초과 → 버림", 9.4)}
    `)}
    ${reveal([prog(1950), prog(1950) + .06], warnTx(tx0(1960), LY - 13, "교정 생략", "middle", 9.4))}
    ${reveal([.86, .96], `
      <circle cx="${X0 + 4}" cy="272" r="2.6" fill="${EM.dot}" opacity=".75"/>${tx(X0 + 12, 275.5, "받은 이동", { size: 9.5 })}
      <path d="M${X0 + 80},268.8 L${X0 + 86.4},275.2 M${X0 + 86.4},268.8 L${X0 + 80},275.2" stroke="${WARN.ink}" stroke-width="1.3" stroke-linecap="round"/>${tx(X0 + 94, 275.5, "버린 이동", { size: 9.5 })}
    `)}
  `);
}

/* 6) 하이브리드 호스팅과 실측 지연 개선: Cloudflare 단독 경유 vs Namecheap Stellar 직접 원점 + Cloudflare 레지스트리 분리 */
function hostingFigure() {
  const f = "shs-card";
  const rows = [
    ["이동 전달 중앙값", 280, "1,052 ms", 26, "98 ms", "10.7배 단축"],
    ["실시간 방 입장", 280, "3,285 ms", 36, "414 ms", "7.9배 단축"],
    ["첫 화면 로딩", 280, "15.9초", 152, "8.6초", "1.8배 단축"]
  ];
  const barRow = ([name, bw, bt, aw, at, badge], i) => {
    const y0 = 190 + i * 33;
    const t0 = .42 + i * .12;
    return reveal([t0, t0 + .14], `
      <text class="sw-mini" x="36" y="${y0 + 16}">${name}</text>
      <rect x="160" y="${y0}" width="${bw}" height="9" rx="4.5" fill="#d7e0e8"/>
      ${tx(160 + bw + 8, y0 + 7.5, bt, { cls: "sw-slot-s is-muted", size: 9.2 })}
      <rect x="160" y="${y0 + 13}" width="${aw}" height="10" rx="5" fill="${EM.dot}" opacity=".85"/>
      ${tx(160 + aw + 8, y0 + 21, at, { cls: "sw-slot-s is-accent", size: 9.6 })}
      ${accentPill(590, y0 + 2, 104, 20, badge, 9.5)}
    `, 3);
  };
  return figure("hosting", 300, "초기 Cloudflare Workers·Durable Objects 단독 운영은 한국 회선이 PDX·SEA를 경유해 이동 전달 1,052 ms, 방 입장 3,285 ms, 첫 로딩 15.9초였으나, 정적 해시 자산과 Node.js 방 서버를 Namecheap Stellar 직접 원점으로 이전하고 Cloudflare Workers는 활성 SHA 레지스트리·즉시 롤백으로 분리해 이동 전달 98 ms, 방 입장 414 ms, 첫 로딩 8.6초로 개선한 비교 도식", `
    ${glassDefs("shs")}
    ${reveal([.0, .14], `
      ${glassBox(f, 20, 14, 286, 122, { stroke: WARN.edge, sw: .95 })}
      ${warnTx(34, 34, "이전 (Cloudflare 단독)", "start", 10.2)}
      ${pill(68, 52, 72, 24, "한국 접속", { fill: "#f3f6f9", stroke: SLATE.edge, size: 9.4 })}
      ${pill(164, 52, 80, 24, "PDX·SEA 경유", { fill: WARN.soft, stroke: WARN.edge, cls: "sw-chip-t", size: 9.2 })}
      ${pill(256, 52, 72, 24, "Worker·DO", { fill: "#f3f6f9", stroke: SLATE.edge, size: 9.2 })}
      ${tx(34, 102, "해외 데이터센터 우회로 왕복 지연", { cls: "sw-slot-s is-muted", size: 9.4 })}
      ${tx(34, 118, "대용량 정적 자산 전송 병목", { cls: "sw-slot-s is-muted", size: 9.4 })}
    `, 3)}
    ${line("M106,64 H121", [.08, .16])}${head(122, 64, "right", [.14, .18])}
    ${line("M206,64 H217", [.12, .20])}${head(218, 64, "right", [.18, .22])}

    ${reveal([.16, .30], `
      ${accentBox(f, 322, 14, 338, 122)}
      ${tx(336, 34, "현재 (Namecheap 원점 + Cloudflare)", { cls: "sw-slot-s is-accent", size: 10.2 })}
      ${pill(372, 48, 72, 24, "한국 접속", { fill: "#ffffff", stroke: SLATE.edge, size: 9.4 })}
      ${pill(534, 48, 208, 24, "Namecheap 원점 (Node 방 · 자산)", { fill: EM.chip, stroke: EM.edge, cls: "sw-chip-t is-accent", size: 9.2 })}
      ${pill(491, 90, 294, 28, "Cloudflare Workers (버전 동기화 · 즉시 롤백)", { fill: "#ffffff", stroke: SLATE.edge, size: 9.2 })}
    `, 3)}
    ${line("M410,60 H427", [.22, .32], { accent: true })}${head(428, 60, "right", [.28, .34], { accent: true })}
    ${line("M534,74 V87", [.26, .36], { dashed: true })}${head(534, 88, "down", [.32, .38], { dashed: true })}

    ${reveal([.34, .44], `
      ${glassBox(f, 20, 150, 640, 138)}
      ${tx(36, 172, "한국 회선 실측 비교", { cls: "sw-mini" })}
      <rect x="434" y="164" width="12" height="7" rx="3.5" fill="#d7e0e8"/>
      ${tx(452, 171, "Cloudflare 단독", { cls: "sw-slot-s is-muted", size: 9.4 })}
      <rect x="538" y="164" width="12" height="7" rx="3.5" fill="${EM.dot}" opacity=".85"/>
      ${tx(556, 171, "Stellar 직접 원점", { cls: "sw-slot-s is-accent", size: 9.4 })}
    `, 3)}
    ${rows.map(barRow).join("")}
  `);
}

const builders = {
  export: exportFigure,
  resume: resumeFigure,
  borrow: borrowFigure,
  spawn: spawnFigure,
  budget: budgetFigure,
  hosting: hostingFigure
};

export const figureDurations = { export: 1650, resume: 1650, borrow: 1600, spawn: 1650, budget: 1750, hosting: 1650 };

export function createFigure(kind) {
  const holder = document.createElement("div");
  holder.innerHTML = builders[kind]().trim();
  return holder.firstElementChild;
}

const clamp01 = n => Math.max(0, Math.min(1, n));
const seg = (p, a, b) => clamp01((p - a) / Math.max(.0001, b - a));
const easeOut = t => 1 - Math.pow(1 - t, 3);

// 진행률 p(0~1)를 선 그리기·요소 등장에 즉시 반영
export function applyFigureProgress(fig, rawP) {
  const p = clamp01(rawP);
  if (!fig._cache) {
    const parse = el => el.split(",").map(Number);
    fig._cache = {
      draws: [...fig.querySelectorAll("[data-draw]")].map(el => { const [a, b] = parse(el.dataset.draw); return { el, a, b }; }),
      reveals: [...fig.querySelectorAll("[data-reveal]")].map(el => { const [a, b] = parse(el.dataset.reveal); return { el, a, b, dy: Number(el.dataset.dy || 0) }; })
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
