import type React from "react"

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

  return (
    <Component
      className={`group relative overflow-hidden rounded-lg border border-border bg-card shadow-stripe-sm transition-all duration-150 hover:border-input hover:shadow-stripe-md ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </Component>
  )
}
