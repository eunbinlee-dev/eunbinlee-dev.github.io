// 핵심 구현 6개 도식: 전체 구성과 같은 플로팅 글래스 세라믹 카드·은은한 크림슨/슬레이트 선
// 도식 안 모듈·함수 이름은 본문과 전체 구성 블록 부제 표기를 그대로 사용, 버전·파일 크기·시각은 데모 값

const EM = {
  line: "rgba(185, 60, 76, .50)",
  head: "rgba(185, 60, 76, .56)",
  edge: "rgba(185, 60, 76, .24)",
  soft: "#fdf4f6",
  chip: "#f9e4e8",
  dot: "#b93c4c",
  ink: "#912b38"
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

/* 1) 상태 서버: 정해진 단계 줄 위에서 같은 버전을 읽은 두 쓰기 중 먼저 저장한 쪽만 통과, 나중 쓰기는 409 */
function ledgerFigure() {
  const f = "swl-card";
  const states = ["제안", "대본", "장면", "편집", "검토", "완료"];
  const SW = 632 / states.length;
  const cx = i => 24 + SW * i + SW / 2;
  const chevron = x => `<path d="M${x - 2},36 L${x + 1.6},39.5 L${x - 2},43" fill="none" stroke="${SLATE.dash}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>`;
  return figure("ledger", 248, "정해진 단계(제안→대본→장면→편집→검토→완료)에서 사람과 AI가 같은 버전을 읽은 뒤, 먼저 저장한 사람의 대본 승인은 버전이 일치해 장면 단계로 넘어가고 나중 쓰기는 버전 불일치로 409 거절되는 흐름", `
    ${glassDefs("swl")}
    ${states.map((s, i) => reveal([.02 + i * .018, .12 + i * .018], pill(cx(i), 20, 82, 23, s, { size: 10.5 }) + (i < states.length - 1 ? chevron(24 + SW * (i + 1)) : ""))).join("")}
    ${reveal([.14, .24], accentPill(cx(1), 20, 82, 23, "대본", 10.5))}

    ${reveal([.10, .22], `
      ${glassBox(f, 24, 80, 186, 52)}
      <text class="sw-mini" x="38" y="102">사람 (대본 승인)</text>
      <text class="sw-slot-s is-accent" x="38" y="120" style="font-size:10.5px">현재 버전 요청</text>
    `, 4)}
    ${reveal([.16, .28], `
      ${glassBox(f, 24, 176, 186, 52)}
      <text class="sw-mini" x="38" y="198">AI (대본 재제출)</text>
      <text class="sw-slot-s is-dim" x="38" y="216" style="font-size:10.5px">이전 버전 요청</text>
    `, 4)}
    ${reveal([.12, .26], `
      ${glassBox(f, 258, 80, 160, 148)}
      <text class="sw-slot-h" x="272" y="104">상태 서버</text>
      <text class="sw-slot-s is-muted" x="404" y="104" text-anchor="end" style="font-size:9.8px">Durable Objects</text>
      ${row(272, 122, 132, 26, "현재 버전", "일치 확인", { rightCls: "sw-slot-s is-dim", size: 10.5 })}
    `, 4)}

    ${line("M210,106 H252", [.28, .38], { accent: true })}
    ${head(253, 106, "right", [.34, .40], { accent: true })}
    ${reveal([.30, .40], `<text class="sw-slot-s is-accent" x="231" y="98" text-anchor="middle" style="font-size:10px">일치</text>`)}
    ${reveal([.40, .52], row(272, 158, 132, 26, "새 버전", "갱신 완료", { fill: EM.chip, stroke: EM.edge, leftCls: "sw-mini is-accent", rightCls: "sw-slot-s is-accent", size: 10.5 }), 3)}
    ${line("M418,106 H458", [.46, .54], { accent: true })}
    ${head(459, 106, "right", [.50, .56], { accent: true })}
    ${reveal([.50, .62], `
      ${accentBox(f, 464, 80, 192, 52)}
      <text class="sw-slot-h" x="478" y="102" style="fill:${EM.ink}">장면 생성 단계</text>
      <text class="sw-slot-s is-dim" x="478" y="120" style="font-size:10.5px">승인 저장 (버전 +1)</text>
    `, 4)}
    ${reveal([.54, .64], pill(cx(1), 20, 82, 23, "대본", { size: 10.5 }) + accentPill(cx(2), 20, 82, 23, "장면", 10.5))}

    ${line("M210,202 H252", [.64, .74], { dashed: true })}
    ${head(253, 202, "right", [.70, .76], { dashed: true })}
    ${reveal([.66, .76], `<text class="sw-slot-s" x="231" y="194" text-anchor="middle" style="font-size:10px;fill:${WARN.ink}">불일치</text>`)}
    ${line("M418,202 H468", [.76, .84], { dashed: true })}
    ${rejectBadge(480, 202, [.80, .90], f)}
    ${reveal([.82, .94], `
      <text class="sw-mini" x="498" y="198">409 저장 차단</text>
      <text class="sw-slot-s is-muted" x="498" y="216" style="font-size:10.5px">먼저 반영된 수정 보호</text>
    `, 3)}
  `);
}

/* 2) 타임라인 맞추기: 예상 타임라인 · 실제 대사 음성 · 확정 타임라인의 세 줄 시간축 */
function timingFigure() {
  const f = "swt-card";
  const x = t => 178 + t * 15.4;
  const est = [0, 5.6, 11.2, 16.8, 22.4, 28];
  const fin = [0, 4.3, 10.5, 16, 22.9, 28];
  const band = (cy, name, code, [a, b]) => reveal([a, b], `
    <rect x="24" y="${cy - 20}" width="632" height="40" rx="10" fill="${SLATE.band}"/>
    <text class="sw-mini" x="36" y="${cy - 2}">${name}</text>
    <text class="sw-slot-s is-muted" x="36" y="${cy + 13}" style="font-size:9.5px">${code}</text>
  `);
  const scene = (t0, t1, cy, i, accent, [a, b]) => reveal([a, b], `
    <rect x="${x(t0) + 1.5}" y="${cy - 11}" width="${x(t1) - x(t0) - 3}" height="22" rx="6" ${accent
      ? `fill="${EM.chip}" stroke="${EM.edge}" stroke-width=".9"`
      : `fill="#ffffff" stroke="${SLATE.dash}" stroke-width=".95" stroke-dasharray="3.5 3"`}/>
    <text class="sw-slot-s ${accent ? "is-accent" : "is-muted"}" x="${(x(t0) + x(t1)) / 2}" y="${cy + 3.8}" text-anchor="middle" style="font-size:10px">컷 ${i + 1}</text>
  `, 3);
  const clip = (t0, t1, cy, i, [a, b]) => {
    const x0 = x(t0) + 1.5, x1 = x(t1) - 3;
    let bars = "";
    for (let px = x0 + 6, k = 0; px < x1 - 4; px += 4, k++) {
      const h = 3 + Math.abs(Math.sin(k * 1.7 + i * 2.3)) * 9;
      bars += `<line x1="${px.toFixed(1)}" y1="${(cy - h / 2).toFixed(1)}" x2="${px.toFixed(1)}" y2="${(cy + h / 2).toFixed(1)}"/>`;
    }
    return reveal([a, b], `
      <rect x="${x0}" y="${cy - 11}" width="${x1 - x0}" height="22" rx="6" fill="#ffffff" stroke="${SLATE.edge}" stroke-width=".9"/>
      <g stroke="${EM.line}" stroke-width="1.6" stroke-linecap="round">${bars}</g>
    `, 3);
  };
  return figure("timing", 264, "대본 단계의 예상 타임라인을 ElevenLabs 실제 대사 음성 발화 길이에 맞춰 확정 타임라인으로 재정렬하며, 승인 대사가 바뀌면 409로 차단하고 장면 순서와 전체 길이를 맞추는 시간축", `
    ${glassDefs("swt")}
    ${[0, 7, 14, 21, 28].map((t, i) => `
      <text class="sw-slot-s is-muted" x="${x(t)}" y="24" text-anchor="middle" style="font-size:10px">${i === 0 ? "시작" : i === 4 ? "끝" : ""}</text>
      <line x1="${x(t)}" y1="32" x2="${x(t)}" y2="206" stroke="${SLATE.grid}" stroke-width="1" stroke-dasharray="2 3"/>`).join("")}
    ${band(62, "예상 타임라인", "대본 단계 추정", [.02, .14])}
    ${band(120, "대사 음성", "ElevenLabs 합성", [.06, .18])}
    ${band(178, "확정 타임라인", "실제 발화 기준", [.10, .22])}
    ${est.slice(0, -1).map((t, i) => scene(t, est[i + 1], 62, i, false, [.14 + i * .03, .24 + i * .03])).join("")}
    ${fin.slice(0, -1).map((t, i) => clip(t, fin[i + 1] - .15, 120, i, [.32 + i * .035, .42 + i * .035])).join("")}
    ${fin.slice(1).map((t, i) => reveal([.52 + i * .02, .62 + i * .02], `<line x1="${x(t) - 1.5}" y1="133" x2="${x(t) - 1.5}" y2="166" stroke="${EM.edge}" stroke-width="1.2" stroke-linecap="round"/>`)).join("")}
    ${fin.slice(0, -1).map((t, i) => scene(t, fin[i + 1], 178, i, true, [.60 + i * .03, .70 + i * .03])).join("")}
    ${reveal([.80, .92], pill(124, 226, 200, 24, "승인 대사 변경 시 409 차단", { fill: "#ffffff", stroke: WARN.edge, size: 10.5 }), 3)}
    ${reveal([.84, .96], accentPill(346, 226, 212, 24, "장면 순서 · 개수 일치 검증", 10.5), 3)}
    ${reveal([.88, 1], pill(560, 226, 184, 24, "속도 · 쉼 간격 길이 보정", { size: 10.5 }), 3)}
  `);
}

/* 3) 로컬 GPU 순번 배정: 작업 스케줄러 · 제작 PC 연결기 · ComfyUI 세 참여자의 주고받기 순서 */
function comfyFigure() {
  const f = "swc-card";
  const L = [112, 340, 568];
  const actor = (cx, name, code, [a, b]) => reveal([a, b], `
    ${glassBox(f, cx - 88, 18, 176, 44)}
    <text class="sw-mini" x="${cx}" y="37" text-anchor="middle">${name}</text>
    <text class="sw-slot-s is-muted" x="${cx}" y="53" text-anchor="middle" style="font-size:10px">${code}</text>
  `, 4);
  const msg = (from, to, y, text, [a, b], opts = {}) => {
    const dir = to > from ? 1 : -1;
    const x0 = from + dir * 4, x1 = to - dir * 6;
    return `${line(`M${x0},${y} H${x1}`, [a, b], opts)}${head(x1 + dir, y, dir > 0 ? "right" : "left", [b - .06, b], opts)}
      ${reveal([a + .02, b], `<text class="sw-slot-s ${opts.accent ? "is-accent" : "is-dim"}" x="${(from + to) / 2}" y="${y - 7}" text-anchor="middle" style="font-size:10.5px">${text}</text>`)}`;
  };
  return figure("comfy", 282, "제작 PC 연결기가 작업 스케줄러에 대기 작업을 조회하면 다른 채널 작업을 우선 배정받고, 연결기는 동일 요청 키 중복을 막고 실행 기록을 남긴 뒤 prompt_id로 ComfyUI에 제출하며, 응답을 잃으면 재전송하지 않고 실행 기록과 대기열을 역조회해 복구하는 순서", `
    ${glassDefs("swc")}
    ${actor(L[0], "작업 스케줄러", "채널별 GPU 순번", [.02, .12])}
    ${actor(L[1], "제작 PC 연결기", "중복 실행 차단", [.04, .14])}
    ${actor(L[2], "ComfyUI", "로컬 GPU 엔진", [.06, .16])}
    ${L.map((cx, i) => reveal([.08, .18], `<line x1="${cx}" y1="62" x2="${cx}" y2="${i ? 270 : 168}" stroke="${SLATE.grid}" stroke-width="1.2" stroke-dasharray="3 3"/>`)).join("")}

    ${msg(L[1], L[0], 86, "대기 작업 조회", [.14, .24])}
    ${msg(L[0], L[1], 112, "다른 채널 우선 배정", [.24, .34], { accent: true })}
    ${reveal([.32, .44], `
      ${glassBox(f, L[1] - 92, 126, 184, 40, { r: 9 })}
      <text class="sw-slot-s is-dim" x="${L[1]}" y="142" text-anchor="middle" style="font-size:10.5px">동일 요청 키 중복 제출 차단</text>
      <text class="sw-slot-s is-dim" x="${L[1]}" y="158" text-anchor="middle" style="font-size:10.5px">실행 기록 먼저 저장 후 제출</text>
    `, 4)}
    ${msg(L[1], L[2], 186, "작업 제출 (prompt_id = 작업 ID)", [.44, .54], { accent: true })}
    ${line(`M${L[2] - 4},208 H470`, [.56, .64], { dashed: true })}
    ${rejectBadge(458, 208, [.60, .70], f)}
    ${reveal([.62, .72], `<text class="sw-slot-s" x="${(L[2] + 470) / 2}" y="224" text-anchor="middle" style="font-size:10.5px;fill:${WARN.ink}">응답 유실</text>`)}
    ${reveal([.64, .76], `<text class="sw-slot-s is-dim" x="${L[1] + 56}" y="205" text-anchor="middle" style="font-size:10.5px">재전송 보류</text>
      <text class="sw-slot-s is-muted" x="${L[1] + 56}" y="220" text-anchor="middle" style="font-size:10px">중복 생성 방지</text>`)}
    ${msg(L[1], L[2], 246, "대기열 상태 역조회", [.74, .84], { accent: true })}
    ${msg(L[2], L[1], 266, "실제 완료 상태 복구", [.86, .96])}

    ${reveal([.50, .66], `
      ${dashedBox(24, 180, 176, 56, 10)}
      <text class="sw-slot-s is-dim" x="38" y="202" style="font-size:10.5px">PC 재연결 시 상태 복구</text>
      <text class="sw-slot-s is-accent" x="38" y="220" style="font-size:10.5px">진행 작업 이어서 확인</text>
    `, 3)}
  `);
}

/* 4) 장면 단위 재생성: 검토 회차의 장면 필름과 다음 제출 회차, 유지 컷은 그대로 넘어감 */
function regenFigure() {
  const f = "swr-card";
  const X0 = 132, W = 54, H = 90, G = 10;
  const fx = i => X0 + i * (W + G);
  const marks = ["유지", "이미지", "유지", "둘 다", "유지", "유지"];
  const art = (i, y, fresh) => {
    const x = fx(i);
    const sun = [.32, .7, .5, .26, .66, .44][i];
    const hill = [.7, .62, .74, .58, .68, .64][i];
    return `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="7" fill="url(#${fresh ? "swr-new" : "swr-art"})" stroke="${fresh ? EM.edge : SLATE.edge}" stroke-width=".9"/>
      <circle cx="${x + W * sun}" cy="${y + H * .3}" r="5.5" fill="#ffffff" opacity=".82"/>
      <path d="M${x},${y + H * hill} Q${x + W * .38},${y + H * (hill - .12)} ${x + W * .62},${y + H * (hill - .02)} T${x + W},${y + H * (hill - .06)} V${y + H - 7} Q${x + W},${y + H} ${x + W - 7},${y + H} H${x + 7} Q${x},${y + H} ${x},${y + H - 7} Z" fill="#ffffff" opacity=".5"/>
      <text class="sw-slot-s ${fresh ? "is-accent" : "is-dim"}" x="${x + 7}" y="${y + 15}" style="font-size:9.5px">컷 ${i + 1}</text>`;
  };
  const tag = (i) => marks[i] === "유지"
    ? pill(fx(i) + W / 2, 130, 50, 20, "유지", { fill: "rgba(255, 255, 255, .78)", stroke: SLATE.edge, cls: "sw-chip-t is-muted", size: 10 })
    : accentPill(fx(i) + W / 2, 130, 50, 20, marks[i], 10);
  return figure("regen", 282, "이전 회차 검토에서 컷 2는 이미지 수정, 컷 4는 대본·이미지 수정을 지정하고 나머지 컷은 유지로 고정하며, 다음 회차에서는 요청한 컷만 새로 생성해 제출하고 누락과 회차 상한을 검증하는 장면 필름", `
    ${glassDefs("swr")}
    <defs>
      <linearGradient id="swr-art" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1f7"/><stop offset="1" stop-color="#e2e8f0"/></linearGradient>
      <linearGradient id="swr-new" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcedf0"/><stop offset="1" stop-color="#f5d9de"/></linearGradient>
    </defs>
    ${reveal([.02, .14], `
      <text class="sw-mini" x="24" y="68">이전 회차 검토</text>
      <text class="sw-slot-s is-muted" x="24" y="84" style="font-size:9.5px">고칠 컷만 지정</text>
    `)}
    ${[0, 1, 2, 3, 4, 5].map(i => reveal([.04 + i * .025, .16 + i * .025], art(i, 24, false), 4)).join("")}
    ${[1, 3].map((i, k) => reveal([.24 + k * .04, .34 + k * .04], `<rect x="${fx(i)}" y="24" width="${W}" height="${H}" rx="7" fill="none" stroke="${EM.line}" stroke-width="1.3"/>`)).join("")}
    ${[0, 1, 2, 3, 4, 5].map(i => reveal([.26 + i * .02, .36 + i * .02], tag(i), 3)).join("")}

    ${[0, 1, 2, 3, 4, 5].map(i => {
      const cx = fx(i) + W / 2;
      return marks[i] === "유지"
        ? reveal([.42, .52], `<line x1="${cx}" y1="154" x2="${cx}" y2="170" stroke="${SLATE.grid}" stroke-width="1.3" stroke-linecap="round"/>`)
        : line(`M${cx},154 V168`, [.42, .52], { accent: true }) + head(cx, 169, "down", [.48, .54], { accent: true });
    }).join("")}

    ${reveal([.50, .62], `
      <text class="sw-mini" x="24" y="218">다음 회차 제출</text>
      <text class="sw-slot-s is-muted" x="24" y="234" style="font-size:9.5px">요청 컷만 교체</text>
    `)}
    ${[0, 1, 2, 3, 4, 5].map(i => {
      const fresh = marks[i] !== "유지";
      return reveal(fresh ? [.58 + (i === 3 ? .05 : 0), .70 + (i === 3 ? .05 : 0)] : [.52, .64], `<g${fresh ? "" : ` opacity=".78"`}>${art(i, 176, fresh)}</g>`, 4);
    }).join("")}

    ${reveal([.08, .22], `
      ${glassBox(f, 520, 24, 136, 90)}
      <text class="sw-slot-h" x="534" y="45">수정 범위</text>
      ${pill(588, 52, 108, 17, "이미지 수정", { size: 9.8 })}
      ${pill(588, 73, 108, 17, "대본 수정", { size: 9.8 })}
      ${pill(588, 94, 108, 17, "이미지 · 대본", { size: 9.8 })}
    `, 4)}
    ${reveal([.72, .86], `
      ${accentBox(f, 520, 176, 136, 90)}
      <text class="sw-slot-h" x="534" y="198" style="fill:${EM.ink}">제출 전 검증</text>
      ${checkMark(540, 220)}
      <text class="sw-slot-s is-dim" x="552" y="224" style="font-size:10.2px">요청 컷 모두 갱신</text>
      ${checkMark(540, 246)}
      <text class="sw-slot-s is-dim" x="552" y="250" style="font-size:10.2px">재생성 상한 확인</text>
    `, 4)}
  `);
}

/* 5) 완성본 승인 경계: 검토 전 일치 검증 → 사람 전용 검토 관문 → R2 확정본 백업 */
function gateFigure() {
  const f = "swg-card";
  const check = (y, name, code, [a, b]) => reveal([a, b], `
    ${checkMark(42, y)}
    <text class="sw-slot-s is-dim" x="56" y="${y + 4}" style="font-size:10.5px">${name}</text>
    ${code ? `<text class="sw-slot-s is-accent" x="204" y="${y + 4}" text-anchor="end" style="font-size:10px">${code}</text>` : ""}
  `, 3);
  return figure("gate", 236, "검토 요청 전 업로드 영상·게시 설명·버전 키 일치를 확인한 뒤 완성본 검토로 넘기고, 에이전트의 자가 승인은 403으로 거절하고 사람 승인만 받아 Cloudflare R2 확정본 백업의 크기 일치 후 게시 대기로 넘기는 관문", `
    ${glassDefs("swg")}
    ${reveal([.02, .16], `
      ${glassBox(f, 24, 34, 194, 164)}
      <text class="sw-slot-h" x="38" y="60">검토 전 일치 검증</text>
    `, 4)}
    ${check(92, "완성 영상 파일", "최신본", [.10, .20])}
    ${check(120, "게시 설명 · 제목", "입력됨", [.14, .24])}
    ${check(148, "파일 버전 번호", "일치", [.18, .28])}
    ${check(176, "저장소 파일 키", "일치", [.22, .32])}

    ${line("M218,118 H256", [.30, .38], { accent: true })}
    ${head(257, 118, "right", [.34, .40], { accent: true })}
    ${reveal([.34, .46], `
      ${glassBox(f, 262, 92, 156, 52)}
      <text class="sw-slot-h" x="340" y="114" text-anchor="middle">완성본 검토</text>
      <text class="sw-slot-s is-muted" x="340" y="132" text-anchor="middle" style="font-size:10px">사람 승인 관문</text>
    `, 4)}

    ${reveal([.40, .50], mutedPill(340, 30, 112, 24, "AI 에이전트"))}
    ${line("M340,54 V86", [.46, .54], { dashed: true })}
    ${rejectBadge(340, 71, [.50, .60], f)}
    ${reveal([.52, .62], `<text class="sw-slot-s" x="356" y="75" style="font-size:10.5px;fill:${WARN.ink}">403 거절</text>`)}

    ${reveal([.52, .62], accentPill(340, 182, 112, 24, "사람 검토자"))}
    ${line("M340,182 V150", [.58, .66], { accent: true })}
    ${head(340, 149, "up", [.62, .68], { accent: true })}
    ${reveal([.62, .72], `<text class="sw-slot-s is-accent" x="352" y="170" style="font-size:10px">최종 승인</text>`)}

    ${line("M418,118 H458", [.70, .78], { accent: true })}
    ${head(459, 118, "right", [.74, .80], { accent: true })}
    ${reveal([.74, .86], `
      ${accentBox(f, 464, 34, 192, 164)}
      <text class="sw-slot-h" x="478" y="56" style="fill:${EM.ink}">R2 확정본 백업</text>
      ${fileIcon(480, 84)}
      <text class="sw-slot-s is-dim" x="498" y="88" style="font-size:10.5px">편집 완성본</text>
      <text class="sw-slot-s is-dim" x="642" y="88" text-anchor="end" style="font-size:10px">원본</text>
      ${fileIcon(480, 114)}
      <text class="sw-slot-s is-dim" x="498" y="118" style="font-size:10.5px">확정본 사본</text>
      <text class="sw-slot-s is-accent" x="642" y="118" text-anchor="end" style="font-size:10px">크기 대조</text>
    `, 4)}
    ${reveal([.84, .94], `
      ${checkMark(486, 144)}
      <text class="sw-slot-s is-accent" x="500" y="148" style="font-size:10.5px">게시 대기 확정</text>
      <text class="sw-slot-s is-muted" x="478" y="174" style="font-size:10px">실패 시 사본 삭제</text>
      <text class="sw-slot-s is-muted" x="478" y="189" style="font-size:10px">승인은 저장하지 않음</text>
    `, 3)}
  `);
}

/* 6) 예약 업로드 이어 올리기: 전송 막대 위 응답 유실 지점에서 수신량을 묻고 HTTP 308 위치부터 재개 */
function resumeFigure() {
  const f = "swu-card";
  const BX = 24, BW = 632;
  const cut = BX + BW * .44;
  const fill = (x0, x1, [a, b], color) => `<path class="sw-draw" data-draw="${a},${b}" pathLength="1" d="M${x0},98 H${x1}" fill="none" stroke="${color}" stroke-width="20" stroke-linecap="butt"/>`;
  return figure("resume", 264, "승인된 최신 버전을 단독 임대해 비공개 예약(publishAt)으로 업로드하던 중 응답을 잃으면, 암호화된 세션으로 수신량을 조회해 HTTP 308 응답이 알려 준 지점부터 이어 올리고, 세션이 불확실하면 새로 올리지 않고 멈추며 예약 시각 후 공개 여부를 확인하는 흐름", `
    ${glassDefs("swu")}
    ${reveal([.02, .12], accentPill(118, 18, 188, 24, "최신 승인본 단독 임대"), 3)}
    ${reveal([.05, .15], pill(326, 18, 176, 24, "비공개 예약 (publishAt)"), 3)}
    ${reveal([.08, .18], pill(536, 18, 192, 24, "빈 게시 날짜 자동 배정"), 3)}

    ${reveal([.10, .20], `
      <text class="sw-slot-s is-muted" x="24" y="74" style="font-size:10.5px">YouTube Resumable Upload</text>
      <rect x="${BX}" y="87" width="${BW}" height="22" rx="7" fill="${SLATE.band}" stroke="${SLATE.edge}" stroke-width=".9"/>
    `)}
    <clipPath id="swu-bar"><rect x="${BX}" y="87" width="${BW}" height="22" rx="7"/></clipPath>
    <g clip-path="url(#swu-bar)">
      ${fill(BX, cut, [.16, .34], "#f4d3d9")}
      ${fill(cut, BX + BW, [.72, .92], "#f4d3d9")}
    </g>
    ${rejectBadge(cut, 98, [.34, .42], f)}
    ${reveal([.36, .46], `<text class="sw-slot-s" x="${cut}" y="129" text-anchor="middle" style="font-size:10.5px;fill:${WARN.ink}">연결 끊김</text>`)}

    ${line(`M${cut},136 V158 H${cut + 22}`, [.42, .50])}
    ${head(cut + 23, 158, "right", [.46, .52])}
    ${reveal([.44, .56], `
      <text class="sw-mini" x="24" y="162">수신 위치 문의</text>
      ${glassBox(f, cut + 28, 144, 294, 28, { r: 9 })}
      <text class="sw-slot-s is-dim" x="${cut + 42}" y="162" style="font-size:10.5px">암호화 세션으로 받은 양 조회</text>
    `, 3)}
    ${reveal([.54, .66], `
      <text class="sw-mini" x="24" y="198">중단 지점 재개</text>
      ${accentBox(f, cut + 28, 180, 294, 28)}
      <text class="sw-slot-s is-accent" x="${cut + 42}" y="198" style="font-size:10.5px">HTTP 308 → 끊긴 지점부터 이어 올리기</text>
    `, 3)}
    ${line(`M${cut + 322},194 H644 V114`, [.62, .72], { accent: true })}
    ${head(644, 113, "up", [.68, .74], { accent: true })}

    ${reveal([.80, .94], `
      ${rejectBadge(36, 238, [.80, .90], f)}
      <text class="sw-slot-s is-dim" x="52" y="242" style="font-size:10.5px">세션 불확실 시 신규 등록 차단</text>
    `, 3)}
  `);
}

const builders = {
  ledger: ledgerFigure,
  timing: timingFigure,
  comfy: comfyFigure,
  regen: regenFigure,
  gate: gateFigure,
  resume: resumeFigure
};

export const figureDurations = { ledger: 1600, timing: 1650, comfy: 1700, regen: 1600, gate: 1600, resume: 1650 };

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
