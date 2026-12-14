import type React from "react"
import { cn } from "@/lib/utils"

interface GlowCardProps {
  children: React.ReactNode
  className?: string
  as?: React.ElementType
  glowRadius?: number
  glowOpacity?: number
  enableTilt?: boolean
  style?: React.CSSProperties
  [key: string]: unknown
}

export function GlowCard({
  children,
  className = "",
  as: Component = "div",
  glowRadius: _glowRadius,
  glowOpacity: _glowOpacity,
  enableTilt: _enableTilt,
  style,
  ...rest
}: GlowCardProps) {
  void _glowRadius
  void _glowOpacity
  void _enableTilt

  // Omit default bg-card when caller supplies an explicit bg-* class (twMerge doesn't deduplicate custom color tokens like bg-canvas-cream).
  const hasExplicitBg = /(?:^|\s)bg-/.test(className)

  return (
    <Component
      className={cn(
        "group relative overflow-hidden rounded-lg border border-border shadow-stripe-sm transition-[transform,border-color,box-shadow] duration-200 ease-out hover:border-input hover:shadow-stripe-md",
        !hasExplicitBg && "bg-card",
        className
      )}
      style={style}
      {...rest}
    >
      {children}
    </Component>
  )
}
