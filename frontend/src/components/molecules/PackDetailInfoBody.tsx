// src/components/molecules/PackDetailInfoBody.tsx
import { PackDetailTitleText, PackDetailDescriptionText, PackDetailIcon } from "@/components/atoms";
import { UserIcon, CalendarIcon } from "lucide-react";

export function PackDetailInfoBody({ packName, description, providerName, saleDate }: { packName: string, description: string, providerName: string, saleDate: string }) {
  return (
    <>
      <PackDetailTitleText>{packName}</PackDetailTitleText>
      <PackDetailDescriptionText>{description}</PackDetailDescriptionText>
      <div className="flex items-center gap-2 mt-4 text-base">
        <PackDetailIcon icon={UserIcon} size={16} />
        {providerName}
      </div>
      <div className="flex items-center gap-2 mt-1 text-base">
        <PackDetailIcon icon={CalendarIcon} size={16} />
        {saleDate} <span className="ml-1 text-base text-muted-foreground">(판매 시작일)</span>
      </div>
    </>
  );
}