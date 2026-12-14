"use client"

import { useRef } from "react"
import { motion } from "framer-motion"
import { Briefcase, Calendar, MapPin } from "lucide-react"
import { experiences } from "@/lib/bio-data"
import { cinematicReveal, staggerContainer } from "@/lib/animations"
import { useIsMobile, useAutoHighlight } from "@/hooks/use-mobile-view-effect"
import { SectionHeader } from "../layout/section-header"
import { Badge } from "@/components/ui/badge"

interface ExperienceSectionProps {
  index: number
}

export function ExperienceSection({ index }: ExperienceSectionProps) {
  const isMobile = useIsMobile()

  return (
    <section id="experience" className="border-t border-border bg-canvas-soft" aria-labelledby="experience-heading">
      <div className="mx-auto max-w-7xl px-4 py-10 md:py-14 lg:py-16">
        <SectionHeader 
          index={index} 
          title="Work Experience" 
          subtitle="Roles where I built RAG agents, tuned models, and shipped inference APIs."
        />

        <h2 id="experience-heading" className="sr-only">Work Experience</h2>

        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="flex flex-col gap-4">
          {experiences.map((exp, index) => (
            <ExperienceCard key={`${exp.company}-${exp.role}`} exp={exp} index={index} isMobile={isMobile} />
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function ExperienceCard({ exp, index, isMobile }: { exp: typeof experiences[number], index: number, isMobile: boolean }) {
  const ref = useRef(null)
  const isActive = useAutoHighlight(ref, isMobile)

  return (
    <motion.div
      ref={ref}
      variants={cinematicReveal}
      className={`group relative flex flex-col gap-6 rounded-lg border bg-card px-5 py-6 md:p-6 lg:p-8 shadow-stripe-sm transition-all duration-150 lg:hover:border-input lg:hover:shadow-stripe-md ${isActive ? "border-input shadow-stripe-md" : "border-border"}`}
    >
      {/* Top row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 lg:group-hover:bg-primary lg:group-hover:text-primary-foreground ${isActive ? "bg-primary text-primary-foreground border-primary" : "bg-canvas-soft text-primary border-border"}`}
          >
            <Briefcase className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-base font-light tracking-[-0.015em] text-foreground">{exp.role}</h3>
            <span className="font-mono text-xs text-primary">{exp.company}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:text-right">
          <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            {exp.location}
          </span>
          <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground tabular-nums">
            <Calendar className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            {exp.period}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm leading-relaxed text-secondary-foreground text-left">
        {exp.description}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        {exp.tags.map((tag) => (
          <Badge
            key={tag}
            variant="default"
            className={isActive ? "bg-accent text-accent-foreground" : "bg-canvas-soft text-secondary-foreground border border-border"}
          >
            {tag}
          </Badge>
        ))}
      </div>

      {/* Index marker */}
      <span className="absolute right-4 top-3 font-mono text-[10px] text-muted-foreground tabular-nums">
        {String(index + 1).padStart(2, "0")}
      </span>
    </motion.div>
  )
}