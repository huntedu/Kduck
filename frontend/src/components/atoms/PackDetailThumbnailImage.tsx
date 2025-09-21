// src/components/atoms/PackDetailThumbnailImage.tsx
export function PackDetailThumbnailImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="w-full aspect-[9/16] flex items-center justify-center overflow-hidden">
      <img src={src} alt={alt} className="w-full h-full object-cover rounded-xl" />
    </div>
  );
}