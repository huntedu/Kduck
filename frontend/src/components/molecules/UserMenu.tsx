// src/components/molecules/UserMenu.tsx
'use client'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { UserSummary } from '@/api/user/types'
import { logout } from '@/api/auth/index';
import Link from 'next/link'

type Props = { user: UserSummary }

export function UserMenu({ user }: Props) {
  const initials = user.name?.slice(0, 2) || 'U'
  const balance = (user.wallet?.balance ?? 0).toLocaleString('ko-KR')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border px-3 py-1.5 hover:bg-gray-50">
        <Avatar className="h-6 w-6">
          <AvatarImage src={user.profileImageUrl || ''} alt={user.name} />
          <AvatarFallback className="text-xs">{initials}</AvatarFallback>
        </Avatar>
        <span className="text-sm">{user.name}</span>
      </DropdownMenuTrigger>

      <DropdownMenuContent side="bottom" align="end" className="min-w-64 rounded-xl border bg-white p-3 shadow-lg">
        <div className="mb-2 flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.profileImageUrl || ''} alt={user.name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="text-sm">
            <div className="font-medium">{user.name}</div>
            <div className="text-gray-500">{user.email}</div>
          </div>
        </div>

        <div className="mb-2 rounded-lg bg-gray-50 p-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-600">지갑 잔액</span>
            <span className="font-semibold">{balance} 원</span>
          </div>
        </div>

        <DropdownMenuSeparator className="my-2" />

        <DropdownMenuItem asChild>
          <Link href="/profile" className="w-full rounded-md px-2 py-1.5 hover:bg-gray-100">프로필/마이페이지</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/deposit" className="w-full rounded-md px-2 py-1.5 hover:bg-gray-100">입출금 (1만 스크랩)</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/orders" className="w-full rounded-md px-2 py-1.5 hover:bg-gray-100">거래내역</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="my-2" />
        <DropdownMenuItem asChild>
          <button
            className="w-full rounded-md px-2 py-1.5 text-left hover:bg-gray-100"
            onClick={async () => {
              try {
                await logout();
              } finally {
                window.location.href = '/';
              }
            }}
          >
            로그아웃
          </button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
