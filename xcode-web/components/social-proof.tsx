"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

const providers = [
  "OpenAI",
  "Anthropic (Claude)",
  "Google Gemini",
  "Amazon Bedrock",
  "Azure OpenAI",
  "OpenRouter",
  "xAI",
  "Mistral",
  "Groq",
  "Cohere",
  "Perplexity",
  "Together AI",
  "DeepInfra",
  "Cerebras",
  "Vercel AI",
  "GitHub Copilot",
  "Cloudflare AI Gateway",
  "SAP AI Core",
  "Vertex AI",
]

export function SocialProof() {
  const rowA = useRef<HTMLDivElement | null>(null)
  const rowB = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!rowA.current || !rowB.current) return

    const tweenA = gsap.to(rowA.current, {
      xPercent: -50,
      duration: 28,
      ease: "none",
      repeat: -1,
    })
    const tweenB = gsap.to(rowB.current, {
      xPercent: 50,
      duration: 32,
      ease: "none",
      repeat: -1,
    })

    return () => {
      tweenA.kill()
      tweenB.kill()
    }
  }, [])

  const list = [...providers, ...providers]

  return (
    <section className="provider-loop">
      <div className="provider-loop-header">
        <span>Providers Supported</span>
        <p>Connect to 75+ providers, hosted or enterprise.</p>
      </div>
      <div className="provider-loop-rail">
        <div className="provider-loop-row" ref={rowA}>
          {list.map((provider, i) => (
            <span key={`a-${provider}-${i}`} className="provider-chip">
              {provider}
            </span>
          ))}
        </div>
      </div>
      <div className="provider-loop-rail provider-loop-rail-muted">
        <div className="provider-loop-row" ref={rowB}>
          {list.map((provider, i) => (
            <span key={`b-${provider}-${i}`} className="provider-chip subtle">
              {provider}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
