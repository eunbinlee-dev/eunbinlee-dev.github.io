// 발주 옵션 비교 앱 소개·시연·전체 구성 지도·핵심 구현

export const overview = {
  title: "발주 옵션 비교 앱",
  coverAlt: "확보가 비교와 주문·출고 관리를 보여 주는 모니터",
  summary: [
    "쇼핑몰별 확보가를 매입 상한과 비교하고, AI 옵션 확인과 장바구니 담기, 구매 내역 수집을 자동화하는 데스크톱 앱입니다.",
    "시연 후반에는 주문·출고 관리 확장 시안을, 전체 구성에는 매출·정산까지 이어지는 설계를 담았습니다."
  ],
  facts: [["기간", "2026.10\u202f～\u202f진행 중"], ["구분", "외주 · 데스크톱 앱"], ["역할", "설계 · 개발 전담"]],
  stack: ["Electron", "Node.js", "Python", "SQLite", "Vision OCR", "Claude · GPT"],
  cover: "/assets/automation/order_cover.webp"
};

export const play = {
  video: "/assets/automation/order_console.mp4?v=3",
  poster: "/assets/automation/order_console.webp?v=3",
  label: "발주 비교·구매 내역 수집과 주문 선택·송장 등록·출고 확정 확장 시안을 담은 20초 시연"
};

/* ───────────── 전체 구성 지도 ─────────────
   왼쪽 PC 데스크톱 앱(Electron) → 상단 주문·발주 수신(2) → 우상단 매입 후보·AI 판독(4)
   → 우하단 원스톱 주문·출고(4) → 좌하단 매출·정산 통계(2) → 다시 PC 앱 대시보드로 이어지는 순환 운영 구조 */
export const roles = {
  intake: "주문 · 발주 수신",
  collect: "매입 후보 · AI 판독",
  fulfill: "원스톱 주문 · 출고",
  analytics: "매출 · 정산 통계"
};

export const sections = [
  { id: "intake", x: -3.2, y: -9.8, w: 9.2, d: 4.8, labelPos: "top" },
  { id: "collect", x: 9.8, y: -9.8, w: 9.4, d: 9.0, labelPos: "top" },
  { id: "fulfill", x: 9.8, y: 2.8, w: 9.4, d: 9.0, front: true },
  { id: "analytics", x: -3.2, y: 2.8, w: 9.2, d: 4.8, front: true }
];

const box = (cx, cy, w, d, h) => ({ x: cx - w / 2, y: cy - d / 2, w, d, h, cx, cy });
const node = (id, plate, cx, cy, kind, tone, label, code, text, opt = {}) => {
  const { w = 3.6, d = 2.6, h = kind === "rack" ? .8 : kind === "drum" ? 1.0 : .74, sub = "", icons = null } = opt;
  return { id, plate, ...box(cx, cy, w, d, h), kind, tone, label, code, text, sub, icons };
};

export const nodes = [
  // 왼쪽 사용자 PC 앱 단말 (Electron)
  node("app", "clients", -9.2, -1.6, "browser", "control", "운영 데스크톱 앱", "Electron · 원스톱 주문 · 통계 UI",
    "담당자가 멀티몰 주문을 한눈에 확인하고 매입 자동화, 출고 처리, 매출·정산 리포트를 조작하는 데스크톱 앱입니다.",
    { w: 4.6, d: 3.6, h: 0 }),

  // 상단: 주문 · 발주 수신 (2블록)
  node("orderSync", "intake", -0.8, -7.4, "rack", "state", "통합 주문 수집", "멀티몰 주문 · 발주 엑셀 · 중복 차단",
    "다중 쇼핑몰 주문서와 발주 엑셀을 자동 수집합니다. 복사 중인 파일은 완료될 때까지 기다리고, 파일 내용을 비교(SHA-256)해 같은 발주를 두 번 처리하지 않습니다.",
    { icons: ["nodejs"], sub: "멀티몰 · 엑셀" }),
  node("rowLedger", "intake", 3.6, -7.4, "sheets", "state", "발주 작업 목록", "SQLite · 일괄 저장 · 매입 상한",
    "원본 발주서와 매입 대상 행, 개당 매입 상한을 한 번에 저장합니다. 작업 도중 앱이 꺼져도 반쯤 만들어진 기록이 남지 않습니다.",
    { h: .88, sub: "SQLite · 작업 저장" }),

  // 우상단: 매입 후보 · AI 판독 (4블록)
  node("scheduler", "collect", 12.1, -7.4, "drum", "file", "수집 스케줄러", "몰별 대기 간격 · 고가 후보 제외",
    "쇼핑몰마다 요청 간격과 차단 후 쉬는 시간을 따로 관리합니다. 최대 할인을 적용해도 매입 상한을 넘는 상품은 상세 페이지를 열지 않고 미리 제외합니다.",
    { w: 2.8, d: 2.8, h: 1.0, icons: ["python"], sub: "Python · 간격 제어" }),
  node("options", "collect", 16.9, -7.4, "block", "mgr", "옵션 · 규격 대조", "품번 · 사이즈 · 색상 비교",
    "몰마다 다르게 적힌 상품명과 옵션 표기를 기준 품번·사이즈·색상으로 맞춰 비교하고, 확실하지 않은 후보만 따로 모읍니다.",
    { sub: "품번 · 규격 통일" }),
  node("aiVerify", "collect", 12.1, -3.2, "block", "scene", "AI 옵션 · 쿠폰 확인", "원문 재확인 · 오판 차단",
    "결과가 바뀔 수 있는 애매한 후보만 AI에 묻습니다. AI가 답한 옵션이 실제 페이지에 그대로 있는지 프로그램이 다시 확인하고, 가격과 재고는 직접 읽은 값만 씁니다.",
    { icons: ["claude", "openai"], sub: "Claude · GPT" }),
  node("priceJudge", "collect", 16.9, -3.2, "sheets", "mgr", "결제가 · 상태 판정", "실결제 최저가 · 검토 분기",
    "상품가·배송비와 누구나 받는 쿠폰만으로 실제 결제 최저가를 계산하고, 애매한 후보가 남으면 자동 완료 대신 담당자 검토로 보냅니다.",
    { h: .88, sub: "최저가 · 검토 분기" }),

  // 우하단: 원스톱 주문 · 출고 (4블록)
  node("cartAdd", "fulfill", 16.9, 5.2, "rack", "ext", "장바구니 자동 담기", "기존 수량 확인 · 중복 담기 방지",
    "담기 전 계정과 장바구니 수량을 먼저 확인하고 클릭 직전에 기록을 남겨, 응답이 끊겨 다시 실행해도 같은 상품을 두 번 담지 않습니다.",
    { icons: ["nodejs"], sub: "중복 담기 방지" }),
  node("reconcile", "fulfill", 12.1, 5.2, "block", "ext", "결제 금액 확인", "장바구니 합계 · 할인 비교",
    "실제 장바구니 합계와 예상 결제가를 비교해 공개 할인으로 설명되지 않는 차액이 생기면 담당자 검토 항목으로 올립니다.",
    { sub: "실결제 · 할인 비교" }),
  node("shipment", "fulfill", 16.9, 9.4, "block", "scene", "발주 · 송장 원스톱", "매입 확정 · 송장 등록 · 출고",
    "매입과 금액 확인이 끝난 주문의 발주 처리, 운송장 번호 등록, 출고 상태 반영까지 한 흐름으로 자동 연동합니다.",
    { sub: "송장 등록 · 출고" }),
  node("orderState", "fulfill", 12.1, 9.4, "sheets", "ext", "주문 상태 관리", "검토 · 매입 완료 · 출고 추적",
    "수집부터 매입, 금액 확인, 출고 완료까지 주문별 진행 상태를 한곳에 기록해 담당자가 예외 건만 바로 처리할 수 있게 합니다.",
    { h: .88, sub: "통합 상태 추적" }),

  // 좌하단: 매출 · 정산 통계 (2블록)
  node("settlement", "analytics", 3.6, 5.2, "sheets", "doc", "매출 · 마진 정산", "판매가 · 매입가 · 수수료 · 순익",
    "주문 판매가에서 실제 매입 결제가, 배송비, 쇼핑몰별 수수료를 자동 차감해 기간별·몰별 정산액과 순이익을 계산합니다.",
    { h: .88, sub: "원가 · 수수료 · 순익" }),
  node("report", "analytics", -0.8, 5.2, "block", "doc", "통계 대시보드 · 엑셀", "매출 추이 · 정산 리포트 출력",
    "쇼핑몰·상품별 매출과 마진 추이를 앱 대시보드에 시각화하고, 회계·검토용 정산 리포트를 엑셀로 내보냅니다.",
    { sub: "몰별 추이 · 엑셀" })
];

const N = Object.fromEntries(nodes.map(n => [n.id, n]));
const topOf = (n, dx = 0) => [n.cx + dx, n.cy - n.d / 2];
const botOf = (n, dx = 0) => [n.cx + dx, n.cy + n.d / 2];
const leftOf = (n, dy = 0) => [n.cx - n.w / 2, n.cy + dy];
const rightOf = (n, dy = 0) => [n.cx + n.w / 2, n.cy + dy];

// 개요에서 항상 보이는 순환 간선 (열린 복도 중앙에 핵심 흐름 라벨 배치)
export const trunks = [
  { id: "t-app-in", points: [topOf(N.app), [-9.2, -7.4], leftOf(N.orderSync)], label: "발주 실행", at: 1 },
  { id: "t-in-led", points: [rightOf(N.orderSync), leftOf(N.rowLedger)] },

  { id: "t-in-col", points: [rightOf(N.rowLedger), [6.2, -7.4], [9.6, -7.4], leftOf(N.scheduler)], label: "매입 대상 행", at: 1 },
  { id: "t-col-opt", points: [rightOf(N.scheduler), leftOf(N.options)] },
  { id: "t-col-ai", points: [botOf(N.scheduler), topOf(N.aiVerify)] },
  { id: "t-opt-prc", points: [botOf(N.options), topOf(N.priceJudge)] },
  { id: "t-ai-prc", points: [rightOf(N.aiVerify), leftOf(N.priceJudge)] },

  { id: "t-col-ful", points: [botOf(N.priceJudge), [16.9, -0.6], [16.9, 2.6], topOf(N.cartAdd)], label: "확정 최저가", at: 1 },
  { id: "t-ful-rec", points: [leftOf(N.cartAdd), rightOf(N.reconcile)] },
  { id: "t-ful-shp", points: [botOf(N.cartAdd), topOf(N.shipment)] },
  { id: "t-rec-st", points: [botOf(N.reconcile), topOf(N.orderState)] },
  { id: "t-shp-st", points: [leftOf(N.shipment), rightOf(N.orderState)] },

  { id: "t-ful-anl", points: [leftOf(N.reconcile), [9.6, 5.2], [6.2, 5.2], rightOf(N.settlement)], label: "정산 집계", at: 1 },
  { id: "t-anl-rep", points: [leftOf(N.settlement), rightOf(N.report)] },
  { id: "t-rep-app", points: [leftOf(N.report), [-9.2, 5.2], botOf(N.app)], label: "대시보드 · 리포트", at: 1 }
];

const rel = (from, to, points, send, reply = null) => ({ id: `${from}>${to}`, from, to, points, send, reply });
const T = Object.fromEntries(trunks.map(t => [t.id, t.points]));

export const relations = [
  rel("app", "orderSync", T["t-app-in"], "주문 수집 · 작업 실행"),
  rel("orderSync", "rowLedger", T["t-in-led"], "확인 완료 주문", "중복 발주 제외"),
  rel("rowLedger", "scheduler", T["t-in-col"], "매입 대상 행 · 개당 상한"),

  rel("scheduler", "options", T["t-col-opt"], "상한 미만 후보 상세"),
  rel("scheduler", "aiVerify", T["t-col-ai"], "재확인 힌트 반영", "확인 완료 근거"),
  rel("options", "priceJudge", T["t-opt-prc"], "옵션 일치 후보"),
  rel("aiVerify", "priceJudge", T["t-ai-prc"], "확인 근거 · 쿠폰 자격"),

  rel("priceJudge", "cartAdd", T["t-col-ful"], "최저 결제가 후보"),
  rel("cartAdd", "reconcile", T["t-ful-rec"], "실제 장바구니 합계"),
  rel("cartAdd", "shipment", T["t-ful-shp"], "매입 확정 주문"),
  rel("reconcile", "orderState", T["t-rec-st"], "금액 일치 · 검토 분기"),
  rel("shipment", "orderState", T["t-shp-st"], "송장 · 출고 완료 상태"),

  rel("reconcile", "settlement", T["t-ful-anl"], "확정 매입가 · 출고 건"),
  rel("settlement", "report", T["t-anl-rep"], "기간별 매출 · 순이익"),
  rel("report", "app", T["t-rep-app"], "대시보드 시각화 · 엑셀")
];

export function connections(id) {
  const out = [];
  for (const r of relations) {
    if (r.from === id) out.push({ rel: r.id, to: r.to, sends: r.send, gets: r.reply });
    else if (r.to === id) out.push({ rel: r.id, to: r.from, sends: r.reply, gets: r.send });
  }
  return out;
}

/* ───────────── 핵심 구현 ─────────────
   모든 장은 소제목 → 쉬운 말 본문 1문단 → 직관적 사례 도식 1개 구성(1440×800 기준 1페이지 맞춤) */
export const chapters = [
  {
    id: "intake",
    title: "같은 발주 파일 중복 차단과 안전한 작업 저장",
    blocks: [
      { text: [
        "발주서 엑셀이 폴더에 복사되는 도중에 읽으면 파일이 깨지고, 같은 파일을 이름만 바꿔 다시 넣으면 중복 매입이 발생합니다. 파일 크기가 더 이상 변하지 않을 때까지 기다린 뒤 파일 내용의 고유 지문(SHA-256)을 비교해 이미 받은 발주는 건너뛰고, 새 주문만 원본 보관과 매입 상한 계산까지 한 번에 저장해 앱이 갑자기 꺼져도 데이터가 꼬이지 않게 했습니다."
      ], fig: "intake" }
    ]
  },
  {
    id: "collect",
    title: "쇼핑몰 차단 회피와 고가 후보 사전 제외",
    blocks: [
      { text: [
        "여러 쇼핑몰을 순서대로 검색하면 한 몰이 차단되거나 대기할 때 전체 작업이 멈추고, 검색된 상품을 전부 열어 보면 처리 시간이 크게 늘어납니다. 쇼핑몰마다 대기 간격을 따로 관리해 쉬는 몰이 있어도 다른 몰을 먼저 진행하고, 표시가에서 최대 할인을 빼도 매입 상한이나 이미 찾은 최저가보다 비싼 상품은 상세 페이지를 열지 않고 미리 제외했습니다."
      ], fig: "collect" }
    ]
  },
  {
    id: "evidence",
    title: "AI 옵션 판독과 자동 재확인",
    blocks: [
      { text: [
        "쇼핑몰마다 사이즈와 색상 표기가 제각각이라 단순 글자 비교만으로는 다른 옵션을 고르거나 맞는 상품을 놓치기 쉽습니다. 기본 규칙으로 판정이 애매한 후보만 AI에 물어보되, AI의 답을 그대로 믿지 않고 실제 페이지 원문에 있는 문구인지, 다른 색상 품번과 섞이지 않았는지 프로그램이 다시 확인했습니다. 가격과 재고는 직접 수집한 값만 써서 AI 오판으로 인한 오발주를 막았습니다."
      ], fig: "verify" }
    ]
  },
  {
    id: "cart",
    title: "장바구니 중복 담기 방지와 결제 금액 확인",
    blocks: [
      { text: [
        "장바구니 담기 버튼을 누른 직후 통신이 끊기면 담겼는지 알 수 없어, 다시 실행했을 때 같은 상품이 두 번 담기기 쉽습니다. 담기 전 기존 장바구니 수량을 먼저 확인하고 클릭 직전에 기록을 남겨, 재실행 시 기록이 있으면 다시 누르지 않고 장바구니만 재확인했습니다. 담은 뒤에는 실제 장바구니 합계와 예상 결제가를 비교해 차이가 설명되지 않으면 담당자 검토로 넘겼습니다."
      ], fig: "cart" }
    ]
  },
  {
    id: "settlement",
    title: "주문 출고 연동과 매출 · 정산 자동 집계",
    blocks: [
      { text: [
        "매입이 끝난 뒤 출고 처리와 매출·마진 정산을 별도 엑셀로 수작업하면 송장 누락과 원가 오차가 반복됩니다. 매입 확정 목록과 결제 금액 확인 결과, 출고 송장을 하나의 주문 상태로 연결하고, 판매가에서 실제 매입 결제가·배송비·몰별 수수료를 자동 차감해 기간별·쇼핑몰별 매출과 순이익을 대시보드와 정산 엑셀로 집계했습니다."
      ], fig: "settlement" }
    ]
  }
];

export const keepPairs = [
  "다중 쇼핑몰", "원스톱으로 처리하는", "데스크톱 앱입니다.", "전 과정을", "설계·개발했습니다.",
  "복사되는 도중에", "이름만 바꿔", "중복 매입이", "파일 크기가", "고유 지문을", "이미 받은", "한 번에", "데이터가 꼬이지",
  "전체 작업이", "처리 시간이", "대기 간격을", "다른 몰을", "최대 할인을", "매입 상한이나", "상세 페이지를", "미리 제외했습니다.",
  "단순 글자", "다른 옵션을", "애매한 후보만", "그대로 믿지", "실제 페이지", "직접 수집한", "오발주를 막았습니다.",
  "통신이 끊기면", "같은 상품이", "두 번", "기존 장바구니", "클릭 직전에", "다시 누르지", "실제 장바구니", "담당자 검토로",
  "출고 처리와", "송장 누락과", "하나의 주문", "실제 매입", "자동 차감해", "순이익을 대시보드와"
];
