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
  const [isVideoLoading, setIsVideoLoading] = useState(true);

  const handleVideoClick = () => {
    setIsMuted((prev) => !prev);
  };

  return (
    <div className="relative w-full aspect-[9/16] flex items-center justify-center overflow-hidden rounded-xl bg-gray-100">
      {videoUrl && !videoError ? (
        <>
          {/* 로딩 중일 때 */}
          {isVideoLoading && (
            // <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-80 text-gray-600 select-none z-10">
            //   로딩 중...
            // </div>
            <img
              src={src}
              alt={alt}
              className="w-full h-full object-cover rounded-xl absolute inset-0"
            />
          )}
          <video
            src={videoUrl}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            className="w-full h-full object-cover rounded-xl cursor-pointer relative z-20"
            onError={() => setVideoError(true)}
            onCanPlay={() => setIsVideoLoading(false)}
            onClick={handleVideoClick}
            preload="metadata"
          />
        </>
      ) : (
        <img src={src} alt={alt} className="w-full h-full object-cover rounded-xl" />
      )}
    </div>
  );
}
