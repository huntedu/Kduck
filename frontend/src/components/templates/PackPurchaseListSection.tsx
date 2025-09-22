// src/components/templates/PackPurchaseListSection.tsx
"use client";

import React from "react";
import { PackPurchaseTableSection } from "@/components/organisms";
import type { PackOrderItem } from "@/api/pack/types";

interface PackPurchaseListSectionProps {
  orders: PackOrderItem[];
}

export function PackPurchaseListSection({ orders }: PackPurchaseListSectionProps) {
  return (
    <div className="container mx-auto">
      <PackPurchaseTableSection orders={orders} />
    </div>
  );
}
