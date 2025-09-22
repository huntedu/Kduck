// src/components/atoms/PackDetailThumbnailImage.tsx
"use client";

import { useState } from "react";

interface PackDetailThumbnailImageProps {
  src: string;
  videoUrl?: string | null;
  alt: string;
}

export function PackDetailThumbnailImage({ src, videoUrl, alt }: PackDetailThumbnailImageProps) {
  const [videoError, setVideoError] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const handleVideoClick = () => {
    setIsMuted((prev) => !prev);
  };

  return (
    <div className="w-full aspect-[9/16] flex items-center justify-center overflow-hidden rounded-xl bg-gray-100">
      {videoUrl && !videoError ? (
        <video
          src={videoUrl}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          className="w-full h-full object-cover rounded-xl cursor-pointer"
          onError={() => setVideoError(true)}
          onCanPlay={() => setVideoError(false)}
          onClick={handleVideoClick}
          preload="metadata"
        />
      ) : (
        <img src={src} alt={alt} className="w-full h-full object-cover rounded-xl" />
      )}
    </div>
  );
}
