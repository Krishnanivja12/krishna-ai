"use client"

import { useRef } from "react"
import { motion } from "framer-motion"
import {
  ArrowUpRight,
  FileText,
  GraduationCap,
  MapPin,
  Calendar,
  Brain,
  Gamepad2,
  Briefcase,
  Plane,
  Terminal,
  Lightbulb
} from "lucide-react"
import { education } from "@/lib/bio-data"
import { RESUMES } from "@/config/navigation-data"
import { fadeUpVariant, cinematicReveal, staggerContainer } from "@/lib/animations"
import { useIsMobile, useAutoHighlight, useAtTopHighlight } from "@/hooks/use-mobile-view-effect"
import { Footer } from "@/components/layout/footer"
import { SectionHeader } from "@/components/layout/section-header"
import { GlowCard } from "@/components/blocks/glow-card"
import { PremiumBackButton } from "@/components/ui/premium-back-button"
import { Button } from "@/components/ui/button"
import { useNavigationHub } from "@/contexts/navigation-hub-context"

const intro = {
  title: "I build AI systems by questioning the data first and shipping early.",
  paragraphs: [
    "I got into ML by poking at why models break and how to make them faster. Writing Python scripts led to training classifiers, then fine-tuning Mistral 7B with LoRA, wiring up RAG pipelines, and wrapping everything in FastAPI.",
    "Alongside my B.Tech at Shri Ram Group of College, I've focused on work that runs on real inputs — cutting NLP inference latency by 40%, lifting model accuracy by 25% through feature engineering, and deploying Dockerized services on AWS.",
    "What matters most to me is practical reliability: clear evaluation, honest metrics, and systems that are genuinely useful once they leave a notebook."
  ]
}

const journey = [
  {
    icon: Gamepad2,
    title: "The Spark",
    text: "My fascination with AI started with a simple question — can a machine learn to think? That curiosity led me from gaming and automation scripts to exploring machine learning, and eventually to training models and shipping AI apps.",
  },
  {
    icon: GraduationCap,
    title: "B.Tech in AI & ML",
    text: "Enrolled in B.Tech in Artificial Intelligence & Machine Learning at Shri Ram Group of College, Banmore. Specializing in NLP, Deep Learning, and LLM systems — shipping projects alongside coursework.",
  },
  {
    icon: Brain,
    title: "First ML Pipeline",
    text: "Built my first end-to-end ML pipeline — data preprocessing, feature engineering, model training with Scikit-learn and XGBoost, and a FastAPI inference endpoint. That moment of seeing a model serve predictions in real-time was the turning point.",
  },
  {
    icon: Briefcase,
    title: "Data Science Trainee",
    text: "Joined AlmaBetter as a Data Science Trainee, working on EDA, statistical modeling, and data analysis pipelines. Developed strong foundations in Pandas, Matplotlib, and applied ML through intensive project-based training.",
  },
  {
    icon: Terminal,
    title: "Data Science Intern",
    text: "Joined Techieshubhdeep IT Solutions as a Data Science Intern. Deployed FastAPI AI APIs, reduced inference latency by 40%, and built CNN/RNN architectures for NLP classification tasks in production environments.",
  },
  {
    icon: Briefcase,
    title: "AI/ML Engineer",
    text: "Joined Steve's AI Lab as an AI/ML Engineer, building a GeoSpatial AI Platform with LangChain RAG pipelines and ChromaDB vector stores. Reduced LLM hallucination by 40% using LangGraph orchestration and fine-tuned LLMs with LoRA/QLoRA.",
  },
  {
    icon: Lightbulb,
    title: "LLM Fine-Tuning",
    text: "Fine-tuned Mistral 7B using LoRA and QLoRA on domain-specific fitness data, achieving BERTScore of 0.89. This project solidified my expertise in PEFT, quantization, and the full LLM fine-tuning lifecycle.",
  },
  {
    icon: Plane,
    title: "My Philosophy",
    text: "Ship small, measure honestly, and iterate. Building RAG pipelines, fine-tuned models, and APIs beats reading theory alone.",
  },
]

export function AboutContent() {
  const { isOpen: isNavHubOpen } = useNavigationHub()
  const isMobile = useIsMobile()
  const isAtTop = useAtTopHighlight(isMobile, 25)
  const resumeHref = RESUMES[0]?.href ?? "/resumes/KrishnaNivja_Resume.pdf"

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pt-20 md:pt-24 lg:pt-28">
        <div className="mb-8 md:mb-10">
          <PremiumBackButton
            href="/"
            text="Back to Terminal"
            autoHover={isAtTop}
            isVisible={!isNavHubOpen}
          />
        </div>

        <SectionHeader
          index={1}
          as="h1"
          title="Profile // About Me"
          subtitle="How I got into ML, what I've shipped so far, and how I like to work."
        />

        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={fadeUpVariant}
          className="mb-12 grid grid-cols-1 gap-4 md:mb-16 lg:grid-cols-4"
        >
          <GlowCard
            as={motion.div}
            variants={cinematicReveal}
            className="rounded-xl shadow-stripe-md lg:col-span-3 p-5 sm:p-6 md:p-8 lg:p-10"
          >
            <div className="flex flex-col h-full">
              <span className="mb-3 inline-block font-sans text-xs font-medium text-primary">
                who I am
              </span>
              <h2 className="mb-6 text-balance text-2xl font-light leading-tight tracking-[-0.02em] text-foreground md:text-3xl">
                {intro.title}
              </h2>
              <div className="flex max-w-full flex-col gap-4">
                {intro.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-xs md:text-base leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </div>
              <div className="mt-8">
                <Button
                  asChild
                  variant="outline"
                  className="group h-auto gap-2 border-border bg-card/40 px-5 py-2.5 font-mono text-xs text-muted-foreground transition-all hover:border-primary hover:bg-card/60 hover:text-foreground"
                >
                  <a
                    href={resumeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FileText className="h-4 w-4 text-primary" strokeWidth={1.5} aria-hidden="true" />
                    View Resume
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </div>
          </GlowCard>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2">
            <GlowCard
              as={motion.div}
              variants={cinematicReveal}
              className="flex flex-col justify-center gap-4 bg-canvas-cream p-5 md:p-6"
            >
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
                <span className="font-mono text-[10px] tracking-widest text-secondary-foreground uppercase">
                  Status
                </span>
              </div>
              <p className="text-sm font-medium text-foreground">Available for Freelance & Full-time</p>
            </GlowCard>

            <GlowCard
              as={motion.div}
              variants={cinematicReveal}
              className="flex flex-col justify-center gap-4 p-5 md:p-6"
            >
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                  <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  Location
                </span>
                <p className="text-sm">Banmore, MP, India</p>
              </div>
            </GlowCard>
          </div>
        </motion.section>

        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
          className="border-t border-border py-10 md:py-14"
        >
          <SectionHeader
            index={2}
            title="The Journey"
            subtitle="The sequential evolution of my technical mindset and professional focus."
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {journey.map((item) => (
              <JourneyCard key={item.title} item={item} isMobile={isMobile} />
            ))}
          </div>
        </motion.section>

        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={staggerContainer}
          className="border-t border-border py-10 md:py-14"
        >
          <SectionHeader
            index={3}
            title="Academic Foundation"
            subtitle="Coursework and specialized training behind my ML work."
          />

          <div className="flex flex-col gap-4">
            {education.map((edu) => (
              <EducationCard key={`${edu.school}-${edu.degree}`} edu={edu} isMobile={isMobile} />
            ))}
          </div>
        </motion.section>
      </main>
      <Footer />
    </>
  )
}

function JourneyCard({ item, isMobile }: { item: typeof journey[number], isMobile: boolean }) {
  const ref = useRef(null)
  const isActive = useAutoHighlight(ref, isMobile)

  return (
    <div ref={ref}>
      <GlowCard
        as={motion.div}
        variants={cinematicReveal}
        className="group flex h-full flex-col gap-4 p-4 md:p-6"
      >
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 lg:group-hover:bg-primary lg:group-hover:text-primary-foreground ${isActive ? "bg-primary text-primary-foreground border-primary" : "bg-canvas-soft text-primary border-border"}`}>
          <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <h3 className="text-base font-light tracking-[-0.015em] text-foreground">{item.title}</h3>
        <p className="text-sm leading-relaxed text-secondary-foreground">{item.text}</p>
      </GlowCard>
    </div>
  )
}

function EducationCard({ edu, isMobile }: { edu: typeof education[number], isMobile: boolean }) {
  const ref = useRef(null)
  const isActive = useAutoHighlight(ref, isMobile)

  return (
    <div ref={ref}>
      <GlowCard
        as={motion.div}
        variants={cinematicReveal}
        className="group p-4 md:p-8"
      >
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 lg:group-hover:bg-primary lg:group-hover:text-primary-foreground ${isActive ? "bg-primary text-primary-foreground border-primary" : "bg-canvas-soft text-primary border-border"}`}>
              <GraduationCap className="h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-base font-light tracking-[-0.015em] text-foreground">
                {edu.degree}
              </h3>
              <span className="font-mono text-xs text-primary">
                {edu.school}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              {edu.location}
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground tabular-nums">
              <Calendar className="h-3 w-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              {edu.period}
            </span>
          </div>
        </div>

        {edu.focus && (
          <p className="mb-3 font-mono text-xs text-primary">
            {edu.focus}
          </p>
        )}

        <p className="border-l-2 border-primary/20 pl-4 text-xs md:text-sm leading-relaxed text-muted-foreground">
          {edu.description}
        </p>

        {edu.highlights && edu.highlights.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2">
            {edu.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-xs md:text-sm text-muted-foreground">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
        )}
      </GlowCard>
    </div>
  )
}
