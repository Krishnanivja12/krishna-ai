"use client"

import { useRef, useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { ArrowRight, Github, Linkedin, Mail, FileText } from "lucide-react"
import { TerminalCard } from "../blocks/terminal-card"
import { TiltShell } from "../blocks/tilt-shell"
import { TechTicker } from "../blocks/tech-ticker"
import { GlowCard } from "../blocks/glow-card"
import { HeroMesh } from "../blocks/hero-mesh"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useMode } from "@/hooks/use-mode"
import { HeroContent } from "@/lib/bio-data"
import { RESUMES } from "@/config/navigation-data"
import { SITE_METADATA } from "@/lib/site-metadata"
import { staggerContainer, cinematicReveal, headerReveal, lineReveal } from "@/lib/animations"
import { useAutoHighlight, useIsMobile, useReducedMotion } from "@/hooks/use-mobile-view-effect"
import { DiaText } from "../animations/text/dia-text"
import { TextBlurIn } from "../animations/text/blur-in"

interface HeroBentoProps {
  index: number
}

const expertiseAreas = ["LLM Fine-Tuning", "RAG Pipelines", "NLP Systems", "AI Agents"]

export function HeroBento({ index }: HeroBentoProps) {
  const { mode } = useMode()
  const content = HeroContent[mode as keyof typeof HeroContent] || HeroContent.generalist
  const resumeHref = RESUMES[0]?.href ?? "/resumes/KrishnaNivja_Resume.pdf"
  const [isHovered, setIsHovered] = useState(false)
  const isMobile = useIsMobile()
  const reducedMotion = useReducedMotion()
  const nameRef = useRef<HTMLSpanElement>(null)
  const isNameActive = useAutoHighlight(nameRef, isMobile)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [isInitialAnimationComplete, setIsInitialAnimationComplete] = useState(false)

  const ctaButtonClassName = `group gap-2 px-5 py-2.5 text-sm font-normal sm:px-6 sm:py-2.5`

  useEffect(() => {
    if (isMobile) return
    if (hasInteracted) return

    const expandTimer = setTimeout(() => setHasInteracted(true), 1200)

    return () => {
      clearTimeout(expandTimer)
    }
  }, [isMobile, hasInteracted])

  const shouldExpand = isHovered || isNameActive || hasInteracted

  const handleNameKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      setIsHovered(!isHovered)
      setHasInteracted(true)
    }
  }, [isHovered])

  return (
    <section id="home" className="relative overflow-hidden gpu-layer-paint" aria-labelledby="hero-heading">
      <HeroMesh />
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-10 md:pt-20 lg:pt-24 lg:pb-12">
        {/* Section label */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="mb-4 flex items-center gap-4"
        >
          <motion.span variants={headerReveal} className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase">
            index
          </motion.span>
          <motion.div variants={lineReveal} className="h-px flex-1 bg-border origin-left" aria-hidden="true" />
          <motion.span variants={headerReveal} className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground tabular-nums">
            {String(index).padStart(2, "0")}
          </motion.span>
        </motion.div>

        {/* Bento Grid */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:grid-rows-[auto_auto]"
        >
          {/* Card 1 - Intro (Left, spans 2 cols) */}
          <GlowCard as={motion.div} variants={cinematicReveal} className="sm:col-span-2 lg:col-span-2 flex flex-col gap-6 rounded-xl shadow-stripe-md p-6 md:p-8 lg:p-10 relative">
            <div className="relative z-10">
              <span className="mb-3 inline-block font-sans text-xs font-medium text-primary">
                <DiaText words={["AI/ML", "LLM", "NLP"]} duration={3500} /> {content.title}
              </span>

              <h1
                id="hero-heading"
                className="text-balance text-4xl font-light leading-[1.06] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[56px]"
              >
              <TextBlurIn as={motion.span} className="inline-block">Hello, I am</TextBlurIn>
              <br />
              <motion.span
                ref={nameRef}
                className="text-primary inline-flex flex-wrap cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
                tabIndex={0}
                role="button"
                aria-label="Expand name"
                onHoverStart={() => {
                  if (isMobile) return
                  setIsHovered(true)
                  setHasInteracted(true)
                }}
                onHoverEnd={() => !isMobile && setIsHovered(false)}
                onTap={() => {
                  setIsHovered(!isHovered)
                  setHasInteracted(true)
                }}
                onKeyDown={handleNameKeyDown}
              >
                <motion.span
                  initial={{ opacity: reducedMotion ? 1 : 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reducedMotion ? 0.01 : 0.15 }}
                >K</motion.span>
                <AnimatePresence>
                  {shouldExpand && isInitialAnimationComplete && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: reducedMotion ? 0.01 : 0.15, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      rishna
                    </motion.span>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {shouldExpand && isInitialAnimationComplete && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: reducedMotion ? 0.01 : 0.15, ease: "easeOut" }}
                      className="overflow-hidden whitespace-pre"
                    >
                      {" "}
                    </motion.span>
                  )}
                </AnimatePresence>

                <motion.span
                  initial={{ opacity: reducedMotion ? 1 : 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reducedMotion ? 0.01 : 0.15 }}
                >N</motion.span>
                <AnimatePresence>
                  {shouldExpand && isInitialAnimationComplete && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      transition={{ duration: reducedMotion ? 0.01 : 0.15, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      ivja
                    </motion.span>
                  )}
                </AnimatePresence>
                <motion.span
                  initial={{ opacity: reducedMotion ? 1 : 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: reducedMotion ? 0.01 : 0.15 }}
                  onAnimationComplete={() => setIsInitialAnimationComplete(true)}
                >.</motion.span>
              </motion.span>
            </h1>

            <TextBlurIn className="mt-4 max-w-xl text-[15px] font-normal leading-relaxed text-secondary-foreground lg:text-base">
              {content.description}
            </TextBlurIn>
          </div>

          {/* Key expertise tags */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reducedMotion ? 0.01 : 0.15, ease: "easeOut" }}
            className="flex flex-wrap gap-2"
          >
            {expertiseAreas.map((area) => (
              <Badge
                key={area}
                variant="default"
                className="px-2.5 py-1"
              >
                {area}
              </Badge>
            ))}
          </motion.div>

          {/* CTA Buttons + Socials */}
          <motion.div className="flex flex-wrap items-center gap-3">
            <Button asChild className={ctaButtonClassName}>
              <Link href="/about">
                About Me
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </Button>

            <Button asChild variant="outline" className="gap-2 px-5 py-2.5 text-sm font-normal">
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FileText className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                Resume
              </a>
            </Button>

            {/* Social icons */}
            <div className="flex items-center gap-2 sm:ml-2 sm:border-l sm:border-border sm:pl-3">
              <Button asChild variant="outline" size="icon" className="h-9 w-9 border-border bg-card text-secondary-foreground hover:border-primary/40 hover:bg-accent hover:text-primary">
                <a
                  href={SITE_METADATA.social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                >
                  <Github className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" size="icon" className="h-9 w-9 border-border bg-card text-secondary-foreground hover:border-primary/40 hover:bg-accent hover:text-primary">
                <a
                  href={SITE_METADATA.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" size="icon" className="h-9 w-9 border-border bg-card text-secondary-foreground hover:border-primary/40 hover:bg-accent hover:text-primary">
                <a
                  href={`mailto:${SITE_METADATA.social.email}`}
                  aria-label="Email"
                >
                  <Mail className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </a>
              </Button>
            </div>
          </motion.div>
        </GlowCard>

        {/* Card 2 - Active Shell (Right, spans 2 rows) */}
        <motion.div
          variants={cinematicReveal}
          className="hidden lg:flex flex-col lg:col-span-1 lg:row-span-2 min-h-[400px]"
        >
          <TiltShell className="flex flex-1 flex-col overflow-hidden rounded-xl border border-[#2e2b8c] bg-brand-dark text-white shadow-stripe-md">
            <TerminalCard key={mode} />
          </TiltShell>
        </motion.div>

        {/* Card 3 - Status (Stripe Warm Cream Band) */}
        <GlowCard as={motion.div} variants={cinematicReveal} className="flex items-center gap-4 rounded-lg bg-canvas-cream px-5 py-5">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          <div className="flex flex-col">
            <span className="font-mono text-[10px] tracking-[0.1em] text-secondary-foreground uppercase">
              current status
            </span>
            <span className="text-sm font-medium text-foreground">
              Available for Freelance & Full-time
            </span>
          </div>
        </GlowCard>

        {/* Card 4 - Tech Stack Ticker */}
        <GlowCard as={motion.div} variants={cinematicReveal} className="min-h-[72px] rounded-lg flex items-center">
          <TechTicker />
        </GlowCard>
        </motion.div>
      </div>
    </section>
  )
}