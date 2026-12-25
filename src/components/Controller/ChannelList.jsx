"use client";

import React, { useState } from "react";
import {
  DndContext,
  closestCenter,
  DragOverlay,
  useSensor,
  useSensors,
  MouseSensor,
  TouchSensor,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { List, ListItem, Divider, Box } from "@mui/material";
import { alpha } from "@mui/material/styles";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ChannelInfo from "@/components/Info/ChannelInfo/ChannelListChannelInfo";

import { canvas } from "@/data/canvas";
import { updatePreferences } from "@/utils/preferences";
import { useAtom, useSetAtom, useAtomValue } from "jotai";
import {
  channelsAtom,
  controllerExpandedAtom,
  ratioAtom,
  pinnedPlacementAtom,
} from "@/atoms/setting";
import { RESET } from "jotai/utils";
import { snackbarAtom, openChannelTooltipKeyAtom } from "@/atoms/ui";

// 묶음 테두리 곡률 — 안쪽 항목(높이 5.6rem 알약, 반지름 2.8rem)과 동심원이 되도록
// 항목 반지름 + 틈(0.5rem) + 테두리(0.1rem)로 맞춘다. 같은 값이면 모서리에서 틈이 벌어져 어긋나 보인다
const GROUP_OUTLINE_RADIUS = "3.4rem";

export default function ChannelList() {
  const [activeId, setActiveId] = useState(null);
  const [channels, setChannels] = useAtom(channelsAtom);
  const setSnackbar = useSetAtom(snackbarAtom);
  const setOpenTooltipKey = useSetAtom(openChannelTooltipKeyAtom);
  const controllerExpanded = useAtomValue(controllerExpandedAtom);
  const ratioKey = useAtomValue(ratioAtom);
  const [pinnedPlacement, setPinnedPlacement] = useAtom(pinnedPlacementAtom);

  const [ratio, orientation] = ratioKey.split("-");
  const maxViewCount = canvas[ratio]?.[orientation]?.maxViewCount ?? 1;

  const channelArray = React.useMemo(
    () =>
      Object.values(channels).sort(
        (a, b) => (a.zoneId ?? Infinity) - (b.zoneId ?? Infinity)
      ),
    [channels]
  );

  const visible = channelArray.filter((c) => c.isVisible);
  // 전부 오프라인으로 숨겨져 배치된 채널이 없을 때는 감쌀 대상이 없으므로 테두리를 그리지 않는다
  const pinnedOutline = pinnedPlacement.length > 0 && visible.length > 0;
  const hidden = channelArray.filter((c) => !c.isVisible);
  // 복귀 대기: 배치 기억에 들어 있지만 오프라인으로 숨겨진 채널 (기억한 배치 순서대로).
  // 시청자 수 0이라 일반 목록에서는 맨 아래로 밀려 스크롤 밖에 가려지므로 따로 묶어 위에 고정한다
  const awaitingRestore = pinnedPlacement
    .map((key) => channels[key])
    .filter((c) => c && !c.isVisible);

  const sortedHidden = React.useMemo(() => {
    return hidden.filter((c) => !pinnedPlacement.includes(c.key)).sort((a, b) => {
      if (!!a._loading !== !!b._loading) {
        return a._loading ? 1 : -1;
      }
      if ((b.userCount ?? 0) !== (a.userCount ?? 0)) {
        return (b.userCount ?? 0) - (a.userCount ?? 0);
      }
      return (a.name || "").localeCompare(b.name || "");
    });
  }, [hidden, pinnedPlacement]);

  const activeChannel = activeId
    ? channelArray.find((c) => c.key === activeId)
    : null;

  const handleDragEnd = ({ active, over }) => {
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const oldIndex = visible.findIndex((c) => c.key === active.id);
    const newIndex = visible.findIndex((c) => c.key === over.id);
    const reordered = arrayMove(visible, oldIndex, newIndex);

    setChannels((prev) => {
      const updated = structuredClone(prev);

      reordered.forEach((c, i) => {
        const zoneId = i + 1;
        updated[c.key].zoneId = zoneId;
      });

      hidden.forEach((c) => {
        updated[c.key].zoneId = null;
      });

      window.localStorage.setItem(
        "channels",
        JSON.stringify(
          Object.fromEntries(
            Object.entries(updated).map(([key, ch]) => [
              key,
              { zoneId: ch.zoneId },
            ])
          )
        )
      );

      return updated;
    });
  };

  const handleToggle = (channelKey) => {
    // 배치 기억이 켜져 있으면 직접 배치하거나 내리는 조작을 기억 대상에 그대로 반영한다 (기능은 유지).
    const target = channels[channelKey];
    if (target && pinnedPlacement.length > 0) {
      if (pinnedPlacement.includes(channelKey)) {
        // 내린 채널을 기억에 남겨 두면 방송 중이라는 이유로 곧바로 다시 배치되므로 기억에서 뺀다.
        // 마지막 채널까지 빠지면 기억할 것이 없으니 꺼진다 (빈 배열 = 꺼짐)
        const remaining = pinnedPlacement.filter((key) => key !== channelKey);
        setPinnedPlacement(remaining.length > 0 ? remaining : RESET);
        // 복귀 대기 채널은 이미 목록에 내려가 있어 기억에서 빼는 것으로 끝난다
        if (!target.isVisible) return;
      } else if (!target.isVisible) {
        // 복귀 대기 채널도 돌아오면 자리를 차지하므로, 배치 수가 아니라 기억한 수로 막는다
        if (pinnedPlacement.length >= maxViewCount) {
          setSnackbar({
            open: true,
            message: `표시 가능한 채널은 복귀 대기를 포함해 최대 ${maxViewCount}개입니다.`,
            severity: "warning",
          });
          return;
        }
        setPinnedPlacement([...pinnedPlacement, channelKey]);
        // 방송 중이 아닌 채널은 배치하지 않고 복귀 대기로만 둔다 — 방송을 시작하면 복구 로직이 배치한다.
        // 상태를 아직 모르는 채널(로딩 중)도 같은 경로로 보내 라이브가 확인되면 배치되게 한다
        if (target.isLive !== true) return;
      }
    }

    setChannels((prev) => {
      const updated = structuredClone(prev);
      const target = updated[channelKey];

      const currentVisibleCount = Object.values(updated).filter(
        (c) => c.isVisible && c.key !== channelKey
      ).length;

      if (!target.isVisible) {
        if (currentVisibleCount >= maxViewCount) {
          setSnackbar({
            open: true,
            message: `표시 가능한 채널은 최대 ${maxViewCount}개입니다.`,
            severity: "warning",
          });
          return prev;
        }
        target.isVisible = true;
        target.zoneId = Infinity;
      } else {
        target.isVisible = false;
        target.zoneId = null;
      }

      const visibleList = Object.values(updated)
        .filter((c) => c.isVisible)
        .sort((a, b) => (a.zoneId ?? Infinity) - (b.zoneId ?? Infinity));

      visibleList.forEach((c, index) => {
        updated[c.key].zoneId = index + 1;
      });

      window.localStorage.setItem(
        "channels",
        JSON.stringify(
          Object.fromEntries(
            Object.entries(updated).map(([key, ch]) => [
              key,
              { zoneId: ch.zoneId },
            ])
          )
        )
      );

      return updated;
    });
  };

  const handleDelete = async (channelKey) => {
    // 삭제된 채널만 기억에서 빼고 나머지 배치 기억은 유지
    if (pinnedPlacement.includes(channelKey)) {
      const remaining = pinnedPlacement.filter((key) => key !== channelKey);
      setPinnedPlacement(remaining.length > 0 ? remaining : RESET);
    }

    setChannels((prev) => {
      const updated = structuredClone(prev);
      delete updated[channelKey];

      const storeObj = Object.fromEntries(
        Object.entries(updated).map(([key, ch]) => [
          key,
          { zoneId: ch.zoneId },
        ])
      );
      
      updatePreferences({ channels: storeObj });

      return updated;
    });
  };

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 10,
      },
      pointerType: "mouse",
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 10,
      },
    })
  );

  return (
    <Box
      // 개별 툴팁이 mouseleave를 놓쳐 남아 있어도, 목록 영역을 벗어나는 순간 강제로 닫는다
      // (툴팁은 disableInteractive라 포인터가 툴팁 위로 올라가 목록을 벗어난 것으로 오판될 일 없음)
      onMouseLeave={() => setOpenTooltipKey(null)}
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={(e) => setActiveId(e.active.id)}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={visible.map((c) => c.key)}
          strategy={verticalListSortingStrategy}
        >
          {/* 배치 기억이 켜져 있으면 배치된 채널 묶음을 테두리로 감싸 표시한다.
              좌우는 mx(6px) + 테두리(0.1rem) + px(0.5rem)로 기존 여백(12px)과 같게 맞춰
              켜고 끌 때 항목 폭이 변하지 않게 한다 */}
          <Box
            sx={{
              mx: 0.75,
              px: "0.5rem",
              // 위아래 틈도 좌우(0.5rem)와 같게 — 아래쪽은 마지막 항목의 mb가 틈이 된다
              pt: pinnedOutline ? "0.5rem" : 0,
              mb: pinnedOutline ? 1 : 0,
              "& li:last-of-type": { mb: pinnedOutline ? "0.5rem" : 1 },
              border: "0.1rem solid",
              borderColor: pinnedOutline ? "primary.main" : "transparent",
              borderRadius: GROUP_OUTLINE_RADIUS,
              transition: "border-color 0.2s ease, padding 0.2s ease, margin 0.2s ease",
            }}
          >
            <List sx={{ p: 0 }}>
              {visible.map((channel) => (
                <SortableItem
                  key={channel.key}
                  channel={channel}
                  onToggle={handleToggle}
                />
              ))}
            </List>
          </Box>
        </SortableContext>

        <DragOverlay adjustScale={false}>
          {activeChannel ? (
            <ListItem
              sx={{
                padding: controllerExpanded ? "0 1.3rem 0 0" : "0",
                overflow: "hidden",
                border: (theme) =>
                  `0.1rem solid ${
                    theme.palette.platform[activeChannel.platform]?.main ?? theme.palette.divider
                  }`,
                borderRadius: "10rem",
                background: (theme) => theme.palette.background.level5,
                cursor: "grabbing",
                boxShadow: (theme) =>
                  `0 0 1rem ${
                    theme.palette.platform[activeChannel.platform]?.shadow ?? "transparent"
                  }`,
              }}
            >
              <ChannelInfo channel={activeChannel} isDragging={true} />
            </ListItem>
          ) : null}
        </DragOverlay>
      </DndContext>

      <Divider sx={{ mt: 1, mb: 2, mx: 1.5, fontSize: "1.2rem", color: "text.disabled", borderColor: "border.primary", userSelect: "none" }}>
        {visible.length} / {maxViewCount}
      </Divider>

      {/* 복귀 대기 묶음 — 배치된 채널 묶음과 같은 모양에 점선 테두리. 스크롤 영역 밖에 둬 항상 보이게 한다 */}
      {awaitingRestore.length > 0 && (
        <Box
          sx={{
            mx: 0.75,
            px: "0.5rem",
            pt: "0.5rem",
            mb: 1,
            "& li:last-of-type": { mb: "0.5rem" },
            border: "0.1rem dashed",
            borderColor: "primary.main",
            borderRadius: GROUP_OUTLINE_RADIUS,
            flexShrink: 0,
          }}
        >
          <List disablePadding>
            {awaitingRestore.map((channel) => (
              <HiddenItem
                key={channel.key}
                channel={channel}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            ))}
          </List>
        </Box>
      )}

      {sortedHidden.length > 0 && (
        <>
          <Box
            sx={{
              flexGrow: 1,
              pr: 1,
              pl: 1.5,
              overflowY: "scroll",
            }}
          >
            <List disablePadding>
              {sortedHidden.map((channel) => (
                <HiddenItem
                  key={channel.key}
                  channel={channel}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                />
              ))}
            </List>
          </Box>
        </>
      )}
    </Box>
  );
}

function SortableItem({ channel, onToggle }) {
  const controllerExpanded = useAtomValue(controllerExpandedAtom);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: channel.key });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || "transform 200ms ease",
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <ListItem
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={() => onToggle(channel.key)}
      sx={{
        position: "relative",
        mb: 1,
        padding: controllerExpanded ? "0 1.3rem 0 0" : "0",
        overflow: "hidden",
        borderRadius: "10rem",
        backgroundColor: "background.level4",
        border: "0.1rem solid",
        borderColor: "border.tertiary",
        transition: "all 0.2s ease",
        cursor: "grab",
        "&:hover .drag-handle-area": {
          opacity: 1,
          transform: "translateX(0)",
        },
      }}
    >
      <ChannelInfo channel={channel} />
    </ListItem>
  );
}

function HiddenItem({ channel, onToggle, onDelete }) {
  const controllerExpanded = useAtomValue(controllerExpandedAtom);

  return (
    <ListItem
      onClick={() => onToggle(channel.key)}
      sx={{
        position: "relative",
        padding: controllerExpanded ? "0 1.3rem 0 0" : "0",
        overflow: "hidden",
        borderRadius: "10rem",
        mb: 1,
        backgroundColor: "background.level3",
        border: "0.1rem solid",
        borderColor: "border.quaternary",
        opacity: 1,
        cursor: "pointer",
        "&:hover": {
          backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.1),
          borderColor: (theme) => alpha(theme.palette.primary.main, 0.1),
          "& .delete-icon": {
            opacity: 0.5,
          },
        },
        WebkitTapHighlightColor: "transparent",
      }}
    >
      {controllerExpanded && (
        <DeleteOutlineIcon
          className="delete-icon"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(channel.key);
          }}
          sx={{
            zIndex: 10,
            position: "absolute",
            right: "0.7rem",
            fontSize: 18,
            cursor: "pointer",
            color: "text.quaternary",
            opacity: 0,
            "&:hover": {
              color: "common.redHover",
              opacity: 0.5 + " !important",
            },
          }}
        />
      )}
      <ChannelInfo channel={channel} />
    </ListItem>
  );
}
