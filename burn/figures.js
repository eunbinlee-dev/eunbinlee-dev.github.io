// Burn My Nest 핵심 구현 도식 6개: 수식·세부 숫자 대신 설계 원리가 한눈에 보이는 시각 구조(비율 환산·역할 경계·자동화 도구·회전 필터·슬롯 판정·체크포인트)
import { glassDefs, card, line, head, reveal, reject, pass, figure } from "../detail/figure_kit.js?v=6cc8224e79dc1d04";

const fmt = n => Number(n.toFixed(1));
// 직각 경로를 둥근 모서리로 이음
function routeD(pts, r = 6) {
  let d = `M${fmt(pts[0][0])},${fmt(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.min(r, l1 / 2, l2 / 2);
    const p = [b[0] - (b[0] - a[0]) / l1 * k, b[1] - (b[1] - a[1]) / l1 * k];
    const q = [b[0] + (c[0] - b[0]) / l2 * k, b[1] + (c[1] - b[1]) / l2 * k];
    d += ` L${fmt(p[0])},${fmt(p[1])} Q${fmt(b[0])},${fmt(b[1])} ${fmt(q[0])},${fmt(q[1])}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L${fmt(last[0])},${fmt(last[1])}`;
}

function arrow(pts, [a, b], tone = "") {
  const [p, q] = pts.slice(-2);
  const dir = q[0] > p[0] ? "r" : q[0] < p[0] ? "l" : q[1] > p[1] ? "d" : "u";
  return line(routeD(pts), [a, b], tone) + head(q[0], q[1], dir, [Math.max(0, b - .07), Math.min(1, b + .03)], tone);
}

// 제목 + 보조 두 줄 칩
function chip(fid, x, y, w, h, { t, s = "", tone = "", tTone = "", code = false, shadow = "chip" } = {}) {
  const cx = x + w / 2;
  const tY = s ? y + h / 2 - 3 : y + h / 2 + 4.3;
  return card(fid, x, y, w, h, { tone, shadow, r: Math.min(10, h / 3) }) +
    `<text class="fk-t${tTone ? " is-" + tTone : ""}" x="${cx}" y="${fmt(tY)}" text-anchor="middle">${t}</text>` +
    (s ? `<text class="${code ? "fk-code" : "fk-s"}" x="${cx}" y="${fmt(y + h / 2 + 12)}" text-anchor="middle">${s}</text>` : "");
}

const tag = (x, y, text, anchor = "start") => `<text class="fk-tag" x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
const subTag = (x, y, text, anchor = "end") => `<text class="fk-s" x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
const divider = y => `<line class="fk-divider" x1="36" y1="${y}" x2="644" y2="${y}"/>`;

/* 1) 원본 좌표 기반 레이어 자동 배치: 원본 영역 → 비율 자동 환산 → 세로 화면·긴 컷 스크롤 */
function layoutFigure() {
  const f = "bl";
  return figure("layout", "원본 원화의 레이어 영역(SourceLayout)을 기준점 비율로 자동 환산해 세로 게임 화면의 같은 자리에 배치하고, 화면보다 긴 컷은 넘치는 높이를 세로 스크롤 구간으로 분리하는 도식", "0 0 680 288", `
    ${glassDefs(f)}
    ${reveal([0, .24], `
      ${card(f, 36, 24, 172, 240, { r: 12 })}
      <text class="fk-t" x="52" y="47">원본 원화</text>
      <text class="fk-s" x="192" y="47" text-anchor="end">아트 원본</text>
      <rect class="fk-canvas" x="68" y="60" width="108" height="176" rx="5"/>
      <rect class="fk-layer" x="90" y="156" width="64" height="46" rx="4"/>
      <circle class="fk-origin" cx="68" cy="60" r="3.4"/>
      <text class="fk-s" x="76" y="74">기준점</text>
      <text class="fk-s" x="122" y="218" text-anchor="middle">움직일 레이어</text>`, 6)}
    ${arrow([[208, 144], [240, 144]], [.2, .36])}
    ${reveal([.28, .54], `
      ${card(f, 244, 52, 192, 184, { r: 12 })}
      <text class="fk-t" x="260" y="76">SourceLayout</text>
      <text class="fk-s" x="420" y="76" text-anchor="end">자동 환산</text>
      <line class="fk-divider" x1="260" y1="88" x2="420" y2="88"/>
      ${card(f, 260, 102, 160, 34, { r: 8, tone: "soft", shadow: "chip" })}
      <text class="fk-s" x="340" y="123" text-anchor="middle">원본 비율 → 화면 기준점</text>
      ${card(f, 260, 144, 160, 34, { r: 8, tone: "soft", shadow: "chip" })}
      <text class="fk-s" x="340" y="165" text-anchor="middle">긴 컷 → 세로 스크롤 분리</text>
      <rect class="fk-result" x="260" y="190" width="160" height="32" rx="9"/>
      <text class="fk-s is-accent" x="340" y="210" text-anchor="middle">원화 교체 시 코드 수정 없음</text>`, 6)}
    ${arrow([[436, 144], [468, 144]], [.5, .66], "accent")}
    ${reveal([.58, .86], `
      ${card(f, 472, 24, 172, 240, { r: 12, tone: "accent" })}
      <text class="fk-t" x="488" y="47">Unity 화면</text>
      <text class="fk-s" x="628" y="47" text-anchor="end">세로 비율</text>
      <rect class="fk-canvas is-view" x="504" y="60" width="108" height="148" rx="5"/>
      <rect class="fk-layer is-placed" x="526" y="138" width="64" height="40" rx="4"/>
      <circle class="fk-origin" cx="558" cy="158" r="2.8"/>
      <text class="fk-s" x="558" y="196" text-anchor="middle">같은 자리 배치</text>
      <rect x="504" y="212" width="108" height="28" rx="4" fill="rgba(75,119,150,.08)" stroke="rgba(75,119,150,.42)" stroke-dasharray="3 2.5" stroke-width=".9"/>
      <text class="fk-s is-accent" x="558" y="230" text-anchor="middle">긴 컷 스크롤 영역</text>`, 6)}
  `);
}

/* 2) AI 원화 협업 경계와 검증 루프 */
function boundaryFigure() {
  const f = "bb";
  const lane = [
    { x: 36, t: "선별", s: "쓸 컷 고르기" },
    { x: 186, t: "분리", s: "움직일 레이어" },
    { x: 336, t: "조정", s: "원본 좌표 맞춤" },
    { x: 486, t: "검증", s: "직접 플레이" }
  ];
  const at = [[.22, .38], [.36, .5], [.48, .62], [.6, .74]];
  return figure("boundary", "AI에는 원화 후보 생성만 맡기고 선별·분리·좌표 조정·직접 플레이 검증을 수행하며, 위치가 어긋나면 좌표만 수정하고 구도가 안 맞을 때만 재생성을 요청해 장면 빌더에 반영하는 도식", "0 0 680 288", `
    ${glassDefs(f)}
    ${tag(36, 30, "AI에 맡긴 일")}
    ${reveal([0, .18], chip(f, 36, 40, 150, 56, { t: "원화 후보 생성", s: "장면별 여러 컷", tone: "soft", shadow: "card" }), 5)}
    ${arrow([[111, 96], [111, 148]], [.14, .26])}
    ${tag(36, 139, "직접 한 일")}
    ${lane.map((c, i) => reveal(at[i], chip(f, c.x, 150, 124, 70, { t: c.t, s: c.s, shadow: "card" }), 5)).join("")}
    ${arrow([[160, 185], [182, 185]], [.34, .42])}
    ${arrow([[310, 185], [332, 185]], [.46, .54])}
    ${arrow([[460, 185], [482, 185]], [.58, .66])}
    ${arrow([[582, 150], [582, 98]], [.72, .84], "accent")}
    ${reveal([.78, .9], pass(582, 123), 0)}
    ${reveal([.8, .94], chip(f, 520, 40, 124, 56, { t: "장면 빌더 반영", s: "판정 코드 그대로", tone: "accent", tTone: "accent", shadow: "card" }), 5)}
    ${arrow([[520, 220], [520, 252], [398, 252], [398, 224]], [.76, .9], "except")}
    ${reveal([.86, 1], `<text class="fk-s is-warn" x="459" y="272" text-anchor="middle">위치만 어긋남 → 좌표 수정</text>`, 0)}
    ${arrow([[500, 150], [500, 68], [190, 68]], [.78, .94], "except")}
    ${reveal([.88, 1], `<text class="fk-s is-warn" x="345" y="60" text-anchor="middle">구도가 손동작과 안 맞음 → 다시 생성 요청</text>`, 0)}
  `);
}

/* 3) 장면 빌더와 챕터 디버거: 6개 핵심 카드 + 2개 안전장치 */
function toolsFigure() {
  const f = "bt";
  const topSteps = [
    { x: 36, w: 180, t: "레이어 자동 배치", s: "SourceLayout", code: true },
    { x: 250, w: 180, t: "참조 자동 연결", s: "SerializedObject", code: true },
    { x: 464, w: 180, t: "씬 저장 및 빌드 등록", s: "WebGL 빌드 검증", tone: "accent", tTone: "accent" }
  ];
  const botSteps = [
    { x: 36, w: 180, t: "대상 챕터 선택", s: "에디터 디버거 창" },
    { x: 250, w: 180, t: "요청 보관 후 정지", s: "SessionState", code: true, tone: "soft" },
    { x: 464, w: 180, t: "대상 장면 즉시 재생", s: "읽은 즉시 요청 비움", tone: "accent", tTone: "accent" }
  ];
  return figure("tools", "장면 빌더가 레이어 배치, SerializedObject 참조 연결, 저장과 빌드 등록을 자동 실행하고 재생 중 실행과 실패 빌드를 차단하며, 챕터 디버거가 SessionState에 요청을 남겨 편집 모드에서 해당 장면을 바로 여는 도식", "0 0 680 302", `
    ${glassDefs(f)}
    ${tag(36, 28, "장면 빌더")}
    ${topSteps.map((c, i) => reveal([i * .12, i * .12 + .18], chip(f, c.x, 40, c.w, 50, { t: c.t, s: c.s, code: c.code, tone: c.tone, tTone: c.tTone, shadow: "card" }), 5)).join("")}
    ${arrow([[216, 65], [246, 65]], [.14, .24])}
    ${arrow([[430, 65], [460, 65]], [.26, .36], "accent")}
    ${arrow([[126, 90], [126, 108]], [.24, .34], "except")}
    ${reveal([.3, .44], card(f, 36, 111, 196, 28, { tone: "except" }) + reject(52, 125) + `<text class="fk-s is-warn" x="65" y="129">재생 중 실행 차단</text>`, 4)}
    ${divider(158)}
    ${tag(36, 182, "챕터 디버거")}
    ${botSteps.map((c, i) => reveal([.44 + i * .13, .44 + i * .13 + .18], chip(f, c.x, 194, c.w, 50, { t: c.t, s: c.s, code: c.code, tone: c.tone, tTone: c.tTone, shadow: "card" }), 5)).join("")}
    ${arrow([[216, 219], [246, 219]], [.56, .66])}
    ${arrow([[430, 219], [460, 219]], [.7, .82], "accent")}
    ${arrow([[554, 244], [554, 260]], [.84, .92], "except")}
    ${reveal([.88, 1], card(f, 444, 263, 200, 28, { tone: "except" }) + `<text class="fk-s is-warn" x="544" y="281" text-anchor="middle">요청 없으면 타이틀부터 실행</text>`, 4)}
  `);
}

/* 4) 회전 제스처 필터링과 입력·표시 각도 분리: 왼쪽 다이얼 중심 + 오른쪽 3단계 파이프라인 */
function rotateFigure() {
  const f = "br";
  const cx = 138, cy = 114, r = 56;
  const pt = deg => {
    const a = (deg - 90) * Math.PI / 180;
    return [fmt(cx + r * Math.cos(a)), fmt(cy + r * Math.sin(a))];
  };
  const [ix, iy] = pt(244), [dx, dy] = pt(216);
  return figure("rotate", "손잡이 회전 입력을 DeltaAngle로 추출해 급격한 튐을 버리고, 프레임 회전 속도를 제한한 뒤 표시 각도가 MoveTowards로 뒤따라가 둘 다 목표에 닿아야 완료하는 도식", "0 0 680 264", `
    ${glassDefs(f)}
    ${reveal([0, .2], `
      ${card(f, 36, 24, 204, 216, { r: 12 })}
      <circle class="fk-dial" cx="${cx}" cy="${cy}" r="${r}"/>
      <text class="fk-s" x="${cx}" y="${cy - 4}" text-anchor="middle">회전 누적</text>
      <text class="fk-t" x="${cx}" y="${cy + 13}" text-anchor="middle">목표 도달 판정</text>`, 6)}
    ${line(`M${cx},${cy - r} A${r},${r} 0 1 1 ${ix},${iy}`, [.12, .72], "accent dial")}
    ${reveal([.64, .78], `<circle class="fk-knob is-display" cx="${dx}" cy="${dy}" r="4.6"/><circle class="fk-knob" cx="${ix}" cy="${iy}" r="5.6"/>`, 0)}
    ${reveal([.72, .86], `
      <circle class="fk-legend" cx="72" cy="208" r="4"/><text class="fk-s" x="82" y="212">입력 각도</text>
      <circle class="fk-legend is-display" cx="148" cy="208" r="4"/><text class="fk-s" x="158" y="212">표시 각도</text>`, 0)}
    ${reveal([.18, .34], chip(f, 276, 32, 186, 52, { t: "각도 변화 추출", s: "DeltaAngle (시계 방향)", shadow: "card" }), 5)}
    ${arrow([[462, 58], [492, 58]], [.3, .42], "except")}
    ${reveal([.36, .52], card(f, 496, 32, 148, 52, { tone: "except" }) + reject(514, 58) + `
      <text class="fk-t is-warn" x="530" y="54">급격한 튐 버림</text>
      <text class="fk-s is-warn" x="530" y="70">경계 오입력 차단</text>`, 4)}
    ${arrow([[369, 84], [369, 103]], [.38, .48])}
    ${reveal([.44, .6], chip(f, 276, 106, 186, 52, { t: "프레임 속도 제한", s: "과도한 회전 차단", tone: "soft", shadow: "card" }), 5)}
    ${arrow([[369, 158], [369, 177]], [.6, .72], "accent")}
    ${reveal([.68, .88], chip(f, 276, 180, 260, 56, { t: "표시 추종 완료", s: "입력과 표시 모두 도달 시 완료", tone: "accent", tTone: "accent", shadow: "card" }), 5)}
  `);
}

/* 5) 드래그 레이캐스트 우회와 슬롯 점유 판정: 왼쪽 슬롯 시각 + 오른쪽 3단계 판정 */
function dropFigure() {
  const f = "bd";
  return figure("drop", "상자를 끄는 동안 blocksRaycasts를 꺼 아래 슬롯을 인식하게 하고, 놓을 때 빈 칸과 겹침 기준을 통과하면 슬롯에 고정하며 어긋나면 원래 자리로 복귀하는 도식", "0 0 680 264", `
    ${glassDefs(f)}
    ${reveal([0, .22], `
      ${card(f, 36, 24, 204, 216, { r: 12 })}
      <text class="fk-t" x="52" y="46">상자 배치 판정</text>
      <rect class="fk-slot" x="62" y="116" width="76" height="58" rx="6"/>
      <rect class="fk-slot is-full" x="154" y="116" width="64" height="58" rx="6"/>
      <rect class="fk-box is-settled" x="164" y="128" width="44" height="34" rx="4"/>
      <text class="fk-s" x="100" y="200" text-anchor="middle">빈 칸</text>
      <text class="fk-s" x="186" y="200" text-anchor="middle">찬 칸</text>`, 6)}
    ${reveal([.18, .36], `<rect class="fk-box" x="67" y="109" width="76" height="58" rx="6"/><text class="fk-s is-accent" x="105" y="100" text-anchor="middle">겹침 기준 충족</text>`, 10)}
    ${reveal([.18, .34], chip(f, 276, 30, 186, 52, { t: "드래그 중 통과", s: "blocksRaycasts 끔", shadow: "card" }), 5)}
    ${arrow([[369, 82], [369, 102]], [.32, .42])}
    ${reveal([.38, .54], chip(f, 276, 106, 186, 52, { t: "빈 칸 및 겹침 검사", s: "지정 슬롯 점유 확인", tone: "soft", shadow: "card" }), 5)}
    ${arrow([[462, 132], [492, 132]], [.5, .62], "except")}
    ${reveal([.56, .74], card(f, 496, 94, 148, 76, { tone: "except" }) + reject(570, 114) + `
      <text class="fk-t is-warn" x="570" y="139" text-anchor="middle">원래 자리 복귀</text>
      <text class="fk-s is-warn" x="570" y="156" text-anchor="middle">배치 조건 미달</text>`, 4)}
    ${arrow([[369, 158], [369, 178]], [.58, .7], "accent")}
    ${reveal([.66, .88], chip(f, 276, 182, 186, 52, { t: "슬롯 고정", s: "지정 위치 고정", tone: "accent", tTone: "accent", shadow: "card" }), 5)}
  `);
}

/* 6) 단조 증가 체크포인트와 이어하기 복원: 6개 핵심 카드 + 2개 안전 분기 */
function progressFigure() {
  const f = "bp";
  return figure("progress", "전역 추적기가 현재 챕터를 확인해 기존 기록보다 더 뒤일 때만 PlayerPrefs에 저장하고, 이어하기는 빌드 누락을 검사해 타이틀을 유지하거나 묶음 장면의 대상 챕터부터 복원하는 도식", "0 0 680 302", `
    ${glassDefs(f)}
    ${tag(36, 28, "진행 저장")}
    ${reveal([0, .18], chip(f, 36, 40, 180, 50, { t: "현재 챕터 감지", s: "장면 전환에도 유지", shadow: "card" }), 5)}
    ${arrow([[216, 65], [246, 65]], [.12, .22])}
    ${reveal([.16, .34], chip(f, 250, 40, 180, 50, { t: "진행 순서 비교", s: "기존 기록보다 뒤인가", tone: "soft", shadow: "card" }), 5)}
    ${arrow([[430, 65], [460, 65]], [.28, .38], "accent")}
    ${reveal([.32, .48], chip(f, 464, 40, 180, 50, { t: "기기 저장 갱신", s: "PlayerPrefs", code: true, tone: "accent", tTone: "accent", shadow: "card" }), 5)}
    ${arrow([[340, 90], [340, 108]], [.3, .4], "except")}
    ${reveal([.36, .48], card(f, 250, 111, 180, 28, { tone: "except" }) + `<text class="fk-s is-warn" x="340" y="129" text-anchor="middle">앞선 챕터 덮어쓰기 무시</text>`, 4)}
    ${divider(158)}
    ${tag(36, 182, "이어하기 복원")}
    ${reveal([.46, .62], chip(f, 36, 194, 180, 50, { t: "빌드 장면 확인", s: "로드 가능 여부 검사", tone: "soft", shadow: "card" }), 5)}
    ${arrow([[126, 244], [126, 260]], [.56, .66], "except")}
    ${reveal([.62, .74], card(f, 36, 263, 180, 28, { tone: "except" }) + `<text class="fk-s is-warn" x="126" y="281" text-anchor="middle">빌드 누락 시 타이틀 유지</text>`, 4)}
    ${arrow([[216, 219], [246, 219]], [.58, .68])}
    ${reveal([.62, .78], chip(f, 250, 194, 180, 50, { t: "묶음 장면 분기", s: "중간 챕터 진입 기록", shadow: "card" }), 5)}
    ${arrow([[430, 219], [460, 219]], [.74, .84], "accent")}
    ${reveal([.8, 1], chip(f, 464, 194, 180, 50, { t: "대상 챕터 복원", s: "로드 직후 요청 비움", tone: "accent", tTone: "accent", shadow: "card" }), 5)}
  `);
}

export const figures = {
  layout: layoutFigure,
  boundary: boundaryFigure,
  tools: toolsFigure,
  rotate: rotateFigure,
  drop: dropFigure,
  progress: progressFigure
};
