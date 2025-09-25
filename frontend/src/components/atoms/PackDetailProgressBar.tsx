// src/components/atoms/PackDetailProgressBar.tsx
import React from "react";
import { Progress } from "@/components/ui/progress";

interface PackDetailProgressBarProps {
  value: number;
  current: number;
  total: number;
}

export function PackDetailProgressBar({ value, current, total }: PackDetailProgressBarProps) {
  // const soldOut = current === 0;
  return (
    <div className="relative w-40">
      <Progress
        value={value}
        className={"h-6 rounded-full overflow-hidden border-gradient dark:bg-black"}
      />
      <span className="absolute inset-0 flex items-center justify-center text-gray-200 text-base font-semibold">
        {current} / {total}
      </span>
    </div>
  );
}
