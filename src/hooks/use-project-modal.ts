"use client"

import { useState, useEffect, useCallback } from "react"
import { Project } from "@/lib/project-data"
import { useScrollLock } from "@/hooks/use-scroll-lock"

export function useProjectModal() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [sourceRect, setSourceRect] = useState<DOMRect | null>(null)

  useScrollLock(Boolean(selectedProject))

  useEffect(() => {
    const handlePopState = () => {
      setSelectedProject(null)
    }
    window.addEventListener("popstate", handlePopState)
    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  const openProject = useCallback((project: Project, rect?: DOMRect) => {
    window.history.pushState(null, "", window.location.href)
    setSourceRect(rect ?? null)
    setSelectedProject(project)
  }, [])

  const closeProject = useCallback(() => {
    if (selectedProject) {
      window.history.back()
    }
  }, [selectedProject])

  return {
    selectedProject,
    sourceRect,
    openProject,
    closeProject,
    setSelectedProject
  }
}
