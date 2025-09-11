// src/components/molecules/PackDetailPurchaseLimitBlock.tsx
import { UserIcon } from "lucide-react";
import { PackDetailIcon } from "@/components/atoms";
export function PackDetailPurchaseLimitBlock({ purchaseLimit }: { purchaseLimit: number }) {
  return (
    <>
      <div className="text-sm text-gray-500 mb-1">구매 한도</div>
      <div className="flex items-center gap-2 mt-0">
        <PackDetailIcon icon={UserIcon} size={20} />
        <span className="text-lg">{purchaseLimit}개</span>
      </div>
    </>
  );
}