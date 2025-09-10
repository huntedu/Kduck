// src/components/molecules/PackDetailRemainingQuantityBlock.tsx
import { PackDetailProgressBar, PackDetailCountText } from "@/components/atoms";
export function PackDetailRemainingQuantityBlock({ stock, stockMax }: { stock: number, stockMax: number }) {
  return (
    <>
      <div className="text-sm text-gray-500 mb-2">남은 수량</div>
      <div className="relative w-40 mb-6">
        <PackDetailProgressBar value={stock / stockMax * 100}  current={stock} total={stockMax} />
        <PackDetailCountText stock={stock} stockMax={stockMax} />
      </div>
    </>
  );
}