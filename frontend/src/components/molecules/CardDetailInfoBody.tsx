// src/components/molecules/CardDetailInfoBody.tsx
import { PackDetailTitleText, PackDetailDescriptionText, PackDetailIcon } from "@/components/atoms";
import { Star, Flag, Box } from "lucide-react";

export function CardDetailInfoBody({ title, description, idolName, authorName, packName }: { title: string, description: string, idolName: string, authorName: string, packName: string }) {
  return (
    <>
      <PackDetailTitleText>{title}</PackDetailTitleText>
      <PackDetailDescriptionText>{description}</PackDetailDescriptionText>
      <div className="flex items-center gap-2 mt-4 text-base">
        <PackDetailIcon icon={Star} size={16} />
        {idolName}
      </div>
      <div className="flex items-center gap-2 mt-1 text-base">
        <PackDetailIcon icon={Flag} size={16} />
        {authorName}
      </div>
      <div className="flex items-center gap-2 mt-1 text-base">
        <PackDetailIcon icon={Box} size={16} />
        {packName}
      </div>
    </>
  );
}