// src/components/atoms/PackPurchaseUserLabel.tsx
"use client";

import React from "react";
import { UserIcon } from "lucide-react";

export function PackPurchaseUserLabel() {
  return (
    <span className="flex items-center gap-2">
      <UserIcon size={16} />
      구매자 이름
    </span>
  );
}
