"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Check, Copy } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type InstallOption = {
  id: string
  label: string
  protocol: string
  highlight: string
  suffix?: string
}

const installOptions: InstallOption[] = [
  {
    id: "npm",
    label: "npm",
    protocol: "npm i -g ",
    highlight: "@hemanshu_patil/xcode",
  },
]

export function Hero() {
  const [activeTab, setActiveTab] = useState("npm")
  const [copied, setCopied] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const activeOption = installOptions.find(opt => opt.id === activeTab) || installOptions[0]

  const copyToClipboard = () => {
    navigator.clipboard.writeText(activeOption.protocol + activeOption.highlight + (activeOption.suffix || ""))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!mounted) return null

  return (
    <section className="relative pt-32 pb-20 px-6 sm:px-8 overflow-hidden min-h-screen flex flex-col items-center justify-center" data-component="hero">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
      
      {/* Spotlight */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-sky-500/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center space-y-8 max-w-5xl mx-auto"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 text-sm font-mono text-muted-foreground backdrop-blur-sm hover:bg-white/10 transition-colors cursor-pointer">
          <span className="text-sky-500">$</span>
          <span>xcode --version</span>
        </div>

        <div className="space-y-6">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white font-mono">
            <span className="text-white/40 mr-4">&gt;</span>
            The open source
            <span className="block text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40 pb-2">
              AI coding agent_
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed font-mono">
            Free models included, plus 75+ providers like OpenAI, Anthropic, Gemini, Mistral, xAI, and more.
          </p>
        </div>

        
        {/* Install Block */}
        <div className="w-full max-w-2xl mx-auto mt-16 border border-white/10 bg-black/50 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="flex items-center gap-4 px-4 py-3 border-b border-white/5 bg-white/5">
            <div className="flex gap-2">
              <div className="w-3 h-3 bg-red-500/20 border border-red-500/50" />
              <div className="w-3 h-3 bg-yellow-500/20 border border-yellow-500/50" />
              <div className="w-3 h-3 bg-green-500/20 border border-green-500/50" />
            </div>
            <div className="flex-1 flex justify-center">
              <div className="flex bg-black/50 p-1 gap-1">
                {installOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setActiveTab(option.id)}
                    className={cn(
                      "px-3 py-1 text-xs font-medium transition-all",
                      activeTab === option.id 
                        ? "bg-white/10 text-white shadow-sm" 
                        : "text-muted-foreground hover:text-white hover:bg-white/5"
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="w-12" /> {/* Spacer for centering */}
          </div>
          
          <div className="p-6 font-mono text-sm relative group">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-muted-foreground">
                <span className="text-green-500">➜</span>
                <span className="text-blue-400">~</span>
                <span className="text-white">
                  <span className="text-purple-400">{activeOption.protocol}</span>
                  <span className="text-white">{activeOption.highlight}</span>
                  {activeOption.suffix && <span className="text-muted-foreground">{activeOption.suffix}</span>}
                </span>
                <span className="w-2 h-4 bg-white/50 animate-pulse" />
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={copyToClipboard}
                className="h-8 w-8 text-muted-foreground hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      <section data-component="video" className="mt-20 w-full max-w-7xl relative z-10">
        <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-white/10 via-transparent to-white/5 p-[1px]">
          <div className="relative rounded-[27px] bg-[#050505]">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(56,189,248,0.18),transparent_40%),radial-gradient(circle_at_85%_0%,rgba(14,165,233,0.2),transparent_45%)]" />
            <div className="relative z-10 aspect-video w-full bg-black/60">
              <video
                src="/vedio.mp4"
                autoPlay
                playsInline
                loop
                muted
                preload="auto"
                poster="/logo.png"
                draggable={false}
                onDragStart={(event) => event.preventDefault()}
                className="h-full w-full object-contain"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      </section>
    </section>
  )
}
