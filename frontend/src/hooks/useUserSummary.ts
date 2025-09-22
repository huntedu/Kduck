// src/hooks/useUserSummary.ts
'use client'

import { useEffect, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getUserSummary } from '@/api/user'
import { useAuthStore } from '@/store/auth'

type SummaryLike =
  | { wallet?: { balance?: number }; walletBalance?: number }

export function useUserSummary(userId?: number) {
  const setBalance = useAuthStore((s) => s.setBalance)
  const enabled = !!userId
  const storeBalance = useAuthStore((s) => s.balance)

  const query = useQuery({
    queryKey: ['userSummary', userId],
    queryFn: () => getUserSummary(userId as number),
    enabled,
    refetchInterval: enabled ? 30_000 : false,
    refetchOnWindowFocus: false,
    retry: 1,
    staleTime: 15_000,
  })
// ✅ 서버가 {wallet:{balance}} 또는 {walletBalance} 둘 중 하나를 내려줘도 동작
const normalizedBalance = useMemo(() => {
  const d = query.data as SummaryLike | undefined
  if (!d) return 0
  if (typeof d.wallet?.balance === 'number') return d.wallet!.balance!
  if (typeof d.walletBalance === 'number') return d.walletBalance!
  return 0
}, [query.data])

useEffect(() => {
  if (normalizedBalance !== storeBalance) setBalance(normalizedBalance)
}, [normalizedBalance, storeBalance, setBalance])

  return { ...query, balance: normalizedBalance }
}
