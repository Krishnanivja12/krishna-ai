"use client"

import { motion, AnimatePresence } from "framer-motion"
import { useEffect, useState } from "react"
import { ChevronDown, X, Terminal, Cpu } from "lucide-react"
import { useScrollLock } from "@/hooks/use-scroll-lock"

interface FilterItem {
  id: string
  label: string
  count?: number
}

interface MobileFilterHubProps {
  items: FilterItem[]
  activeId: string
  onChange: (id: string) => void
  className?: string
}

export function MobileFilterHub({ items, activeId, onChange, className = "" }: MobileFilterHubProps) {
  const [isOpen, setIsOpen] = useState(false)
  const activeItem = items.find(item => item.id === activeId)
  useScrollLock(isOpen)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isOpen])

  return (
    <div className={`relative ${className}`}>
      {/* Selector Trigger */}
      <button
        onClick={() => setIsOpen(true)}
        aria-label="Open category filters"
        className="flex w-full items-center justify-between rounded-sm border border-border bg-card px-4 py-2.5 font-mono transition-colors duration-150 hover:bg-accent hover:border-foreground/25"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-5 w-5 items-center justify-center rounded-sm bg-secondary border border-border">
            <Cpu className="h-3 w-3 text-primary" />
          </div>
          <div className="flex flex-col items-start">
            <span className="text-[9px] leading-tight text-muted-foreground uppercase">
              Current selection
            </span>
            <span className="text-[10px] font-bold tracking-widest text-primary uppercase">
              {activeItem?.label || "Select Mode"}
            </span>
          </div>
        </div>
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[180] bg-foreground/25 dark:bg-black/60"
            />

            {/* Selector Grid */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-x-4 top-[20%] z-[181] flex flex-col gap-6 rounded-md border border-border bg-card p-6 shadow-sm"
              role="dialog"
              aria-modal="true"
              aria-label="Filter projects"
            >
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-primary" />
                  <span className="font-mono text-xs font-bold tracking-widest text-foreground uppercase">
                    Archive // Select Mode
                  </span>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  aria-label="Close filters"
                  className="rounded-sm p-1.5 transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>

              <div className="grid gap-2">
                {items.map((item, index) => {
                  const isActive = activeId === item.id
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onChange(item.id)
                        setIsOpen(false)
                      }}
                      className={`group relative flex items-center justify-between rounded-sm border p-3 font-mono transition-colors duration-150 ${
                        isActive 
                          ? "border-primary bg-primary/10" 
                          : "border-border bg-background hover:border-foreground/25 hover:bg-accent"
                      }`}
                    >
                      <div className="flex flex-col items-start">
                        <span className={`text-[9px] uppercase tracking-tighter tabular-nums ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                          ID: SYS_ARC_0{index + 1}
                        </span>
                        <span className={`text-[12px] font-bold uppercase ${isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`}>
                          {item.label}
                        </span>
                      </div>
                      
                      {typeof item.count === 'number' && (
                        <div className={`rounded-sm border px-2 py-0.5 text-[9px] tabular-nums ${isActive ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground"}`}>
                           {item.count.toString().padStart(2, '0')}
                        </div>
                      )}

                      {isActive && (
                        <div className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 bg-primary" />
                      )}
                    </button>
                  )
                })}
              </div>

              <div className="mt-2 flex items-center gap-2 border-t border-border pt-4">
                <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase">
                  System state: listening_for_input
                </span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
