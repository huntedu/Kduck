// src/components/molecules/CardDetailInfoHeader.tsx
import { CreditCard } from "lucide-react";
import { PackDetailIcon } from "@/components/atoms";
export function CardDetailInfoHeader() {
  return (
    <div className="flex items-center gap-2 font-bold text-xl">
      <PackDetailIcon icon={CreditCard} />
      카드 정보
    </div>
  );
}