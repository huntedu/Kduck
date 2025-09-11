// src/components/molecules/PackDetailCardListLabel.tsx
"use client";

import React from "react";
import { BoxIcon } from "lucide-react";

export function PackDetailCardListLabel() {
  return (
    <div className="flex items-center gap-2 font-bold text-lg mb-6">
      <BoxIcon size={20} />
      팩에 포함된 카드 목록
    </div>
  );
}
