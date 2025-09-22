// src/components/atoms/PackDetailThumbnailImage.tsx
"use client";

import React from "react";

interface PackDetailThumbnailImageProps {
  src: string;
  videoUrl?: string | null;
  alt: string;
}

export function PackDetailThumbnailImage({ src, videoUrl, alt }: PackDetailThumbnailImageProps) {
  return (
    <div className="w-full aspect-[9/16] flex items-center justify-center overflow-hidden rounded-xl bg-gray-100">
      {videoUrl ? (
        <video
          src={videoUrl}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover rounded-xl"
        />
      ) : (
        <img src={src} alt={alt} className="w-full h-full object-cover rounded-xl" />
      )}
    </div>
  );
}
