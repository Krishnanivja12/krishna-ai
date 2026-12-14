"use client"

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react"
import { AnimatePresence } from "framer-motion"
import { Project } from "@/lib/project-data"
import { useScrollLock } from "@/hooks/use-scroll-lock"
import { ProjectDetailModal } from "@/components/blocks/project-detail-modal"

interface ProjectModalContextType {
  selectedProject: Project | null
  sourceRect: DOMRect | null
  openProject: (project: Project, rect?: DOMRect) => void
  closeProject: () => void
  setSelectedProject: React.Dispatch<React.SetStateAction<Project | null>>
}

const ProjectModalContext = createContext<ProjectModalContextType | undefined>(undefined)

export function ProjectModalProvider({ children }: { children: React.ReactNode }) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [sourceRect, setSourceRect] = useState<DOMRect | null>(null)
  const pushedHistoryRef = useRef(false)

  useScrollLock(Boolean(selectedProject))

  useEffect(() => {
    const handlePopState = () => {
      pushedHistoryRef.current = false
      setSelectedProject(null)
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  const openProject = useCallback((project: Project, rect?: DOMRect) => {
    if (!pushedHistoryRef.current) {
      window.history.pushState({ projectModal: project.title }, "", window.location.href)
      pushedHistoryRef.current = true
    }
    setSourceRect(rect ?? null)
    setSelectedProject(project)
  }, [])

  const closeProject = useCallback(() => {
    setSelectedProject(null)
    if (pushedHistoryRef.current) {
      pushedHistoryRef.current = false
      window.history.back()
    }
  }, [])

  return (
    <ProjectModalContext.Provider
      value={{
        selectedProject,
        sourceRect,
        openProject,
        closeProject,
        setSelectedProject,
      }}
    >
      {children}
      <AnimatePresence>
        {selectedProject && (
          <ProjectDetailModal
            project={selectedProject}
            onClose={closeProject}
            sourceRect={sourceRect}
          />
        )}
      </AnimatePresence>
    </ProjectModalContext.Provider>
  )
}

export function useProjectModal() {
  const ctx = useContext(ProjectModalContext)
  if (!ctx) {
    throw new Error("useProjectModal must be used inside ProjectModalProvider")
  }
  return ctx
}
