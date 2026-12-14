const navHover = "hover:text-primary hover:bg-primary/10"

export const exploreLinks = [
  { label: "Home", href: "/#home", color: navHover },
  { label: "About Me", href: "/about", color: navHover },
  { label: "Education", href: "/about", color: navHover },
  { label: "Skills", href: "/#skills", color: navHover },
  { label: "Work Experience", href: "/#experience", color: navHover },
  { label: "Projects", href: "/projects", color: navHover },
  { label: "Certificates", href: "/#certificates", color: navHover },
  { label: "Services", href: "/#services", color: navHover },
  { label: "Get in Touch", href: "/#contact", color: navHover },
]

export const modes = [
  { id: "generalist", label: "Generalist" },
  { id: "fullstack", label: "Full Stack" },
  { id: "ai-ml", label: "AI / ML" },
  { id: "data", label: "Data" },
] as const

export const RESUMES = [
  { id: "data", label: "AI/ML Resume", href: "https://drive.google.com/file/d/1h40zzVDslnCjAXULsbALwfbYnqm-3bEK/view?usp=drive_link" },
] as const
