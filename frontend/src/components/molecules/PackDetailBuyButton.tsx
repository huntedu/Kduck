// src/components/molecules/PackDetailBuyButton.tsx
import { PackDetailButton } from "@/components/atoms";
import { PackDetailBuyButtonProps } from "@/types/pack";
import { usePurchase } from "@/store/purchase";

export function PackDetailBuyButton({ currentQuantity, status, pack }: PackDetailBuyButtonProps) {
  const openWith = usePurchase(state => state.openWith);

  // 상태에 따른 버튼 분기 로직 (기존 날짜 계산 등 모두 제거)
  let buttonClass = "";
  let buttonLabel = "";
  let isDisabled = false;

  switch (status) {
    case "ENDED":
      buttonClass = "bg-gray-300 text-gray-500 cursor-not-allowed";
      buttonLabel = "판매 종료";
      isDisabled = true;
      break;
    case "PUBLIC":
      if (currentQuantity > 0) {
        buttonClass = "bg-black text-white";
        buttonLabel = "구매 가능";
        isDisabled = false;
      } else {
        buttonClass = "bg-gray-300 text-gray-500 cursor-not-allowed";
        buttonLabel = "품절";
        isDisabled = true;
      }
      break;
    case "UPCOMING":
      buttonClass = "bg-gray-300 text-gray-500 cursor-not-allowed";
      buttonLabel = "판매 예정";
      isDisabled = true;
      break;
    case "SOLD_OUT":
      buttonClass = "bg-gray-300 text-gray-500 cursor-not-allowed";
      buttonLabel = "품절";
      isDisabled = true;
      break;
    default:
      buttonClass = "bg-gray-300 text-gray-500 cursor-not-allowed";
      buttonLabel = "상태 알 수 없음";
      isDisabled = true;
      break;
  }
  const handleClick = () => {
    if (!isDisabled) {
      openWith(pack); // 전역 상태 훅 액션 호출 (모달 열기)
    }
  };

  return (
    <PackDetailButton
      size="lg"
      className={`mt-auto w-full font-bold ${buttonClass}`}
      onClick={handleClick}
      disabled={isDisabled}
    >
      {buttonLabel}
    </PackDetailButton>
  );
}