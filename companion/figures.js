// 핵심 구현 4개 도식: 전체 구성과 같은 플로팅 글래스 세라믹 카드·은은한 로즈/슬레이트 선

const ROSE = {
  line: "rgba(184, 91, 138, .50)",
  head: "rgba(184, 91, 138, .56)",
  edge: "rgba(184, 91, 138, .24)",
  soft: "#fcf2f7",
  chip: "#f9e9f1",
  dot: "#b85b8a",
  ink: "#92426b"
};
const SLATE = {
  line: "rgba(124, 142, 158, .54)",
  head: "rgba(124, 142, 158, .58)",
  dash: "rgba(136, 154, 170, .46)",
  edge: "rgba(34, 52, 68, .08)",
  band: "rgba(224, 233, 241, .36)"
};
const WARN = { edge: "rgba(166, 82, 73, .55)", ink: "#a65249" };
const DASHED = `fill="rgba(255, 255, 255, .64)" stroke="rgba(136, 154, 170, .40)" stroke-width=".95" stroke-dasharray="4 3"`;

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
const accentBox = (f, x, y, w, h) => glassBox(f, x, y, w, h, { fill: ROSE.soft, stroke: ROSE.edge, sw: .95 });
const dashedBox = (x, y, w, h, r = 11) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${DASHED}/>`;

// 선과 화살촉. 진행률 구간 [a, b]에 그려지고 화살촉은 끝 무렵 나타남
function line(d, [a, b], { accent = false, dashed = false } = {}) {
  const stroke = accent ? ROSE.line : dashed ? SLATE.dash : SLATE.line;
  const width = accent ? 1.4 : 1.25;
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
  const stroke = accent ? ROSE.head : dashed ? SLATE.dash : SLATE.head;
  return `<path class="sw-reveal" data-reveal="${a},${b}" d="${shapes[dir]}" fill="none" stroke="${stroke}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const reveal = ([a, b], body, dy = 0) => `<g class="sw-reveal" data-reveal="${a},${b}"${dy ? ` data-dy="${dy}"` : ""}>${body}</g>`;

// 둥근 줄: 왼쪽 이름 + 오른쪽 코드
function row(x, y, w, h, left, right = "", { fill = "#ffffff", stroke = "", leftCls = "sw-mini", rightCls = "sw-slot-s is-accent", size = 10.5 } = {}) {
  const border = stroke ? ` stroke="${stroke}" stroke-width=".8"` : "";
  const ty = y + h / 2 + 4;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(8, h / 2)}" fill="${fill}"${border}/>
    <text class="${leftCls}" x="${x + 11}" y="${ty}">${left}</text>
    ${right ? `<text class="${rightCls}" x="${x + w - 11}" y="${ty}" text-anchor="end" style="font-size:${size}px">${right}</text>` : ""}`;
}
function pill(cx, y, w, h, text, { fill = "#f1f5f8", stroke = "", cls = "sw-chip-t", size = 10.5, dashed = false } = {}) {
  const border = dashed ? ` stroke="rgba(136, 154, 170, .46)" stroke-width=".9" stroke-dasharray="3.5 3"` : stroke ? ` stroke="${stroke}" stroke-width=".8"` : "";
  return `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}"${border}/>
    <text class="${cls}" x="${cx}" y="${y + h / 2 + 3.8}" text-anchor="middle" style="font-size:${size}px">${text}</text>`;
}
function rejectBadge(cx, cy, [a, b], filterId) {
  return `<g class="sw-reveal" data-reveal="${a},${b}">
    <circle cx="${cx}" cy="${cy}" r="8.5" fill="#ffffff" stroke="${WARN.edge}" stroke-width="1.15" filter="url(#${filterId})"/>
    <path d="M${cx - 2.8},${cy - 2.8} L${cx + 2.8},${cy + 2.8} M${cx + 2.8},${cy - 2.8} L${cx - 2.8},${cy + 2.8}" stroke="${WARN.ink}" stroke-width="1.35" stroke-linecap="round"/>
  </g>`;
}

function figure(kind, height, label, body) {
  return `<figure class="sw-fig" data-fig="${kind}" style="--fig-h:${height}" aria-label="${label}">
    <svg class="sw-svg" viewBox="0 0 680 ${height}" aria-hidden="true" focusable="false">${body}</svg>
  </figure>`;
}

/* 1) WebView 메시지 계약: 앱 → 로더(window·document 수신, 준비 전 대기열) → AppBridge → 앱 모드 / 웹·에디터 모드 */
function contractFigure() {
  const f = "swc-card";
  return figure("contract", 276, "앱 메시지를 WebView 로더가 window와 document에서 함께 받아 Unity 준비 전에는 대기열에 모았다가 순서대로 AppBridge에 넘기고, 설정 수신 여부에 따라 앱 모드와 웹·에디터 모드로 나누는 흐름", `
    ${glassDefs("swc")}
    ${reveal([.02, .16], `
      ${glassBox(f, 28, 24, 132, 116)}
      <text class="sw-slot-h" x="42" y="46">React Native 앱</text>
      ${pill(94, 62, 104, 24, "GAME_SETTINGS", { fill: ROSE.chip, stroke: ROSE.edge, cls: "sw-chip-t is-accent" })}
      ${pill(94, 94, 104, 24, "LEADERBOARD")}
    `, 5)}

    ${line("M160,88 H184", [.12, .24], { accent: true })}
    ${head(184, 88, "right", [.20, .28], { accent: true })}

    ${reveal([.16, .32], `
      ${glassBox(f, 188, 24, 232, 116)}
      <text class="sw-slot-h" x="202" y="46">WebView 로더</text>
      ${pill(238, 62, 72, 24, "window")}
      ${pill(238, 94, 72, 24, "document")}
    `, 5)}
    ${line("M274,74 H281 Q286,74 286,79 V101 Q286,106 281,106 H274", [.26, .38])}
    ${line("M286,90 H295", [.34, .40])}
    ${head(295, 90, "right", [.36, .42])}
    ${reveal([.30, .46], `
      <rect x="300" y="58" width="106" height="64" rx="10" fill="#f4f7fa" stroke="rgba(34, 52, 68, .07)" stroke-width=".8"/>
      <text class="sw-slot-s is-dim" x="353" y="76" text-anchor="middle" style="font-size:10.5px">준비 전 대기열</text>
      ${pill(331, 86, 40, 22, "설정", { fill: "#ffffff", stroke: ROSE.edge, cls: "sw-chip-t is-accent" })}
      ${pill(375, 86, 40, 22, "랭킹", { fill: "#ffffff" })}
    `, 4)}

    ${line("M420,88 H444", [.44, .54], { accent: true })}
    ${head(444, 88, "right", [.50, .58], { accent: true })}

    ${reveal([.48, .64], `
      ${accentBox(f, 448, 24, 204, 116)}
      <text class="sw-slot-h" x="462" y="46" style="fill:${ROSE.ink}">AppBridge</text>
      ${row(462, 58, 176, 22, "설정 적용", "IsAppMode")}
      ${row(462, 84, 176, 22, "안전 영역", "SafeAreaTop")}
      ${row(462, 110, 176, 22, "랭킹 반영", "LEADERBOARD")}
    `, 5)}

    ${line("M556,140 V170", [.62, .72], { accent: true })}
    ${head(556, 171, "down", [.68, .76], { accent: true })}
    ${reveal([.66, .82], `
      ${accentBox(f, 348, 176, 304, 86)}
      <text class="sw-slot-h" x="364" y="198" style="fill:${ROSE.ink}">앱 모드</text>
      <text class="sw-slot-s is-accent" x="636" y="198" text-anchor="end" style="font-size:10.5px">설정 수신</text>
      ${row(364, 208, 272, 22, "뒤로 가기", "close 메시지로 닫기")}
      ${row(364, 234, 272, 22, "결과 전송", "game_result 전송")}
    `, 5)}

    ${line("M476,140 V151 Q476,156 471,156 H185 Q180,156 180,161 V170", [.74, .84], { dashed: true })}
    ${head(180, 171, "down", [.80, .86], { dashed: true })}
    ${reveal([.78, .94], `
      ${dashedBox(28, 176, 304, 86)}
      <text class="sw-slot-h is-muted" x="44" y="198">웹 · 에디터 모드</text>
      <text class="sw-slot-s is-muted" x="316" y="198" text-anchor="end" style="font-size:10.5px">기본값 실행</text>
      ${row(44, 208, 272, 22, "뒤로 가기", "허브 복귀", { fill: "rgba(237, 242, 246, .72)", leftCls: "sw-mini is-muted", rightCls: "sw-slot-s is-dim" })}
      ${row(44, 234, 272, 22, "결과 전송", "생략", { fill: "rgba(237, 242, 246, .72)", leftCls: "sw-mini is-muted", rightCls: "sw-slot-s is-dim" })}
    `, 5)}
  `);
}

/* 2) 결과 전송과 랭킹 왕복: runId 발급 → 랭킹 비움·1회 전송 → 앱 계산 → runId 비교 → 표시, 늦은 응답 버림 */
function roundtripFigure() {
  const f = "swr-card";
  return figure("roundtrip", 252, "게임 오버 때 runId 7을 발급하고 랭킹을 비운 뒤 결과를 한 번만 보내며, 앱이 돌려준 LEADERBOARD의 runId가 현재 판과 같을 때만 순위를 표시하고 늦게 온 runId 6 응답은 버리는 왕복 흐름과 중복 및 무응답 예외 처리", `
    ${glassDefs("swr")}
    <rect x="20" y="12" width="640" height="96" rx="14" fill="${SLATE.band}"/>
    <text class="sw-slot-s is-muted" x="34" y="29" style="font-size:10.5px">Unity 게임 세션</text>
    <rect x="20" y="134" width="640" height="66" rx="14" fill="${SLATE.band}"/>
    <text class="sw-slot-s is-muted" x="34" y="151" style="font-size:10.5px">React Native 앱</text>

    ${reveal([.02, .16], `
      ${glassBox(f, 34, 38, 120, 56)}
      <text class="sw-slot-h" x="48" y="60">게임 오버</text>
      <text class="sw-slot-s is-accent" x="48" y="81" style="font-size:11px">runId 7 발급</text>
    `, 5)}
    ${line("M154,66 H175", [.12, .20])}
    ${head(176, 66, "right", [.16, .22])}
    ${reveal([.14, .28], `
      ${glassBox(f, 180, 38, 124, 56)}
      <text class="sw-slot-h" x="194" y="60">랭킹 비움</text>
      <text class="sw-slot-s is-dim" x="194" y="81" style="font-size:11px">결과 1회 전송</text>
    `, 5)}

    ${line("M262,94 V152", [.26, .38], { accent: true })}
    ${head(262, 153, "down", [.34, .40], { accent: true })}
    ${reveal([.28, .40], `<text class="sw-bundle-tag" x="254" y="125" text-anchor="end">game_result (runId 7)</text>`)}
    ${reveal([.36, .50], `
      ${glassBox(f, 236, 156, 200, 36)}
      <text class="sw-slot-h" x="336" y="178.5" text-anchor="middle">기록 저장 및 순위 계산</text>
    `, 4)}

    ${line("M424,156 V98", [.48, .60], { accent: true })}
    ${head(424, 97, "up", [.56, .62], { accent: true })}
    ${reveal([.50, .62], `<text class="sw-bundle-tag" x="416" y="125" text-anchor="end">LEADERBOARD (runId 7)</text>`)}
    ${reveal([.56, .70], `
      ${glassBox(f, 410, 38, 116, 56)}
      <text class="sw-slot-h" x="424" y="60">runId 비교</text>
      <text class="sw-slot-s is-dim" x="424" y="81" style="font-size:11px">현재 판 = 7</text>
    `, 5)}
    ${line("M526,66 H545", [.66, .74], { accent: true })}
    ${head(546, 66, "right", [.70, .76], { accent: true })}
    ${reveal([.70, .84], `
      ${accentBox(f, 550, 38, 102, 56)}
      <text class="sw-slot-h" x="564" y="60" style="fill:${ROSE.ink}">순위 표시</text>
      <text class="sw-slot-s is-accent" x="564" y="81" style="font-size:11px">runId 일치</text>
    `, 5)}

    ${reveal([.62, .74], `
      ${dashedBox(452, 160, 136, 28, 14)}
      <text class="sw-slot-s is-muted" x="520" y="178" text-anchor="middle" style="font-size:10.5px">늦게 온 이전 판 응답</text>
    `, 4)}
    ${line("M512,160 V119", [.72, .82], { dashed: true })}
    ${rejectBadge(512, 110, [.80, .88], "swr-chip")}
    ${reveal([.82, .90], `<text class="sw-stage-lbl is-warn" x="526" y="114" style="font-size:11px">runId 6 버림</text>`)}

    ${reveal([.86, 1], `
      <rect x="20" y="212" width="310" height="28" rx="8" ${DASHED}/>
      ${pill(68, 217, 76, 18, "중복 호출", { fill: ROSE.chip, cls: "sw-bundle-tag", size: 10 })}
      <text class="sw-slot-s is-muted" x="116" y="230" style="font-size:10.5px">재전송 생략</text>

      <rect x="342" y="212" width="318" height="28" rx="8" ${DASHED}/>
      ${pill(390, 217, 76, 18, "응답 지연", { fill: "#eef3f7", cls: "sw-slot-s is-dim", size: 10 })}
      <text class="sw-slot-s is-muted" x="438" y="230" style="font-size:10.5px">leaderboard_request 재조회</text>
    `, 4)}
  `);
}

/* 3) UaaL 통화 런타임: 인스턴스 1개 유지, 준비(PREPARE) → 표시(RENDER) → 정지(STOP), 재진입·준비 전 요청·백그라운드 예외 */
function lifecycleFigure() {
  const f = "swl-card";
  const stage = (x, title, code, rows, { accent = false } = {}) => `
    ${accent ? accentBox(f, x, 68, 192, 114) : glassBox(f, x, 68, 192, 114)}
    <text class="sw-slot-h" x="${x + 14}" y="90"${accent ? ` style="fill:${ROSE.ink}"` : ""}>${title}</text>
    <text class="sw-slot-s ${accent ? "is-accent" : "is-muted"}" x="${x + 178}" y="90" text-anchor="end" style="font-size:10.5px">${code}</text>
    ${rows.map(([left, right], i) => row(x + 14, 100 + i * 26, 164, 22, left, right)).join("")}`;
  return figure("lifecycle", 290, "앱 프로세스에 Unity 인스턴스 하나를 유지하고 채팅방 진입 때 준비, 통화 진입 때 표시, 통화 종료 때 정지로 나누며, 재진입은 초기화를 생략하고 준비 전 요청은 마지막 값만 보관하며 백그라운드 전환 때 다음 세션을 준비하는 수명 주기", `
    ${glassDefs("swl")}
    ${reveal([.02, .14], `
      <rect x="28" y="14" width="624" height="28" rx="14" fill="rgba(224, 233, 241, .55)"/>
      <circle cx="46" cy="28" r="3.5" fill="${ROSE.dot}"/>
      <text class="sw-mini" x="58" y="32">단일 Unity 인스턴스 유지</text>
      <text class="sw-slot-s is-muted" x="638" y="32" text-anchor="end" style="font-size:10.5px">UaaL</text>
    `, 4)}

    ${reveal([.08, .24], `
      <text class="sw-slot-s is-dim" x="124" y="60" text-anchor="middle" style="font-size:10.5px">채팅방 진입</text>
      ${stage(28, "준비", "PREPARE", [["미리 불러오기"], ["캐릭터 로드"], ["렌더링 멈춤"]])}
    `, 6)}
    ${line("M220,125 H239", [.22, .30], { accent: true })}
    ${head(240, 125, "right", [.26, .32], { accent: true })}
    ${reveal([.26, .42], `
      <text class="sw-slot-s is-accent" x="340" y="60" text-anchor="middle" style="font-size:10.5px">통화 진입</text>
      ${stage(244, "표시", "RENDER", [["렌더링 재개"], ["마지막 상태 적용"], ["첫 프레임 뒤", "ready"]], { accent: true })}
    `, 6)}
    ${line("M436,125 H455", [.40, .48])}
    ${head(456, 125, "right", [.44, .50])}
    ${reveal([.44, .60], `
      <text class="sw-slot-s is-dim" x="556" y="60" text-anchor="middle" style="font-size:10.5px">통화 종료</text>
      ${stage(460, "정지", "STOP", [["렌더링 끄기"], ["다음 세션 준비"], ["포즈 초기화"]])}
    `, 6)}

    ${line("M556,182 V195 Q556,200 551,200 H345 Q340,200 340,195 V187", [.58, .72], { accent: true })}
    ${head(340, 186, "up", [.68, .74], { accent: true })}
    ${reveal([.66, .76], `<text class="sw-bundle-tag" x="448" y="216" text-anchor="middle">다시 통화 (초기화 생략)</text>`)}

    ${reveal([.72, .88], `
      ${dashedBox(28, 226, 272, 54)}
      <text class="sw-slot-h is-muted" x="44" y="246">준비 전 요청</text>
      <text class="sw-slot-s is-muted" x="284" y="246" text-anchor="end" style="font-size:10.5px">마지막 값 보관</text>
      <g opacity=".48">${pill(79, 255, 70, 18, "listening", { size: 10 })}</g>
      ${pill(154, 255, 66, 18, "thinking", { fill: ROSE.chip, stroke: ROSE.edge, cls: "sw-chip-t is-accent", size: 10 })}
      <text class="sw-slot-s is-dim" x="194" y="268" style="font-size:10.5px">ready 직후 적용</text>
    `, 4)}
    ${line("M280,226 V189", [.80, .90], { dashed: true })}
    ${head(280, 187, "up", [.86, .92], { dashed: true })}

    ${reveal([.80, .96], `
      ${dashedBox(460, 226, 192, 54)}
      <text class="sw-slot-h is-muted" x="474" y="246">백그라운드 전환</text>
      <text class="sw-slot-s is-dim" x="474" y="268" style="font-size:10.5px">다음 세션 사전 초기화</text>
    `, 4)}
    ${line("M620,226 V189", [.88, .96], { dashed: true })}
    ${head(620, 187, "up", [.92, .98], { dashed: true })}
  `);
}

/* 4) 재진입 지연 응답 차단: 다음 세션 준비 때 버전 +1, 렌더 대기 후 버전 비교, characterLoaded → animationApplied 순서, 플랫폼별 전달 */
function versionFigure() {
  const f = "swv-card";
  return figure("version", 248, "통화 1을 마치고 세션 버전을 2로 올린 뒤 늦게 도착한 버전 1의 응답은 버리고, 버전 2 응답만 characterLoaded와 animationApplied 순서로 iOS와 Android 네이티브 경로에 격리 전달하는 흐름", `
    ${glassDefs("swv")}
    ${reveal([.02, .16], `
      <rect x="28" y="16" width="208" height="26" rx="13" fill="rgba(224, 233, 241, .62)"/>
      <text class="sw-mini is-muted" x="132" y="33" text-anchor="middle">통화 1 (v1)</text>
    `, 4)}
    ${reveal([.12, .24], `
      <circle cx="252" cy="29" r="11" fill="${ROSE.soft}" stroke="${ROSE.edge}" stroke-width=".95"/>
      <text class="sw-slot-s is-accent" x="252" y="33" text-anchor="middle" style="font-size:10.5px">+1</text>
      <text class="sw-slot-s is-dim" x="252" y="58" text-anchor="middle" style="font-size:10px">다음 세션 준비</text>
    `)}
    ${reveal([.16, .30], `
      <rect x="268" y="16" width="384" height="26" rx="13" fill="${ROSE.soft}" stroke="${ROSE.edge}" stroke-width=".9"/>
      <text class="sw-mini is-accent" x="460" y="33" text-anchor="middle">통화 2 (v2)</text>
    `, 4)}

    ${reveal([.26, .40], pill(132, 78, 196, 28, "characterLoaded (v1)", { fill: "rgba(255, 255, 255, .7)", cls: "sw-chip-t is-muted", dashed: true }), 5)}
    ${reveal([.30, .44], pill(132, 130, 196, 28, "characterLoaded (v2)", { fill: ROSE.chip, stroke: ROSE.edge, cls: "sw-chip-t is-accent" }), 5)}

    ${reveal([.34, .50], `
      ${glassBox(f, 262, 72, 148, 114)}
      <text class="sw-slot-h" x="276" y="96">세션 버전 확인</text>
      <text class="sw-slot-s is-dim" x="276" y="115" style="font-size:10.5px">렌더 완료 후 비교</text>
      ${pill(336, 130, 120, 24, "현재 버전 = 2", { fill: "#f4f7fa", cls: "sw-mini" })}
    `, 5)}
    ${line("M230,92 H257", [.42, .50], { dashed: true })}
    ${head(258, 92, "right", [.46, .52], { dashed: true })}
    ${line("M230,144 H257", [.44, .54], { accent: true })}
    ${head(258, 144, "right", [.50, .56], { accent: true })}

    ${line("M410,92 H434", [.54, .62], { dashed: true })}
    ${rejectBadge(448, 92, [.60, .68], "swv-chip")}
    ${reveal([.62, .72], `<text class="sw-stage-lbl is-warn" x="464" y="96" style="font-size:11px">이전 통화 응답 버림</text>`)}

    ${line("M410,144 H435", [.62, .70], { accent: true })}
    ${head(436, 144, "right", [.66, .72], { accent: true })}
    ${reveal([.66, .78], `
      <rect x="440" y="133" width="212" height="22" rx="11" fill="${ROSE.soft}" stroke="${ROSE.edge}" stroke-width=".9"/>
      <text class="sw-chip-t is-accent" x="546" y="148" text-anchor="middle" style="font-size:10.5px">① characterLoaded</text>
    `, 4)}
    ${line("M546,155 V164", [.72, .78], { accent: true })}
    ${head(546, 165, "down", [.74, .80], { accent: true })}
    ${reveal([.74, .84], `
      <rect x="440" y="169" width="212" height="22" rx="11" fill="${ROSE.soft}" stroke="${ROSE.edge}" stroke-width=".9"/>
      <text class="sw-chip-t is-accent" x="546" y="184" text-anchor="middle" style="font-size:10.5px">② animationApplied</text>
    `, 4)}

    ${line("M546,191 V195 Q546,200 541,200 H390 Q385,200 385,205 V208", [.80, .90])}
    ${line("M546,191 V195 Q546,200 551,200 H566 Q571,200 571,205 V208", [.80, .90])}
    ${reveal([.86, .96], `
      ${pill(385, 210, 170, 24, "iOS 메인 스레드 알림")}
      ${pill(571, 210, 162, 24, "Android 네이티브 모듈")}
    `, 4)}
    ${reveal([.88, 1], `
      <rect x="28" y="210" width="240" height="24" rx="8" ${DASHED}/>
      <text class="sw-slot-s is-dim" x="148" y="226" text-anchor="middle" style="font-size:10.5px">전달 예외 격리 (런타임 유지)</text>
    `, 4)}
  `);
}

const builders = {
  contract: contractFigure,
  roundtrip: roundtripFigure,
  lifecycle: lifecycleFigure,
  version: versionFigure
};

export const figureDurations = { contract: 1550, roundtrip: 1600, lifecycle: 1650, version: 1500 };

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
