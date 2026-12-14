"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence, type Variants } from "framer-motion"
import Link from "next/link"
import { useTheme } from "next-themes"
import { flushSync } from "react-dom"
import { Sun, Moon, FileText, Download, ChevronRight } from "lucide-react"
import { useMode } from "@/hooks/use-mode"
import type { Mode } from "@/hooks/use-mode"
import { exploreLinks, modes, RESUMES } from "@/config/navigation-data"
import { socialLinks } from "@/components/layout/footer"
import { useIsMobile, useAtBottomHighlight } from "@/hooks/use-mobile-view-effect"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface MenuOverlayProps {
  isOpen: boolean
  onClose: () => void
}

const overlayVariants: Variants = {
  closed: {
    opacity: 0,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    }
  },
  opened: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    }
  }
}

const itemVariants: Variants = {
  closed: { y: 20, opacity: 0 },
  opened: { y: 0, opacity: 1 }
}

function NavStaggerItem({
  children,
  variants,
  className = "",
}: {
  children: React.ReactNode
  variants: Variants
  className?: string
}) {
  const [isItemReady, setIsItemReady] = useState(false)
  return (
    <motion.div
      variants={variants}
      onAnimationComplete={(definition) => {
        if (definition === "opened") setIsItemReady(true)
      }}
      className={cn("gpu-layer", className, !isItemReady && "pointer-events-none")}
      style={{ willChange: 'transform, opacity' }}
    >
      {children}
    </motion.div>
  )
}

export function MenuOverlay({ isOpen, onClose }: MenuOverlayProps) {
  const { setTheme, resolvedTheme } = useTheme()
  const { mode: activeMode, setMode: setActiveMode } = useMode()
  const [showResumes, setShowResumes] = useState(false)
  const [hoveredLink, setHoveredLink] = useState<string | null>(null)
  const isMobile = useIsMobile()
  const isAtBottom = useAtBottomHighlight(isMobile, 30)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [isOpen, onClose])

  const toggleTheme = (e: React.MouseEvent) => {
    const newTheme = resolvedTheme === "dark" ? "light" : "dark"

    if (!document.startViewTransition) {
      setTheme(newTheme)
      return
    }

    const x = e.clientX
    const y = e.clientY
    const endRadius = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y)
    )

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(newTheme)
      })
    })

    transition.ready.then(() => {
      const clipPath = [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`,
      ]

      document.documentElement.animate(
        {
          clipPath: clipPath,
        },
        {
          duration: 150,
          easing: "ease-out",
          pseudoElement: "::view-transition-new(root)",
        }
      )
    }).catch(() => {})
  }

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const isAnchor = href.startsWith("#") || href.startsWith("/#")
    const targetPathname = href.split("#")[0].replace("/", "") || "home"
    const currentPathname = window.location.pathname.replace("/", "") || "home"

    // If it's a section on the same page
    if (isAnchor && (targetPathname === currentPathname || (targetPathname === "home" && currentPathname === ""))) {
      e.preventDefault()
      const targetId = href.includes("#") ? `#${href.split("#")[1]}` : "#home"
      const targetElement = document.querySelector(targetId)

      onClose()

      // Wait for menu exit animation to complete before scrolling
      setTimeout(() => {
        if (targetId === "#home") {
          window.scrollTo({ top: 0, behavior: "smooth" })
        } else if (targetElement) {
          targetElement.scrollIntoView({ behavior: "smooth" })
        }
      }, 400)
    } else {
      // Regular page navigation
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial="closed"
          animate="opened"
          exit="closed"
          variants={overlayVariants}
          data-nav-overlay
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-[150] flex flex-col bg-background px-4 py-20 sm:px-6 md:px-20 md:py-24 overflow-y-auto overflow-x-hidden border-b border-border"
        >
          <div className="mx-auto flex w-full max-w-7xl flex-col lg:flex-row gap-10 lg:gap-24">

            {/* Left: Primary Links */}
            <div className="flex-1">
              <motion.span
                variants={itemVariants}
                className="mb-8 block font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase"
              >
                01. Explore
              </motion.span>
              <nav className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                {exploreLinks.map((link) => {
                  const isAnchor = link.href.includes("#")
                  const routeLabel = isAnchor 
                    ? `#${link.href.split("#")[1]}` 
                    : link.href.startsWith("/") ? link.href : `/${link.href}`

                  return (
                    <NavStaggerItem key={link.label} variants={itemVariants}>
                      <Link
                        href={link.href}
                        onMouseEnter={() => setHoveredLink(link.label)}
                        onMouseLeave={() => setHoveredLink(null)}
                        onClick={(e) => handleLinkClick(e, link.href)}
                        className={`group relative flex items-center justify-between py-2 font-mono text-xl md:text-2xl text-foreground transition-colors duration-150 px-3 sm:px-4 rounded-md sm:-ml-4 ${link.color}`}
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                            {"//"}
                          </span>
                          {link.label}
                        </div>

                        {/* Premium Route Indicator */}
                        <div className="flex items-center gap-4 overflow-hidden">
                          {/* Static version for Mobile/Tab (Subtle/Faint) */}
                          <div className="md:hidden font-mono text-[8px] tracking-[0.1em] opacity-[0.25] dark:opacity-[0.15] uppercase italic pr-2">
                            {routeLabel}
                          </div>

                          {/* Animated version for Desktop */}
                          <div className="hidden md:flex justify-end min-w-[80px]">
                            <AnimatePresence mode="wait">
                              {hoveredLink === link.label && (
                                <motion.span 
                                  key="indicator"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.15, ease: "easeOut" }}
                                  className="block font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase"
                                >
                                  {(link.href.startsWith("#") || link.href.startsWith("/#")) ? "Section" : "Page"}
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      </Link>
                    </NavStaggerItem>
                  )
                })}
              </nav>
            </div>

            {/* Right: Controls & Context */}
            <div className="w-full lg:w-80 flex flex-col gap-12">

              {/* Mode Selection */}
              <NavStaggerItem variants={itemVariants}>
                <div className="mb-6 flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    02. Perspective
                  </span>
                  <Badge variant="outline" className="rounded-full border-transparent bg-primary/10 px-2 py-0.5 text-[8px] tracking-widest text-primary uppercase">
                    Coming Soon
                  </Badge>
                </div>
                <div className="flex flex-col gap-2 opacity-50 grayscale pointer-events-none" aria-disabled="true">
                  {modes.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      disabled
                      tabIndex={-1}
                      onClick={() => setActiveMode(mode.id as Mode)}
                      className={`flex items-center justify-between rounded-sm border border-border px-4 py-3 font-mono text-xs transition-all ${activeMode === mode.id
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-secondary/40 text-muted-foreground hover:border-primary/50"
                        }`}
                    >
                      {mode.label}
                      {activeMode === mode.id && <ChevronRight className="h-3 w-3" />}
                    </button>
                  ))}
                </div>
              </NavStaggerItem>

              {/* Quick Actions */}
              <NavStaggerItem variants={itemVariants} className="flex flex-col gap-6">
                <div>
                  <span className="mb-4 block font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    03. Actions
                  </span>
                  <div className="relative">
                    <div className="flex flex-row gap-2">
                      <button
                        onClick={toggleTheme}
                        className="flex-1 flex items-center justify-center gap-2 rounded-sm border border-border bg-card py-3 font-mono text-xs text-foreground hover:border-foreground/25 hover:bg-accent transition-colors duration-150 group overflow-hidden"
                      >
                        <div className="relative h-4 w-4">
                          <AnimatePresence mode="wait">
                            <motion.div
                              key={resolvedTheme}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.15, ease: "easeOut" }}
                              className="absolute inset-0 flex items-center justify-center"
                            >
                              {resolvedTheme === "dark" ? (
                                <Sun size={14} className="text-primary" />
                              ) : (
                                <Moon size={14} className="text-primary" />
                              )}
                            </motion.div>
                          </AnimatePresence>
                        </div>
                        Theme
                      </button>

                      <button
                        onClick={() => setShowResumes(!showResumes)}
                        className={`flex-1 flex items-center justify-center gap-2 rounded-sm border border-border py-3 font-mono text-xs transition-colors duration-150 ${showResumes ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground hover:border-foreground/25 hover:bg-accent"
                          }`}
                      >
                        <FileText className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                        Resume
                        <ChevronRight className={cn("h-3.5 w-3.5 transition-transform duration-150", showResumes && "-rotate-90")} strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    </div>

                    <AnimatePresence>
                      {showResumes && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="absolute bottom-full right-0 mb-3 w-full lg:w-full md:w-[calc(50%-4px)] flex flex-col gap-1 rounded-sm border border-border bg-card p-1 shadow-sm z-20"
                        >
                          <div className="px-3 py-2 border-b border-border/50 mb-1 text-right">
                            <span className="font-mono text-[8px] tracking-widest text-muted-foreground uppercase block italic">Download Version</span>
                          </div>
                          {RESUMES.map((resume, idx) => (
                            <motion.a
                              key={resume.id}
                              href={resume.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              className="gpu-layer flex items-center justify-end gap-3 rounded-sm px-3 py-2.5 font-mono text-[10px] hover:bg-primary hover:text-primary-foreground transition-all group text-right"
                            >
                              <ChevronRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-50 transition-all rotate-180" strokeWidth={1.5} aria-hidden="true" />
                              <span className="flex items-center gap-2">
                                {resume.label}
                                <Download className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100 transition-opacity" strokeWidth={1.5} aria-hidden="true" />
                              </span>
                            </motion.a>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Socials */}
                <div>
                  <span className="mb-4 block font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    04. Network
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {socialLinks.map((social) => {
                      return (
                        <NavStaggerItem
                          key={social.label}
                          variants={itemVariants}
                        >
                          <Button
                            asChild
                            variant="outline"
                            size="icon"
                            className={cn(
                              "group relative h-10 w-10 border-border bg-card text-muted-foreground transition-colors duration-150",
                              social.color,
                              isAtBottom && "border-foreground/25 bg-accent text-primary"
                            )}
                          >
                            <a
                              href={social.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={social.label}
                            >
                              <social.icon
                                className="h-4 w-4"
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                            </a>
                          </Button>
                        </NavStaggerItem>
                      );
                    })}
                  </div>
                </div>
              </NavStaggerItem>

            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
