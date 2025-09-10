// src/components/molecules/PackDetailPriceBlock.tsx
export function PackDetailPriceBlock({ price }: { price: string | number }) {
  return (
    <>
      <div className="font-semibold text-xl">판매가</div>
      <div className="text-2xl font-bold">{price} <span className="font-normal text-base">소보로</span></div>
    </>
  );
}