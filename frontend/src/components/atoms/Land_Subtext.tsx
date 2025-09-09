// src/components/atoms/Subtext.tsx
import { cn } from "@/lib/utils"

type Props = React.HTMLAttributes<HTMLParagraphElement>
export function Subtext({ className, ...props }: Props) {
  return (
    <p className={cn("text-gray-600", className)} {...props} />
  )
}
