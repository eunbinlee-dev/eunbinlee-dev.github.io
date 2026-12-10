// YouTube 자동화 시스템 상세 내용: 소개·플레이 자리·전체 구성 지도·핵심 구현 본문
// 지도 블록 부제(모듈·함수명)와 핵심 구현 본문·도식 라벨은 같은 표기를 사용

export const overview = {
  title: "YouTube 자동화 시스템",
  icon: "/assets/automation/youtube_icon.svg",
  coverAlt: "AI로 만든 쇼츠 장면 원화와 완성된 세로 영상 표지",
  summary: [
    "주제 수집부터 YouTube 예약 게시까지 쇼츠 제작 전 과정을 잇는 자동화 도구입니다.",
    "사람 승인 기반 상태 서버와 주기 스케줄러, 예약 업로드 복구 구조를 설계했습니다."
  ],
  facts: [["기간", "2026년"], ["구분", "콘텐츠 제작 도구"], ["역할", "제작 자동화 설계·개발"]],
  stack: ["Cloudflare Workers", "Durable Objects", "ComfyUI · Higgsfield", "ElevenLabs", "YouTube Data API", "GPT · Claude"],
  cover: ["/assets/automation/shorts-art.webp", "/assets/automation/shorts-cover.webp"]
};

// 통합 시연 영상(16:9 무음 MP4)과 첫 프레임 포스터 경로. 비어 있으면 빈 글래스 프레임 표시
export const play = {
  video: "",
  poster: "",
  label: "YouTube 자동화 시스템 시연 영상"
};

/* ───────────── 전체 구성 지도 ─────────────
   위쪽 3열 제작 파이프라인이 왼쪽(주제·기획) → 가운데(AI 제작 엔진) → 오른쪽(예약 게시) 한 방향으로 진행하고,
   아래쪽은 역할이 서로 다른 4개 축(검토 사이트 → 승인·상태 서버 → 주기 작업 스케줄러 → 독립 미디어 보관소)으로 분리 배치 */
export const roles = {
  topic: "주제 · 기획",
  engine: "AI 제작 엔진",
  publish: "예약 게시",
  state: "상태 서버",
  sched: "작업 스케줄러"
};

export const sections = [
  { id: "topic", x: -12.0, y: -2.2, w: 5.0, d: 12.2, labelPos: "colTop" },
  { id: "engine", x: -3.6, y: -7.0, w: 5.0, d: 12.2, labelPos: "colTop" },
  { id: "publish", x: 4.8, y: -11.8, w: 5.0, d: 12.2, labelPos: "colTop" },
  { id: "state", x: -2.9, y: 11.3, w: 5.4, d: 4.2, pad: true },
  { id: "sched", x: 3.9, y: 6.3, w: 5.4, d: 4.2, pad: true }
];

const box = (cx, cy, w, d, h) => ({ x: cx - w / 2, y: cy - d / 2, w, d, h, cx, cy });
const tile = (id, plate, cx, cy, kind, tone, label, sub, code, text, extra = {}) => {
  const { w = 3.8, d = 2.8, h = kind === "rack" ? .82 : kind === "drum" ? 1.08 : .74 } = extra;
  return { id, plate, ...box(cx, cy, w, d, h), kind, tone, label, sub, code, text, ...extra };
};

const C1_X = -9.5, C2_X = -1.1, C3_X = 7.3;
const AISLE_1 = -5.3, AISLE_2 = 3.1;

export const nodes = [
  // 왼쪽 아래 진입점: 사람이 직접 주제를 요청하고 단계별 결과물을 검토·승인하는 웹 사이트
  {
    id: "browser", plate: "entry", ...box(-8.0, 13.4, 4.4, 4.4, 0), kind: "browser", tone: "control",
    label: "검토 사이트", code: "웹 대시보드 · 사람 제안/승인",
    text: "사람이 직접 주제를 제안하거나, AI가 올린 주제·대본·장면·완성본을 브라우저에서 미리 보고 승인·수정 요청을 보냅니다."
  },

  // 1열(왼쪽): 주제 · 기획 — 위에서 아래로 수집 → 제안 → 대본
  tile("trend", "topic", C1_X, -.1, "rack", "plan", "트렌드 수집", "YouTube · Reddit", "일일 자동 수집 · AI 미사용",
    "AI 없이 하루 한 번 인기 쇼츠와 게시판에서 화제 소재를 자동 수집해 주제 제안에 쓸 후보 풀을 채웁니다.", { editor: true, icons: ["youtube", "reddit"] }),
  tile("propose", "topic", C1_X, 3.9, "rack", "plan", "AI 주제 제안", "GPT · Claude", "후보 선별 · 사람 아이디어 반영",
    "수집된 트렌드 후보나 사람이 사이트에서 요청한 아이디어를 바탕으로 채널 방향에 맞는 쇼츠 기획안을 제안합니다.", { icons: ["openai", "claude"] }),
  tile("script", "topic", C1_X, 7.9, "sheets", "plan", "대본 · 타임라인", "대사 · 장면 길이", "장면 대본 · 음성 길이 동기화",
    "승인된 주제를 장면별 대사·자막·예상 타임라인으로 작성하고, 실제 음성이 완성되면 발화 길이에 맞춰 시각을 다시 맞춥니다.", { h: .86 }),

  // 2열(가운데): AI 제작 엔진 — 위에서 아래로 장면 생성 → 음성 합성 → 영상 합성
  tile("scene", "engine", C2_X, -4.9, "rack", "engine", "장면 생성", "ComfyUI · Higgsfield", "로컬 GPU · 클라우드 영상 AI",
    "채널 스타일에 따라 로컬 GPU(ComfyUI)나 클라우드 AI(Higgsfield)로 세로 장면을 만들고, 반려된 컷만 골라 다시 그립니다.", { icons: ["comfy", "higgsfield"] }),
  tile("voice", "engine", C2_X, -.9, "rack", "engine", "음성 합성", "ElevenLabs", "대사 음성 · 길이 보정",
    "확정된 장면 대사를 ElevenLabs로 합성하고, 실제 발화 길이에 맞춰 장면 전환 시각과 영상 호흡을 맞춥니다.", { icons: ["elevenlabs"] }),
  tile("ffmpeg", "engine", C2_X, 3.1, "rack", "engine", "영상 합성", "FFmpeg · 자막", "세로 영상 렌더링 · 표지 생성",
    "승인된 장면 이미지·대사 음성·강조 자막을 FFmpeg로 세로 쇼츠 영상으로 합치고 대표 프레임이나 제목 표지를 만듭니다."),

  // 3열(오른쪽 끝): 예약 게시 — 아래에서 오른쪽 맨 위로 시각 배정 → 업로드 → 공개 확인
  tile("observe", "publish", C3_X, -9.7, "block", "publish", "공개 확인", "예약 후 감시", "실제 공개 여부 주기 점검",
    "예약 시각 이후 실제 공개 여부를 주기적으로 확인하고, 일정 시간 내 공개되지 않으면 차단 상태로 표시해 알립니다."),
  tile("upload", "publish", C3_X, -5.7, "rack", "publish", "YouTube 업로드", "Data API", "비공개 예약 · 중단 지점 이어 올리기",
    "예약 시각을 붙여 비공개로 업로드합니다. 도중 끊기면 Google에 수신 위치를 물어 중단 지점부터 이어 올립니다.", { icons: ["shorts"] }),
  tile("sched", "publish", C3_X, -1.7, "block", "publish", "게시 시각 배정", "빈 날짜 · 중복 방지", "최신 승인본 임대 · 19시 슬롯 배정",
    "사람이 최종 승인한 최신 버전만 중복 없이 임대해 채널별 지정 시각에 맞춰 비어 있는 다음 게시 날짜를 자동 배정합니다."),

  // 아래쪽 3개 독립 인프라: ① 상태 서버(왼쪽 아래) → ② 주기 작업 스케줄러(가운데 아래) · ③ 독립 미디어 보관소(오른쪽 아래)
  tile("ledger", "state", -.2, 13.4, "sheets", "mgr", "상태 서버", "Durable Objects", "단계 상태 · 승인 · 할 일 저장",
    "주제부터 게시까지 현재 단계와 사람 승인 결과를 한곳에 기록합니다. 승인된 건이 할 일로 쌓이며 동시 덮어쓰기를 차단합니다.", { w: 4.0, h: .9 }),
  tile("scheduler", "sched", 6.6, 8.4, "block", "sched", "작업 스케줄러", "주기 점검 · 할 일 실행", "5분 주기 폴링 · GPU 순번 배정",
    "주기적으로 깨어나 상태 서버에 쌓인 할 일을 확인하고, 해당 단계의 AI·제작 도구와 로컬 GPU(ComfyUI) 순번을 차례로 실행합니다.", { w: 4.0, editor: true }),
  tile("r2", "storage", 12.2, 5.0, "drum", "file", "영상 · 이미지 보관", "Cloudflare R2", "미리보기 제공 · 확정본 백업",
    "제작 단계에서 만든 음성·장면·완성 영상을 버전별로 보관해 검토 사이트 미리보기와 YouTube 업로드 확정본으로 넘깁니다.", { w: 3.3, d: 3.3, h: 1.08, icons: ["cloudflare"] })
];

const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
const xL = id => byId[id].x;
const xR = id => byId[id].x + byId[id].w;
const yT = id => byId[id].y;
const yB = id => byId[id].y + byId[id].d;

// 개요에서 항상 보이는 주 흐름: 위쪽 순차 제작 + 아래쪽(검토 → 상태 서버 → 주기 스케줄러 → 제작 단계 / 독립 R2 보관)
export const trunks = [
  // 1열 → 2열 → 3열 순차 파이프라인
  { id: "t-f1", points: [[C1_X, yB("trend")], [C1_X, yT("propose")]], editor: true },
  { id: "t-f2", points: [[C1_X, yB("propose")], [C1_X, yT("script")]], flow: true },
  { id: "t-s1", points: [[xR("script"), 7.9], [AISLE_1, 7.9], [AISLE_1, -4.9], [xL("scene"), -4.9]], label: "대사 · 타임라인", at: 1, main: true, flow: true },
  { id: "t-f3", points: [[C2_X, yB("scene")], [C2_X, yT("voice")]], flow: true },
  { id: "t-f4", points: [[C2_X, yB("voice")], [C2_X, yT("ffmpeg")]], flow: true },
  { id: "t-s2", points: [[xR("ffmpeg"), 3.1], [AISLE_2, 3.1], [AISLE_2, -1.7], [xL("sched"), -1.7]], label: "최종 승인 · 예약", at: 1, main: true, flow: true },
  { id: "t-f5", points: [[C3_X, yT("sched")], [C3_X, yB("upload")]], flow: true },
  { id: "t-f6", points: [[C3_X, yT("upload")], [C3_X, yB("observe")]], flow: true },

  // 아래쪽 분리 인프라 연결: 검토 사이트 → 승인·상태 서버 → 작업 스케줄러(주기 폴링) → 파이프라인 · 독립 R2 저장소
  { id: "t-web", points: [[xR("browser"), 13.4], [xL("ledger"), 13.4]], label: "제안 · 승인", at: 0, main: true, flow: true },
  { id: "t-poll", points: [[xR("ledger"), 13.4], [3.2, 13.4], [3.2, 8.4], [xL("scheduler"), 8.4]], label: "할 일 확인", at: 1, flow: true, editor: true },
  { id: "t-state-up", points: [[-.2, yT("ledger")], [-.2, 8.8], [AISLE_1, 8.8], [AISLE_1, 7.9]], label: "상태 기록", at: 1 },
  { id: "t-sched-up", points: [[6.6, yT("scheduler")], [6.6, 4.8], [AISLE_2, 4.8], [AISLE_2, 3.1]], label: "작업 · GPU 실행", at: 1, flow: true },
  { id: "t-r2-bus", points: [[12.2, yT("r2")], [12.2, 1.8], [AISLE_2, 1.8]], label: "파일 보관 · 전달", at: 1 }
];

const rel = (from, to, points, send, reply = null, extra = {}) => ({ id: `${from}>${to}`, from, to, points, send, reply, ...extra });

export const relations = [
  // 순차 제작 파이프라인 (왼쪽 → 가운데 → 오른쪽 맨 위 공개 확인)
  rel("trend", "propose", [[C1_X, yB("trend")], [C1_X, yT("propose")]], "일일 인기 쇼츠 · 게시판 후보", null, { editor: true }),
  rel("propose", "script", [[C1_X, yB("propose")], [C1_X, yT("script")]], "승인된 주제 → 대본 작성"),
  rel("script", "scene", [[xR("script"), 7.9], [AISLE_1, 7.9], [AISLE_1, -4.9], [xL("scene"), -4.9]], "승인된 대본 · 장면 구성 전달"),
  rel("scene", "voice", [[C2_X, yB("scene")], [C2_X, yT("voice")]], "장면 확정 → 대사 음성 합성"),
  rel("voice", "ffmpeg", [[C2_X, yB("voice")], [C2_X, yT("ffmpeg")]], "실제 음성 · 보정된 장면 길이 전달"),
  rel("ffmpeg", "sched", [[xR("ffmpeg"), 3.1], [AISLE_2, 3.1], [AISLE_2, -1.7], [xL("sched"), -1.7]], "최종 승인된 완성본 → 게시 배정"),
  rel("sched", "upload", [[C3_X, yT("sched")], [C3_X, yB("upload")]], "임대 토큰 · 예약 시각 배정", "업로드 영상 ID"),
  rel("upload", "observe", [[C3_X, yT("upload")], [C3_X, yB("observe")]], "예약 영상 · 공개 예정 시각"),

  // 사람 검토 → 상태 서버 → 주기 작업 스케줄러 → 단계별 실행
  rel("browser", "ledger", [[xR("browser"), 13.4], [xL("ledger"), 13.4]], "주제 요청 · 단계 승인/반려", "검토 대기 목록 · 상태"),
  rel("ledger", "scheduler", [[xR("ledger"), 13.4], [3.2, 13.4], [3.2, 8.4], [xL("scheduler"), 8.4]], "쌓여 있는 할 일 목록", "실행 시작 · 완료 보고", { editor: true }),
  rel("scheduler", "propose", [[5.6, yT("scheduler")], [5.6, 5.7], [AISLE_1, 5.7], [AISLE_1, 3.9], [xR("propose"), 3.9]], "대기 주제 · 기획 작업 실행"),
  rel("scheduler", "scene", [[6.6, yT("scheduler")], [6.6, 4.8], [AISLE_2, 4.8], [AISLE_2, -4.9], [xR("scene"), -4.9]], "장면 제작 · 로컬 GPU 순번 배정"),
  rel("scheduler", "sched", [[6.6, yT("scheduler")], [6.6, 4.8], [AISLE_2, 4.8], [AISLE_2, -1.7], [xL("sched"), -1.7]], "승인 완료 영상 → 예약 배정 실행"),
  rel("propose", "ledger", [[xR("propose"), 3.9], [AISLE_1, 3.9], [AISLE_1, 8.8], [-.2, 8.8], [-.2, yT("ledger")]], "주제 기획안 등록 · 승인 대기"),
  rel("script", "ledger", [[xR("script"), 7.9], [AISLE_1, 7.9], [AISLE_1, 8.8], [-.2, 8.8], [-.2, yT("ledger")]], "대본 · 확정 길이 저장"),

  // 독립 R2 미디어 보관소: 제작물 보관 → 검토 사이트 미리보기 & YouTube 확정본 전달
  rel("scene", "r2", [[xR("scene"), -4.9], [AISLE_2, -4.9], [AISLE_2, 1.8], [12.2, 1.8], [12.2, yT("r2")]], "장면 컷 이미지 보관"),
  rel("voice", "r2", [[xR("voice"), -.9], [AISLE_2, -.9], [AISLE_2, 1.8], [12.2, 1.8], [12.2, yT("r2")]], "합성 대사 음성 보관"),
  rel("ffmpeg", "r2", [[xR("ffmpeg"), 3.1], [AISLE_2, 3.1], [AISLE_2, 1.8], [12.2, 1.8], [12.2, yT("r2")]], "완성 쇼츠 MP4 · 표지 보관"),
  rel("r2", "upload", [[12.2, yT("r2")], [12.2, 1.8], [AISLE_2, 1.8], [AISLE_2, -5.7], [xL("upload"), -5.7]], "확정본 MP4 백업 전달"),
  rel("r2", "browser", [[12.2, yB("r2")], [12.2, 16.4], [-8.0, 16.4], [-8.0, yB("browser")]], "음성 · 장면 · 완성본 미리보기")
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
   6개 장 모두 1페이지 기준(소제목 → 본문 2단락 → 도식 1개), 전체 구성의 실제 흐름 순서대로 배치 */
export const chapters = [
  {
    id: "ledger",
    title: "상태 서버의 단계 전이와 동시 수정 방지",
    blocks: [
      { text: [
        '쇼츠 한 편은 여러 AI와 사람이 번갈아 수정하므로, 두 요청이 동시에 저장되면 나중 쓰기가 앞의 결과를 덮어씁니다. <code class="hc-code">Durable Objects</code> 기반 상태 서버는 안건마다 버전 번호를 두고, 모든 수정 요청에 읽은 시점의 버전을 함께 받아 일치할 때만 반영하고 불일치하면 <code class="hc-code">409</code>로 거절합니다.',
        '진행 상태는 정해진 순서(제안 → 대본 → 장면 → 편집 → 검토 → 완료)로만 이동하며, 현재 단계에서 허용된 요청만 통과시킵니다. 이미 다룬 주제는 제목을 정규화해 비교하므로 표기만 다른 중복 주제도 자동으로 걸러 냅니다.'
      ], fig: "ledger" }
    ]
  },
  {
    id: "comfy",
    title: "로컬 GPU 순번 배정과 응답 유실 복구",
    blocks: [
      { text: [
        '로컬 GPU PC 한 대에서 여러 채널의 장면을 함께 그리면 한 채널이 자원을 오래 점유하고, 제출 응답이 끊긴 요청을 다시 보내면 같은 장면을 두 번 생성합니다. 작업 스케줄러는 실행 중인 작업이 없을 때만 직전과 다른 채널의 대기 작업을 먼저 꺼내 공정하게 순번을 배정합니다.',
        '제작 PC 연결기는 같은 요청 키의 중복 제출을 막고, 실행 기록을 먼저 남긴 뒤 로컬 작업 ID를 <code class="hc-code">prompt_id</code>로 넘겨 ComfyUI에 등록합니다. 네트워크 응답을 잃어도 바로 재전송하지 않고 ComfyUI의 실행 기록과 대기열을 역조회해 실제 상태를 복구합니다.'
      ], fig: "comfy" }
    ]
  },
  {
    id: "regen",
    title: "승인 장면을 유지하는 컷 단위 부분 재생성",
    blocks: [
      { text: [
        '완성된 장면 중 한두 컷이 어색하다고 전체를 다시 그리면 이미 승인한 다른 장면의 화풍과 구도까지 흔들립니다. 검토 단계에서 장면마다 이미지 수정·대본 수정·둘 다 중 고칠 대상만 지정하고, 지적하지 않은 장면은 유지 상태로 고정해 다음 회차로 그대로 넘깁니다.',
        '다음 제출 때는 수정 요청이 걸린 컷이 모두 새로 생성됐는지 검사해 누락을 막고, 무한 반복을 방지하기 위해 재생성 회차 상한을 둡니다. 덕분에 채널 스타일에 따라 ComfyUI나 Higgsfield로 필요한 컷만 빠르게 교체할 수 있습니다.'
      ], fig: "regen" }
    ]
  },
  {
    id: "timing",
    title: "예상 타임라인과 실제 음성 길이 동기화",
    blocks: [
      { text: [
        '대본 작성 시점에는 실제 음성이 없어 장면 길이를 추정치로 둘 수밖에 없으며, 나중에 음성을 합성하면 대사별 발화 길이가 달라 자막과 화면 전환이 어긋납니다. 처음 저장한 대본은 예상 타임라인으로 표시하고, ElevenLabs 음성 합성 뒤 실제 발화 길이에 맞춰 확정 타임라인으로 갱신합니다.',
        '타임라인을 최종 보정할 때는 이미 승인된 대사나 강조 자막이 한 글자라도 바뀌면 <code class="hc-code">409</code>로 차단해 시각 정보만 안전하게 수정합니다. 목표 길이가 있는 채널은 대사 속도와 쉼 간격을 보정해 장면 수와 전체 영상 길이가 어긋나지 않게 맞춥니다.'
      ], fig: "timing" }
    ]
  },
  {
    id: "approve",
    title: "완성본 사람 승인 경계와 확정본 백업",
    blocks: [
      { text: [
        'AI가 제작한 영상을 AI 스스로 승인하면 사람이 확인하지 않은 결과물이 채널에 바로 게시됩니다. 완성본 검토 권한은 사람 계정으로만 제한해 에이전트 요청은 <code class="hc-code">403</code>으로 거절하고, 수정 요청 때는 타임스탬프 메모를 함께 남겨 다음 회차에 고칠 지점을 바로 찾게 했습니다.',
        '검토 단계로 넘기기 전에 영상 파일·게시 설명·버전 키가 서로 일치하는지 먼저 검증해 승인 대상과 게시 파일이 어긋나지 않게 막습니다. 사람이 최종 승인하면 <code class="hc-code">Cloudflare R2</code>의 확정본 경로에 별도 백업을 만들고 파일 크기를 대조하며, 백업이 실패하면 승인 자체를 저장하지 않습니다.'
      ], fig: "gate" }
    ]
  },
  {
    id: "publish",
    title: "YouTube 예약 업로드의 중복 차단과 이어 올리기",
    blocks: [
      { text: [
        '업로드 도중 서버 실행이 끊기거나 응답을 잃은 뒤 처음부터 다시 전송하면 같은 영상이 채널에 중복 등록됩니다. 게시 직전 승인된 최신 버전을 단독 임대해 중복 실행을 막고, 채널의 비어 있는 다음 게시 날짜에 비공개 예약(<code class="hc-code">publishAt</code>)으로 등록합니다.',
        '전송 중 연결이 끊기면 암호화해 둔 세션 주소로 <code class="hc-code">YouTube Data API</code>에 수신량을 문의해 <code class="hc-code">HTTP 308</code> 응답이 알려 준 위치부터 이어 올립니다. 세션이 불확실한 상태에서는 새로 등록하지 않고 안전하게 멈추며, 예약 시각 이후에는 실제 공개 여부를 주기적으로 확인합니다.'
      ], fig: "resume" }
    ]
  }
];

// 짧은 수식어·단위·어절 쌍이 어색하게 끊기지 않도록 비분리 공백 적용
export const keepPairs = [
  "주제 수집부터", "예약 게시까지", "쇼츠 제작", "전 과정을", "자동화 도구입니다.",
  "사람 승인", "상태 서버와", "주기 스케줄러,", "예약 업로드", "복구 구조를", "설계했습니다.",
  "쇼츠 한 편은", "여러 AI와", "두 요청이", "동시에 저장되면", "나중 쓰기가", "앞의 결과를", "덮어씁니다.",
  "상태 서버는", "안건마다", "버전 번호를", "모든 수정", "읽은 시점의", "일치할 때만", "불일치하면 409로", "거절합니다.",
  "진행 상태는", "정한 순서", "정해진 순서", "현재 단계에서", "허용된 요청만", "통과시킵니다.", "이미 다룬", "표기만 다른", "중복 주제도", "걸러 냅니다.",
  "로컬 GPU", "PC 한 대에서", "여러 채널의", "한 채널이", "자원을 오래", "제출 응답이", "같은 장면을", "두 번", "생성합니다.",
  "작업 스케줄러는", "실행 중인", "작업이 없을", "다른 채널의", "대기 작업을", "공정하게 순번을", "배정합니다.",
  "제작 PC", "같은 요청", "중복 제출을", "실행 기록을", "먼저 남긴", "로컬 작업", "네트워크 응답을", "바로 재전송하지", "실제 상태를", "복구합니다.",
  "완성된 장면", "한두 컷이", "전체를 다시", "이미 승인한", "다른 장면의", "검토 단계에서", "고칠 대상만", "지적하지 않은", "유지 상태로", "그대로 넘깁니다.",
  "다음 제출", "수정 요청이", "모두 새로", "누락을 막고,", "무한 반복을", "재생성 회차", "상한을 둡니다.", "필요한 컷만", "교체할 수", "있습니다.",
  "대본 작성", "실제 음성이", "장면 길이를", "나중에 음성을", "발화 길이가", "화면 전환이", "어긋납니다.",
  "처음 저장한", "예상 타임라인으로", "음성 합성", "실제 발화", "확정 타임라인으로", "갱신합니다.",
  "최종 보정할", "이미 승인된", "강조 자막이", "한 글자라도", "시각 정보만", "안전하게 수정합니다.", "목표 길이가", "쉼 간격을", "장면 수와", "전체 영상", "어긋나지 않게", "맞춥니다.",
  "AI가 제작한", "AI 스스로", "사람이 확인하지", "바로 게시됩니다.", "완성본 검토", "사람 계정으로만", "수정 요청", "타임스탬프 메모를", "고칠 지점을", "찾게 했습니다.",
  "검토 단계로", "영상 파일·게시", "서로 일치하는지", "승인 대상과", "게시 파일이", "어긋나지 않게", "막습니다.",
  "사람이 최종", "확정본 경로에", "별도 백업을", "파일 크기를", "승인 자체를", "저장하지 않습니다.",
  "업로드 도중", "서버 실행이", "응답을 잃은", "처음부터 다시", "같은 영상이", "중복 등록됩니다.",
  "게시 직전", "최신 버전을", "단독 임대해", "중복 실행을", "비어 있는", "다음 게시", "비공개 예약", "등록합니다.",
  "전송 중", "연결이 끊기면", "암호화해 둔", "세션 주소로", "수신량을 문의해", "알려 준", "위치부터 이어", "올립니다.",
  "세션이 불확실한", "새로 등록하지", "안전하게 멈추며,", "예약 시각", "실제 공개", "여부를 주기적으로", "확인합니다."
];
