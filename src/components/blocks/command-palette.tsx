"use client"

import { useEffect, useMemo, useRef, useState, useCallback } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { AnimatePresence, motion } from "framer-motion"
import {
  Search,
  CornerDownLeft,
  Compass,
  FolderGit2,
  Copy,
  Check,
  FileText,
  Sun,
  Moon,
  X,
  Sparkles,
} from "lucide-react"
import { projects } from "@/lib/project-data"
import { RESUMES } from "@/config/navigation-data"
import { SITE_METADATA } from "@/lib/site-metadata"
import { useScrollLock } from "@/hooks/use-scroll-lock"
import { openAIAssistant } from "@/components/blocks/ai-assistant"
import { modalPanelVariants } from "@/lib/animations"

interface CommandItem {
  id: string
  group: "Navigate" | "Projects" | "Actions"
  label: string
  meta?: string
  keywords: string
  icon: React.ElementType
  run: () => void
}

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const navTargets = [
  { id: "nav-home", label: "Home", href: "/#home", meta: "01" },
  { id: "nav-about-section", label: "About (Overview)", href: "/#about", meta: "02" },
  { id: "nav-about-page", label: "About Page", href: "/about", meta: "PAGE" },
  { id: "nav-skills", label: "Skills & Tech", href: "/#skills", meta: "03" },
  { id: "nav-experience", label: "Work Experience", href: "/#experience", meta: "04" },
  { id: "nav-projects", label: "Projects Page", href: "/projects", meta: "PAGE" },
  { id: "nav-certificates", label: "Certifications", href: "/#certificates", meta: "06" },
  { id: "nav-services", label: "Services", href: "/#services", meta: "07" },
  { id: "nav-contact", label: "Contact", href: "/#contact", meta: "08" },
]

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useScrollLock(open)

  const close = useCallback(() => {
    setQuery("")
    setActiveIndex(0)
    onOpenChange(false)
  }, [onOpenChange])

  // Clear pending copied indicator on unmount
  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current)
    }
  }, [])

  // Global Cmd+K / Ctrl+K toggle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        if (open) {
          close()
        } else {
          setQuery("")
          setActiveIndex(0)
          onOpenChange(true)
        }
      } else if (e.key === "Escape" && open) {
        e.preventDefault()
        close()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, close, onOpenChange])

  useEffect(() => {
    if (!open) return
    const id = setTimeout(() => inputRef.current?.focus(), 20)
    return () => clearTimeout(id)
  }, [open])

  const items = useMemo<CommandItem[]>(() => {
    const goTo = (href: string) => {
      close()
      if (href.startsWith("/#") && pathname === "/") {
        const targetId = href.slice(1)
        setTimeout(() => {
          if (targetId === "#home") {
            window.scrollTo({ top: 0, behavior: "smooth" })
          } else {
            document.querySelector(targetId)?.scrollIntoView({ behavior: "smooth" })
          }
        }, 60)
        return
      }
      router.push(href)
    }

    const navItems: CommandItem[] = navTargets.map((item) => ({
      id: item.id,
      group: "Navigate",
      label: item.label,
      meta: item.meta,
      keywords: `${item.label} ${item.href} navigate jump`,
      icon: Compass,
      run: () => goTo(item.href),
    }))

    const projectItems: CommandItem[] = projects
      .filter((p) => Boolean(p.github))
      .map((project, idx) => ({
        id: `prj-${idx}`,
        group: "Projects",
        label: project.title,
        meta: "GITHUB",
        keywords: `${project.title} ${project.tags.join(" ")}`,
        icon: FolderGit2,
        run: () => {
          window.open(project.github, "_blank", "noopener,noreferrer")
          close()
        },
      }))

    const resumeHref = RESUMES[0]?.href
    const actionItems: CommandItem[] = [
      {
        id: "act-ask-ai",
        group: "Actions",
        label: "Ask Krishna's AI Agent",
        meta: "RAG",
        keywords: "ai assistant chat ask rag agent llm question",
        icon: Sparkles,
        run: () => {
          close()
          openAIAssistant()
        },
      },
      {
        id: "act-email",
        group: "Actions",
        label: copied ? "Email copied" : "Copy email address",
        meta: SITE_METADATA.social.email,
        keywords: "email copy contact mail",
        icon: copied ? Check : Copy,
        run: () => {
          navigator.clipboard?.writeText(SITE_METADATA.social.email).then(() => {
            setCopied(true)
            if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current)
            copiedTimerRef.current = setTimeout(() => setCopied(false), 1800)
          }).catch(() => {
            // Clipboard unavailable in insecure context
          })
        },
      },
      ...(resumeHref
        ? [{
            id: "act-resume",
            group: "Actions" as const,
            label: "Open AI/ML Resume",
            meta: "PDF",
            keywords: "resume cv pdf download",
            icon: FileText,
            run: () => {
              window.open(resumeHref, "_blank", "noopener,noreferrer")
              close()
            },
          }]
        : []),
      {
        id: "act-theme",
        group: "Actions",
        label: `Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`,
        meta: resolvedTheme === "dark" ? "LIGHT" : "DARK",
        keywords: "theme dark light mode appearance",
        icon: resolvedTheme === "dark" ? Sun : Moon,
        run: () => {
          setTheme(resolvedTheme === "dark" ? "light" : "dark")
          close()
        },
      },
    ]

    return [...navItems, ...projectItems, ...actionItems]
  }, [close, copied, pathname, resolvedTheme, router, setTheme])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    )
  }, [items, query])

  const safeIndex = filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1)

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      if (filtered.length > 0) setActiveIndex((i) => (i + 1) % filtered.length)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      if (filtered.length > 0) setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length)
    } else if (e.key === "Enter" && safeIndex >= 0) {
      e.preventDefault()
      filtered[safeIndex].run()
    }
  }

  const groups = useMemo(() => {
    const order: CommandItem["group"][] = ["Navigate", "Projects", "Actions"]
    return order
      .map((group) => ({
        group,
        entries: filtered
          .map((item, flatIndex) => ({ item, flatIndex }))
          .filter(({ item }) => item.group === group),
      }))
      .filter((g) => g.entries.length > 0)
  }, [filtered])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[210] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            onClick={close}
            className="fixed inset-0 bg-foreground/25 dark:bg-black/60"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            variants={modalPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border bg-card shadow-stripe-md"
          >
            {/* Search row */}
            <div className="flex items-center gap-2.5 border-b border-border px-3.5 py-3">
              <Search className="h-4 w-4 shrink-0 text-primary" strokeWidth={1.5} aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Jump to section, project, or action..."
                aria-label="Search commands"
                aria-activedescendant={safeIndex >= 0 ? filtered[safeIndex].id : undefined}
                className="flex-1 bg-transparent font-mono text-xs text-foreground placeholder:text-muted-foreground/60 outline-none"
              />
              <button
                type="button"
                onClick={close}
                aria-label="Close command palette"
                className="rounded-sm p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[55vh] overflow-y-auto p-2" role="listbox">
              {groups.length === 0 ? (
                <div className="px-3 py-6 text-center">
                  <p className="mb-3 font-mono text-[11px] text-muted-foreground">
                    No commands match &quot;{query}&quot;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const q = query.trim()
                      close()
                      openAIAssistant(q)
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary-deep transition-colors duration-150"
                  >
                    <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    Ask Krishna.ai: &quot;{query.trim()}&quot;
                  </button>
                </div>
              ) : (
                groups.map(({ group, entries }) => (
                  <div key={group} className="mb-2 last:mb-0">
                    <div className="px-2.5 py-1.5 font-mono text-[9px] tracking-[0.18em] text-muted-foreground/70 uppercase">
                      {group}
                    </div>
                    <div className="space-y-0.5">
                      {entries.map(({ item, flatIndex }) => {
                        const isSelected = flatIndex === safeIndex
                        return (
                          <button
                            key={item.id}
                            id={item.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onMouseEnter={() => setActiveIndex(flatIndex)}
                            onClick={item.run}
                            className={`flex w-full items-center justify-between gap-3 rounded-sm px-2.5 py-2 text-left font-mono text-xs transition-colors ${
                              isSelected
                                ? "bg-accent text-foreground"
                                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <item.icon
                                className={`h-3.5 w-3.5 shrink-0 ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                                strokeWidth={1.5}
                                aria-hidden="true"
                              />
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.meta && (
                              <span className="shrink-0 text-[9px] tracking-wider text-muted-foreground/70 tabular-nums uppercase">
                                {item.meta}
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer hints */}
            <div className="flex items-center justify-between border-t border-border px-3.5 py-2 font-mono text-[9px] text-muted-foreground/70">
              <span className="flex items-center gap-2">
                <span>↑↓ move</span>
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="h-2.5 w-2.5" strokeWidth={1.5} aria-hidden="true" />
                  select
                </span>
              </span>
              <span>ESC close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
