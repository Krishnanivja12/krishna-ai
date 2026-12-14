"use client"

import { useRef } from "react"
import { motion } from "framer-motion"
import { Cpu, Brain, BarChart3 } from "lucide-react"
import { cinematicReveal, staggerContainer } from "@/lib/animations"
import { useIsMobile, useAutoHighlight } from "@/hooks/use-mobile-view-effect"
import { SectionHeader } from "../layout/section-header"
import { Badge } from "@/components/ui/badge"

interface ServicesStripProps {
  index: number
}

const services = [
  {
    icon: Cpu,
    title: "LLM Fine-Tuning",
    tags: ["LoRA", "QLoRA", "PEFT", "Mistral"],
    description: "Adapt open-weight LLMs to your domain with LoRA, QLoRA, and PEFT — smaller memory footprint, sharper task accuracy.",
  },
  {
    icon: Brain,
    title: "AI Integration",
    tags: ["LLMs", "Automation", "Scraping"],
    description: "Connect LLMs, RAG retrieval, and automation scripts to existing apps through clean FastAPI endpoints.",
  },
  {
    icon: BarChart3,
    title: "Data Analysis",
    tags: ["Cleaning", "Visualization", "Insights"],
    description: "Clean messy datasets, run exploratory analysis, and turn findings into charts you can act on.",
  },
]

export function ServicesStrip({ index }: ServicesStripProps) {
  const isMobile = useIsMobile()

  return (
    <section id="services" className="border-t border-border" aria-labelledby="services-heading">
      <div className="mx-auto max-w-7xl px-4 py-10 md:py-14 lg:py-16">
        <SectionHeader 
          index={index} 
          title="Core Services" 
          subtitle="Three areas where I can help take an AI idea from dataset to working app."
        />

        <h2 id="services-heading" className="sr-only">Services</h2>

        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="grid gap-px overflow-hidden rounded-lg border border-border bg-border shadow-stripe-sm md:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.title} service={service} isMobile={isMobile} />
          ))}
        </motion.div>
      </div>
    </section>
  )
}

function ServiceCard({ service, isMobile }: { service: typeof services[number], isMobile: boolean }) {
  const ref = useRef(null)
  const isActive = useAutoHighlight(ref, isMobile)

  return (
    <motion.div
      ref={ref}
      variants={cinematicReveal}
      className={`relative bg-card lg:hover:z-10 ${isActive ? "z-10" : "z-0"}`}
    >
      <div className={`group flex flex-col gap-6 h-full p-5 lg:p-8 transition-colors duration-150 lg:hover:bg-canvas-soft ${isActive ? "bg-canvas-soft" : "bg-card"}`}>
      <div className="flex items-start justify-between">
        <service.icon
          className="h-5 w-5 text-primary"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <span className="font-mono text-[10px] text-muted-foreground">
          {"//"}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-lg lg:text-xl font-light tracking-[-0.015em] text-foreground">
          {service.title}
        </h3>
        <p className="text-sm leading-relaxed text-secondary-foreground">
          {service.description}
        </p>
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        {service.tags.map((tag) => (
          <Badge
            key={tag}
            variant="outline"
            className={`transition-colors duration-150 lg:group-hover:border-foreground/25 lg:group-hover:text-foreground ${isActive ? "border-foreground/25 text-foreground" : "border-border text-muted-foreground"}`}
          >
            {tag}
          </Badge>
        ))}
      </div>
      </div>
    </motion.div>
  )
}