// src/components/atoms/PackPurchaseProfileImage.tsx
"use client";

import React from "react";

interface PackPurchaseProfileImageProps {
  src: string;
  alt: string;
}

export function PackPurchaseProfileImage({ src, alt }: PackPurchaseProfileImageProps) {
  return (
    <div className="w-12 h-12 rounded-full bg-gray-200 border border-gray-300 flex items-center justify-center overflow-hidden">
      <img src={src} alt={alt} className="w-10 h-10 object-cover rounded-full" />
    </div>
  );
}
