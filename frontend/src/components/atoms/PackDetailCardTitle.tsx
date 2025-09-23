// src/components/atoms/PackDetailCardTitle.tsx
"use client";

import React from "react";
import { BoxIcon } from "lucide-react";

interface PackDetailCardTitleProps {
  title: string;
}

export function PackDetailCardTitle({ title }: PackDetailCardTitleProps) {
  return (
    <div className="flex items-center gap-2 font-semibold text-base dark:text-black">
      <BoxIcon size={16} />
      {title}
    </div>
  );
}
