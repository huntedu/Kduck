// src/components/atoms/AppLogo.tsx
import Link from 'next/link'

export function AppLogo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 px-2 py-1">
      {/* 아이콘 영역(와이어프레임 좌측 로고) */}
      <span className="inline-block h-6 w-6 rounded-md bg-gray-900" aria-hidden />
      <div className="text-white font-bold">Kduck</div>
    </Link>
  )
}
