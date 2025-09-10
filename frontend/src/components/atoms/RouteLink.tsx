// src/components/atoms/RouteLink.tsx
import Link from "next/link"
import { cn } from "@/lib/utils"

type Props = React.ComponentProps<typeof Link>

export function RouteLink({ className, ...props }: Props) {
  return (
    <Link
      className={cn("px-6 text-sm text-gray-600 hover:underline", className)}
      {...props}
    />
  )
}
