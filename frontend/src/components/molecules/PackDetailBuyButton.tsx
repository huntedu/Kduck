// src/components/molecules/PackDetailBuyButton.tsx
import { PackDetailButton } from "@/components/atoms";
import { PackDetailBuyButtonProps } from "@/types/pack";

export function PackDetailBuyButton({ onBuy, stock, saleEndsAt }: PackDetailBuyButtonProps) {
  const now = new Date();
  const saleEndsDate = new Date(saleEndsAt);
  const isSaleEnded = saleEndsDate <= now;
  const isSoldOut = stock === 0 && !isSaleEnded;
  const isAvailable = stock > 0 && !isSaleEnded;

  let buttonClass = "";
  let buttonLabel = "";
  let isDisabled = false;

  if (isSaleEnded) {
    buttonClass = "bg-gray-300 text-gray-500 cursor-not-allowed";
    buttonLabel = "판매 종료";
    isDisabled = true;
  } else if (isAvailable) {
    buttonClass = "bg-black text-white";
    buttonLabel = "구매 가능";
    isDisabled = false;
  } else if (isSoldOut) {
    buttonClass = "bg-gray-300 text-gray-500 cursor-not-allowed";
    buttonLabel = "품절";
    isDisabled = true;
  }

  return (
    <PackDetailButton
      size="lg"
      className={`mt-auto w-full font-bold ${buttonClass}`}
      onClick={isDisabled ? undefined : onBuy}
      disabled={isDisabled}
    >
      {buttonLabel}
    </PackDetailButton>
  );
}