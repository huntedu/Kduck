export function PackDetailCountText({ stock, stockMax }: { stock: number; stockMax: number }) {
  return (
    <span className="absolute inset-0 flex items-center justify-center text-gray-200 text-base font-medium">
      {stock} / {stockMax}
    </span>
  );
}