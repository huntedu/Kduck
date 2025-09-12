// src/components/molecules/CtaGroup.tsx
"use client"

import { CtaButton } from "@/components/atoms/CtaButton"
import { useRouter } from "next/navigation"

export function CtaGroup() {
  const router = useRouter()
  return (
    <div className="flex justify-center mb-12 gap-3">
      <CtaButton onClick={() => router.push("/first-market")}>
        1차 마켓 페이지
      </CtaButton>
      <CtaButton onClick={() => router.push("/")}>
        2차 거래 페이지
      </CtaButton>
    </div>
  )
}
