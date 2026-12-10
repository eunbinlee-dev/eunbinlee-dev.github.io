// 격자 좌표: x는 화면 오른쪽 아래, y는 왼쪽 아래 방향. 블록 좌표는 바닥 중심
// 왼쪽 아래 전경 PC 게임 화면(client)에서 위쪽으로 세 계층(화면과 입력 → 플레이 규칙 → 데이터와 저장)이 이어지고,
// 씬을 넘어 상주하는 공용 서비스(장면 전환·자산 로드·오디오)는 오른쪽 기둥에서 세 계층에 각각 연결
export const roles = { scenes:"화면과 입력", rules:"플레이 규칙", records:"데이터와 저장", flow:"공용 서비스" };

// label: 구역 이름 위치. left는 띠 왼쪽 끝, front는 기둥 아래 끝
export const sections = [
  { id:"records", x:-2.6, y:-13.6, w:19.6, d:4.4, label:"left" },
  { id:"rules", x:-2.6, y:-6.4, w:19.6, d:8.4, label:"left" },
  { id:"scenes", x:-2.6, y:4.8, w:19.6, d:4.4, label:"left" },
  { id:"flow", x:21.8, y:-6.4, w:5.2, d:15.6, label:"front" }
];

const box = (cx, cy, w, d, h) => ({ x:cx - w / 2, y:cy - d / 2, w, d, h, cx, cy });

// 열 위치: 데이터·화면 계층은 4열, 규칙 계층은 3열 2행(앞줄은 화면 인접, 뒷줄은 데이터 인접)
const C4 = [0, 4.8, 9.6, 14.4];
const C3 = [0, 7.2, 14.4];
const Y_DATA = -11.4, ROW_B = -4.2, ROW_A = -0.3, Y_SCENE = 7, SPINE = 24.4;

const screen = (id, col, label, code, text) =>
  ({ id, ...box(C4[col], Y_SCENE, 3.4, 2.3, .28), plate:"scenes", kind:"tile", tone:"scene", label, code, text });
const rule = (id, col, row, label, code, text) =>
  ({ id, ...box(C3[col], row, 3.2, 2.2, .72), plate:"rules", kind:"block", tone:"mgr", label, code, text });
const service = (id, cy, label, code, text, size = [3.4, 2.4], icons = null, sub = "") =>
  ({ id, ...box(SPINE, cy, size[0], size[1], .64), plate:"flow", kind:"rack", tone:"ext", label, code, text, icons, sub });

export const nodes = [
  { id:"client", plate:"control", ...box(7.2, 15.7, 5.4, 4.0, .2), kind:"control", tone:"control", label:"게임 화면", code:"Unity 2D Client · PC",
    text:"키보드 조작이 들어오고 게임 화면이 출력되는 PC 실행 창입니다. 입력은 규칙 계층으로, HUD·카메라·컷신 결과는 화면으로 이어집니다." },

  screen("cutscene", 0, "대화·컷신", "DialogueManager · TimelineController",
    "NPC 대화와 Timeline Signal 컷신을 진행합니다. 시작·종료 이벤트로 입력 잠금과 HUD 숨김·복원을 함께 전환합니다."),
  screen("input", 1, "입력", "PlayerInputHandler · 점프 버퍼",
    "키보드 입력을 행동 의도로 바꿔 전달하고 착지 직전 점프를 0.12s 버퍼에 보관합니다. 컷신·전환 중에는 입력 수신만 잠급니다."),
  screen("hud", 2, "HUD", "UIHudService · ICinematicHudListener",
    "체력과 상호작용 안내 이벤트를 구독해 표시합니다. 컷신 시작 시 HUD를 숨기고 종료 시 복원하며 규칙 코드를 직접 참조하지 않습니다."),
  screen("camera", 3, "카메라", "CameraManager · VcamOrthoClamp2D",
    "플레이어 위치를 추적하고 Confiner2D 경계 안에서 직교 크기를 제한합니다. 장면 전환 시 스폰 지점에 미리 배치해 끌림을 막습니다."),

  rule("interact", 0, ROW_A, "상호작용", "InteractionController · IInteractable",
    "범위 안에서 가장 가까운 IInteractable 대상을 골라 실행합니다. 대상이 늘어도 컨트롤러는 인터페이스만 호출해 결합을 줄입니다."),
  rule("player", 1, ROW_A, "플레이어", "PlayerController · StatePriority",
    "입력·피격·착지 요청을 StatePriority로 비교해 상태 전이를 한 곳에서 결정합니다. 공격 중 착지는 지연하고 기절 시 요청을 잠급니다."),
  rule("portal", 2, ROW_A, "포털", "EnterPortal · 목적지 Spawn ID",
    "중복 진입을 잠그고 목적지 장면·Spawn ID·체크포인트 ID를 장면 전환에 넘깁니다. 저장 파일은 직접 쓰지 않고 전환 흐름에 위임합니다."),

  rule("move", 0, ROW_B, "이동·점프", "MovementController · JumpController · ProfileSO",
    "플레이어와 몬스터가 공유하는 물리 이동·점프 모듈입니다. 지상·수영 이동과 점프 규칙은 프로필 SO 교체만으로 확장합니다."),
  rule("combat", 1, ROW_B, "전투 판정", "ICombatController · AnimationEventHandler",
    "공통 인터페이스 아래 플레이어·몬스터 전투를 나눴습니다. 유효 프레임에만 콜라이더를 켜고 휘두르기당 중복 피격을 차단합니다."),
  rule("monster", 2, ROW_B, "몬스터 AI", "MonsterAIController · IMonsterAIState · Sensors",
    "감지·추적·낭떠러지 센서로 순찰·추적·공격 상태를 전환합니다. 이동은 공통 모듈에 위임하고 피격 시 정지했다가 회복 뒤 재개합니다."),

  { id:"catalog", plate:"records", ...box(C4[0], Y_DATA, 3.2, 2.4, .85), kind:"sheets", tone:"doc", label:"캐릭터 정의", code:"CharacterDefinitionSO · WeaponDataSO · PhysicsProfileSO",
    text:"캐릭터·무기·이동 수치를 읽기 전용 ScriptableObject로 분리했습니다. 새 몬스터와 무기는 코드 수정 없이 데이터만 추가합니다." },
  { id:"import", plate:"records", ...box(C4[1], Y_DATA, 3.2, 2.4, .5), kind:"rack", tone:"doc", editor:true, icons:["tiled"], sub:"Tiled", label:"Tiled 임포트", code:"에디터 변환 · TMX → Tilemap",
    text:"에디터 시점에 TMX 타일·충돌·오브젝트 레이어를 Unity 장면 데이터로 변환합니다. 런타임에는 TMX를 직접 읽지 않습니다." },
  { id:"level", plate:"records", ...box(C4[2], Y_DATA, 3.2, 2.4, .5), kind:"block", tone:"doc", label:"레벨 데이터", code:"Tilemap · 충돌체 · PortalSpawnRegistry",
    text:"변환된 Tilemap·충돌체와 포털·스폰 배치를 보관합니다. 전환 시 PortalSpawnRegistry가 Spawn ID 좌표를 찾고 없으면 기본 지점으로 대체합니다." },
  { id:"progress", plate:"records", ...box(C4[3], Y_DATA, 2.8, 2.8, 1.16), kind:"drum", tone:"file", label:"진행 기록", code:"SaveData · SyncCheckpoints · Easy Save 3",
    text:"체크포인트 ID·마지막 장면·오디오 설정을 Easy Save 3로 저장합니다. 순서 변경은 ID로 동기화하고 백업본으로 손상에 대비합니다." },

  service("assets", -4.6, "자산 로드", "ResourceManager · PoolManager · Addressables",
    "장면 자산을 Label 단위로 로드하고 이탈 시 Handle을 해제합니다. 반복 생성 몬스터·이펙트는 poolKey 풀에서 재사용합니다."),
  service("flow", 0.6, "장면 전환", "SceneFlowManager · GameManager",
    "페이드·입력 잠금·Additive 로드·스폰·카메라 선배치·BGM 전환을 한 순서로 묶습니다. 로드 완료 시점에 진행 기록을 일괄 저장합니다.", [3.6, 4]),
  service("audio", 6.8, "오디오", "SoundManager · FMOD Studio",
    "같은 BGM은 이어서 재생하고 다른 곡은 1초 크로스페이드로 전환합니다. 저장된 마스터·BGM·SFX 볼륨 설정을 실시간 반영합니다.", [3.4, 2.4], ["fmod"], "FMOD Studio")
];

// 지도 설명 칸에 함께 보일 화면(이 작품은 텍스트 중심 카드라 비워 둠)
export const shots = {};

// 계층 사이 통로: 진입↔화면 y=11.4, 화면↔규칙 y=3.4, 규칙↔데이터 y=-7.8. 계층과 기둥 사이 통로 x=17～21.8
const BUS_ENTRY = 11.4, BUS_SCENE = 3.4, BUS_DATA = -7.8;

// 개요에서 항상 보이는 간선(교차 없음, 에디터 변환은 점선으로 구분)
export const trunks = [
  { id:"t-entry", points:[[7.2, 13.7], [7.2, 9.2]], label:"플레이·조작", at:0 },
  { id:"t-act", points:[[7.2, 4.8], [7.2, 2]], label:"조작·표시", at:0 },
  { id:"t-data", points:[[0.6, -9.2], [0.6, -6.4]], label:"정의 읽기", at:0 },
  { id:"t-level", points:[[10.6, -9.2], [10.6, -6.4]], label:"레벨·포털", at:0 },
  { id:"t-import", points:[[6.4, Y_DATA], [8, Y_DATA]], editor:true },
  { id:"t-travel", points:[[17, 0.2], [21.8, 0.2]], label:"전환 요청", at:0 },
  { id:"t-load", points:[[21.8, -1.1], [19.8, -1.1], [19.8, Y_DATA], [17, Y_DATA]], label:"저장·스폰 조회", at:1 },
  { id:"t-spawn", points:[[21.8, 1.4], [18.4, 1.4], [18.4, BUS_SCENE], [7.2, BUS_SCENE]], label:"스폰·조작 잠금", at:2 },
  { id:"t-cam", points:[[21.8, 2.1], [20.2, 2.1], [20.2, Y_SCENE], [17, Y_SCENE]], label:"카메라 선배치", at:1 },
  { id:"t-asset", points:[[SPINE, -1.4], [SPINE, -3.4]] },
  { id:"t-bgm", points:[[SPINE, 2.6], [SPINE, 5.6]] }
];

// 한 선의 두 끝에서 실제로 보내는 동작. 선 위 이동 점은 points 순서(보내는 쪽 → 받는 쪽)로 움직임
const rel = (from, to, points, send, reply = null, more = {}) => ({ id:`${from}>${to}`, from, to, points, send, reply, ...more });
const sceneFront = Y_SCENE + 1.15, sceneBack = Y_SCENE - 1.15;
const rowAFront = ROW_A + 1.1, rowABack = ROW_A - 1.1;
const rowBFront = ROW_B + 1.1, rowBBack = ROW_B - 1.1;
const dataFront = Y_DATA + 1.2;

export const relations = [
  // PC 게임 화면 진입점 ↔ 화면과 입력
  rel("client", "input", [[7.2, 13.7], [7.2, BUS_ENTRY], [4.8, BUS_ENTRY], [4.8, sceneFront]], "키보드 이동·점프·공격 입력"),
  rel("hud", "client", [[9.6, sceneFront], [9.6, BUS_ENTRY], [7.2, BUS_ENTRY], [7.2, 13.7]], "체력·상호작용 HUD 표시"),
  rel("camera", "client", [[14.4, sceneFront], [14.4, BUS_ENTRY], [7.2, BUS_ENTRY], [7.2, 13.7]], "플레이 화면 출력"),
  rel("cutscene", "client", [[0, sceneFront], [0, BUS_ENTRY], [7.2, BUS_ENTRY], [7.2, 13.7]], "대화·컷신 연출 표시"),

  // 화면과 입력 내부: 컷신 시작·종료 시 입력 잠금과 HUD 숨김·복원
  rel("cutscene", "input", [[1.7, Y_SCENE], [3.1, Y_SCENE]], "대화·컷신 중 입력 잠금·해제"),
  rel("cutscene", "hud", [[0.6, sceneBack], [0.6, 5.25], [9.6, 5.25], [9.6, sceneBack]], "컷신 시작·종료 HUD 숨김·복원"),

  // 화면과 입력 ↔ 플레이 규칙
  rel("input", "player", [[4.8, sceneBack], [4.8, BUS_SCENE], [7.2, BUS_SCENE], [7.2, rowAFront]], "이동·점프·공격·상호작용 의도"),
  rel("player", "hud", [[7.2, rowAFront], [7.2, BUS_SCENE], [9.6, BUS_SCENE], [9.6, sceneBack]], "체력·상호작용 안내 이벤트"),
  rel("player", "camera", [[7.2, rowAFront], [7.2, BUS_SCENE], [14.4, BUS_SCENE], [14.4, sceneBack]], "플레이어 위치 · 추적 대상"),
  rel("interact", "cutscene", [[0, rowAFront], [0, sceneBack]], "NPC 대화 시작 요청", "대화 종료 · 조작 복귀"),

  // 플레이 규칙 내부: 플레이어·몬스터가 공통 이동과 전투 인터페이스를 사용
  rel("player", "interact", [[5.6, ROW_A], [1.6, ROW_A]], "상호작용 요청"),
  rel("player", "portal", [[8.8, ROW_A], [12.8, ROW_A]], "포털 진입"),
  rel("player", "combat", [[7.2, rowABack], [7.2, rowBFront]], "공격 시작", "OnAttackFinished · 피격 알림"),
  rel("player", "move", [[6.2, rowABack], [6.2, -2.25], [0.6, -2.25], [0.6, rowBFront]], "이동·점프 실행", "착지 · 지면 변화"),
  rel("monster", "combat", [[12.8, ROW_B], [8.8, ROW_B]], "몬스터 공격 판정", "피격 · 넉백 적용"),
  rel("monster", "move", [[13.6, rowBFront], [13.6, -2.65], [1.1, -2.65], [1.1, rowBFront]], "순찰·추적 이동 실행", "지면·이동 상태"),

  // 데이터와 저장 → 플레이 규칙 (Tiled 임포트는 에디터 시점 변환)
  rel("import", "level", [[6.4, Y_DATA], [8, Y_DATA]], "에디터 빌드 시 Tilemap·충돌체·오브젝트 변환", null, { editor:true }),
  rel("catalog", "move", [[0, dataFront], [0, rowBBack]], "이동·점프 프로필 SO"),
  rel("catalog", "combat", [[0.6, dataFront], [0.6, BUS_DATA], [7.2, BUS_DATA], [7.2, rowBBack]], "WeaponDataSO 피해량·판정 방식"),
  rel("catalog", "monster", [[1.2, dataFront], [1.2, BUS_DATA], [14.4, BUS_DATA], [14.4, rowBBack]], "CharacterDefinitionSO 체력·감지 거리"),
  rel("level", "portal", [[10.6, dataFront], [10.6, -2], [13.8, -2], [13.8, rowABack]], "오브젝트 레이어 포털 · 목적지 Spawn ID"),

  // 장면 흐름 기둥 ↔ 세 계층
  rel("portal", "flow", [[16, 0.2], [22.6, 0.2]], "목적지 장면 · Spawn ID · 체크포인트 전달"),
  rel("flow", "level", [[22.6, -0.7], [18.8, -0.7], [18.8, -8.6], [10.8, -8.6], [10.8, dataFront]], "PortalSpawnRegistry 스폰 위치·경계 조회", "스폰 좌표 · DefaultSpawn"),
  rel("flow", "progress", [[22.6, -1.1], [19.8, -1.1], [19.8, Y_DATA], [15.8, Y_DATA]], "시작 시 기록 로드 · 체크포인트·마지막 장면 저장", "이어하기 장면"),
  rel("flow", "player", [[22.6, 1.4], [18.4, 1.4], [18.4, BUS_SCENE], [7.2, BUS_SCENE], [7.2, rowAFront]], "스폰 위치에 생성 · 조작 잠금·해제", "사망 알림"),
  rel("flow", "camera", [[22.6, 2.1], [20.2, 2.1], [20.2, Y_SCENE], [16.1, Y_SCENE]], "스폰 위치로 카메라 선배치 · 경계 제한"),
  rel("flow", "assets", [[SPINE, -1.4], [SPINE, -3.4]], "Label 단위 로드 · 이전 장면 Handle 해제", "로드 완료"),
  rel("flow", "audio", [[SPINE, 2.6], [SPINE, 5.6]], "장면 BGM 요청 · 저장 볼륨 적용"),
  rel("assets", "monster", [[22.7, -4.5], [16, -4.5]], "poolKey 몬스터 풀 Pop·Push")
];

// 선택한 블록 기준으로 보내는 것과 받는 것
export function connections(id) {
  const out = [];
  for (const r of relations) {
    if (r.from === id) out.push({ rel:r.id, to:r.to, sends:r.send, gets:r.reply, off:r.off, editor:r.editor });
    else if (r.to === id) out.push({ rel:r.id, to:r.from, sends:r.reply, gets:r.send, off:r.off, editor:r.editor });
  }
  return out;
}
