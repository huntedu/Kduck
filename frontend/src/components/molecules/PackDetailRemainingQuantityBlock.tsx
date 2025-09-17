// src/components/molecules/PackDetailRemainingQuantityBlock.tsx
import { PackDetailProgressBar, PackDetailCountText } from "@/components/atoms";
export function PackDetailRemainingQuantityBlock({ currentQuantity, quantity }: { currentQuantity: number; quantity: number }) {
  return (
    <>
      <div className="text-sm text-gray-500 mb-2">남은 수량</div>
      <div className="relative w-40 mb-6">
        <PackDetailProgressBar value={(currentQuantity / quantity) * 100} current={currentQuantity} total={quantity} />
        <PackDetailCountText stock={currentQuantity} stockMax={quantity} />
      </div>
    </>
  );
}