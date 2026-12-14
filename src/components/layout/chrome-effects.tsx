"use client"

import dynamic from "next/dynamic"

const AccessibilityMenu = dynamic(
  () => import("@/components/blocks/accessibility-menu").then((mod) => mod.AccessibilityMenu),
  { ssr: false }
)

export function ChromeEffects() {
  return <AccessibilityMenu />
}
