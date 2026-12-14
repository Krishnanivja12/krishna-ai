"use client"

import { useEffect, useRef } from "react"
import { useReducedMotion } from "@/hooks/use-mobile-view-effect"

interface TiltShellProps {
  children: React.ReactNode
  className?: string
  maxTiltDeg?: number
}

/**
 * GPU-composited 3D perspective wrapper using CSS variables and rAF (no React state churn).
 */
export function TiltShell({
  children,
  className = "",
  maxTiltDeg = 3,
}: TiltShellProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const isReducedMotion = useReducedMotion()

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const isDisabled = () => {
    if (isReducedMotion) return true
    const root = document.documentElement
    return (
      root.classList.contains("a11y-reduced-motion") ||
      root.classList.contains("low-performance")
    )
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || isDisabled()) return
    const el = containerRef.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    const rx = (-ny * maxTiltDeg * 2).toFixed(2)
    const ry = (nx * maxTiltDeg * 2).toFixed(2)

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      el.style.transitionDuration = "90ms"
      el.style.setProperty("--tilt-rx", `${rx}deg`)
      el.style.setProperty("--tilt-ry", `${ry}deg`)
      el.style.setProperty("--tilt-scale", "1.008")
    })
  }

  const resetTilt = () => {
    const el = containerRef.current
    if (!el) return
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    el.style.transitionDuration = "220ms"
    el.style.setProperty("--tilt-rx", "0deg")
    el.style.setProperty("--tilt-ry", "0deg")
    el.style.setProperty("--tilt-scale", "1")
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      className={className}
      style={{
        transform:
          "perspective(1100px) rotateX(var(--tilt-rx, 0deg)) rotateY(var(--tilt-ry, 0deg)) scale3d(var(--tilt-scale, 1), var(--tilt-scale, 1), 1)",
        transitionProperty: "transform",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transitionDuration: "220ms",
      }}
    >
      {children}
    </div>
  )
}
