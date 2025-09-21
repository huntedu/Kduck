// src/components/molecules/PackPurchaseListHeader.tsx
"use client";

import React from "react";
import { Clock } from "lucide-react";

interface PackPurchaseListHeaderProps {
  count: number;
}

export function PackPurchaseListHeader({ count }: PackPurchaseListHeaderProps) {
  return (
    <div className="flex items-center gap-2 font-bold text-lg mb-6">
      <Clock size={20} />
      최근 구매 이력 (Recent Purchases)
      {/* <span className="ml-2 text-sm text-gray-400">- {count}개 정도?</span> */}
    </div>
  );
}
