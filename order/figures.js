// 핵심 구현 5개 도식: 전문용어 없이 실제 사례로 한눈에 읽히는 플로팅 글래스 카드 도식

const ACCENT = {
  line: "rgba(197, 55, 51, .52)",
  head: "rgba(197, 55, 51, .58)",
  edge: "rgba(197, 55, 51, .26)",
  soft: "#fff4f1",
  chip: "#f8deda",
  dot: "#c53733",
  ink: "#962d2c"
};
const SLATE = {
  line: "rgba(124, 142, 158, .54)",
  head: "rgba(124, 142, 158, .58)",
  dash: "rgba(136, 154, 170, .46)",
  edge: "rgba(34, 52, 68, .08)",
  band: "rgba(224, 233, 241, .36)"
};
const WARN = { edge: "rgba(135, 99, 37, .55)", ink: "#805c20", soft: "rgba(135, 99, 37, .06)" };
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
const accentBox = (f, x, y, w, h) => glassBox(f, x, y, w, h, { fill: ACCENT.soft, stroke: ACCENT.edge, sw: .95 });
const dashedBox = (x, y, w, h, r = 11) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${DASHED}/>`;

// 선과 화살촉. 진행률 구간 [a, b]에 그려지고 화살촉은 끝 무렵 나타남
function line(d, [a, b], { accent = false, dashed = false } = {}) {
  const stroke = accent ? ACCENT.line : dashed ? SLATE.dash : SLATE.line;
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
  const stroke = accent ? ACCENT.head : dashed ? SLATE.dash : SLATE.head;
  return `<path class="sw-reveal" data-reveal="${a},${b}" d="${shapes[dir]}" fill="none" stroke="${stroke}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const reveal = ([a, b], body, dy = 0) => `<g class="sw-reveal" data-reveal="${a},${b}"${dy ? ` data-dy="${dy}"` : ""}>${body}</g>`;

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
const accentPill = (cx, y, w, h, text, size = 10.5) => pill(cx, y, w, h, text, { fill: ACCENT.chip, stroke: ACCENT.edge, cls: "sw-chip-t is-accent", size });
const mutedPill = (cx, y, w, h, text, size = 10.5) => pill(cx, y, w, h, text, { fill: "rgba(255, 255, 255, .72)", dashed: true, cls: "sw-chip-t is-muted", size });
function rejectBadge(cx, cy, [a, b], filterId) {
  return `<g class="sw-reveal" data-reveal="${a},${b}">
    <circle cx="${cx}" cy="${cy}" r="8.5" fill="#ffffff" stroke="${WARN.edge}" stroke-width="1.15" filter="url(#${filterId})"/>
    <path d="M${cx - 2.8},${cy - 2.8} L${cx + 2.8},${cy + 2.8} M${cx + 2.8},${cy - 2.8} L${cx - 2.8},${cy + 2.8}" stroke="${WARN.ink}" stroke-width="1.35" stroke-linecap="round"/>
  </g>`;
}
const checkMark = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="6.6" fill="${ACCENT.chip}" stroke="${ACCENT.edge}" stroke-width=".8"/>
  <path d="M${cx - 2.9},${cy + .1} L${cx - .8},${cy + 2.2} L${cx + 3},${cy - 2}" fill="none" stroke="${ACCENT.ink}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>`;
const fileIcon = (x, cy, muted = false) => `<path d="M${x},${cy - 7} h7 l3.4,3.4 v10.6 h-10.4 z M${x + 7},${cy - 7} v3.4 h3.4" fill="#ffffff" stroke="${muted ? SLATE.dash : SLATE.line}" stroke-width="1" stroke-linejoin="round"/>`;

function figure(kind, height, label, body) {
  return `<figure class="sw-fig" data-fig="${kind}" style="--fig-h:${height}" aria-label="${label}">
    <svg class="sw-svg" viewBox="0 0 680 ${height}" aria-hidden="true" focusable="false">${body}</svg>
  </figure>`;
}

/* 1) 발주 파일 중복 차단과 안전한 작업 저장 */
function intakeFigure() {
  const f = "swi-card";
  const lane = (cy, name, sub, [a, b], { muted = false } = {}) => reveal([a, b], `
    ${muted ? dashedBox(24, cy - 22, 174, 44, 10) : glassBox(f, 24, cy - 22, 174, 44, { r: 10 })}
    ${fileIcon(36, cy - 4, muted)}
    <text class="sw-mini${muted ? " is-muted" : ""}" x="54" y="${cy - 1}">${name}</text>
    <text class="sw-slot-s is-muted" x="54" y="${cy + 15}" style="font-size:9.8px">${sub}</text>
  `, 4);
  return figure("intake", 274, "복사 중인 파일은 끝날 때까지 대기하고, 이름만 다른 같은 발주서는 내용 비교로 건너뛰며, 새 발주서만 원본 보관과 작업 행·매입 상한을 한 번에 저장하는 흐름", `
    ${glassDefs("swi")}
    ${lane(58, "발주_1207.xlsx", "파일 복사 진행 중", [.02, .14], { muted: true })}
    ${lane(122, "발주_1205_복사본.xlsx", "내용이 기존 파일과 같음", [.08, .20])}
    ${lane(198, "발주_1206.xlsx", "처음 들어온 새 발주서", [.14, .26])}

    ${reveal([.12, .30], `
      ${glassBox(f, 224, 22, 148, 224)}
      <text class="sw-slot-h" x="238" y="42">자동 검사</text>
    `, 4)}
    ${line("M198,58 H232", [.20, .30], { dashed: true })}
    ${head(233, 58, "right", [.26, .32], { dashed: true })}
    ${line("M198,122 H232", [.24, .34])}
    ${head(233, 122, "right", [.30, .36])}
    ${line("M198,198 H232", [.28, .38], { accent: true })}
    ${head(233, 198, "right", [.34, .40], { accent: true })}
    ${reveal([.30, .42], mutedPill(298, 46, 122, 24, "크기 아직 변하는 중"))}
    ${reveal([.34, .46], pill(298, 110, 122, 24, "내용 지문 일치"))}
    ${reveal([.38, .50], accentPill(298, 186, 122, 24, "새 주문 확인"))}

    ${line("M359,58 H394", [.46, .54], { dashed: true })}
    ${head(395, 58, "right", [.50, .56], { dashed: true })}
    ${reveal([.50, .62], `
      ${dashedBox(400, 42, 256, 32, 10)}
      <text class="sw-mini is-muted" x="416" y="62">복사 끝날 때까지 대기</text>
    `, 4)}
    ${line("M359,122 H390", [.52, .60])}
    ${rejectBadge(400, 122, [.56, .66], f)}
    ${reveal([.58, .68], `<text class="sw-mini is-muted" x="416" y="126">이미 받은 주문이라 건너뜀</text>`)}

    ${line("M359,198 H394", [.58, .68], { accent: true })}
    ${head(395, 198, "right", [.64, .70], { accent: true })}
    ${reveal([.64, .80], `
      ${accentBox(f, 400, 146, 256, 110)}
      <text class="sw-slot-h" x="414" y="168" style="fill:${ACCENT.ink}">한 번에 안전 저장</text>
    `, 5)}
    ${reveal([.72, .84], row(414, 178, 228, 22, "원본 파일 보관", "SHA-256"), 3)}
    ${reveal([.78, .90], row(414, 204, 228, 22, "매입 대상 행 등록", "SQLite"), 3)}
    ${reveal([.84, .96], row(414, 230, 228, 22, "개당 매입 상한 계산", "정산가 ÷ 수량", { rightCls: "sw-slot-s is-dim" }), 3)}
  `);
}

/* 2) 쇼핑몰 차단 회피 + 비싼 후보 상세 안 열기 (구체적 가격 예시로 직관화) */
function collectFigure() {
  const f = "swc-card";
  return figure("collect", 278, "쇼핑몰마다 요청 간격을 따로 관리해 한 몰이 차단돼 쉬어도 다른 몰을 먼저 검색하고, 매입 상한 95,000원이나 이미 찾은 최저가 84,000원보다 비싼 후보는 상세 페이지를 열지 않는 흐름", `
    ${glassDefs("swc")}
    ${reveal([.02, .18], `
      ${glassBox(f, 24, 14, 632, 114)}
      <text class="sw-slot-h" x="38" y="34">① 쇼핑몰별 대기 간격 따로 관리</text>
    `, 4)}
    ${reveal([.12, .28], `
      <rect x="38" y="44" width="604" height="32" rx="8" fill="${SLATE.band}"/>
      <text class="sw-mini" x="50" y="64">쇼핑몰 A</text>
      ${accentPill(154, 50, 56, 20, "검색", 10)}
      ${pill(240, 50, 74, 20, "접속 차단", { fill: "#faf4e7", stroke: WARN.edge, cls: "sw-slot-s", size: 10 })}
      <rect x="288" y="50" width="340" height="20" rx="6" fill="${WARN.soft}" stroke="${WARN.edge}" stroke-width=".9" stroke-dasharray="3.5 3"/>
      <text class="sw-slot-s" x="458" y="63.6" text-anchor="middle" style="font-size:10px;fill:${WARN.ink}">차단된 몰은 잠시 휴식 (전체 작업 멈추지 않음)</text>
    `, 3)}
    ${reveal([.22, .38], `
      <rect x="38" y="84" width="604" height="32" rx="8" fill="${SLATE.band}"/>
      <text class="sw-mini" x="50" y="104">쇼핑몰 B · C</text>
      ${accentPill(154, 90, 56, 20, "검색", 10)}
      ${accentPill(240, 90, 56, 20, "검색", 10)}
      ${accentPill(326, 90, 56, 20, "검색", 10)}
      ${pill(458, 90, 156, 20, "기다리지 않고 다음 행 먼저 검색", { fill: "#ffffff", stroke: ACCENT.edge, cls: "sw-slot-s is-accent", size: 10 })}
    `, 3)}

    ${reveal([.42, .56], `
      ${glassBox(f, 24, 142, 632, 122)}
      <text class="sw-slot-h" x="38" y="164">② 비싼 후보는 상세 페이지를 열지 않고 미리 제외</text>
      <text class="sw-slot-s is-accent" x="642" y="164" text-anchor="end" style="font-size:10.5px">매입 상한 95,000원 예시</text>
    `, 4)}
    ${reveal([.54, .68], `
      <rect x="38" y="174" width="604" height="24" rx="7" fill="${ACCENT.soft}" stroke="${ACCENT.edge}" stroke-width=".8"/>
      <text class="sw-mini is-accent" x="50" y="190">후보 1 · 86,000원</text>
      <text class="sw-slot-s is-dim" x="190" y="190" style="font-size:10px">상한보다 저렴</text>
      ${accentPill(540, 177, 184, 18, "상세 확인 → 최저가 84,000원 확보", 10)}
    `, 3)}
    ${reveal([.66, .80], `
      <rect x="38" y="204" width="604" height="24" rx="7" fill="#f6f9fb"/>
      <text class="sw-mini is-muted" x="50" y="220">후보 2 · 97,000원</text>
      <text class="sw-slot-s is-muted" x="190" y="220" style="font-size:10px">최대 할인해도 85,000원</text>
      ${mutedPill(540, 207, 184, 18, "상세 안 봄 (이미 찾은 최저가 초과)", 10)}
    `, 3)}
    ${reveal([.78, .94], `
      <rect x="38" y="234" width="604" height="24" rx="7" fill="#f6f9fb"/>
      <text class="sw-mini is-muted" x="50" y="250">후보 3 · 108,000원</text>
      <text class="sw-slot-s is-muted" x="190" y="250" style="font-size:10px">최대 할인해도 100,000원</text>
      ${mutedPill(540, 237, 184, 18, "상세 안 봄 (매입 상한 95,000원 초과)", 10)}
    `, 3)}
  `);
}

/* 3) AI 옵션 판독과 자동 재확인 (실제 옵션 예시 기반) */
function verifyFigure() {
  const f = "swv-card";
  const checks = [
    "상세 원문에 실제 있는 문구인가",
    "다른 색상 품번과 섞이지 않았는가",
    "선택 목록에 딱 하나로 일치하는가"
  ];
  return figure("verify", 236, "AI가 읽은 옵션과 쿠폰 답을 프로그램이 상세 원문, 품번, 단일 옵션 일치 여부로 다시 확인해 통과하면 실제 가격과 재고를 반영하고 어긋나면 담당자 검토로 넘기는 흐름", `
    ${glassDefs("swv")}
    ${reveal([.02, .18], `
      ${glassBox(f, 24, 22, 184, 192)}
      <text class="sw-slot-h" x="38" y="46">AI가 읽어 온 답</text>
      <text class="sw-slot-s is-muted" x="194" y="46" text-anchor="end" style="font-size:10px">Claude · GPT</text>
      ${row(36, 62, 160, 28, "추정 옵션", "블랙 / 270", { fill: "#f6f9fb" })}
      ${row(36, 98, 160, 28, "쿠폰 조건", "누구나 할인", { fill: "#f6f9fb" })}
      ${row(36, 134, 160, 28, "근거 문구", "원문 인용", { fill: "#f6f9fb", rightCls: "sw-slot-s is-dim" })}
      ${pill(116, 174, 160, 24, "가격 · 재고는 AI 값 안 씀", { fill: "#f6f9fb", cls: "sw-slot-s is-muted", size: 10 })}
    `, 5)}
    ${line("M208,118 H230", [.16, .24])}
    ${head(231, 118, "right", [.20, .26])}

    ${reveal([.20, .34], `
      ${glassBox(f, 236, 22, 222, 192)}
      <text class="sw-slot-h" x="250" y="46">프로그램 자동 재확인</text>
    `, 4)}
    ${checks.map((label, i) => reveal([.28 + i * .08, .42 + i * .08], `
      <rect x="248" y="${64 + i * 44}" width="198" height="32" rx="9" fill="#f6f9fb"/>
      ${checkMark(262, 80 + i * 44)}
      <text class="sw-mini" x="276" y="${84 + i * 44}" style="font-size:10.5px">${label}</text>
    `, 2)).join("")}

    ${line("M458,76 H478", [.64, .74], { accent: true })}
    ${head(479, 76, "right", [.70, .76], { accent: true })}
    ${reveal([.70, .84], `
      ${accentBox(f, 484, 22, 172, 104)}
      <text class="sw-slot-h" x="498" y="44" style="fill:${ACCENT.ink}">모두 일치 (통과)</text>
      ${row(496, 56, 148, 26, "해당 옵션 1회 재확인", "", { rightCls: "sw-slot-s is-dim" })}
      ${row(496, 88, 148, 26, "실제 가격 · 재고 적용", "", { rightCls: "sw-slot-s is-dim" })}
    `, 5)}

    ${line("M458,176 H478", [.76, .84], { dashed: true })}
    ${head(479, 176, "right", [.80, .86], { dashed: true })}
    ${reveal([.80, .96], `
      ${dashedBox(484, 140, 172, 74)}
      <text class="sw-slot-h is-muted" x="498" y="162">하나라도 어긋남</text>
      ${row(496, 174, 148, 26, "자동 구매 안 함 (검토)", "", MUTED_ROW)}
    `, 5)}
  `);
}

/* 4) 장바구니 중복 담기 방지와 결제 금액 확인 */
function cartFigure() {
  const f = "swk-card";
  const steps = [
    ["① 기존 확인", "이미 담겼나 조회"],
    ["② 클릭 전 기록", "담기 시도 저장"],
    ["③ 담기 클릭", "장바구니 추가"],
    ["④ 다시 조회", "수량 증가 확인"]
  ];
  const bx = i => 24 + i * 162;
  return figure("cart", 272, "담기 전 기존 장바구니를 확인하고 클릭 직전에 기록을 남겨 통신이 끊겨 재실행해도 다시 누르지 않고 결과만 재조회하며, 실제 장바구니 합계와 예상 결제가를 비교하는 흐름", `
    ${glassDefs("swk")}
    ${steps.map(([title, sub], i) => reveal([.02 + i * .09, .14 + i * .09], `
      ${i === 1 ? accentBox(f, bx(i), 42, 142, 52) : glassBox(f, bx(i), 42, 142, 52)}
      <text class="sw-slot-h" x="${bx(i) + 14}" y="63"${i === 1 ? ` style="fill:${ACCENT.ink}"` : ""}>${title}</text>
      <text class="sw-slot-s ${i === 1 ? "is-accent" : "is-muted"}" x="${bx(i) + 14}" y="81" style="font-size:10px">${sub}</text>
    `, 4)).join("")}
    ${[0, 1, 2].map(i => `${line(`M${bx(i) + 142},68 H${bx(i + 1) - 6}`, [.10 + i * .09, .18 + i * .09], { accent: i === 0 || i === 1 })}
      ${head(bx(i + 1) - 5, 68, "right", [.14 + i * .09, .20 + i * .09], { accent: i === 0 || i === 1 })}`).join("")}

    ${line(`M${bx(1) + 71},42 V28 Q${bx(1) + 71},22 ${bx(1) + 77},22 H${bx(3) + 65} Q${bx(3) + 71},22 ${bx(3) + 71},28 V36`, [.44, .56], { dashed: true })}
    ${head(bx(3) + 71, 37, "down", [.52, .58], { dashed: true })}
    ${reveal([.46, .58], `<text class="sw-slot-s is-dim" x="${(bx(1) + bx(3)) / 2 + 71}" y="16" text-anchor="middle" style="font-size:10.5px">통신 끊겨 재실행 시: 다시 안 누르고 장바구니만 확인</text>`)}

    ${line(`M${bx(0) + 71},94 V110`, [.22, .30], { accent: true })}
    ${head(bx(0) + 71, 111, "down", [.26, .32], { accent: true })}
    ${reveal([.28, .40], accentPill(bx(0) + 71, 115, 134, 24, "이미 담김 → 바로 통과", 10), 3)}

    ${line(`M${bx(3) + 71},94 V110`, [.56, .64], { accent: true })}
    ${head(bx(3) + 71, 111, "down", [.60, .66], { accent: true })}
    ${reveal([.62, .74], accentPill(bx(3) + 71, 115, 134, 24, "담김 확인 → 금액 비교", 10), 3)}

    ${line(`M${bx(0) + 71},139 V168`, [.68, .76], { accent: true })}
    ${head(bx(0) + 71, 169, "down", [.72, .78], { accent: true })}
    ${line(`M${bx(3) + 71},139 V168`, [.70, .78], { accent: true })}
    ${head(bx(3) + 71, 169, "down", [.74, .80], { accent: true })}

    ${reveal([.74, .88], `
      ${glassBox(f, 24, 174, 632, 86)}
      <text class="sw-slot-h" x="40" y="197" style="fill:${ACCENT.ink}">실제 장바구니 금액 비교</text>
      ${pill(116, 211, 152, 26, "장바구니 92,000원")}
      <text class="sw-count is-muted" x="206" y="228" text-anchor="middle">=</text>
      ${pill(326, 211, 216, 26, "예상 87,000원 + 즉시할인 5,000원")}
    `, 4)}
    ${line("M434,224 H456 Q461,224 461,219 V209 Q461,204 466,204 H490", [.84, .92], { accent: true })}
    ${head(491, 204, "right", [.88, .94], { accent: true })}
    ${line("M461,224 V233 Q461,238 466,238 H490", [.86, .94], { dashed: true })}
    ${head(491, 238, "right", [.90, .96], { dashed: true })}
    ${reveal([.88, .98], `${accentPill(570, 193, 148, 22, "금액 일치 → 완료", 10.5)}${mutedPill(570, 227, 148, 22, "차액 발생 → 검토 요청", 10.5)}`, 2)}
  `);
}

/* 5) 주문 출고 연동과 매출 · 정산 자동 집계 */
function settlementFigure() {
  const f = "swm-card";
  return figure("settlement", 228, "주문 수집, 매입 완료, 송장 출고를 하나의 주문 상태로 묶고 판매가에서 매입가와 수수료를 자동 차감해 순이익을 대시보드와 정산 엑셀로 집계하는 흐름", `
    ${glassDefs("swm")}
    ${reveal([.02, .20], `
      ${glassBox(f, 24, 22, 184, 184)}
      <text class="sw-slot-h" x="38" y="46">주문 진행 단계</text>
      ${row(36, 62, 160, 28, "① 멀티몰 주문 수집", "", { fill: "#f6f9fb" })}
      ${row(36, 100, 160, 28, "② 매입 · 금액 확인", "", { fill: "#f6f9fb" })}
      ${row(36, 138, 160, 28, "③ 송장 등록 · 출고", "", { fill: "#f6f9fb" })}
    `, 5)}

    ${line("M208,114 H234", [.20, .32], { accent: true })}
    ${head(235, 114, "right", [.28, .36], { accent: true })}

    ${reveal([.28, .50], `
      ${accentBox(f, 240, 22, 212, 184)}
      <text class="sw-slot-h" x="254" y="46" style="fill:${ACCENT.ink}">매출 · 순이익 자동 계산</text>
      ${row(252, 62, 188, 26, "주문 판매가", "120,000원", { rightCls: "sw-slot-s is-dim" })}
      ${row(252, 94, 188, 26, "매입가 · 배송비", "−87,000원", { rightCls: "sw-slot-s is-dim" })}
      ${row(252, 126, 188, 26, "쇼핑몰 수수료", "−11,000원", { rightCls: "sw-slot-s is-dim" })}
      ${pill(346, 162, 188, 26, "자동 정산 순이익  +22,000원", { fill: ACCENT.chip, stroke: ACCENT.edge, cls: "sw-chip-t is-accent" })}
    `, 5)}

    ${line("M452,76 H476", [.56, .68], { accent: true })}
    ${head(477, 76, "right", [.64, .72], { accent: true })}
    ${reveal([.64, .82], `
      ${glassBox(f, 482, 22, 174, 84)}
      <text class="sw-slot-h" x="496" y="44">통계 대시보드</text>
      ${row(494, 56, 150, 32, "몰별 매출 · 마진 추이", "", { fill: "#f6f9fb" })}
    `, 5)}

    ${line("M452,156 H476", [.66, .78])}
    ${head(477, 156, "right", [.74, .82])}
    ${reveal([.74, .94], `
      ${glassBox(f, 482, 122, 174, 84)}
      <text class="sw-slot-h" x="496" y="144">정산 엑셀 출력</text>
      ${row(494, 156, 150, 32, "기간 정산표 · 검토 건", "", { fill: "#f6f9fb" })}
    `, 5)}
  `);
}

const builders = {
  intake: intakeFigure,
  collect: collectFigure,
  verify: verifyFigure,
  cart: cartFigure,
  settlement: settlementFigure
};

export const figureDurations = { intake: 1500, collect: 1550, verify: 1500, cart: 1650, settlement: 1500 };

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
