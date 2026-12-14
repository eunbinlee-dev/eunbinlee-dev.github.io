// Burn My Nest 구성 지도: 3단 계층형 시스템 구조 + 모바일 터치 단말 진입점
// 뒤 단: 에디터 · 빌드(점선) → 가운데 단: 인터랙션 · 런타임 → 앞 단: 진행 상태 · 데이터
export const roles = {
  ext: "에디터 · 빌드",
  scenes: "인터랙션 · 런타임",
  records: "진행 상태 · 데이터"
};

export const sections = [
  { id: "ext", x: -9.6, y: -9.4, w: 19.2, d: 4.4 },
  { id: "scenes", x: -9.6, y: -2.2, w: 19.2, d: 4.4 },
  { id: "records", x: -9.6, y: 5.0, w: 19.2, d: 4.4, front: true }
];

const box = (cx, cy, w, d, h) => ({ x: cx - w / 2, y: cy - d / 2, w, d, h, cx, cy });

const TOOL_Y = -7.2, SCENE_Y = 0, RUN_Y = 7.2;
const RUN_BUS = 3.6;

export const nodes = [
  // 모바일 터치 단말 진입점
  { id: "app", plate: "control", ...box(-14.6, SCENE_Y, 4.0, 4.0, 0), kind: "hub", tone: "control", label: "모바일 터치 화면", code: "세로형 터치 · uGUI 입력",
    text: "세로형 모바일 화면에서 드래그·회전·홀드·탭 등 모든 터치 입력을 받아 런타임 제스처 엔진에 전달하고 장면 연출을 출력합니다." },

  // 뒤 단: 에디터 · 빌드 파이프라인 (3개)
  { id: "aiArt", plate: "ext", ...box(-6.2, TOOL_Y, 3.6, 2.6, .84), kind: "sheets", tone: "ext", editor: true, icons: ["higgsfield", "openai"], sub: "Higgsfield · GPT", label: "AI 원화", code: "원화 후보 생성 · 레이어 분리",
    text: "Higgsfield와 GPT로 장면 원화 후보를 생성한 뒤, 실제 게임에 쓸 컷을 직접 선별하고 움직일 오브젝트를 레이어로 분리합니다." },
  { id: "builder", plate: "ext", ...box(0, TOOL_Y, 3.8, 2.6, .70), kind: "rack", tone: "ext", editor: true, icons: ["unity"], sub: "Unity Editor", label: "장면 자동 조립", code: "SceneBuilder · 원본 좌표 복원",
    text: "분리된 원화 레이어를 원본 좌표 그대로 Unity 씬에 배치하고 컨트롤러 참조와 빌드 목록 등록까지 한 번에 자동 조립합니다." },
  { id: "web", plate: "ext", ...box(6.2, TOOL_Y, 3.6, 2.6, .70), kind: "rack", tone: "ext", editor: true, icons: ["unity", "webgl"], sub: "Unity · WebGL", label: "WebGL 빌드", code: "순서 고정 빌드 · 챕터 디버거",
    text: "전체 챕터 장면을 고정 순서로 WebGL 빌드합니다. 에디터에서는 챕터 디버거로 원하는 중간 챕터를 즉시 열어 검증합니다." },

  // 가운데 단: 인터랙션 · 런타임 (3개)
  { id: "gesture", plate: "scenes", ...box(-6.2, SCENE_Y, 3.8, 2.6, .72), kind: "block", tone: "scene", label: "터치 · 제스처 엔진", code: "드래그 · 회전 · 홀드 입력 제어",
    text: "상자 배치 드래그, 손잡이 회전 각도 필터링, 잔 채우기 홀드 등 장면별 손동작을 처리합니다. 단계마다 허용 입력을 하나로 제한해 오입력을 막습니다." },
  { id: "sequence", plate: "scenes", ...box(0, SCENE_Y, 3.8, 2.6, .72), kind: "block", tone: "scene", label: "시퀀스 · 연출 흐름", code: "다중 챕터 재생 · 전환 · 계속 안내",
    text: "여러 챕터를 한 씬에서 CanvasGroup 전환으로 매끄럽게 이어 주고, 챕터별 전환 페이드와 터치 계속 안내를 공통 규칙으로 제어합니다." },
  { id: "router", plate: "scenes", ...box(6.2, SCENE_Y, 3.8, 2.6, .72), kind: "block", tone: "scene", label: "챕터 진입 라우터", code: "새 게임 · 이어하기 · 중간 챕터 점프",
    text: "새 게임, 이어하기, 에디터 디버그 요청을 받아 묶음 장면 안의 정확한 중간 챕터 화면과 상태로 바로 진입시킵니다. 진입 요청은 읽는 즉시 비웁니다." },

  // 앞 단: 진행 상태 · 데이터 (3개)
  { id: "progress", plate: "records", ...box(-6.2, RUN_Y, 3.8, 2.6, .82), kind: "rack", tone: "state", label: "진행 추적 · 보호", code: "최신 진행도 덮어쓰기 방지",
    text: "전역 추적기가 현재 챕터를 자동 감지해 기존 기록보다 더 뒤 챕터일 때만 저장합니다. 앞 챕터를 다시 플레이해도 최신 기록을 덮어쓰지 않습니다." },
  { id: "prefs", plate: "records", ...box(0, RUN_Y, 2.8, 2.8, 1.0), kind: "drum", tone: "file", sub: "PlayerPrefs", label: "로컬 저장소", code: "최종 도달 챕터 영구 보존",
    text: "기기에 마지막 도달 챕터를 저장합니다. 유효한 저장 기록이 있을 때만 타이틀의 이어하기 카드를 활성화합니다." },
  { id: "settings", plate: "records", ...box(6.2, RUN_Y, 3.8, 2.5, .86), kind: "sheets", tone: "doc", sub: "ScriptableObject", label: "챕터 전환 설정", code: "챕터 쌍별 연출 타이밍 에셋",
    text: "챕터 간 페이드 아웃·암전 유지·페이드 인 시간을 ScriptableObject 에셋 하나로 관리해 코드 수정 없이 연출 템포를 조정합니다." }
];

const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
const back = id => byId[id].y;
const front = id => byId[id].y + byId[id].d;
const left = id => byId[id].x;
const right = id => byId[id].x + byId[id].w;

// 구역 사이 간선: 에디터·빌드 간선은 점선, 런타임 간선은 실선
export const trunks = [
  { id: "t-app", points: [[right("app"), SCENE_Y], [left("gesture"), SCENE_Y]], label: "터치 · 화면", at: 0 },

  { id: "t-ed-1", points: [[right("aiArt"), TOOL_Y], [left("builder"), TOOL_Y]], editor: true },
  { id: "t-ed-2", points: [[right("builder"), TOOL_Y], [left("web"), TOOL_Y]], editor: true },
  { id: "t-build", points: [[0, front("builder")], [0, back("sequence")]], label: "장면 생성", at: 0, editor: true },
  { id: "t-debug", points: [[6.2, front("web")], [6.2, back("router")]], editor: true },

  { id: "t-rt-1", points: [[right("gesture"), SCENE_Y], [left("sequence"), SCENE_Y]] },
  { id: "t-rt-2", points: [[right("sequence"), SCENE_Y], [left("router"), SCENE_Y]] },

  { id: "t-prog", points: [[-0.6, front("sequence")], [-0.6, RUN_BUS], [-6.2, RUN_BUS], [-6.2, back("progress")]], label: "진행 추적", at: 1 },
  { id: "t-save", points: [[right("progress"), RUN_Y], [left("prefs"), RUN_Y]] },
  { id: "t-resume", points: [[0.5, back("prefs")], [0.5, RUN_BUS], [5.4, RUN_BUS], [5.4, front("router")]], label: "이어하기", at: 1 },
  { id: "t-setting", points: [[6.6, back("settings")], [6.6, front("router")]] }
];

const rel = (from, to, points, send, reply = null, extra = {}) => ({ id: `${from}>${to}`, from, to, points, send, reply, ...extra });
const T = Object.fromEntries(trunks.map(t => [t.id, t.points]));

export const relations = [
  rel("app", "gesture", T["t-app"], "터치 · 드래그 · 회전 입력", "장면 화면 출력"),

  rel("aiArt", "builder", T["t-ed-1"], "선별 원화 레이어 · 원본 좌표", null, { editor: true }),
  rel("builder", "web", T["t-ed-2"], "자동 조립된 씬 등록", null, { editor: true }),
  rel("builder", "sequence", T["t-build"], "장면 배치 · 컨트롤러 참조 연결", null, { editor: true }),
  rel("web", "router", T["t-debug"], "에디터 챕터 디버그 점프", null, { editor: true }),

  rel("gesture", "sequence", T["t-rt-1"], "입력 완료 판정", "다음 단계 활성"),
  rel("sequence", "router", T["t-rt-2"], "챕터 종료 · 다음 씬 전환", "진입 챕터 복원"),

  rel("sequence", "progress", T["t-prog"], "현재 챕터 보고"),
  rel("progress", "prefs", T["t-save"], "더 뒤 챕터일 때만 저장"),
  rel("prefs", "router", T["t-resume"], "저장된 최종 챕터 전달"),
  rel("settings", "router", T["t-setting"], "챕터 쌍별 전환 시간 조회")
];
