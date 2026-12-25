// "현재 배치 기억" — 켜는 시점에 화면에 배치돼 있던 채널 키를 배치 순서대로 기억해 두고
// (pinnedPlacementAtom), 오프라인 자동 숨김으로 내려간 채널이 방송을 재개하면 그 순서대로 되돌린다.
// 여기 함수들은 전부 순수 함수 — 바뀐 것이 없으면 입력 참조를 그대로 돌려줘 호출부가 변경 여부를 판별한다.

const byZone = (a, b) => (a.zoneId ?? Infinity) - (b.zoneId ?? Infinity);

// 화면에 배치된 채널 키를 배치 번호 순으로
export const getPlacedKeys = (channels) =>
  Object.values(channels)
    .filter((c) => c.isVisible)
    .sort(byZone)
    .map((c) => c.key);

// localStorage "channels"에 저장하는 형태({ 키: { zoneId } })
export const toStoredChannels = (channels) =>
  Object.fromEntries(
    Object.entries(channels).map(([key, ch]) => [key, { zoneId: ch.zoneId ?? null }])
  );

// 사용자가 배치 순서를 직접 바꾼 경우 기억한 순서에 반영한다.
// 숨겨진(복귀 대기) 채널의 자리는 그대로 두고, 화면에 보이는 채널끼리만 현재 순서로 바꿔 넣는다.
// 이렇게 하지 않으면 다음 숨김/복귀 때 기억한 순서로 재정렬되면서 사용자가 바꾼 순서가 되돌아간다
export const syncPinnedOrder = (pinned, channels) => {
  if (pinned.length === 0) return pinned;

  const placed = getPlacedKeys(channels).filter((key) => pinned.includes(key));
  let cursor = 0;
  const next = pinned.map((key) => (channels[key]?.isVisible ? placed[cursor++] : key));

  return next.every((key, i) => key === pinned[i]) ? pinned : next;
};

// 기억된 채널 중 오프라인으로 확인됐는데 화면에 남아 있는 채널을 목록으로 내린다 (복귀 대기).
// 자동 숨김은 방송 중 → 오프라인 전환만 보기 때문에, 켜는 시점에 이미 오프라인이었거나
// 앱을 닫아 둔 사이 방송이 끝난 채널은 화면에 남는다 — 그 빈틈을 상태 기준으로 메운다.
// lastRefreshed가 없으면 상태 조회에 성공한 적이 없는 것(초기값 isLive: false)이라 오프라인으로 단정하지 않는다
const hideOfflinePinned = (channels, pinned) => {
  const toHide = pinned.filter((key) => {
    const ch = channels[key];
    return ch && ch.isVisible && ch.isLive === false && !ch._loading && ch.lastRefreshed != null;
  });
  if (toHide.length === 0) return channels;

  const updated = { ...channels };
  toHide.forEach((key) => {
    updated[key] = { ...updated[key], isVisible: false, zoneId: null };
  });
  Object.values(updated)
    .filter((c) => c.isVisible)
    .sort(byZone)
    .forEach((c, index) => {
      updated[c.key] = { ...updated[c.key], zoneId: index + 1 };
    });

  return updated;
};

// 기억된 채널을 방송 상태에 맞춘다 — 오프라인이면 내리고, 방송 중이면 되돌린다.
// 두 조건(isLive false / true)이 겹치지 않아 서로 되돌리며 반복되지 않는다
export const applyPinned = (channels, pinned) =>
  restorePinned(hideOfflinePinned(channels, pinned), pinned);

// 기억된 채널 중 방송 중인데 화면에 없는 채널을 다시 배치하고, 기억한 순서대로 번호를 매긴다.
// 전환(오프라인→라이브) 감지가 아니라 상태 기준이라 새로고침 직후에도 복구된다
const restorePinned = (channels, pinned) => {
  const toRestore = pinned.filter((key) => {
    const ch = channels[key];
    return ch && ch.isLive === true && !ch.isVisible && !ch._loading;
  });
  if (toRestore.length === 0) return channels;

  const updated = { ...channels };
  toRestore.forEach((key) => {
    updated[key] = { ...updated[key], isVisible: true };
  });

  const order = (key) => {
    const index = pinned.indexOf(key);
    return index === -1 ? Infinity : index;
  };
  Object.values(updated)
    .filter((c) => c.isVisible)
    .sort((a, b) => order(a.key) - order(b.key) || byZone(a, b))
    .forEach((c, index) => {
      updated[c.key] = { ...updated[c.key], zoneId: index + 1 };
    });

  return updated;
};
