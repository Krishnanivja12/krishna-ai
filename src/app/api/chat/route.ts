import { NextRequest, NextResponse } from "next/server"
import {
  retrievePortfolioContext,
  synthesizePortfolioReply,
} from "@/lib/portfolio-rag"

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
const GROQ_MODEL = "llama-3.1-8b-instant"

interface ChatHistoryItem {
  role: "user" | "assistant"
  content: string
}

function encodeFrame(payload: Record<string, unknown>): Uint8Array {
  return new TextEncoder().encode(`${JSON.stringify(payload)}\n`)
}

function buildSystemPrompt(contextBlocks: string): string {
  return [
    "You are Krishna Nivja's warm, helpful portfolio assistant.",
    "Speak naturally like a real human engineer/teammate—clear, concise, and directly tailored to what the visitor asked.",
    "Do NOT dump all portfolio info at once unless asked for an overview; keep answers focused and readable.",
    "Use clean Markdown (short bullets or a compact table only when comparing metrics), cite specific projects/roles by name, and NEVER invent metrics, employers, dates, or projects.",
    "",
    "### RETRIEVED PORTFOLIO CONTEXT",
    contextBlocks,
  ].join("\n")
}

async function streamLocalFallback(
  controller: ReadableStreamDefaultController<Uint8Array>,
  text: string
) {
  const chunkSize = 24
  for (let i = 0; i < text.length; i += chunkSize) {
    controller.enqueue(encodeFrame({ type: "delta", text: text.slice(i, i + chunkSize) }))
    await new Promise((r) => setTimeout(r, 12))
  }
}

export async function GET() {
  const { stats } = retrievePortfolioContext("")
  return NextResponse.json({
    ok: true,
    mode: process.env.GROQ_API_KEY ? "groq-rag" : "local-rag",
    stats,
  })
}

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const rawMessage =
    typeof body === "object" && body !== null && "message" in body
      ? (body as { message?: unknown }).message
      : undefined

  if (typeof rawMessage !== "string" || !rawMessage.trim()) {
    return NextResponse.json({ error: "Message is required" }, { status: 400 })
  }

  const message = rawMessage.trim().slice(0, 1000)

  const rawHistory =
    typeof body === "object" && body !== null && "history" in body
      ? (body as { history?: unknown }).history
      : []

  const history: ChatHistoryItem[] = Array.isArray(rawHistory)
    ? rawHistory
        .filter(
          (item): item is ChatHistoryItem =>
            typeof item === "object" &&
            item !== null &&
            ((item as { role?: unknown }).role === "user" ||
              (item as { role?: unknown }).role === "assistant") &&
            typeof (item as { content?: unknown }).content === "string"
        )
        .slice(-6)
        .map((item) => ({
          role: item.role,
          content: item.content.slice(0, 1200),
        }))
    : []

  const retrieval = retrievePortfolioContext(message)
  const useGroq =
    Boolean(process.env.GROQ_API_KEY?.trim()) && retrieval.intent === "portfolio"
  const groqApiKey = useGroq ? process.env.GROQ_API_KEY!.trim() : ""

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let activeMode: "groq-rag" | "local-rag" = groqApiKey ? "groq-rag" : "local-rag"

      controller.enqueue(
        encodeFrame({
          type: "meta",
          mode: activeMode,
          latencyMs: retrieval.latencyMs,
          sources: retrieval.sources,
          stats: retrieval.stats,
        })
      )

      let streamedFromGroq = false

      if (groqApiKey) {
        try {
          const contextBlocks = retrieval.matchedChunks
            .map((c, i) => `[${i + 1}] (${c.category}) ${c.title}: ${c.content}`)
            .join("\n\n")

          const groqRes = await fetch(GROQ_API_URL, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${groqApiKey}`,
            },
            body: JSON.stringify({
              model: GROQ_MODEL,
              messages: [
                { role: "system", content: buildSystemPrompt(contextBlocks) },
                ...history,
                { role: "user", content: message },
              ],
              max_tokens: 512,
              temperature: 0.3,
              stream: true,
            }),
            signal: AbortSignal.timeout(15000),
          })

          if (groqRes.ok && groqRes.body) {
            const reader = groqRes.body.getReader()
            const decoder = new TextDecoder()
            let buffer = ""

            while (true) {
              const { done, value } = await reader.read()
              if (done) break

              buffer += decoder.decode(value, { stream: true })
              const lines = buffer.split("\n")
              buffer = lines.pop() ?? ""

              for (const line of lines) {
                const trimmed = line.trim()
                if (!trimmed.startsWith("data:")) continue
                const dataStr = trimmed.slice(5).trim()
                if (dataStr === "[DONE]") continue
                try {
                  const parsed = JSON.parse(dataStr) as {
                    choices?: Array<{ delta?: { content?: string } }>
                  }
                  const token = parsed.choices?.[0]?.delta?.content
                  if (token) {
                    streamedFromGroq = true
                    controller.enqueue(encodeFrame({ type: "delta", text: token }))
                  }
                } catch {
                  // Ignore malformed SSE keepalive frames
                }
              }
            }
          }
        } catch {
          // Fall back cleanly to deterministic grounded synthesis below
        }
      }

      if (!streamedFromGroq) {
        activeMode = "local-rag"
        const fallbackText = synthesizePortfolioReply(message, retrieval)
        await streamLocalFallback(controller, fallbackText)
      }

      controller.enqueue(
        encodeFrame({
          type: "done",
          mode: activeMode,
          actions: retrieval.actions,
          suggestions: retrieval.suggestions,
        })
      )
      controller.close()
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  })
}
