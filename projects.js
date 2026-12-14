// 작품 자료. 소재는 한 단계 위 assets 폴더를 함께 씀
export const projects = [
  {
    id: "odie", color: "#168488", pixelArt: true, group: "games", title: "Odie Odyssey", type: "2D 액션 어드벤처",
    scene: {
      play: { image: "odie/minigame-rail.webp", caption: "핸드카로 달리는 철로 미니게임" },
      build: { image: "odie/tiled-map.webp", caption: "Tiled에서 편집한 맵과 오브젝트 배치" }
    },
    slide: "s18", slideLabel: "플레이어·몬스터 구조도 보기",
    period: "2025.06 – 2026.01", role: "탐색 동선 설계 · 전투와 맵 시스템 개발",
    stack: ["Unity 2D", "C#", "Tiled", "FMOD"],
    cover: { image: "odie/odie-odyssey-poster.webp" },
    thumb: "odie/combat-frame.webp", alt: "숲속 철로에서 적과 맞선 오디의 실제 전투 화면",
    summary: "철로와 광산을 탐색하며 전투와 대화를 이어가는 2D 어드벤처입니다.",
    lead: "탐색 동선과 장면 연결을 설계하고 이동·전투·상호작용을 구현했습니다. 같은 이동과 공격을 플레이어와 몬스터가 서로 다른 방식으로 쓸 수 있게 구성했습니다.",
    parts: [
      { title: "몬스터의 공격이 명중하는 순간", text: "플레이어 입력과 몬스터의 상태 머신은 각각 행동을 결정하고, 실제 이동과 공격은 공통 모듈을 호출합니다. 공격 모션에서는 유효 프레임에만 피해를 한 번 적용해 한 번의 타격이 중복되지 않도록 했습니다.", steps: ["적 탐지", "공격 상태 전환", "유효 프레임 판정", "피격·넉백"], image: "odie/combat-frame.webp", alt: "캐릭터와 몬스터의 전투 장면", caption: "플레이 화면 · 전투 판정" },
      { title: "맵 편집기의 배치를 실제 레벨로", text: "Tiled에 놓은 오브젝트의 속성을 Unity에서 포털·스폰·보상 데이터로 바꿨습니다. 포털로 이동하면 다음 장면의 지정한 위치에서 이어지므로, 맵을 편집할 때 탐색 동선도 함께 조정할 수 있습니다.", image: "odie/tiled-map.webp", alt: "Tiled 편집기에 배치한 전체 맵과 오브젝트", caption: "Tiled · 맵 제작 화면" }
    ]
  },
  {
    id: "centient", color: "#e9be5a", group: "games", title: "Cent!ent Metaverse", type: "멀티플레이 웹 게임",
    scene: {
      play: { image: "seoul/rooftop-dawn.webp", caption: "옥상에서 내려다본 서울 골목" },
      build: { image: "seoul/neighborhood-map.svg", caption: "도로와 건물의 배치를 나타낸 월드 지도" }
    },
    slide: "s-seoul-release", slideLabel: "멀티플레이 서버 구조도 보기",
    role: "웹 월드 개발 · 멀티플레이 서버 구현", stack: ["Three.js", "WebSocket", "Node.js", "Cloudflare Workers"],
    cover: { lettering: "Cent!ent", subtitle: "Metaverse" },
    thumb: "seoul/rooftop-dawn.webp", alt: "1980년대 서울을 재현한 3D 동네의 옥상 전경",
    summary: "1980년대 서울 골목에서 만나 축구하고 오락실에 들르는 멀티플레이 월드입니다.",
    lead: "브라우저에 1980년대 서울 골목을 만들었습니다. 옥상에서는 동네의 하루를 내려다보고, 운동장에서는 같은 방에 접속한 플레이어들과 5 대 5 축구를 합니다.",
    ai: {
      tool: ["원화를 바탕으로 Blender MCP로 3D 건물과 소품 초안 제작"],
      self: ["Blender MCP와 GitHub 기반 3D 자산 협업 환경과 분기 대사, 인물, UI 시안을 통합 관리하는 전용 웹 기획 도구 구축", "Unity 단일 원본 씬의 웹 데모 추출 파이프라인과 실시간 방 서버 설계"],
      impact: "소규모 인원으로 3D 제작, 기획 협업, Unity 본편, 웹 데모, 멀티플레이 서버까지 한 파이프라인으로 단기간에 동시 구축"
    },
    parts: [
      { title: "같은 골목에서 같은 하루를 보도록", text: "Three.js로 동네를 그리고 모든 클라이언트가 같은 기준 시각으로 24분짜리 하루를 계산하게 했습니다. 해가 지는 시각과 시간대별 주민의 움직임이 함께 맞춰집니다.", image: "seoul/rooftop-360-still.webp", video: "seoul/rooftop-360.mp4", alt: "카메라가 옥상을 한 바퀴 돌며 보여 주는 서울 골목", caption: "옥상에서 바라본 서울 · 월드 플레이" },
      { title: "운동장의 판정은 방 서버에서", text: "브라우저가 이동과 패스 입력을 보내면 방 서버가 충돌과 경기 결과를 판정합니다. 클라이언트와 서버가 같은 충돌 지도를 쓰고, 확인된 위치와 경기 상태를 같은 방에 전송합니다.", steps: ["이동·패스 입력", "서버 판정", "방 안에 상태 전송"], image: "seoul/soccer-play-still.webp", video: "seoul/soccer-play.mp4", alt: "학교 운동장에서 진행되는 5 대 5 축구", caption: "운동장 · 5 대 5 축구" },
      { title: "분기 대사와 UI를 통합한 전용 웹 기획 도구", text: "흩어지기 쉬운 시나리오 분기 선택지, 인물 21명 대사, 모바일과 태블릿 UI 시안 95장을 한 웹 앱에서 검색하고 편집하도록 구축해 기획과 클라이언트 구현 사이 어긋남을 줄였습니다.", steps: ["분기 대본 관리", "인물과 UI 95장 연동", "전체 검색과 편집"], image: "seoul/planning-tool.webp", alt: "분기 선택지 표와 장별 대본을 관리하는 CENT!ENT 기획 웹 도구 화면", caption: "협업 도구 · 전용 웹 기획 앱" }
    ]
  },
  {
    id: "burn-my-nest", color: "#93b4c8", group: "games", title: "Burn My Nest", type: "인터랙티브 내러티브",
    scene: {
      play: { image: "film/puzzle.webp", caption: "인물의 기억을 맞추는 퍼즐" },
      build: { image: "film/c06-source.webp", caption: "기억 퍼즐에 사용한 인물 원화" }
    },
    slide: "s31", slideLabel: "원화에서 장면을 만드는 과정 보기",
    period: "2026.07 – 2026.08", role: "Unity 클라이언트 개발 전담 · 기획·디자인 협업",
    stack: ["Unity 2D", "C#", "WebGL", "Unity Editor"],
    thumb: "film/title.webp", alt: "그림 속 인물이 거리를 바라보는 Burn My Nest 타이틀 화면", focus: "50% 24%",
    summary: "기억을 맞추고 잔을 채우는 손동작으로 인물의 감정을 따라가는 게임입니다.",
    lead: "장면마다 감정에 맞는 손동작을 만들었습니다. 퍼즐에서는 흩어진 기억 조각을 옮기고, 술잔에서는 화면을 누른 시간만큼 수위가 바뀝니다.",
    ai: {
      tool: ["장면 원화 생성과 레이어 분리 보조"],
      self: ["원화 구도에 맞춰 장면을 자동 조립하는 Unity 에디터 도구 제작", "터치 입력 판정과 회전축 보정, 챕터 디버깅 흐름 구현"],
      impact: "반복되는 장면 배치와 검수 공정을 에디터 도구로 자동화해 2개월 안에 전 챕터 Unity 클라이언트를 완성"
    },
    parts: [
      { title: "손동작을 장면의 완료 조건으로", text: "드래그한 퍼즐 조각마다 위치를 판정하고, 모든 조각이 맞으면 다음 연출로 넘어가게 했습니다. 홀드 장면에서는 누른 시간에 맞춰 병과 잔의 수위를 동시에 갱신합니다.", image: "film/puzzle.webp", video: "film/puzzle-play.mp4", alt: "기억 속 인물의 조각을 맞추는 퍼즐", caption: "기억 퍼즐 · 드래그 입력", portrait: true },
      { title: "AI 원화를 조작 가능한 장면으로", text: "AI로 만든 원화에서 손잡이처럼 움직여야 하는 부분을 레이어로 분리했습니다. Unity 편집 도구로 원래 구도에 맞춰 장면을 다시 조립하고, 플레이하면서 회전축과 입력 타이밍을 조정했습니다.", image: "film/handle.webp", alt: "독립적으로 회전할 수 있도록 분리한 손잡이 장면", caption: "레이어 분리 · 회전 인터랙션", portrait: true }
    ]
  },
  {
    id: "polpoland", color: "#7358cc", group: "tools", title: "polpoLAND", type: "팀 협업 · 리서치·운영",
    role: "협업 보드 · 리서치 자동화 · iPhone 앱과 위젯 개발", stack: ["SwiftUI", "WKWebView", "WidgetKit", "Cloudflare Workers"],
    cover: { lettering: "polpoLAND", inset: "automation/iphone-dashboard.webp" },
    thumb: "automation/team-board.webp", alt: "보라색 사이드바와 상태별 작업 열로 구성된 polpoLAND 팀 보드",
    summary: "일정 보드에 리서치·키워드 조사와 AI 검수를 통합한 팀 협업 플랫폼입니다.",
    lead: "작업·일정 관리 사이트로 시작해 트렌드·키워드 자동 조사, AI 작업 배정, 콘텐츠 검수, iPhone 앱과 홈 위젯까지 하나의 운영실로 통합한 협업 플랫폼입니다.",
    ai: {
      tool: ["트렌드 원문 조사 요약과 멀티 PC 작업 실행"],
      self: ["Cloudflare 서버 기반 실시간 동기화와 동시 수정 보호 설계", "AI 조사 근거의 서버 검증 규칙과 작업 PC 장애 시 자동 인계 구조 구현"],
      impact: "AI 출력 검증과 권한 경계를 코드로 통제해, 게임 아트나 빌드와 QA 같은 팀 운영 파이프라인에도 그대로 적용 가능한 구조 확보"
    },
    parts: [
      { title: "팀 보드에서 내 작업까지", text: "프로젝트별 작업 카드에 담당자와 일정을 연결했습니다. 팀은 보드에서 진행 상태를 확인하고, 담당자는 모바일 대시보드에서 자신에게 배정된 일을 바로 찾을 수 있습니다.", image: "automation/team-board.webp", alt: "상태별로 작업 카드를 나눈 팀 보드 예시", caption: "웹 · 팀 작업 보드" },
      { title: "홈 화면에서 작업 카드 열기", text: "SwiftUI와 WKWebView로 웹 작업실을 iPhone 앱에 연결했습니다. 홈 화면에는 내 작업을 띄우는 위젯을 만들고, 위젯에서 카드를 열어 앱으로 이어지게 했습니다. 푸시 알림 수신과 위젯 동작을 실제 iPhone에서 확인했습니다.", image: "automation/iphone-dashboard.webp", alt: "내 작업과 프로젝트가 보이는 iPhone 대시보드", caption: "iPhone · 내 작업 대시보드", portrait: true }
    ]
  },
  {
    id: "shorts-pipeline", color: "#b93c4c", group: "tools", title: "YouTube 자동화 시스템", type: "ComfyUI · 제작 파이프라인",
    role: "ComfyUI 워크플로 자동화 · 미디어 합성 · YouTube 예약 업로드", stack: ["ComfyUI", "Python", "FFmpeg", "YouTube API"],
    cover: { lettering: "Shorts Pipeline" },
    thumb: "automation/shorts-cover.webp", alt: "ComfyUI로 생성한 장면 이미지와 자동 합성한 YouTube 쇼츠 썸네일",
    summary: "대본·ComfyUI 생성부터 검수·YouTube 예약 업로드까지 잇는 제작 도구입니다.",
    lead: "polpoLAND 보드와 연동해 주제·대본 정리, ComfyUI 장면 이미지 생성·복구, 음성·영상 합성, 사람 검수를 거쳐 YouTube 예약 업로드까지 자동화한 제작 파이프라인입니다.",
    ai: {
      tool: ["주제와 대본 초안 작성, ComfyUI 기반 장면 이미지와 음성 생성"],
      self: ["사람 승인 기반 상태 서버와 주기 스케줄러, 실패 시 선택 재생성 구조 설계", "FFmpeg 영상 합성과 중단 지점 이어 올리기를 포함한 YouTube 예약 업로드 구현"],
      impact: "기획부터 렌더링, 예약 게시까지의 수작업을 사람의 최종 승인 1단계로 압축하고, 실패한 컷만 골라 복구하는 안정성 확보"
    },
    parts: [
      { title: "ComfyUI 장면 생성과 수정·복구", text: "프롬프트와 워크플로 템플릿을 파라미터화해 쇼츠 장면을 자동 생성하고, 실패하거나 수정이 필요한 컷만 선택적으로 재생성할 수 있게 구성했습니다.", image: "automation/shorts-art.webp", alt: "ComfyUI 워크플로로 생성한 쇼츠 장면 이미지", caption: "ComfyUI · 장면 이미지 생성", portrait: true },
      { title: "검수 후 썸네일 합성과 예약 업로드", text: "생성된 장면과 자막·음성을 쇼츠 규격으로 합성하고, polpoLAND에서 사람이 최종 확정한 편만 메타데이터와 함께 YouTube에 예약 업로드합니다.", image: "automation/shorts-cover.webp", alt: "자동 합성된 YouTube 쇼츠 대표 화면", caption: "쇼츠 완성 · 예약 업로드", portrait: true }
    ]
  },
  {
    id: "companion", color: "#e79cc2", thumbFit: "phone", group: "games", title: "Supernova", type: "모바일 캐릭터 앱",
    slide: "s10", slideLabel: "앱과 게임의 이벤트 흐름 보기",
    period: "2026.02 – 2026.07", role: "Unity 미니게임과 3D 캐릭터 통화 화면 개발",
    stack: ["Unity", "WebGL", "React Native Bridge", "UaaL"],
    thumb: "app-overview/home-new-user-miho.webp", alt: "미호 캐릭터가 등장하는 Supernova 앱 홈", focus: "50% 31%",
    summary: "AI 캐릭터와 통화하고 미니게임을 함께 즐기는 모바일 앱입니다.",
    lead: "캐릭터 통화 화면과 미니게임을 Unity로 구현해 하나의 모바일 앱에 연결했습니다. 통화를 나갔다 돌아오는 순간과 게임을 마치고 점수가 돌아오는 순간까지 다뤘습니다.",
    parts: [
      { title: "게임을 마치면 점수는 앱으로", text: "같은 WebGL 빌드를 PC에서는 허브를 거쳐, 앱에서는 선택한 게임으로 바로 열도록 구성했습니다. 게임은 플레이 결과를 계산하고 앱은 사용자와 랭킹을 관리합니다.", steps: ["앱에서 게임 선택", "WebGL 실행", "점수 반환", "랭킹 반영"], image: "supernova/note-rush-title.webp", video: "supernova/note-rush-play.mp4", alt: "Note Rush 세로형 리듬 게임 플레이", caption: "Note Rush · WebGL 미니게임", portrait: true },
      { title: "통화 화면에 다시 들어올 때", text: "React Native에서 Unity as a Library를 호출해 3D 캐릭터를 띄웠습니다. 화면 진입·이탈에 맞춰 런타임의 초기화, 정지, 재개 순서를 분리하고 듣기·생각하기·말하기 상태를 캐릭터 연출에 연결했습니다.", image: "centient/miho_listening.webp", alt: "통화 중 듣기 상태의 3D 미호 캐릭터", caption: "Unity 캐릭터 · 듣기 상태", portrait: true }
    ]
  },
  {
    id: "happy-cat", color: "#f4a55b", pixelArt: true, group: "games", title: "우리집 행복한 고양이", type: "모바일 육성 게임 · 1인 개발",
    scene: {
      play: { image: "cat/cat-care.webp", caption: "방에서 고양이 돌보기" },
      build: { image: "cat/cat-aseprite.webp", caption: "Aseprite에서 나눈 고양이 외형 레이어" }
    },
    slide: "s27", slideLabel: "아트·사운드 제작 화면 보기",
    period: "2022.12 – 2025.01", role: "기획·개발·픽셀 아트·사운드 · Google Play 출시",
    stack: ["Unity 2D", "C#", "Odin Serializer", "Easy Save 3", "Aseprite", "GarageBand"],
    thumb: "cat/cat-title.webp", alt: "고양이들이 나란히 앉아 있는 우리집 행복한 고양이 타이틀",
    summary: "아픈 고양이를 돌보고 치료한 뒤 새 가족을 찾아주는 모바일 게임입니다.",
    lead: "기획부터 픽셀 아트와 사운드, 스토어 출시까지 혼자 맡은 게임입니다. 먹이를 주고 치료한 시간이 한 마리의 입양으로 이어지도록 돌봄의 흐름을 설계했습니다.",
    parts: [
      { title: "한 마리의 고양이가 입양되기까지", text: "방에서 먹이와 호감도를 관리하고, 병원에서는 증상을 확인해 약을 고릅니다. 건강을 회복하면 메신저에서 조건에 맞는 가족을 찾아 입양을 진행할 수 있게 연결했습니다.", steps: ["돌보기", "검진·치료", "가족 찾기", "입양"], image: "cat/cat-adopt.webp", alt: "치료한 고양이에게 새 가족을 찾아주는 입양 화면", caption: "모바일 플레이 · 입양" },
      { title: "캐릭터의 픽셀부터 출시까지", text: "Aseprite에서 눈·코·입·몸을 레이어로 분리해 고양이의 외형을 만들고, GarageBand에서 사운드를 제작했습니다. 완성한 게임을 Google Play에 출시한 뒤 업데이트를 운영했습니다.", image: "cat/cat-aseprite.webp", alt: "Aseprite에서 픽셀 고양이의 외형을 편집하는 화면", caption: "Aseprite · 고양이 픽셀 아트 제작" }
    ]
  },
  {
    id: "order-options", color: "#c53733", group: "tools", title: "발주 자동화 시스템", type: "데스크톱 업무 자동화",
    role: "주문 자동화, 옵션 비교, 정산 대시보드 개발", stack: ["Electron", "Python", "SQLite"],
    cover: { lettering: "발주 자동화 시스템" },
    thumb: "automation/order_cover.webp", alt: "확보가와 판매처별 비교표가 나란히 놓인 업무용 모니터",
    summary: "다중 쇼핑몰 주문 수집과 매입 옵션 비교, 매출 정산까지 처리하는 데스크톱 앱입니다.",
    lead: "판매처마다 사이즈 표기와 할인 조건이 달라, 목록 가격만으로는 발주 가능한 상품을 고르기 어렵습니다. 엑셀의 요청 옵션과 판매 상세 페이지를 대조하는 데스크톱 앱을 만들었습니다.",
    ai: {
      tool: ["쇼핑몰마다 다르게 적힌 색상과 사이즈 표기 판독"],
      self: ["AI 판독 결과를 원문과 재고, 할인 규칙으로 재검증해 오발주 차단", "중복 발주 방지부터 자동 장바구니, 주문 출고, 매출 정산 흐름까지 설계"],
      impact: "AI 오판으로 인한 사고를 규칙 기반 재검증으로 막으면서, 수십 건의 반복 발주와 정산 대조 시간을 대폭 단축"
    },
    parts: [
      { title: "요청한 사이즈가 실제로 남아 있는지", text: "발주 엑셀을 행 단위로 읽어 품번·색상·사이즈를 확인합니다. 목록에서 찾은 후보는 상세 페이지에서 옵션과 재고를 다시 대조하고, 일치 근거가 모호한 항목은 사람이 확인할 수 있게 남깁니다.", steps: ["엑셀 행 읽기", "판매처 검색", "옵션·재고 확인", "후보 비교"], image: "automation/order-options.webp", alt: "예시 발주 데이터의 옵션별 비교 표", caption: "데스크톱 · 옵션 비교 예시" },
      { title: "결제 조건을 맞춰 매입가 비교", text: "요청 옵션이 맞는 후보에 배송비와 적용 가능한 할인을 반영해 매입 상한과 비교합니다. 첫 구매 전용 할인처럼 조건을 충족하지 않는 혜택은 계산에서 제외합니다.", steps: ["상품가", "배송비·적용 할인 반영", "매입 상한과 비교"] }
    ]
  }
];
