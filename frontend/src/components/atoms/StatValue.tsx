// src/components/atoms/StatValue.tsx
import { cn } from "@/lib/utils"

type Props = {
  value: string | number
  label: string
  className?: string
}

export function StatValue({ value, label, className }: Props) {
  return (
    <div className={cn("text-center", className)}>
      <div className="text-4xl font-bold text-gray-900 mb-2">{value}</div>
      <div className="text-gray-600">{label}</div>
    </div>
  )
}
