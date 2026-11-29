"use client";

import { useSyncExternalStore } from "react";
import { Box, Typography, Chip } from "@mui/material";
import { CHANGELOG, LATEST_CHANGELOG_VERSION } from "@/data/changelog";
import ManualSection from "@/components/Manual/ManualSection";

// 업데이트 내역 '읽음' 표시 — 마지막으로 본 최신 버전을 localStorage에 둔다.
// 쿠키는 매 요청마다 서버로 전송되는데 서버가 쓸 일이 없는 값이라 localStorage가 맞다.
// 가이드 화면 안에서만 쓰는 값이라 atom으로 올리지 않는다 (설정 동기화 대상도 아님)
const CHANGELOG_SEEN_KEY = "changelogSeenVersion";
const CHANGELOG_SEEN_EVENT = "mongbok:changelog-seen";

const readChangelogSeen = () => {
  try {
    return window.localStorage.getItem(CHANGELOG_SEEN_KEY);
  } catch {
    return null;
  }
};

// storage 이벤트는 다른 탭에서 쓴 경우만 오므로, 같은 탭 반영용 커스텀 이벤트를 함께 구독
const subscribeChangelogSeen = (callback) => {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGELOG_SEEN_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGELOG_SEEN_EVENT, callback);
  };
};

// SSR·하이드레이션 중에는 '읽음'으로 간주 — 점이 깜빡였다 사라지는 것보다 늦게 뜨는 편이 낫다
const getServerSeen = () => LATEST_CHANGELOG_VERSION;

export const markChangelogSeen = () => {
  if (!LATEST_CHANGELOG_VERSION) return;
  try {
    window.localStorage.setItem(CHANGELOG_SEEN_KEY, LATEST_CHANGELOG_VERSION);
  } catch {}
  window.dispatchEvent(new Event(CHANGELOG_SEEN_EVENT));
};

export const useChangelogUnread = () => {
  const seenVersion = useSyncExternalStore(subscribeChangelogSeen, readChangelogSeen, getServerSeen);
  return LATEST_CHANGELOG_VERSION != null && seenVersion !== LATEST_CHANGELOG_VERSION;
};

const ITEM_FONT_SIZE = "1.3rem";
const ITEM_LINE_RATIO = 1.7;
const ITEM_LINE_HEIGHT = `calc(${ITEM_FONT_SIZE} * ${ITEM_LINE_RATIO})`;

const CHANGE_TYPES = {
  new: { label: "신규", color: "success" },
  improve: { label: "개선", color: "info" },
  fix: { label: "수정", color: "warning" },
};

export default function UpdateHistory({ record }) {
  const entries = CHANGELOG
    .map((entry) => ({ ...entry, items: entry.items.filter((item) => record || !item.record) }))
    .filter((entry) => entry.items.length > 0);

  return entries.map(({ version, date, items }) => (
    <ManualSection
      key={version}
      title={
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5 }}>
          <span>v{version}</span>
          <Typography sx={{ color: "text.disabled", fontSize: "1.3rem", fontWeight: 600 }}>
            {date}
          </Typography>
        </Box>
      }
    >
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none" }}>
        {items.map((item, i) => {
          const type = CHANGE_TYPES[item.type] ?? CHANGE_TYPES.improve;
          return (
            <Box
              component="li"
              key={i}
              sx={{ display: "flex", gap: 1.5, alignItems: "flex-start", mb: 1.5 }}
            >
              <Chip
                label={type.label}
                color={type.color}
                size="small"
                variant="outlined"
                // 태그 높이를 본문 한 줄 높이와 같게 맞춰, 본문이 여러 줄이어도 첫 줄과 수직 정렬되게 한다
                sx={{
                  fontSize: "1.1rem",
                  fontWeight: 700,
                  flexShrink: 0,
                  height: ITEM_LINE_HEIGHT,
                  border: "none",
                }}
              />
              <Typography sx={{ fontSize: ITEM_FONT_SIZE, color: "text.secondary", lineHeight: ITEM_LINE_RATIO }}>
                {item.text}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </ManualSection>
  ));
}
