// src/components/molecules/PackPurchaseListTitleRow.tsx
"use client";

import React from "react";
import { PackPurchaseUserLabel, PackPurchaseSerialLabel, PackPurchaseDateLabel } from "@/components/atoms";

export function PackPurchaseListTitleRow() {
  return (
    <div className="grid grid-cols-12 items-center text-gray-500 text-sm sticky top-0 left-0 z-20 w-full bg-gray-50 dark:bg-black border-b dark:border-gray-200 px-6 py-4">
      <div className="col-span-4 flex justify-center items-center"><PackPurchaseUserLabel /></div>
      <div className="col-span-4 flex justify-center items-center"><PackPurchaseSerialLabel /></div>
      <div className="col-span-4 flex justify-center items-center"><PackPurchaseDateLabel /></div>
    </div>
  );
}
