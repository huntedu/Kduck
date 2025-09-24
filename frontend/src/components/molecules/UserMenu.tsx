// src/components/molecules/UserMenu.tsx
'use client'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useAuthStore } from '@/store/auth';
import { useUserSummary } from '@/hooks/useUserSummary'
import Link from 'next/link'
import { useMemo } from 'react'
import { logout as apiLogout } from '@/api/auth';


export function UserMenu() {
  const user = useAuthStore((s) => s.user)
  const balance = useAuthStore((s) => s.balance)
  const reset  = useAuthStore((s) => s.reset)

  // ✅ 로그인 상태에서만 잔액 주기적 갱신
  useUserSummary(user?.userId)

  if (!user) return null // 안전하게 가드
  
  const initials = user.name?.slice(0, 2) || 'U'
  const displayBalance = useMemo(
    () => new Intl.NumberFormat('ko-KR').format(balance),
    [balance]
  )

  return (
    <DropdownMenu>
      <DropdownMenuTrigger 
        className="flex items-center gap-2 rounded-full border px-3 py-1.5 dark:border-gray-400 hover:bg-gray-50">
        <Avatar className="h-6 w-6">
          <AvatarImage src={user.profileImageUrl || '/brand/kduck-soboro-v1.svg'} alt={user.name} />
          <AvatarFallback className="text-xs">{initials}</AvatarFallback>
        </Avatar>
        <span className="text-sm dark:text-gray-700">{user.name}</span>
      </DropdownMenuTrigger>

      <DropdownMenuContent 
        side="bottom" 
        align="end" 
        className="min-w-64 rounded-xl border bg-white p-3 shadow-lg dark:text-gray-900"
      >
        <div className="mb-2 flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.profileImageUrl || '/brand/kduck-soboro-v1.svg'} alt={user.name} />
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
            <span className="font-semibold">{displayBalance} 소보로</span>
          </div>
        </div>

        <DropdownMenuSeparator className="my-2" />

        <DropdownMenuItem asChild>
          <Link href="/profile/my" className="w-full rounded-md px-2 py-1.5 hover:bg-gray-100">프로필/마이페이지</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/profile/my/dashboard" className="w-full rounded-md px-2 py-1.5 hover:bg-gray-100">오퍼/대시보드</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="my-2" />
        <DropdownMenuItem asChild>
          <button
            className="w-full rounded-md px-2 py-1.5 text-left hover:bg-gray-100"
            onClick={async () => {
              try {
                await apiLogout();
              } catch {
              } finally {
                reset();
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
