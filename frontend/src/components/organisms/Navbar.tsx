// src/components/organisms/Navbar.tsx
'use client'

import { AppLogo } from '@/components/atoms/AppLogo'
import { MainNav } from '@/components/molecules/MainNav'
import { LoginButton } from '@/components/molecules/LoginButton'
import { UserMenu } from '@/components/molecules/UserMenu'
import type { UserSummary } from '@/api/user/types'

type Props = {
  currentUser?: UserSummary | null
}

export function Navbar({ currentUser }: Props) {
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
        {currentUser ? <UserMenu user={currentUser} /> : <LoginButton />}
        </div>
      </div>
    </header>
  )
}
