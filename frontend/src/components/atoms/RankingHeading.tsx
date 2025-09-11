// src/components/atoms/RankingHeading.tsx
import { cn } from "@/lib/utils"

type TitleProps = React.HTMLAttributes<HTMLHeadingElement> & { as?: "h1"|"h2"|"h3" }
export function RankingHeading({ as = "h1", className, ...props }: TitleProps) {
  const Tag = as
  return (
    <Tag
      className={cn(
        as === "h1" && "text-6xl md:text-7xl font-extrabold leading-tight tracking-tight",
        as === "h2" && "text-4xl md:text-5xl font-bold",
        as === "h3" && "text-2xl md:text-3xl font-semibold",
        "mb-3 inline-block", // <-- gradient clip 안정화
        className
      )}
      {...props}
    />
  )
}
