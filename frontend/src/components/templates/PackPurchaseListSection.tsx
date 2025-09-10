// src/components/templates/PackPurchaseListSection.tsx
"use client";

import React from "react";
import { PackPurchaseTableSection } from "@/components/organisms";
import { PackOrderItem } from "@/types/pack";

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
