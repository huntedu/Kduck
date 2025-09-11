// src/components/atoms/PackDetailCardThumbnail.tsx
"use client";

import React from "react";

interface PackDetailCardThumbnailProps {
  src: string;
  alt: string;
}

export function PackDetailCardThumbnail({ src, alt }: PackDetailCardThumbnailProps) {
  return (
    <div className="w-20 h-20 flex items-center justify-center rounded-lg border border-gray-300 bg-gray-100 overflow-hidden">
      <img src={src} alt={alt} className="w-16 h-16 object-contain" />
    </div>
  );
}
