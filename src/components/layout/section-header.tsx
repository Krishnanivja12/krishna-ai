"use client"

import { motion } from "framer-motion"
import { headerReveal, lineReveal, staggerContainer, characterContainer } from "@/lib/animations"

interface SectionHeaderProps {
  index: number
  title: string
  subtitle?: string
  as?: "h1" | "h2"
}

export function SectionHeader({ index, title, subtitle, as = "h2" }: SectionHeaderProps) {
  const characters = title.split("")
  const Heading = as === "h1" ? motion.h1 : motion.h2

  return (
    <motion.div 
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      variants={staggerContainer}
      className="mb-8 flex flex-col gap-5 md:mb-10 md:flex-row md:items-end md:justify-between"
    >
      <div className="flex flex-col gap-4">
        <motion.div variants={headerReveal} className="flex items-center gap-4">
          <span className="font-mono text-[10px] tracking-[0.1em] text-primary font-medium uppercase tabular-nums">
             {String(index).padStart(2, "0")}
          </span>
          <motion.div 
            variants={lineReveal} 
            className="h-[1px] w-8 bg-border origin-left" 
            aria-hidden="true"
          />
          <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground uppercase tabular-nums">
             Archive_00{index}
          </span>
        </motion.div>
        
        <Heading 
          variants={characterContainer}
          className="flex flex-wrap text-3xl font-light leading-[1.1] tracking-[-0.025em] text-foreground sm:text-4xl lg:text-5xl"
        >
          {characters.map((char, i) => (
            <motion.span 
              key={i} 
              variants={headerReveal}
              className={char === " " ? "mr-[0.2em]" : ""}
            >
              {char}
            </motion.span>
          ))}
        </Heading>
      </div>
      
      {subtitle && (
        <motion.div variants={headerReveal} className="max-w-md">
          <p className="font-sans text-sm md:text-[15px] leading-relaxed text-muted-foreground text-left md:text-right">
            {subtitle}
          </p>
        </motion.div>
      )}
    </motion.div>
  )
}
