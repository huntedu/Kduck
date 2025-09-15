// src/components/molecules/PackDetailRemainingQuantityBlock.tsx
import { PackDetailProgressBar, PackDetailCountText } from "@/components/atoms";
export function PackDetailRemainingQuantityBlock({ remainingSlots, totalSlots }: { remainingSlots: number; totalSlots: number }) {
  return (
    <>
      <div className="text-sm text-gray-500 mb-2">남은 수량</div>
      <div className="relative w-40 mb-6">
        <PackDetailProgressBar value={(remainingSlots / totalSlots) * 100} current={remainingSlots} total={totalSlots} />
        <PackDetailCountText stock={remainingSlots} stockMax={totalSlots} />
      </div>
    </>
  );
}