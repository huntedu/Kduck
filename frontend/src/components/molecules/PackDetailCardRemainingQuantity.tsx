// src/components/molecules/PackDetailCardRemainingQuantity.tsx
"use client";

import React from "react";
import { PackDetailLabel, PackDetailProgressBar } from "@/components/atoms";

interface PackDetailCardRemainingQuantityProps {
  current: number;
  total: number;
}

export function PackDetailCardRemainingQuantity({ current, total }: PackDetailCardRemainingQuantityProps) {
  return (
    <div>
      <PackDetailLabel label="남은 수량" />
      <PackDetailProgressBar value={current / total * 100} current={current} total={total} />
    </div>
  );
}
