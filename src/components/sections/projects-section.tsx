"use client"

import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight, ArrowUpRight, Github } from "lucide-react"
import { projects } from "@/lib/project-data"
import Link from "next/link"
import { useMode } from "@/hooks/use-mode"
import { cinematicReveal, staggerContainer } from "@/lib/animations"
import { useProjectModal } from "@/hooks/use-project-modal"
import { ProjectCard } from "@/components/blocks/project-card"
import { ProjectDetailModal } from "@/components/blocks/project-detail-modal"
import { useAutoHighlight, useIsMobile } from "@/hooks/use-mobile-view-effect"
import { useRef } from "react"
import { SectionHeader } from "../layout/section-header"
import { Button } from "@/components/ui/button"

interface ProjectsSectionProps {
  index: number
}

export function ProjectsSection({ index }: ProjectsSectionProps) {
  const { mode } = useMode()
  const { selectedProject, sourceRect, openProject, closeProject } = useProjectModal()
  const isMobile = useIsMobile()
  const viewAllRef = useRef<HTMLDivElement | null>(null)
  const isViewAllActive = useAutoHighlight(viewAllRef, isMobile)
  const githubRef = useRef<HTMLDivElement | null>(null)
  const isGithubActive = useAutoHighlight(githubRef, isMobile)

  const filteredProjects = projects.filter((project) =>
    mode === "generalist" || project.mode.includes(mode)
  )

  return (
    <section id="projects" className="border-t border-border" aria-labelledby="projects-heading">
      <div className="mx-auto max-w-7xl px-4 py-10 md:py-14 lg:py-16">
        <SectionHeader 
          index={index} 
          title="Featured Projects" 
          subtitle="Selected builds across RAG, fine-tuning, multi-agent research, and NLP."
        />

        <h2 id="projects-heading" className="sr-only">Projects</h2>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="grid gap-4 md:grid-cols-2">
          {filteredProjects.slice(0, 4).map((project, index) => (
            <ProjectCard
              key={project.title}
              project={project}
              index={index}
              onClick={openProject}
              variants={cinematicReveal}
            />
          ))}
        </motion.div>

        {filteredProjects.length > 4 && (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={cinematicReveal}
            className="mt-8 flex justify-center"
            ref={viewAllRef}>
            <Button
              asChild
              variant="outline"
              className={`group h-auto gap-3 px-6 py-3 text-sm font-normal ${isViewAllActive ? "border-primary bg-accent" : ""}`}
            >
              <Link href="/projects">
                View All {mode === "generalist" ? "" : mode} Projects
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </Button>
          </motion.div>
        )}

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={cinematicReveal}
          className="mt-8 flex justify-center"
          ref={githubRef}
        >
          <Button
            asChild
            variant="outline"
            className={`group h-auto gap-3 px-6 py-3 text-sm font-normal ${isGithubActive ? "border-primary bg-accent" : ""}`}
          >
            <a
              href="https://github.com/Krishnanivja12"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              View More Projects on GitHub
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </Button>
        </motion.div>

        {/* Project Detail Overlay */}
        <AnimatePresence>
          {selectedProject && (
            <ProjectDetailModal project={selectedProject} onClose={closeProject} sourceRect={sourceRect} />
          )}
        </AnimatePresence>

      </div>
    </section>
  )
}
