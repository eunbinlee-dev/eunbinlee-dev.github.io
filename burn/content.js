// Burn My Nest 상세 페이지 설정: 소개·플레이·전체 구성·핵심 구현 내용만 정의하고 동작은 공통 엔진(detail/page.js)이 담당
import { mountDetailPage } from "../detail/page.js?v=c2f92502682569cb";
import * as mapContent from "./map_content.js?v=c2f92502682569cb";
import { figures } from "./figures.js?v=c2f92502682569cb";

// 통합 플레이 영상: 무음 16:9 MP4와 첫 프레임 포스터 경로만 채우면 픽셀 전환·재생·처음으로 되감기가 그대로 동작
const PLAY_MEDIA = {
  video: null, // 예: "/assets/film/burn-play.mp4"
  poster: null // 예: "/assets/film/burn-play-poster.webp"
};

const GALLERY = ["/assets/film/title.webp", "/assets/film/c06-source.webp", "/assets/film/pour.webp"];

const CASUAL_PAD_BODY = "M-8.8,-10.2 H8.8 C14.8,-10.2 18.2,-6.0 18.5,1.0"
  + " C18.8,7.4 16.0,11.8 11.8,11.8 C9.1,11.8 7.3,9.1 6.0,6.9"
  + " Q4.9,5.3 3.0,5.3 H-3.0 Q-4.9,5.3 -6.0,6.9"
  + " C-7.3,9.1 -9.1,11.8 -11.8,11.8 C-16.0,11.8 -18.8,7.4 -18.5,1.0"
  + " C-18.2,-6.0 -14.8,-10.2 -8.8,-10.2 Z";

// 전체 구성 진입 단말: 유리판 위 세로형 3D 스마트폰(타이틀 아트 아이콘 · 우상단 미니 컨트롤러)
function phoneHubArt({ cx, cy }) {
  return `<g class="hub-phone" transform="translate(${cx.toFixed(1)} ${(cy - 3).toFixed(1)})">
    <rect class="phone-shadow" x="-26.5" y="-42.5" width="53" height="88" rx="12" filter="url(#map-phone-shadow)"/>
    <rect class="phone-depth" x="-26.5" y="-42.5" width="53" height="88" rx="12"/>
    <rect class="phone-side-btn" x="-28.2" y="-22" width="1.8" height="8" rx=".9"/>
    <rect class="phone-side-btn" x="-28.2" y="-11" width="1.8" height="8" rx=".9"/>
    <rect class="phone-side-btn" x="26.4" y="-17" width="1.8" height="11" rx=".9"/>
    <rect class="phone-frame hub-device" x="-26.5" y="-45" width="53" height="88" rx="12" fill="url(#dt-phone-body)"/>
    <rect class="phone-screen" x="-23.2" y="-41.6" width="46.4" height="81.2" rx="9" fill="url(#dt-phone-screen)"/>
    <g clip-path="url(#dt-phone-clip)">
      <polygon class="phone-glare" points="-2,-42 25,-42 25,2 -18,-42"/>
    </g>
    <rect class="phone-island" x="-8.5" y="-37.8" width="17" height="3.6" rx="1.8"/>
    <g class="phone-app" transform="translate(0 -1) scale(.92)">
      <rect class="phone-app-bg" x="-17" y="-17" width="34" height="34" rx="8" filter="url(#map-tile-shadow)"/>
      <image class="phone-app-img" href="/assets/film/title.webp" x="-17" y="-23" width="34" height="46" preserveAspectRatio="xMidYMid slice" clip-path="url(#dt-phone-app-clip)"/>
      <rect class="phone-app-rim" x="-17" y="-17" width="34" height="34" rx="8"/>
    </g>
    <g class="phone-pad-mini" transform="translate(13.5 -24.8) scale(.32)">
      <rect class="phone-pad-bumper" x="-13" y="-12.2" width="7.2" height="2.8" rx="1.4"/>
      <rect class="phone-pad-bumper" x="5.8" y="-12.2" width="7.2" height="2.8" rx="1.4"/>
      <path class="phone-pad-shell" d="${CASUAL_PAD_BODY}" fill="url(#dt-pad-grad)"/>
      <rect class="phone-pad-dpad" x="-13.6" y="-2.9" width="8.8" height="3.2" rx="1.6"/>
      <rect class="phone-pad-dpad" x="-10.8" y="-5.7" width="3.2" height="8.8" rx="1.6"/>
      <circle class="phone-pad-btn-o" cx="11.6" cy="-3.2" r="2.5"/>
      <circle class="phone-pad-btn-g" cx="6.8" cy="1.2" r="2.5"/>
    </g>
    <rect class="phone-home-bar" x="-9.5" y="34.8" width="19" height="1.8" rx=".9"/>
  </g>`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

// 표지: 밝은 스틸 판 위 세로 장면 3장
function paintCover(ctx, W, H, dpr, images) {
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#f4f7fa");
  bg.addColorStop(1, "#e4ecf2");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * .5, H * .45, 0, W * .5, H * .45, Math.max(W, H) * .62);
  glow.addColorStop(0, "rgba(255, 255, 255, .7)");
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const gap = Math.round(Math.min(W, H) * .05);
  let ph = H * .8, pw = ph * 9 / 16;
  const maxW = (W * .9 - gap * 2) / 3;
  if (pw > maxW) { pw = maxW; ph = pw * 16 / 9; }
  const total = pw * 3 + gap * 2;
  const x0 = (W - total) / 2, y0 = (H - ph) / 2;
  const radius = Math.max(6, pw * .07);
  images.forEach((img, i) => {
    const x = x0 + i * (pw + gap);
    ctx.save();
    ctx.shadowColor = "rgba(24, 38, 53, .16)";
    ctx.shadowBlur = 18 * dpr;
    ctx.shadowOffsetY = 7 * dpr;
    roundRect(ctx, x, y0, pw, ph, radius);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();
    ctx.save();
    roundRect(ctx, x, y0, pw, ph, radius);
    ctx.clip();
    if (img.complete && img.naturalWidth > 0) {
      const s = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
      const sw = pw / s, sh = ph / s;
      ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y0, pw, ph);
    } else {
      ctx.fillStyle = "#e9eef3";
      ctx.fillRect(x, y0, pw, ph);
    }
    ctx.restore();
    roundRect(ctx, x + .5 * dpr, y0 + .5 * dpr, pw - dpr, ph - dpr, radius);
    ctx.strokeStyle = "rgba(255, 255, 255, .85)";
    ctx.lineWidth = dpr;
    ctx.stroke();
  });
}

const chapters = [
  {
    id: "layout",
    title: "원본 좌표 기반 레이어 자동 배치",
    blocks: [
      {
        figure: figures.layout,
        duration: 1400,
        text: [
          "원화를 Unity 화면에서 눈대중으로 맞추면 해상도나 그림이 바뀔 때마다 위치를 다시 잡아야 하고, 터치 판정 영역도 함께 어긋납니다. 레이어마다 원본 그림 기준 영역 <code>SourceLayout</code>만 기록해 두면, 빌더가 화면 비율에 맞춰 자동으로 환산해 배치합니다.",
          "화면보다 세로로 긴 컷은 넘치는 높이를 자동으로 세로 스크롤 구간으로 전환합니다. 원화를 새로 교체해도 좌표 데이터만 갱신하면 되므로 장면 컨트롤러와 입력 판정 코드는 그대로 유지됩니다."
        ]
      }
    ]
  },
  {
    id: "boundary",
    title: "AI 원화 협업 경계와 검증 루프",
    blocks: [
      {
        figure: figures.boundary,
        duration: 1400,
        text: [
          "AI가 생성한 그림을 그대로 게임에 넣으면 움직여야 할 파츠가 배경과 붙어 있거나 손동작 판정 위치와 어긋나 수정 비용이 커집니다. 그래서 AI에는 장면 원화 후보 생성만 맡기고, 컷 선별·레이어 분리·좌표 조정·직접 플레이 검증은 수동으로 수행했습니다.",
          "플레이 검증에서 위치만 어긋나면 좌표만 즉시 고치고, 구도 자체가 손동작과 맞지 않을 때만 후보를 다시 생성했습니다. 확정된 결과는 장면 빌더 데이터에만 반영하므로 원화를 바꿔도 입력·연출 로직은 건드리지 않습니다."
        ]
      }
    ]
  },
  {
    id: "tools",
    title: "재현 가능한 장면 빌더와 챕터 디버거",
    blocks: [
      {
        figure: figures.tools,
        duration: 1450,
        text: [
          "연출 장면을 수동으로 조립하면 참조 누락이 실행 중에야 드러나고 같은 구성을 재현하기도 어렵습니다. 전용 장면 빌더가 레이어 배치부터 <code>SerializedObject</code> 참조 연결, 빌드 등록까지 한 번에 처리하고 재생 중 실행과 실패 빌드를 차단합니다.",
          "후반 챕터를 검증할 때마다 처음부터 플레이하지 않도록 에디터 디버거도 함께 구성했습니다. 재생 중 챕터를 고르면 요청을 <code>SessionState</code>에 남겨 멈춘 뒤, 편집 모드에서 해당 장면을 열어 바로 실행합니다."
        ]
      }
    ]
  },
  {
    id: "rotate",
    title: "회전 제스처 필터링과 입력·표시 각도 분리",
    blocks: [
      {
        figure: figures.rotate,
        duration: 1400,
        text: [
          "손가락 각도를 그대로 손잡이 회전에 쓰면 각도 경계를 넘거나 중심을 스칠 때 수백 도가 한 번에 튀어 연출이 망가집니다. <code>DeltaAngle</code>로 이전 프레임과의 변화량만 구하고 비정상적으로 큰 튐은 버린 뒤 시계 방향 입력만 남겼습니다.",
          "프레임당 회전 속도에 상한을 두고 실제 화면 표시는 <code>MoveTowards</code>로 부드럽게 뒤따라가게 분리했습니다. 입력과 표시가 모두 목표 회전에 도달해야 완료로 판정해 연출이 덜 돈 채 다음 장면으로 넘어가지 않습니다."
        ]
      }
    ]
  },
  {
    id: "drop",
    title: "드래그 레이캐스트 우회와 슬롯 점유 판정",
    blocks: [
      {
        figure: figures.drop,
        duration: 1400,
        text: [
          "상자를 드래그할 때 손끝에 붙은 상자 자체가 터치 레이캐스트를 가로채면, 놓는 순간 아래 슬롯을 인식하지 못합니다. 드래그 중에는 <code>blocksRaycasts</code>를 꺼 통과시켰다가 놓는 시점에 되살려 배치 판정으로 넘겼습니다.",
          "판정 시에는 상자에 지정된 칸이 비었는지와 겹침 비율이 기준을 넘는지 함께 검사해 슬롯에 고정합니다. 조건이 하나라도 어긋나면 원래 자리로 부드럽게 되돌아가며, 기준값은 인스펙터에서 바로 조정할 수 있습니다."
        ]
      }
    ]
  },
  {
    id: "progress",
    title: "단조 증가 체크포인트와 이어하기 복원",
    blocks: [
      {
        figure: figures.progress,
        duration: 1450,
        text: [
          "장면마다 저장 코드를 따로 두면 새 장면에서 저장을 빠뜨리기 쉽고, 앞 챕터를 다시 플레이할 때 최신 기록이 되돌아갑니다. 전역 추적기가 주기적으로 현재 챕터를 확인해 기존 기록보다 더 뒤일 때만 <code>PlayerPrefs</code>에 갱신했습니다.",
          "이어하기는 저장된 장면이 빌드 목록에 없으면 오류를 남기고 타이틀에 머물러 크래시를 막습니다. 여러 챕터를 묶은 장면이라면 대상 챕터 요청을 함께 넘겨 로드한 뒤, 장면이 요청을 읽는 즉시 비워 중간 챕터부터 복원합니다."
        ]
      }
    ]
  }
];

export function burnContent() {
  return {
    title: "Burn My Nest",
    icon: { src: "/assets/film/title.webp" },
    summary: [
      "기억을 맞추고 잔을 채우는 손동작으로 감정을 따라가는 세로형 터치 게임입니다.",
      "Unity 클라이언트와 장면 생성·챕터 디버깅 에디터 도구를 개발했습니다."
    ],
    facts: [
      ["기간", "2026.07\u00a0～\u00a02026.08"],
      ["구성", "기획 · 디자인 협업"],
      ["역할", "Unity 클라이언트 개발 전담"]
    ],
    stack: ["Unity 2D", "C#", "Unity Editor", "uGUI", "ScriptableObject", "WebGL"],
    cover: {
      images: GALLERY,
      alt: "Burn My Nest 타이틀과 장면 원화 3장",
      paint: paintCover
    },
    play: {
      video: PLAY_MEDIA.video,
      poster: PLAY_MEDIA.poster,
      alt: "Burn My Nest 통합 플레이 영상",
      placeholder: "통합 플레이 영상 준비 중"
    },
    map: {
      content: mapContent,
      label: "Burn My Nest 구성 지도",
      hubArt: phoneHubArt
    },
    nowrapTerms: ["없으면"],
    keepPairs: ["Unity 클라이언트", "세로형 터치", "챕터 디버깅", "에디터 도구를", "장면 빌더", "챕터 디버거", "모바일 터치"],
    chapters
  };
}

export function mount(view) {
  mountDetailPage(view, burnContent());
}
