import { Variants } from "framer-motion"

export const easePremium = [0.22, 1, 0.36, 1] as const

const fastFade = { duration: 0.15, ease: "easeOut" as const }

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
    },
  },
}

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: fastFade,
  },
}

export const cardVariantLeft: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: fastFade,
  },
}

export const cardVariantRight: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: fastFade,
  },
}

export const cinematicReveal: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: fastFade,
  },
}

export const cinematicGrid: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.15,
      ease: "easeOut",
      staggerChildren: 0.02,
    },
  },
  exit: {
    opacity: 0,
    transition: fastFade,
  },
}

export const headerReveal: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: fastFade,
  },
}

export const lineReveal: Variants = {
  hidden: { scaleX: 0, opacity: 0 },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: fastFade,
  },
}

export const characterContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: fastFade,
  },
}
