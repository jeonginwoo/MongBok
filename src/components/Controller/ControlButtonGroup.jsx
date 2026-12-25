"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  Box,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Fullscreen as FullscreenIcon,
  Refresh as RefreshIcon,
  ChevronRight as ChevronRightIcon,
  ChevronLeft as ChevronLeftIcon,
  Settings as SettingsIcon,
  FiberManualRecord as FiberManualRecordIcon,
  CropPortrait as CropPortraitIcon,
} from "@mui/icons-material";
import { getLiveStatus } from "@/api/live";
import { useAtom, useSetAtom, useAtomValue } from "jotai";
import { styled } from "@mui/material/styles";
import {
  pointerEventsEnabledAtom,
  showCurrentTimeAtom,
  channelsAtom,
  controllerExpandedAtom,
  themeModeAtom,
  pointColorAtom,
  chatFontSizeAdjustmentAtom,
  recordAtom,
  autoRecordEnabledAtom,
  autoHideOfflineAtom,
  pinnedPlacementAtom,
  channelRefreshIntervalAtom,
  recordStopConditionAtom,
  ratioAtom,
  layoutTypeAtom,
  viewPresetsAtom,
  viewCountAtom,
  currentTimePositionAtom,
} from "@/atoms/setting";
import { isDraggingAtom, isRecordingAtom, recordingStartedAtAtom, settingsOpenAtom, controllerPopupOpenAtom } from "@/atoms/ui";
import { POINT_COLORS } from "@/data/color";
import { canvas, getVisibleLayoutKeys } from "@/data/canvas";
import { useLayoutManager } from "@/hooks/useLayoutManager";
import { syncPinnedOrder, applyPinned, toStoredChannels } from "@/utils/pinnedPlacement";

const iconStyle = { fontSize: "2.4rem" };

const HotkeySpan = styled(Box, {
  shouldForwardProp: (prop) => prop !== "pointcolor",
})(({ theme, pointcolor }) => ({
  color: pointcolor === "default" ? "#00bcd4" : theme.palette.primary.main,
  fontWeight: "bold",
}));

const rotate360 = {
  "0%": { transform: "rotate(0deg)" },
  "100%": { transform: "rotate(360deg)" },
};

// 남은 시간 표시: 1분 이상이면 분 단위(3m), 1분 미만이면 초 단위(10s)
const formatTimeLeft = (seconds) =>
  seconds >= 60 ? `${Math.floor(seconds / 60)}m` : `${seconds}s`;

// 녹화 경과 시간 "HH:MM:SS" — 장시간 녹화가 흔해 시간 자리는 잘리지 않게 둔다
const formatElapsed = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const tooltipSlotProps = {
  tooltip: {
    sx: {
      fontSize: "1.2rem",
    },
  },
};

export default function ControlButtonGroup({ fullscreen }) {
  const [controllerExpanded, setControllerExpanded] = useAtom(
    controllerExpandedAtom
  );
  const [refreshing, setRefreshing] = useState(false);
  const setPointerEventsEnabled = useSetAtom(pointerEventsEnabledAtom);
  const setShowCurrentTime = useSetAtom(showCurrentTimeAtom);
  const [channels, setChannels] = useAtom(channelsAtom);
  const [themeMode, setThemeMode] = useAtom(themeModeAtom);
  const pointColor = useAtomValue(pointColorAtom);
  const [chatFontSizeAdjustment, setChatFontSizeAdjustment] = useAtom(
    chatFontSizeAdjustmentAtom
  );
  const isDragging = useAtomValue(isDraggingAtom);
  const [settingsOpen, setSettingsOpen] = useAtom(settingsOpenAtom);
  // 배치된 채널 자동 갱신 주기(초) — 설정 동기화 channelRefreshInterval 키로만 조절
  const channelRefreshInterval = useAtomValue(channelRefreshIntervalAtom);
  const [timeToNextRefresh, setTimeToNextRefresh] = useState(channelRefreshInterval);
  const [timeToNextListRefresh, setTimeToNextListRefresh] = useState(600);
  // 수동 갱신 시 증가 → 자동 갱신 타이머 재시작
  const [refreshEpoch, setRefreshEpoch] = useState(0);
  const [isRecording, setIsRecording] = useAtom(isRecordingAtom);
  const recordingStartedAt = useAtomValue(recordingStartedAtAtom);
  // 툴팁의 경과 시간을 1초마다 갱신하기 위한 현재 시각 — 갱신은 인터벌 콜백에서만
  const [recordingNow, setRecordingNow] = useState(null);
  const [controllerPopupOpen, setControllerPopupOpen] = useAtom(controllerPopupOpenAtom);
  const record = useAtomValue(recordAtom);
  const autoRecordEnabled = useAtomValue(autoRecordEnabledAtom);
  const autoHideOffline = useAtomValue(autoHideOfflineAtom);
  const autoHideOfflineRef = useRef(autoHideOffline);
  useEffect(() => { autoHideOfflineRef.current = autoHideOffline; }, [autoHideOffline]);
  const [pinnedPlacement, setPinnedPlacement] = useAtom(pinnedPlacementAtom);
  const pinnedPlacementRef = useRef(pinnedPlacement);
  useEffect(() => { pinnedPlacementRef.current = pinnedPlacement; }, [pinnedPlacement]);
  const recordStopCondition = useAtomValue(recordStopConditionAtom);
  const recordStopConditionRef = useRef(recordStopCondition);
  useEffect(() => { recordStopConditionRef.current = recordStopCondition; }, [recordStopCondition]);
  // 채널별 직전 라이브 여부 (자동 녹화의 "방송 시작" 판정용)
  const prevLiveByKeyRef = useRef({});
  const isRecordingRef = useRef(isRecording);
  useEffect(() => { isRecordingRef.current = isRecording; }, [isRecording]);
  const channelsRef = useRef(channels);
  const refreshingRef = useRef(refreshing);
  useEffect(() => { channelsRef.current = channels; }, [channels]);
  useEffect(() => { refreshingRef.current = refreshing; }, [refreshing]);
  const rootRef = useRef(null);

  const hasUnzonedChannels = useMemo(
    () => Object.values(channels).some((c) => c.zoneId === null),
    [channels]
  );

  // 기억된 채널은 숨겨져 있어도 배치 채널과 같은 주기로 갱신해야 복귀를 제때 감지한다.
  // 그래서 배치 채널이 하나도 없어도(전부 오프라인으로 숨겨진 상태) 이 타이머는 돌아야 한다
  const hasZonedChannels = useMemo(
    () =>
      Object.values(channels).some(
        (c) => c.zoneId !== null || pinnedPlacement.includes(c.key)
      ),
    [channels, pinnedPlacement]
  );

  const ratio = useAtomValue(ratioAtom);
  const { selectRatio } = useLayoutManager();
  const layoutType = useAtomValue(layoutTypeAtom);
  const [, setViewPresets] = useAtom(viewPresetsAtom);
  const viewCount = useAtomValue(viewCountAtom);
  const setCurrentTimePosition = useSetAtom(currentTimePositionAtom);

  const activePointColor =
    POINT_COLORS[pointColor]?.[themeMode] || POINT_COLORS["default"][themeMode];

  // 현재 배치 기억: 순서 조작을 기억에 반영하고, 기억된 채널을 방송 상태에 맞춘다
  // (오프라인이면 복귀 대기로 내리고, 방송을 재개하면 기억한 순서로 되돌린다).
  // 갱신 경로(자동·수동·채팅 뷰·초기 로드)가 여러 곳이라 전환 시점마다 끼워 넣지 않고
  // 채널 상태를 보고 한 곳에서 처리한다
  useEffect(() => {
    if (pinnedPlacement.length === 0) return;

    const synced = syncPinnedOrder(pinnedPlacement, channels);
    if (synced !== pinnedPlacement) setPinnedPlacement(synced);

    const applied = applyPinned(channels, synced);
    if (applied !== channels) {
      setChannels((prev) => applyPinned(prev, synced));
      window.localStorage.setItem("channels", JSON.stringify(toStoredChannels(applied)));
    }
  }, [channels, pinnedPlacement, setChannels, setPinnedPlacement]);

  useEffect(() => {
    const channelList = Object.values(channels);
    const zone1Channel = channelList.find((c) => c.zoneId === 1);
    const prevLive = prevLiveByKeyRef.current;

    // 자동 녹화: 1번 자리에 있는 채널 "자신"이 오프라인 → 라이브가 되면 녹화 시작.
    // 자리 기준(1번 자리가 오프라인 → 라이브)으로 보면, 자동 숨김으로 다른 라이브 채널이
    // 1번을 채운 뒤 원래 채널이 복귀해도 자리는 계속 라이브라 재녹화가 걸리지 않는다.
    // 반대로 이미 방송 중인 채널을 1번으로 옮기기만 한 경우는 방송 시작이 아니므로 제외된다
    // (녹화 종료는 recordStopCondition 기준으로 useScreenRecorder / applyLiveStatusUpdate에서 처리)
    // 녹화 기능이 숨김 상태면 트리거하지 않는다 — 과거 설정으로 autoRecordEnabled가
    // 남아 있어도 보이지 않는 녹화가 시작되는 일이 없도록
    if (record && autoRecordEnabled) {
      if (zone1Channel?.isLive === true && prevLive[zone1Channel.key] === false) {
        setIsRecording(true);
      }
    }

    // 기억됐지만 아직 화면에 없는 채널은 라이브로 기록하지 않는다 — 복귀는 "라이브 확인 →
    // 재배치" 두 단계로 반영되므로, 재배치돼 1번에 들어오는 순간을 방송 시작으로 잡기 위함
    const nextLive = {};
    channelList.forEach((c) => {
      const awaitingRestore = !c.isVisible && pinnedPlacement.includes(c.key);
      nextLive[c.key] = !awaitingRestore && c.isLive === true;
    });
    prevLiveByKeyRef.current = nextLive;
  }, [channels, pinnedPlacement, record, autoRecordEnabled, setIsRecording]);

  const hasVisibleChannels = Object.values(channels).some((c) => c.isVisible);
  // 버튼이 숨김/비활성일 때는 단축키(O)로도 토글되지 않도록 버튼과 같은 조건을 공유
  const canToggleRecording = (record || isRecording) && (hasVisibleChannels || isRecording);

  const handleRecordButtonClick = useCallback(() => {
    setIsRecording((prev) => !prev);
  }, [setIsRecording]);

  // 접기/펴기 상태는 그대로 유지 — 팝업 초기 폭이 현재 접힘 상태를 반영하므로(page.jsx) 깜빡임 없음
  const handleToggleControllerPopup = useCallback(() => {
    setControllerPopupOpen((prev) => !prev);
  }, [setControllerPopupOpen]);

  const handleToggleController = useCallback(() => {
    setControllerExpanded((prev) => !prev);
  }, [setControllerExpanded]);

  const handleToggleTheme = useCallback(() => {
    setThemeMode(themeMode === "light" ? "dark" : "light");
  }, [themeMode, setThemeMode]);

  const handleTogglePointerEvents = useCallback(() => {
    setPointerEventsEnabled((prev) => !prev);
  }, [setPointerEventsEnabled]);

  const handleToggleCurrentTime = useCallback(() => {
    setShowCurrentTime((prev) => !prev);
  }, [setShowCurrentTime]);

  const handleToggleCurrentTimePosition = useCallback(() => {
    setCurrentTimePosition((prev) => prev === "left" ? "right" : "left");
  }, [setCurrentTimePosition]);

  const handleChangeChatFontSize = useCallback((event, newValue) => {
    setChatFontSizeAdjustment(newValue);
  }, [setChatFontSizeAdjustment]);

  const applyLiveStatusUpdate = useCallback((channelKey, liveStatus) => {
    // 녹화 종료 기준이 "1번 채널"일 때, autoHideOffline에 의해 zone이 재배치되기 전에
    // zone 1 채널의 오프라인 전환을 감지하여 녹화를 먼저 중지
    if (recordStopConditionRef.current === "zone1" && isRecordingRef.current) {
      const current = channelsRef.current[channelKey];
      if (current && current.isLive === true && liveStatus.isLive === false && current.zoneId === 1) {
        setIsRecording(false);
      }
    }

    setChannels((prev) => {
      const prevChannel = prev[channelKey];
      if (!prevChannel) return prev;

      const wasLive = prevChannel.isLive === true;
      const isNowOffline = liveStatus.isLive === false;

      if (autoHideOfflineRef.current && wasLive && isNowOffline && prevChannel.zoneId !== null) {
        const updated = structuredClone(prev);
        updated[channelKey] = { ...updated[channelKey], ...liveStatus, isVisible: false, zoneId: null };

        const visibleList = Object.values(updated)
          .filter((c) => c.isVisible)
          .sort((a, b) => (a.zoneId ?? Infinity) - (b.zoneId ?? Infinity));
        visibleList.forEach((c, index) => { updated[c.key].zoneId = index + 1; });

        window.localStorage.setItem(
          "channels",
          JSON.stringify(
            Object.fromEntries(
              Object.entries(updated).map(([key, ch]) => [key, { zoneId: ch.zoneId }])
            )
          )
        );
        return updated;
      }

      return { ...prev, [channelKey]: { ...prev[channelKey], ...liveStatus } };
    });
  }, [setChannels, setIsRecording]);

  const handleRefresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    setTimeToNextRefresh(channelRefreshInterval);
    setRefreshEpoch((prev) => prev + 1);

    try {
      const entries = Object.entries(channels);
      await Promise.all(
        entries.map(async ([channelKey, item]) => {
          try {
            const liveStatus = await getLiveStatus(item.id, item.platform);
            applyLiveStatusUpdate(channelKey, liveStatus);
          } catch (err) {
            console.error(`⚠️ ${item.id} 라이브 상태 갱신 실패:`, err);
          }
        })
      );
    } finally {
      setTimeout(() => setRefreshing(false), 750);
    }
  }, [channels, refreshing, applyLiveStatusUpdate, channelRefreshInterval]);

  // zoneId가 부여된 채널 + 기억된(복귀 대기) 채널 갱신 (자동, 주기는 channelRefreshInterval 설정값)
  const handleAutoRefreshZoned = useCallback(async () => {
    if (refreshingRef.current) return;
    setRefreshing(true);
    setTimeToNextRefresh(channelRefreshInterval);

    try {
      const entries = Object.entries(channelsRef.current).filter(
        ([key, item]) => item.zoneId !== null || pinnedPlacementRef.current.includes(key)
      );
      await Promise.all(
        entries.map(async ([channelKey, item]) => {
          try {
            const liveStatus = await getLiveStatus(item.id, item.platform);
            applyLiveStatusUpdate(channelKey, liveStatus);
          } catch (err) {
            console.error(`⚠️ ${item.id} 라이브 상태 갱신 실패:`, err);
          }
        })
      );
    } finally {
      setTimeout(() => setRefreshing(false), 750);
    }
  }, [applyLiveStatusUpdate, channelRefreshInterval]); // channels/refreshing은 ref로 참조하므로 deps 불필요

  // zoneId가 없는 채널만 갱신 (자동 10분 주기)
  const handleAutoRefreshUnzoned = useCallback(async () => {
    if (refreshingRef.current) return;
    setRefreshing(true);
    setTimeToNextListRefresh(600);

    try {
      // 기억된 채널은 배치 채널 쪽 주기로 갱신하므로 여기서는 제외
      const entries = Object.entries(channelsRef.current).filter(
        ([key, item]) => item.zoneId === null && !pinnedPlacementRef.current.includes(key)
      );
      await Promise.all(
        entries.map(async ([channelKey, item]) => {
          try {
            const liveStatus = await getLiveStatus(item.id, item.platform);
            setChannels((prev) => {
              // 갱신 도중 채널이 삭제/교체된 경우 무시 (유령 채널 생성 방지)
              if (!prev[channelKey]) return prev;
              return { ...prev, [channelKey]: { ...prev[channelKey], ...liveStatus } };
            });
          } catch (err) {
            console.error(`⚠️ ${item.id} 라이브 상태 갱신 실패:`, err);
          }
        })
      );
    } finally {
      setTimeout(() => setRefreshing(false), 750);
    }
  }, [setChannels]); // channels/refreshing은 ref로 참조하므로 deps 불필요

  // zoneId 채널: channelRefreshInterval초마다 자동 갱신
  // (수동 갱신 시 refreshEpoch 증가, 주기 설정 변경 시에도 타이머 재시작)
  useEffect(() => {
    if (!hasZonedChannels) return;

    // 인터벌이 새로 시작되므로 카운트다운도 함께 리셋
    setTimeToNextRefresh(channelRefreshInterval);

    const interval = setInterval(() => {
      handleAutoRefreshZoned();
    }, channelRefreshInterval * 1000);

    return () => clearInterval(interval);
  }, [handleAutoRefreshZoned, hasZonedChannels, refreshEpoch, channelRefreshInterval]);

  // zoneId 없는 채널: 10분마다 자동 갱신
  useEffect(() => {
    if (!hasUnzonedChannels) return;

    // 인터벌이 새로 시작되므로 카운트다운도 함께 리셋
    setTimeToNextListRefresh(600);

    const interval = setInterval(() => {
      handleAutoRefreshUnzoned();
    }, 600000);

    return () => clearInterval(interval);
  }, [handleAutoRefreshUnzoned, hasUnzonedChannels]);

  useEffect(() => {
    if (Object.keys(channels).length === 0) return;

    const countdownInterval = setInterval(() => {
      setTimeToNextRefresh((prev) => (prev > 0 ? prev - 1 : 0));
      setTimeToNextListRefresh((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, [channels]);

  // 녹화 중에만 1초 틱 — 툴팁 경과 시간의 유일한 갱신원
  useEffect(() => {
    if (!recordingStartedAt) return;

    const interval = setInterval(() => {
      setRecordingNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, [recordingStartedAt]);

  const recordingElapsed = recordingStartedAt
    ? Math.max(0, Math.floor(((recordingNow ?? recordingStartedAt) - recordingStartedAt) / 1000))
    : 0;
  const recordTooltip = !isRecording
    ? "녹화"
    : recordingStartedAt
      ? `녹화중 ${formatElapsed(recordingElapsed)}`
      : "녹화중";

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
      )
        return;
      if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey)
        return;
      if (isDragging) return;

      const key = event.key.toUpperCase();
      switch (key) {
        case "C":
          event.preventDefault();
          handleToggleController();
          break;
        case "S":
          event.preventDefault();
          setSettingsOpen((prev) => !prev);
          break;
        case "M":
          event.preventDefault();
          handleToggleTheme();
          break;
        case "T":
          event.preventDefault();
          handleToggleCurrentTime();
          break;
        case "P":
          event.preventDefault();
          if (viewCount > 0) handleToggleCurrentTimePosition();
          break;
        case "V":
          event.preventDefault();
          handleTogglePointerEvents();
          break;
        case "R":
          event.preventDefault();
          handleRefresh();
          break;
        case "F":
          event.preventDefault();
          fullscreen();
          break;
        case "O":
          event.preventDefault();
          if (canToggleRecording) handleRecordButtonClick();
          break;
        case "L":
          event.preventDefault();
          handleToggleControllerPopup();
          break;
        case "ARROWUP":
        case "ARROWDOWN": {
          event.preventDefault();
          const landscapeRatios = Object.entries(canvas)
            .filter(([, orientations]) => orientations.landscape)
            .map(([group]) => `${group}-landscape`);
          const portraitRatios = Object.entries(canvas)
            .filter(([, orientations]) => orientations.portrait)
            .map(([group]) => `${group}-portrait`);
          const allRatios = [...landscapeRatios, ...portraitRatios];
          const currentIndex = allRatios.indexOf(ratio);
          if (currentIndex === -1) return;
          let nextIndex;
          if (key === 'ARROWDOWN') {
            nextIndex = (currentIndex + 1) % allRatios.length;
          } else {
            nextIndex = (currentIndex - 1 + allRatios.length) % allRatios.length;
          }
          const nextRatio = allRatios[nextIndex];
          if (nextRatio !== ratio) {
            selectRatio(nextRatio);
          }
          break;
        }
        case "ARROWRIGHT":
          event.preventDefault();
          if (chatFontSizeAdjustment < 10) {
            handleChangeChatFontSize(null, chatFontSizeAdjustment + 1);
          }
          break;
        case "ARROWLEFT":
          event.preventDefault();
          if (chatFontSizeAdjustment > -10) {
            handleChangeChatFontSize(null, chatFontSizeAdjustment - 1);
          }
          break;
        default: {
          const keyNumber = parseInt(event.key, 10);
          if (!isNaN(keyNumber)) {
            const [ratioKey] = ratio.split("-");
            const currentLayouts = canvas[ratioKey]?.[ratio.split("-")[1]]?.layouts?.[viewCount];
            if (!currentLayouts) return;
            const layoutKeys = getVisibleLayoutKeys(currentLayouts);
            let targetIndex;
            if (keyNumber === 0 && layoutKeys.length > 0) {
              targetIndex = layoutKeys.length - 1;
            } else if (keyNumber > 0 && keyNumber <= layoutKeys.length) {
              targetIndex = keyNumber - 1;
            } else {
              return;
            }
            const targetLayout = layoutKeys[targetIndex];
            if (targetLayout !== layoutType) {
              const historyKey = `${ratio}-${viewCount}`;
              setViewPresets((prev) => ({
                ...prev,
                [historyKey]: { ...prev[historyKey], layoutType: targetLayout },
              }));
            }
          }
          break;
        }
      }
    };

    // 메인 창 + (리모컨으로 분리된 경우) 컴포넌트가 올라간 팝업 창 양쪽에 등록.
    // 같은 창이면 Set이 중복을 제거하므로 핸들러가 두 번 실행되지 않는다.
    const targets = new Set([window]);
    const ownerWin = rootRef.current?.ownerDocument?.defaultView;
    if (ownerWin) targets.add(ownerWin);
    targets.forEach((t) => t.addEventListener("keydown", handleKeyDown));
    return () => targets.forEach((t) => t.removeEventListener("keydown", handleKeyDown));
  }, [
    controllerPopupOpen,
    handleToggleController,
    setSettingsOpen,
    handleToggleTheme,
    handleToggleCurrentTime,
    handleToggleCurrentTimePosition,
    handleTogglePointerEvents,
    handleRefresh,
    fullscreen,
    canToggleRecording,
    handleRecordButtonClick,
    handleToggleControllerPopup,
    isDragging,
    chatFontSizeAdjustment,
    handleChangeChatFontSize,
    ratio,
    selectRatio,
    viewCount,
    layoutType,
    setViewPresets,
  ]);

  return (
    <Box
      ref={rootRef}
      sx={{
        display: "flex",
        justifyContent: "space-between",
      }}
    >
      <Tooltip
        slotProps={tooltipSlotProps}
        title={
          <>
            {controllerExpanded ? "접기" : "펴기"}{" "}
            <HotkeySpan component="span" pointcolor={pointColor}>(C)</HotkeySpan>
          </>
        }
      >
        <span>
          <IconButton onClick={handleToggleController}>
            {controllerExpanded ? (
              <ChevronRightIcon sx={iconStyle} />
            ) : (
              <ChevronLeftIcon sx={iconStyle} />
            )}
          </IconButton>
        </span>
      </Tooltip>

      <Box sx={{ display: "flex", alignItems: "center" }}>
        <Tooltip
          slotProps={tooltipSlotProps}
          placement="top"
          title={
            <>
              설정{" "}
              <HotkeySpan component="span" pointcolor={pointColor}>(S)</HotkeySpan>
            </>
          }
        >
          <IconButton
            onClick={() => setSettingsOpen((prev) => !prev)}
          >
            <SettingsIcon sx={{ ...iconStyle, color: settingsOpen ? activePointColor : undefined }} />
          </IconButton>
        </Tooltip>

        {controllerExpanded && (
          <>
            <Tooltip
              slotProps={tooltipSlotProps}
              title={
                <>
                  채널 정보 갱신{" "}
                  <HotkeySpan component="span" pointcolor={pointColor}>(R)</HotkeySpan>
                  {hasZonedChannels ? (
                    <>{" "}{formatTimeLeft(timeToNextRefresh)}</>
                  ) : hasUnzonedChannels ? (
                    <>{" "}{formatTimeLeft(timeToNextListRefresh)}</>
                  ) : null}
                </>
              }
            >
              <span>
                <IconButton
                  onClick={handleRefresh}
                  disabled={refreshing || Object.keys(channels).length === 0}
                  sx={{
                    "& .MuiSvgIcon-root": refreshing
                      ? {
                        animation: "rotate360 0.750s ease-in-out",
                        "@keyframes rotate360": rotate360,
                      }
                      : {},
                    "&.Mui-disabled .MuiSvgIcon-root": refreshing && { color: "primary.main" },
                  }}
                >
                  <RefreshIcon sx={iconStyle} />
                </IconButton>
              </span>
            </Tooltip>

            {/* 녹화 버튼 — 기능 숨김 상태여도 녹화가 진행 중이면 종료 수단으로 계속 노출 */}
            {(record || isRecording) && (
              <Tooltip
                slotProps={tooltipSlotProps}
                title={
                  <>
                    {recordTooltip}{" "}
                    <HotkeySpan component="span" pointcolor={pointColor}>(O)</HotkeySpan>
                  </>
                }
              >
                <span>
                  <IconButton
                    onClick={handleRecordButtonClick}
                    disabled={!canToggleRecording}
                    sx={{
                      "& .MuiSvgIcon-root": {
                        color: isRecording
                          ? (pointColor === 'default' ? "red" : "primary.main")
                          : "inherit",
                      },
                    }}
                  >
                    <FiberManualRecordIcon sx={iconStyle} />
                  </IconButton>
                </span>
              </Tooltip>
            )}

            <Tooltip
              slotProps={tooltipSlotProps}
              title={
                <>
                  {controllerPopupOpen ? "리모컨 닫기" : "리모컨 분리"}{" "}
                  <HotkeySpan component="span" pointcolor={pointColor}>(L)</HotkeySpan>
                </>
              }
            >
              <IconButton onClick={handleToggleControllerPopup}>
                <CropPortraitIcon sx={{ ...iconStyle, color: controllerPopupOpen ? activePointColor : undefined }} />
              </IconButton>
            </Tooltip>

            <Tooltip
              slotProps={tooltipSlotProps}
              title={
                controllerPopupOpen ? (
                  "전체화면은 메인 창에서 F키로 사용"
                ) : (
                  <>
                    전체화면{" "}
                    <HotkeySpan component="span" pointcolor={pointColor}>(F)</HotkeySpan>
                  </>
                )
              }
            >
              <span>
                <IconButton
                  onClick={fullscreen}
                  disabled={
                    controllerPopupOpen ||
                    Object.values(channels).filter(c => c.isVisible).length === 0
                  }
                >
                  <FullscreenIcon sx={iconStyle} />
                </IconButton>
              </span>
            </Tooltip>
          </>
        )}
      </Box>
    </Box>
  );
}