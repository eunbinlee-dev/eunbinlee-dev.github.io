// polpoLAND 상세 내용: 소개·플레이 자리·전체 구성 지도·핵심 구현 본문
// 지도 블록 부제(모듈·함수명)와 핵심 구현 본문·도식 라벨은 같은 표기를 사용

export const overview = {
  title: "polpoLAND",
  icon: "polpoland/app_icon.svg",
  coverAlt: "팀 작업 보드와 iPhone 대시보드 화면",
  summary: [
    "이슈·일정 보드, AI 리서치, 멀티 PC 실행기, YouTube 자동화를 하나로 묶은 팀 운영 허브입니다.",
    "Cloudflare 서버를 중심으로 PC 웹과 iPhone 앱이 실시간으로 동기화되도록 설계했습니다."
  ],
  facts: [["기간", "2026.10 ～ 진행"], ["구분", "팀 운영 허브"], ["역할", "설계·서버·웹·iOS 개발"]],
  stack: ["Cloudflare Workers", "Durable Objects · R2", "React", "SwiftUI", "Node.js", "AI 에이전트 연동"],
  cover: { board: "/assets/automation/team-board.webp", phone: "/assets/automation/iphone-dashboard.webp" }
};

// 통합 시연 영상(16:9 무음 MP4)과 첫 프레임 포스터 경로. 비어 있으면 빈 글래스 프레임 표시
export const play = {
  video: "",
  poster: "",
  label: "polpoLAND 시연 영상"
};

/* ───────────── 전체 구성 지도 ─────────────
   허브-앤-스포크(Hub-and-Spoke) 구조:
   왼쪽(-x) 사용자 단말(PC 웹 허브 · iPhone 앱) → 중앙 Cloudflare 운영 허브(Access·Workers · Durable Objects · R2)
   둘레 4축: 업무·일정 보드(+y) · 트렌드·AI 리서치(-y) · AI 팀·멀티 PC(상단 +x) · YouTube 자동화 시스템(하단 +x, 클릭 시 이동) */
export const roles = {
  core: "Cloudflare 운영 허브",
  board: "업무 · 일정 보드",
  research: "트렌드 · AI 리서치",
  devices: "AI 팀 · 멀티 PC",
  youtube: "연동 시스템"
};

export const sections = [
  { id: "core", x: -2.0, y: -2.6, w: 9.2, d: 8.4, labelPos: "topLeft" },
  { id: "board", x: -2.0, y: 9.0, w: 9.2, d: 4.4, front: true },
  { id: "research", x: -2.0, y: -10.2, w: 9.2, d: 4.4, labelPos: "top" },
  { id: "devices", x: 10.4, y: -3.2, w: 9.2, d: 4.4, labelPos: "topRight" },
  { id: "youtube", x: 10.4, y: 2.8, w: 6.2, d: 4.4, front: true }
];

const box = (cx, cy, w, d, h) => ({ x: cx - w / 2, y: cy - d / 2, w, d, h, cx, cy });
const node = (id, plate, cx, cy, kind, tone, label, code, text, opt = {}) => {
  const { w = 3.4, d = 2.5, h = kind === "rack" ? .82 : kind === "drum" ? .92 : .72, sub = "", icons = null, href = "", tight = false, lines = null } = opt;
  return { id, plate, ...box(cx, cy, w, d, h), kind, tone, label, lines, code, text, sub, icons, href, tight };
};

export const nodes = [
  // 사용자 단말: PC 웹 허브 + iPhone 앱
  node("web", "clients", -8.4, -0.8, "browser", "control", "PC 웹 허브", "React · 웹 보드",
    "팀원이 프로젝트 보드, 리서치 결과, AI 작업 대기열, YouTube 검수 화면을 한곳에서 다루는 웹 허브입니다. 바뀐 보드만 증분 동기화하고 실시간 변경 신호로 화면을 바로 갱신합니다.",
    { w: 4.4, d: 3.4, h: 0 }),
  node("iphone", "clients", -8.4, 4.6, "phone", "control", "iPhone 앱", "SwiftUI · APNs",
    "이동 중에도 내 할 일과 검토 요청을 확인하는 iOS 앱입니다. 담당자 지정·승인 요청·장애 알림을 APNs 푸시로 바로 받아 웹과 같은 보드 상태에서 처리합니다.",
    { w: 4.4, d: 3.4, h: 0 }),

  // 중앙 Cloudflare 운영 허브
  node("gateway", "core", 0.2, 1.7, "rack", "mgr", "인증 · API 허브", "Cloudflare Access · Workers",
    "PC 웹, iPhone 앱, 작업 PC의 모든 요청이 들어오는 단일 진입점입니다. 사람은 Cloudflare Access 로그인으로, AI 에이전트는 개별 서비스 토큰으로 권한을 검증해 각 저장소로 라우팅합니다.",
    { w: 3.4, d: 2.6, icons: ["cloudflare"], sub: "Access · Workers" }),
  node("state", "core", 4.9, -0.5, "sheets", "hub", "실시간 상태", "Cloudflare Durable Objects",
    "프로젝트 보드, 리서치 기록, 팀원·작업 기기 상태를 일관되게 보관하는 중심 저장소입니다. 쓰기가 발생하면 웹·앱에 변경 신호를 보내고, 담당 지정·검토 요청 시 중복 없이 APNs 푸시를 발송합니다.",
    { w: 3.4, d: 2.6, h: .9, icons: ["cloudflare"], sub: "Durable Objects" }),
  node("storage", "core", 4.9, 3.9, "drum", "file", "미디어 보관", "Cloudflare R2",
    "보드 첨부 이미지, 리서치 캡처, YouTube 자동화에서 만든 장면·영상·썸네일을 통합 보관하는 오브젝트 저장소입니다. 웹·iOS·외부 파이프라인이 같은 자산을 공유합니다.",
    { w: 2.8, d: 2.8, h: .95, icons: ["cloudflare"], sub: "Cloudflare R2" }),

  // 업무 · 일정 보드 (Jira / Linear 스타일)
  node("kanban", "board", 0.2, 11.2, "block", "state", "이슈 · 일정 보드", "칸반 · 버전 충돌 방지",
    "Jira·Linear처럼 프로젝트별 이슈·작업 카드와 일정을 관리하는 보드입니다. 사람과 AI 팀원이 같은 카드를 동시에 고쳐도 버전 검사로 덮어쓰기를 막고, 바뀐 보드만 골라 다시 읽습니다.",
    { w: 3.6, d: 2.5, icons: ["react"], sub: "React" }),
  node("project", "board", 4.9, 11.2, "sheets", "state", "프로젝트 · 팀 현황", "일정 · 담당자 관리",
    "여러 프로젝트의 우선순위, 마감 일정, 담당자(사람·AI 팀원)와 최신 보드 버전을 모아 관리합니다. 날짜가 바뀌면 시작일이 된 할 일을 자동으로 진행 목록에 올립니다.",
    { w: 3.4, d: 2.5, h: .86 }),

  // 트렌드 · AI 리서치
  node("collect", "research", 0.2, -8.0, "block", "doc", "트렌드 수집", "YouTube · Reddit 자동 수집",
    "나라별 YouTube 인기 흐름, 검색 반응, 커뮤니티 이슈를 AI 추측 없이 매일 자동으로 모읍니다. 원문 링크와 지표만 정형 데이터로 수집해 다음 조사 단계에 넘깁니다.",
    { w: 3.4, d: 2.5, icons: ["youtube", "reddit"], sub: "YouTube · Reddit" }),
  node("research", "research", 4.9, -8.0, "block", "doc", "AI 근거 조사", "GPT · Claude 근거 검증",
    "수집된 트렌드 원문을 AI가 확인 한도 안에서 읽고 핵심 근거와 인사이트를 정리합니다. 게시일·출처 링크·직접 확인 여부가 서버 검증을 통과한 항목만 허브에 저장됩니다.",
    { w: 3.4, d: 2.5, icons: ["openai", "claude"], sub: "GPT · Claude" }),

  // AI 팀 · 멀티 PC 실행기
  node("runner", "devices", 12.5, -1.0, "rack", "ext", "멀티 PC 실행기", "Node.js · 자동 인계",
    "여러 작업 PC에 상주하며 30초마다 상태를 보고하고 대기 중인 일을 AI 팀원에 배정합니다. 담당 PC 응답이 끊기면 다른 PC로 자동 인계하고, 멈춘 세션은 제한 횟수 안에서 복구합니다.",
    { w: 3.4, d: 2.5, icons: ["nodejs"], sub: "Node.js" }),
  node("agents", "devices", 17.3, -1.0, "block", "ext", "AI 작업 에이전트", "Claude · Codex · ComfyUI",
    "코드 작성·리서치·이미지 생성을 맡은 AI 에이전트들입니다. 개별 서비스 토큰이 담긴 CLI로 허브에 접속해 할당된 작업을 수행하고 결과물을 보드와 저장소에 제출합니다.",
    { w: 3.6, d: 2.5, icons: ["claude", "openai", "comfy"], sub: "Claude · Codex · ComfyUI", tight: true }),

  // 연동 시스템: YouTube 자동화 시스템 (클릭 시 상세 페이지 이동)
  node("shorts", "youtube", 13.5, 5.0, "block", "shorts", "YouTube 자동화 시스템", "별도 프로젝트 · 클릭 시 이동",
    "주제 수집부터 대본·장면·음성 합성, 사람 검수, YouTube 예약 게시까지 이어지는 제작 파이프라인입니다. polpoLAND 허브의 승인과 R2 미디어 저장소를 공유하며, 클릭하면 상세 페이지로 이동합니다.",
    { w: 4.4, d: 2.9, icons: ["youtube"], lines: ["YouTube", "자동화 시스템"], sub: "상세 보기 ↗", href: "shortspipeline.html" })
];

// 블록 면 좌표 헬퍼
const N = Object.fromEntries(nodes.map(n => [n.id, n]));
const topOf = (n, dx = 0) => [n.cx + dx, n.cy - n.d / 2];
const botOf = (n, dx = 0) => [n.cx + dx, n.cy + n.d / 2];
const leftOf = (n, dy = 0) => [n.cx - n.w / 2, n.cy + dy];
const rightOf = (n, dy = 0) => [n.cx + n.w / 2, n.cy + dy];

// 개요에서 항상 보이는 간선 (핵심 사용자 관계 2곳만 라벨 표시해 여백 확보)
export const trunks = [
  // 사용자 단말 ↔ Cloudflare 운영 허브
  { id: "t-web", points: [rightOf(N.web), [-3.0, -0.8], [-3.0, 1.1], leftOf(N.gateway, -0.6)], label: "실시간 동기화", at: 0 },
  { id: "t-iphone", points: [rightOf(N.iphone), [-3.0, 4.6], [-3.0, 2.3], leftOf(N.gateway, 0.6)], label: "APNs 푸시", at: 0 },

  // Cloudflare 운영 허브 내부 연결
  { id: "t-gw-state", points: [rightOf(N.gateway, -0.5), [2.5, 1.2], [2.5, -0.5], leftOf(N.state)] },
  { id: "t-gw-r2", points: [rightOf(N.gateway, 0.5), [2.5, 2.2], [2.5, 3.9], leftOf(N.storage)] },
  { id: "t-state-r2", points: [botOf(N.state), topOf(N.storage)] },

  // 업무 · 일정 보드 ↔ 운영 허브
  { id: "t-board-gw", points: [botOf(N.gateway), topOf(N.kanban)] },
  { id: "t-board-proj", points: [rightOf(N.kanban), leftOf(N.project)] },

  // 트렌드 · AI 리서치 → 운영 허브
  { id: "t-res-flow", points: [rightOf(N.collect), leftOf(N.research)] },
  { id: "t-res-state", points: [botOf(N.research), topOf(N.state)] },

  // AI 팀 · 멀티 PC ↔ 운영 허브
  { id: "t-dev-state", points: [rightOf(N.state, -0.3), [8.8, -0.8], [8.8, -1.0], leftOf(N.runner)] },
  { id: "t-dev-agents", points: [rightOf(N.runner), leftOf(N.agents)] },

  // YouTube 자동화 시스템 ↔ 운영 허브 (상태 + R2)
  { id: "t-yt-state", points: [rightOf(N.state, 0.5), [8.8, 0.0], [8.8, 4.3], leftOf(N.shorts, -0.7)] },
  { id: "t-yt-r2", points: [rightOf(N.storage), [7.6, 3.9], [7.6, 5.4], leftOf(N.shorts, 0.4)] }
];

// 한 선의 두 끝에서 실제로 주고받는 동작
const rel = (from, to, points, send, reply = null) => ({ id: `${from}>${to}`, from, to, points, send, reply });
const T = Object.fromEntries(trunks.map(t => [t.id, t.points]));

export const relations = [
  rel("web", "gateway", T["t-web"], "보드 · 검수 조작", "실시간 변경 신호"),
  rel("iphone", "gateway", T["t-iphone"], "할 일 · 승인 처리", "APNs 푸시 · 동기화"),

  rel("gateway", "state", T["t-gw-state"], "인증된 읽기 · 쓰기", "최신 상태 · 신호"),
  rel("gateway", "storage", T["t-gw-r2"], "첨부 · 미디어 요청", "파일 스트림"),
  rel("state", "storage", T["t-state-r2"], "메타데이터 · 경로 연결"),

  rel("gateway", "kanban", T["t-board-gw"], "카드 버전 검사 · 동기화", "바뀐 보드만 응답"),
  rel("kanban", "project", T["t-board-proj"], "보드 번호 · 일정 반영"),

  rel("collect", "research", T["t-res-flow"], "수집 원문 · 지표 전달"),
  rel("research", "state", T["t-res-state"], "AI 근거 검증 요청", "통과 항목 저장"),

  rel("state", "runner", T["t-dev-state"], "대기 작업 배정 · 인계", "30초 기기 신호"),
  rel("runner", "agents", T["t-dev-agents"], "작업 세션 실행 · 복구", "완료 결과 보고"),

  rel("state", "shorts", T["t-yt-state"], "단계 승인 · 상태 동기화", "제작 진행 보고"),
  rel("storage", "shorts", T["t-yt-r2"], "장면 · 음성 · 썸네일 공유", "완성 영상 보관")
];

// 선택한 블록 기준으로 보내는 것과 받는 것
export function connections(id) {
  const out = [];
  for (const r of relations) {
    if (r.from === id) out.push({ rel: r.id, to: r.to, sends: r.send, gets: r.reply });
    else if (r.to === id) out.push({ rel: r.id, to: r.from, sends: r.reply, gets: r.send });
  }
  return out;
}

/* ───────────── 핵심 구현 ─────────────
   전체 구성의 5개 축(단일 허브 · 이슈 보드 쓰기 · 실시간 동기화 · 멀티 PC AI 팀 · AI 리서치)과 1:1 대응(각 장 1440×800 1페이지 맞춤) */
export const chapters = [
  {
    id: "hub",
    title: "사람·AI 권한 경계와 Cloudflare 단일 허브",
    blocks: [
      { text: [
        "PC 웹과 iPhone 앱, 여러 작업 PC의 AI 에이전트, YouTube 자동화 시스템까지 모두 하나의 Cloudflare Workers 허브를 통해 통신합니다. 사람은 Cloudflare Access 로그인으로, AI 에이전트는 개별 서비스 토큰으로 신원과 허용 권한을 분리해 일시정지된 에이전트의 요청은 진입점에서 즉시 차단했습니다. 인증을 통과한 요청만 Durable Objects 실시간 상태와 R2 미디어 저장소에 접근하도록 묶어 웹·앱·외부 파이프라인이 같은 데이터를 안전하게 공유합니다."
      ], fig: "hub" }
    ]
  },
  {
    id: "conflict",
    title: "동시 수정 충돌 방지와 카드 버전 검사",
    blocks: [
      { text: [
        "같은 카드를 웹 보드의 사람과 AI 에이전트가 동시에 수정하면 나중에 저장한 요청이 앞선 변경을 덮어쓸 수 있습니다. 수정·삭제 요청에 읽은 시점의 카드 버전을 함께 받아 서버 트랜잭션 안에서 현재 버전과 대조하고, 어긋나면 409 충돌로 거절해 입력 내용을 보존한 채 최신 카드를 띄웠습니다. 네트워크 유실로 같은 카드 등록이 재전송돼도 내용이 같으면 기존 카드를 그대로 돌려줘 중복 생성을 막습니다."
      ], fig: "conflict" }
    ]
  },
  {
    id: "sync",
    title: "증분 보드 동기화와 실시간 변경 신호",
    blocks: [
      { text: [
        "프로젝트 보드가 늘어날수록 모든 화면이 전체 보드를 주기적으로 읽으면 서버 부하가 커집니다. 화면이 가진 최신 보드 버전 목록만 보내 변경된 보드와 새 보드만 선별 조회하고, 날짜가 바뀐 첫 요청에서만 예약된 할 일을 자동 반영했습니다. 저장 직후에는 바뀐 주제 이름만 실시간 신호로 흘려 PC 웹을 즉시 갱신하고, 담당 지정·검토 요청은 iPhone 앱으로 APNs 푸시를 보냅니다."
      ], fig: "sync" }
    ]
  },
  {
    id: "failover",
    title: "멀티 PC 작업 배정과 장애 자동 인계",
    blocks: [
      { text: [
        "AI 에이전트는 팀원 PC에서 실행되므로 중복 실행을 막고 담당 PC가 잠들어도 작업이 멈추지 않게 해야 합니다. 각 PC가 주기적으로 생존 신호를 보내면 서버가 지정 기기에 권한을 부여하고, 응답이 끊기면 대기 중인 에이전트를 다른 PC로 자동 인계하되 진행 중인 작업은 보호 유예 시간 동안 유지합니다. 멈춘 세션은 제한된 횟수 안에서만 자동 복구하고, 상한에 닿으면 확인 필요 상태로 전환해 담당자에게 한 번만 알립니다."
      ], fig: "failover" }
    ]
  },
  {
    id: "evidence",
    title: "AI 리서치 근거 검증과 급상승 판정",
    blocks: [
      { text: [
        "트렌드 리서치는 정형 데이터 수집과 AI 원문 조사를 분리했습니다. YouTube·Reddit 순위와 지표는 자동 수집기가 그대로 모으고, AI는 확인 한도 안에서 원문을 읽어 핵심 근거를 정리합니다. AI가 제출한 항목은 링크 형식·조사일 이전 게시일·출처 중복·직접 확인 여부를 서버가 검증해 하나라도 어긋나면 전체를 거절하고, 동일 기간 대비 유의미한 상승폭이 확인된 항목만 급상승으로 표시했습니다."
      ], fig: "evidence" }
    ]
  }
];

// 짧은 수식어·어절 쌍이 어색하게 끊기지 않도록 비분리 공백 적용
export const keepPairs = [
  "팀 운영", "허브입니다.", "실시간으로", "설계했습니다.",
  "작업 PC의", "AI 에이전트,", "자동화 시스템까지", "개별 서비스", "허용 권한을", "진입점에서", "즉시 차단했습니다.", "실시간 상태와", "미디어 저장소에", "같은 데이터를", "안전하게 공유합니다.",
  "같은 카드를", "웹 보드의", "AI 에이전트가", "동시에 수정하면", "앞선 변경을", "덮어쓸 수",
  "읽은 시점의", "카드 버전을", "서버 트랜잭션", "현재 버전과", "409 충돌로", "입력 내용을", "최신 카드를", "기존 카드를", "중복 생성을",
  "전체 보드를", "서버 부하가", "최신 보드", "변경된 보드와", "새 보드만", "첫 요청에서만", "자동 반영했습니다.",
  "저장 직후에는", "실시간 신호로", "즉시 갱신하고,", "iPhone 앱으로", "APNs 푸시를",
  "팀원 PC에서", "중복 실행을", "담당 PC가", "생존 신호를", "지정 기기에", "대기 중인", "다른 PC로", "자동 인계하되", "진행 중인", "보호 유예", "제한된 횟수", "자동 복구하고,", "확인 필요", "한 번만", "알립니다.",
  "정형 데이터", "AI 원문", "자동 수집기가", "확인 한도", "핵심 근거를", "직접 확인", "전체를 거절하고,", "동일 기간", "급상승으로"
];
