// src/components/atoms/CtaButton.tsx
"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Props = React.ComponentProps<typeof Button>

export function CtaButton({ className, ...props }: Props) {
  return (
    <Button
      size="lg"
      className={cn("px-6",
        "btn btn-holo-fill h-11 px-8 rounded-full cursor-pointer", // ← 파스텔 채움 + 링, pill 형태 
        className)}
      {...props}
    />
  )
}
