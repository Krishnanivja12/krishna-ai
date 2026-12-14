"use client"

import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { Award, ExternalLink, ChevronDown, ChevronUp } from "lucide-react"
import { certificates } from "@/lib/bio-data"
import { useMode } from "@/hooks/use-mode"
import { cinematicReveal, staggerContainer, fadeUpVariant } from "@/lib/animations"
import { useIsMobile, useAutoHighlight } from "@/hooks/use-mobile-view-effect"
import { SectionHeader } from "../layout/section-header"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

const INITIAL_COUNT = 4

interface CertificatesSectionProps {
  index: number
}

export function CertificatesSection({ index }: CertificatesSectionProps) {
  const isMobile = useIsMobile()
  const { mode } = useMode()
  const [expanded, setExpanded] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const isButtonActive = useAutoHighlight(buttonRef, isMobile)

  // Filter logic
  const filteredCertificates = certificates.filter((cert) =>
    mode === "generalist" || cert.modes.includes(mode)
  )

  const visible = expanded ? filteredCertificates : filteredCertificates.slice(0, INITIAL_COUNT)
  const hasMore = filteredCertificates.length > INITIAL_COUNT

  // Calculate empty slots to fill the 2-column grid
  const remainder = visible.length % 2
  const emptySlots = remainder === 0 ? 0 : 2 - remainder

  return (
    <section id="certificates" className="border-t border-border bg-canvas-soft" aria-labelledby="certificates-heading">
      <div className="mx-auto max-w-7xl px-4 py-10 md:py-14 lg:py-16">
        <SectionHeader
          index={index}
          title="Certifications"
          subtitle="Courses and job simulations completed alongside hands-on project work."
        />

        <h2 id="certificates-heading" className="sr-only">Certificates</h2>

        <motion.div
          id="certificates-grid"
          key={expanded ? "expanded" : "collapsed"}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="grid gap-px overflow-hidden rounded-lg border border-border bg-border shadow-stripe-sm md:grid-cols-2">
{visible.map((cert) => (
              <CertificateCard key={cert.title} cert={cert} isMobile={isMobile} />
            ))}
          {Array.from({ length: emptySlots }).map((_, i) => (
            <motion.div
              variants={cinematicReveal}
              key={`empty-${i}`}
              className="hidden md:block bg-background"
              aria-hidden="true"
            />
          ))}
        </motion.div>

        {/* Expand/Collapse button */}
        {hasMore && (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUpVariant}
            className="mt-6 flex justify-center">
            <Button
              ref={buttonRef}
              variant="outline"
              onClick={() => setExpanded((prev) => !prev)}
              className={`group h-auto gap-2 px-5 py-2.5 text-sm font-normal tabular-nums ${isButtonActive ? "border-primary bg-accent" : ""}`}
              aria-expanded={expanded}
              aria-controls="certificates-grid"
            >
              {expanded ? "Show Less" : `Show All (${filteredCertificates.length})`}
              {expanded ? (
                <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              )}
            </Button>
          </motion.div>
        )}
      </div>
    </section>
  )
}

function CertificateCard({ cert, isMobile }: { cert: typeof certificates[number], isMobile: boolean }) {
  const ref = useRef(null)
  const isActive = useAutoHighlight(ref, isMobile)

  return (
    <motion.div
      ref={ref}
      variants={cinematicReveal}
      className={`relative bg-card lg:hover:z-10 ${isActive ? "z-10" : "z-0"}`}
    >
      <div className={`group flex flex-col gap-2 lg:gap-3 h-full p-4 md:p-6 transition-colors duration-150 lg:hover:bg-canvas-soft ${isActive ? "bg-canvas-soft" : "bg-card"}`}>
        <div className="flex items-start justify-between">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors duration-150 lg:group-hover:bg-primary lg:group-hover:text-primary-foreground ${isActive ? "bg-primary text-primary-foreground border-primary" : "bg-canvas-soft text-primary border-border"}`}
          >
            <Award className="h-3.5 w-3.5" strokeWidth={1.5} />
          </div>
          {cert.credentialUrl && (
            <a
              href={cert.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${cert.title} credential`}
              className="flex h-8 w-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          )}
        </div>

        <div className="flex flex-col gap-0.5">
          <h3 className="text-sm font-medium leading-tight text-foreground">
            {cert.title}
          </h3>
          <span className="font-mono text-xs text-primary">
            {cert.issuer}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between">
          <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
            {cert.date}
          </span>
          <div className="flex gap-1">
            {cert.modes.map((mode) => (
              <Badge
                key={mode}
                variant="outline"
                className="border-border px-1.5 py-0.5 text-[9px] text-muted-foreground"
              >
                {mode}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}