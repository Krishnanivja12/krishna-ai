"use client"

import { ChevronLeft, Terminal } from "lucide-react"
import Link from "next/link"

interface PremiumBackButtonProps {
  href: string
  text: string
  className?: string
  autoHover?: boolean
  isVisible?: boolean
}

export function PremiumBackButton({ 
  href, 
  text, 
  className = "", 
  autoHover = false, 
  isVisible = true
}: PremiumBackButtonProps) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-4 font-mono transition-opacity duration-150 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${isVisible ? "opacity-100" : "opacity-0 pointer-events-none"} ${className}`}
    >
      <div
        className={`flex h-8 items-center justify-center rounded-full border px-3.5 shadow-stripe-sm transition-colors duration-150 ${
          autoHover
            ? "border-primary bg-primary text-primary-foreground"
            : "border-border bg-card text-foreground group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
        }`}
      >
        <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-tighter">
          <ChevronLeft className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
          <span>ESC</span>
        </span>
      </div>

      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-1.5">
          <Terminal className="h-2.5 w-2.5 text-muted-foreground transition-colors duration-150 group-hover:text-primary" strokeWidth={1.5} aria-hidden="true" />
          <span className="text-[9px] tracking-[0.16em] text-muted-foreground uppercase transition-colors duration-150 group-hover:text-primary">
            CMD: BACK_TO_ROOT
          </span>
        </div>
        <span className="text-[10px] font-bold tracking-[0.16em] text-foreground uppercase">
          {text}
        </span>
      </div>
    </Link>
  )
}
