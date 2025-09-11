// src/components/atoms/CtaButton.tsx
"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Props = React.ComponentProps<typeof Button>

export function CtaButton({ className, ...props }: Props) {
  return (
    <Button
      size="lg"
      className={cn("px-6", className)}
      {...props}
    />
  )
}
