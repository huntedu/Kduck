// src/components/atoms/PackDetailProgressBar.tsx
import React from "react";
import { Progress } from "@/components/ui/progress";

interface PackDetailProgressBarProps {
  value: number;
  current: number;
  total: number;
}

export function PackDetailProgressBar({ value, current, total }: PackDetailProgressBarProps) {
  return (
    <div className="relative w-40">
      <Progress value={value} className="h-6 rounded-full" />
      <span className="absolute inset-0 flex items-center justify-center text-white text-base font-medium">
        {current} / {total}
      </span>
    </div>
  );
}
