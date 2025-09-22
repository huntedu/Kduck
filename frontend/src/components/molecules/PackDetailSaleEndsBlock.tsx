// src/components/molecules/PackDetailSaleEndsBlock.tsx
import { Clock } from "lucide-react";
import { PackDetailIcon } from "@/components/atoms";
export function PackDetailSaleEndsBlock({ saleEnds, isSaleEnded }: { saleEnds: string; isSaleEnded: boolean }) {
  return (
    <>
      <div className="mt-4 text-base text-gray-500">판매 종료까지</div>
      <div className="flex items-center mt-1 gap-2">
        <PackDetailIcon icon={Clock} className="text-gray-500" />
        <span className="text-lg font-normal">
          {isSaleEnded || saleEnds === "종료" ? '-' : saleEnds}
        </span>
      </div>
    </>
  );
}
