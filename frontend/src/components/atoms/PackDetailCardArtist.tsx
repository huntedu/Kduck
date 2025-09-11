// src/components/atoms/PackDetailCardArtist.tsx
"use client";

import React from "react";
import { StarIcon } from "lucide-react";

interface PackDetailCardArtistProps {
  artist: string;
}

export function PackDetailCardArtist({ artist }: PackDetailCardArtistProps) {
  return (
    <div className="flex items-center gap-2 text-sm text-gray-500">
      <StarIcon size={14} />
      {artist}
    </div>
  );
}
