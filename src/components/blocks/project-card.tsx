"use client"

import { useRef, memo } from "react"
import { motion, Variants } from "framer-motion"
import { Github, ExternalLink } from "lucide-react"
import { Project } from "@/lib/project-data"
import { useIsMobile, useAutoHighlight } from "@/hooks/use-mobile-view-effect"
import { Badge } from "@/components/ui/badge"

interface ProjectCardProps {
  project: Project
  index: number
  onClick: (project: Project, rect?: DOMRect) => void
  variants?: Variants
  limitTags?: boolean
}

export const ProjectCard = memo(function ProjectCard({ project, index, onClick, variants, limitTags = false }: ProjectCardProps) {
  const isMobile = useIsMobile()

  const tagsToShow = limitTags ? project.tags.slice(0, 5) : project.tags
  const remainingTags = limitTags ? project.tags.length - 5 : 0

  const ref = useRef<HTMLDivElement>(null)
  const isActive = useAutoHighlight(ref, isMobile)

  const handleClick = () => {
    const rect = ref.current?.getBoundingClientRect()
    onClick(project, rect ?? undefined)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      handleClick()
    }
  }

  return (
    <motion.div
      ref={ref}
      variants={variants}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      className={`group relative flex flex-col gap-5 rounded-lg border bg-card px-5 py-6 md:p-6 lg:p-8 shadow-stripe-sm cursor-pointer transition-[transform,border-color,box-shadow] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:hover:-translate-y-0.5 lg:hover:border-input lg:hover:shadow-stripe-md ${isActive ? "border-input shadow-stripe-md" : "border-border"}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="font-mono text-[11px] tracking-tight text-muted-foreground tabular-nums">
            project_{String(index + 1).padStart(2, "0")}
          </span>
          <h3
            className={`text-lg md:text-xl font-light tracking-[-0.015em] transition-colors duration-150 lg:group-hover:text-primary ${isActive ? "text-primary" : "text-foreground"}`}
          >
            {project.title}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {project.github && (
            <div onClick={(e) => e.stopPropagation()}>
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-canvas-soft text-muted-foreground transition-[transform,color,background-color,border-color] duration-150 hover:scale-105 hover:border-primary/40 hover:bg-accent hover:text-primary active:scale-95"
              >
                <Github className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          )}
          {project.live && (
            <div onClick={(e) => e.stopPropagation()}>
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live demo`}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-canvas-soft text-muted-foreground transition-[transform,color,background-color,border-color] duration-150 hover:scale-105 hover:border-primary/40 hover:bg-accent hover:text-primary active:scale-95"
              >
                <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Brief Description */}
      <p className="text-sm leading-relaxed text-secondary-foreground text-left">
        {project.brief}
      </p>

      {/* Tags */}
      <div className="mt-auto flex flex-wrap gap-2 pt-2">
        {tagsToShow.map((tag) => (
          <Badge
            key={tag}
            variant="default"
            className={isActive ? "bg-accent text-accent-foreground" : "bg-canvas-soft text-secondary-foreground border border-border"}
          >
            {tag}
          </Badge>
        ))}
        {remainingTags > 0 && (
          <Badge
            variant="outline"
            className="border-border text-muted-foreground tabular-nums"
          >
            +{remainingTags}
          </Badge>
        )}
      </div>
    </motion.div>
  )
})