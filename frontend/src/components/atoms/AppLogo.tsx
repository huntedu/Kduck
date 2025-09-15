// src/components/atoms/AppLogo.tsx
import Link from 'next/link'
import Image from 'next/image'


export function AppLogo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 px-2">
      <span className="relative h-14 w-14 md:h-16 md:w-16 lg:h-20 lg:w-20"> {/* h-14 헤더 안에서 거의 꽉 참 */}
        <Image
          src="/brand/kduck-logo-side.svg"
          alt="Kduck"
          fill                 // 부모 크기를 꽉 채움
          className="object-contain" // 비율 유지
          priority
        />
      </span>
    </Link>
  )
}
