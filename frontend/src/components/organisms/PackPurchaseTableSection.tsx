// src/components/organisms/PackPurchaseTableSection.tsx
"use client";

import React from "react";
import { PackPurchaseListHeader, PackPurchaseListTitleRow, PackPurchaseListRow } from "@/components/molecules";
import type { PackOrderItem } from "@/api/pack/types";

interface PackPurchaseTableSectionProps {
  orders: PackOrderItem[];
}

export function PackPurchaseTableSection({ orders }: PackPurchaseTableSectionProps) {
  const hasScroll = orders.length > 4;

  return (
    <section className="rounded-xl border border-gray-400 p-6 mt-8">
      <PackPurchaseListHeader count={orders.length} />
      <div className={`bg-gray-50 rounded-xl ${hasScroll ? "max-h-[295px] overflow-y-auto" : ""}`}>
        <PackPurchaseListTitleRow />
        {orders.map((order) => (
          <PackPurchaseListRow key={order.orderId} order={order} />
        ))}
      </div>
    </section>
  );
}
