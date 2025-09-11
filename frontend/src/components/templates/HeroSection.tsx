// src/components/templates/HeroSection.tsx
'use client'

import { LandSection } from "@/components/atoms/LandSection"
import { HeroHeader } from "@/components/organisms/HeroHeader"
import { KPISection } from "@/components/organisms/KPISection"
import { CtaGroup } from "@/components/molecules/CtaGroup"

export default function HeroSectionAtomic() {
  return (
    <LandSection>
      <HeroHeader />
      <KPISection />
      <CtaGroup />
    </LandSection>
  )
}
