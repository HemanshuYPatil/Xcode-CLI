"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronRight } from "lucide-react"

const faqs = [
  {
    question: "Is it really open source?",
    answer: "Yes. The core engine is MIT licensed. You can fork it, modify it, and deploy it anywhere.",
  },
  {
    question: "Which providers are supported?",
    answer: "Xcode supports 75+ providers, including OpenAI, Anthropic (Claude), Gemini, OpenRouter, Mistral, Azure OpenAI, Bedrock, and more.",
  },
  {
    question: "How do I connect providers?",
    answer: "Add API keys with Xcode auth, then switch models with /models or the model list.",
  },
  {
    question: "What is MCP?",
    answer: "Model Context Protocol servers add tools and data sources. Manage them with xcode mcp.",
  },
]

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section className="py-28 px-6 sm:px-8">
      <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[0.9fr_1.1fr] items-start">
        <div className="space-y-6">
          <p className="text-xs tracking-[0.35em] uppercase text-white/40">Common Questions</p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white leading-tight">
            Everything people ask before they ship with Xcode.
          </h2>
          <p className="text-muted-foreground max-w-md">
            Short, direct answers to help you pick the right setup, models, and workflow without the guesswork.
          </p>
          <div className="flex items-center gap-3 text-sm text-white/60">
            <span className="inline-flex items-center justify-center w-8 h-8 border border-white/15">?</span>
            Updated weekly as new features land.
          </div>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index
            return (
              <div
                key={faq.question}
                className={`border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent transition-colors ${
                  isOpen ? "border-white/30" : "hover:border-white/20"
                }`}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-6"
                >
                  <span className="text-lg font-medium text-white">{faq.question}</span>
                  <span className={`inline-flex items-center justify-center w-9 h-9 border border-white/10 ${isOpen ? "bg-white/10" : ""}`}>
                    <ChevronRight className={`w-4 h-4 text-white transition-transform ${isOpen ? "rotate-90" : ""}`} />
                  </span>
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
