// src/components/atoms/PackDetailThumbnailImage.tsx
export function PackDetailThumbnailImage({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} className="h-full w-auto object-contain" />;
}