"use client"

import { useEffect } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Github, ExternalLink, Video, X, Layers, Info, Image as ImageIcon } from "lucide-react"
import { Project } from "@/lib/project-data"
import { ScrollArea } from "@/components/ui/scroll-area"
import { GitHubReadme } from "@/components/blocks/github-readme"
import { headerReveal, characterContainer, staggerContainer } from "@/lib/animations"

interface ProjectDetailModalProps {
  project: Project
  onClose: () => void
  sourceRect?: DOMRect | null
}

export function ProjectDetailModal({ project, onClose, sourceRect: _sourceRect }: ProjectDetailModalProps) {
  void _sourceRect
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [onClose])

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        onClick={onClose}
        className="fixed inset-0 z-[200] bg-foreground/25 dark:bg-black/60"
      />

      {/* Modal — responsive across mobile orientation & desktop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{
          duration: 0.15,
          ease: "easeOut",
        }}
        className="fixed inset-3 sm:inset-6 md:inset-8 lg:inset-auto lg:left-1/2 lg:top-1/2 lg:h-[85dvh] lg:w-[min(75vw,1280px)] lg:-translate-x-1/2 lg:-translate-y-1/2 z-[200] overflow-hidden flex flex-col rounded-xl shadow-stripe-md bg-card border border-border"
        role="dialog"
        aria-modal="true"
        aria-label={project.title}
      >
        {/* Content */}
        <motion.div
          initial="hidden"
          animate="visible"
          exit="hidden"
          variants={staggerContainer}
          className="relative w-full h-full flex flex-col"
        >
          {/* Header / Close */}
          <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 border-b border-border bg-card">
            <motion.h2
              variants={characterContainer}
              className="flex flex-wrap font-mono text-xs md:text-sm font-medium uppercase text-foreground"
            >
              {project.title.split(" ").map((word, wordIdx) => (
                <span key={wordIdx} className="inline-flex mr-[0.3em]">
                  {word.split("").map((char, charIdx) => (
                    <motion.span 
                      key={charIdx} 
                      variants={headerReveal}
                      className="tracking-[0.1em]"
                    >
                      {char}
                    </motion.span>
                  ))}
                </span>
              ))}
            </motion.h2>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 rounded-sm hover:bg-accent text-muted-foreground hover:text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ScrollArea className="flex-1">
            <motion.div variants={staggerContainer} className="relative">
              
              {/* Hero Banner */}
              {(project.banner || (project.images && project.images.length > 0)) && (
                <div className="relative w-full h-[250px] md:h-[400px] overflow-hidden border-b border-border">
                  <Image
                    src={project.banner || project.images![0]}
                    alt={project.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 1280px"
                    className="object-cover"
                    priority
                  />
                </div>
              )}

              <div className="p-4 sm:p-6 md:p-10 min-w-0">
                <div className="grid gap-10 lg:grid-cols-3">
                  
                  {/* Left Column (Primary Content) */}
                  <div className="lg:col-span-2 space-y-12">
                    
                    {/* Overview Segment */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-primary uppercase">
                        <Info className="h-3 w-3" /> project overview
                      </div>
                      <div className="space-y-4 text-secondary-foreground leading-relaxed text-left">
                        {Array.isArray(project.description) ? (
                            project.description.map((paragraph, i) => (
                              <p key={i} className="text-sm md:text-base">{paragraph}</p>
                            ))
                          ) : (
                            <p className="text-sm md:text-base">{project.description}</p>
                        )}
                      </div>
                    </div>

                    {/* Technical Segment */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-primary uppercase">
                        <Layers className="h-3 w-3" /> architecture & tools
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-3 py-1 text-[11px] font-medium bg-accent border border-transparent rounded-full text-accent-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column (Sidebar) */}
                  <div className="space-y-10 lg:pl-4 lg:border-l lg:border-border/30">
                    
                    {/* Actions Segment */}
                    <div className="space-y-6">
                      <h4 className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">links & access</h4>
                      <div className="grid gap-2">
                        {project.github && (
                          <a href={project.github} target="_blank" rel="noopener noreferrer" 
                             className="flex items-center justify-between p-3 rounded-lg bg-canvas-soft hover:bg-accent hover:text-accent-foreground text-xs font-medium transition-colors duration-150 group border border-border">
                            <span className="flex items-center gap-2"><Github className="h-4 w-4" /> Repository</span>
                            <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </a>
                        )}
                        {project.live && (
                          <a href={project.live} target="_blank" rel="noopener noreferrer" 
                             className="flex items-center justify-between p-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary-deep text-xs font-medium transition-colors duration-150 group">
                            <span className="flex items-center gap-2"><ExternalLink className="h-4 w-4" /> Live Demo</span>
                          </a>
                        )}
                        {project.video && (
                          <a href={project.video} target="_blank" rel="noopener noreferrer" 
                             className="flex items-center justify-between p-3 rounded-lg bg-canvas-soft hover:bg-accent hover:text-accent-foreground text-xs font-medium transition-colors duration-150 group border border-border">
                            <span className="flex items-center gap-2"><Video className="h-4 w-4" /> Case Study Video</span>
                            <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Gallery Segment */}
                    {project.images && project.images.length > 0 && (
                      <div className="space-y-6">
                        <div className="flex items-center justify-between">
                          <h4 className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">gallery</h4>
                          <ImageIcon className="h-3 w-3 text-muted-foreground/50" />
                        </div>
                        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-1">
                          {project.images.map((img, i) => (
                            <div key={i} className="relative aspect-video rounded-md overflow-hidden border border-border/50 group/img">
                              <Image
                                src={img}
                                alt={`${project.title} scan ${i + 1}`}
                                fill
                                sizes="(max-width: 768px) 100vw, 400px"
                                loading="lazy"
                                className="object-cover transition-transform duration-700 group-hover/img:scale-110 gpu-layer"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Section (Full Width README) */}
                {project.github && (
                  <div className="mt-14 md:mt-12 pt-4 md:pt-8 border-t border-border/30">
                    <div className="max-w-full overflow-x-auto">
                      <GitHubReadme githubUrl={project.github} />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </ScrollArea>
        </motion.div>
      </motion.div>
    </>
  )
}
