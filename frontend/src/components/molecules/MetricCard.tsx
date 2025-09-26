// src/components/molecules/MetricCard.tsx
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

type Props = { value: string | number; label: string }

export function MetricCard({ value, label }: Props) {
  return (
    <div className="perspective-[1200px]">
      <Card className="text-center flex flex-col items-center w-fit min-w-[120px] px-6 py-4 card-holo-outline kpi-glow 
        transform-gpu will-change-transform
        transition-transform
        motion-safe:hover:animate-flip-y
        hover:shadow-xl">
        <CardHeader className="p-4 flex flex-col items-center">
          <CardTitle className="text-4xl font-bold text-gray-900 dark:text-gray-100 leading-tight whitespace-nowrap">{value}</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400 leading-tight whitespace-nowrap">{label}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
