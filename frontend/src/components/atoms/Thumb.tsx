// src/components/atoms/Thumb.tsx
import Image from "next/image";

export default function Thumb({ src, alt = "" }: { src?: string; alt?: string }) {
    return (
      <div className="relative size-10 shrink-0 rounded-md overflow-hidden bg-gray-200">
        {src ? (
          <Image src={src} alt={alt} fill className="object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-[10px] text-gray-500">
            THUMB
          </div>
        )}
      </div>
    );
}
  