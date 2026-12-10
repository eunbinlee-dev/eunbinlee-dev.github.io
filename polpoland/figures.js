// 핵심 구현 6개 도식: 전체 구성과 같은 플로팅 글래스 세라믹 카드·은은한 바이올렛/슬레이트 선
// 도식 안 모듈·함수 이름은 본문과 전체 구성 블록 부제 표기를 그대로 사용, 보드·번호·시각·프로젝트 이름은 데모 값

const EM = {
  line: "rgba(115, 88, 204, .50)",
  head: "rgba(115, 88, 204, .56)",
  edge: "rgba(115, 88, 204, .24)",
  soft: "#f7f4fe",
  chip: "#ebe5fb",
  dot: "#7358cc",
  ink: "#5940ad"
};
const SLATE = {
  line: "rgba(124, 142, 158, .54)",
  head: "rgba(124, 142, 158, .58)",
  dash: "rgba(136, 154, 170, .46)",
  edge: "rgba(34, 52, 68, .08)",
  band: "rgba(224, 233, 241, .36)",
  grid: "rgba(124, 142, 158, .16)"
};
const WARN = { edge: "rgba(178, 118, 36, .58)", ink: "#93600f", soft: "rgba(178, 118, 36, .07)" };
const DASHED = `fill="rgba(255, 255, 255, .64)" stroke="rgba(136, 154, 170, .40)" stroke-width=".95" stroke-dasharray="4 3"`;
const MUTED_ROW = { fill: "rgba(237, 242, 246, .72)", leftCls: "sw-mini is-muted", rightCls: "sw-slot-s is-dim" };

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
const dashedBox = (x, y, w, h, r = 11) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${DASHED}/>`;

// 선과 화살촉. 진행률 구간 [a, b]에 그려지고 화살촉은 끝 무렵 나타남
function line(d, [a, b], { accent = false, dashed = false } = {}) {
  const stroke = accent ? EM.line : dashed ? SLATE.dash : SLATE.line;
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
  const stroke = accent ? EM.head : dashed ? SLATE.dash : SLATE.head;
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
const accentPill = (cx, y, w, h, text, size = 10.5) => pill(cx, y, w, h, text, { fill: EM.chip, stroke: EM.edge, cls: "sw-chip-t is-accent", size });
const mutedPill = (cx, y, w, h, text, size = 10.5) => pill(cx, y, w, h, text, { fill: "rgba(255, 255, 255, .72)", dashed: true, cls: "sw-chip-t is-muted", size });
function rejectBadge(cx, cy, [a, b], filterId) {
  return `<g class="sw-reveal" data-reveal="${a},${b}">
    <circle cx="${cx}" cy="${cy}" r="8.5" fill="#ffffff" stroke="${WARN.edge}" stroke-width="1.15" filter="url(#${filterId})"/>
    <path d="M${cx - 2.8},${cy - 2.8} L${cx + 2.8},${cy + 2.8} M${cx + 2.8},${cy - 2.8} L${cx - 2.8},${cy + 2.8}" stroke="${WARN.ink}" stroke-width="1.35" stroke-linecap="round"/>
  </g>`;
}
const checkMark = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="6.6" fill="${EM.chip}" stroke="${EM.edge}" stroke-width=".8"/>
  <path d="M${cx - 2.9},${cy + .1} L${cx - .8},${cy + 2.2} L${cx + 3},${cy - 2}" fill="none" stroke="${EM.ink}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>`;
const fileIcon = (x, cy, muted = false) => `<path d="M${x},${cy - 7} h7 l3.4,3.4 v10.6 h-10.4 z M${x + 7},${cy - 7} v3.4 h3.4" fill="#ffffff" stroke="${muted ? SLATE.dash : SLATE.line}" stroke-width="1" stroke-linejoin="round"/>`;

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
const warnPill = (cx, y, w, h, text, size = 10.5) => pill(cx, y, w, h, text, { fill: "#ffffff", stroke: WARN.edge, size });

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

/* 0) 사람·AI 권한 경계와 Cloudflare 단일 허브: 세 주체가 하나의 Workers 허브를 거쳐 상태·R2를 안전하게 공유 */
function hubFigure() {
  const f = "sph-card";
  const client = (y, title, sub, [a, b]) => reveal([a, b], `
    ${glassBox(f, 22, y, 168, 52)}
    <text class="sw-mini" x="36" y="${y + 22}">${title}</text>
    ${tx(36, y + 38, sub, { cls: "sw-slot-s is-muted", size: 9.8 })}
  `, 4);
  const store = (y, title, sub, detail, [a, b], accent = false) => reveal([a, b], `
    ${accent ? accentBox(f, 482, y, 176, 68) : glassBox(f, 482, y, 176, 68)}
    <text class="sw-mini${accent ? " is-accent" : ""}" x="496" y="${y + 22}">${title}</text>
    ${tx(496, y + 38, sub, { cls: "sw-slot-s is-muted", size: 9.8 })}
    ${tx(496, y + 54, detail, { cls: "sw-slot-s is-dim", size: 9.6 })}
  `, 4);
  return figure("hub", 282, "PC 웹과 iPhone 앱은 Cloudflare Access로, AI 에이전트는 개별 서비스 토큰으로, YouTube 자동화 시스템은 승인·자산 API로 단일 Workers 허브에 진입하며, 일시정지된 에이전트는 403으로 차단되고 통과한 요청만 Durable Objects 실시간 상태와 Cloudflare R2 저장소에 접근하는 구조", `
    ${glassDefs("sph")}
    ${client(22, "PC 웹 · iPhone 앱", "보드 조회와 승인", [.02, .12])}
    ${client(96, "AI 에이전트", "멀티 PC 실행기 CLI", [.06, .16])}
    ${client(170, "YouTube 자동화 시스템", "연동 파이프라인", [.10, .20])}

    ${line("M190,48 H270", [.14, .24], { accent: true })}${head(271, 48, "right", [.20, .26], { accent: true })}
    ${reveal([.16, .26], tx(230, 41, "Access 로그인", { cls: "sw-slot-s is-accent", anchor: "middle", size: 9.6 }))}

    ${line("M190,122 H270", [.18, .28], { accent: true })}${head(271, 122, "right", [.24, .30], { accent: true })}
    ${reveal([.20, .30], tx(230, 115, "개별 서비스 토큰", { cls: "sw-slot-s is-accent", anchor: "middle", size: 9.6 }))}

    ${line("M190,196 H270", [.22, .32])}${head(271, 196, "right", [.28, .34])}
    ${reveal([.24, .34], tx(230, 189, "승인 · 자산 API", { cls: "sw-slot-s is-dim", anchor: "middle", size: 9.6 }))}

    ${reveal([.28, .42], `
      ${accentBox(f, 276, 22, 148, 194)}
      <text class="sw-slot-h" x="350" y="50" text-anchor="middle" style="fill:${EM.ink}">Workers 허브</text>
      ${tx(350, 68, "인증 및 라우팅", { cls: "sw-slot-s is-muted", anchor: "middle", size: 9.8 })}
      ${pill(350, 88, 120, 26, "사람·AI 신원 분리", { fill: "#ffffff", stroke: EM.edge, size: 10 })}
      ${pill(350, 124, 120, 26, "역할별 권한 검사", { fill: "#ffffff", stroke: EM.edge, size: 10 })}
      ${pill(350, 160, 120, 26, "요청 경로 라우팅", { fill: "#ffffff", stroke: EM.edge, size: 10 })}
    `, 4)}

    ${line("M350,216 V240", [.44, .54], { dashed: true })}${head(350, 241, "down", [.50, .56], { dashed: true })}
    ${rejectBadge(350, 230, [.48, .56], f)}
    ${reveal([.52, .64], warnPill(350, 246, 226, 24, "권한 없는 AI 요청 → 403 차단", 10), 3)}

    ${line("M424,84 H476", [.58, .68], { accent: true })}${head(477, 84, "right", [.64, .70], { accent: true })}
    ${line("M424,168 H476", [.62, .72])}${head(477, 168, "right", [.68, .74])}

    ${store(48, "Durable Objects", "실시간 상태 저장소", "보드 · 리서치 · 기기 배정", [.66, .80], true)}
    ${store(134, "Cloudflare R2", "공용 미디어 보관소", "첨부 · 장면 · 쇼츠 영상", [.72, .86], false)}
  `);
}

/* 1) 동시 수정 충돌 방지: 사람과 AI 에이전트가 같은 버전을 읽고, 먼저 저장한 쪽만 통과하는 순서 */
function conflictFigure() {
  const f = "spc-card";
  const L = [114, 340, 566];
  const actor = (cx, name, sub, [a, b], accent = false) => reveal([a, b], `
    ${accent ? accentBox(f, cx - 90, 20, 180, 44) : glassBox(f, cx - 90, 20, 180, 44)}
    <text class="sw-mini${accent ? " is-accent" : ""}" x="${cx}" y="39" text-anchor="middle">${name}</text>
    ${tx(cx, 55, sub, { cls: "sw-slot-s is-muted", anchor: "middle", size: 10 })}
  `, 4);
  return figure("conflict", 290, "웹 보드 사용자와 AI 에이전트가 같은 카드를 버전 7로 읽은 뒤, 먼저 도착한 수정은 트랜잭션에서 버전 8로 저장되고, 늦게 도착한 수정은 버전 불일치로 409 거절되어 입력 내용을 보존한 채 최신 카드를 표시하는 순서", `
    ${glassDefs("spc")}
    ${actor(L[0], "PC 웹", "이슈 · 일정 보드", [.02, .12])}
    ${actor(L[1], "작업 카드", "Durable Objects", [.04, .14], true)}
    ${actor(L[2], "AI 에이전트", "서비스 토큰 CLI", [.06, .16])}
    ${L.map(cx => reveal([.08, .18], `<line x1="${cx}" y1="64" x2="${cx}" y2="234" stroke="${SLATE.grid}" stroke-width="1.2" stroke-dasharray="3 3"/>`)).join("")}

    ${msg(L[1], L[0], 88, "카드 조회 (v7)", [.12, .22])}
    ${msg(L[1], L[2], 88, "카드 조회 (v7)", [.14, .24])}
    ${msg(L[0], L[1], 118, "수정 요청 (기준 v7)", [.26, .36], { accent: true })}
    ${reveal([.34, .46], `
      ${accentBox(f, L[1] - 84, 130, 168, 44)}
      ${tx(L[1], 149, "버전 일치 (트랜잭션)", { cls: "sw-slot-s is-accent", anchor: "middle" })}
      ${tx(L[1], 165, "v8 저장 완료", { anchor: "middle" })}
    `, 4)}

    ${msg(L[2], L[1], 198, "수정 요청 (기준 v7)", [.50, .60], { dashed: true })}
    ${rejectBadge(L[1], 198, [.58, .66], f)}
    ${reveal([.58, .68], warnTx(L[1] - 16, 202, "7 ≠ 8", "end"))}
    ${msg(L[1], L[2], 228, "409 충돌 (입력 보존)", [.64, .74], { dashed: true, warn: true })}

    ${reveal([.80, .90], `<text class="sw-mini" x="24" y="274">같은 카드 ID 재전송</text>`)}
    ${line("M164,270 H254", [.82, .90])}
    ${head(255, 270, "right", [.86, .92])}
    ${reveal([.86, .96], accentPill(372, 258, 218, 24, "내용 같으면 기존 반환"), 3)}
    ${reveal([.90, 1], warnPill(574, 258, 152, 24, "내용 다르면 409"), 3)}
  `);
}

/* 2) 증분 보드 동기화: 핵심 3가지 케이스(변경·동일·신규) 대조 + 저장 직후 실시간 신호·APNs 흐름 */
function syncFigure() {
  const rows = [
    { name: "프로젝트 보드 A", known: "v41", rev: "v42", result: "read" },
    { name: "프로젝트 보드 B", known: "v18", rev: "v18", result: "skip" },
    { name: "신규 보드 C", known: "", rev: "v5", result: "new" }
  ];
  const KX = 266, RX = 378, OX = 452;
  const rowY = i => 70 + i * 42;
  const result = (r, y) => {
    const cy = y + 16;
    if (r.result === "skip") return tx(OX, cy + 4, "조회 생략", { cls: "sw-slot-s is-muted" });
    return `${checkMark(OX + 8, cy)}${tx(OX + 24, cy + 4, r.result === "new" ? "신규 전체 조회" : "새 카드 반영", { cls: "sw-slot-s is-accent" })}`;
  };
  return figure("sync", 252, "화면이 보유한 보드 버전 목록을 보내면 서버가 최신 버전과 대조해 바뀐 보드와 신규 보드만 읽고 같은 보드는 생략하며, 저장 직후 실시간 변경 신호와 APNs 푸시로 즉시 갱신하는 흐름", `
    ${glassDefs("sps")}
    ${reveal([.02, .12], pill(132, 16, 216, 26, "보유 버전 목록 전달"), 3)}
    ${reveal([.08, .18], `
      ${tx(40, 60, "프로젝트 보드", { cls: "sw-slot-s is-muted", size: 10 })}
      ${tx(KX, 60, "화면 버전", { cls: "sw-slot-s is-muted", anchor: "middle", size: 10 })}
      ${tx(RX, 60, "서버 최신", { cls: "sw-slot-s is-muted", anchor: "middle", size: 10 })}
      ${tx(OX, 60, "처리 결과", { cls: "sw-slot-s is-muted", size: 10 })}
    `)}
    ${rows.map((r, i) => {
      const y = rowY(i), t = .14 + i * .12;
      const differ = r.known !== r.rev;
      return reveal([t, t + .12], `
        <rect x="24" y="${y}" width="632" height="32" rx="9" fill="${SLATE.band}"/>
        <text class="sw-mini" x="40" y="${y + 20}">${r.name}</text>
        ${r.known ? pill(KX, y + 5, 54, 22, r.known, { fill: "#ffffff", size: 11 }) : mutedPill(KX, y + 5, 54, 22, "없음", 10)}
        ${tx((KX + RX) / 2, y + 20, differ ? "≠" : "=", { cls: `sw-slot-s ${differ ? "is-accent" : "is-muted"}`, anchor: "middle", size: 12 })}
        ${differ ? accentPill(RX, y + 5, 54, 22, r.rev, 11) : pill(RX, y + 5, 54, 22, r.rev, { fill: "#ffffff", size: 11 })}
      `, 3) + reveal([t + .06, t + .18], result(r, y), 2);
    }).join("")}

    ${reveal([.64, .74], `<text class="sw-mini" x="24" y="226">저장 직후</text>`, 3)}
    ${reveal([.68, .78], pill(164, 210, 116, 26, "변경 주제 감지"), 3)}
    ${line("M224,223 H264", [.74, .80])}${head(265, 223, "right", [.77, .82])}
    ${reveal([.78, .88], accentPill(358, 210, 178, 26, "실시간 신호 · APNs"), 3)}
    ${line("M449,223 H488", [.84, .90])}${head(489, 223, "right", [.87, .92])}
    ${reveal([.88, .98], pill(574, 210, 164, 26, "변경 보드만 재조회"), 3)}
  `);
}

/* 3) 멀티 PC 작업 배정과 장애 자동 인계: 기기 A·B 생존 신호와 에이전트 담당 전환 시간축 */
function failoverFigure() {
  const x = t => 176 + t * 5.9;
  const p = t => .1 + t / 80 * .66;
  const lane = (cy, name, sub, [a, b]) => reveal([a, b], `
    <rect x="24" y="${cy - 19}" width="632" height="38" rx="10" fill="${SLATE.band}"/>
    <text class="sw-mini" x="36" y="${cy - 2}">${name}</text>
    ${tx(36, cy + 12, sub, { cls: "sw-slot-s is-muted", size: 9.5 })}
  `);
  const beats = (cy, from, to) => {
    let out = "";
    for (let t = from; t <= to + .01; t += 2.5)
      out += reveal([p(t), p(t) + .03], `<circle cx="${x(t).toFixed(1)}" cy="${cy}" r="2.6" fill="${EM.dot}" opacity=".72"/>`);
    return out;
  };
  const seg = (t0, t1, cy, dev, own) => reveal([p(t0), p(t0) + .08], `
    <rect x="${x(t0) + 1.5}" y="${cy - 11}" width="${x(t1) - x(t0) - 3}" height="22" rx="6" ${own
      ? `fill="${EM.chip}" stroke="${EM.edge}" stroke-width=".9"`
      : `fill="#ffffff" stroke="${SLATE.line}" stroke-width=".95"`}/>
    ${tx((x(t0) + x(t1)) / 2, cy + 3.8, dev, { cls: `sw-slot-s ${own ? "is-accent" : "is-dim"}`, anchor: "middle", size: 10 })}
  `, 3);
  return figure("failover", 256, "지정 작업 PC A가 생존 신호를 보내다 절전으로 끊기면, 대기 중이던 리서치 에이전트는 대기 PC B로 자동 인계되고, 진행 중이던 제작 에이전트는 보호 유예 시간 동안 A에 유지되며, A가 복귀하면 담당이 다시 돌아오는 흐름", `
    ${glassDefs("spf")}
    ${[
      [0, "정상 가동"], [20, "기기 A 절전"], [32, "인계 시점"], [55, "기기 A 복귀"], [80, "정상 복구"]
    ].map(([t, label]) => reveal([.02, .1], `
      ${tx(x(t), 24, label, { cls: "sw-slot-s is-muted", anchor: "middle", size: 9.8 })}
      <line x1="${x(t)}" y1="34" x2="${x(t)}" y2="244" stroke="${SLATE.grid}" stroke-width="1" stroke-dasharray="2 3"/>`)).join("")}
    ${lane(62, "작업 PC A", "지정 기기", [.02, .12])}
    ${lane(114, "작업 PC B", "예비 기기", [.04, .14])}
    ${beats(62, 0, 20)}
    ${beats(62, 55, 80)}
    ${beats(114, 0, 80)}
    ${reveal([p(22), p(26)], tx(x(43.5), 66, "응답 끊김", { cls: "sw-slot-s is-muted", anchor: "middle", size: 10 }))}

    ${reveal([.12, .22], `
      <text class="sw-mini" x="36" y="182">리서치 에이전트</text>
      ${tx(36, 196, "대기 상태", { cls: "sw-slot-s is-muted", size: 9.5 })}
      <text class="sw-mini" x="36" y="226">제작 에이전트</text>
      ${tx(36, 240, "작업 진행 중", { cls: "sw-slot-s is-muted", size: 9.5 })}
    `)}
    ${seg(0, 32, 186, "PC A", true)}
    ${seg(32, 55, 186, "PC B 인계", false)}
    ${seg(55, 80, 186, "PC A 복귀", true)}
    ${seg(0, 20, 230, "PC A", true)}
    ${reveal([p(20), p(20) + .1], `
      <rect x="${x(20) + 1.5}" y="219" width="${x(80) - x(20) - 3}" height="22" rx="6" fill="${EM.soft}" stroke="${EM.line}" stroke-width="1" stroke-dasharray="4 3"/>
      ${tx((x(20) + x(80)) / 2, 233.8, "보호 유예 동안 PC A 유지", { cls: "sw-slot-s is-accent", anchor: "middle", size: 10 })}
    `, 3)}

    ${line(`M${x(32)},36 V142`, [p(32), p(32) + .06], { accent: true })}
    ${reveal([p(32), p(32) + .08], accentPill(x(32), 144, 128, 22, "신호 만료 → B 인계", 10.2), 3)}
    ${line(`M${x(55)},36 V142`, [p(55), p(55) + .06])}
    ${reveal([p(55), p(55) + .08], pill(x(55), 144, 112, 22, "A 복귀 → 담당 반환", { fill: "#ffffff", stroke: SLATE.edge, size: 10.2 }), 3)}
  `);
}

/* 4) AI 리서치 근거 검증과 급상승 판정: 여백 있는 3단 가로 흐름(AI 초안 → 서버 검증 → 신뢰 등급) */
function evidenceFigure() {
  const f = "spe-card";
  const obs = [
    { c: "KR", desc: "직접 확인 원문", date: "12/08" },
    { c: "JP", desc: "인용 정리 자료", date: "12/07" },
    { c: "KR", desc: "미래 날짜 오류", date: "12/11", bad: true }
  ];
  const level = (y, c, n, note, [a, b]) => reveal([a, b], `
    <text class="sw-mini" x="492" y="${y + 4}">${c}</text>
    ${[0, 1, 2].map(i => `<rect x="${520 + i * 14}" y="${y - 5}" width="10" height="10" rx="3" fill="${i < n ? EM.dot : "rgba(124, 142, 158, .18)"}"${i < n ? ` opacity=".8"` : ""}/>`).join("")}
    ${tx(572, y + 4, note, { cls: "sw-slot-s is-dim", size: 9.8 })}
  `, 2);
  return figure("evidence", 226, "AI 조사 초안 3건 중 미래 날짜 오류가 섞이면 서버 검증에서 전체를 거절해 재제출을 유도하고, 통과한 근거만 확인 방식별 신뢰 등급과 급상승 표시로 저장하는 3단계 흐름", `
    ${glassDefs("spe")}
    ${reveal([.02, .14], `
      ${accentBox(f, 20, 20, 194, 186)}
      <text class="sw-slot-h" x="34" y="46" style="fill:${EM.ink}">AI 조사 초안</text>
      ${tx(200, 46, "기준 12/10", { cls: "sw-slot-s is-muted", anchor: "end", size: 9.6 })}
    `, 4)}
    ${obs.map((o, i) => {
      const y = 64 + i * 44;
      return reveal([.08 + i * .05, .20 + i * .05], `
        <rect x="32" y="${y}" width="170" height="34" rx="8" fill="#ffffff" stroke="${o.bad ? WARN.edge : SLATE.edge}" stroke-width="${o.bad ? 1 : .8}"/>
        <text class="sw-mini" x="42" y="${y + 21}">${o.c}</text>
        ${tx(68, y + 21, o.desc, { size: 9.8 })}
        ${o.bad ? warnTx(192, y + 21, o.date, "end", 9.8) : tx(192, y + 21, o.date, { cls: "sw-slot-s is-muted", anchor: "end", size: 9.8 })}
      `, 3);
    }).join("")}

    ${line("M214,90 H246", [.26, .34], { accent: true })}${head(247, 90, "right", [.30, .36], { accent: true })}

    ${reveal([.30, .44], `
      ${glassBox(f, 252, 20, 186, 186)}
      <text class="sw-slot-h" x="266" y="46">서버 검증</text>
      ${tx(424, 46, "저장 전", { cls: "sw-slot-s is-accent", anchor: "end", size: 9.8 })}
      ${pill(345, 64, 152, 24, "HTTPS 원문 출처", { size: 10 })}
      ${pill(345, 96, 152, 24, "게시일 ≤ 조사일", { size: 10 })}
      ${pill(345, 128, 152, 24, "중복 링크 차단", { size: 10 })}
    `, 4)}
    ${rejectBadge(274, 176, [.46, .54], f)}
    ${reveal([.48, .58], warnTx(290, 180, "오류 1건 → 전체 거절", "start", 10))}
    ${line("M252,186 H222", [.54, .62], { dashed: true })}${head(221, 186, "left", [.58, .64], { dashed: true })}

    ${line("M438,90 H470", [.62, .70], { accent: true })}${head(471, 90, "right", [.66, .72], { accent: true })}

    ${reveal([.66, .80], `
      ${glassBox(f, 476, 20, 184, 186)}
      <text class="sw-slot-h" x="492" y="46">신뢰 등급</text>
    `, 4)}
    ${level(78, "KR", 3, "직접 확인", [.72, .82])}
    ${level(108, "JP", 1, "인용 자료", [.76, .86])}
    ${level(138, "US", 0, "메타 제외", [.80, .90])}
    ${reveal([.86, .98], `
      <line x1="490" y1="158" x2="646" y2="158" stroke="${SLATE.grid}" stroke-width="1"/>
      ${accentPill(568, 170, 156, 24, "상승폭 확인 → 급상승", 10)}
    `, 3)}
  `);
}

const builders = {
  hub: hubFigure,
  conflict: conflictFigure,
  sync: syncFigure,
  failover: failoverFigure,
  evidence: evidenceFigure
};

export const figureDurations = { hub: 1600, conflict: 1600, sync: 1650, failover: 1750, evidence: 1700 };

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
