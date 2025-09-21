// src/components/atoms/PackDetailLabel.tsx
"use client";

import React from "react";

export function PackDetailLabel({ children }: { children: React.ReactNode }) {
  return <div className="text-sm text-gray-500 mb-1 flex items-center">{children}</div>;
}
