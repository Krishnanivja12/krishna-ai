"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { AnimatePresence, motion } from "framer-motion"
import {
  Terminal,
  X,
  Send,
  RotateCcw,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  Copy,
  Check,
  Sparkles,
  Database,
} from "lucide-react"
import { useAccessibility } from "@/contexts/accessibility-context"
import { useProjectModal } from "@/hooks/use-project-modal"
import { projects } from "@/lib/project-data"
import { SITE_METADATA } from "@/lib/site-metadata"
import { Button } from "@/components/ui/button"
import { drawerPanelVariants } from "@/lib/animations"
import type { AgentAction, RetrievedSource } from "@/lib/portfolio-rag"

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  mode?: "groq-rag" | "local-rag"
  latencyMs?: number
  sources?: RetrievedSource[]
  actions?: AgentAction[]
  suggestions?: string[]
  isStreaming?: boolean
}

const STARTER_PROMPTS = [
  "Evaluate Krishna for an AI/ML role",
  "How does his RAG & LangGraph stack work?",
  "Mistral 7B QLoRA benchmarks",
  "FastAPI latency & AWS deployment impact",
]

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Ask anything about Krishna's **RAG architectures, LLM fine-tuning, FastAPI deployments, or experience**. Replies are grounded against his live portfolio index with inspectable source scores.",
}

let msgCounter = 0
const createMsgId = () => `agent-msg-${++msgCounter}`

export function openAIAssistant(prompt?: string) {
  window.dispatchEvent(new CustomEvent("krishna:open-ai", { detail: { prompt } }))
}

export function AIAssistant() {
  const router = useRouter()
  const pathname = usePathname()
  const { openProject } = useProjectModal()
  const { reducedMotion } = useAccessibility()

  const [isOpen, setIsOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE])
  const [input, setInput] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)
  const [openTraceIds, setOpenTraceIds] = useState<Record<string, boolean>>({})
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [indexStats, setIndexStats] = useState({ projects: projects.length, roles: 3, certs: 4 })

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const launcherRef = useRef<HTMLButtonElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" })
  }, [reducedMotion])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  useEffect(() => {
    if (!isOpen) return
    const timer = setTimeout(() => inputRef.current?.focus(), 60)
    return () => clearTimeout(timer)
  }, [isOpen])

  useEffect(() => {
    fetch("/api/chat")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.stats) setIndexStats(data.stats)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        e.preventDefault()
        setIsOpen(false)
        setTimeout(() => launcherRef.current?.focus(), 20)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [isOpen])

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim()
      if (!trimmed || isStreaming) return

      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      const userMsg: ChatMessage = {
        id: createMsgId(),
        role: "user",
        content: trimmed,
      }
      const assistantId = createMsgId()
      const placeholder: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        isStreaming: true,
      }

      const historyPayload = messages
        .filter((m) => m.id !== "welcome" && m.content.trim().length > 0)
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }))

      setMessages((prev) => [...prev, userMsg, placeholder])
      setInput("")
      setIsStreaming(true)

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: trimmed, history: historyPayload }),
          signal: controller.signal,
        })

        if (!res.ok || !res.body) {
          throw new Error("Chat request failed")
        }

        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ""

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split("\n")
          buffer = lines.pop() ?? ""

          for (const line of lines) {
            const lineTrimmed = line.trim()
            if (!lineTrimmed) continue
            try {
              const frame = JSON.parse(lineTrimmed) as
                | {
                    type: "meta"
                    mode: "groq-rag" | "local-rag"
                    latencyMs: number
                    sources: RetrievedSource[]
                  }
                | { type: "delta"; text: string }
                | {
                    type: "done"
                    mode: "groq-rag" | "local-rag"
                    actions: AgentAction[]
                    suggestions: string[]
                  }

              if (frame.type === "meta") {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? {
                          ...m,
                          mode: frame.mode,
                          latencyMs: frame.latencyMs,
                          sources: frame.sources,
                        }
                      : m
                  )
                )
              } else if (frame.type === "delta") {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? { ...m, content: m.content + frame.text }
                      : m
                  )
                )
              } else if (frame.type === "done") {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId
                      ? {
                          ...m,
                          mode: frame.mode,
                          actions: frame.actions,
                          suggestions: frame.suggestions,
                          isStreaming: false,
                        }
                      : m
                  )
                )
              }
            } catch {
              // Skip partial JSON frame
            }
          }
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content:
                      "Unable to reach `/api/chat` right now. Browse the Projects or Experience sections directly above.",
                    isStreaming: false,
                  }
                : m
            )
          )
        }
      } finally {
        setIsStreaming(false)
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, isStreaming: false } : m))
        )
      }
    },
    [isStreaming, messages]
  )

  useEffect(() => {
    const handleOpenEvent = (e: Event) => {
      const custom = e as CustomEvent<{ prompt?: string }>
      setIsOpen(true)
      const prompt = custom.detail?.prompt?.trim()
      if (prompt) {
        setTimeout(() => sendMessage(prompt), 60)
      }
    }
    window.addEventListener("krishna:open-ai", handleOpenEvent)
    return () => window.removeEventListener("krishna:open-ai", handleOpenEvent)
  }, [sendMessage])

  const handleReset = useCallback(() => {
    abortRef.current?.abort()
    setIsStreaming(false)
    setOpenTraceIds({})
    setMessages([INITIAL_MESSAGE])
    inputRef.current?.focus()
  }, [])

  const handleAction = useCallback(
    (action: AgentAction) => {
      if (action.kind === "project-modal" && action.projectTitle) {
        const match = projects.find((p) => p.title === action.projectTitle)
        if (match) openProject(match)
        return
      }
      if (action.kind === "open-url" && action.href) {
        window.open(action.href, "_blank", "noopener,noreferrer")
        return
      }
      if (action.kind === "copy-email") {
        navigator.clipboard
          ?.writeText(SITE_METADATA.social.email)
          .then(() => {
            setCopiedId(action.id)
            setTimeout(() => setCopiedId(null), 1800)
          })
          .catch(() => {})
        return
      }
      if (action.kind === "navigate" && action.href) {
        const href = action.href
        if (href.startsWith("/#") && pathname === "/") {
          const id = href.slice(1)
          document.querySelector(id)?.scrollIntoView({ behavior: "smooth" })
        } else {
          router.push(href)
        }
      }
    },
    [openProject, pathname, router]
  )

  const toggleTrace = (msgId: string) => {
    setOpenTraceIds((prev) => ({ ...prev, [msgId]: !prev[msgId] }))
  }

  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id

  return (
    <>
      {/* Stripe Pill Launcher */}
      <button
        ref={launcherRef}
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-primary bg-primary px-4 py-2 text-sm font-normal text-primary-foreground shadow-stripe-md transition-[transform,color,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:bg-primary-deep active:scale-[0.97] active:bg-primary-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        aria-label={isOpen ? "Close AI assistant" : "Open Ask AI assistant"}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <>
            <X className="h-4 w-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Close</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Ask AI</span>
          </>
        )}
      </button>

      {/* Expandable Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={drawerPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role="dialog"
            aria-modal="false"
            aria-label="Krishna portfolio RAG assistant"
            className={`fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-50 flex w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-stripe-md ${
              isExpanded ? "sm:w-[520px]" : "sm:w-[390px]"
            }`}
            style={{ maxHeight: "min(620px, calc(100dvh - 6.5rem))" }}
          >
            {/* Stripe Deep-Navy Console Header (#1c1e54) */}
            <div className="flex items-center justify-between gap-2 bg-brand-dark px-4 py-3 text-white border-b border-[#2e2b8c]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <Terminal className="h-3.5 w-3.5 text-[#b9b9f9]" strokeWidth={1.75} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-medium tracking-tight truncate">
                    Krishna.ai · Portfolio Agent
                  </span>
                  <span className="font-mono text-[10px] text-[#b9b9f9] tabular-nums truncate">
                    RAG_INDEX: {indexStats.projects} builds · {indexStats.roles} roles · {indexStats.certs} certs
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsExpanded((v) => !v)}
                  aria-label={isExpanded ? "Compact drawer" : "Expand drawer"}
                  className="hidden sm:inline-flex h-7 w-7 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset conversation"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false)
                    setTimeout(() => launcherRef.current?.focus(), 20)
                  }}
                  aria-label="Close AI assistant"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-background">
              {messages.map((msg) => {
                const isTraceOpen = Boolean(openTraceIds[msg.id])
                const showActions =
                  msg.role === "assistant" &&
                  msg.id === lastAssistantId &&
                  !msg.isStreaming &&
                  ((msg.actions && msg.actions.length > 0) ||
                    (msg.suggestions && msg.suggestions.length > 0))

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-2 ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[90%] rounded-lg px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground rounded-br-xs"
                          : "border border-border bg-canvas-soft text-foreground"
                      }`}
                    >
                      {msg.role === "user" ? (
                        <p>{msg.content}</p>
                      ) : msg.content ? (
                        <div className="prose-sm max-w-none space-y-2 [&_h3]:text-xs [&_h3]:font-semibold [&_h3]:tracking-tight [&_h3]:text-foreground [&_p]:text-[13px] [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-4 [&_ul]:space-y-1 [&_li]:text-[13px] [&_strong]:font-semibold [&_code]:rounded [&_code]:bg-card [&_code]:border [&_code]:border-border [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[11px] [&_table]:w-full [&_table]:border-collapse [&_table]:text-xs [&_th]:border [&_th]:border-border [&_th]:bg-card [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_td]:border [&_td]:border-border [&_td]:px-2 [&_td]:py-1 [&_td]:tabular-nums">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <span className="font-mono text-xs text-muted-foreground">
                          Retrieving &amp; synthesizing...
                        </span>
                      )}
                    </div>

                    {/* Inspectable Retrieval Trace Pill */}
                    {msg.role === "assistant" && msg.sources && msg.sources.length > 0 && (
                      <div className="w-full max-w-[90%]">
                        <button
                          type="button"
                          onClick={() => toggleTrace(msg.id)}
                          aria-expanded={isTraceOpen}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[10px] text-muted-foreground tabular-nums hover:border-primary/40 hover:text-foreground transition-colors duration-150"
                        >
                          <Database className="h-3 w-3 text-primary" strokeWidth={1.5} />
                          <span>
                            {msg.sources.length} sources · {msg.latencyMs ?? 1}ms · {msg.mode ?? "local-rag"}
                          </span>
                          {isTraceOpen ? (
                            <ChevronUp className="h-3 w-3" />
                          ) : (
                            <ChevronDown className="h-3 w-3" />
                          )}
                        </button>

                        {isTraceOpen && (
                          <div className="mt-2 space-y-1.5 rounded-lg border border-border bg-card p-2.5 shadow-stripe-sm">
                            {msg.sources.map((src) => (
                              <div
                                key={src.id}
                                className="flex flex-col gap-0.5 border-b border-border last:border-b-0 pb-1.5 last:pb-0"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-medium text-foreground truncate">
                                    {src.title}
                                  </span>
                                  <span className="shrink-0 rounded-full bg-accent px-1.5 py-0.5 font-mono text-[9px] font-medium text-accent-foreground tabular-nums">
                                    {Math.round(src.score * 100)}%
                                  </span>
                                </div>
                                <p className="text-[11px] leading-snug text-muted-foreground line-clamp-2">
                                  {src.excerpt}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Context-aware Action Pills + Follow-up Prompts */}
                    {showActions && (
                      <div className="flex flex-wrap gap-1.5 max-w-[92%]">
                        {msg.actions?.map((act) => {
                          const isCopied = copiedId === act.id
                          return (
                            <button
                              key={act.id}
                              type="button"
                              onClick={() => handleAction(act)}
                              className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-accent px-2.5 py-1 text-[11px] font-medium text-accent-foreground hover:bg-primary hover:text-primary-foreground transition-colors duration-150"
                            >
                              {act.kind === "copy-email" ? (
                                isCopied ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )
                              ) : (
                                <ArrowUpRight className="h-3 w-3" />
                              )}
                              <span>{isCopied ? "Email copied" : act.label}</span>
                            </button>
                          )
                        })}
                        {msg.suggestions?.slice(0, 2).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => sendMessage(s)}
                            className="inline-flex items-center rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-secondary-foreground hover:border-input hover:bg-canvas-soft transition-colors duration-150"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Starter Prompts */}
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-canvas-soft px-3 py-1.5 text-xs text-secondary-foreground hover:border-primary/40 hover:bg-accent hover:text-accent-foreground transition-colors duration-150"
                    >
                      <span>{prompt}</span>
                    </button>
                  ))}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Footer */}
            <div className="border-t border-border bg-card px-4 py-3">
              <div className="flex items-center gap-2 rounded-sm border border-input bg-background px-3 py-2 focus-within:border-primary transition-colors duration-150">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      sendMessage(input)
                    }
                  }}
                  placeholder="Ask about RAG, Mistral, FastAPI..."
                  className="flex-1 bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground outline-none"
                  disabled={isStreaming}
                />
                <Button
                  size="icon"
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isStreaming}
                  aria-label="Send message"
                  className="h-8 w-8 rounded-full disabled:opacity-40"
                >
                  <Send className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </div>
              <div className="mt-1.5 flex items-center justify-between font-mono text-[9px] text-muted-foreground">
              <span>Esc to close</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
