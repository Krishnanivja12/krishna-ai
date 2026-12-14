"use client"

import { useRef } from "react"
import { motion } from "framer-motion"
import { GraduationCap, MapPin, Calendar } from "lucide-react"
import { aboutContent, education } from "@/lib/bio-data"
import { useMode } from "@/hooks/use-mode"
import { cinematicReveal, staggerContainer, headerReveal } from "@/lib/animations"
import { useIsMobile, useAutoHighlight } from "@/hooks/use-mobile-view-effect"
import { GlowCard } from "../blocks/glow-card"
import { SectionHeader } from "../layout/section-header"

interface AboutSectionProps {
  index: number
}

export function AboutSection({ index }: AboutSectionProps) {
  const { mode } = useMode()
  const activeBio = aboutContent[mode] || aboutContent.generalist
  const isMobile = useIsMobile()

  return (
    <section id="about" className="border-t border-border bg-canvas-soft" aria-labelledby="about-heading">
      <div className="mx-auto max-w-7xl px-4 py-10 md:py-14 lg:py-16">
        <SectionHeader 
          index={index} 
          title="About & Education" 
          subtitle="How I think about models, APIs, and shipping ML that holds up outside a notebook."
        />

        <h2 id="about-heading" className="sr-only">About & Education</h2>

        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="grid gap-8 lg:grid-cols-2 items-stretch">
          {/* About text */}
          <GlowCard as={motion.div} variants={cinematicReveal} className="flex flex-col gap-6 p-4 md:p-8 h-full">
            <div className="flex items-start justify-between">
              <motion.span variants={headerReveal} className="font-mono text-[10px] tracking-widest text-primary uppercase">
                {mode === "generalist" ? "about_me" : `about_${mode.replace("-", "_")}`}
              </motion.span>
              <motion.span variants={headerReveal} className="font-mono text-[10px] text-muted-foreground">
                {"//"}
              </motion.span>
            </div>
            <div className="flex flex-col gap-4">
              {activeBio.map((paragraph, i) => (
                <p 
                  key={i} 
                  className="text-sm md:text-[15px] leading-relaxed text-secondary-foreground text-left"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </GlowCard>

          {/* Education */}
          <motion.div variants={staggerContainer} className="flex flex-col gap-4">
            {education.map((edu) => (
              <EducationCard key={edu.degree} edu={edu} isMobile={isMobile} />
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

function EducationCard({ edu, isMobile }: { edu: typeof education[number], isMobile: boolean }) {
  const ref = useRef(null)
  const isActive = useAutoHighlight(ref, isMobile)

  return (
    <motion.div
      ref={ref}
      variants={cinematicReveal}
      className={`group flex flex-col gap-4 rounded-lg border bg-card px-5 py-6 md:p-8 shadow-stripe-sm transition-all duration-150 lg:hover:border-input lg:hover:shadow-stripe-md ${isActive ? "border-input shadow-stripe-md" : "border-border"}`}
    >
      <div className="flex items-start gap-4">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border transition-colors duration-150 lg:group-hover:bg-primary lg:group-hover:text-primary-foreground ${isActive ? "bg-primary text-primary-foreground border-primary" : "bg-canvas-soft text-primary"}`}>
          <GraduationCap className="h-5 w-5" strokeWidth={1.5} />
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="text-base font-light tracking-[-0.015em] leading-tight text-foreground">
            {edu.degree}
          </h3>
          <span className="font-mono text-xs text-primary">
            {edu.school}
          </span>
        </div>
      </div>

      <p className="font-mono text-[11px] text-foreground">
        {edu.focus}
      </p>

      <p className="text-xs md:text-sm leading-relaxed text-muted-foreground italic border-l-2 border-primary/20 pl-4">
        {edu.description}
      </p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
          <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          {edu.location}
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
          <Calendar className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          {edu.period}
        </div>
      </div>
    </motion.div>
  )
}