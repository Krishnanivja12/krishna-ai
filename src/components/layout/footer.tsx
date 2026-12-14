"use client"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import { steps } from "framer-motion"
import { Github, Linkedin, Mail, ArrowUp, Check, Copy } from "lucide-react"
import { DiscordIcon } from "../blocks/discord-icon"
import { Button } from "@/components/ui/button"

const monochromeHover = "hover:border-primary/40 hover:bg-accent hover:text-primary"

export const socialLinks = [
  { icon: Github, label: "GitHub", href: "https://github.com/Krishnanivja12", color: monochromeHover },
  { icon: Linkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/krishnanivja/", color: monochromeHover },
  { icon: DiscordIcon, label: "Discord", href: "https://discord.com/users/krishnanivja", color: monochromeHover },
  { icon: Mail, label: "Email", href: "mailto:krishnanivja249@gmail.com", color: monochromeHover },
]

function ScrollToTop() {
  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  return (
    <button
      onClick={scrollToTop}
      className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card shadow-stripe-sm text-muted-foreground hover:text-primary hover:border-input hover:bg-accent transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      aria-label="Scroll to top"
    >
      <ArrowUp className="h-4 w-4" strokeWidth={1.5} />
      <span className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-popover px-3 py-1.5 font-mono text-[10px] text-popover-foreground opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 pointer-events-none">
        Back to top
      </span>
    </button>
  )
}

function ContactCTA() {
  const [copied, setCopied] = useState(false)
  const email = "krishnanivja249@gmail.com"

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(email)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {
        // Clipboard API not available (insecure context, etc.)
        setCopied(false)
      })
  }, [email])

  return (
    <div
      className="flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-border bg-card shadow-stripe-sm px-5 py-2.5"
    >
      <span className="font-mono text-[10px] tracking-widest text-primary uppercase">
        {"["}contact{"]"}
      </span>
      <button
        onClick={handleCopy}
        className="group flex min-w-0 items-center gap-2 text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        aria-label="Copy email address"
      >
        <span className="font-mono break-all">{email}</span>
        {copied ? (
          <Check className="h-3.5 w-3.5 text-primary shrink-0" strokeWidth={2} />
        ) : (
          <Copy className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 transition-opacity duration-150 shrink-0" strokeWidth={1.5} />
        )}
      </button>
    </div>
  )
}

export function Footer() {
  const text = "Open to collaborations and interesting projects."

  const containerVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03,
        delayChildren: 0.2,
      },
    },
  }

  const letterVariants = {
    hidden: { opacity: 0, display: "none" },
    visible: {
      opacity: 1,
      display: "inline",
      transition: { duration: 0 }
    },
  }

  return (
    <footer id="contact" className="border-t border-border bg-canvas-soft relative" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-20 md:pt-16 md:pb-24">
        <div className="flex flex-col gap-8">

          {/* Top row: Tagline + Scroll to top */}
          <div className="flex items-start justify-between">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={containerVariants}
              className="flex flex-col gap-2"
            >
              <span className="font-mono text-[10px] tracking-widest text-primary uppercase font-bold">
                {">"} system.connect()
              </span>

              <div className="flex items-center">
                <p className="text-sm text-muted-foreground font-mono leading-relaxed">
                  {text.split("").map((char, i) => (
                    <motion.span key={i} variants={letterVariants}>
                      {char}
                    </motion.span>
                  ))}

                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      ease: steps(2)
                    }}
                    className="inline-block w-2 h-4 ml-1 bg-primary align-middle"
                  />
                </p>
              </div>
            </motion.div>

            <ScrollToTop />
          </div>

          {/* Middle row: Contact CTA + Socials */}
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <ContactCTA />

            <div className="flex items-center gap-2 sm:gap-3">
              {socialLinks.map((link) => (
                <Button
                  key={link.label}
                  asChild
                  variant="outline"
                  size="icon"
                  className={`group relative h-10 w-10 rounded-full border-border bg-card shadow-stripe-sm text-muted-foreground transition-colors duration-150 ${link.color}`}
                >
                  <a
                    href={link.href}
                    target={link.href.startsWith('mailto:') ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={link.label}
                  >
                    <link.icon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </Button>
              ))}
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-4 flex flex-col items-start gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:gap-4">
            <span className="font-mono text-[10px] text-muted-foreground">
              {`// ${new Date().getFullYear()} Krishna Nivja. All rights reserved.`}
            </span>
            <div className="hidden h-px flex-1 bg-border sm:block" aria-hidden="true" />
            <span className="font-mono text-[10px] text-muted-foreground">
              Built with Next.js, TypeScript & curiosity
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
