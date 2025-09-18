// src/components/molecules/NFTMarketNotice.tsx
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

export default function NFTMarketNotice() {
  return (
    <div className="mx-auto w-full max-w-[400px]">
      <Alert className="block rounded-xl border bg-white/10 backdrop-blur px-3 py-5 text-center">
        <AlertTitle className="text-lg font-semibold dark:text-white/90 pb-3">안내사항</AlertTitle>
        <AlertDescription className="!justify-items-center !text-center text-sm text-neutral-900 dark:text-neutral-300 leading-relaxed break-keep">
          보유 NFT를 고정가로 판매 또는 즉시 구매할 수 있습니다
          <br />
          거래 수수료 일부는 아티스트 수익으로 귀속됩니다
          <br />
          안전한 소보로로 신뢰할 수 있는 거래를 경험하세요
        </AlertDescription>
      </Alert>
    </div>
  );
}