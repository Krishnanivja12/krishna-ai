"use client"

import { useIsMobile } from "@/hooks/use-mobile-view-effect"

const techStack = [
  "Python",
  "PyTorch",
  "TensorFlow",
  "Hugging Face",
  "LangChain",
  "LangGraph",
  "FastAPI",
  "RAG Pipelines",
  "LoRA / QLoRA",
  "PEFT",
  "FAISS",
  "ChromaDB",
  "Pinecone",
  "Weaviate",
  "Transformers",
  "Scikit-learn",
  "XGBoost",
  "LightGBM",
  "MLflow",
  "Weights & Biases",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP Vertex AI",
  "Pandas",
  "Polars",
  "NumPy",
  "CrewAI",
  "AutoGen",
  "Streamlit",
  "Gradio",
  "vLLM",
  "Ollama",
  "ONNX",
  "TensorRT",
]

export function TechTicker() {
  const isMobile = useIsMobile()

  return (
    <div className="flex h-full w-full flex-col gap-2 py-3 overflow-hidden">
      <div className="flex items-center px-4">
        <span className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
          tech_stack
        </span>
      </div>
      <div className="relative flex flex-1 items-center overflow-hidden">
        <div
          className={
            isMobile
              ? "no-scrollbar flex gap-3 overflow-x-auto whitespace-nowrap px-4 scroll-smooth snap-x snap-mandatory"
              : "flex w-max gap-3 whitespace-nowrap pr-3 animate-ticker hover:[animation-play-state:paused] motion-reduce:animate-none"
          }
          aria-label="Technology stack"
        >
          {(isMobile ? techStack : [...techStack, ...techStack]).map((tech, i) => (
            <span
              key={`${tech}-${i}`}
              className={`inline-flex items-center rounded-full border border-border bg-canvas-soft px-3 py-1 font-sans text-xs text-secondary-foreground transition-colors duration-150 hover:border-primary/40 hover:bg-accent hover:text-accent-foreground ${isMobile ? "snap-start flex-shrink-0" : ""}`}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
