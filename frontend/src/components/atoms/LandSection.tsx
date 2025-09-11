// src/components/atoms/LandSection.tsx
import { cn } from "@/lib/utils"

type Props = React.HTMLAttributes<HTMLDivElement>

export function LandSection({ className, ...props }: Props) {
  return (
    <div
      className={cn("relative bg-white py-8 px-6", className)}
      {...props}
    />
  )
}
