// src/hooks/useBackBlock.ts
'use client';
import { useEffect } from 'react';

/**
 * SPA 처리중 이탈 방지. history 스택을 덮고 popstate를 무력화.
 * - enabled: true일 때만 동작
 * - lockScroll: body 스크롤 잠금
 * - message: 안내 문구
 */
export function useBackBlock(
  enabled: boolean,
  { lockScroll = true, message = '블록체인 처리 중입니다!' } = {}
) {
  useEffect(() => {
    if (!enabled) return;

    // 현재 URL을 한 번 더 push하여 뒤로가기를 가짜로 만들기
    const href = location.href;
    try {
      history.pushState(null, '', href);
    } catch {}

    const onPopState = (e: PopStateEvent) => {
      // 뒤로가기 시도 차단하고 제자리 유지
      e.preventDefault();
      // 스택 복구
      try {
        history.pushState(null, '', href);
      } catch {}
      // 안내
      // confirm을 쓰지 않고 고정 안내만 표시
      // 필요하면 confirm(message)로 교체 가능
      // eslint-disable-next-line no-alert
      alert(message);
    };

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      // 탭 닫기/새로고침 방지 힌트
      e.preventDefault();
      e.returnValue = '';
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('beforeunload', onBeforeUnload);

    const prevOverflow = document.body.style.overflow;
    if (lockScroll) document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('beforeunload', onBeforeUnload);
      if (lockScroll) document.body.style.overflow = prevOverflow;
    };
  }, [enabled, lockScroll, message]);
}
