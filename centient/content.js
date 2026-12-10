// Cent!ent Metaverse 상세 내용: 소개·플레이 자리·전체 구성 지도·핵심 구현 본문
// 지도 블록 부제와 핵심 구현 본문·도식 라벨은 같은 표기를 사용

const roofMark = `<svg class="hc-title-icon" viewBox="0 0 48 48" width="52" height="52" aria-hidden="true">
  <defs><linearGradient id="ce-sky" x2=".8" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fff9e7"/><stop offset="1" stop-color="#ebd9ac"/></linearGradient></defs>
  <rect x="2" y="2" width="44" height="44" rx="10" fill="url(#ce-sky)"/>
  <circle cx="32" cy="14" r="5" fill="#e9b75a"/>
  <path d="m7 30 12-6 10 5-11 7z" fill="#8a7558"/>
  <path d="m7 30 11 6v6L7 37z" fill="#dabc82"/><path d="m18 36 11-7v7l-11 6z" fill="#aa8c67"/>
  <path d="m18 24 12-7 12 6-12 8z" fill="#91876c"/>
  <path d="m18 24 12 7v9l-12-6z" fill="#edcf94"/><path d="m30 31 12-8v10l-12 7z" fill="#bd9c65"/>
  <path d="m21 26 7 4v2l-7-4z" fill="#f9e4b8"/><path d="m33 32 3-2v4l-3 2z" fill="#586563"/>
  <path d="M24 20V9m-4 3 8-4m-5 6 6-3" fill="none" stroke="#756648" stroke-width="1.2" stroke-linecap="round"/>
</svg>`;

export const overview = {
  title: "Cent!ent Metaverse",
  iconSvg: roofMark,
  coverAlt: "옥상 너머로 보이는 1980년대 골목 동네의 새벽",
  summary: [
    "1980년대 서울 골목을 Unity 본편과 설치 없는 웹 데모로 함께 만든 3D 게임입니다.",
    "Blender MCP·GitHub 협업 환경부터 웹 씬 추출·실시간 방 서버·배포까지 구축했습니다."
  ],
  facts: [["기간", "2026.10 ～ 진행"], ["구분", "Unity 본편 · 웹 데모"], ["역할", "파이프라인 · 클라이언트 · 인프라"]],
  stack: ["Unity 6", "Blender MCP", "Three.js", "Node.js", "Cloudflare", "Namecheap"],
  cover: "/assets/seoul/rooftop-dawn.webp"
};

// 통합 시연 영상(16:9 무음 MP4)과 첫 프레임 포스터 경로. 비어 있으면 빈 글래스 프레임 표시
export const play = {
  video: "",
  poster: "",
  label: "Cent!ent Metaverse 시연 영상"
};

/* ───────────── 전체 구성 지도 ─────────────
   격자 좌표: x는 화면 오른쪽 아래, y는 왼쪽 아래 방향. 블록 좌표는 바닥 중심
   위쪽 왼쪽(3D 제작·협업: GPT·Blender MCP → GitHub 자산 동기화)에서 Unity 본편(4핵심 블록)으로 3D 모델이 유입되고,
   위쪽 오른쪽(웹 빌드·추출: 장면 추출 → Python 메시 압축)으로 웹 데모(Three.js)에 단방향 배포.
   아래쪽 서버·호스팅(Node.js 방 서버 · Namecheap 원점 · Cloudflare Workers 레지스트리)과 양쪽 단말기(스토어 유입)로 완성 */
export const roles = {
  studio: "3D 제작 · 협업",
  build: "웹 빌드 · 추출",
  unity: "Unity 본편",
  web: "웹 데모",
  infra: "서버 · 호스팅"
};

const U = [7.0, 11.6];
const W = [18.8, 23.4, 28.0];
const R = { top: -4.2, a: 2.2, b: 6.2, infra: 12.9 };

export const sections = [
  { id: "studio", x: 4.6, y: -6.3, w: 9.4, d: 4.2, labelPos: "top" },
  { id: "build", x: 16.4, y: -6.3, w: 9.4, d: 4.2, labelPos: "top" },
  { id: "unity", x: 4.6, y: 0, w: 9.4, d: 8.6, labelPos: "left" },
  { id: "web", x: 16.4, y: 0, w: 9.4, d: 8.6, labelPos: "right" },
  { id: "infra", x: 16.4, y: 10.8, w: 14.0, d: 4.2, labelPos: "left" }
];

const box = (cx, cy, w, d, h) => ({ x: cx - w / 2, y: cy - d / 2, w, d, h, cx, cy });
const node = (id, plate, cx, cy, kind, tone, label, code, text, size = {}) => {
  const { w = 3.4, d = 2.3, h = kind === "rack" ? .82 : .7, editor = false, icons = null, sub = "" } = size;
  return { id, plate, ...box(cx, cy, w, d, h), kind, tone, label, code, text, editor, icons, sub };
};

export const nodes = [
  // 클라이언트 진입 단말기 (좌·우 전경)
  node("app", "entry", 7.0, 12.8, "phone", "control", "Unity 본편 앱", "iOS · Android · Windows",
    "설치형 본편 앱입니다. 도마 이야기 5장과 주민 일과, 활동·로컬 저장을 전체 마을에서 플레이합니다.",
    { w: 4.4, d: 3.0, h: .35 }),
  node("browser", "entry", 30.2, 4.2, "browser", "control", "웹 데모 PC", "dev.centient.to · Three.js",
    "설치 없이 브라우저로 바로 여는 3D 웹 체험판입니다. 학교 앞 골목 산책과 12명 실시간 체험 뒤 본편 스토어로 이어집니다.",
    { w: 4.4, d: 3.0, h: .35 }),

  // 3D 제작 · 협업 환경 (별도 작업 PC 구축 · 점선)
  node("blender", "studio", U[0], R.top, "rack", "studio", "AI 3D 모델링", "원화 기반 · GPT · Blender MCP",
    "별도 작업 PC에서 원화를 보며 GPT와 Blender MCP를 연동해 3D 모델을 빠르게 제작·검수할 수 있도록 작업 환경을 구축했습니다.",
    { editor: true, icons: ["openai", "blender"], sub: "GPT · Blender MCP" }),
  node("gitSync", "studio", U[1], R.top, "rack", "studio", "자산 동기화", "GitHub · 멀티 PC 협업",
    "작업 PC에서 만든 3D 모델·텍스처 변경분을 GitHub 저장소 기준으로 동기화해 Unity 본편 프로젝트에 바로 반영하는 협업 흐름을 구성했습니다.",
    { editor: true, icons: ["github"], sub: "GitHub" }),

  // 웹 빌드 · 추출 (Unity 단일 씬 → 웹 데모 단방향 추출 · 점선)
  node("extract", "build", W[0], R.top, "rack", "scene", "장면·격자 추출", "VillageSceneExport · Navigation",
    "실행 중인 Village 씬에서 학교 앞 메시를 24 m 칸·재질·그림자별로 추출하고, 0.125 m 보행 격자를 함께 굽습니다.",
    { editor: true }),
  node("pack", "build", W[1], R.top, "rack", "scene", "메시 압축", "pack_scene_geometry.py",
    "추출한 정점의 중복을 합쳐 단일 버퍼 v2 형식으로 묶습니다. gzip 시각을 0으로 고정해 같은 입력이면 같은 파일이 나옵니다.",
    { editor: true, icons: ["python"], sub: "Python" }),

  // Unity 본편 (핵심 4개 시스템: 단일 원본 씬 · 마을 진행 · 월드/이야기 · 저장/복귀)
  node("save", "unity", U[0], R.a, "drum", "file", "저장 · 복귀", "VillageSave · 안전 복귀",
    "이야기 단계·일기 기록·마지막 보행 위치를 로컬에 저장하고, 하위 호환 보정과 보행 거리 기반 안전 복귀를 처리합니다.",
    { h: .9 }),
  node("village", "unity", U[1], R.a, "sheets", "scene", "마을 씬", "Village.unity · 단일 원본",
    "GitHub로 동기화된 3D 모델과 건물 프리팹을 통합하는 단일 원본 씬입니다. 웹 데모 추출의 기준 원본으로 동작합니다.",
    { h: .9, icons: ["unity"], sub: "Unity 6" }),
  node("hub", "unity", U[0], R.b, "rack", "mgr", "마을 진행", "VillageWorld · 입력 조율",
    "한 프레임의 실행과 입력 우선순위를 총괄합니다. 마을 시각·연출·상호작용 순으로 입력을 배분하고 남으면 보행으로 넘깁니다."),
  node("world", "unity", U[1], R.b, "rack", "mgr", "월드 · 이야기", "주민 44명 일과 · 5장 연출",
    "주민 일과·시간대 활동과 5장 이야기 상태 머신을 함께 제어하며, 연출 중 NPC·차량 점유와 반환을 관리합니다."),

  // 웹 데모 (dev.centient.to · Three.js 상위 런타임 4블록)
  node("runtime", "web", W[0], R.a, "block", "state", "장면·보행 런타임", "unity-world · compact-map",
    "압축 버퍼에서 3D 장면을 조립하고 0.125 m 보행 격자로 지면·턱을 판정합니다. 시야 밖 묶음을 걸러 60 FPS를 유지합니다.",
    { icons: ["threejs"], sub: "Three.js" }),
  node("controls", "web", W[1], R.a, "block", "state", "조작·카메라", "input · locomotion",
    "PC 키보드·마우스와 모바일 터치 조이스틱 입력을 통합해 보행과 3인칭 시점을 제어하고, 런타임과 지도 안내로 연결합니다."),
  node("sync", "web", W[0], R.b, "rack", "state", "실시간 동기화", "village-room · 예측·오프라인",
    "75 ms마다 바뀐 이동을 보내고 물리 예측을 보정합니다. 단절 시 혼자 걷기로 즉시 전환해 지수 백오프로 재접속합니다."),
  node("outing", "web", W[1], R.b, "block", "state", "본편 안내", "school-preview · storeLinks",
    "본편 미리보기에서 OS별 App Store·Google Play·PC 링크와 QR을 검증해 표시하고 본편 설치로 연결합니다."),

  // 서버 · 호스팅 (Namecheap Stellar Plus 원점·실시간 방 + Cloudflare Workers 레지스트리)
  node("roomServer", "infra", W[0], R.infra, "rack", "ext", "실시간 방 서버", "Namecheap Stellar · Node.js",
    "공용 규칙으로 12명 방 이동을 재검증하고 30초 재개 토큰을 보관합니다. 다중 프로세스는 Unix 소켓으로 단일 권한을 잡습니다.",
    { icons: ["nodejs"], sub: "Node.js" }),
  node("assetOrigin", "infra", W[1], R.infra, "drum", "ext", "해시 자산 원점", "Stellar Plus · ArtifactStore",
    "정적 번들을 내용 해시(/_assets/)로 차분 업로드해 1년 불변 캐시를 제공합니다. 직접 원점 서빙으로 전송 지연을 줄였습니다.",
    { h: .9, icons: ["namecheap"], sub: "Namecheap" }),
  node("cfRegistry", "infra", W[2], R.infra, "rack", "ext", "버전 레지스트리", "Cloudflare Workers · DNS",
    "활성 SHA·엔진 지문·이력을 관리하고 Node가 5초마다 동기화합니다. 장애 시 DNS 변경 없이 Worker 백업으로 즉시 복구합니다.",
    { icons: ["cloudflare"], sub: "Cloudflare" })
];

// 블록 면 좌표
const top = (n, dx = 0) => [n.cx + dx, n.cy - n.d / 2];
const bottom = (n, dx = 0) => [n.cx + dx, n.cy + n.d / 2];
const left = (n, dy = 0) => [n.cx - n.w / 2, n.cy + dy];
const right = (n, dy = 0) => [n.cx + n.w / 2, n.cy + dy];
const N = Object.fromEntries(nodes.map(n => [n.id, n]));

// 개요에서 항상 보이는 선 (editor: true는 제작·빌드 시점 점선)
export const trunks = [
  // 3D 제작 · 협업 → Unity 단일 원본 씬 (점선)
  { id: "t-model", points: [right(N.blender), left(N.gitSync)], editor: true },
  { id: "t-sync", points: [bottom(N.gitSync), top(N.village)], label: "3D 자산", at: 0, editor: true },

  // 빌드 시점 단방향 추출 (Unity 원본 → 웹 데모, 점선)
  { id: "t-extract", points: [right(N.village), [15.2, R.a], [15.2, R.top], left(N.extract)], label: "Village 씬", at: 1, editor: true },
  { id: "t-pack", points: [right(N.extract), left(N.pack)], editor: true },
  { id: "t-nav", points: [bottom(N.extract), top(N.runtime)], label: "보행 격자", at: 0, editor: true },
  { id: "t-mesh", points: [bottom(N.pack), [W[1], -1.0], [W[0] + .85, -1.0], top(N.runtime, .85)], label: "압축 메시", at: 0, editor: true },

  // Unity 본편 실행 흐름
  { id: "t-app", points: [top(N.app), bottom(N.hub)], label: "입력 · 화면", at: 0 },
  { id: "t-hub-world", points: [right(N.hub), left(N.world)] },
  { id: "t-hub-save", points: [top(N.hub), bottom(N.save)] },
  { id: "t-world-village", points: [top(N.world), bottom(N.village)] },
  { id: "t-save-village", points: [right(N.save), left(N.village)] },

  // 웹 데모 실행 흐름
  { id: "t-br-ctl", points: [left(N.browser, -.8), [26.8, 3.4], [26.8, R.a], right(N.controls)] },
  { id: "t-br-out", points: [left(N.browser, .8), [26.8, 5.0], [26.8, R.b], right(N.outing)] },
  { id: "t-ctl-run", points: [left(N.controls), right(N.runtime)] },
  { id: "t-ctl-out", points: [bottom(N.controls), top(N.outing)] },
  { id: "t-run-sync", points: [bottom(N.runtime), top(N.sync)] },

  // 웹 데모 ↔ Namecheap Stellar · Cloudflare 서버 인프라
  { id: "t-socket", points: [bottom(N.sync), top(N.roomServer)], label: "WebSocket", at: 0 },
  { id: "t-rules", points: [left(N.runtime), [16.0, R.a], [16.0, R.infra], left(N.roomServer)] },
  { id: "t-origin-br", points: [top(N.assetOrigin), [W[1], 9.7], [29.4, 9.7], bottom(N.browser, -.8)], label: "HTTPS · 해시 자산", at: 1 },
  { id: "t-cf-br", points: [top(N.cfRegistry), [W[2], 9.7], [30.8, 9.7], bottom(N.browser, .6)] },
  { id: "t-room-origin", points: [right(N.roomServer), left(N.assetOrigin)] },
  { id: "t-origin-cf", points: [right(N.assetOrigin), left(N.cfRegistry)] },

  // 웹 데모 브라우저 → Unity 본편 앱 스토어 유입
  { id: "t-funnel", points: [right(N.browser), [33.0, 4.2], [33.0, 17.0], [7.0, 17.0], bottom(N.app)], label: "스토어 유입", at: 2 }
];

// 한 선의 두 끝에서 실제로 주고받는 동작. 반환이 없는 관계는 단방향
const rel = (from, to, points, send, reply = null, extra = {}) => ({ id: `${from}>${to}`, from, to, points, send, reply, ...extra });
const T = Object.fromEntries(trunks.map(t => [t.id, t.points]));

export const relations = [
  rel("blender", "gitSync", T["t-model"], "3D 모델 · 텍스처 커밋", null, { editor: true }),
  rel("gitSync", "village", T["t-sync"], "최신 프리팹 · 자산 동기화", null, { editor: true }),
  rel("village", "extract", T["t-extract"], "실행 중인 Village 씬", null, { editor: true }),
  rel("extract", "pack", T["t-pack"], "v1 장면 · 정점 버퍼", null, { editor: true }),
  rel("extract", "runtime", T["t-nav"], "0.125 m 보행 격자", null, { editor: true }),
  rel("pack", "runtime", T["t-mesh"], "scene.json v2 · scene.bin.gz", null, { editor: true }),

  rel("app", "hub", T["t-app"], "터치 · 키보드 입력", "화면 · 오디오"),
  rel("hub", "world", T["t-hub-world"], "프레임 틱 · 입력 전달"),
  rel("hub", "save", T["t-hub-save"], "진행 저장 · 체크포인트 복원"),
  rel("world", "village", T["t-world-village"], "건물 프리팹 · 장소 ID 조회"),
  rel("save", "village", T["t-save-village"], "복귀 시작점 · 스폰 구역"),

  rel("browser", "controls", T["t-br-ctl"], "키보드 · 터치 입력", "3D 화면 · 시점"),
  rel("browser", "outing", T["t-br-out"], "미리보기 열기", "스토어 링크 · QR"),
  rel("controls", "runtime", T["t-ctl-run"], "이동 · 카메라 갱신", "지면 높이 · 충돌"),
  rel("controls", "outing", T["t-ctl-out"], "마을 지도 → 본편 미리보기"),
  rel("runtime", "sync", T["t-run-sync"], "검증 위치 · 방향 · 속도"),

  rel("sync", "roomServer", T["t-socket"], "move · kick · resume", "welcome · state · correct"),
  rel("runtime", "roomServer", T["t-rules"], "공용 canStep · 물리 규칙"),
  rel("assetOrigin", "browser", T["t-origin-br"], "HTML · /_assets/해시/ 직접 서빙"),
  rel("cfRegistry", "browser", T["t-cf-br"], "DNS 라우팅 · 장애 시 Worker 롤백"),
  rel("roomServer", "assetOrigin", T["t-room-origin"], "고정 Node 런타임 · 활성 SHA 공유"),
  rel("assetOrigin", "cfRegistry", T["t-origin-cf"], "5초 주기 활성 SHA · 엔진 지문 동기화"),

  rel("browser", "app", T["t-funnel"], "App Store · Google Play 유입")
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
   모든 장은 소제목 → 본문(2문단) → 도식(1개) 구성으로 한 화면(종이 1쪽)에 맞춤 */
const c = s => `<code class="hc-code">${s}</code>`;

export const chapters = [
  {
    id: "export",
    title: "Unity 단일 씬에서 웹 데모 자산 추출·압축",
    blocks: [
      { text: [
        `Unity 본편과 웹 데모를 따로 제작하면 배치·충돌·톤이 금세 어긋납니다. ${c("Village")} 씬을 단일 원본으로 두고 ${c("VillageSceneExport")}가 메시와 0.125 m 보행 격자를 추출하며, 왼손·오른손 좌표계 차이에 맞춰 Z 부호와 삼각형 감김을 뒤집어 24 m 단위로 묶습니다.`,
        `${c("pack_scene_geometry.py")}가 중복 정점을 합쳐 메시를 95.45→55.54 MB로 압축하고 결정적 gzip 빌드를 보장합니다. 변환 코드는 AI와 협업해 작성하되, 동일 시점 촬영 대조·실제 보행·${c("scene.test.mjs")} 검증 기준은 직접 세워 통과시켰습니다.`
      ], fig: "export" }
    ]
  },
  {
    id: "resume",
    title: "이야기 중단 지점의 체크포인트와 무결성 복원",
    blocks: [
      { text: [
        `이야기 도중 앱이 꺼지면 장 번호만으로는 대화와 선택 지점을 복원할 수 없습니다. ${c("VillageFirstOuting")}은 다섯 장을 단일 ${c("Beat")} 상태 머신으로 묶고 장별 100～400번대 고정 ID를 부여해, 앞 장에 단계를 추가해도 기존 저장이 밀리지 않게 했습니다.`,
        `재실행 시 ${c("VillageWorld")}가 5장부터 역순으로 중단 지점을 찾고, 저장값은 그대로 믿지 않고 무결성을 역검증합니다. 연결된 일기나 답이 비어 있으면 이전 선택으로 롤백하며, 활동 보상과 결과는 한 시점에 원자적으로 확정해 중복 지급을 막습니다.`
      ], fig: "resume" }
    ]
  },
  {
    id: "borrow",
    title: "시뮬레이션과 연출 간 엔티티 점유·반환 제어",
    blocks: [
      { text: [
        `주민 44명의 7일 시간표와 시간대별 활동이 상시 돌아가는 월드에서는, 연출 중에도 시뮬레이션이 겹쳐 NPC나 차량이 이탈할 수 있습니다. 연출에 필요한 개체와 시계를 명시적으로 점유(${c("Borrow")})하고 끝날 때 반환(${c("Release")})하는 소유권 규칙을 두었습니다.`,
        `점유된 주민은 ${c("storyControlled")} 표시로 이동만 멈추고 충돌 회피 좌표는 유지합니다. 반환 시 직전 시각 기록을 비워 현재 시각 경로를 재탐색하며, 공용 차량은 반환 전까지 출발을 보류하고 핵심 연출 구간은 마을 시계를 고정해 이탈을 차단합니다.`
      ], fig: "borrow" }
    ]
  },
  {
    id: "save",
    title: "하위 호환 저장과 보행 거리 기반 안전 복귀",
    blocks: [
      { text: [
        `형식이 바뀌어도 구버전 기록은 보존돼야 합니다. ${c("VillageDiary")}는 획득 여부를 비트 묶음, 작성 순서를 ${c("order.v1")}로 분리해 예전 저장도 자동 보정합니다. 초기화는 삭제 키를 예약한 뒤 시작 씬에서 지워 종료 직전 자동 저장과의 경합을 막았습니다.`,
        `보행 좌표는 주기적으로 ${c("checkpoint.v1")}에 남기되, 벽 끼임을 막기 위해 시작점 6곳 중 안전한 곳으로 복귀합니다. ${c("spawn_regions.py")}가 235 mm 단차와 열린 대각선만 잇는 다익스트라로 구역을 미리 계산해, 직선이 아닌 실제 보행 거리 기준 구역으로 돌려보냅니다.`
      ], fig: "spawn" }
    ]
  },
  {
    id: "authority",
    title: "공용 규칙 기반 실시간 방 판정과 무중단 복구",
    blocks: [
      { text: [
        `웹 데모의 실시간 방은 최대 12명의 이동과 상호작용을 공유합니다. 클라이언트 좌표를 그대로 중계하면 벽 통과나 순간이동이 노출되므로, Node.js 방 서버(${c("room.mjs")})가 브라우저와 같은 ${c("compact-map.js")}·물리 규칙을 불러와 모든 이동을 재검증합니다.`,
        `브라우저가 75 ms마다 보낸 이동을 허용량 버킷(초당 7.5 m 회복·상한 5.2 m)과 ${c("canStep")}으로 걸러 최소 250 ms 간격으로 교정하고, 100 ms마다 변경분만 전송합니다. 단절 시 로컬 단독 체험으로 즉시 전환하고 30초 일회용 ${c("resume")} 토큰으로 자리를 복원합니다.`
      ], fig: "budget" }
    ]
  },
  {
    id: "hosting",
    title: "Cloudflare·Namecheap 하이브리드 호스팅과 지연 개선",
    blocks: [
      { text: [
        `초기 Cloudflare 단독 배포는 한국 회선이 미국 서부(PDX·SEA)를 경유해 이동 지연이 1초를 넘겼습니다. 정적 자산과 Node.js 방 서버를 Namecheap Stellar 직접 원점으로 옮겨 우회 구간을 없애고, ${c("Cloudflare Workers")}는 활성 SHA 레지스트리와 즉시 롤백으로 분리했습니다.`,
        `번들은 내용 해시(${c("/_assets/")})로 차분 배포해 불변 캐시를 적용하고, 다중 프로세스에서는 Unix 소켓으로 단일 방 권한을 잡았습니다. 엔진 SHA-256 지문(${c("engine.mjs")})으로 배포 보안을 지키며 이동 지연 10배(1,052→98 ms)와 첫 로딩 1.8배(15.9→8.6초)를 개선했습니다.`
      ], fig: "hosting" }
    ]
  }
];

// 짧은 수식어·단위·어절 쌍이 어색하게 끊기지 않도록 비분리 공백 적용
export const keepPairs = [
  "1980년대 서울", "서울 골목을", "Unity 본편과", "설치 없는", "웹 데모로", "3D 게임입니다.",
  "단일 씬", "실시간 방", "방 서버,", "Cloudflare·Namecheap",
  "단일 원본으로", "0.125 m", "보행 격자를", "Z 부호와", "24 m", "단위로 묶습니다.",
  "95.45→55.54 MB로", "결정적 gzip", "동일 시점", "실제 보행",
  "장 번호만으로는", "다섯 장을", "고정 ID를", "앞 장에", "기존 저장이", "중단 지점을", "이전 선택으로", "한 시점에", "중복 지급을",
  "주민 44명의", "7일 시간표와", "소유권 규칙을", "충돌 회피", "직전 시각", "현재 시각", "공용 차량은", "핵심 연출", "마을 시계를",
  "구버전 기록은", "비트 묶음,", "작성 순서를", "예전 저장도", "시작 씬에서", "자동 저장과의", "시작점 6곳", "235 mm", "열린 대각선만", "실제 보행", "보행 거리",
  "최대 12명의", "Node.js 방", "75 ms마다", "초당 7.5 m", "상한 5.2 m", "최소 250 ms", "100 ms마다", "로컬 단독", "30초 일회용",
  "Cloudflare Workers·Durable", "한국 회선이", "미국 서부", "1초를 넘겼습니다.", "Namecheap Stellar", "직접 원점으로", "활성 SHA", "즉시 롤백",
  "내용 해시", "1년 불변", "다중 프로세스에서는", "Unix 소켓으로", "단일 방", "엔진 SHA-256", "이동 지연", "10배(1,052→98 ms)와", "첫 로딩", "1.8배(15.9→8.6초)를"
];
