// src/components/molecules/LoginButton.tsx
'use client'

import { Dialog, DialogTrigger, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useState } from 'react'
import { AuthButtons } from '@/components/molecules/AuthButtons'

export function LoginButton() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="rounded-full border px-3 py-1.5 text-sm hover:bg-gray-50 dark:border-gray-400 dark-hover dark:hover:bg-gray-900"
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          로그인
        </button>
      </DialogTrigger>
      <DialogContent aria-label="로그인 방법 선택" className="max-w-lg">
        <DialogTitle className="mb-3 text-center text-2xl font-semibold">로그인</DialogTitle>
            <AuthButtons />
            <div className="mt-3 rounded-[12px] bg-gray-100 p-3">
                <div className="mb-1 flex justify-center items-center gap-1 text-sm font-semibold text-center dark:text-gray-900">
                    <ShieldIcon />
                    <div >대행지갑 자동 생성 안내</div>
                </div>
            <p className="text-center text-xs leading-5 text-gray-600 dark:text-gray-700">
                회원가입 시 NFT 관리를 위한 대행지갑이 자동으로 생성됩니다.
                대행지갑을 통해 별도의 복잡한 지갑 설정 없이 안전하게 NFT를
                보관하고 거래할 수 있습니다.
            </p>
        </div>
      </DialogContent>
    </Dialog>

  )
}

function ShieldIcon() {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
        <path d="M12 2l7 3v6c0 5-3.2 9.3-7 11-3.8-1.7-7-6-7-11V5l7-3z" fill="#9ca3af"/>
        <path d="M12 7l4 2v2c0 3-1.9 5.8-4 7-2.1-1.2-4-4-4-7V9l4-2z" fill="#fff"/>
      </svg>
    )
  }
  
