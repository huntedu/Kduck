// src/components/molecules/PackDetailInfoHeader.tsx
import { BoxIcon } from "lucide-react";
import { PackDetailIcon } from "@/components/atoms";
export function PackDetailInfoHeader() {
  return (
    <div className="flex items-center gap-2 font-bold text-xl">
      <PackDetailIcon icon={BoxIcon} />
      팩 정보
    </div>
  );
}