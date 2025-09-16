// src/app/second-market/page.tsx: 2차 판매 페이지
import NFTMarketHeaderSection from "@/components/templates/NFTMarketHeaderSection";
import NFTMarketFilterBar from "@/components/organisms/NFTMarketFilterBar";
import NFTGrid from "@/components/organisms/NFTGrid";


export const metadata = { title: "2차 NFT 카드 마켓" };

export default function Page() {
  return (
    <main className="min-h-screen">
      <div className="mx-auto w-full max-w-6xl px-4 md:px-6 space-y-12">
        <NFTMarketHeaderSection />
        <section className="space-y-8">
          <NFTMarketFilterBar />
          <NFTGrid />
        </section>
      </div>
    </main>
  );
}