// 가이드 화면 '업데이트 내역' 탭의 데이터.
// main push = 배포이므로, 버전을 올리는 배포마다 맨 앞에 항목을 하나 추가한다 (docs/CONVENTIONS.md 참고).
// 맨 앞 항목의 version이 바뀌면 사용자 브라우저에 '새 소식' 표시가 다시 뜬다 —
// 그래서 배포 버전과 반드시 같은 값으로 적는다.
//
// type: "new" 신규 · "improve" 개선 · "fix" 수정
// record: true 인 항목은 녹화 기능을 켠 사용자(설정 동기화 record)에게만 보인다 —
// 녹화는 기본 숨김 기능이라 일반 사용자에게 존재를 알리지 않기 위함

export const CHANGELOG = [
  {
    version: "1.10.1",
    date: "2026-11-30",
    items: [
      { type: "fix", text: "창이나 화면 크기가 바뀔 때 채팅 스크롤이 의도치 않게 고정되던 문제를 수정했습니다. 이제 직접 스크롤할 때만 고정되고, 고정한 상태는 레이아웃이 바뀌어도 유지됩니다." },
      { type: "improve", text: "최근 채팅으로 이동하는 버튼이 채팅을 가리지 않도록 반투명해졌습니다." },
      { type: "fix", text: "현재 시간 위치 변경(P)이 처음 한 번은 반응하지 않던 문제를 수정했습니다." },
    ],
  },
  {
    version: "1.10.0",
    date: "2026-11-29",
    items: [
      { type: "new", text: "가이드 화면에 업데이트 내역이 추가되었습니다. 새 업데이트가 있으면 버튼에 표시됩니다." },
      { type: "improve", text: "채널 목록 툴팁이 한 번에 하나만 열리고, 목록 밖으로 마우스가 나가면 닫힙니다." },
      { type: "improve", text: "설정 동기화 화면에 각 항목 설명 툴팁이 추가되었습니다." },
      { type: "improve", text: "리모컨 분리 단축키(L)가 추가되었고, 분리해도 컨트롤러 접기 상태가 유지됩니다." },
      { type: "improve", text: "녹화 단축키(O)가 추가되었습니다.", record: true },
      { type: "improve", text: "설정창에서 치지직 볼륨을 조절할 수 있습니다." },
      { type: "improve", text: "설정 동기화에 배치 채널 정보 갱신 주기(channelRefreshInterval) 항목이 추가되었습니다." },
      { type: "fix", text: "채널 정보가 갱신될 때마다 치지직·숲 채팅이 재연결되어 채팅이 누락되던 문제를 수정했습니다." },
      { type: "fix", text: "설정창에 스크롤이 생길 때 화면이 좌측으로 밀리던 문제를 수정했습니다." },
    ],
  },
  {
    version: "1.9.0",
    date: "2026-11-19",
    items: [
      { type: "new", text: "치지직 로그인 연동 확장으로 19세 방송을 시청할 수 있습니다. 설치 방법은 가이드의 '치지직 로그인 연동 확장'을 참고해 주세요." },
      { type: "improve", text: "채널 툴팁에 치지직 19세 방송 태그가 표시됩니다." },
    ],
  },
  {
    version: "1.7.0",
    date: "2026-08-07",
    items: [
      { type: "improve", text: "새로 배치한 치지직 방송이 마지막으로 조절한 볼륨·음소거 상태를 이어받습니다." },
      { type: "new", text: "1번 채널의 방송 제목·카테고리가 바뀌거나 채널이 교체되면 녹화 파일을 나눠 저장할 수 있습니다. (설정, 기본 꺼짐)", record: true },
      { type: "improve", text: "녹화 중 프리셋을 바꾸면 녹화 종료 여부를 먼저 확인합니다.", record: true },
      { type: "improve", text: "녹화 파일 이름에 방송 카테고리가 포함됩니다.", record: true },
    ],
  },
  {
    version: "1.5.0",
    date: "2026-07-17",
    items: [
      { type: "new", text: "설정 프리셋이 추가되었습니다. 채널 구성과 화면 설정을 여러 벌 저장해 두고 전환할 수 있습니다." },
      { type: "new", text: "설정창에서 치지직 플레이어의 딜레이를 조절할 수 있습니다." },
      { type: "improve", text: "치지직 플레이어 볼륨 조절바와 트위치 채팅 배지·후원 표시가 개선되었습니다." },
      { type: "improve", text: "트위치 방송의 종료 시간이 표시됩니다." },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-07-13",
    items: [
      { type: "new", text: "치지직 라이브를 페이지 임베드 없이 전용 플레이어로 직접 재생합니다. 더 가볍고, 실시간과의 지연이 약 3초로 짧아졌습니다." },
    ],
  },
  {
    version: "1.3.0",
    date: "2026-06-14",
    items: [
      { type: "new", text: "리모컨: 컨트롤러와 설정을 별도 창으로 분리해 사용할 수 있습니다." },
      { type: "new", text: "검색 플랫폼별 켜기/끄기 토글이 추가되었습니다." },
      { type: "new", text: "녹화 종료 기준(전체 채널 · 1번 채널 · 수동 종료)을 설정할 수 있습니다.", record: true },
    ],
  },
  {
    version: "1.2.0",
    date: "2026-06-06",
    items: [
      { type: "new", text: "트위치(Twitch) 플랫폼이 추가되었습니다. 채널 검색과 채팅 표시를 지원합니다." },
      { type: "fix", text: "숲(SOOP) 방송 화질이 낮게 재생되던 문제를 수정했습니다." },
    ],
  },
  {
    version: "1.1.0",
    date: "2026-05-14",
    items: [
      { type: "improve", text: "채팅 연결이 끊기면 자동으로 다시 연결합니다." },
      { type: "improve", text: "채널 툴팁에 라이브 썸네일이 표시됩니다." },
      { type: "improve", text: "후원 채팅 이모지와 숲(SOOP) 이모티콘이 채팅에 표시됩니다." },
      { type: "improve", text: "설정 동기화에서 유튜브 채널을 핸들(@이름)로도 추가할 수 있습니다." },
    ],
  },
];

export const LATEST_CHANGELOG_VERSION = CHANGELOG[0]?.version ?? null;
