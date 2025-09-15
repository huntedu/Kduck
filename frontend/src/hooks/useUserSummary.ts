// src/hooks/useUserSummary.ts
'use client'

import { useEffect, useState } from 'react'
import { getUserSummary } from '@/api/user'
import type { UserSummary } from '@/api/user/types'

export function useUserSummary(userId?: number) {
  const [data, setData] = useState<UserSummary | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return
    setLoading(true)
    getUserSummary(userId)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [userId])

  return { data, loading, error }
}
