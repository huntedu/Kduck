// src/components/atoms/MetaItem.tsx
"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";


type Size = "xs" | "sm" | "md";
type IconComp = LucideIcon | React.ComponentType<React.SVGProps<SVGSVGElement>>;

export interface MetaItemProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: IconComp;
  size?: Size;
}

export default function MetaItem({
  icon: Icon,
  size = "sm",
  className,
  children,
  ...rest
}: MetaItemProps) {
  const cls = {
    xs: { row: "h-5 text-xs gap-1.5", iconPx: 12 },
    sm: { row: "h-6 text-sm gap-2",    iconPx: 14 },
    md: { row: "h-7 text-sm gap-2.5",  iconPx: 16 },
  }[size];

  return (
    <div
      className={cn(
        "inline-flex w-full items-center text-muted-foreground leading-5",
        cls.row,
        className
      )}
      {...rest}
    >
      {Icon ? (
        <Icon
          width={cls.iconPx}
          height={cls.iconPx}
          className="shrink-0"
          strokeWidth={1.6}
          aria-hidden="true"
        />
      ) : null}
      <span className="truncate">{children}</span>
    </div>
  );
}
