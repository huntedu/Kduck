// src/hooks/useUserSummary.ts
'use client'

import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getUserSummary } from '@/api/user'
import { useAuthStore } from '@/store/auth'

export function useUserSummary(userId?: number) {
  const setBalance = useAuthStore((s) => s.setBalance)
  const enabled = !!userId

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['userSummary', userId],
    queryFn: () => getUserSummary(userId as number),
    enabled,
    refetchInterval: enabled ? 30_000 : false,
  })

  useEffect(() => {
    if (data) setBalance(data.wallet.balance)
  }, [data, setBalance])

  return { data, isLoading, isError, error }
}
