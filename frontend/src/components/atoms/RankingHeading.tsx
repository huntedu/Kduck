// src/components/atoms/RankingHeading.tsx
import { cn } from "@/lib/utils"

type TitleProps = React.HTMLAttributes<HTMLHeadingElement> & { as?: "h1"|"h2"|"h3" }
export function RankingHeading({ as = "h1", className, ...props }: TitleProps) {
  const Tag = as
  return (
    <Tag
      className={cn(
        as === "h1" && "text-5xl font-bold text-gray-900",
        as === "h2" && "text-3xl font-semibold text-gray-900",
        as === "h3" && "text-xl font-semibold text-gray-900",
        "mb-3",
        className
      )}
      {...props}
    />
  )
}
