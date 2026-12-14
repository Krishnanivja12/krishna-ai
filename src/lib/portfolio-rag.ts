import {
  HeroContent,
  aboutContent,
  education,
  skillCategories,
  experiences,
  certificates,
} from "@/lib/bio-data"
import { projects } from "@/lib/project-data"
import { SITE_METADATA } from "@/lib/site-metadata"
import { RESUMES } from "@/config/navigation-data"

export type KnowledgeCategory =
  | "Profile"
  | "Experience"
  | "Project"
  | "Skills"
  | "Education"
  | "Certification"

export interface KnowledgeChunk {
  id: string
  category: KnowledgeCategory
  title: string
  content: string
  tags: string[]
  href: string
  projectTitle?: string
  url?: string
}

export interface RetrievedSource {
  id: string
  category: KnowledgeCategory
  title: string
  score: number
  excerpt: string
  href: string
  projectTitle?: string
}

export interface AgentAction {
  id: string
  label: string
  kind: "project-modal" | "navigate" | "open-url" | "copy-email"
  href?: string
  projectTitle?: string
}

export type QueryIntent =
  | "greeting"
  | "meta"
  | "thanks"
  | "portfolio"
  | "out-of-scope"

export interface RetrievalResult {
  intent: QueryIntent
  sources: RetrievedSource[]
  actions: AgentAction[]
  suggestions: string[]
  latencyMs: number
  matchedChunks: KnowledgeChunk[]
  stats: {
    chunks: number
    projects: number
    roles: number
    certs: number
  }
}

const SYNONYMS: Record<string, string[]> = {
  rag: ["retrieval", "vector", "faiss", "chromadb", "langgraph", "embeddings", "semantic", "hallucination"],
  llm: ["finetune", "fine", "tuning", "lora", "qlora", "peft", "mistral", "bertscore", "genai", "quantization"],
  agent: ["agents", "multiagent", "langgraph", "crewai", "researchflow", "orchestration"],
  backend: ["fastapi", "api", "apis", "latency", "docker", "aws", "ec2", "deployment", "uptime"],
  skills: ["stack", "tech", "technologies", "tools", "frameworks", "python", "pytorch", "tensorflow"],
  experience: ["work", "working", "currently", "present", "job", "jobs", "intern", "internship", "career", "roles", "steve", "techieshubhdeep", "almabetter"],
  project: ["projects", "built", "builds", "portfolio", "work", "github", "repo"],
  education: ["college", "btech", "degree", "university", "school", "study", "studying", "academic", "banmore", "location", "based"],
  certificate: ["certificates", "certifications", "certs", "credential", "forage", "cisco", "deeplearning"],
  hire: ["evaluate", "fit", "recruiter", "role", "summary", "overview", "resume", "cv", "contact", "email", "available", "freelance"],
}

function buildKnowledgeIndex(): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = []

  chunks.push({
    id: "profile-overview",
    category: "Profile",
    title: "Krishna Nivja — Profile & Bio",
    content: [
      HeroContent.generalist?.description ?? "",
      ...(aboutContent.generalist ?? []),
      `Contact: ${SITE_METADATA.social.email} | GitHub: ${SITE_METADATA.social.github} | LinkedIn: ${SITE_METADATA.social.linkedin}`,
    ]
      .filter(Boolean)
      .join(" "),
    tags: ["ai/ml", "rag", "llm", "fastapi", "python", "nlp", "overview", "bio"],
    href: "/about",
  })

  for (const [idx, exp] of experiences.entries()) {
    chunks.push({
      id: `exp-${idx + 1}`,
      category: "Experience",
      title: `${exp.role} @ ${exp.company}`,
      content: `${exp.role} at ${exp.company} (${exp.period}, ${exp.location}). ${exp.description}`,
      tags: exp.tags.map((t) => t.toLowerCase()),
      href: "/#experience",
    })
  }

  for (const [idx, prj] of projects.entries()) {
    chunks.push({
      id: `prj-${idx + 1}`,
      category: "Project",
      title: prj.title,
      content: `${prj.brief} ${prj.description.join(" ")}`,
      tags: prj.tags.map((t) => t.toLowerCase()),
      href: "/projects",
      projectTitle: prj.title,
      url: prj.github || prj.live,
    })
  }

  for (const [idx, cat] of skillCategories.entries()) {
    chunks.push({
      id: `skill-${idx + 1}`,
      category: "Skills",
      title: `Skills — ${cat.label}`,
      content: `${cat.label}: ${cat.skills.join(", ")}.`,
      tags: [cat.label.toLowerCase(), ...cat.skills.map((s) => s.toLowerCase())],
      href: "/#skills",
    })
  }

  for (const [idx, edu] of education.entries()) {
    chunks.push({
      id: `edu-${idx + 1}`,
      category: "Education",
      title: `${edu.degree} — ${edu.school}`,
      content: `${edu.degree} at ${edu.school} (${edu.period}, ${edu.location}). ${edu.focus ? `Focus: ${edu.focus}. ` : ""}${edu.description}`,
      tags: ["education", "college", "degree", "b.tech", edu.location.toLowerCase()],
      href: "/about",
    })
  }

  for (const [idx, cert] of certificates.entries()) {
    chunks.push({
      id: `cert-${idx + 1}`,
      category: "Certification",
      title: `${cert.title} (${cert.issuer})`,
      content: `${cert.title} issued by ${cert.issuer} in ${cert.date}.`,
      tags: ["certificate", "certification", cert.issuer.toLowerCase(), ...cert.modes],
      href: "/#certificates",
      url: cert.credentialUrl || undefined,
    })
  }

  return chunks
}

const KNOWLEDGE_INDEX = buildKnowledgeIndex()

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "but", "by", "can", "could",
  "did", "do", "does", "for", "from", "give", "had", "has", "have", "he", "her",
  "here", "him", "his", "how", "i", "in", "into", "is", "it", "its", "me", "my",
  "no", "not", "now", "of", "on", "or", "our", "out", "she", "should", "show",
  "so", "some", "tell", "that", "the", "their", "them", "then", "there", "these",
  "they", "this", "to", "today", "up", "us", "was", "we", "were", "what", "when",
  "where", "which", "who", "why", "will", "with", "would", "you", "your",
])

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9.+_-]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t))
}

function expandTokens(tokens: string[]): Set<string> {
  const expanded = new Set(tokens)
  for (const tok of tokens) {
    for (const [canonical, words] of Object.entries(SYNONYMS)) {
      if (tok === canonical || words.includes(tok)) {
        expanded.add(canonical)
        for (const w of words) expanded.add(w)
      }
    }
  }
  return expanded
}

function detectConversationalIntent(query: string): "greeting" | "meta" | "thanks" | null {
  const clean = query.toLowerCase().replace(/[^\w\s']/g, " ").replace(/\s+/g, " ").trim()
  if (!clean) return "greeting"

  if (
    /^(h+i+|h+e+y+|h+e+l+o+|y+o+|hola|namaste|sup|hii+|heyy+|good (morning|afternoon|evening)|what'?s up|how are you|how r u|how'?s it going|kaise ho)(\s+(there|bro|man|sir|mate|buddy))?$/.test(
      clean
    )
  ) {
    return "greeting"
  }

  if (
    /^(who are you|what are you|what can you do|how do you work|help|menu)$/.test(clean)
  ) {
    return "meta"
  }

  if (
    /^(thanks?|thank you|thx|ty|ok+|okay|cool|nice|awesome|great|got it|bye+|goodbye|see ya|cya)$/.test(
      clean
    )
  ) {
    return "thanks"
  }

  return null
}

export function retrievePortfolioContext(query: string, topK = 4): RetrievalResult {
  const t0 = performance.now()
  const stats = {
    chunks: KNOWLEDGE_INDEX.length,
    projects: projects.length,
    roles: experiences.length,
    certs: certificates.length,
  }

  const chatIntent = detectConversationalIntent(query)
  if (chatIntent) {
    return {
      intent: chatIntent,
      sources: [],
      actions:
        chatIntent === "thanks"
          ? [
              ...(RESUMES[0]?.href
                ? [
                    {
                      id: "open-resume",
                      label: "Open AI/ML Resume",
                      kind: "open-url" as const,
                      href: RESUMES[0].href,
                    },
                  ]
                : []),
              { id: "copy-email", label: "Copy Email", kind: "copy-email" as const },
            ]
          : [],
      suggestions:
        chatIntent === "thanks"
          ? ["Evaluate Krishna for an AI/ML role", "List his 7 projects"]
          : [
              "Evaluate Krishna for an AI/ML role",
              "How does his RAG & LangGraph stack work?",
              "What is he currently working on?",
            ],
      latencyMs: Math.max(1, Math.round(performance.now() - t0)),
      matchedChunks: [],
      stats,
    }
  }

  const rawTokens = tokenize(query)
  const lower = query.toLowerCase()
  const expanded = expandTokens(rawTokens)

  const isOverviewQuery =
    /\b(evaluate|summarize|overview|fit|hire|who is|about krishna|about him|portfolio|introduce)\b/.test(
      lower
    )

  const scored = KNOWLEDGE_INDEX.map((chunk) => {
    const titleLower = chunk.title.toLowerCase()
    const haystack = `${titleLower} ${chunk.content.toLowerCase()} ${chunk.tags.join(" ")}`
    const docTokens = new Set(tokenize(haystack))

    let score = 0
    for (const tok of rawTokens) {
      if (titleLower.includes(tok)) score += 4.2
      if (chunk.tags.some((tag) => tag.includes(tok))) score += 3.0
      if (docTokens.has(tok)) score += 2.0
    }
    for (const syn of expanded) {
      if (docTokens.has(syn)) score += 0.65
      if (chunk.tags.some((tag) => tag.includes(syn))) score += 0.85
    }

    if (isOverviewQuery) {
      if (chunk.id === "profile-overview" || chunk.id === "exp-1" || chunk.id === "prj-1" || chunk.id === "prj-2") {
        score += 3.5
      }
    }

    return { chunk, rawScore: score }
  })

  const maxRaw = Math.max(...scored.map((s) => s.rawScore), 1)
  const ranked = scored
    .filter((s) => s.rawScore > 0)
    .sort((a, b) => b.rawScore - a.rawScore)
    .slice(0, topK)

  if (ranked.length === 0) {
    return {
      intent: "out-of-scope",
      sources: [],
      actions: [],
      suggestions: [
        "Evaluate Krishna for an AI/ML role",
        "How does RAG Document Search work?",
        "Show his experience & skills",
      ],
      latencyMs: Math.max(1, Math.round(performance.now() - t0)),
      matchedChunks: [],
      stats,
    }
  }

  const matchedChunks = ranked.map((item) => item.chunk)
  const sources: RetrievedSource[] = ranked.map(({ chunk, rawScore }) => ({
    id: chunk.id,
    category: chunk.category,
    title: chunk.title,
    score: Number(Math.min(0.99, Math.max(0.35, rawScore / (maxRaw * 1.05))).toFixed(2)),
    excerpt: chunk.content.length > 150 ? `${chunk.content.slice(0, 147).trim()}...` : chunk.content,
    href: chunk.href,
    projectTitle: chunk.projectTitle,
  }))

  const actions = deriveActions(lower, matchedChunks)
  const suggestions = deriveFollowUps(lower, matchedChunks)
  const latencyMs = Math.max(1, Math.round(performance.now() - t0))

  return {
    intent: "portfolio",
    sources,
    actions,
    suggestions,
    latencyMs,
    matchedChunks,
    stats,
  }
}

function deriveActions(lower: string, chunks: KnowledgeChunk[]): AgentAction[] {
  const actions: AgentAction[] = []
  const seen = new Set<string>()

  const pushUnique = (action: AgentAction) => {
    const key = `${action.kind}:${action.projectTitle ?? action.href ?? action.label}`
    if (!seen.has(key) && actions.length < 3) {
      seen.add(key)
      actions.push(action)
    }
  }

  for (const chunk of chunks) {
    if (chunk.projectTitle) {
      pushUnique({
        id: `open-${chunk.id}`,
        label: `Open ${chunk.projectTitle.split("—")[0].trim()}`,
        kind: "project-modal",
        projectTitle: chunk.projectTitle,
      })
    }
  }

  if (/\b(resume|cv|hire|evaluate|contact|email|fit)\b/.test(lower)) {
    const resumeHref = RESUMES[0]?.href
    if (resumeHref) {
      pushUnique({
        id: "open-resume",
        label: "Open AI/ML Resume",
        kind: "open-url",
        href: resumeHref,
      })
    }
    pushUnique({
      id: "copy-email",
      label: "Copy Email",
      kind: "copy-email",
    })
  }

  for (const chunk of chunks) {
    if (!chunk.projectTitle && chunk.href) {
      pushUnique({
        id: `nav-${chunk.id}`,
        label: `View ${chunk.category}`,
        kind: "navigate",
        href: chunk.href,
      })
    }
  }

  return actions
}

function deriveFollowUps(lower: string, chunks: KnowledgeChunk[]): string[] {
  const hasRag = chunks.some((c) => c.id === "exp-1" || c.id === "prj-1")
  const hasMistral = chunks.some((c) => c.id === "prj-2")

  if (/\b(resume|contact|email|hire|evaluate)\b/.test(lower)) {
    return [
      "Explain his RAG & LangGraph stack",
      "Mistral 7B QLoRA benchmarks",
      "Compare his 3 internships/roles",
    ]
  }
  if (hasRag && !hasMistral) {
    return [
      "Mistral 7B QLoRA benchmarks",
      "FastAPI latency & AWS impact",
      "Evaluate Krishna for an AI/ML role",
    ]
  }
  return [
    "How does RAG Document Search work?",
    "Compare his 3 roles & impact metrics",
    "List core LLM & MLOps skills",
  ]
}

export function synthesizePortfolioReply(query: string, retrieval: RetrievalResult): string {
  const lower = query.toLowerCase()

  if (retrieval.intent === "greeting") {
    if (lower.includes("how are") || lower.includes("how r u") || lower.includes("how's it")) {
      return "Doing great, thanks for asking! What would you like to know about Krishna — his AI/ML projects, RAG & fine-tuning work, or how to get in touch?"
    }
    return "Hey there! Good to have you here. Ask me anything about Krishna's AI/ML builds, experience, or tech stack — or pick a question below to jump right in."
  }

  if (retrieval.intent === "meta") {
    return "I'm Krishna's portfolio assistant. You can ask me in plain English about his **RAG & agent pipelines**, **Mistral 7B fine-tuning**, **FastAPI & AWS deployments**, **work experience**, or grab his **resume and email**."
  }

  if (retrieval.intent === "thanks") {
    if (/\b(bye|goodbye|see ya|cya)\b/.test(lower)) {
      return `Thanks for stopping by! If you'd like to collaborate or chat about an AI/ML role, Krishna is reachable at \`${SITE_METADATA.social.email}\`.`
    }
    return "Happy to help! Let me know if you want to dig into another project, check his certifications, or grab his resume."
  }

  if (retrieval.intent === "out-of-scope") {
    return "I don't have information on that topic — I only answer questions about **Krishna Nivja's AI/ML projects, work experience, skills, education, and contact info**. Want a quick overview of what he's built?"
  }

  if (/\b(list|all|tell me about|show)\b.*\bprojects?\b/.test(lower) && !/\b(rag|mistral|resume|linkedin|researchflow|voice|leetcode)\b/.test(lower)) {
    const projectRows = projects.map((p) => `- **${p.title}:** ${p.brief.split(".")[0]}.`)
    return ["Here are the 7 builds featured in Krishna's portfolio:", "", ...projectRows].join("\n")
  }

  if (/\b(currently|present|working on|nowadays|latest role)\b/.test(lower)) {
    const current = experiences[0]
    return current
      ? `Right now Krishna works as an **${current.role}** at **${current.company}** (${current.period}), where he builds GeoSpatial AI systems with LangChain RAG, ChromaDB, and LangGraph orchestration—cutting hallucinations by 40% while serving Dockerized pipelines on AWS EC2 (99.2% uptime).`
      : "Krishna is currently working as an AI/ML Engineer."
  }

  if (!/\b(available|freelance|full[- ]?time|open)\b/.test(lower) && /\b(where.*(based|live|from)|location|city|based)\b/.test(lower)) {
    return `Krishna is based in **Banmore, MP, India** (working across Gwalior/Indore and remote AI/ML collaborations). You can reach him at \`${SITE_METADATA.social.email}\`.`
  }

  if (/\b(available|freelance|full[- ]?time|open to work)\b/.test(lower)) {
    return `Yes — Krishna is currently open to **freelance and full-time** AI/ML opportunities. He is based in Banmore, MP, India, and can be reached at \`${SITE_METADATA.social.email}\`.`
  }

  if (/\b(education|college|degree|b\.?tech|university|study|studying|school)\b/.test(lower)) {
    const edu = education[0]
    return edu
      ? `Krishna is pursuing his **${edu.degree}** at **${edu.school}** (${edu.location}, \`${edu.period}\`). Alongside his coursework, he focuses on shipping real-world **RAG pipelines, fine-tuned LLMs, and FastAPI services**.`
      : "Krishna is pursuing a B.Tech in Artificial Intelligence & Machine Learning."
  }

  if (/\b(evaluate|summarize|overview|fit|hire|who is|about krishna|about him|introduce)\b/.test(lower)) {
    return [
      "Krishna Nivja is an **AI/ML Engineer** focused on moving **RAG pipelines, fine-tuned LLMs, and FastAPI inference APIs** from notebooks into reliable production deployments.",
      "",
      "| Impact | Details |",
      "| :--- | :--- |",
      "| **-40% Hallucination** | Multi-step **LangGraph** orchestration + ChromaDB (`STEVE'S AI LAB`) |",
      "| **0.89 BERTScore** | 4-bit **QLoRA / PEFT** fine-tuning on **Mistral 7B** (`Fitness Mistral 7B`) |",
      "| **-40% Inference Latency** | Async **FastAPI** serving + **99.2% uptime** on Docker & AWS EC2 |",
      "| **+25% Model Accuracy** | Feature engineering & tuning with Scikit-learn / XGBoost |",
      "",
      `He is studying **B.Tech AI & ML** (Banmore, MP) and is open to freelance and full-time roles (\`${SITE_METADATA.social.email}\`).`,
    ].join("\n")
  }

  if (/\b(skill|stack|tech|tools)\b/.test(lower) && retrieval.matchedChunks.some((c) => c.category === "Skills")) {
    const skillRows = skillCategories.map(
      (cat) => `- **${cat.label}:** ${cat.skills.join(", ")}`
    )
    return ["Here's Krishna's core stack across modeling, LLMs, and serving:", "", ...skillRows].join("\n")
  }

  if (/\b(cert|credential|badge)\b/.test(lower)) {
    const certRows = certificates.map(
      (cert) => `- **${cert.title}** — ${cert.issuer} (\`${cert.date}\`)`
    )
    return ["Krishna holds 4 verified certifications and job simulations:", "", ...certRows].join("\n")
  }

  if (/\b(contact|email|resume|cv|reach)\b/.test(lower)) {
    return `You can email Krishna directly at \`${SITE_METADATA.social.email}\`, connect on [LinkedIn](${SITE_METADATA.social.linkedin}), or browse his code on [GitHub](${SITE_METADATA.social.github}). The action buttons below also open his resume or copy his email in one click.`
  }

  // Focused natural response from top retrieved portfolio chunk(s)
  const top = retrieval.matchedChunks[0]
  if (!top) {
    return "Ask me anything about Krishna's projects, work experience, skills, or contact details!"
  }

  const conciseBody = (() => {
    const sentences = top.content.split(/(?<=[.!?])\s+/)
    let out = ""
    let count = 0
    for (const s of sentences) {
      if (count >= 3 || (out + " " + s).trim().length > 460) break
      out = out ? `${out} ${s}` : s
      count++
    }
    return out || `${top.content.slice(0, 420).trim()}...`
  })()

  const extra = retrieval.matchedChunks.slice(1, 3)
  const lines = [
    `**${top.title}**`,
    "",
    conciseBody,
  ]
  if (extra.length > 0 && extra.some((c) => c.category === top.category || /\b(compare|all|roles|projects)\b/.test(lower))) {
    lines.push("")
    for (const item of extra) {
      const brief = item.content.length > 160 ? `${item.content.slice(0, 157).trim()}...` : item.content
      lines.push(`- **${item.title}:** ${brief}`)
    }
  }
  return lines.join("\n")
}
