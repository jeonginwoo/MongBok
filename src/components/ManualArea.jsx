"use client";

import React, { useState } from "react";
import { useAtomValue } from "jotai";
import {
  Box,
  Typography,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Badge,
} from "@mui/material";
import {
  Settings as SettingsIcon,
  Search as SearchIcon,
  ToggleOn as ToggleOnIcon,
  AddToPhotos as AddToPhotosIcon,
  DeleteForever as DeleteForeverIcon,
  AspectRatio as AspectRatioIcon,
  ViewQuilt as ViewQuiltIcon,
  DragIndicator as DragIndicatorIcon,
  FormatIndentIncrease as FormatIndentIncreaseIcon,
  Refresh as RefreshIcon,
  Fullscreen as FullscreenIcon,
  Info as InfoIcon,
  ImportExport as ImportExportIcon,
  FiberManualRecord as FiberManualRecordIcon,
  Download as DownloadIcon,
  Window as WindowsIcon,
  Apple as AppleIcon,
  CropPortrait as CropPortraitIcon,
} from "@mui/icons-material";
import { PLATFORM_COLORS } from "@/data/color";
import { pointColorAtom, recordAtom, channelRefreshIntervalAtom } from "@/atoms/setting";
import ManualSection from "@/components/Manual/ManualSection";
import UpdateHistory, { markChangelogSeen, useChangelogUnread } from "@/components/Manual/UpdateHistory";

const Code = ({ children }) => (
  <Box
    component="code"
    sx={{
      fontSize: "1.2rem",
      fontFamily: "monospace",
      px: "0.5rem",
      py: "0.1rem",
      borderRadius: "0.4rem",
      backgroundColor: "action.hover",
      wordBreak: "break-all",
    }}
  >
    {children}
  </Box>
);

const Item = ({ icon, primary, secondary }) => (
  <Box sx={{ display: "flex", gap: 2.5, mb: 3.5, alignItems: "flex-start" }}>
    <Box
      sx={{
        color: "primary.main",
        mt: "0.25rem",
        flexShrink: 0,
        display: "flex",
        "& svg": { fontSize: "1.8rem" }
      }}
    >
      {icon}
    </Box>
    <Box>
      <Typography sx={{ fontWeight: 600, fontSize: "1.5rem", mb: 0.6 }}>
        {primary}
      </Typography>
      <Box component="ul" sx={{ m: 0, pl: "1.6rem", listStyleType: "disc" }}>
        {(Array.isArray(secondary) ? secondary : [secondary]).map((line, i) => (
          <Box
            component="li"
            key={i}
            sx={{ fontSize: "1.3rem", color: "text.secondary", lineHeight: 1.7 }}
          >
            {line}
          </Box>
        ))}
      </Box>
    </Box>
  </Box>
);

export default function ManualArea() {
  const pointColor = useAtomValue(pointColorAtom);
  // 녹화 기능은 기본 숨김 — 설정 동기화에서 record 지정 시에만 매뉴얼에도 노출
  const record = useAtomValue(recordAtom);
  const channelRefreshInterval = useAtomValue(channelRefreshIntervalAtom);
  const [tab, setTab] = useState("guide");
  const hasUnread = useChangelogUnread();
  return (
    <Box
      sx={{
        flex: "1 1 auto",
        overflowY: "scroll",
        backgroundColor: "background.default",
        color: "text.primary",
        p: { xs: 2, sm: 4, md: 6 },
      }}
    >
      <Box sx={{ maxWidth: 800, mx: "auto", pb: 10 }}>

        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 2, mb: 6 }}>
          <Typography
            component="h1"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "2.8rem", sm: "3.5rem" },
              letterSpacing: "-0.03em",
              background: (theme) => 
                pointColor === "default"
                  ? "linear-gradient(45deg, #FF6B6B 30%, #f06292 90%)"
                  : theme.palette.primary.gradient,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {tab === "updates" ? "몽복 업데이트 내역" : "몽복 가이드"}
          </Typography>
          <Typography sx={{ color: "text.disabled", fontSize: "1.4rem", fontWeight: 600 }}>
            v{process.env.NEXT_PUBLIC_APP_VERSION}
          </Typography>
          <ToggleButtonGroup
            value={tab}
            exclusive
            size="small"
            onChange={(_, value) => {
              // exclusive 그룹은 선택된 버튼을 다시 누르면 null이 와서 둘 다 꺼짐 — 무시
              if (!value) return;
              setTab(value);
              if (value === "updates") markChangelogSeen();
            }}
            sx={{
              alignSelf: "center",
              ml: "auto",
              "& .MuiToggleButton-root": {
                fontSize: "1.2rem",
                fontWeight: 600,
                px: 1.5,
                py: 0.4,
                textTransform: "none",
              },
              // 설정창 SettingToggleGroup과 같은 선택색 — 기본 포인트 컬러는 회색, 그 외엔 테마 색
              "& .MuiToggleButton-root.Mui-selected": {
                backgroundColor: pointColor === "default" ? "#5f5f5f" : "primary.main",
                color: "#fff",
                "&:hover": {
                  backgroundColor: pointColor === "default" ? "#5f5f5f" : "primary.main",
                  filter: "brightness(0.9)",
                },
              },
            }}
          >
            <ToggleButton value="guide">가이드</ToggleButton>
            <ToggleButton value="updates">
              <Badge
                variant="dot"
                color="error"
                invisible={!hasUnread}
                sx={{ "& .MuiBadge-dot": { right: -6, top: 2 } }}
              >
                업데이트 내역
              </Badge>
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
        <Typography sx={{ color: "text.secondary", fontSize: "1.5rem", mb: 6, display: "none" }}>
          멀티 스트리밍 뷰어 사용 설명서
        </Typography>

        {tab === "guide" ? (
          <>
          {/* 채널 관리 */}
          <ManualSection title="채널 관리">
            <Item
              icon={<SearchIcon />}
              primary="채널 검색"
              secondary={[
                "우측 컨트롤러 상단의 검색창에서 원하는 채널을 검색할 수 있습니다.",
                "검색어 입력 후 Enter를 누르거나 0.5초 동안 입력이 없으면 자동으로 검색됩니다.",
                "검색 결과는 각 플랫폼에서 상위 5개가 출력됩니다.",
              ]}
            />
            <Item
              icon={<ToggleOnIcon />}
              primary="검색 플랫폼 켜기/끄기"
              secondary={[
                "검색창 왼쪽의 플랫폼 선택 버튼을 누르면 나오는 팝업에서, 각 플랫폼의 토글로 검색 대상에서 켜고 끌 수 있습니다.",
                "끈 플랫폼은 검색 결과와 플랫폼 선택에서만 숨겨질 뿐, 방송이 중단되거나 사라지는 것은 아닙니다.",
                "이미 추가한 해당 플랫폼의 채널은 목록과 화면에서 그대로 시청·사용할 수 있습니다.",
                "주로 사용하지 않는 플랫폼을 꺼 두면 검색 결과를 더 깔끔하게 볼 수 있습니다.",
              ]}
            />
            <Item
              icon={<AddToPhotosIcon />}
              primary="채널 추가"
              secondary="검색 결과 목록에서 원하는 채널을 클릭하면 채널 목록에 추가됩니다."
            />
            <Item
              icon={<DeleteForeverIcon />}
              primary="채널 삭제"
              secondary={[
                "채널 목록에서 각 채널에 마우스를 올리면 나타나는 휴지통 아이콘을 클릭하여 삭제할 수 있습니다.",
                "모바일에서는 해당 위치를 터치하면 됩니다.",
              ]}
            />
            <Item
              icon={<DragIndicatorIcon />}
              primary="채널 배치 및 정렬"
              secondary={[
                "목록의 채널을 클릭하면 화면에 배치됩니다.",
                "배치된 채널은 드래그하여 순서를 변경할 수 있고, 다시 클릭하면 목록으로 돌아갑니다.",
                "목록에 대기 중인 채널은 시청자순(1순위), 채널명순(2순위)으로 자동 정렬됩니다.",
              ]}
            />
            <Item
              icon={<ImportExportIcon />}
              primary="채널 수동 추가"
              secondary={[
                "검색 상위 5개에 없는 채널은 설정 > 설정 동기화에서 직접 추가할 수 있습니다.",
                '채널 목록에 추가할 항목을 channels 항목에 "플랫폼명:채널ID": {} 형식으로 입력 후 저장하면 됩니다.',
                "채널ID는 각 채널의 URL에서 확인할 수 있습니다.",
                "유튜브의 경우 채널ID 또는 채널 핸들(ex. \"@골뱅이까지작성\") 모두 적용 가능하고, 핸들을 사용할 경우 적용 시 채널ID로 변환됩니다.",
                "트위치의 경우 채널 주소 끝의 로그인명(twitch.tv/로그인명)을 채널ID로 사용합니다.",
                "플랫폼명은 chzzk / soop / youtube / twitch 중 하나입니다.",
              ]}
            />
          </ManualSection>

          {/* 화면 레이아웃 */}
          <ManualSection title="화면 레이아웃">
            <Item
              icon={<AspectRatioIcon />}
              primary="화면 비율 선택 (↑ / ↓)"
              secondary={[
                "컨트롤러의 비율 버튼으로 전체 화면 비율(예: 16:9, 9:16)을 선택합니다.",
                "모바일에서는 기기 방향에 따라 자동 전환됩니다.",
              ]}
            />
            <Item
              icon={<ViewQuiltIcon />}
              primary="레이아웃 유형 선택 (1, 2, 3…)"
              secondary="배치된 방송 개수에 따라 선택 가능한 레이아웃이 버튼으로 표시됩니다."
            />
            <Item
              icon={<DragIndicatorIcon />}
              primary="방송 · 채팅창 위치 변경"
              secondary={[
                "채널을 드래그하여 빈 공간(Drop Zone)으로 옮기면 배치됩니다.",
                "이미 방송이 있는 공간으로 드래그하면 두 방송의 위치가 교체됩니다.",
                "채팅창도 동일하게 위치를 변경할 수 있습니다.",
              ]}
            />
          </ManualSection>

          {/* 컨트롤러 */}
          <ManualSection title="컨트롤러">
            <Item
              icon={<FormatIndentIncreaseIcon />}
              primary="사이드바 펴기/접기 (C)"
              secondary="컨트롤러 영역을 펴거나 접어 방송 화면을 넓게 볼 수 있습니다."
            />
            <Item
              icon={<SettingsIcon />}
              primary="설정 (S)"
              secondary={
                record
                  ? "테마, 화면, 녹화, 동기화 설정을 변경할 수 있습니다."
                  : "테마, 화면, 동기화 설정을 변경할 수 있습니다."
              }
            />
            <Item
              icon={<RefreshIcon />}
              primary="채널 정보 새로고침 (R)"
              secondary={[
                "모든 채널의 라이브 상태와 시청자 수를 즉시 갱신합니다.",
                `배치된 채널은 ${channelRefreshInterval}초, 목록의 채널은 10분마다 자동 갱신됩니다.`,
              ]}
            />
            {record && (
            <Item
              icon={<FiberManualRecordIcon />}
              primary="방송 화면 녹화 (O)"
              secondary={[
                "녹화 시작 시 브라우저 팝업에서 '이 탭'을 선택하면 방송 화면만 녹화됩니다.",
                "설정에서 '자동 녹화'를 켜면 1번 구역 채널이 라이브를 시작할 때 자동으로 녹화가 시작됩니다.",
                "설정의 '녹화 종료 기준'에서 전체 채널(모두 오프라인 시 종료), 1번 채널(1번 채널 오프라인 시 종료), 수동 종료(직접 종료) 중 선택할 수 있습니다.",
                <>
                  녹화 시작 시마다 뜨는 팝업이 번거롭다면, 브라우저 실행 옵션에{" "}
                  <Code>--auto-accept-this-tab-capture</Code> 를 추가해 팝업 없이 바로 '이 탭' 녹화가 시작되게 할 수 있습니다.
                  <Box component="ul" sx={{ m: 0, mt: 0.5, pl: "1.8rem", listStyleType: "circle" }}>
                    <Box component="li" sx={{ lineHeight: 1.7 }}>
                      적용 방법(Windows 크롬 기준): 크롬 바로가기에서 우클릭 &gt; 속성 &gt; '대상' 맨 뒤에 한 칸 띄우고{" "}
                      <Code>--auto-accept-this-tab-capture</Code> 를 붙여 저장한 뒤, 크롬을 완전히 종료하고 해당 바로가기로 다시 실행하면 적용됩니다.
                    </Box>
                    <Box component="li" sx={{ lineHeight: 1.7 }}>
                      이 옵션은 몽복뿐 아니라 모든 사이트의 '이 탭' 화면 공유 요청이 자동 수락되므로, 신뢰할 수 있는 환경에서만 사용하는 것을 권장합니다.
                    </Box>
                  </Box>
                </>,
                "녹화 파일은 인덱스 처리가 되어 있지 않아, 긴 영상의 경우 탐색(시간 이동)이 원활하지 않을 수 있습니다. 쾌적한 시청을 위해 별도의 인코딩 작업을 권장합니다.",
                <Box component="span" sx={{ color: pointColor === "default" ? "error.main" : "primary.main", fontWeight: 700 }}>
                  녹화된 영상의 모든 저작권은 해당 스트리머에게 있습니다. 무단 배포 및 공유를 엄격히 금하며, 반드시 개인 소장용으로만 이용해 주시기 바랍니다.
                </Box>,
              ]}
            />
            )}
            <Item
              icon={<CropPortraitIcon />}
              primary="리모컨 (별도 창으로 분리) (L)"
              secondary={[
                "컨트롤러(+설정)를 별도 창으로 분리해 리모컨처럼 사용할 수 있습니다.",
                "전체 화면은 브라우저 정책상 메인 창에서 F 키로 사용해야 합니다.",
              ]}
            />
            <Item
              icon={<FullscreenIcon />}
              primary="전체 화면 (F)"
              secondary="방송 화면을 전체 화면으로 전환합니다."
            />
          </ManualSection>

          {/* 참고사항 */}
          <ManualSection title="참고사항">
            <Item
              icon={
                <Box sx={{ width: 20, height: 20, borderRadius: "50%", background: PLATFORM_COLORS.soop.profile, mt: "0.2rem" }} />
              }
              primary="숲 (SOOP)"
              secondary="같은 방송을 동시에 두 곳에 띄울 수 없습니다. 방송 종료 시간은 API에서 제공하지 않아 '?'로 표시됩니다."
            />
            <Item
              icon={
                <Box sx={{ width: 20, height: 20, borderRadius: "50%", background: PLATFORM_COLORS.chzzk.profile, mt: "0.2rem" }} />
              }
              primary="치지직 (CHZZK)"
              secondary={[
                "라이브를 페이지 임베드 없이 전용 플레이어로 직접 재생해 가볍고, 실시간과의 지연이 약 3초로 짧습니다.",
                "화질은 기본 1080p로 시작하며, 플레이어 우측 하단의 화질 버튼에서 변경할 수 있습니다.",
                "일시정지 후 다시 재생하면 밀린 시간을 건너뛰고 자동으로 실시간 시점으로 이동합니다. 하단의 LIVE 뱃지를 눌러도 실시간으로 이동합니다.",
                "소리는 기본 켜짐이지만, 브라우저 자동재생 정책에 따라 음소거로 시작될 수 있습니다. 이때는 화면 클릭이나 키 입력 시 소리가 켜지며, 브라우저 사이트 설정에서 '소리'를 허용하면 항상 소리와 함께 시작됩니다.",
                "방송이 오프라인이면 채널 프로필과 함께 오프라인 화면이 표시됩니다.",
                "전용 플레이어 재생에 실패하면 치지직 페이지 전체를 불러오는 방식으로 자동 전환됩니다.",
              ]}
            />
            <Item
              icon={
                <Box sx={{ width: 20, height: 20, borderRadius: "50%", background: PLATFORM_COLORS.youtube.profile, mt: "0.2rem" }} />
              }
              primary="유튜브 (YouTube)"
              secondary={[
                "동시 라이브가 여러 개인 경우 시청자 수가 가장 많은 방송이 표시됩니다.",
                "라이브 VOD가 없거나 삭제된 경우 '최신 라이브 정보 없음'으로 표시됩니다.",
                "스트리밍 시간, 마지막 방송 시간, 채팅 데이터를 가져오려면 YouTube 채팅 서버를 실행해야 합니다. 아래 다운로드 버튼으로 받은 파일로 서버를 실행할 수 있습니다.",
              ]}
            />
            <Item
              icon={
                <Box sx={{ width: 20, height: 20, borderRadius: "50%", background: PLATFORM_COLORS.twitch.profile, mt: "0.2rem" }} />
              }
              primary="트위치 (Twitch)"
              secondary={[
                "채널 검색과 채팅 표시를 모두 지원합니다.",
                "수동 추가 시 채널ID는 채널 주소 끝의 로그인명(twitch.tv/로그인명)을 사용합니다.",
                "트위치 정책상 방송 영상 시작 전 광고가 재생될 수 있습니다.",
              ]}
            />
            <Item
              icon={<InfoIcon />}
              primary="채팅 작성 불가"
              secondary="채팅 참여는 각 플랫폼 사이트에서 직접 해야 합니다."
            />
            <Item
              icon={<InfoIcon />}
              primary="광고 및 성인 콘텐츠"
              secondary={[
                "보안 정책상 로그인이 차단되어, 구독 중이라도 광고가 나올 수 있고 19세 이상 콘텐츠는 시청할 수 없습니다.",
                "치지직 19세 방송은 아래 '치지직 로그인 연동 확장'을 설치하면 시청할 수 있습니다.",
              ]}
            />
            <Item
              icon={<InfoIcon />}
              primary="메모리 사용량"
              secondary="4~5개 채널 동시 시청 시 약 2~3GB의 메모리가 사용될 수 있습니다."
            />
          </ManualSection>

          {/* YouTube 채팅 서버 */}
          <ManualSection title={
            <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5 }}>
              <span>YouTube 채팅 서버</span>
              <Typography sx={{ color: "text.disabled", fontSize: "1.3rem", fontWeight: 600 }}>
                v{process.env.NEXT_PUBLIC_REQUIRED_SERVER_VERSION}
              </Typography>
            </Box>
          }>
            <Typography sx={{ fontSize: "1.35rem", color: "text.secondary", lineHeight: 1.7, mb: 3 }}>
              유튜브의 기술적인 구조상 브라우저에서 직접 채팅 데이터를 가져오는 데 한계가 있어, 이를 보조해주는 가벼운 서버 프로그램이 별도로 필요합니다. 아래 버튼으로 운영체제에 맞는 파일을 다운로드하여 실행해 주세요.
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
              {[
                { 
                  icon: <WindowsIcon />, 
                  label: "Windows", 
                  href: `/downloads/mongbok_youtube_chat_server_win-x64_v${process.env.NEXT_PUBLIC_REQUIRED_SERVER_VERSION}.zip` 
                },
                { 
                  icon: <AppleIcon />, 
                  label: "macOS", 
                  href: `/downloads/mongbok_youtube_chat_server_macos-x64_v${process.env.NEXT_PUBLIC_REQUIRED_SERVER_VERSION}.zip` 
                },
              ].map(({ icon, label, href }) => (
                <Button
                  key={label}
                  variant="outlined"
                  href={href}
                  download
                  startIcon={icon}
                  endIcon={<DownloadIcon />}
                  sx={{ fontSize: "1.3rem", py: 1, px: 2, textTransform: "none", borderRadius: "1rem" }}
                >
                  {label}
                </Button>
              ))}
            </Box>
            <Typography sx={{ fontSize: "1.2rem", color: "text.secondary", lineHeight: 1.7 }}>
              Windows는 Defender·백신 경고 시 예외 추가 후 실행하세요.
              macOS·Linux는 첫 실행 전{" "}
              <Code>chmod +x ./파일명</Code>
              {" "}으로 실행 권한을 부여해야 합니다.
            </Typography>
          </ManualSection>

          {/* 치지직 로그인 연동 확장 */}
          <ManualSection title={
            <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5 }}>
              <span>치지직 로그인 연동 확장</span>
              <Typography sx={{ color: "text.disabled", fontSize: "1.3rem", fontWeight: 600 }}>
                v{process.env.NEXT_PUBLIC_CHZZK_EXTENSION_VERSION}
              </Typography>
            </Box>
          }>
            <Typography sx={{ fontSize: "1.35rem", color: "text.secondary", lineHeight: 1.7, mb: 3 }}>
              치지직 19세 방송은 성인 인증된 계정으로 로그인해야 재생 정보를 받을 수 있는데, 몽복에서는 네이버 로그인을 직접 사용할 수 없습니다. 이 확장은 브라우저에 이미 로그인된 치지직 계정으로 방송 정보만 대신 조회해 몽복에 전달합니다. 로그인 정보(쿠키)는 읽거나 저장하지 않습니다.
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
              <Button
                variant="outlined"
                href={`/downloads/mongbok_chzzk_extension_v${process.env.NEXT_PUBLIC_CHZZK_EXTENSION_VERSION}.zip`}
                download
                endIcon={<DownloadIcon />}
                sx={{ fontSize: "1.3rem", py: 1, px: 2, textTransform: "none", borderRadius: "1rem" }}
              >
                확장 다운로드
              </Button>
            </Box>
            <Box
              component="ol"
              sx={{
                m: 0,
                pl: "2rem",
                "& li": { fontSize: "1.3rem", color: "text.secondary", lineHeight: 1.9 },
              }}
            >
              <li>다운로드한 파일의 압축을 풉니다.</li>
              <li>
                주소창에 <Code>chrome://extensions</Code>를 입력해 확장 프로그램 페이지를 열고, 우측 상단의 &apos;개발자 모드&apos;를 켭니다.
              </li>
              <li>
                &apos;압축해제된 확장 프로그램을 로드합니다&apos;를 눌러, 압축을 푼 <Code>mongbok_chzzk_extension</Code> 폴더를 선택합니다.
              </li>
              <li>같은 브라우저에서 성인 인증된 계정으로 치지직에 로그인합니다.</li>
              <li>몽복을 새로고침합니다.</li>
            </Box>
            <Typography sx={{ fontSize: "1.2rem", color: "text.secondary", lineHeight: 1.7, mt: 3 }}>
              크롬·엣지·웨일 등 크로미움 계열 데스크톱 브라우저에서만 사용할 수 있습니다.
            </Typography>
          </ManualSection>

          </>
        ) : (
          <UpdateHistory record={record} />
        )}

        <Typography
          sx={{
            textAlign: "center",
            color: "text.disabled",
            fontSize: "1.2rem",
            mt: 8,
            display: "none",
          }}
        >
          v{process.env.NEXT_PUBLIC_APP_VERSION}
        </Typography>
      </Box>
    </Box>
  );
}