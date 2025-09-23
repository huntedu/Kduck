// src/components/molecules/CtaGroup.tsx
"use client"
import { CtaButton } from "@/components/atoms/CtaButton"
import { useRouter } from "next/navigation"
import { motion, useReducedMotion } from "framer-motion"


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
          1차 마켓 : 카드팩
        </CtaButton>
      </motion.div> 
      <motion.div
      className="will-change-transform"
      whileHover={reduce ? {} : { y: -2, scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22, mass: 0.6 }}
      >
        <CtaButton onClick={() => router.push("/second-market")}>
          2차 마켓 : 카드
        </CtaButton>
      </motion.div>
    </div>
    </>
  )
}
