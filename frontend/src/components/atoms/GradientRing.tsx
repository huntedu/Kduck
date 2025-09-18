// src/components/atoms/GradientRing.tsx
"use client";
import { cn } from "@/lib/utils";

export function GradientRing({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-full p-[2px] bg-gradient-to-r from-purple-400 via-blue-400 to-pink-400",
        className
      )}
    >
      {children}
    </div>
  );
}
