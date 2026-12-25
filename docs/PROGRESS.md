# 진행 상태 원장 (PROGRESS)

> **모든 세션은 이 파일을 읽는 것으로 시작하고, 이 파일을 갱신하는 것으로 끝난다.**

## 현재 상태 (2026-12-26)

- **버전:** v1.11.1 — 배치 기억이 켜진 상태의 직접 배치·내림 반영, 오프라인 기억 채널 복귀 대기 전환
- **진행:** 배치 기억 동작 변경 2건 — main 커밋·v1.11.1 버전 업·push(배포)
- **검증 상태:** verify.sh 초록 · v1.11.1: 직접 배치·내림·오프라인 배치·복귀 대기 클릭·최대 수 거부는 프로덕션 빌드(`next build`+`next start`)로 브라우저 확인, **상태 기준 오프라인 내림(`applyPinned`)은 브라우저 미확인** · **dev 서버 고장**: `npm run dev`가 브라우저 접속 시 `@dnd-kit/core` 등 module-not-found를 쏟아내며 메모리가 수 GB로 불어 멈춤(원인 미규명, 패키지는 정상 설치) · 이하 v1.11.0 기준 — 배치 기억·자동 녹화 시작 기준은 dev 서버에서 실제 방송 중인 치지직 채널로 브라우저 확인(오프라인 전환은 상태 응답을 바꿔 흉내, 녹화 시작은 `getDisplayMedia` 호출 횟수로만 측정) · **미확인(이번 세션분)**: 실제 녹화 종료·재시작과 파일 저장, 페이지 로드 시 1번이 이미 라이브일 때의 자동 녹화, 화면(ViewArea) 드래그로 자리 바꿀 때의 기억 순서 갱신, 컨트롤러 접힘·밝은 테마에서의 테두리 모양, 설정 JSON 저장으로 꺼지는 경우, 배포본 동작 · **이전 세션까지의 상태**: 채팅 훅 가드 제거(치지직·숲·트위치·유튜브)를 포함해 사용자가 브라우저 확인 후 병합 지시 · 캔버스 크기 변경 애니메이션(0.5s) 중 채팅 하단 유지(보정 타이머 제거분)와 최근 채팅 버튼 반투명 모습도 사용자 브라우저 확인 완료 · **미확인(이전 세션분)**: 업데이트 내역 탭의 태그·본문 수직 정렬과 새 소식 점 표시/해제 흐름, v1.9.0 reviewer 반영 후 빌드의 19세 재생·실패 시 재생 유지, 19 태그, 배포본에서의 확장 동작, 매뉴얼 확장 섹션·다운로드 버튼, 19세 채널 채팅 연결, v1.8.5 WS 재연결, v1.8.4 단축키
- **다음 작업:** 작업 큐의 버그 후보·실측 필요 후보·`HLS_RETRY_DELAY` 검토 · 이전 세션 미확인 항목 브라우저 확인 (정리 2차까지는 push 완료, 낡은 주석 정리 커밋은 push 전)
- **차단 요소:** 없음

## 결정 기록 (Decision Log)

| 날짜 | 결정 | 근거 |
|------|------|------|
| 2026-08-02 | 하네스 구성을 pms_mcp_v2에서 이식 (지시문 영어 · 기록물 한국어 관례 포함) | 학습 샌드박스에서 검증된 구성 — LLM 지시문은 영어가 더 안정적, 기록물은 사람이 읽는 문서 |
| 2026-08-02 | verify는 lint + production build 2단계 (--quick은 lint만) | 테스트 스위트가 없어 기계 검증 가능한 것이 이 둘뿐. 런타임 동작은 브라우저 수동 확인이 유일한 수단임을 CLAUDE.md에 명시 |
| 2026-08-02 | eslint `no-unused-vars` · `react-hooks/rules-of-hooks`를 임시 warn 강등 | 기존 부채(미사용 변수 ~35건 · 훅 조기 반환 23건) 때문에 error 유지 시 verify가 도입 첫날부터 빨간불 — 부채 상환 후 error 복원 (큐 등록) |
| 2026-08-02 | eslint 설정에서 Vite용 react-refresh 플러그인 제거, node 전역 추가 | 플러그인 미설치로 eslint 자체가 실행 불가였음. Vite 잔재로 Next.js와 무관 · route.js와 process.env 때문에 node 전역 필요 |
| 2026-08-02 | ralph(자율 루프)는 도입하지 않음 | 선제 부품 금지 원칙 — 큐가 쌓이고 반복 고통이 생기면 그때 추가 |
| 2026-09-11 | 녹화 엔진을 MediaRecorder로 복귀. WebCodecs 엔진은 히스토리·`fix/record-clock-drift` 브랜치(56fa468)에 보존 | 인덱스·무손실 분할·싱크 실측을 다 얻었지만 장시간 실사용에서 끊김이 재발(원인 미규명) — 매일 쓰는 무인 녹화라 안정성이 우선. 재도전 시 미지수는 장시간 끊김 원인 하나(계측 로그 브랜치에 존치) |
| 2026-11-19 | 치지직 19세 시청은 동반 브라우저 확장으로 해결 (쿠키 붙여넣기·로컬 서버 방식 기각) | `NID_AUT`/`NID_SES`는 치지직 전용이 아닌 네이버 계정 전체 세션 — 공개 배포 앱이 받아 저장하면 피싱과 같은 패턴이고 Vercel 경유 시 IP 보안에도 걸릴 수 있음. 확장은 쿠키를 읽지 않고 로그인 세션으로 조회만 대행. 공식 Open API(OAuth)는 재생 URL을 주지 않아 해당 없음. 실측: 비로그인 응답은 `livePlaybackJson`·`chatChannelId`가 null, 재생 URL은 토큰 내장이라 쿠키 불필요, 채팅 토큰은 비로그인 발급 가능 |
| 2026-11-19 | 확장 경유 조회는 `adult && !livePlaybackJson`일 때만 | 일반 방송과 확장 미설치 환경의 동작을 기존과 완전히 동일하게 유지 — 확장은 선택 설치라 장애 범위를 19세 채널로 한정 |
| 2026-11-29 | 업데이트 내역 읽음 표시는 쿠키 대신 localStorage(`changelogSeenVersion`, 마지막으로 본 최신 버전) | 쿠키는 매 요청마다 서버로 전송되는데 서버가 쓸 일이 없는 값. 기존 설정도 전부 localStorage. 설정 동기화 대상 아님(ALL_SETTINGS 명시 목록이라 자동 제외) |
| 2026-11-29 | 업데이트 내역은 `src/data/changelog.js`에 두고 버전 업 배포마다 맨 앞에 항목 추가 (CONVENTIONS › 버전, wrap-up 5단계) | push = 배포라 배포 단위가 곧 사용자가 보는 변경 단위. 맨 앞 version이 바뀌면 점이 다시 뜨므로 package.json 버전과 일치 필수. 녹화 항목은 `record: true`로 녹화 사용자에게만 노출(기본 숨김 기능) |
| 2026-11-30 | 채팅 스크롤 고정은 scroll 이벤트의 위치가 아니라 직전 사용자 입력(휠·터치·키, 500ms 이내) 유무로 판정. 레이아웃이 바뀌어도 고정 상태는 유지 | scroll 이벤트만으로는 사용자 스크롤과 리사이즈·리플로우가 일으킨 스크롤을 구분할 수 없어, 그동안 layoutKey 보정 타이머·layoutChangingRef·autoScrollingRef 같은 가드를 증상마다 덧대 왔음. 원인을 입력 기준으로 끊으니 가드가 전부 불필요해짐. 500ms는 휠 입력 뒤 이어지는 브라우저 부드러운 스크롤 여유. 스크롤바는 숨김이라 드래그 경로 없음 |
| 2026-12-22 | 현재 배치 기억은 배치 순서대로의 채널 키 배열(`pinnedPlacementAtom`, 빈 배열 = 꺼짐)로 두고 설정 동기화·프리셋 대상에서 제외. 복구는 이벤트가 아니라 상태(기억됨·라이브·미배치·로딩 아님)로 판정 | 채널 목록에 묶인 값이라 다른 프리셋·기기로 옮기면 의미가 없음. 상태 기준이면 새로고침 뒤에도, 갱신을 한 번 놓쳐도 복구됨. 숨겨진 기억 채널은 배치 채널과 같은 주기로 갱신(미배치 10분 주기로는 복귀가 늦음) |
| 2026-12-22 | 배치 기억이 꺼지는 조작은 새 배치·배치 채널을 목록으로 내림·자동 숨김 끔·비율 변경으로 최대 배치 수 초과·프리셋 전환/설정 가져오기뿐. 순서 변경은 기억 순서만 갱신, 채널 추가는 유지, 채널 삭제는 해당 키만 제거. 꺼짐 알림은 스낵바 없이 컨트롤러 테두리(배치 = 실선, 복귀 대기 = 점선 묶음)로 표시 | 사용자 결정 — 기억 대상 집합이 바뀌는 조작만 끄면 충분하고, 테두리가 눈에 보이므로 별도 알림이 필요 없음. 복귀 대기를 배치 묶음 안의 빈 자리로 그리는 안은 실제 레이아웃(배치 수 기준)과 어긋나 기각 |
| 2026-12-25 | 배치 기억이 켜진 상태의 직접 배치·내림은 기능을 끄지 않고 기억 대상에 반영(위 12-22 결정 중 "새 배치·목록으로 내림 = 꺼짐"을 대체). 내림 = 기억에서 제거(마지막 채널이면 빈 배열이라 꺼짐), 방송 중 채널 배치 = 배치 + 기억 맨 뒤 추가, 방송 중이 아닌(`isLive !== true`) 채널 배치 = 배치 없이 기억에만 추가(복귀 대기), 복귀 대기 클릭 = 기억에서 제거. 최대 배치 수는 배치 수가 아니라 기억한 수(배치 + 복귀 대기)로 막음 | 사용자 결정. 내린 채널을 기억에 두면 곧바로 재배치됨. 복귀 대기도 돌아오면 자리를 차지함. 켜짐 여부를 별도 값으로 분리하지 않아 저장 형태 유지. 한계(의도적 유지): 켜진 동안에는 오프라인 채널을 화면에 띄울 수 없음 |
| 2026-12-26 | 기억된 채널이 오프라인으로 확인되면 복귀 대기로 내리는 것도 상태 기준으로 판정(`applyPinned` = 내림 + 복귀, 기억됨·배치됨·`isLive === false`·로딩 아님·`lastRefreshed` 있음) | 사용자 결정. 자동 숨김은 전환 기준이라 켤 때 이미 오프라인이던 채널과 앱을 닫은 사이 방송이 끝난 채널이 화면에 남았음 — 복귀 판정과 대칭인 규칙 하나로 켤 때·새로고침·직접 배치를 모두 덮음. `lastRefreshed` 조건은 초기 조회 실패 채널(초기값 `isLive: false`)을 오프라인으로 오판하지 않기 위함 |
| 2026-12-22 | 자동 녹화 시작은 1번 자리의 상태가 아니라 1번에 있는 채널 자체의 오프라인→라이브 전환으로 판정 (숨겨진 기억 채널은 "라이브 아님"으로 기록해 복귀 순간을 전환으로 침) | 사용자는 메인(1번) 방송이 끝나면 녹화가 끝나길 원해 종료 기준은 그대로 둠. 자리 기준이면 방송 중인 채널이 1번으로 옮겨 오는 것만으로 녹화가 시작됨 — 배치 기억과 무관하게 채널 기준이 맞다고 합의. 미결: 기억한 첫 채널만 시작시키는 엄격 규칙, 페이지 로드 시 1번이 이미 라이브일 때 시작 유지 여부(둘 다 기존 동작 유지) |

## 작업 큐

> 계획이 합의된, 커밋 단위로 잘게 쪼갠 작업만 넣는다. 작업 중 발견한 후속 일감은
> `- [ ]`로 추가만 한다 — 몰래 실행 금지(scope creep 차단).

- [x] 녹화 중 프리셋 변경 확인 다이얼로그: `PresetSelector`에서 `isRecordingAtom`이 켜져 있으면 확인 다이얼로그를 띄우고, 확인 시 `setIsRecording(false)`를 명시적으로 호출 후 전환 (종료 기준 "manual"에서도 동작이 일관되도록). 완료 2026-08-06 — main 커밋 7af7660, verify 초록, reviewer APPROVE, 브라우저 확인 완료(2026-08-07, 정상)
- [x] 치지직 HLS 볼륨 통합: 마지막 사용자 설정 `{volume, muted}`를 `atomWithStorage`로 보존, 새 플레이어 배치 시 초기값으로 상속(배치 후엔 독립). 저장은 사용자 조작 핸들러(뮤트 버튼·슬라이더)에서만. 저장 상태가 뮤트면 `needsUnmute` 건너뜀. 완료 2026-08-06 — 커밋 6ac970b, verify 초록, reviewer APPROVE, 브라우저 확인 완료(2026-08-07, 정상) → main 병합(67fd624)
- [x] 1번 채널 방제/카테고리 변경 시 녹화 분할(설정 토글, 기본 꺼짐): 1차 구현(recorder 정지 → 새 파일 열기, 03a6972+083e0b7)은 브라우저 테스트에서 분할 시 녹화 전체 종료 — 저장 대화상자로 시작한 녹화(폴더 미지정)는 회전 파일을 열 수 없어 설계상 전체 종료로 빠지는 구조였음. 준비-후-교체 방식으로 재설계(4b1b90f): 새 파일·새 recorder를 먼저 준비해 교체 후 이전 것 정지 — 실패 시 분할만 건너뛰고 기존 녹화 유지(스낵바 알림), 프레임 공백 없음. 세그먼트별 writable/chunks 클로저 바인딩. 파일명에 라이브 카테고리 추가 포함. verify 초록. **브랜치 `feat/record-split-on-change` 브라우저 재확인 후 병합 대기**
- [x] `ChzzkHlsPlayer.jsx`의 렌더 중 ref 미러 패턴 3곳(latestUrlRef·targetLatencyRef·storedVolumeRef)을 `useEffect` 미러로 정리 (reviewer 지적 — react-compiler 환경에서 Rules of React 위반. 기존 관행이라 볼륨 커밋에서는 미수정, 파일 단위로 일괄 정리). 완료 2026-08-07 — 같은 패턴 1곳(onErrorRef) 추가 발견해 4곳 일괄 정리, 커밋 b836600, verify 초록, reviewer APPROVE(stale 읽기 경로 전수 추적 — 없음), 브라우저 확인 완료(재생·볼륨 상속·딜레이 설정 정상) → main 병합
- [x] `SettingsArea.jsx`의 setState updater 내부 `localStorage.setItem` 패턴 정리 (reviewer 지적 — 비순수 updater, StrictMode 이중 실행·react-compiler 가정 위반. 기존 핸들러 전반의 관행이라 파일 단위로 일괄 정리). 완료 2026-08-07 — 해당 키 전부 atomWithStorage라 수동 setItem 15곳은 중복으로 판명, 이동 아닌 삭제(updater 5곳 순수화·죽은 validateBoolean 게이트 제거·폴더 해제는 RESET). 커밋 41bbb17, verify 초록, reviewer APPROVE, 브라우저 확인 완료(토글·알림음·폴더·셀렉트·JSON 패널 정상) → main 병합
- [ ] 녹화 파일명 초 단위 충돌 가드 (reviewer 지적 MINOR — teardown 선행으로 저장 완료 전 재녹화가 가능해져, 같은 초에 같은 1번 채널 조합이면 파일명이 겹쳐 완성본을 덮어쓸 수 있음. `getDisplayMedia` 픽커 시간 때문에 실사용상 희박 — 이 영역 다시 만질 때 유니크 가드 추가. 2026-09-06 WebCodecs 전환은 이 영역 전면 재작성이었으나 4시간 검증을 마친 빌드를 흔들지 않으려 의도적 보류)
- [x] `ControlButtonGroup.jsx`의 같은 패턴 정리 (SettingsArea 정리 시 reviewer 지적 — updater 내부 `validateBoolean`+수동 `setItem` 4곳: controllerExpanded·pointerEventsEnabled·showCurrentTime·themeMode. 전부 atomWithStorage라 수동 setItem은 중복, 삭제로 정리. showCurrentTime·pointerEventsEnabled는 SettingsArea와 양쪽 토글 키라 현재 비대칭 상태). 완료 2026-08-09 — 같은 패턴 1곳(chatFontSizeAdjustment 수동 setItem) 추가 발견해 5곳 일괄 정리, 죽은 validate 게이트 제거(handleChangeTheme 통째 제거 포함). 커밋 700f964+8cd89d7, verify 초록, reviewer APPROVE(5개 키 동기 atomWithStorage·stale 읽기 경로 없음 확인), 브라우저 확인 완료(단축키 토글 5종·새로고침 유지 정상) → main 병합, v1.7.3
- [ ] `ControlButtonGroup.jsx` `applyLiveStatusUpdate`의 `setChannels` updater 내부 `"channels"` setItem 정리 (패턴 정리 ③에서 발견 — `channelsAtom`은 plain atom이고 저장 형태가 `{zoneId}` 프로젝션이라 중복 아님·삭제 불가, updater 밖으로 이동 필요. 같은 값 재기록이라 실해 없음, 이 영역 다시 만질 때 처리)
- [x] 훅 조기 반환 리팩터링: `if (!x) return null`이 훅 호출보다 앞에 있는 패턴 제거 (대상 5개 파일: `ChannelListChannelInfo.jsx` · `LiveCategory.jsx` · `LiveTags.jsx` · `DraggableChat.jsx` · `DraggableView.jsx`). eslint `react-hooks/rules-of-hooks` error 복원 포함. 완료 2026-08-06 — verify 초록, 5개 컴포넌트 브라우저 확인 완료(이상 없음)
- [x] 미사용 변수 정리 (34건): 데드코드는 삭제, 의도적 보존(레이아웃 정의 등)은 `_` 프리픽스. eslint `no-unused-vars` error 복원 포함. 완료 2026-08-06 — verify 초록, reviewer APPROVE, 브라우저 확인 완료(채팅 재연결·컨트롤러 버튼·화면 로드 이상 없음)
- [x] 치지직 동반 확장 배포·안내: `chzzk-extension/`을 zip으로 `public/downloads`에 제공(버전은 manifest 기준, `scripts/zip-chzzk-extension.sh`로 생성)하고 매뉴얼에 설치 방법 섹션 추가, "광고 및 성인 콘텐츠" 문구 갱신. 완료 2026-11-19 — verify 초록, 매뉴얼 화면·다운로드 버튼은 브라우저 미확인. **확장을 고치면 manifest 버전 업 + zip 재생성 필수**(매뉴얼 다운로드 링크가 manifest 버전으로 파일명을 만든다)
- [ ] 채널 갱신 중 토큰 발급만 실패(`accessToken`/`ftk` null)하면 채팅 소켓이 닫히는데 상태는 "connected"로 남는 문제 (v1.8.5 채팅 누락 수정 중 발견 — 기존 동작, 드묾. 누락 수정과 분리해 보류)
- [ ] 새 소식 점을 컨트롤러 쪽에도 표시할지 검토 (업데이트 내역 작업에서 남은 한계 — 가이드 화면은 배치 채널이 0개일 때만 보여, 채널을 늘 띄워 두는 사용자는 점을 볼 일이 거의 없음. 사용자 결정 대기)
- [x] 채널 목록 밖으로 마우스가 나갔는데 툴팁이 남는 경우 정리 (2026-11-29 단일 툴팁 작업에서 남은 한계 — 다른 툴팁이 열릴 때만 이전 것이 닫혔음). 완료 2026-11-29 — `ChannelList` 루트 mouseleave에서 `openChannelTooltipKeyAtom`을 null로, 커밋 bf5d3f6, verify 초록, 브라우저 확인 완료(사용자) → v1.9.2
- [x] `"use client"` 누락 11개 파일 명시 (컨벤션 전수 검토 2026-08-06에서 발견): 컴포넌트 8(ControllerArea · ManualArea · ChannelListChannelInfo · LiveCategory · LiveTags · UserCount · ChatRow · RatioSelector) + 훅 3(useLayoutManager · usePopupWindow · useScreenRecorder). 완료 2026-08-06 — verify 초록, 브라우저 화면 로드 확인 완료
- [x] 상대경로 import 9건 `@/` 별칭 전환: useSoopChat(2) · SettingsArea(1) · ChatView(5) · PresetSelector(1). 완료 2026-08-06 — verify 초록
- [x] 숲 이모티콘 조회를 `api/live.js` + `soop_live_client` 경유로 이전 (useSoopEmoticons.js의 플랫폼 REST 직접 fetch — 불변식 1 위반). 완료 2026-08-06 — verify 초록, 브라우저에서 이모티콘 렌더 확인 완료
- [x] 유튜브 채널 route fail-soft 적용: `channel/[id]/route.js`의 404/500을 빈 데이터 200으로. 소비측(live.js)은 `!data.channel`이면 throw라 동작 동일 확인. 완료 2026-08-06 — verify 초록, 브라우저에서 없는 채널 검색 확인 완료
- [x] `server-version/route.js`의 HTTP 메서드 외 `export const REQUIRED_SERVER_VERSION` 제거 (route 파일은 허용된 export만 — 컨벤션 검토에서 발견한 경미 항목). 완료 2026-08-06 — verify 초록, dev 서버 엔드포인트 응답 동일 확인
- [x] 불필요 코드 정리 2차 — 자잘한 죽은 코드 (2026-11-30 전체 점검에서 발견, 정적 분석만 함·미검증. 해당 파일을 만질 때 함께 처리): 유튜브 `convertChat`의 서버가 보내지 않는 형식 분기(`author.badges`·`message.runs`·문자열 메시지 등) · `updatePreferences`/`validateLayout`의 문자열 파싱 분기와 도달 불가 게이트 · `Promise.allSettled`/내부 try-catch 바깥의 도달 불가 `catch`(SearchChannel `handleSearch`, ControlButtonGroup 갱신 3곳) · `ChzzkHlsPlayer` 워치독의 화질 재적용(`preserveManualLevelOnError`가 이미 방지, hls.js 1.6.16 기준) · `SettingsArea` `validateThemeMode` 게이트 · 미사용 팔레트 키(`pointColors` 등)·`soopConstants`의 `mobile` 필드 · `display: "none"` 매뉴얼 문구 2개 · `^[A-Z_]` 무시 패턴에 가려진 미사용 import(`React` 3곳, `LiveTags`, `Typography`, `PLATFORM_COLORS`, `CHAT_RENDER_INTERVAL`) · `LayoutToggleGroup`의 항상 참인 `settingsMode` · 유튜브 훅의 1회 호출 `connect()` 래퍼 · 트위치 `isCapRequestEnabled` · 채팅 객체의 미사용 `time`/`userId`(숲 제외) · 과다 조회 API 필드 **완료 2026-11-30** — 브랜치 `chore/dead-code-2` 커밋 7622762·44b808a·95018b1, verify 초록, 브라우저 확인 완료(사용자) → main ff 병합. 제거: 미사용 팔레트 키, 유튜브 훅 `connect()` 래퍼, 미사용 import 6건, `validateThemeMode` 게이트, `settingsMode`, ControlButtonGroup 도달 불가 catch 3곳, `validateLayout` 문자열 분기, `display: none` 문구 2개(치지직 150 하드코딩은 `CHAT_RENDER_INTERVAL` 사용으로). **의도적으로 남김**: 유튜브 `convertChat`의 다른 형식 분기(생산자가 사용자가 내려받은 로컬 서버라 앱과 버전이 따로 감 — 과거 서버 빌드에 `runs` 형식 흔적이 있어 구버전 서버 호환용으로 유지) · `ChzzkHlsPlayer` 워치독 화질 재적용(hls.js 내부 동작에 기대는 판단이라 라이브러리 업그레이드 시 조용히 깨질 수 있음) · `updatePreferences`의 방어 분기와 SearchChannel `handleSearch` 바깥 catch(설정 가져오기·검색 본문 전체를 감싸는 안전망, 도달 불가를 증명하지 못함) · `soopConstants`의 `mobile`/`pc_alternate_img`와 트위치 파서 `isCapRequestEnabled`(외부 원본 표·샘플 그대로 둬야 갱신이 쉬움) · 채팅 객체 `time`/`userId`(플랫폼 간 형태 통일, 숲은 실제 사용) · 과다 조회 API 필드(네트워크 계약 변경 대비 이득이 미미)
- [x] 낡은 주석 정리 (2026-11-30 점검): 프리셋 "1~4번"(실제 5개, `setting.js`·`settingPresets.js`) · "60초 폴링" 전제(`ChzzkHlsPlayer`·`DraggableView` — 지금은 `channelRefreshIntervalAtom`, `HLS_RETRY_DELAY` 근거도 함께 재검토) · 별풍선 "고정 색상"(`BalloonChatRow`, 실제 금액별 7단계) · `usePopupWindow` "단 한 번 보정" · 채팅 훅 status 주석에 "offline" 누락 · 매뉴얼의 "컨트롤러의 비율 버튼" 문구(비율 선택은 설정창에만 있음) **완료 2026-11-30** — main 커밋 2건(가이드 문구는 `update:`, 주석은 `chore:`), verify 초록. 주석만 바뀌어 런타임 영향 없음, 가이드 문구 2줄은 브라우저 미확인. `HLS_RETRY_DELAY`는 값은 그대로 두고 주석만 사실대로 고침 — 갱신 주기를 60초보다 길게 설정하면 이전 URL로 재시도할 수 있다는 한계는 아래 항목으로 분리
- [ ] `DraggableView`의 `HLS_RETRY_DELAY`(60초 고정)를 채널 갱신 주기 설정(`channelRefreshIntervalAtom`, 10~600초)에 맞출지 검토 (2026-11-30 주석 정리에서 분리 — 주기를 60초보다 길게 잡으면 새 서명 URL이 오기 전에 HLS를 재시도함. 동작 변경이라 사용자 결정 필요)
- [ ] 점검 중 발견한 버그 후보 (2026-11-30, 미검증): `SearchChannel` 결과 초기화 객체에 `twitch` 키 누락 · `ChannelStatus`가 `TagWrap`에 함수형 `color`를 넘겨 border 선언이 무효일 가능성 · `fontWeight: "bord"` 오타(`SearchChannelInfo`·`ViewAreaChannelInfo`) · `DropZone` 글자 크기를 `.canvas`가 아닌 바깥 fit 컨테이너 기준으로 계산 · `useLayoutManager.selectRatio`가 zoneId 저장만을 위해 채널별 네트워크 검증을 거쳐 실패 시 저장 누락 · `setChannels` updater 내부 localStorage 쓰기(`ChannelList` 3곳·`SearchChannel` 1곳 — 위 `applyLiveStatusUpdate` 항목과 같은 계열)
- [ ] 브라우저 실측이 있어야 판단 가능한 중복 후보 (2026-11-30, 손대지 않음): `<video autoPlay>`(코드가 이미 `play()` 호출) · 팝업 창 `pagehide`+`beforeunload` 이중 등록(녹화 중 이탈 취소 시 팝업만 닫힐 가능성) · 숲 접속 100ms 지연 · 트위치 `CAP REQ`의 membership·commands · 치지직·숲·트위치 `onmessage`의 self-healing 상태 복구 · `PresetSelector`의 `applySnapshot`+`applySettingsSnapshot` 이중 적용 · `getChzzkLiveStatus2` 폴백

## 세션 로그

### 형식 (복사해서 사용)

```
### YYYY-MM-DD — <작업 요약>
- 완료: <한 것 + 검증 결과>
- 미해결: <다음 세션으로 넘기는 것>
- 다음 작업: <구체적으로>
```

### 2026-12-26 — 배치 기억 동작 변경 (v1.11.1)
- 완료: ① 켜진 상태의 직접 배치·내림을 끄지 않고 기억에 반영(`ChannelList.handleToggle`) — 내림 = 기억에서 제거, 방송 중 배치 = 기억 맨 뒤 추가, 방송 중 아님 = 복귀 대기, 복귀 대기 클릭 = 기억에서 제거, 최대 수는 기억한 수 기준 ② 기억된 채널이 오프라인으로 확인되면 상태 기준으로 복귀 대기로 내림(`pinnedPlacement.js`의 `applyPinned`). verify 초록. ①은 프로덕션 빌드로 브라우저 확인, ②는 미확인
- 미해결: ②의 브라우저 확인(켤 때·새로고침 시 오프라인 채널이 대기로 내려가는지, 초기 조회 실패 채널이 내려가지 않는지) · 새로 대기에 넣은 채널의 실제 방송 시작 복귀 · 마지막 채널을 내렸을 때 꺼짐 · dev 서버 고장 원인 · 확인 중 localhost:3000을 열자 자동 녹화가 시작돼 약 1분 30초 분량 파일이 녹화 폴더에 생김(기존 동작 — 페이지 로드 시 1번이 이미 라이브일 때의 자동 녹화, 미결 결정)
- 다음 작업: 배포본에서 ② 확인 · dev 서버 고장 원인 조사

### 2026-12-22 — 현재 배치 기억, 자동 녹화 시작 기준 변경, 하위 설정 표시 애니메이션 (v1.11.0)
- 완료: ① **현재 배치 기억**(3b2d8c1) — 설정창 '오프라인 자동 숨김' 아래 하위 설정. 켜는 순간의 배치 순서를 `pinnedPlacementAtom`에 기억하고, 자동 숨김으로 내려간 채널이 다시 라이브가 되면 기억 순서대로 재배치(`src/utils/pinnedPlacement.js`의 순수 함수 `syncPinnedOrder`·`restorePinned`, `ControlButtonGroup`의 effect 하나). 컨트롤러에 배치 채널 실선 테두리, 복귀 대기 채널은 구분선 아래 스크롤되지 않는 점선 묶음. 꺼지는 조건은 결정 기록 참고 ② **자동 녹화 시작 기준** — `prevZone1LiveRef`(자리 기준)를 채널별 `prevLiveByKeyRef`로 교체 ③ **하위 설정 표시 애니메이션** — `SettingReveal`(Collapse + Fade 250ms, 불투명해지는 시점을 슬라이드 종료와 맞추되 앞 구간은 투명하게 유지하는 ease-in)을 현재 시간 위치·현재 배치 기억·알림음 크기 행에 적용. verify 초록. 브라우저 확인: 상태 응답을 바꾼 가짜 전환 1회 + 실제 방송 중인 치지직 채널 1회(숨김·자동 갱신 복구·영상/채팅 재연결·새로고침 유지·꺼지는 조건 5종·녹화 시작 시도 횟수)
- 미해결: 현재 상태의 '미확인(이번 세션분)' 목록. 가이드(ManualArea)에 배치 기억 설명 없음. 미결 결정 2건(결정 기록 참고). `selectRatio`로 채널이 밀려날 때 localStorage `channels` 저장이 화면보다 늦는 것 확인(기존 동작, 작업 큐 버그 후보의 `selectRatio` 항목과 같은 계열)
- 다음 작업: 배포본에서 실제 방송 종료·복귀와 실제 녹화로 확인 · 가이드 문구 추가 여부 결정

### 2026-11-30 — 채팅 스크롤 고정 오동작 수정, 전체 불필요 코드 점검·정리 1차 (v1.10.1)
- 완료: ① **채팅 스크롤 고정**(6600bfe) — 창·캔버스 크기 변경 시 의도치 않게 고정되던 원인은 `ChatView.handleScroll`이 scroll 이벤트의 출처를 구분하지 않은 것. 휠·터치·키 입력 500ms 이내의 스크롤만 고정으로 판정하고, 그 외에 바닥에서 밀려나면 바닥으로 되돌림. 이로써 불필요해진 `layoutKey` effect(600ms 보정 타이머)·`layoutChangingRef`·`autoScrollingRef`와 `DraggableChat`의 `layoutKey` 계산 제거. 고정 상태는 레이아웃 변경에도 유지(이전엔 강제 해제) ② 최근 채팅 버튼 반투명(3930a17, opacity 0.6·hover 1) ③ **전체 불필요 코드 점검** — 영역별 서브에이전트 3개로 정적 분석 후 주요 항목만 직접 재확인해 정리: 검색 플랫폼 선택의 중복 저장 4곳(0587565), 미사용 유튜브 SSE 채팅 라우트+`youtube_chat_client`+의존성 `youtube-chat`·`soop-extension`·`youtube-sr`(1433432), 호출처 없는 함수·atom 7개(7df1182), 채팅 훅 3개의 `isUnloadingRef`·`isRefreshingRef`(8792e52 — `onclose`의 `isCurrent` 검사가 이미 대체. 재연결 소켓이 열리기 전 실패 시 error 대신 disconnected로 끝나는 차이 있음), 유튜브 훅 재연결 잔재(122a783) ④ 점검 중 발견한 버그 2건 — 현재 시간 위치 첫 토글 무반응(a9c1880, 읽기/쓰기 기본값 불일치), `CurrentTime` 인터벌 누수(779fd09). 채팅 훅 2건은 브랜치 `refactor/chat-hook-guards`에서 작업, 사용자 브라우저 확인 후 main ff 병합. 각 커밋 verify 초록, reviewer는 돌리지 않음. v1.10.1(패치) 버전 업·changelog 추가·push
- 미해결: 이번 세션 변경분은 전부 사용자 브라우저 확인 완료(캔버스 크기 변경 애니메이션 중 채팅 하단 유지·버튼 반투명 포함, 배포 후 확인). 점검에서 나온 나머지 항목(자잘한 죽은 코드·낡은 주석·버그 후보·실측 필요 후보)은 작업 큐에 4건으로 등록만 함 — 전부 정적 분석 결과이고 미검증
- 다음 작업: 작업 큐의 정리 2차는 해당 파일을 만질 때 함께 · 이전 세션 미확인 항목 브라우저 확인

### 2026-11-29 — 가이드 화면에 업데이트 내역 탭 추가 (v1.10.0)
- 완료: 몽복 가이드 제목 줄 우측에 [가이드 | 업데이트 내역] 토글(선택색은 설정창 SettingToggleGroup과 동일), 업데이트 탭에서는 제목이 "몽복 업데이트 내역"으로 전환. 데이터는 `src/data/changelog.js`(v1.1.0~v1.10.0, 패치 버전 변경은 해당 마이너 항목에 병합, 1.6.0·1.8.0·개인용 레이아웃 제외, 녹화 항목은 `record: true`), 화면·읽음 상태는 `src/components/Manual/UpdateHistory.jsx`(useSyncExternalStore + localStorage, SSR 중엔 읽음 간주), 섹션 모양 공용 `Manual/ManualSection.jsx`. 최신 버전 미열람 시 버튼에 빨간 점, 탭 클릭 시 해제. CONVENTIONS·wrap-up에 배포마다 changelog 작성 규칙 추가. verify 초록. 사용자가 화면 보며 피드백 4회 반영, reviewer는 돌리지 않음(UI 추가·데이터 파일)
- 미해결: 마지막 수정(태그 높이를 본문 한 줄 높이에 맞춤)과 점 표시/해제 흐름 브라우저 미확인. v1.1.0 "채팅 자동 재연결" 문구는 커밋 메시지 기반 추정 — 사용자 확인 필요
- 다음 작업: 위 브라우저 확인 후 push(v1.10.0 배포)

### 2026-11-29 — 채널 툴팁 단일 표시, 설정 동기화 설명 툴팁, 설정창 스크롤 밀림 방지 (v1.9.1)
- 완료: ① 채널 목록 툴팁이 가끔 마우스를 떠나도 남던 문제 대응 — `openChannelTooltipKeyAtom`(`src/atoms/ui.js`, 열린 툴팁의 channel.key)으로 툴팁을 제어 모드 전환해 동시에 하나만 표시, 새 툴팁이 열리면 이전 것은 자동으로 닫힘. onClose는 키가 아직 자기 것일 때만 비워 늦게 온 닫힘 이벤트가 새 툴팁을 닫지 않게 함(3b0c7a9) ② 설정 "설정 동기화" 라벨 옆 ⓘ 설명 툴팁 — JSON 복사/붙여넣기 이전, 없는 키는 기본값으로 돌아감(`applyPreferences`가 허용 키를 전부 지우고 다시 씀)을 명시(53b8831) ③ 설정창 콘텐츠에 스크롤이 생길 때 UI가 좌측으로 밀리던 문제 — 채널 목록과 같은 방식(`overflowY: "scroll"` + `pl 1.5 / pr 1`, 스크롤바 트랙 투명)(573e401). 각 커밋 verify 초록, 3건 모두 브라우저 확인 완료(사용자). reviewer는 돌리지 않음(소규모 UI 변경)
- 미해결: 없음
- 마무리: v1.9.1(패치) push·배포. 이어서 목록 밖으로 나간 뒤 남는 툴팁 처리 — `ChannelList` 루트 mouseleave에서 열린 키 해제(bf5d3f6), verify 초록, 브라우저 확인 완료(사용자) → v1.9.2(패치) push·배포
- 다음 작업: 이전 세션 미확인 항목 브라우저 확인

### 2026-11-19 — 치지직 로그인 연동 확장으로 19세 방송 시청 지원 (v1.9.0)

- 완료: 19세 방송은 비로그인 `live-detail` 응답에 재생 정보가 없어 전용 플레이어도 iframe 폴백도 볼 수 없던 문제. ① 동반 MV3 확장 `chzzk-extension/` 신규 — content script가 페이지의 postMessage 요청을 받아 서비스 워커로 넘기고, 워커가 `host_permissions`로 브라우저의 치지직 로그인 세션을 실어 `live-detail`을 조회해 JSON만 반환(쿠키 미접근, 조회 경로 1개·채널 ID 형식 고정). 확장 ID에 의존하지 않도록 `externally_connectable` 대신 postMessage 중계 채택. ② 앱 브리지 `src/api/chzzkExtension.js` — 설치 여부를 페이지당 1회 ping(500ms)으로 확인해 캐시, 미설치·실패 시 null. ③ `getChzzkLiveStatus`가 `adult && !livePlaybackJson`일 때만 확장으로 재조회, 재생 정보가 오면 응답 교체(이후 HLS 파싱·채팅 토큰 발급은 기존 경로 그대로). ④ 매뉴얼에 "치지직 로그인 연동 확장" 섹션(다운로드·설치 5단계) 추가, "광고 및 성인 콘텐츠" 문구 갱신, `public/downloads` zip + 생성 스크립트 `scripts/zip-chzzk-extension.sh`, 확장 버전을 `NEXT_PUBLIC_CHZZK_EXTENSION_VERSION`으로 노출. ⑤ 채널 목록 툴팁에 19 태그(`isAdult` 필드 신설, 라이브 중인 치지직 19세 방송 — 확장 유무와 무관하게 표시). CLAUDE.md 불변식 1에 확장 브리지 예외 명시, CONVENTIONS.md에 확장 경로·버전 규칙 추가. reviewer NEEDS CHANGES(MAJOR 1) 반영: 브리지가 실패를 전부 null로 뭉개 일시 오류 한 번에 재생 중인 19세 방송의 `liveHlsUrl`·`chatChannelId`가 null로 덮여 플레이어·채팅이 끊기던 경로 — 결과를 unavailable/failed/ok로 구분하고, failed면 같은 `liveId`의 마지막 성공 응답 재생 정보를 유지(`chzzkAuthedDetailCache`). MINOR 반영: ping 실패는 30초만 기억(성공만 영구 캐시), 확장 조회는 `status === "OPEN"`일 때만, 요청 타임아웃 10→5초, 배포 zip의 manifest에서 localhost 매치 제거(개발은 `chzzk-extension/` 폴더 직접 로드), verify.sh에 manifest 버전의 zip 존재 검사 추가. 반영 후 reviewer 재검토는 하지 않음. verify 초록. 브라우저 확인: 19세 방송 재생 정상(사용자, localhost + 압축 해제 설치 — reviewer 반영 **이전** 빌드 기준)
- 미해결: 브라우저 확인 — reviewer 반영 후 빌드의 19세 재생(정상 경로가 그대로인지), 확장 조회 실패 시 재생 유지(확장을 끄고 다음 갱신까지 재생이 이어지는지), 19 태그 표시, 배포본에서 확장 동작, 매뉴얼 확장 섹션 표시·zip 다운로드, 19세 채널 채팅 연결(비로그인 토큰 발급은 API 호출로만 확인), 확장 미설치 상태의 일반 방송 회귀 여부. 19 태그는 치지직만 — 숲·트위치의 연령 제한 방송은 미지원. 이전 세션분(v1.8.5 WS 재연결·v1.8.4 단축키)도 여전히 미확인
- 다음 작업: 위 브라우저 확인

### 2026-11-09 — 치지직·숲 채팅 누락 수정 (v1.8.5)

- 완료: 자동 채널 갱신(기본 60초)이 갱신마다 새로 발급되는 `accessToken`(치지직)·`ftk`(숲)와 새 객체 `pconObject`를 atom에 덮어써, 이를 deps로 가진 채팅 웹소켓 effect가 갱신마다 재연결 → 재연결 공백 동안 채팅 누락. 토큰·변환 함수를 ref로 참조하고 deps는 연결 식별 값 + 토큰 존재 여부만 유지(Twitch 훅의 convertChatRef 패턴과 동일). 치지직은 묶음 프레임 중 한 건 변환 예외 시 묶음 전체가 버려지던 것도 건별 격리. Twitch·YouTube는 이미 deps 안정 — 해당 없음. 커밋 a5b7bb8, verify 초록. 브라우저 미확인 상태로 사용자 요청에 따라 push
- 미해결: 브라우저 확인 — DevTools WS 탭에서 갱신 카운트다운 0 시점에 새 소켓이 생기지 않는지, 이모티콘·구독 배지 정상 렌더. 토큰 null 엣지는 작업 큐에 등록
- 다음 작업: 위 브라우저 확인

### 2026-11-09 — 녹화·리모컨 단축키, 분리 시 접기 상태 유지 (v1.8.4)

- 완료: 컨트롤러 하단 [녹화]에 O, [리모컨 분리]에 L 단축키(툴팁·매뉴얼 표기 포함). O는 버튼과 같은 조건(`canToggleRecording` — 기능 숨김·보이는 채널 없음이면 무시, 녹화 중이면 항상 종료 가능)을 공유. 리모컨 분리 시 강제 펴기(`setControllerExpanded(true)`) 제거 — 대신 팝업 초기 폭을 접힘 상태 반영(80/290 + 설정 340)으로 바꿔 깜빡임 방지 목적을 유지. 커밋 24cd444, verify 초록. 브라우저 미확인 상태로 사용자 요청에 따라 push
- 미해결: 브라우저 확인 — O 녹화 시작/종료, L 키보드로 연 팝업이 차단되지 않는지, 접힌 상태 분리 시 80px 창 깜빡임·버튼 잘림, 팝업 내 접기/펴기 시 폭 추종
- 다음 작업: 위 브라우저 확인

### 2026-09-11 — 녹화 엔진 MediaRecorder 복귀 (v1.8.3)

- 완료: WebCodecs 엔진이 장시간 실사용(7시간+)에서 "툭툭 끊김" 재발 — 직전에 드리프트 보정 워킹트리 빌드로 테스트 중이었으나 보정 자체(±수백 ppm 타임스탬프 재배치)로는 설명 불가한 증상, 원인 미규명(계측상 인코더 큐 스파이크·GPU 경합 추정권). 사용자 결정으로 v1.7.7 MediaRecorder 훅 복원(브랜치 `revert/record-mediarecorder` 커밋 35cee04 → main ff 병합). 엔진과 무관한 개선 2건은 이식: ① 녹화 경과 시간 툴팁 연결(recordingStartedAtAtom — 166878a 기능 유지, 기준점은 recorder 기동 직후·해제는 teardown) ② 파일명 코드포인트 절단 + 끝 점/공백 제거 + 시각 폴백 재시도(이모지 절단 "Name is not allowed"는 구엔진에도 있던 버그). recordPipeline/recordWorker/recordFormat 삭제, webm-muxer/mp4-muxer 의존성 제거, 설정 코덱 툴팁·README 문구 원복. 녹화본은 다시 인덱스 없는 .webm — 탐색은 ffmpeg 리먹싱(`-c copy` → mkv, 코덱이 VP9/VP8이면 webm도 가능) 필요. 드리프트 보정은 미검증 상태로 `fix/record-clock-drift`(56fa468)에 보존. verify 초록, 브라우저 확인 완료(2026-09-11, 사용자 — 시작/종료·분할·툴팁 정상)
- 미해결: WebCodecs 재도전 시 규명할 것 — 장시간 세션의 끊김 원인. 계측(📊 입력fps/큐/버림)이 브랜치에 그대로 있어 끊김 시점 로그만 있으면 캡처 부족/인코더 지연을 판별할 수 있다
- 다음 작업: 새 작업 선정

### 2026-09-08 — 녹화 프로덕션 회귀 수정: A/V 클럭 min-lag 실측·분할본 복구 (v1.8.1)

- 완료: v1.8.0 배포 직후 "프로덕션에서만 소리가 앞선다" 보고로 시작된 수정 캠페인 — 커밋 2건(00e57d2 파이프라인 · a2adda9 훅), 전 과정을 프로덕션 번들 로컬 재현(`npm run build`+`npm start`)과 워커 콘솔 계측으로 검증. ① **A/V 클럭 오프셋 min-lag 전환**: 첫 샘플 한 쌍의 도착 시각으로 재던 오프셋이 워커 기동 중 중계 큐의 묵은 샘플(실측: 영상 첫 샘플 357ms 묵음)에 깨짐 — dev(터보팩, 기동 느림)에서는 우연히 대칭이라 4시간 검증을 통과했던 것. 표본 여러 개의 최소 지연으로 추정해 기동 백로그에 면역(잔여 오차 ±10ms대), 확정 전 오디오는 대기 큐 보존. ② 보정 후 남은 "소리 살짝 늦음": 오디오 지연 표본을 버킷 끝 시각 기준으로(10ms) + AAC 프라이밍 통용값 2112샘플(48ms) 타임스탬프 상쇄. ③ **분할본 재생 불가**: 인코더가 decoderConfig(avcC/ASC)를 첫 청크에만 실어 보내 분할 세그먼트의 먹서에 코덱 초기화 정보가 빠짐 — 캐시해 세그먼트별 첫 청크에 재주입. ④ **분할 파일명 "Name is not allowed"**: UTF-16 단위 slice(0,100)가 방제 이모지(서로게이트 쌍)를 반 토막 — 코드포인트 절단 + 끝 점·공백 제거 + 거부 시 시각만으로 재시도 폴백, 지정 폴더 실패 시 사유(핸들 없음·권한 미허용·생성 실패)를 스낵바로 안내. ⑤ **분할 경계 꼬리 오디오 116ms 유실**: 오디오가 인코더 버퍼링으로 영상보다 ~100ms 늦게 도착하는데 교체 즉시 이전 파일을 닫던 것 — 경계 시각과 함께 잠시 열어두고 꼬리를 받은 뒤 닫는 방식으로 분할 경계 완전 무손실화. 음성 유실 계측(음성버림·역행 경고) 추가. verify 초록, 브라우저 확인 완료(사용자 — 분할 5회 음성버림 0·전 파일 재생·싱크 정상) → main ff 병합, v1.8.1(패치) push·배포
- 미해결: AAC 프라이밍은 통용값 2112 가정(인코더 구현별 1024~2112) — 기기별 싱크 어긋남 재보고 시 상수 조정 또는 숨김 보정 키 검토. 아래 툴팁 작업(별도 세션, 워킹트리 미커밋)은 이 배포에 미포함
- 다음 작업: 툴팁 경과 시간 브라우저 확인 → 커밋

### 2026-09-06 — 녹화 버튼 툴팁에 경과 시간 표시

- 완료: 녹화 중 컨트롤러 녹화 버튼 툴팁이 "녹화중" → "녹화중 HH:MM:SS"로 1초마다 갱신. 기준 시각은 새 아톰 `recordingStartedAtAtom`(`src/atoms/ui.js`) — `isRecordingAtom`은 화면 공유 픽커가 열린 순간부터 true라 경과 시간 기준으로 부적합해, `useScreenRecorder`가 워커 "started"를 받아 `workerRef`를 채우는 지점에서 `Date.now()`를 찍고 종료 분기에서 null로 되돌린다(분할 회전은 같은 녹화의 연속이라 재설정 없음, 픽커 단계는 시간 없이 "녹화중"). `ControlButtonGroup`은 녹화 시작 시각이 있을 때만 1초 인터벌로 현재 시각 state를 갱신하고(setState는 인터벌 콜백 안에서만) 경과 초를 파생 계산, `formatElapsed`로 표기. verify 초록, 브라우저 확인 완료(2026-09-08, 사용자 — 시작→1초 갱신·종료→"녹화" 복귀 정상)
- 미해결: 없음 — 새 녹화 시작 직후 최대 1초간 "00:00:00"로 보이는 것은 의도된 동작(첫 틱 전)
- 다음 작업: push·배포 판단(v1.8.1 배포 이후분, 2026-09-08 브라우저 확인 후 커밋)

### 2026-09-06 — 녹화 엔진 WebCodecs 전환: 탐색 인덱스 내장·워커 인코딩·A/V 싱크 실측 (v1.8.0)

- 완료: MediaRecorder → WebCodecs 파이프라인 전면 교체, 여러 세션에 걸친 브라우저 실측 디버깅 끝에 `feat/webcodecs-recorder` 커밋 aee4ff2 → main ff 병합. 발단은 사용자 질문 "녹화본이 인덱싱이 안 돼 재인코딩을 거친다" — MediaRecorder는 스트리밍용 파일(Cues/duration 없음)을 뱉는 구조라 앱 안에서 못 고침. ① **탐색 인덱스**: 신규 `recordPipeline.js`(워커 전용)가 webm-muxer/mp4-muxer(신규 의존성 2개)로 직접 먹싱, 파일 닫을 때 FileSystemWritableFileStream seek으로 Cues(WebM)/moov(MP4)·duration 기록 — ffmpeg 후처리 불필요, 키프레임 2초 고정으로 탐색 정밀도 확보. 컨테이너는 코덱이 결정(H.264→MP4·VP9/VP8→WebM, `recordFormat.js` 공용 표) — 비표준 H.264-in-WebM 제거, 파일명 확장자·픽커 accept 연동. ② **워커 인코딩**(`recordWorker.js`): 1차 구현(메인 스레드)은 콘솔 계측으로 영상·오디오 동시 유실 확인(57→44fps, 오디오 216→175청크/5s — 오디오는 VFR이 없으므로 동반 하락 = 스레드 정체 증명) → 캡처 읽기·인코딩·먹싱·파일 쓰기 전부 워커로 이동. 트랙 대신 MediaStreamTrackProcessor.readable을 transfer(트랙을 옮기면 메인의 stop/onended/readyState 상실), 파일은 FileSystemFileHandle을 넘겨 워커가 연다(writable은 구조화 복제 불가). 저장 중 배너·종료 경고는 워커의 state 메시지 기반으로 전환. ③ **A/V 싱크**: 두 트랙 타임스탬프 원점이 상이(실측 14일+ 차이 — strict 먹서 기본값이 오디오 전량을 조용히 거부해 무음 녹화가 1차 증상) → permissive/cross-track-offset + 시작 시 첫 샘플 도착 시각으로 클럭 오프셋 실측. 도착 순서 앵커링이 만들던 상수 오프셋(영상 인코더 초기화 지연 = 실측 17청크 ≈ 360ms만큼 소리 선행)은 초기화 구간 오디오를 큐로 보존해 제거. ④ **분할(회전)** 재설계: 새 세그먼트 예약 → 다음 키프레임에서 교체 — recorder 겹침·이중 인코딩 없이 프레임 공백 0, 실패 시 기존 녹화 유지 불변. ⑤ 시작 이중 실행 가드(startingRef), 빈 세그먼트 abort 정리, 처리량 계측(📊 5초 간격) 존치 — 이번 디버깅의 핵심 도구였음. verify 초록, 브라우저 확인 완료(사용자 — 무음→해결, 끊김→해결, 소리 선행→해결 순차 검증, 최종 4시간 녹화 끝까지 싱크 유지)
- 미해결: ① 파일명 초 단위 충돌 가드 — 검증 마친 빌드 유지를 위해 의도적 보류(큐 항목에 추기) ② MediaRecorder 폴백 제거로 파이어폭스 녹화 불가(미지원 스낵바 안내) — Region Capture 등이 이미 크로미움 전제라 수용, 필요 시 재논의 ③ 초장시간(수십 시간) 클럭 드리프트 미검증 — 문제 시 타임스탬프 재보정 검토
- 다음 작업: push·배포(v1.8.0 마이너 — feat 1건), 이후 새 작업 선정

### 2026-08-18 — 배치 채널 갱신 주기 동기화 키 channelRefreshInterval 추가

- 완료: 60초 고정이던 배치(zoneId) 채널 자동 갱신 주기를 새 키 `channelRefreshInterval`(atomWithStorage, 초 단위, 기본 60, 허용 10~600 정수)로 전환 — `record`와 같은 "설정 UI 없음, 동기화 JSON 직접 지정" 방식. 동기화 파이프라인 전체 연결(SETTINGS_ORDER · validateChannelRefreshInterval — 카운트다운이 정수 감산이라 소수 불허 · SETTING_ATOM_MAP · 설정 JSON 갱신 deps). ControlButtonGroup의 자동 갱신 타이머·카운트다운이 설정값을 따르고 값 변경 시 즉시 재시작, 수동 갱신 핸들러의 잔존 하드코딩 60도 수정(reviewer MINOR 지적 반영). 매뉴얼 "배치된 채널은 N초"·녹화 분할 툴팁 "N초 주기" 문구 동적화. 목록(비배치) 채널 10분 주기는 불변. main 커밋 0edc5fc, verify 초록, reviewer APPROVE(동기화 라운드트립·타이머 stale closure·훅 deps 전수 확인), 브라우저 확인 완료(2026-08-18, 사용자) → v1.7.7(패치) push·배포
- 미해결: 없음
- 다음 작업: 새 작업 선정

### 2026-08-17 — 녹화 기능 기본 숨김 전환 (설정 동기화로만 노출)

- 완료: 새 설정 키 `record`(atomWithStorage, 기본 false, UI 토글 없음) 도입 — 설정 동기화 JSON에 `"record": true`를 직접 입력·저장해야만 녹화 관련 UI가 보인다. 숨김 대상: ① SettingsArea 녹화 설정 블록 전체(저장 위치~알림음 크기, 앞 Divider 포함) ② 컨트롤러 녹화 버튼 — 단 녹화 진행 중이면 종료 수단으로 계속 노출(`recordFeatureEnabled || isRecording`) ③ 매뉴얼 "방송 화면 녹화" 항목 + 설정 항목 설명에서 "녹화" 문구 제거 ④ SettingChangeIndicator의 녹화 관련 변경 알림. 자동 녹화 트리거도 플래그로 게이트(과거 설정으로 autoRecordEnabled가 남아 있어도 보이지 않는 녹화가 시작되지 않도록). 동기화 파이프라인 전체 연결: SETTINGS_ORDER·validatePreferences(validateBoolean)·SETTING_ATOM_MAP(프리셋 전환 시 적용/RESET)·설정 JSON 갱신 deps. 브랜치 `update/record-feature-hidden` 커밋 13e4942, verify 초록, reviewer APPROVE(라운드트립·훅 순서·JSX 균형·숨김 누출 경로 전수 확인)
- 참고(reviewer MINOR, 설계 의도와 일치): 기본값 false는 localStorage에 안 쓰이므로 동기화 JSON에 키가 안 보이는 게 정상. 켠 뒤 키 없는 JSON을 저장하면 전체 교체 규칙에 따라 다시 꺼진다(기존 동기화 의미론 그대로)
- 마무리(같은 날): 브라우저 확인 완료(사용자) 직후 키 이름을 `recordFeatureEnabled` → `record`로 단축(사용자 요청, 커밋 별도) — 순수 문자열 rename이라 동작 동일, rename 후 verify 초록. 주의: 이전 키로 켜 둔 브라우저는 새 키가 없어 다시 숨김 상태가 되므로 `"record": true`를 재지정해야 함 → main 병합, v1.7.5(패치) push·배포
- 다음 작업: 새 작업 선정

### 2026-08-12 — 저장 중 배너·프리셋 다이얼로그를 리모컨 블록 기준으로 이동

- 완료: ① 녹화 종료 후 "녹화 파일 저장 중..." 배너가 앱 최상단에 떠 캔버스 높이를 줄이던 문제 — 컨트롤러+설정창을 세로 flex 래퍼로 감싸고(래퍼째 팝업 portal) 배너를 래퍼 첫 자식으로 이동, `RecordingSavingBanner.jsx` 신규 추출 (커밋 85cd6c1은 컨트롤러 컬럼 안 1차 배치, f6d4498에서 사용자 피드백으로 두 패널 전체 폭 상단으로 확장). 팝업 root가 `max-content` 폭이라 긴 문구가 창 폭을 늘리지 않게 `width:0; minWidth:100%` 처리, 접힘(80px)+설정 닫힘일 땐 아이콘+툴팁 축약. ② 녹화 중 프리셋 변경 다이얼로그의 절대배치 기준을 설정창 Paper → 이 래퍼로 교체(`dialogContainerRef`를 page.jsx에서 소유해 전달) — 두 패널을 포함한 가운데 표시, backdrop도 전체 덮음. 두 커밋 각각 verify 초록 + reviewer APPROVE(내재 폭 계산·높이 stretch·ref 타이밍·잔존 참조 전수 확인)
- 마무리(2026-08-13): 브라우저 확인 완료(사용자 — 배너 전체 폭 표시·캔버스 불변, 접힘 시 아이콘+툴팁, 다이얼로그 두 패널 가운데 표시, 분리 팝업 폭 정상) → v1.7.4(패치) push·배포. 합의된 트레이드오프: 리모컨 분리 중 저장 진행 시 메인 창에는 배너 없음(탭 제목 경고는 유지)
- 다음 작업: 새 작업 선정

### 2026-08-09 — 패턴 정리 ③: ControlButtonGroup updater 순수화 + v1.7.3 배포

- 완료: `ControlButtonGroup.jsx`의 토글 updater 내부 `validateBoolean`+수동 `setItem` 3곳(controllerExpanded·pointerEventsEnabled·showCurrentTime)을 순수 토글로 축소, 같은 패턴 2곳 추가 정리 — handleChangeTheme 통째 제거(유일 호출자 handleToggleTheme가 light/dark만 생성해 validate가 죽은 로직, 직접 setThemeMode), handleChangeChatFontSize의 수동 setItem 삭제. 5개 키 전부 동기 저장 atomWithStorage라 수동 setItem은 중복 — 이동 아닌 삭제(SettingsArea 정리와 동일 판단). SettingsArea와 양쪽 토글 키(showCurrentTime·pointerEventsEnabled) 비대칭 해소. reviewer 지적 코스메틱(한 줄에 붙은 break/case) 후속 커밋으로 분리 수정. 브랜치 `refactor/control-button-group-pure-updaters` 커밋 700f964+8cd89d7, verify 초록, reviewer APPROVE(localStorage 직접 읽는 소비처는 전부 set 이후 이벤트 핸들러라 stale 읽기 없음 확인). 브라우저 확인 완료(사용자 — C/V/T/M/←→ 단축키 토글·새로고침 유지 정상) → main 병합(fast-forward), 병합 후 verify 초록, v1.7.3(패치) push·배포
- 미해결: 없음
- 다음 작업: 큐 잔여 2건은 모두 "이 영역 다시 만질 때" 성격(녹화 파일명 충돌 가드 · applyLiveStatusUpdate updater 내 channels setItem 이동) — 새 작업 선정 필요

### 2026-08-09 — 녹화 상태 오판·프리셋 경고 다이얼로그 버그 수정 + v1.7.2 배포

- 완료: ① 녹화 종료 후 파일 저장 중에도 `isRecordingAtom`이 켜져 있어 프리셋 변경 경고가 뜨던 문제(특히 브라우저 '공유 중지' 종료 경로) — `recorder.onstop`에서 teardown을 finalizeSegment보다 먼저 실행해 종료 즉시 상태 해제, 저장 표시는 `isSavingRecordingAtom` 유지 (커밋 1267e6e). ② 프리셋 변경 확인 다이얼로그가 화면 중앙에 떠 녹화본에 찍히고, 리모컨 분리 시 메인 문서 body portal + 팝업 head에만 있는 emotion 스타일 때문에 깨져 보이던 문제 — SettingsArea Paper(`position:relative`)로 portal 하고 Modal/backdrop을 절대배치로 전환해 도킹/분리 모두 설정 패널 안에만 표시 (커밋 0c8a5e7). verify 초록, reviewer APPROVE, 브라우저 확인 완료(사용자 — 도킹·리모컨 양쪽 정상) → v1.7.2(패치) push·배포
- 미해결: reviewer MINOR — 저장 완료 전 재녹화 시 같은 초 파일명 충돌 가능성 (큐 등록, 실사용상 희박)
- 다음 작업: 큐 최상단 — `ControlButtonGroup.jsx` 패턴 정리

### 2026-08-07 — 패턴 정리 ②: SettingsArea 비순수 updater 정리 + v1.7.1 배포

- 완료: `SettingsArea.jsx`의 setState updater 내부 부수효과 5곳(자동 숨김·자동 녹화·녹화 분할·알림음·현재 시간 토글)을 렌더 값 기반 직접 set으로 순수화 — StrictMode 이중 실행 시 알림음 2회 재생 가능성도 함께 해소. 분석 결과 해당 키 전부가 `atomWithStorage`(set 시 동기 저장)라 수동 `localStorage.setItem` 15곳은 위치 문제가 아닌 중복 — 이동 아닌 삭제로 정리. 폴더 해제는 `setRecordSaveDirName(RESET)`으로(키 제거+기본값, 기존과 최종 상태 동일), 알림음 핸들러의 `setData` 3곳은 기존 useEffect가 커버해 삭제, 수동 setItem만 게이트하던 `validateBoolean` 4곳도 죽은 로직이라 제거. 브랜치 `refactor/settings-area-pure-updaters` 커밋 41bbb17, verify 초록, reviewer APPROVE(키별 atomWithStorage 여부·쓰기 타이밍 의존·RESET 동치성 전수 확인). 브라우저 확인 완료(토글 5종 저장·새로고침 유지, 알림음 1회 재생, 폴더 지정/해제+분할 자동 꺼짐, 셀렉트류, JSON 패널 — 사용자 확인) → main 병합(fast-forward), 병합 후 verify 초록. 보류 중이던 패턴 정리 ①과 함께 v1.7.1(패치)로 push·배포
- 미해결: 없음
- 다음 작업: 큐 최상단 — `ControlButtonGroup.jsx` 같은 패턴 정리(reviewer 지적: updater 내부 validateBoolean+setItem 4곳, showCurrentTime·pointerEventsEnabled는 SettingsArea와 비대칭 상태)

### 2026-08-07 — 패턴 정리 ①: ChzzkHlsPlayer 렌더 중 ref 미러 → useEffect 미러

- 완료: 렌더 본문 `ref.current = value` 대입 4곳(onErrorRef · latestUrlRef · targetLatencyRef · storedVolumeRef — 큐에 적힌 3곳 + 같은 패턴 onErrorRef 추가 발견)을 `useEffect(() => { ... }, [value])` 미러로 교체. `useRef(초기값)` 초기화는 유지라 마운트 시점 값 동일. 브랜치 `refactor/chzzk-hls-ref-mirror` 커밋 b836600, verify 초록. reviewer APPROVE — 네 ref의 `.current` 읽기 지점 전수 추적 결과 stale 읽기 없음(미러 effect가 소비 effect보다 선언 순서상 먼저 실행, 나머지 읽기는 전부 커밋 이후 비동기 콜백). 브라우저 확인 완료(재생 기본·볼륨 상속·딜레이 설정 정상, 사용자 확인 — onErrorRef 에러 복구 경로는 인위 재현이 어려워 미확인) → main 병합(fast-forward), 병합 후 verify 초록, 브랜치 삭제
- 미해결: push 보류 — 패턴 정리 ②까지 마친 뒤 v1.7.1(패치)로 한 번에 배포하기로 함(배포 단위 버전 규칙). main이 origin/main보다 1커밋 앞선 상태
- 다음 작업: 큐의 패턴 정리 ② — `SettingsArea.jsx`의 setState updater 내부 `localStorage.setItem` 정리, 완료 후 버전 업·push

### 2026-08-07 — 브라우저 확인 반영: 볼륨 병합, 녹화 분할 재설계 + 파일명 카테고리

- 완료: ① 프리셋 다이얼로그·HLS 볼륨 통합 브라우저 확인 완료(정상) — `feat/chzzk-hls-volume` main 병합(67fd624). ② 녹화 분할 1차 테스트 실패(분할 시점에 녹화 전체 종료, 재시작 안 됨) 원인 분석: 기존 설계가 "recorder 정지 → 새 파일 열기" 순서라 새 파일 열기 실패(특히 저장 대화상자로 시작한 녹화는 폴더 핸들이 없어 무조건 실패)가 곧 전체 종료였음. 준비-후-교체 방식으로 재설계(4b1b90f): 새 파일·새 recorder를 먼저 준비해 교체 후 이전 recorder 정지(onstop이 ref 비교로 회전/전체 종료 구분), 실패 시 분할만 건너뛰고 기존 녹화 유지 + 스낵바 알림, 세그먼트별 writable/chunks 클로저 바인딩으로 겹침 구간 혼선 방지. ③ 녹화 파일명에 라이브 카테고리 추가(`시간 채널명-방제-카테고리`, 있는 것만) — 같은 커밋. ④ 사용자 CONVENTIONS.md 버전 규칙 수정 커밋(e305fab). verify 초록
- 추가(같은 날): 녹화 분할 토글에 저장 폴더 전제 조건 적용(7cf1a3d) — ① 폴더 미지정 상태에서 켜려 하면 스낵바 경고 + false 유지 ② 폴더 해제 시 분할 자동 꺼짐(스낵바 안내) ③ 설정 동기화 유효성 검사에 `validateRecordSplitOnZone1Change` 추가(폴더 없으면 true 거부 — 기존엔 switch에 케이스가 없어 무검사 통과였음). verify 초록
- 추가(같은 날): 1번 채널 교체(위치 스와프 포함)도 분할 트리거에 포함(cca40a5, 사용자 합의) — 파일명이 1번 채널 기준이므로 채널이 바뀌면 파일도 나뉘는 것이 자연스럽고, 방제 변경 없이도 분할 테스트 가능. 사용자 테스트에서 "스와프로는 분할 안 됨"이 확인됐는데 이는 당시 설계(교체는 기준만 갱신)대로였음
- 마무리(같은 날): 녹화 분할 브라우저 확인 완료(채널 스와프로 분할·이어짐 정상, 사용자 확인) → `feat/record-split-on-change` main 병합(83073d8), 병합 후 verify 초록, origin/main push. 병합 완료 브랜치 2개(feat/chzzk-hls-volume · feat/record-split-on-change) 삭제
- 버전(같은 날): 첫 push에서 버전 업 누락(사용자 지적 — main push = Vercel 즉시 배포) → v1.7.0으로 후속 커밋(6e90e2d, feat 3건 = 마이너)·push. CONVENTIONS.md 버전 섹션에 "main push = 즉시 배포" 명시(787c07d). 참고: GitHub 저장소가 StreamFusion → MongBok으로 이전됨 — origin URL 갱신 필요(리다이렉트로는 동작)
- 미해결: 없음 — reviewer 지적 패턴 정리 2건은 큐 대기
- 다음 작업: 큐의 패턴 정리 2건

### 2026-08-06 — 녹화·볼륨 개선 3건 구현 (프리셋 경고·HLS 볼륨 통합·녹화 분할)

- 완료: ① 녹화 중 프리셋 변경 확인 다이얼로그 — main 커밋 7af7660 (확인 시 종료 기준과 무관하게 명시적 녹화 종료). ② 치지직 HLS 볼륨 통합 — 브랜치 `feat/chzzk-hls-volume` 커밋 6ac970b (`chzzkHlsVolumeAtom` 신설, 배치 시점 상속·조작 핸들러에서만 저장·뮤트 상속 시 needsUnmute 생략, 설정 동기화/프리셋 대상 포함). ③ 방제/카테고리 변경 시 녹화 분할 — 브랜치 `feat/record-split-on-change` 커밋 03a6972+083e0b7 (스트림 유지·recorder 회전, `recordSplitOnZone1ChangeAtom` 토글 기본 꺼짐, 설정 UI·인디케이터 등록, 리뷰 지적으로 회전 파일 실패 시 전체 종료로 수정). 3건 모두 verify 초록, reviewer 검토 통과
- 미해결: 브랜치 2건 브라우저 확인 후 병합 — 볼륨: 치지직 플레이어 뮤트/볼륨 조절 → 새 치지직 채널 배치 시 상속·자동재생 폴백 정상 여부. 분할: 토글 켜고 녹화 중 1번 채널 방제 변경 → 파일 분할·이어짐 확인(실방송 필요). 프리셋 다이얼로그도 브라우저 확인 필요. reviewer가 지적한 기존 패턴 정리 2건 큐 등록만
- 다음 작업: 사용자 브라우저 확인 → 브랜치 병합 → 큐의 패턴 정리 2건

### 2026-08-06 — server-version route 여분 export 제거 (작업 큐 소진)

- 완료: `server-version/route.js`의 `REQUIRED_SERVER_VERSION`에서 `export` 키워드만 제거 — GET 핸들러는 그대로 사용, import하는 곳은 원래 없음(useYoutubeChat·ManualArea는 환경변수 직접 참조). main 직접 커밋(6a2c25c) — 런타임 위험 없는 한 줄 변경이라 컨벤션대로 브랜치 없이 진행. verify 초록. 런타임 확인은 브라우저 대신 dev 서버 `/api/youtube/server-version` 호출로 — 응답 `{"requiredVersion":"1.0.9"}` 동일(이 route의 유일한 소비 경로가 이 응답이므로 충분)
- 미해결: 없음 — 작업 큐 비어 있음. main이 origin/main보다 17커밋 앞서 있어 push 필요
- 다음 작업: 새 작업 선정 (기능 개선·버그 등 사용자와 합의)

### 2026-08-06 — 미사용 변수 정리 + no-unused-vars error 복원

- 완료: `no-unused-vars` 경고 34건 상환 — 데드코드 삭제(미사용 import 6건 · ControlButtonGroup 미사용 핸들러 2건 · 치지직/숲/트위치 훅의 잔재 `retryBuster` 상태 3건 등. 실제 재연결 트리거는 `webSocketBuster`로 유지 확인, 유튜브 훅의 retryBuster는 진짜 트리거라 보존), canvas.js 레이아웃 정의 5건은 `_` 프리픽스 보존, jotai 훅을 값 전용 `useAtomValue`·세터 전용 `useSetAtom`으로 정리. eslint `no-unused-vars` error 복원 — 임시 강등 룰 전부 해소. 브랜치 chore/unused-vars 커밋 3건(e659f35 · acff7ad · aa1be71) 각 verify 초록, reviewer APPROVE(지적된 ViewArea의 죽은 ThemeProvider import도 제거). 브라우저 확인 완료(2026-08-06, 이상 없음): 채팅 재연결(치지직·숲·트위치) · 컨트롤러 버튼/단축키(V·T·P) · 화면 전체 로드
- 미해결: 없음
- 다음 작업: 작업 큐 최상단 — `server-version/route.js`의 `REQUIRED_SERVER_VERSION` 여분 export 제거

### 2026-08-06 — 훅 조기 반환 리팩터링 + rules-of-hooks error 복원

- 완료: 조기 반환(`if (!x) return null`)이 훅보다 앞에 있던 23건을 5개 파일에서 훅 뒤로 이동 — Info 계열 3개(LiveCategory · LiveTags · ChannelListChannelInfo)는 단순 이동, Draggable 2개(DraggableChat · DraggableView)는 훅 인자가 channel을 참조해 옵셔널 체이닝 동반. eslint `react-hooks/rules-of-hooks`를 error로 복원. 브랜치 refactor/hooks-early-return에서 커밋 3건(6ed0eb6 · aaa4c82 · c8ec50a), 각 커밋 verify 초록. reviewer 에이전트 검토 통과(코드 결함 없음). 브라우저 확인 완료(2026-08-06, 이상 없음): 채널 목록 스켈레톤·툴팁·오프라인 표시, 영상/채팅 뷰 렌더·드래그·HLS·연결 상태 오버레이 — react-compiler 최적화 대상 편입에 따른 이상 없음
- 미해결: 없음
- 다음 작업: 작업 큐 최상단 — 미사용 변수 정리(~35건), 완료 후 `no-unused-vars` error 복원

### 2026-08-06 — Next.js 컨벤션 전수 검토 + 위반 4건 수정

- 완료: CONVENTIONS.md 기준 전수 검토(디렉터리 역할·네이밍·별칭·"use client"·API 경로·fail-soft·이미지 도메인·환경변수·스타일/atom — 이미지·atom·환경변수 등은 위반 없음 확인). 위반 4건 수정: ① "use client" 누락 11개 파일 명시 ② 상대경로 import 9건 @/ 전환 ③ 숲 이모티콘 조회를 api/live.js `getSoopEmoticons`(soop_live_client 경유)로 이전 — 불변식 1 위반 해소 ④ 유튜브 채널 route 404/500 → 빈 데이터 200 fail-soft. 커밋 4건(530b1b7 · fa08ddf · d01a0f2 · 2c48a91), 각 커밋 verify 초록
- 미해결: 없음 — 브라우저 확인 3건(숲 이모티콘 렌더 · 유튜브 없는 채널 검색 · 화면 전체 로드) 사용자 확인 완료(2026-08-06, 이상 없음). server-version route 여분 export는 큐 등록만
- 다음 작업: 작업 큐 최상단(훅 조기 반환 리팩터링, 브랜치 파서 진행)

### 2026-08-02 — 하네스 도입 (pms_mcp_v2에서 이식)

- 완료: CLAUDE.md(불변식 4개 · 작업 방식) · docs/PROGRESS.md · scripts/verify.sh(lint+build, 로그 오프로딩) · Stop 훅 · .claude/settings.json(allow/deny) · /next · /wrap-up 커맨드 · reviewer 에이전트. eslint 수리(react-refresh 제거 · node 전역 · 관례 반영)로 98 에러 → 0 에러(경고 63). case 블록 중괄호 9곳 · hasOwnProperty 1곳 코드 수정. `lint` 스크립트를 `next lint`(Next 16에서 제거됨) → `eslint src`로 교체
- 미해결: 훅 조기 반환 23건 · 미사용 변수 ~35건 (작업 큐 등록, 해당 룰 warn 강등 상태)
- 다음 작업: 작업 큐 1번 — 훅 조기 반환 리팩터링
