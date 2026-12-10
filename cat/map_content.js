// 격자 좌표: x는 화면 오른쪽 아래, y는 왼쪽 아래 방향. 블록 좌표는 바닥 중심
// 흐름 순서대로 시계 방향 배치: 화면(왼쪽 위) → 규칙(오른쪽 위) → 데이터(오른쪽 아래). 외부 서비스는 게임 진행에만 연결
export const roles = { ext:"외부 서비스", control:"게임 진행", scenes:"화면과 연출", rules:"플레이 규칙", records:"데이터와 저장" };

export const sections = [
  { id:"scenes", x:-17, y:-5.3, w:10.2, d:10.6 },
  { id:"rules", x:-5.3, y:-17, w:10.6, d:10.2 },
  { id:"records", x:6.8, y:-5.3, w:10.2, d:10.6, front:true },
  { id:"ext", x:-5.3, y:6.8, w:10.6, d:10.2, front:true }
];

const box = (cx, cy, w, d, h) => ({ x:cx - w / 2, y:cy - d / 2, w, d, h, cx, cy });

const service = (id, cx, cy, label, code, text, off = false, icons = null, sub = "") =>
  ({ id, ...box(cx, cy, 3.6, 2.55, .64), plate:"ext", kind:"rack", tone:"ext", label, code, text, off, icons, sub });
const rule = (id, cy, label, code, text, more = {}) =>
  ({ id, ...box(0, cy, 3.7, 2.4, .8), plate:"rules", kind:"block", tone:"mgr", label, code, text, ...more });
const screen = (id, cx, cy, label, places, text) =>
  ({ id, ...box(cx, cy, 3.4, 2.2, .28), plate:"scenes", kind:"tile", tone:"scene", label, places, text });

// 화면 구역: 안쪽 열은 게임 진행 쪽, 두 열 사이 통로로 행동 요청이 모임
const IN = -9.5, OUT = -14.1, LANE = -11.8;

export const nodes = [
  { id:"game", plate:"control", ...box(0, 0, 6.5, 6.1, .24), kind:"gamepad", tone:"control", label:"게임 진행", code:"GameCoordinator · 부트스트랩 · 화면 전환",
    text:"실행 시 업데이트 확인, 로컬 기록·보상 큐 복원, 규칙 매니저 초기화 순서를 조율합니다. 화면 전환과 외부 어댑터 호출은 이곳에서 중재해 개별 화면과 SDK의 직접 결합을 막습니다." },

  screen("scShop", IN, -3.2, "상점", "가구 · 소모품 · 무료 보상", "가구·소모품 구매와 보상형 광고 무료 상품 수령을 요청합니다. 실제 재화 차감과 보상 대기 큐 정산은 성장·경제 규칙에 위임합니다."),
  screen("scPrologue", IN, 0, "도입", "최초 실행 튜토리얼 · 프롤로그", "최초 실행 시 저장 기록 유무를 확인해 도입 연출을 재생하고, 완료 상태를 기록한 뒤 첫 생활 방으로 전환을 요청합니다."),
  screen("scAdoption", IN, 3.2, "입양", "입양센터 · 메신저 · 작별", "새 보호 고양이 영입과 입양 신청자 매칭 결과를 보여줍니다. 조건 판정과 입양 확정은 입양 판정 규칙에 위임합니다."),
  screen("scHome", OUT, -3.2, "생활", "방 · 화장실 · 낚싯대 놀이", "쓰다듬기·급식·청소·가구 배치 입력을 생활·돌봄 규칙으로 전달하고, 공용 2D LUT 외형과 자율 행동 상태를 화면에 렌더링합니다."),
  screen("scClinic", OUT, 0, "진료", "병원 · 증상 진단 · 치료", "ScriptableObject 증상 기준표에 맞춰 현재 증상을 표시하고, 선택한 약 처방과 치료 결과를 생활·돌봄 규칙에 반영합니다."),
  screen("scDress", OUT, 3.2, "옷장", "외형 미리보기 · 의상 착용", "본체 Animator의 정규화 시간에 동기화된 의상 레이어와 공용 2D LUT 품종 외형을 미리보기하고 착용 상태를 저장합니다."),

  rule("care", -9, "생활·돌봄", "CatManager · FurnitureReservation · CareSystem",
    "치료·긴급 허기 우선순위 선점과 이동 전 가구 자리 선잠금을 처리하며, 가구 이동·방 이탈 시 취소 콜백으로 잠금을 회수합니다. 재실행 시 오프라인 경과 정산도 이곳에서 계산합니다."),
  rule("adoption", -12, "입양 판정", "AdoptionService · AdopterMatcher",
    "도감 기준표의 입양자 선호 조건과 고양이 상태를 대조해 신청자 목록을 갱신합니다. 입양 확정 시 보유 목록을 갱신하고 즉시 저장을 트리거합니다."),
  rule("reward", -15, "성장·경제", "EconomyService · QuestTracker · RewardQueue",
    "돌봄·입양 이벤트를 경험치와 퀘스트 진행으로 반영하고, 로컬 pending_rewards 큐의 고유 ID를 기준으로 재화 지급과 큐 제거를 하나의 저장 단위로 정산합니다."),

  { id:"state", plate:"records", ...box(9, -2.8, 3.4, 2.5, .9), kind:"sheets", tone:"state", label:"게임 상태", code:"RuntimeState · SaveData · isDirty",
    text:"보유 고양이, 포만감·수분, 가구 배치, 재화와 진행도를 메모리에 유지합니다. 상태가 변하면 isDirty 플래그를 세워 저장·복원 계층이 1.0s 주기로 병합 기록하게 합니다." },
  { id:"catalog", plate:"records", ...box(14.4, -2.8, 3.2, 2.4, .85), kind:"sheets", tone:"doc", label:"콘텐츠 도감", code:"ScriptableObject 7종 · 품종·가구·증상·입양·경제",
    text:"품종 LUT 행 인덱스, 가구 슬롯, 증상, 입양 선호, 가격·경험치 기준을 ScriptableObject로 분리해 읽기 전용으로 제공합니다. 규칙 코드를 고치지 않고 콘텐츠를 확장할 수 있습니다." },
  { id:"persist", plate:"records", ...box(9, 2.6, 2.8, 2.5, .75), kind:"rack", tone:"mgr", label:"저장·복원", code:"SaveRepository · Easy Save 3",
    text:"일반 변경은 1.0s 디바운스로 묶어 직렬화하고, 입양·보상 정산과 앱 백그라운드 전환(OnApplicationPause) 시에는 즉시 플러시합니다. 재실행 시 기록 복원과 시간 역행(< 0h) 방어를 수행합니다." },
  { id:"save", plate:"records", ...box(14.4, 2.6, 2.8, 2.8, 1.16), kind:"drum", tone:"file", label:"저장 파일", code:"SaveFile.es3 · SaveData · pending_rewards",
    text:"기기 로컬에 남는 직렬화 저장소입니다. 게임 진행 상태, 마지막 저장 시각, 미지급 광고 보상 대기 큐(pending_rewards)를 함께 보관해 강제 종료 후에도 복구합니다." },

  service("update", 2.4, 9.6, "업데이트", "IUpdateAdapter · Google Play In-App Update",
    "공통 업데이트 어댑터를 통해 실행 초기에 스토어 필수 버전을 확인합니다. 업데이트가 필요하면 스토어 안내로 분기하고, 최신 버전이면 복원 단계로 넘깁니다.", false, ["googleplay"], "Google Play"),
  service("ads", -2.4, 9.6, "보상 광고", "IAdAdapter · Unity Ads · 정책·연령 분기",
    "공통 광고 어댑터 뒤에서 광고 정책·연령 확인 분기와 보상형 광고 재생을 처리합니다. 시청 완료 콜백 즉시 rewardId를 로컬 대기 큐에 선저장해 보상 유실을 막습니다.", false, ["unity"], "Unity Ads"),
  service("login", 2.4, 14, "로그인", "IAuthAdapter · Play 게임즈 · Game Center",
    "플랫폼 로그인 결과를 공통 어댑터로 정규화하고, 연령 확인 결과를 광고 어댑터 초기화 정책에 전달합니다.", false, ["playgames", "gamecenter"], "Play · Game Center"),
  service("iap", -2.4, 14, "인앱 결제", "IIapAdapter · Unity IAP · 출시본 비활성화",
    "스토어 결제를 공통 어댑터 인터페이스로 분리해 구현했습니다. 출시본에서는 설정 플래그만으로 비활성화(OFF)해 상점·진행 코드를 건드리지 않고 대응했습니다.", true, ["appstore", "googleplay"], "App Store · Play")
];

// 지도 설명 칸에 함께 보이는 실제 게임 화면
export const shots = {
  scHome: { src:"/assets/cat/cat-care.webp", alt:"방에서 고양이를 쓰다듬는 화면" },
  scClinic: { src:"/assets/cat/cat-heal.webp", alt:"증상에 맞는 약을 고르는 진료 화면" },
  scAdoption: { src:"/assets/cat/cat-adopt.webp", alt:"입양센터에 새 고양이가 들어온 화면" }
};

const byId = Object.fromEntries(nodes.map(n => [n.id, n]));

// 연속된 경로 조각을 이어 붙이고, 겹친 점과 한 직선 위의 중간 점은 제거
function join(...parts) {
  const pts = [];
  for (const part of parts) for (const p of part) {
    const last = pts[pts.length - 1];
    if (!last || last[0] !== p[0] || last[1] !== p[1]) pts.push(p);
  }
  return pts.filter((p, i) => {
    if (i === 0 || i === pts.length - 1) return true;
    const [a, b] = [pts[i - 1], pts[i + 1]];
    return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
  });
}

// 구역 사이 간선: 개요에서 항상 보이는 선
const ACT = [[LANE, -5.3], [LANE, -12], [-5.3, -12]];
const WRITE = [[5.3, -8.4], [8.4, -8.4], [8.4, -4.05]];
const READ = [[13.3, -4], [13.3, -10.5], [5.3, -10.5]];
const HUB = { scenes:[-3.25, 0], rules:[0, -3.05], records:[3.25, 2.6], ext:[0, 3.05] };

export const trunks = [
  { id:"t-act", points:ACT, label:"플레이어 행동", at:0 },
  { id:"t-write", points:WRITE, label:"값 변경", at:0 },
  { id:"t-read", points:READ, label:"기준 읽기", at:1 },
  { id:"t-open", points:[HUB.scenes, [-6.8, 0]], label:"화면 열기", at:0 },
  { id:"t-boot", points:[HUB.rules, [0, -6.8]], label:"매니저 준비", at:0 },
  { id:"t-restore", points:[HUB.records, [7.6, 2.6]], label:"기록 복원", at:0 },
  { id:"t-ext", points:[HUB.ext, [0, 6.8]], label:"서비스 호출", at:0 },
  { id:"t-mark", points:[[9, -1.55], [9, 1.35]] },
  { id:"t-save", points:[[10.4, 2.6], [13, 2.6]] }
];

// 블록 단위 경로 조각
const sceneOut = id => { const n = byId[id]; return [[n.cx > LANE ? n.x : n.x + n.w, n.cy], [LANE, n.cy], [LANE, -5.3]]; };
const ruleIn = id => { const n = byId[id]; return [[-5.3, -12], [-4, -12], [-4, n.cy], [-1.85, n.cy]]; };
const ruleWrite = id => { const n = byId[id]; return [[1.85, n.cy + .6], [3.1, n.cy + .6], [3.1, -8.4], [5.3, -8.4]]; };
const ruleRead = id => { const n = byId[id]; return [[5.3, -10.5], [4.3, -10.5], [4.3, n.cy - .6], [1.85, n.cy - .6]]; };
const hubToScene = id => {
  const n = byId[id];
  if (n.cx > LANE) return [HUB.scenes, [-7.3, 0], [-7.3, n.cy], [n.x + n.w, n.cy]];
  // 바깥 열은 행 사이 통로로 진입
  const gap = n.cy < 0 ? -1.6 : 1.6, face = n.cy < 0 ? n.y + n.d : n.cy > 0 ? n.y : n.y + n.d;
  return [HUB.scenes, [-7.3, 0], [-7.3, gap], [n.cx, gap], [n.cx, face]];
};
const hubToService = id => { const n = byId[id]; return [HUB.ext, [0, n.cy], [n.cx > 0 ? n.x : n.x + n.w, n.cy]]; };

// 한 선의 두 끝에서 실제로 보내는 동작. 반환이 없는 관계는 단방향
const rel = (from, to, points, send, reply = null, more = {}) => ({ id:`${from}>${to}`, from, to, points:join(points), send, reply, ...more });

export const relations = [
  rel("game", "update", hubToService("update"), "새 버전 확인", "확인 결과"),
  rel("game", "ads", hubToService("ads"), "로그인 결과로 광고 준비 · 보상형 광고 재생", "시청 끝 알림"),
  rel("game", "login", hubToService("login"), "로그인 요청", "계정 연결 결과"),
  rel("game", "iap", hubToService("iap"), "결제 준비 · 출시본에서 끔", null, { off:true }),
  rel("game", "persist", [HUB.records, [7.6, 2.6]], "시작할 때 기록 복원 요청", "복원 끝 알림"),
  rel("game", "care", [HUB.rules, [0, -7.8]], "매니저 준비"),
  rel("game", "adoption", [HUB.rules, [0, -6.8], [-4, -6.8], [-4, -12], [-1.85, -12]], "매니저 준비"),
  rel("game", "reward", [HUB.rules, [0, -6.8], [-4, -6.8], [-4, -15], [-1.85, -15]], "매니저 준비 · 광고 보상 지급"),
  rel("game", "scPrologue", hubToScene("scPrologue"), "처음이면 도입 열기", "도입 끝, 방으로 이동 요청"),
  rel("game", "scHome", hubToScene("scHome"), "마지막 방 열기", "다른 화면 이동 · 낚싯대 놀이 광고 요청"),
  rel("game", "scShop", hubToScene("scShop"), "상점 열기", "무료 상품 광고 요청 · 방으로 돌아가기"),
  rel("game", "scClinic", hubToScene("scClinic"), "진료 화면 열기", "치료 광고 요청 · 방으로 돌아가기"),
  rel("game", "scAdoption", hubToScene("scAdoption"), "입양 화면 열기", "메신저 광고 요청 · 방으로 돌아가기"),
  rel("game", "scDress", hubToScene("scDress"), "옷장 열기", "방으로 돌아가기"),

  rel("scHome", "care", join(sceneOut("scHome"), ACT, ruleIn("care")), "쓰다듬기·먹이 주기", "돌봄 결과 표시"),
  rel("scClinic", "care", join(sceneOut("scClinic"), ACT, ruleIn("care")), "치료 요청", "치료 결과 표시"),
  rel("scDress", "care", join(sceneOut("scDress"), ACT, ruleIn("care")), "옷 입히기", "바뀐 외형 표시"),
  rel("scAdoption", "adoption", join(sceneOut("scAdoption"), ACT, ruleIn("adoption")), "입양 신청", "입양 결과 표시"),
  rel("scShop", "reward", join(sceneOut("scShop"), ACT, ruleIn("reward")), "상품 구매 요청", "지급 결과 표시"),

  rel("care", "state", join(ruleWrite("care"), WRITE), "돌봄·치료·외형 변경", "고양이와 방 상태"),
  rel("adoption", "state", join(ruleWrite("adoption"), WRITE), "입양 결과 기록", "보유 고양이 목록"),
  rel("reward", "state", join(ruleWrite("reward"), WRITE), "재화·경험치 반영", "재화와 인벤토리"),
  rel("care", "reward", [[-1.85, -9.6], [-3.15, -9.6], [-3.15, -14.4], [-1.85, -14.4]], "돌봄 완료 알림 · 경험치·퀘스트"),
  rel("adoption", "reward", [[-1.85, -12.6], [-3.15, -12.6], [-3.15, -14.4], [-1.85, -14.4]], "입양 완료 알림 · 경험치·퀘스트"),
  rel("catalog", "care", join(READ, ruleRead("care")), "품종·가구 기준"),
  rel("catalog", "adoption", join(READ, ruleRead("adoption")), "입양자 선호 조건"),
  rel("catalog", "reward", join(READ, ruleRead("reward")), "가격·보상 기준"),

  rel("state", "persist", [[9, -1.55], [9, 1.35]], "저장 필요 표시", "불러온 값으로 복원"),
  rel("persist", "save", [[10.4, 2.6], [13, 2.6]], "1초마다 모아 쓰기", "저장된 기록 읽기")
];

// 선택한 블록 기준으로 보내는 것과 받는 것
export function connections(id) {
  const out = [];
  for (const r of relations) {
    if (r.from === id) out.push({ rel:r.id, to:r.to, sends:r.send, gets:r.reply, off:r.off });
    else if (r.to === id) out.push({ rel:r.id, to:r.from, sends:r.reply, gets:r.send, off:r.off });
  }
  return out;
}
