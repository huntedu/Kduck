// src/components/molecules/CtaGroup.tsx
"use client"
import { CtaButton } from "@/components/atoms/CtaButton"
import { useRouter } from "next/navigation"
import { motion, useReducedMotion } from "framer-motion"
import { copy } from "@/lexicon"


export function CtaGroup() {
  const router = useRouter()
  const reduce = useReducedMotion()
  return (
    <>
    <div className="flex justify-center mb-12 gap-3">
      <motion.div
        className="will-change-transform"
        whileHover={reduce ? {} : { y: -2, scale: 1.05 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.6 }}
      >
        <CtaButton onClick={() => router.push("/first-market")}>
          {copy.FIRST_MARKET}
        </CtaButton>
      </motion.div> 
      <motion.div
      className="will-change-transform"
      whileHover={reduce ? {} : { y: -2, scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.6 }}
      >
        <CtaButton onClick={() => router.push("/second-market")}>
          {copy.SECOND_MARKET}
        </CtaButton>
      </motion.div>
    </div>
    </>
  )
}
