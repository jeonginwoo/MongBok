"use client";

import { useEffect, useRef, useCallback, useState, useLayoutEffect } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChatRow from "@/components/View/Chat/ChatRow";
import CheeseChatRow from "@/components/View/Chat/CheeseChatRow";
import SuperChatRow from "@/components/View/Chat/SuperChatRow";
import BalloonChatRow from "@/components/View/Chat/BalloonChatRow";
import BitsChatRow from "@/components/View/Chat/BitsChatRow";
import { useTheme } from "@mui/material/styles";

export default function ChatView({ chatList }) {
  const scrollRef = useRef(null);
  const innerRef = useRef(null);
  const isAutoScrollEnabledRef = useRef(true);
  const [showScrollToBottomButton, setShowScrollToBottomButton] = useState(false);
  // 마지막 사용자 스크롤 입력(휠·터치·키) 시각 — 리사이즈 등으로 생긴 scroll 이벤트와 구분하기 위함.
  // 코드가 일으킨 스크롤도 이 기준으로 걸러지므로 별도의 "자동 스크롤 중" 플래그가 필요 없다
  const lastUserScrollAtRef = useRef(0);
  const theme = useTheme();

  const markUserScroll = useCallback(() => {
    lastUserScrollAtRef.current = Date.now();
  }, []);

  const handleScroll = useCallback(() => {
    const scrollEl = scrollRef.current;
    if (!scrollEl) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollEl;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    const isAtBottom = distanceFromBottom < 5; // 약간의 여유 허용

    if (isAtBottom) {
      isAutoScrollEnabledRef.current = true;
      setShowScrollToBottomButton(false);
      return;
    }

    // 브라우저 부드러운 스크롤은 휠 입력 후에도 수백 ms 이어지므로 여유를 둔다
    const isUserScroll = Date.now() - lastUserScrollAtRef.current < 500;
    if (isUserScroll) {
      isAutoScrollEnabledRef.current = false;
      setShowScrollToBottomButton(distanceFromBottom > 100);
    } else if (isAutoScrollEnabledRef.current) {
      // 창·캔버스 크기 변경, 리플로우로 바닥에서 밀려난 경우 — 고정하지 않고 바닥으로 되돌린다
      scrollEl.scrollTop = scrollEl.scrollHeight;
    } else {
      // 고정 중에 오래된 채팅이 잘려 나가는 등으로 위치가 바뀐 경우 버튼 표시만 갱신
      setShowScrollToBottomButton(distanceFromBottom > 100);
    }
  }, []);

  const scrollToBottom = useCallback(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    isAutoScrollEnabledRef.current = true;
    setShowScrollToBottomButton(false);
  }, []);

  useLayoutEffect(() => {
    const scrollEl = scrollRef.current;
    if (!scrollEl) return;
    if (isAutoScrollEnabledRef.current) {
      scrollEl.scrollTop = scrollEl.scrollHeight;
    } else {
      const { scrollTop, scrollHeight, clientHeight } = scrollEl;
      if (scrollHeight - scrollTop - clientHeight > 100) {
        setShowScrollToBottomButton(true);
      }
    }
  }, [chatList]);

  // 컨테이너 크기 변경(윈도우 리사이즈, 캔버스 크기 애니메이션 등) 시 하단 유지.
  // 애니메이션 중에는 프레임마다 호출되므로 별도 보정 타이머가 필요 없다
  useLayoutEffect(() => {
    const scrollEl = scrollRef.current;
    if (!scrollEl) return;

    const resizeObserver = new ResizeObserver(() => {
      if (isAutoScrollEnabledRef.current) {
        scrollEl.scrollTop = scrollEl.scrollHeight;
      }
    });

    resizeObserver.observe(scrollEl);
    return () => resizeObserver.disconnect();
  }, []);

  // 내용 높이만 바뀌는 경우(글자 크기 변경 등)는 scroll 이벤트가 생기지 않으므로 직접 하단 유지
  useLayoutEffect(() => {
    const scrollEl = scrollRef.current;
    const innerEl = innerRef.current;
    if (!scrollEl || !innerEl) return;

    let prevHeight = innerEl.offsetHeight;

    const resizeObserver = new ResizeObserver(() => {
      const newHeight = innerEl.offsetHeight;
      const delta = newHeight - prevHeight;
      prevHeight = newHeight;

      if (delta !== 0 && isAutoScrollEnabledRef.current) {
        scrollEl.scrollTop = scrollEl.scrollHeight;
      }
    });

    resizeObserver.observe(innerEl);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && scrollRef.current && isAutoScrollEnabledRef.current) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (scrollRef.current) {
              scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
              setShowScrollToBottomButton(false);
            }
          });
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <Box sx={{ position: "relative", width: "100%", height: "100%" }}>
      <Box
        ref={scrollRef}
        onScroll={handleScroll}
        onWheel={markUserScroll}
        onTouchMove={markUserScroll}
        onKeyDown={markUserScroll}
        sx={{
          width: "100%",
          height: "100%",
          overflowY: "auto",
          p: "1em 1.8em",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          backgroundColor: theme.palette.background.chat,
          color: theme.palette.text.primary,
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          "&::-webkit-scrollbar": {
            display: "none",
          },
        }}
      >
        <Box sx={{ flexGrow: 1 }} />
        <Box ref={innerRef}>
          {chatList.map((chat) =>
            chat.payAmount != null ? (
              <CheeseChatRow key={chat.uid} chat={chat} />
            ) : chat.superChat != null ? (
              <SuperChatRow key={chat.uid} chat={chat} />
            ) : chat.balloonAmount != null ? (
              <BalloonChatRow key={chat.uid} chat={chat} />
            ) : chat.bitsAmount != null ? (
              <BitsChatRow key={chat.uid} chat={chat} />
            ) : (
              <ChatRow key={chat.uid} chat={chat} />
            )
          )}
        </Box>
      </Box>
      {showScrollToBottomButton && (
        <IconButton
          onClick={scrollToBottom}
          sx={{
            position: "absolute",
            bottom: "1.5em",
            right: "1.5em",
            backgroundColor: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            boxShadow: 3,
            // 버튼 뒤 채팅이 비쳐 보이도록 평소엔 반투명, 마우스를 올리면 불투명
            opacity: 0.6,
            transition: "opacity 0.15s",
            "&:hover": {
              backgroundColor: theme.palette.primary.main,
              opacity: 1,
            },
            zIndex: 10,
          }}
          size="small"
        >
          <KeyboardArrowDownIcon />
        </IconButton>
      )}
    </Box>
  );
}
