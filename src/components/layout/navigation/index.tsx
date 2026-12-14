"use client"

import { useEffect, useState, useCallback } from "react"
import { usePathname } from "next/navigation"
import { motion } from "framer-motion"
import Link from "next/link"
import { Terminal, Search } from "lucide-react"
import { MenuToggle } from "./menu-toggle"
import { MenuOverlay } from "./menu-overlay"
import { CommandPalette } from "@/components/blocks/command-palette"
import { Button } from "@/components/ui/button"
import { useScrollLock } from "@/hooks/use-scroll-lock"
import { useProjectModal } from "@/hooks/use-project-modal"
import { useNavigationHub } from "@/contexts/navigation-hub-context"
import { easePremium } from "@/lib/animations"

const SECTION_INDEX = [
  { id: "home", num: "01", label: "INDEX" },
  { id: "about", num: "02", label: "ABOUT" },
  { id: "skills", num: "03", label: "SKILLS" },
  { id: "experience", num: "04", label: "EXP" },
  { id: "projects", num: "05", label: "PROJECTS" },
  { id: "certificates", num: "06", label: "CERTS" },
  { id: "services", num: "07", label: "SERVICES" },
  { id: "contact", num: "08", label: "CONTACT" },
]

export function Navigation() {
  const { isOpen, setIsOpen, toggleOpen } = useNavigationHub()
  const { selectedProject } = useProjectModal()
  const pathname = usePathname()
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [activeSection, setActiveSection] = useState(SECTION_INDEX[0])

  useScrollLock(isOpen)

  const handlePaletteChange = useCallback((next: boolean) => {
    setPaletteOpen(next)
    if (next) setIsOpen(false)
  }, [setIsOpen])

  const handleMenuToggle = useCallback(() => {
    if (!isOpen) setPaletteOpen(false)
    toggleOpen()
  }, [isOpen, toggleOpen])

  // Track visible homepage section for header telemetry indicator
  useEffect(() => {
    if (pathname !== "/") return
    const elements = SECTION_INDEX
      .map((s) => ({ meta: s, el: document.getElementById(s.id) }))
      .filter((entry): entry is { meta: typeof SECTION_INDEX[number]; el: HTMLElement } => Boolean(entry.el))

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible.length === 0) return
        const match = SECTION_INDEX.find((s) => s.id === visible[0].target.id)
        if (match) setActiveSection(match)
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.25, 0.5, 0.75] },
    )

    elements.forEach(({ el }) => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname])

  // Tap-based menu toggle for touch devices (reliable on mobile)
  useEffect(() => {
    let lastTap = 0
    let tapTimeout: ReturnType<typeof setTimeout>

    const handleTouchEnd = (e: TouchEvent) => {
      // Disable for PC/Mouse users
      const isPC = window.matchMedia("(pointer: fine)").matches
      if (isPC) return

      // Don't trigger if modal is open
      if (selectedProject) return

      const target = e.target as HTMLElement
      const isInteractive = target.closest('button, a, input, [role="button"]')
      if (isInteractive) return

      const currentTime = new Date().getTime()
      const tapLength = currentTime - lastTap

      clearTimeout(tapTimeout)

      if (tapLength < 300 && tapLength > 0) {
        // Double tap detected
        e.preventDefault()
        toggleOpen()
        lastTap = 0
      } else {
        lastTap = currentTime
        // Reset after single tap timeout
        tapTimeout = setTimeout(() => {
          lastTap = 0
        }, 300)
      }
    }

    window.addEventListener("touchend", handleTouchEnd, { passive: false })
    return () => {
      window.removeEventListener("touchend", handleTouchEnd)
      clearTimeout(tapTimeout)
    }
  }, [toggleOpen, selectedProject])

  // Browser "Back" button support to close menu
  useEffect(() => {
    if (isOpen) {
      // Push a new state to history when menu opens
      window.history.pushState({ menuOpen: true }, "")
    }

    const handlePopState = (e: PopStateEvent) => {
      if (isOpen) {
        e.preventDefault()
        setIsOpen(false)
      }
    }

    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [isOpen, setIsOpen])

  const sectionTag =
    pathname === "/about"
      ? "ABOUT"
      : pathname === "/projects"
        ? "PROJECTS"
        : `${activeSection.num} / ${activeSection.label}`

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[160] transition-[transform,opacity] duration-200 ease-out ${selectedProject ? "opacity-0 pointer-events-none -translate-y-full" : "opacity-100 pointer-events-auto translate-y-0"
          }`}
      >
        <div className="mx-auto max-w-7xl px-4 py-3 md:py-5 flex items-center justify-between gap-2 pointer-events-auto">

          {/* Logo + Active Section Telemetry */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{
              opacity: isOpen ? 0 : 1,
              x: isOpen ? -10 : 0
            }}
            transition={{ duration: 0.2, ease: easePremium }}
            className={`flex items-center gap-2 ${isOpen ? "pointer-events-none" : ""}`}
          >
            <Link
              href="/"
              onClick={() => setIsOpen(false)}
              className="group flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 shadow-stripe-sm transition-[transform,border-color,box-shadow] duration-150 hover:border-input active:scale-[0.98]"
            >
              <Terminal className="h-3.5 w-3.5 shrink-0 text-primary" strokeWidth={1.5} aria-hidden="true" />
              <span className="font-mono text-xs tracking-tight text-foreground font-medium">
                Krishna.dev
              </span>
            </Link>
            <span
              className="hidden md:inline-flex items-center rounded-full border border-border bg-card px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-muted-foreground tabular-nums shadow-stripe-sm"
              aria-live="polite"
            >
              {sectionTag}
            </span>
          </motion.div>

          {/* Cmd+K + Menu Toggle */}
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, ease: easePremium }}
            className="flex items-center gap-2"
          >
            <Button
              type="button"
              variant="outline"
              onClick={() => handlePaletteChange(true)}
              aria-label="Open command palette"
              className="h-10 gap-2 rounded-full border-border bg-card px-3 font-sans text-xs text-muted-foreground shadow-stripe-sm transition-colors duration-150 hover:border-input hover:bg-accent hover:text-accent-foreground"
            >
              <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden sm:inline-flex items-center rounded-full border border-border bg-canvas-soft px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                ⌘K
              </kbd>
            </Button>
            <MenuToggle isOpen={isOpen} toggle={handleMenuToggle} />
          </motion.div>
        </div>
      </header>

      <MenuOverlay isOpen={isOpen} onClose={() => setIsOpen(false)} />
      <CommandPalette open={paletteOpen} onOpenChange={handlePaletteChange} />
    </>
  )
}
