// src/components/atoms/PackDetailLabel.tsx
"use client";

import React from "react";

interface PackDetailLabelProps {
  label: string;
}

export function PackDetailLabel({ label }: PackDetailLabelProps) {
  return <div className="text-sm text-gray-500 mb-1">{label}</div>;
}
