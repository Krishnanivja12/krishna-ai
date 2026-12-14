"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { headerReveal, staggerContainer } from "@/lib/animations"
import { useMode } from "@/hooks/use-mode"
import { useReducedMotion } from "@/hooks/use-mobile-view-effect"

type TerminalLine = { type: string; text: string }

const terminalContent: Record<string, { filename: string; lines: TerminalLine[] }> = {
  generalist: {
    filename: "Ask_Ai.py",
    lines: [
      { type: "comment", text: "# Ask_Ai.py" },
      { type: "import", text: "import os" },
      { type: "import", text: "from openai import OpenAI" },
      { type: "blank", text: "" },
      { type: "code", text: "client = OpenAI(" },
      { type: "code", text: '    api_key=os.environ["OPENAI_API_KEY"]' },
      { type: "code", text: ")" },
      { type: "blank", text: "" },
      { type: "code", text: "response = client.chat.completions.create(" },
      { type: "code", text: '    model="gpt-4o",' },
      { type: "code", text: "    messages=[{" },
      { type: "code", text: '        "role": "user",' },
      { type: "code", text: '        "content": "Summarize Krishna\'s stack in one line."' },
      { type: "code", text: "    }]" },
      { type: "code", text: ")" },
      { type: "blank", text: "" },
      { type: "output", text: ">>> Calling GPT-4o..." },
      { type: "output", text: '"Python, PyTorch, LangChain, FAISS,' },
      { type: "output", text: ' and FastAPI — deployed on Docker + AWS."' },
    ],
  },
  "ai-ml": {
    filename: "ask_ai.py",
    lines: [
      { type: "comment", text: "# ask_ai.py" },
      { type: "import", text: "import anthropic" },
      { type: "blank", text: "" },
      { type: "code", text: "client = anthropic.Anthropic(" },
      { type: "code", text: '    api_key="sk-ant-..."' },
      { type: "code", text: ")" },
      { type: "blank", text: "" },
      { type: "code", text: "message = client.messages.create(" },
      { type: "code", text: '    model="claude-3-5-sonnet-20241022",' },
      { type: "code", text: "    max_tokens=1024," },
      { type: "code", text: "    messages=[{" },
      { type: "code", text: '        "role": "user",' },
      { type: "code", text: '        "content": "How do you cut LLM hallucinations?"' },
      { type: "code", text: "    }]" },
      { type: "code", text: ")" },
      { type: "blank", text: "" },
      { type: "output", text: ">>> Claude responding..." },
      { type: "output", text: '"Tighter retrieval, LangGraph routing,' },
      { type: "output", text: ' and grounded citations."' },
    ],
  },
  fullstack: {
    filename: "api_server.ts",
    lines: [
      { type: "comment", text: "// api_server.ts" },
      { type: "import", text: 'import { NextRequest, NextResponse } from "next/server"' },
      { type: "import", text: 'import { db } from "@/lib/db"' },
      { type: "blank", text: "" },
      { type: "code", text: "export async function GET(req: NextRequest) {" },
      { type: "code", text: "  const { searchParams } = req.nextUrl" },
      { type: "code", text: '  const id = searchParams.get("id")' },
      { type: "blank", text: "" },
      { type: "code", text: "  const data = await db.query(" },
      { type: "code", text: '    "SELECT * FROM users WHERE id = $1",' },
      { type: "code", text: "    [id]" },
      { type: "code", text: "  )" },
      { type: "blank", text: "" },
      { type: "code", text: "  return NextResponse.json(data)" },
      { type: "code", text: "}" },
      { type: "blank", text: "" },
      { type: "output", text: ">>> Server running on :3000" },
      { type: "output", text: ">>> GET /api/users?id=42  200 OK [12ms]" },
    ],
  },
  data: {
    filename: "etl_pipeline.py",
    lines: [
      { type: "comment", text: "# etl_pipeline.py" },
      { type: "import", text: "import pandas as pd" },
      { type: "import", text: "from pyspark.sql import SparkSession" },
      { type: "import", text: "import boto3" },
      { type: "blank", text: "" },
      { type: "code", text: "spark = SparkSession.builder\\" },
      { type: "code", text: '    .appName("ETL Pipeline")\\.getOrCreate()' },
      { type: "blank", text: "" },
      { type: "code", text: "def run_pipeline(source: str):" },
      { type: "code", text: "    df = spark.read.parquet(source)" },
      { type: "code", text: "    df = df.dropDuplicates().na.drop()" },
      { type: "code", text: "    df = transform(df)" },
      { type: "code", text: '    df.write.mode("overwrite").parquet(SINK)' },
      { type: "blank", text: "" },
      { type: "output", text: ">>> Running Spark job..." },
      { type: "output", text: ">>> Schema validated." },
      { type: "output", text: ">>> Parquet written to sink." },
    ],
  },
}

const TYPE_COLORS: Record<string, string> = {
  comment: "text-[#94a7bd]",
  import: "text-[#b9b9f9]",
  output: "text-[#b9b9f9] font-medium",
  code: "text-white",
}

const TYPE_DELAYS: Record<string, number> = {
  comment: 50,
  import: 80,
  code: 40,
  output: 120,
  blank: 20,
}

export function TerminalCard() {
  const { mode } = useMode()
  const reducedMotion = useReducedMotion()
  const content = terminalContent[mode] ?? terminalContent.generalist
  const [visibleLines, setVisibleLines] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const getLineColor = useCallback((type: string) => TYPE_COLORS[type] ?? TYPE_COLORS.code, [])

  // Single cleared timeout chain for typing loop and cycle reset
  useEffect(() => {
    if (reducedMotion) {
      const id = setTimeout(() => setVisibleLines(content.lines.length), 0)
      return () => clearTimeout(id)
    }

    const isEnd = visibleLines >= content.lines.length
    const delay = isEnd
      ? 2000
      : (TYPE_DELAYS[content.lines[visibleLines].type] ?? 50) + 40

    const id = setTimeout(() => {
      setVisibleLines(isEnd ? 0 : (prev) => prev + 1)
    }, delay)
    return () => clearTimeout(id)
  }, [visibleLines, content.lines, reducedMotion])

  // Auto-scroll to bottom when new lines appear
  useEffect(() => {
    if (containerRef.current && visibleLines > 0) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [visibleLines])

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={staggerContainer}
      className="flex h-full flex-col overflow-hidden"
    >
      <div className="flex items-center gap-2 border-b border-white/15 px-4 py-2.5">
        <div className="flex gap-1.5">
          <motion.span
            variants={headerReveal}
            className="h-2.5 w-2.5 rounded-full bg-[#ea2261]/80"
            aria-hidden="true"
          />
          <motion.span
            variants={headerReveal}
            className="h-2.5 w-2.5 rounded-full bg-[#f5e9d4]/80"
            aria-hidden="true"
          />
          <motion.span
            variants={headerReveal}
            className="h-2.5 w-2.5 rounded-full bg-[#665efd]"
            aria-hidden="true"
          />
        </div>
        <motion.span
          variants={headerReveal}
          className="font-mono text-[10px] tracking-wider text-white/80 uppercase"
        >
          {content.filename}
        </motion.span>
        <motion.span
          className="ml-auto flex items-center gap-1.5 font-mono text-[9px] text-[#b9b9f9]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.15 }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#b9b9f9]" aria-hidden="true" />
          <span>CONNECTED</span>
        </motion.span>
      </div>
      <div
        ref={containerRef}
        className="flex-1 overflow-x-hidden overflow-y-auto p-4"
        aria-label={`Terminal showing ${content.filename}`}
        role="region"
        aria-live="polite"
        tabIndex={0}
      >
        <pre className="whitespace-pre-wrap break-words font-mono text-[11.5px] lg:text-xs leading-relaxed">
          <AnimatePresence>
            {content.lines.slice(0, visibleLines).map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.15, ease: "easeOut" }}
                className={`${getLineColor(line.type)} transition-opacity duration-150`}
              >
                {line.text || "\u00A0"}
              </motion.div>
            ))}
          </AnimatePresence>
          {!reducedMotion && (
            <span
              className="inline-block h-3.5 w-1.5 align-bottom bg-[#b9b9f9]"
              aria-hidden="true"
            />
          )}
        </pre>
      </div>
      <motion.div
        className="border-t border-white/15 px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[9px] font-mono tabular-nums text-[#94a7bd]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.15 }}
      >
        <span>LINE {visibleLines}/{content.lines.length}</span>
        <span>{mode.toUpperCase()}</span>
        <span className="hidden xl:flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded-sm bg-white/10 text-[8px] border border-white/15 text-white">Ctrl+C</kbd>
          <span className="text-[#94a7bd]">INTERRUPT</span>
        </span>
      </motion.div>
    </motion.div>
  )
}
