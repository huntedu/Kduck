// src/components/organisms/Navbar.tsx
'use client'
import { AppLogo } from '@/components/atoms/AppLogo'
import { MainNav } from '@/components/molecules/MainNav'
import { LoginButton } from '@/components/molecules/LoginButton'
import { UserMenu } from '@/components/molecules/UserMenu'
import { useAuthStore } from '@/store/auth'
import ThemeToggle from '@/components/atoms/ThemeToggle'


export function Navbar() {
    const user = useAuthStore((s) => s.user)
    return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <AppLogo />
        </div>
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="pointer-events-auto">
            <MainNav />
          </div>
        </div>
        <div className="flex items-center gap-3">
        <ThemeToggle /> {/* ⬅️ 여기 배치 */}
        {user ? <UserMenu user={{
          userId: user.userId,
          name: user.name,
          email: user.email,
          profileImageUrl: user.profileImageUrl,
          wallet: { balance: 0 },
        }} /> : <LoginButton />}
        </div>
      </div>
    </header>
  )
}
