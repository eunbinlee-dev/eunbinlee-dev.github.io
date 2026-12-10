// Supernova 상세 내용: 소개·플레이 자리·전체 구성 지도·핵심 구현 4장 본문

export const overview = {
  title: "Supernova",
  icon: "/assets/supernova/app_icon.png",
  coverAlt: "Supernova의 3D 통화 캐릭터와 미니게임 타이틀",
  summary: [
    "AI 캐릭터와 대화하고 통화하며 미니게임을 함께 즐기는 모바일 앱 Supernova입니다.",
    "WebGL 미니게임, UaaL 3D 통화 런타임, React Native 연동 브리지를 설계·개발했습니다."
  ],
  facts: [["기간", "2026.02\u202f～\u202f2026.07"], ["구성", "기획 · 디자인 협업"], ["역할", "Unity 클라이언트 개발 전담"]],
  stack: ["Unity", "C#", "WebGL", "UaaL", "React Native Bridge", "iOS · Android"],
  cover: ["/assets/centient/miho_listening.webp", "/assets/supernova/note-rush-title.webp"]
};

// 통합 플레이 영상(16:9 무음 MP4)과 첫 프레임 포스터 경로. 비어 있으면 빈 글래스 프레임 표시
export const play = {
  video: "",
  poster: "",
  label: "Supernova 플레이 영상"
};

/* ───────────── 전체 구성 지도 ─────────────
   왼쪽 모바일 앱 단말(React Native 앱) ↔ 상단 앱 백엔드 · AI 대화(AI 음성 대화 · 계정/랭킹 API)
   → 중앙 앱 연동 계층(WebView 로더 · 네이티브 브리지) → 오른쪽 두 Unity 런타임(WebGL 미니게임 · UaaL 3D 통화) */
export const roles = {
  backend: "앱 백엔드 · AI 대화",
  bridge: "앱 연동 계층",
  webgl: "WebGL 미니게임",
  uaal: "UaaL 3D 통화"
};

export const sections = [
  { id: "backend", x: -11.8, y: -8.6, w: 4.8, d: 8.4, labelPos: "top" },
  { id: "bridge", x: -3.2, y: -4.2, w: 4.8, d: 10.4, front: true },
  { id: "webgl", x: 5.6, y: -9.0, w: 9.4, d: 9.2, labelPos: "top" },
  { id: "uaal", x: 5.6, y: 1.8, w: 9.4, d: 9.2, front: true }
];

const box = (cx, cy, w, d, h) => ({ x: cx - w / 2, y: cy - d / 2, w, d, h, cx, cy });
const node = (id, plate, cx, cy, kind, tone, label, code, text, opt = {}) => {
  const { w = 3.6, d = 2.6, h = kind === "rack" ? .8 : kind === "drum" ? 1.0 : .74, sub = "", icons = null } = opt;
  return { id, plate, ...box(cx, cy, w, d, h), kind, tone, label, code, text, sub, icons };
};

export const nodes = [
  // 사용자 앱 단말 (React Native)
  node("app", "clients", -9.4, 5.4, "phone", "control", "React Native 앱", "계정 · 랭킹 · 음성 통화 UI",
    "사용자가 AI 캐릭터와 통화하고 미니게임을 실행하는 모바일 앱입니다. 백엔드와 통신해 대화 상태와 랭킹을 받아오고, 두 브리지를 통해 Unity 런타임을 호출합니다.",
    { w: 4.4, d: 3.6, h: 0 }),

  // 상단 앱 백엔드 · AI 대화 (외부 서버 연동 맥락)
  node("aiVoice", "backend", -9.4, -2.2, "block", "doc", "AI 음성 대화", "음성 인식 · 대화 상태 생성",
    "사용자 음성을 인식해 AI 캐릭터 응답을 만들고, 현재 발화 단계에 맞춰 standing · listening · thinking · talking 대화 상태를 앱으로 전달합니다.",
    { w: 3.6, d: 2.6, icons: ["openai"], sub: "음성 · 대화 상태" }),
  node("rankApi", "backend", -9.4, -6.6, "rack", "doc", "계정 · 랭킹 API", "설정 배포 · 순위 계산 · 호감도",
    "앱 실행 설정(GAME_SETTINGS)을 내려주고, 미니게임 결과(game_result)를 저장해 순위와 호감도 확장 지표를 계산합니다.",
    { w: 3.6, d: 2.6, icons: ["nodejs"], sub: "설정 · 순위 · 호감도" }),

  // 중앙 앱 연동 계층 (React Native Bridge)
  node("webview", "bridge", -0.8, -2.0, "rack", "ext", "WebView 로더", "메시지 대기열 · 양방향 통신",
    "Unity 로딩 전에 도착한 앱 설정 메시지를 대기열에 모았다가 준비 직후 순서대로 넘깁니다. iOS와 Android의 수신 차이를 흡수해 window와 document를 함께 구독합니다.",
    { w: 3.6, d: 2.6, icons: ["react"], sub: "React Native" }),
  node("native", "bridge", -0.8, 4.0, "rack", "ext", "네이티브 브리지", "iOS · Android UaaL 전달",
    "Unity 통화 런타임 이벤트를 플랫폼별 경로(iOS 메인 스레드 알림, Android 네이티브 모듈)로 앱에 전달하고, 전달 예외가 런타임을 멈추지 않게 격리합니다.",
    { w: 3.6, d: 2.6, icons: ["react"], sub: "iOS · Android" }),

  // 오른쪽 상단: WebGL 미니게임 (4개 시스템 계층)
  node("webBridge", "webgl", 7.9, -2.0, "block", "mgr", "메시지 브리지", "AppBridge · 앱/웹 모드 분기",
    "WebGL 안에서 앱 메시지를 해석하는 단일 경계입니다. 설정을 받으면 앱 모드로 전환하고, 없으면 기본값으로 실행해 같은 빌드를 웹과 에디터에서도 검증합니다.",
    { icons: ["unity", "webgl"], sub: "Unity · WebGL" }),
  node("session", "webgl", 12.7, -2.0, "block", "scene", "공통 게임 세션", "IScoreProvider · runId 전송",
    "미니게임마다 점수·시간을 공통 인터페이스(IScoreProvider)로 수집하고, 게임 오버마다 runId를 발급해 결과를 판당 한 번만 전송합니다."),
  node("settings", "webgl", 7.9, -6.6, "rack", "mgr", "실행 설정", "사운드 · 진동 · 안전 영역",
    "앱이 내려준 사용자 이름, 배경음·효과음·진동 설정과 화면 상단 안전 영역 값을 보관해 모든 미니게임에 동일하게 적용합니다."),
  node("ranking", "webgl", 12.7, -6.6, "sheets", "state", "결과 · 랭킹 계층", "runId 일치 검증 · 공통 UI",
    "현재 판의 runId와 일치하는 순위 응답만 반영해 이전 판 지연 응답을 차단하고, 공통 타이틀과 랭킹 창에 결과를 표시합니다.",
    { h: .88 }),

  // 오른쪽 하단: UaaL 3D 통화 (4개 시스템 계층)
  node("runtime", "uaal", 7.9, 4.0, "block", "mgr", "캐릭터 런타임", "단일 UaaL · PREPARE/RENDER/STOP",
    "프로세스당 Unity 인스턴스 하나를 유지하며 준비·표시·정지 수명 주기를 제어합니다. 첫 프레임 렌더 뒤 ready를 보내고 준비 전 요청은 마지막 값만 적용합니다.",
    { icons: ["unity"], sub: "Unity UaaL" }),
  node("callStage", "uaal", 12.7, 4.0, "block", "scene", "3D 통화 캐릭터", "4종 상태 · 고정 시간 크로스페이드",
    "앱이 보낸 standing·listening·thinking·talking 4개 상태를 캐릭터 Animator로 옮기고, 기기 프레임과 무관하게 일정한 속도로 전환합니다."),
  node("versions", "uaal", 7.9, 8.6, "drum", "file", "세션 버전", "재진입 지연 응답 차단",
    "통화를 마치고 다음 세션을 준비할 때마다 버전을 올려, 이전 통화에서 늦게 도착한 로드·적용 응답을 안전하게 버립니다.",
    { w: 2.8, d: 2.8, h: 1.0 }),
  node("catalog", "uaal", 12.7, 8.6, "sheets", "doc", "캐릭터 등록표", "상태별 애니메이션 데이터 매핑",
    "캐릭터마다 4개 상태에 맞는 애니메이션 이름을 데이터로 등록합니다. 새 캐릭터를 추가해도 앱과 약속한 상태 계약은 그대로 유지됩니다.",
    { h: .86 })
];

const N = Object.fromEntries(nodes.map(n => [n.id, n]));
const topOf = (n, dx = 0) => [n.cx + dx, n.cy - n.d / 2];
const botOf = (n, dx = 0) => [n.cx + dx, n.cy + n.d / 2];
const leftOf = (n, dy = 0) => [n.cx - n.w / 2, n.cy + dy];
const rightOf = (n, dy = 0) => [n.cx + n.w / 2, n.cy + dy];

// 개요에서 항상 보이는 간선 (열린 복도 중앙에 핵심 3개 라벨만 배치)
export const trunks = [
  { id: "t-app-ai", points: [topOf(N.app), [-9.4, 3.0], [-9.4, 0.2], botOf(N.aiVoice)], label: "음성 · API", at: 1 },
  { id: "t-ai-rank", points: [topOf(N.aiVoice), botOf(N.rankApi)] },

  { id: "t-app-web", points: [rightOf(N.app, -0.8), [-5.2, 4.6], [-5.2, -2.0], leftOf(N.webview)] },
  { id: "t-app-nat", points: [rightOf(N.app, 0.6), [-5.2, 6.0], [-5.2, 4.0], leftOf(N.native)] },

  { id: "t-web", points: [rightOf(N.webview), [1.7, -2.0], [5.5, -2.0], leftOf(N.webBridge)], label: "WebView 메시지", at: 1 },
  { id: "t-native", points: [rightOf(N.native), [1.7, 4.0], [5.5, 4.0], leftOf(N.runtime)], label: "UaaL 호출", at: 1 },

  { id: "t-w-set", points: [topOf(N.webBridge), botOf(N.settings)] },
  { id: "t-w-ses", points: [rightOf(N.webBridge), leftOf(N.session)] },
  { id: "t-w-rnk", points: [topOf(N.session), botOf(N.ranking)] },
  { id: "t-w-rb", points: [leftOf(N.ranking), [10.3, -6.6], [10.3, -4.3], [8.6, -4.3], topOf(N.webBridge, 0.7)] },

  { id: "t-u-stg", points: [rightOf(N.runtime), leftOf(N.callStage)] },
  { id: "t-u-ver", points: [botOf(N.runtime), topOf(N.versions)] },
  { id: "t-u-cat", points: [topOf(N.catalog), [12.7, 6.3], [10.3, 6.3], [10.3, 4.6], rightOf(N.runtime, 0.6)] }
];

const rel = (from, to, points, send, reply = null) => ({ id: `${from}>${to}`, from, to, points, send, reply });
const T = Object.fromEntries(trunks.map(t => [t.id, t.points]));

export const relations = [
  rel("app", "aiVoice", T["t-app-ai"], "음성 통화 스트림", "대화 상태 4종"),
  rel("aiVoice", "rankApi", T["t-ai-rank"], "대화 이력 · 호감도", "캐릭터 · 계정 설정"),

  rel("app", "webview", T["t-app-web"], "설정 · 랭킹 전달", "게임 결과 · 닫기"),
  rel("app", "native", T["t-app-nat"], "통화 상태 · 수명 주기", "로드 · 적용 완료"),

  rel("webview", "webBridge", T["t-web"], "대기열 메시지 전달", "game_result · close"),
  rel("native", "runtime", T["t-native"], "PREPARE · RENDER · STOP", "ready · 완료 이벤트"),

  rel("webBridge", "settings", T["t-w-set"], "앱 설정 저장 · 기본값"),
  rel("session", "webBridge", T["t-w-ses"], "runId 결과 전송 요청", "앱 모드 판별"),
  rel("session", "ranking", T["t-w-rnk"], "runId 발급 · 순위 갱신"),
  rel("webBridge", "ranking", T["t-w-rb"], "앱 랭킹 응답 전달"),

  rel("runtime", "callStage", T["t-u-stg"], "4종 상태 연출 전환", "첫 프레임 완료"),
  rel("runtime", "versions", T["t-u-ver"], "다음 세션 버전 증가", "일치 응답만 통과"),
  rel("catalog", "runtime", T["t-u-cat"], "상태별 애니메이션 매핑")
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
   모든 장은 소제목 → 간결한 본문 1문단 → 도식 1개 구성(1440×800 기준 1페이지 맞춤) */
export const chapters = [
  {
    id: "contract",
    title: "준비 전 메시지 대기열과 단일 브리지 계약",
    blocks: [
      { text: [
        "WebView 안의 Unity는 로딩에 시간이 걸려 그사이 앱이 보낸 설정 메시지가 유실되기 쉽고, iOS와 Android의 메시지 수신 경로도 다릅니다. 로더가 window와 document를 함께 구독해 준비 전 메시지를 대기열에 보관했다가 초기화 직후 순서대로 넘기고, Unity에서는 AppBridge 하나만 메시지를 해석하게 묶었습니다. 설정 수신 여부에 따라 앱 모드와 웹·에디터 모드를 자동 분기해 같은 WebGL 빌드를 환경에 맞게 재사용합니다."
      ], fig: "contract" }
    ]
  },
  {
    id: "roundtrip",
    title: "runId 기반 중복 전송 방지와 랭킹 정합성",
    blocks: [
      { text: [
        "게임 오버가 중복 호출되거나 다시 하기를 빠르게 누르면 같은 점수가 두 번 전송되고, 늦게 도착한 이전 판 랭킹이 새 판 화면을 덮어씁니다. 판마다 고유한 runId를 발급해 결과는 한 번만 전송하고, 보내기 직전 기존 랭킹을 비운 뒤 돌아온 응답의 runId가 현재 판과 일치할 때만 표시했습니다. 응답이 없을 때는 결과 재전송 대신 순위 조회만 다시 요청해 멱등성을 지켰습니다."
      ], fig: "roundtrip" }
    ]
  },
  {
    id: "lifecycle",
    title: "단일 UaaL 인스턴스 수명 주기 제어",
    blocks: [
      { text: [
        "통화에 들어올 때마다 Unity를 새로 띄우면 로딩이 길어지고, 프로세스당 하나만 허용되는 UaaL 인스턴스가 충돌할 수 있습니다. Unity 인스턴스를 한 번만 올려 준비(PREPARE), 표시(RENDER), 정지(STOP) 세 단계로 재사용하고, 초기화 직후가 아닌 첫 프레임이 그려진 뒤 ready를 보내 빈 화면을 막았습니다. 준비 전 도착한 상태 요청은 마지막 값만 보관했다가 적용하고, 백그라운드 전환 시 다음 세션을 미리 초기화합니다."
      ], fig: "lifecycle" }
    ]
  },
  {
    id: "version",
    title: "세션 버전 검증과 플랫폼별 이벤트 격리",
    blocks: [
      { text: [
        "통화를 빠르게 나갔다 다시 들어오면 이전 세션의 캐릭터 로드나 연출 완료 응답이 새 통화 화면에 늦게 도착해 상태가 꼬입니다. 다음 세션을 준비할 때마다 버전을 올리고, 렌더링을 기다린 뒤 현재 버전과 일치하는 응답만 통과시켜 지난 세션의 이벤트를 버렸습니다. 캐릭터 로드 뒤에 애니메이션 적용이 오도록 순서를 고정하고, iOS와 Android 네이티브 전달 경로의 예외를 격리해 전달 실패가 Unity 런타임을 멈추지 않게 했습니다."
      ], fig: "version" }
    ]
  }
];

export const keepPairs = [
  "AI 캐릭터와", "캐릭터 앱입니다.", "미니게임을 즐기는", "연동 브리지를", "설계·개발했습니다.",
  "WebView 안의", "설정 메시지가", "수신 경로도", "함께 구독해", "준비 전", "초기화 직후", "자동 분기해", "같은 WebGL",
  "게임 오버가", "다시 하기를", "같은 점수가", "두 번", "이전 판", "새 판", "고유한 runId를", "한 번만", "기존 랭킹을", "현재 판과", "순위 조회만",
  "프로세스당 하나만", "한 번만 올려", "세 단계로", "첫 프레임이", "빈 화면을", "마지막 값만", "다음 세션을",
  "이전 세션의", "새 통화", "현재 버전과", "지난 세션의", "순서를 고정하고,", "전달 실패가", "Unity 런타임을"
];
