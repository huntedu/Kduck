// src/components/molecules/PackDetailCardRemainingQuantity.tsx
"use client";

import React from "react";
import { Archive } from "lucide-react";
import { PackDetailLabel, PackDetailProgressBar } from "@/components/atoms";

interface PackDetailCardRemainingQuantityProps {
  current: number;
  total: number;
}

export function PackDetailCardRemainingQuantity({ current, total }: PackDetailCardRemainingQuantityProps) {
  return (
    <div className="flex items-center gap-4">
      <PackDetailLabel>
        <span className="flex items-center gap-2">
          <Archive size={14} />
          남은 수량
        </span>
      </PackDetailLabel>
      <PackDetailProgressBar value={current / total * 100} current={current} total={total} />
    </div>
  );
}
