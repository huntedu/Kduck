// src/components/templates/HeroSection.tsx
'use client'
// import { Button } from "@/components/ui/button"
// import { useRouter } from "next/navigation"
// import Link from "next/link"

// export default function HeroSection() {
//   const router = useRouter();
//   function handlefirstMarketClick() {
//     router.push("/first-market")
//   }

//   return (  
//     <div className="relative bg-white py-16 px-6">
//       <div className="relative z-10 text-center mb-10">
//         <h1 className="text-5xl font-bold text-gray-900 mb-3">Kduck</h1>
//         <p className="text-gray-600 mb-1">팬덤 NFT 마켓플레이스</p>
//         <Link href="/first-market" className="px-6 text-sm text-gray-600">
//           NFT 구경하러 가기↗
//         </Link>
//       </div>
//       <div className="flex justify-center space-x-16 mb-10">
//         <div className="text-center">
//           <div className="text-4xl font-bold text-gray-900 mb-2">100</div>
//           <div className="text-gray-600">진행중 경매</div>
//         </div>
//         <div className="text-center">
//           <div className="text-4xl font-bold text-gray-900 mb-2">100</div>
//           <div className="text-gray-600">총 거래량</div>
//         </div>
//         <div className="text-center">
//           <div className="text-4xl font-bold text-gray-900 mb-2">100</div>
//           <div className="text-gray-600">활성 유저</div>
//         </div>
//       </div>
//       <div className="flex justify-center mb-12 gap-5">
//         <Button size="lg" className="px-6" onClick={handlefirstMarketClick}>
//           1차 마켓 페이지
//         </Button>
//           <Button size="lg" className="px-6">
//             2차 거래 페이지
//           </Button>
//         </div>
//       </div>
//     )
// }

import { Land_Section } from "@/components/atoms/Land_Section"
import { HeroHeader } from "@/components/organisms/HeroHeader"
import { KPISection } from "@/components/organisms/KPISection"
import { CtaGroup } from "@/components/molecules/CtaGroup"

export default function HeroSectionAtomic() {
  return (
    <Land_Section>
      <HeroHeader />
      <KPISection />
      <CtaGroup />
    </Land_Section>
  )
}
