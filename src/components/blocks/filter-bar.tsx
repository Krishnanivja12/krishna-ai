"use client"

import { motion, AnimatePresence } from "framer-motion"

interface FilterItem {
  id: string
  label: string
  count?: number
}

interface FilterBarProps {
  items: FilterItem[]
  activeId: string
  onChange: (id: string) => void
  layoutId?: string
  className?: string
}

export function FilterBar({ items, activeId, onChange, layoutId = "filter-pill", className = "" }: FilterBarProps) {
  return (
    <div className={`relative flex items-center gap-1 overflow-x-auto no-scrollbar rounded-full border border-border bg-canvas-soft p-1 shadow-stripe-sm ${className}`}>
      {items.map((item) => {
        const isActive = activeId === item.id
        
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={`group relative flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 transition-colors duration-150 ${
              isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {/* Sliding Backdrop */}
            {isActive && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-0 z-0 rounded-full bg-primary"
                transition={{
                  type: "tween",
                  ease: "easeOut",
                  duration: 0.15
                }}
              />
            )}

            <span className="relative z-10 font-mono text-[10px] tracking-wider uppercase font-medium">
              {item.label}
            </span>

            {/* Item Count Badge */}
            <AnimatePresence mode="wait">
              {typeof item.count === "number" && (
                <motion.span 
                  key={item.count}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15 }}
                  className={`relative z-10 font-mono text-[9px] tabular-nums px-1.5 py-0.5 rounded-full border transition-colors duration-150 ${
                    isActive 
                      ? "border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground" 
                      : "border-border bg-secondary text-muted-foreground group-hover:border-foreground/25 group-hover:text-foreground"
                  }`}
                >
                  {item.count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        )
      })}
    </div>
  )
}
