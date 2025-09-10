// src/components/atoms/Land_Section.tsx
import { cn } from "@/lib/utils"

type Props = React.HTMLAttributes<HTMLDivElement>

export function Land_Section({ className, ...props }: Props) {
  return (
    <div
      className={cn("relative bg-white py-8 px-6", className)}
      {...props}
    />
  )
}
