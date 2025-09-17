// src/components/atoms/StatPill.tsx
"use client";
import { cn } from "@/lib/utils";

export function StatPill({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs text-gray-600",
        className
      )}
    >
      {children}
    </span>
  );
}
