// src/components/atoms/PackPurchaseDateLabel.tsx
"use client";

import React from "react";
import { Clock } from "lucide-react";

export function PackPurchaseDateLabel() {
  return (
    <span className="flex items-center gap-1">
      <Clock size={16} />
      구매일시
    </span>
  );
}
