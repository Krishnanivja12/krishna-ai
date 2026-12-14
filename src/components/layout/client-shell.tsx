"use client"

import dynamic from "next/dynamic"
import { MotionConfig } from "framer-motion"
import { ScrollProgress } from "./scroll-progress"
import { ModeProvider } from "@/hooks/use-mode"

const AIAssistant = dynamic(
  () => import("../blocks/ai-assistant").then((mod) => mod.AIAssistant),
  { ssr: false }
)

export function ClientShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <ModeProvider>
        <div className="relative z-10 min-h-dvh w-full overflow-x-clip">
          {children}
        </div>
        <AIAssistant />
      </ModeProvider>
    </MotionConfig>
  )
}
