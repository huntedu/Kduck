// src/components/molecules/AuthButtons.tsx
'use client'

import { loginWithProvider } from "@/api/auth"

type Props = {
    direction?: 'row' | 'col'    // 기본 col (모달용)
    compact?: boolean            // 필요 시 버튼 높이 조절
  }
  
  export function AuthButtons({ direction = 'col', compact = false }: Props) {
    const base = `w-full rounded-[12px] px-4 ${compact ? 'py-2' : 'py-3'} text-sm font-medium flex items-center gap-2 justify-center`
    return (
        <div className={`flex flex-${direction} gap-2 w-full`}>
      <button
        type="button"
        onClick={() => loginWithProvider('google')}
        className={`${base} border border-gray-300 bg-white text-gray-900 hover:bg-gray-50`}
        aria-label="Google로 로그인"
      >
        <GoogleIcon />
        <span>Google로 계속하기</span>
      </button>

      <button
        type="button"
        onClick={() => loginWithProvider('kakao')}
        className={`${base} bg-[#FEE500] text-gray-900 hover:brightness-95`}
        aria-label="KakaoTalk으로 로그인"
      >
        <KakaoIcon />
        <span>KakaoTalk으로 계속하기</span>
      </button>
    </div>
  )
}

/* --- 작은 SVG 아이콘들 (인라인) --- */  
function GoogleIcon() {
    return (
      <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.4 32.4 29.1 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 3l5.7-5.7C33.8 6.1 29.2 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"/>
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.8 16.2 19.1 14 24 14c3 0 5.7 1.1 7.8 3l5.7-5.7C33.8 6.1 29.2 4 24 4 16.1 4 9.4 8.3 6.3 14.7z"/>
        <path fill="#4CAF50" d="M24 44c5 0 9.6-1.9 13-5.1l-6-4.9C29 35.8 26.6 36.7 24 36c-5-1.3-8.8-5.7-9.3-10.9l-6.7 5.1C10.2 37.7 16.5 44 24 44z"/>
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.3-3.8 5.8-7 6.7l6 4.9C38.8 37.9 44 31.7 44 24c0-1.2-.1-2.3-.4-3.5z"/>
      </svg>
    )
}
  
function KakaoIcon() {
    return (
      <svg width="16" height="16" viewBox="0 0 36 36" aria-hidden>
        <path d="M18 6C10.8 6 5 10.5 5 15.9c0 3.4 2.3 6.3 5.7 8l-1 4.6c-.1.6.5 1.1 1 .8l5.1-3c.7.1 1.4.1 2.1.1 7.2 0 13-4.5 13-10S25.2 6 18 6z" fill="#381e1f"/>
      </svg>
    )
}
  
